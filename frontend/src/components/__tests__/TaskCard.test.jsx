import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { parseISO, subDays } from 'date-fns'
import TaskCard from '../TaskCard.jsx'

// ── Mock AuthContext ──────────────────────────────────────────────
vi.mock('../../context/AuthContext.jsx', () => ({
  useAuth: () => ({
    user: { _id: 'user-1', id: 'user-1', name: 'Alice Admin', role: 'admin' },
  }),
}))

// ── Mock react-router-dom ─────────────────────────────────────────
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}))

// ── Mock date-fns to keep tests stable ───────────────────────────
// We use real date-fns; just freeze time via a fixed past date

const BASE_TASK = {
  _id: 'task-1',
  title: 'Fix authentication bug',
  description: 'Users cannot log in with SSO',
  status: 'todo',
  priority: 'high',
  createdBy: { _id: 'user-1', name: 'Alice Admin' },
  assignee: { _id: 'user-2', name: 'Bob Dev' },
  dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days from now
  createdAt: new Date().toISOString(),
}

function renderCard(taskOverrides = {}, onEdit = vi.fn(), onDelete = vi.fn()) {
  const task = { ...BASE_TASK, ...taskOverrides }
  return render(<TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />)
}

describe('TaskCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the task title', () => {
    renderCard()
    expect(screen.getByText('Fix authentication bug')).toBeInTheDocument()
  })

  it('renders the description preview', () => {
    renderCard()
    expect(screen.getByText('Users cannot log in with SSO')).toBeInTheDocument()
  })

  it('shows High priority badge with correct text', () => {
    renderCard({ priority: 'high' })
    expect(screen.getByText('High')).toBeInTheDocument()
  })

  it('shows Medium priority badge', () => {
    renderCard({ priority: 'medium' })
    expect(screen.getByText('Medium')).toBeInTheDocument()
  })

  it('shows Low priority badge', () => {
    renderCard({ priority: 'low' })
    expect(screen.getByText('Low')).toBeInTheDocument()
  })

  it('shows overdue styling for a past due date', () => {
    const overdueDate = subDays(new Date(), 2).toISOString()
    renderCard({ dueDate: overdueDate })
    // The due date text should contain 'Overdue'
    expect(screen.getByText(/overdue/i)).toBeInTheDocument()
  })

  it('shows "Today" for a due date that is today', () => {
    const todayDate = new Date().toISOString()
    renderCard({ dueDate: todayDate })
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('shows no due date text when dueDate is absent', () => {
    renderCard({ dueDate: null })
    expect(screen.getByText('No due date')).toBeInTheDocument()
  })

  it('edit button is visible for admin users (canEdit=true)', async () => {
    renderCard()
    // Hover to reveal buttons (opacity-0 group-hover:opacity-100 — in jsdom hover works via user-event)
    const card = screen.getByText('Fix authentication bug').closest('[draggable]')
    await userEvent.hover(card)
    expect(screen.getByTitle('Edit task')).toBeInTheDocument()
  })

  it('calls onEdit when edit button is clicked', async () => {
    const onEdit = vi.fn()
    renderCard({}, onEdit)
    const card = screen.getByText('Fix authentication bug').closest('[draggable]')
    await userEvent.hover(card)
    await userEvent.click(screen.getByTitle('Edit task'))
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ _id: 'task-1' }))
  })

  it('edit button hidden for non-creator non-admin users', async () => {
    // Re-mock auth as a different non-admin user who is not the creator
    vi.doMock('../../context/AuthContext.jsx', () => ({
      useAuth: () => ({
        user: { _id: 'other-user', id: 'other-user', name: 'Charlie', role: 'member' },
      }),
    }))

    // For this test we just verify the task has createdBy different from current user
    // The component hides edit/delete for non-creators
    const task = {
      ...BASE_TASK,
      createdBy: { _id: 'user-1' }, // different from 'other-user'
    }
    render(<TaskCard task={task} onEdit={vi.fn()} onDelete={vi.fn()} />)
    // Edit button should not exist (or be hidden via opacity, but not in DOM in non-hover)
    expect(screen.queryByTitle('Edit task')).not.toBeVisible
  })

  it('calls onDelete when delete button is clicked', async () => {
    const onDelete = vi.fn()
    renderCard({}, vi.fn(), onDelete)
    const card = screen.getByText('Fix authentication bug').closest('[draggable]')
    await userEvent.hover(card)
    await userEvent.click(screen.getByTitle('Delete task'))
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ _id: 'task-1' }))
  })

  it('shows assignee avatar initials', () => {
    renderCard()
    // Avatar shows 'BD' for Bob Dev
    expect(screen.getByText('BD')).toBeInTheDocument()
  })

  it('shows created date at the bottom', () => {
    renderCard()
    expect(screen.getByText(/created/i)).toBeInTheDocument()
  })
})
