import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { taskAPI, userAPI } from '../services/api.js'
import { useSocket } from '../context/SocketContext.jsx'
import StatsCard from '../components/StatsCard.jsx'
import Board from '../components/Board.jsx'
import TaskModal from '../components/TaskModal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import ActivityLogPanel from '../components/ActivityLogPanel.jsx'

// ── Icons ─────────────────────────────────────────────────────────
function TotalIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  )
}
function TodoIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}
function ProgressIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  )
}
function DoneIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
function ActivityIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  )
}
function FilterIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}
function XIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

const PAGE_SIZE = 50

export default function Dashboard() {
  const { socket } = useSocket()

  const [allTasks, setAllTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [filterAssignee, setFilterAssignee] = useState('')
  const [filterDueDateFrom, setFilterDueDateFrom] = useState('')
  const [filterDueDateTo, setFilterDueDateTo] = useState('')

  // Modals
  const [modalOpen, setModalOpen] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [defaultStatus, setDefaultStatus] = useState('todo')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)

  // ── Fetch tasks & users ──────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await taskAPI.getAll({ limit: PAGE_SIZE })
      setAllTasks(data.tasks ?? data ?? [])
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
    userAPI.getAll().then(({ data }) => setUsers(data.users ?? data ?? [])).catch(() => {})
  }, [fetchTasks])

  // ── Socket updates ────────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return
    const onCreated = (task) => setAllTasks((prev) => prev.find((t) => t._id === task._id) ? prev : [task, ...prev])
    const onUpdated = (task) => setAllTasks((prev) => prev.map((t) => t._id === task._id ? task : t))
    const onDeleted = ({ _id }) => setAllTasks((prev) => prev.filter((t) => t._id !== _id))
    socket.on('task:created', onCreated)
    socket.on('task:updated', onUpdated)
    socket.on('task:deleted', onDeleted)
    return () => {
      socket.off('task:created', onCreated)
      socket.off('task:updated', onUpdated)
      socket.off('task:deleted', onDeleted)
    }
  }, [socket])

  // ── Derived stats ─────────────────────────────────────────────────
  const total = allTasks.length
  const todoCount = allTasks.filter((t) => t.status === 'todo').length
  const inProgressCount = allTasks.filter((t) => t.status === 'inprogress').length
  const doneCount = allTasks.filter((t) => t.status === 'done').length
  const highCount = allTasks.filter((t) => t.priority === 'high').length
  const mediumCount = allTasks.filter((t) => t.priority === 'medium').length
  const lowCount = allTasks.filter((t) => t.priority === 'low').length

  // ── Filtered tasks ────────────────────────────────────────────────
  const filteredTasks = allTasks.filter((t) => {
    if (search && !t.title?.toLowerCase().includes(search.toLowerCase())) return false
    if (filterPriority && t.priority !== filterPriority) return false
    if (filterAssignee && (t.assignee?._id ?? t.assignee) !== filterAssignee) return false
    if (filterDueDateFrom && t.dueDate && t.dueDate < filterDueDateFrom) return false
    if (filterDueDateTo && t.dueDate && t.dueDate > filterDueDateTo) return false
    return true
  })

  const hasFilters = search || filterPriority || filterAssignee || filterDueDateFrom || filterDueDateTo

  function clearFilters() {
    setSearch('')
    setFilterPriority('')
    setFilterAssignee('')
    setFilterDueDateFrom('')
    setFilterDueDateTo('')
  }

  // ── Handlers ──────────────────────────────────────────────────────
  function handleAddTask(status) {
    setEditTask(null)
    setDefaultStatus(status)
    setModalOpen(true)
  }

  function handleEdit(task) {
    setEditTask(task)
    setModalOpen(true)
  }

  function handleDeleteRequest(task) {
    setDeleteTarget(task)
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await taskAPI.delete(deleteTarget._id)
      setAllTasks((prev) => prev.filter((t) => t._id !== deleteTarget._id))
      toast.success('Task deleted')
    } catch {
      toast.error('Failed to delete task')
    } finally {
      setDeleteLoading(false)
      setDeleteTarget(null)
    }
  }

  function handleSaved(task, type) {
    if (type === 'create') {
      setAllTasks((prev) => [task, ...prev])
    } else {
      setAllTasks((prev) => prev.map((t) => t._id === task._id ? task : t))
    }
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Task Board</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {total} task{total !== 1 ? 's' : ''} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActivityOpen(true)}
            className="btn-secondary gap-2"
          >
            <ActivityIcon />
            <span className="hidden sm:inline">Activity</span>
          </button>
          <button
            onClick={() => handleAddTask('todo')}
            className="btn-primary"
          >
            + New Task
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard icon={<TotalIcon />} label="Total Tasks" value={total} color="primary" />
        <StatsCard icon={<TodoIcon />} label="To Do" value={todoCount} color="amber" />
        <StatsCard icon={<ProgressIcon />} label="In Progress" value={inProgressCount} color="blue" />
        <StatsCard icon={<DoneIcon />} label="Done" value={doneCount} color="green" />
      </div>

      {/* Priority breakdown */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Priority:</span>
        <span className="badge-red cursor-default">🔴 High: {highCount}</span>
        <span className="badge-amber cursor-default">🟡 Medium: {mediumCount}</span>
        <span className="badge-green cursor-default">🟢 Low: {lowCount}</span>
      </div>

      {/* Filter bar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <FilterIcon />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Filters</span>
          {hasFilters && (
            <button onClick={clearFilters} className="ml-auto flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors">
              <XIcon /> Clear all
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><SearchIcon /></span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks…"
              className="form-input pl-9"
            />
          </div>
          {/* Priority */}
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="form-input">
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          {/* Assignee */}
          <select value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)} className="form-input">
            <option value="">All assignees</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>{u.name}</option>
            ))}
          </select>
          {/* Due date range */}
          <div className="flex gap-2">
            <input
              type="date"
              value={filterDueDateFrom}
              onChange={(e) => setFilterDueDateFrom(e.target.value)}
              className="form-input flex-1 text-xs"
              title="Due date from"
            />
            <input
              type="date"
              value={filterDueDateTo}
              onChange={(e) => setFilterDueDateTo(e.target.value)}
              className="form-input flex-1 text-xs"
              title="Due date to"
            />
          </div>
        </div>
      </div>

      {/* Board */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading tasks…</p>
          </div>
        </div>
      ) : (
        <Board
          tasks={filteredTasks}
          setTasks={setAllTasks}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
          onAddTask={handleAddTask}
        />
      )}

      {/* Task modal */}
      {modalOpen && (
        <TaskModal
          task={editTask}
          defaultStatus={defaultStatus}
          onClose={() => { setModalOpen(false); setEditTask(null) }}
          onSaved={handleSaved}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete Task"
          message={`Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}

      {/* Activity log */}
      {activityOpen && (
        <ActivityLogPanel onClose={() => setActivityOpen(false)} />
      )}
    </div>
  )
}
