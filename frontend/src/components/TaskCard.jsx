import { useState } from 'react'
import { format, isPast, isToday, parseISO } from 'date-fns'
import { useAuth } from '../context/AuthContext.jsx'
import Avatar from './Avatar.jsx'

function PencilIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    </svg>
  )
}
function TrashIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}
function CalendarIcon() {
  return (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

const PRIORITY_MAP = {
  high:   { label: 'High',   cls: 'badge-red' },
  medium: { label: 'Medium', cls: 'badge-amber' },
  low:    { label: 'Low',    cls: 'badge-green' },
}

function dueDateClass(dateStr) {
  if (!dateStr) return 'text-slate-400 dark:text-slate-500'
  const d = parseISO(dateStr)
  if (isToday(d)) return 'text-amber-600 dark:text-amber-400 font-semibold'
  if (isPast(d))  return 'text-red-600 dark:text-red-400 font-semibold'
  return 'text-slate-400 dark:text-slate-500'
}

export default function TaskCard({ task, onEdit, onDelete }) {
  const { user } = useAuth()
  const [dragging, setDragging] = useState(false)

  const priority = PRIORITY_MAP[task.priority] ?? PRIORITY_MAP.medium
  const creatorId = task.createdBy?._id ?? task.createdBy
  const canEdit = user?.role === 'admin' || creatorId === user?._id || creatorId === user?.id

  const assigneeName =
    task.assignee?.name ?? (typeof task.assignee === 'string' ? task.assignee : 'Unassigned')

  function handleDragStart(e) {
    e.dataTransfer.setData('taskId', task._id)
    e.dataTransfer.setData('fromStatus', task.status)
    e.dataTransfer.effectAllowed = 'move'
    setDragging(true)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={() => setDragging(false)}
      className={`
        group relative bg-white dark:bg-slate-700/80 rounded-xl p-4 shadow-card
        hover:shadow-card-hover hover:scale-[1.01] transition-all duration-200 cursor-grab active:cursor-grabbing
        border border-slate-100 dark:border-slate-600/60
        ${dragging ? 'opacity-50 rotate-1 scale-[1.02]' : ''}
      `}
    >
      {/* Top row: priority badge + actions */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className={priority.cls}>{priority.label}</span>
        {canEdit && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
              title="Edit task"
            >
              <PencilIcon />
            </button>
            <button
              onClick={() => onDelete(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              title="Delete task"
            >
              <TrashIcon />
            </button>
          </div>
        )}
      </div>

      {/* Title */}
      <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-sm leading-snug line-clamp-2 mb-1.5">
        {task.title}
      </h4>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100 dark:border-slate-600/40">
        {/* Due date */}
        <div className={`flex items-center gap-1 text-xs ${dueDateClass(task.dueDate)}`}>
          <CalendarIcon />
          <span>
            {task.dueDate
              ? isToday(parseISO(task.dueDate))
                ? 'Today'
                : isPast(parseISO(task.dueDate))
                ? `Overdue · ${format(parseISO(task.dueDate), 'MMM d')}`
                : format(parseISO(task.dueDate), 'MMM d')
              : 'No due date'}
          </span>
        </div>

        {/* Assignee */}
        {assigneeName !== 'Unassigned' && (
          <div className="group/av relative">
            <Avatar name={assigneeName} size="xs" />
            <span className="pointer-events-none absolute bottom-full right-0 mb-1.5 whitespace-nowrap rounded-md bg-slate-800 dark:bg-slate-700 px-2 py-1 text-xs text-white opacity-0 group-hover/av:opacity-100 transition-opacity shadow-lg z-10">
              {assigneeName}
            </span>
          </div>
        )}
      </div>

      {/* Created date */}
      {task.createdAt && (
        <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-600">
          Created {format(parseISO(task.createdAt), 'MMM d, yyyy')}
        </p>
      )}
    </div>
  )
}
