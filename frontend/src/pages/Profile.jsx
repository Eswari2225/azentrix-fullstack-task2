import { useState, useEffect } from 'react'
import { format, parseISO } from 'date-fns'
import { useAuth } from '../context/AuthContext.jsx'
import { taskAPI } from '../services/api.js'
import Avatar from '../components/Avatar.jsx'

const PRIORITY_MAP = {
  high: { cls: 'badge-red', label: 'High' },
  medium: { cls: 'badge-amber', label: 'Medium' },
  low: { cls: 'badge-green', label: 'Low' },
}

const STATUS_MAP = {
  todo: { cls: 'badge-slate', label: 'To Do' },
  inprogress: { cls: 'badge-blue', label: 'In Progress' },
  done: { cls: 'badge-green', label: 'Done' },
}

export default function Profile() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    taskAPI
      .getAll({ assignee: user._id ?? user.id, limit: 100 })
      .then(({ data }) => setTasks(data.tasks ?? data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  if (!user) return null

  const todoCount = tasks.filter((t) => t.status === 'todo').length
  const inProgressCount = tasks.filter((t) => t.status === 'inprogress').length
  const doneCount = tasks.filter((t) => t.status === 'done').length

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Profile card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <Avatar name={user.name} size="xl" />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{user.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">{user.email}</p>
            <div className="flex items-center gap-3 mt-3 justify-center sm:justify-start flex-wrap">
              <span className={user.role === 'admin' ? 'badge-purple' : 'badge-blue'}>
                {user.role === 'admin' ? '🛡️ Admin' : '👤 Member'}
              </span>
              {user.createdAt && (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  Joined {format(parseISO(user.createdAt), 'MMMM d, yyyy')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'To Do', value: todoCount, cls: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'In Progress', value: inProgressCount, cls: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Done', value: doneCount, cls: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
        ].map(({ label, value, cls, bg }) => (
          <div
            key={label}
            className={`rounded-2xl p-5 border border-slate-100 dark:border-slate-700 shadow-card ${bg} text-center`}
          >
            <p className={`text-3xl font-bold ${cls}`}>{value}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      {/* Assigned tasks list */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <h2 className="font-bold text-slate-800 dark:text-white">My Assigned Tasks</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{tasks.length} task{tasks.length !== 1 ? 's' : ''} total</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-5xl select-none">🎉</span>
            <p className="mt-3 text-sm text-slate-400 dark:text-slate-500">No tasks assigned to you</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {tasks.map((task) => {
              const priority = PRIORITY_MAP[task.priority] ?? PRIORITY_MAP.medium
              const status = STATUS_MAP[task.status] ?? STATUS_MAP.todo
              return (
                <li
                  key={task._id}
                  className="px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 dark:text-slate-100 truncate">{task.title}</p>
                      {task.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{task.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                      <span className={priority.cls}>{priority.label}</span>
                      <span className={status.cls}>{status.label}</span>
                    </div>
                  </div>
                  {task.dueDate && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                      📅 Due {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
