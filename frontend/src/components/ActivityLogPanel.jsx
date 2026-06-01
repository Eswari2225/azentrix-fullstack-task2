import { useState, useEffect, useCallback } from 'react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { taskAPI } from '../services/api.js'
import { useSocket } from '../context/SocketContext.jsx'
import Avatar from './Avatar.jsx'

function XIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

const ACTION_STYLE = {
  created: { cls: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400', label: 'created' },
  updated: { cls: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400', label: 'updated' },
  deleted: { cls: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400', label: 'deleted' },
  moved:   { cls: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400', label: 'moved' },
}

export default function ActivityLogPanel({ onClose }) {
  const { socket } = useSocket()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch initial logs
  useEffect(() => {
    taskAPI.getLogs({ limit: 50 })
      .then(({ data }) => {
        setLogs(data.logs ?? data ?? [])
      })
      .catch(() => setError('Failed to load activity log'))
      .finally(() => setLoading(false))
  }, [])

  // Real-time new activity
  useEffect(() => {
    if (!socket) return
    const handler = (entry) => setLogs((prev) => [entry, ...prev].slice(0, 100))
    socket.on('activity:new', handler)
    return () => socket.off('activity:new', handler)
  }, [socket])

  // Escape to close
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const getActionStyle = useCallback((action) => {
    const key = Object.keys(ACTION_STYLE).find((k) => action?.toLowerCase().includes(k)) ?? 'updated'
    return ACTION_STYLE[key]
  }, [])

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Slide-in panel */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-slate-800 shadow-modal z-50 flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Activity Log</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Recent actions on the board</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <XIcon />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="text-center py-16 text-red-500 text-sm">{error}</div>
          )}

          {!loading && !error && logs.length === 0 && (
            <div className="text-center py-16">
              <span className="text-5xl select-none">📭</span>
              <p className="mt-3 text-sm text-slate-400 dark:text-slate-500">No activity yet</p>
            </div>
          )}

          <div className="space-y-3">
            {logs.map((log, idx) => {
              const style = getActionStyle(log.action)
              const userName = log.user?.name ?? log.userName ?? 'Someone'
              const taskTitle = log.task?.title ?? log.taskTitle ?? 'a task'
              const time = log.createdAt
                ? formatDistanceToNow(parseISO(log.createdAt), { addSuffix: true })
                : 'recently'

              return (
                <div
                  key={log._id ?? idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <Avatar name={userName} size="sm" className="shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      <span className="font-semibold">{userName}</span>{' '}
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-xs font-semibold ${style.cls}`}>
                        {style.label}
                      </span>{' '}
                      <span className="italic truncate">"{taskTitle}"</span>
                    </p>
                    {log.details && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{log.details}</p>
                    )}
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{time}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
