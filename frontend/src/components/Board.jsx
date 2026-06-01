import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { taskAPI } from '../services/api.js'
import { useSocket } from '../context/SocketContext.jsx'
import TaskCard from './TaskCard.jsx'

const COLUMNS = [
  {
    id: 'todo',
    label: 'To Do',
    borderColor: 'border-slate-400 dark:border-slate-500',
    badgeClass: 'bg-slate-100 dark:bg-slate-600 text-slate-700 dark:text-slate-200',
    emptyIcon: '📋',
    emptyText: 'No tasks yet',
  },
  {
    id: 'inprogress',
    label: 'In Progress',
    borderColor: 'border-primary-500',
    badgeClass: 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300',
    emptyIcon: '⚡',
    emptyText: 'Work in progress',
  },
  {
    id: 'done',
    label: 'Done',
    borderColor: 'border-green-500',
    badgeClass: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    emptyIcon: '✅',
    emptyText: 'All caught up!',
  },
]

function PlusIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  )
}

export default function Board({ tasks, setTasks, onEdit, onDelete, onAddTask }) {
  const { socket } = useSocket()
  const [dragOverCol, setDragOverCol] = useState(null)

  // ── Socket listeners for real-time updates ────────────────────────
  useEffect(() => {
    if (!socket) return

    const onCreated = (task) => {
      setTasks((prev) => {
        if (prev.find((t) => t._id === task._id)) return prev
        return [task, ...prev]
      })
    }

    const onUpdated = (task) => {
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)))
    }

    const onDeleted = ({ _id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== _id))
    }

    const onMoved = (task) => {
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)))
    }

    socket.on('task:created', onCreated)
    socket.on('task:updated', onUpdated)
    socket.on('task:deleted', onDeleted)
    socket.on('task:moved', onMoved)

    return () => {
      socket.off('task:created', onCreated)
      socket.off('task:updated', onUpdated)
      socket.off('task:deleted', onDeleted)
      socket.off('task:moved', onMoved)
    }
  }, [socket, setTasks])

  // ── Drag & drop handlers ─────────────────────────────────────────
  const handleDragOver = useCallback((e, colId) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverCol(colId)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDragOverCol(null)
  }, [])

  const handleDrop = useCallback(
    async (e, newStatus) => {
      e.preventDefault()
      setDragOverCol(null)

      const taskId = e.dataTransfer.getData('taskId')
      const fromStatus = e.dataTransfer.getData('fromStatus')
      if (!taskId || fromStatus === newStatus) return

      // Optimistic update
      const prev = tasks
      setTasks((ts) =>
        ts.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)),
      )

      try {
        const { data } = await taskAPI.update(taskId, { status: newStatus })
        setTasks((ts) => ts.map((t) => (t._id === taskId ? data.task ?? data : t)))
        if (socket) socket.emit('task:move', { taskId, newStatus })
      } catch {
        // Rollback
        setTasks(prev)
        toast.error('Failed to move task')
      }
    },
    [tasks, setTasks, socket],
  )

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 pt-2">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id)
        const isOver = dragOverCol === col.id

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`
              kanban-column border-t-4 transition-all duration-200
              ${col.borderColor}
              ${isOver ? 'drag-over' : ''}
            `}
          >
            {/* Column header */}
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
                  {col.label}
                </h3>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${col.badgeClass}`}>
                  {colTasks.length}
                </span>
              </div>
              <button
                onClick={() => onAddTask(col.id)}
                className="p-1 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
                title={`Add task to ${col.label}`}
              >
                <PlusIcon />
              </button>
            </div>

            {/* Task list */}
            <div className="kanban-column-body">
              {colTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <span className="text-4xl mb-2 select-none">{col.emptyIcon}</span>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{col.emptyText}</p>
                  <button
                    onClick={() => onAddTask(col.id)}
                    className="mt-3 text-xs text-primary-500 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors"
                  >
                    + Add task
                  </button>
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
