import React, { useState, useEffect, useRef } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Kanban, List, CheckSquare, LogOut, Plus, X,
  Calendar, Tag, Flag, Search, ChevronDown, MoreHorizontal,
  Grip, Clock, TrendingUp, Users, AlertCircle, Circle, CheckCircle2
} from 'lucide-react'
import './styles/globals.css'

/* ── Types ─────────────────────────────────────────── */
type Priority = 'urgent' | 'high' | 'medium' | 'low'
type Status   = 'todo' | 'doing' | 'review' | 'done'
interface Task {
  id: number; title: string; description: string
  priority: Priority; status: Status
  tags: string[]; due: string; assignee: string
}

/* ── Auth Store ─────────────────────────────────────── */
let _u: any = JSON.parse(localStorage.getItem('tf3_u') || 'null')
let _t = localStorage.getItem('tf3_t') || ''
const _ls: (() => void)[] = []
const auth = {
  get user()  { return _u },
  get isAuth(){ return !!_t },
  login(name: string) {
    _u = { name }; _t = 'demo'
    localStorage.setItem('tf3_u', JSON.stringify(_u))
    localStorage.setItem('tf3_t', _t)
    _ls.forEach(l => l())
  },
  logout() {
    _u = null; _t = ''
    localStorage.removeItem('tf3_u'); localStorage.removeItem('tf3_t')
    _ls.forEach(l => l())
  },
  sub(f: () => void) { _ls.push(f); return () => { const i = _ls.indexOf(f); if (i > -1) _ls.splice(i, 1) } }
}
function useAuth() {
  const [, s] = useState(0)
  useEffect(() => auth.sub(() => s(t => t + 1)), [])
  return { user: auth.user, isAuth: auth.isAuth, logout: auth.logout }
}

/* ── Seed Data ──────────────────────────────────────── */
const SEED: Task[] = [
  { id: 1, title: 'Design new onboarding flow', description: 'Redesign the first-time user onboarding with progressive disclosure', priority: 'urgent', status: 'doing', tags: ['Design', 'UX'], due: '2026-03-25', assignee: 'AO' },
  { id: 2, title: 'API rate limiting middleware', description: 'Implement token bucket algorithm for per-user rate limiting', priority: 'high', status: 'todo', tags: ['Backend', 'Security'], due: '2026-03-28', assignee: 'KM' },
  { id: 3, title: 'Write unit tests for auth module', description: 'Achieve 90% coverage on authentication flows', priority: 'high', status: 'review', tags: ['Testing'], due: '2026-03-22', assignee: 'JO' },
  { id: 4, title: 'Update privacy policy', description: 'Legal review required before Q2 launch', priority: 'medium', status: 'todo', tags: ['Legal', 'Docs'], due: '2026-04-01', assignee: 'AO' },
  { id: 5, title: 'Fix Safari flex layout bug', description: 'Dashboard grid breaks on Safari 17.x — needs vendor prefixes', priority: 'urgent', status: 'doing', tags: ['Frontend', 'Bug'], due: '2026-03-20', assignee: 'KM' },
  { id: 6, title: 'Migrate to PostgreSQL 16', description: 'Current version reaches EOL in June. Plan migration with zero downtime', priority: 'medium', status: 'todo', tags: ['Backend', 'DevOps'], due: '2026-04-15', assignee: 'JO' },
  { id: 7, title: 'Stripe webhook handler', description: 'Handle payment success, failure, and refund events', priority: 'high', status: 'done', tags: ['Backend', 'Payments'], due: '2026-03-18', assignee: 'AO' },
  { id: 8, title: 'Mobile responsive nav', description: 'Hamburger menu and slide drawer for mobile breakpoints', priority: 'medium', status: 'done', tags: ['Frontend', 'Mobile'], due: '2026-03-15', assignee: 'KM' },
  { id: 9, title: 'Email notification templates', description: 'Design and implement HTML email templates for all user events', priority: 'low', status: 'todo', tags: ['Email', 'Design'], due: '2026-04-10', assignee: 'JO' },
  { id: 10, title: 'Performance audit', description: 'Lighthouse score below 70 — identify and resolve bottlenecks', priority: 'high', status: 'review', tags: ['Performance'], due: '2026-03-26', assignee: 'AO' },
]

const COLS: { id: Status; label: string; color: string }[] = [
  { id: 'todo',   label: 'To Do',       color: '#8B949E' },
  { id: 'doing',  label: 'In Progress', color: '#58A6FF' },
  { id: 'review', label: 'In Review',   color: '#D29922' },
  { id: 'done',   label: 'Done',        color: '#3FB950' },
]

const PRIORITY_META: Record<Priority, { label: string; color: string; bg: string }> = {
  urgent: { label: 'Urgent', color: '#F85149', bg: 'rgba(248,81,73,0.12)' },
  high:   { label: 'High',   color: '#D29922', bg: 'rgba(210,153,34,0.12)' },
  medium: { label: 'Medium', color: '#58A6FF', bg: 'rgba(88,166,255,0.12)' },
  low:    { label: 'Low',    color: '#8B949E', bg: 'rgba(139,148,158,0.12)' },
}

/* ── Auth Page ──────────────────────────────────────── */
function AuthPage() {
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    auth.login(name.trim() || 'Team Member')
    navigate('/board')
  }
  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      <div className="auth-left">
        <div className="auth-logo">
          <Kanban size={22} style={{ color: 'var(--accent)' }} />
          <span>TaskFlow</span>
        </div>
        <div className="auth-tagline">
          <div className="auth-big-text">Ship<br />faster.</div>
          <p>Kanban-style project management for modern engineering teams. Move tasks, track progress, hit deadlines.</p>
        </div>
        <div className="auth-stats">
          {[['14', 'Active Tasks'], ['4', 'Sprints Done'], ['3', 'Team Members']].map(([v, l]) => (
            <div key={l} className="auth-stat"><span className="auth-stat-num">{v}</span><span className="auth-stat-label">{l}</span></div>
          ))}
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h2>Welcome to TaskFlow</h2>
          <p className="auth-sub">Enter your name to jump straight into the board</p>
          <form onSubmit={submit} className="auth-form">
            <div className="field-group">
              <label>Your Name</label>
              <input
                className="tf-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Alex Omondi"
                autoFocus
              />
            </div>
            <motion.button
              type="submit"
              className="btn-accent w-full"
              whileHover={{ scale: 1.01 }} whileTap={{ scale: .98 }}
            >
              Open Board →
            </motion.button>
            <p className="auth-demo-note">No account needed · your session is saved locally</p>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── Sidebar ────────────────────────────────────────── */
function Sidebar() {
  const { logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const links = [
    { to: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
    { to: '/board',     icon: <Kanban size={16} />,          label: 'Board' },
    { to: '/list',      icon: <List size={16} />,            label: 'List View' },
    { to: '/completed', icon: <CheckSquare size={16} />,     label: 'Completed' },
  ]
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Kanban size={18} style={{ color: 'var(--accent)' }} />
        <span>TaskFlow</span>
      </div>
      <nav className="sidebar-nav">
        {links.map(l => (
          <Link key={l.to} to={l.to} className={`sidebar-link ${location.pathname === l.to ? 'active' : ''}`}>
            {l.icon}<span>{l.label}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button onClick={() => { auth.logout(); navigate('/') }} className="sidebar-logout">
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  )
}

/* ── Task Modal ─────────────────────────────────────── */
function TaskModal({ onClose, onSave, initial }: {
  onClose: () => void
  onSave: (t: Partial<Task>) => void
  initial?: Partial<Task>
}) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    priority: (initial?.priority || 'medium') as Priority,
    status: (initial?.status || 'todo') as Status,
    tags: initial?.tags?.join(', ') || '',
    due: initial?.due || '',
    assignee: initial?.assignee || '',
  })
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
    })
    onClose()
  }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal"
        initial={{ opacity: 0, y: 24, scale: .97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: .97 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>{initial ? 'Edit Task' : 'New Task'}</h3>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={save} className="modal-body">
          <div className="field-group">
            <label>Title *</label>
            <input className="tf-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Task title…" required />
          </div>
          <div className="field-group">
            <label>Description</label>
            <textarea className="tf-input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What needs to be done?" />
          </div>
          <div className="modal-row">
            <div className="field-group">
              <label>Priority</label>
              <select className="tf-input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Priority }))}>
                {(['urgent', 'high', 'medium', 'low'] as Priority[]).map(p => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label>Status</label>
              <select className="tf-input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}>
                {COLS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-row">
            <div className="field-group">
              <label>Due Date</label>
              <input type="date" className="tf-input" value={form.due} onChange={e => setForm(f => ({ ...f, due: e.target.value }))} />
            </div>
            <div className="field-group">
              <label>Assignee Initials</label>
              <input className="tf-input" value={form.assignee} onChange={e => setForm(f => ({ ...f, assignee: e.target.value.toUpperCase().slice(0, 2) }))} placeholder="AO" maxLength={2} />
            </div>
          </div>
          <div className="field-group">
            <label>Tags (comma-separated)</label>
            <input className="tf-input" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="Frontend, Bug, Design…" />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-accent">Save Task</button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

/* ── Task Card ──────────────────────────────────────── */
function TaskCard({ task, onEdit, onDelete, onMove }: {
  task: Task; onEdit: () => void; onDelete: () => void
  onMove: (s: Status) => void
}) {
  const [menu, setMenu] = useState(false)
  const p = PRIORITY_META[task.priority]
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: .95 }}
      className="tf-card"
    >
      <div className="card-top">
        <span className="priority-badge" style={{ color: p.color, background: p.bg }}>
          <Flag size={9} />{p.label}
        </span>
        <div className="card-menu-wrap">
          <button className="card-menu-btn" onClick={() => setMenu(m => !m)}><MoreHorizontal size={14} /></button>
          {menu && (
            <div className="card-menu">
              <button onClick={() => { onEdit(); setMenu(false) }}>Edit</button>
              {COLS.filter(c => c.id !== task.status).map(c => (
                <button key={c.id} onClick={() => { onMove(c.id); setMenu(false) }}>
                  Move → {c.label}
                </button>
              ))}
              <button className="danger" onClick={() => { onDelete(); setMenu(false) }}>Delete</button>
            </div>
          )}
        </div>
      </div>
      <p className="card-title" onClick={onEdit}>{task.title}</p>
      {task.description && <p className="card-desc">{task.description}</p>}
      <div className="card-tags">
        {task.tags.map(t => <span key={t} className="tag-chip">{t}</span>)}
      </div>
      <div className="card-footer">
        <div className="card-footer-left">
          {task.due && <span className="card-due"><Clock size={10} />{task.due.slice(5).replace('-', '/')}</span>}
        </div>
        {task.assignee && <div className="avatar">{task.assignee}</div>}
      </div>
    </motion.div>
  )
}

/* ── Board View ─────────────────────────────────────── */
function BoardPage({ tasks, setTasks }: { tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>> }) {
  const [modal, setModal] = useState<{ mode: 'new'; col: Status } | { mode: 'edit'; task: Task } | null>(null)
  const [search, setSearch] = useState('')
  const nextId = () => Math.max(0, ...tasks.map(t => t.id)) + 1

  const filtered = tasks.filter(t =>
    !search || t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.tags.some(tg => tg.toLowerCase().includes(search.toLowerCase()))
  )

  const addTask = (col: Status) => setModal({ mode: 'new', col })
  const saveTask = (data: Partial<Task>) => {
    if (modal?.mode === 'new') {
      setTasks(ts => [...ts, { id: nextId(), ...data, status: modal.col } as Task])
    } else if (modal?.mode === 'edit') {
      setTasks(ts => ts.map(t => t.id === modal.task.id ? { ...t, ...data } : t))
    }
  }
  const deleteTask = (id: number) => setTasks(ts => ts.filter(t => t.id !== id))
  const moveTask = (id: number, status: Status) => setTasks(ts => ts.map(t => t.id === id ? { ...t, status } : t))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Board</h1>
          <p className="page-sub">{tasks.length} tasks · {tasks.filter(t => t.status === 'done').length} completed</p>
        </div>
        <div className="page-actions">
          <div className="search-wrap">
            <Search size={13} />
            <input className="search-input" placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn-accent" onClick={() => setModal({ mode: 'new', col: 'todo' })}>
            <Plus size={14} /> New Task
          </button>
        </div>
      </div>
      <div className="board">
        {COLS.map(col => {
          const colTasks = filtered.filter(t => t.status === col.id)
          return (
            <div key={col.id} className="board-col">
              <div className="col-header">
                <div className="col-header-left">
                  <span className="col-dot" style={{ background: col.color }} />
                  <span className="col-label">{col.label}</span>
                  <span className="col-count">{colTasks.length}</span>
                </div>
                <button className="col-add-btn" onClick={() => addTask(col.id)}><Plus size={13} /></button>
              </div>
              <div className="col-cards">
                <AnimatePresence>
                  {colTasks.map(task => (
                    <TaskCard
                      key={task.id} task={task}
                      onEdit={() => setModal({ mode: 'edit', task })}
                      onDelete={() => deleteTask(task.id)}
                      onMove={s => moveTask(task.id, s)}
                    />
                  ))}
                </AnimatePresence>
                {colTasks.length === 0 && (
                  <div className="col-empty" onClick={() => addTask(col.id)}>
                    <Plus size={14} /> Add task
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <AnimatePresence>
        {modal && (
          <TaskModal
            onClose={() => setModal(null)}
            onSave={saveTask}
            initial={modal.mode === 'edit' ? modal.task : { status: modal.col }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── List View ──────────────────────────────────────── */
function ListView({ tasks, setTasks }: { tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>> }) {
  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [modal, setModal] = useState<Task | null>(null)

  const filtered = tasks.filter(t => {
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase())
    const matchPriority = filterPriority === 'all' || t.priority === filterPriority
    return matchSearch && matchPriority
  })

  const toggle = (id: number) => setTasks(ts => ts.map(t =>
    t.id === id ? { ...t, status: t.status === 'done' ? 'todo' : 'done' } : t
  ))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">All Tasks</h1>
          <p className="page-sub">{filtered.length} of {tasks.length} tasks</p>
        </div>
        <div className="page-actions">
          <div className="search-wrap">
            <Search size={13} />
            <input className="search-input" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="tf-input" style={{ width: 130 }} value={filterPriority} onChange={e => setFilterPriority(e.target.value as any)}>
            <option value="all">All priority</option>
            {(['urgent', 'high', 'medium', 'low'] as Priority[]).map(p => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
          </select>
        </div>
      </div>
      <div className="list-table">
        <div className="list-thead">
          <span style={{ flex: 1 }}>Task</span>
          <span style={{ width: 100 }}>Priority</span>
          <span style={{ width: 100 }}>Status</span>
          <span style={{ width: 80 }}>Due</span>
          <span style={{ width: 50 }}>Who</span>
        </div>
        <AnimatePresence>
          {filtered.map((task, i) => {
            const col = COLS.find(c => c.id === task.status)!
            const p = PRIORITY_META[task.priority]
            return (
              <motion.div
                key={task.id}
                className="list-row"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * .03 }}
              >
                <div className="list-check" onClick={() => toggle(task.id)}>
                  {task.status === 'done'
                    ? <CheckCircle2 size={16} style={{ color: '#3FB950' }} />
                    : <Circle size={16} style={{ color: '#30363D' }} />}
                </div>
                <span className={`list-title ${task.status === 'done' ? 'done' : ''}`} onClick={() => setModal(task)}>
                  {task.title}
                </span>
                <span className="priority-badge" style={{ width: 90, color: p.color, background: p.bg, justifyContent: 'center' }}>
                  {p.label}
                </span>
                <span className="status-pill" style={{ width: 90, color: col.color, background: `${col.color}18`, justifyContent: 'center' }}>
                  {col.label}
                </span>
                <span className="list-due">{task.due ? task.due.slice(5).replace('-', '/') : '—'}</span>
                {task.assignee ? <div className="avatar" style={{ width: 26, height: 26, fontSize: 9 }}>{task.assignee}</div> : <span style={{ width: 26 }} />}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {modal && (
          <TaskModal
            onClose={() => setModal(null)}
            onSave={data => { setTasks(ts => ts.map(t => t.id === modal.id ? { ...t, ...data } : t)); setModal(null) }}
            initial={modal}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Dashboard ──────────────────────────────────────── */
function Dashboard({ tasks }: { tasks: Task[] }) {
  const { user } = useAuth()
  const now = new Date()
  const byStatus = (s: Status) => tasks.filter(t => t.status === s).length
  const overdue = tasks.filter(t => t.due && new Date(t.due) < now && t.status !== 'done').length

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good {now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}</h1>
          <p className="page-sub">{now.toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link to="/board" className="btn-accent"><Plus size={14} /> Open Board</Link>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Tasks',  val: tasks.length,    color: '#58A6FF', icon: <Kanban size={18} /> },
          { label: 'In Progress',  val: byStatus('doing'), color: '#58A6FF', icon: <TrendingUp size={18} /> },
          { label: 'In Review',    val: byStatus('review'), color: '#D29922', icon: <AlertCircle size={18} /> },
          { label: 'Completed',    val: byStatus('done'),  color: '#3FB950', icon: <CheckCircle2 size={18} /> },
          { label: 'Overdue',      val: overdue,           color: '#F85149', icon: <Clock size={18} /> },
        ].map((s, i) => (
          <motion.div key={s.label} className="stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}>
            <div className="stat-icon" style={{ color: s.color }}>{s.icon}</div>
            <div className="stat-num" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="dash-card">
          <h3>Priority Breakdown</h3>
          <div className="priority-bars">
            {(['urgent', 'high', 'medium', 'low'] as Priority[]).map(p => {
              const count = tasks.filter(t => t.priority === p).length
              const pct = tasks.length ? Math.round((count / tasks.length) * 100) : 0
              const meta = PRIORITY_META[p]
              return (
                <div key={p} className="priority-bar-row">
                  <span className="priority-bar-label">{meta.label}</span>
                  <div className="priority-bar-track">
                    <motion.div className="priority-bar-fill" style={{ background: meta.color }}
                      initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: .8 }} />
                  </div>
                  <span className="priority-bar-count">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="dash-card">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            {tasks.slice(0, 5).map(t => {
              const col = COLS.find(c => c.id === t.status)!
              return (
                <div key={t.id} className="activity-row">
                  <span className="activity-dot" style={{ background: col.color }} />
                  <div className="activity-info">
                    <p className="activity-title">{t.title}</p>
                    <p className="activity-meta">{col.label} · {t.priority}</p>
                  </div>
                  {t.assignee && <div className="avatar" style={{ width: 24, height: 24, fontSize: 9 }}>{t.assignee}</div>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Completed ──────────────────────────────────────── */
function CompletedPage({ tasks }: { tasks: Task[] }) {
  const done = tasks.filter(t => t.status === 'done')
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Completed</h1>
          <p className="page-sub">{done.length} tasks done</p>
        </div>
      </div>
      <div className="completed-grid">
        {done.map((task, i) => (
          <motion.div key={task.id} className="completed-card"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .05 }}>
            <CheckCircle2 size={16} style={{ color: '#3FB950', flexShrink: 0 }} />
            <div>
              <p className="completed-title">{task.title}</p>
              <div className="card-tags" style={{ marginTop: 4 }}>
                {task.tags.map(t => <span key={t} className="tag-chip">{t}</span>)}
              </div>
            </div>
            {task.assignee && <div className="avatar" style={{ width: 26, height: 26, fontSize: 9, marginLeft: 'auto' }}>{task.assignee}</div>}
          </motion.div>
        ))}
        {done.length === 0 && <div style={{ color: 'var(--muted)', textAlign: 'center', padding: '48px' }}>No completed tasks yet.</div>}
      </div>
    </div>
  )
}

/* ── App Shell ──────────────────────────────────────── */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <Sidebar />
      <main className="main">{children}</main>
    </div>
  )
}

function Protected({ children }: { children: React.ReactNode }) {
  const { isAuth } = useAuth()
  return isAuth ? <>{children}</> : <Navigate to="/" replace />
}

function App() {
  const { isAuth } = useAuth()
  const [tasks, setTasks] = useState<Task[]>(SEED)

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={isAuth ? <Navigate to="/board" /> : <AuthPage />} />
        <Route path="/dashboard" element={<Protected><Shell><Dashboard tasks={tasks} /></Shell></Protected>} />
        <Route path="/board"     element={<Protected><Shell><BoardPage tasks={tasks} setTasks={setTasks} /></Shell></Protected>} />
        <Route path="/list"      element={<Protected><Shell><ListView tasks={tasks} setTasks={setTasks} /></Shell></Protected>} />
        <Route path="/completed" element={<Protected><Shell><CompletedPage tasks={tasks} /></Shell></Protected>} />
        <Route path="*"          element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
