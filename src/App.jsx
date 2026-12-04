import {
  CalendarDays,
  Check, CheckCheck, Circle, ClipboardList, ListTodo,
  Moon,
  Pencil,
  Plus, Search,
  Sparkles,
  Sun,
  Trash2, X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
const STORAGE_KEY = 'TODO-todos-v1'

function readTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : [
      { id: 1, title: 'Plan my day', description: 'Write down the most important things to do.', completed: false, createdAt: Date.now() },
      { id: 2, title: 'Finish the React project', description: 'Build and test the todo application.', completed: false, createdAt: Date.now() },
      { id: 3, title: 'Take a short break', description: 'Step away from the screen for a few minutes.', completed: true, createdAt: Date.now() },
      { id: 4, title: 'Read a book', description: 'Spend some time reading a chapter of a book.', completed:false, createdAt: Date.now() },
    ]
  } catch {
    return []
  }
}

export default function App() {
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [todos, setTodos] = useState(readTodos)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const completedCount = todos.filter(todo => todo.completed).length
  const activeCount = todos.length - completedCount
  const visibleTodos = useMemo(() => {
    const term = search.trim().toLowerCase()
    return todos
      .filter(todo => filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed))
      .filter(todo => !term || `${todo.title} ${todo.description}`.toLowerCase().includes(term))
      .sort((a, b) => b.createdAt - a.createdAt)
  }, [todos, filter, search])

  function resetForm() {
    setTitle('')
    setDescription('')
    setDueDate("")
    setDueTime("")
    
    setEditingId(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return

    if (editingId !== null) {
      setTodos(current => current.map(todo =>
        todo.id === editingId ? { ...todo, title: cleanTitle, description: description.trim() } : todo
      ))
    } else {
      setTodos(current => [
        { id: Date.now(), title: cleanTitle, description: description.trim(), completed: false, createdAt: Date.now() },
        ...current,
      ])
    }
    resetForm()
  }

  function startEdit(todo) {
    setEditingId(todo.id)
    setTitle(todo.title)
    setDescription(todo.description)
    document.getElementById('todo-title')?.focus()
  }

  function toggleTodo(id) {
    setTodos(current => current.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  function deleteTodo(id) {
    setTodos(current => current.filter(todo => todo.id !== id))
    if (editingId === id) resetForm()
  }

  function clearCompleted() {
    setTodos(current => current.filter(todo => !todo.completed))
  }

  const filters = [
    { id: 'all', label: 'All tasks', count: todos.length, icon: ListTodo },
    { id: 'active', label: 'Active', count: activeCount, icon: Circle },
    { id: 'completed', label: 'Completed', count: completedCount, icon: CheckCheck },
  ]

  return (
    <main className={dark ? 'app-shell dark' : 'app-shell'}>
      <div className="app-layout">
        <aside className="sidebar">
          <a className="brand" href="#" aria-label="TODO home">
            <span className="brand-icon"><CheckCheck size={21} /></span>
            <span>TODO<span className="brand-dot">.</span></span>
          </a>

          <div className="sidebar-label">WORKSPACE</div>
          <nav className="filter-nav" aria-label="Task filters">
            {filters.map(({ id, label, count, icon: Icon }) => (
              <button
                className={`filter-button ${filter === id ? 'selected' : ''}`}
                key={id}
                onClick={() => setFilter(id)}
              >
                <Icon size={18} />
                <span>{label}</span>
                <span className="filter-count">{count}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="mini-card">
              <div className="mini-card-icon"><Sparkles size={18} /></div>
              <strong>One step at a time.</strong>
              <p>Small progress is still progress. Keep going!</p>
            </div>
            <button className="theme-button" onClick={() => setDark(value => !value)}>
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              {dark ? 'Light appearance' : 'Dark appearance'}
            </button>
          </div>
        </aside>

        <section className="main-panel">
          <header className="topbar">
            <div className="breadcrumb">Workspace <span>/</span> My tasks</div>
            <div className="topbar-date"><CalendarDays size={16} /> Your personal task space</div>
          </header>

          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow"><Sun size={14} /> MAKE TODAY COUNT</div>
                <h1>My tasks<span className="heading-dot">.</span></h1>
                <p>Keep your day organized, one task at a time.</p>
              </div>
              <div className="date-chip"><CalendarDays size={16} /> {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple"><ClipboardList size={19} /></div>
                <div><span>Total tasks</span><strong>{todos.length}</strong></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon orange"><Circle size={19} /></div>
                <div><span>To do</span><strong>{activeCount}</strong></div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green"><Check size={19} /></div>
                <div><span>Completed</span><strong>{completedCount}</strong></div>
              </div>
            </div>

            <section className="task-section">
              <div className="section-heading">
                <div>
                  <h2>{filter === 'all' ? 'Your task list' : filter === 'active' ? 'Active tasks' : 'Completed tasks'}</h2>
                  <p>You have {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left to complete.</p>
                </div>
                {completedCount > 0 && (
                  <button className="text-button" onClick={clearCompleted}>Clear completed</button>
                )}
              </div>

              <form className="add-form" onSubmit={handleSubmit}>
                <div className="form-fields">
                  <label className="sr-only" htmlFor="todo-title">Task title</label>
                  <input
                    id="todo-title"
                    value={title}
                    onChange={event => setTitle(event.target.value)}
                    placeholder="What needs to get done?"
                    maxLength={100}
                    required
                  />
                  <label className="sr-only" htmlFor="todo-description">Task description</label>
                  <input
                    id="todo-description"
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                    placeholder="Add a note (optional)"
                    maxLength={240}
                  />
                </div>
                <div className="form-actions">
                  {editingId !== null && <button type="button" className="cancel-button" onClick={resetForm}>Cancel</button>}
                  <button className="add-button" type="submit">
                    {editingId !== null ? <Check size={17} /> : <Plus size={18} />}
                    {editingId !== null ? 'Save changes' : 'Add task'}
                  </button>
                </div>
              </form>

              <div className="list-toolbar">
                <span>{visibleTodos.length} {visibleTodos.length === 1 ? 'task' : 'tasks'}</span>
                <div className="search-box">
                  <Search size={16} />
                  <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" />
                  {search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}
                </div>
              </div>

              <div className="todo-list">
                {visibleTodos.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon"><ClipboardList size={25} /></div>
                    <h3>{search ? 'No matching tasks' : 'Nothing here yet'}</h3>
                    <p>{search ? 'Try another search term.' : 'Add a task above and make a start.'}</p>
                  </div>
                ) : visibleTodos.map(todo => (
                  <article className={`todo-item ${todo.completed ? 'is-completed' : ''}`} key={todo.id}>
                    <button
                      className="complete-button"
                      onClick={() => toggleTodo(todo.id)}
                      aria-label={todo.completed ? `Mark ${todo.title} as active` : `Complete ${todo.title}`}
                    >
                      {todo.completed ? <span className="checked-circle"><Check size={14} /></span> : <span className="unchecked-circle" />}
                    </button>
                    <div className="todo-copy">
                      <h3>{todo.title}</h3>
                      {todo.description && <p>{todo.description}</p>}
                    </div>
                    <div className="todo-actions">
                      <button onClick={() => startEdit(todo)} aria-label={`Edit ${todo.title}`} title="Edit task"><Pencil size={16} /></button>
                      <button onClick={() => deleteTodo(todo.id)} aria-label={`Delete ${todo.title}`} title="Delete task"><Trash2 size={16} /></button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <footer className="footer-note">
              <span><CheckCheck size={15} /> Your tasks are saved automatically on this device.</span>
              <span>Made for a more focused day.</span>
            </footer>
          </div>
        </section>
      </div>
    </main>
  )
}
