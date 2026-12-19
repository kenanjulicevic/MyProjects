
import { useEffect, useState } from 'react'
import './App.css'

// Privremeni podaci za testiranje.
// Kasnije će ih zamijeniti podaci iz SQLite baze.
const initialTasks = [
  { id: 1, title: 'Finish database design', category: 'Development', priority: 'High', status: 'Ongoing', deadline: '2026-12-20' },
  { id: 2, title: 'Read Rust documentation', category: 'Learning', priority: 'Medium', status: 'Ongoing', deadline: '2026-12-21' },
  { id: 3, title: 'Create dashboard layout', category: 'Development', priority: 'High', status: 'Pending', deadline: '2026-12-22' },
  { id: 4, title: 'Review project structure', category: 'Planning', priority: 'Low', status: 'Completed', deadline: '2026-12-18' },
]

const initialCategories = [
  { id: 1, name: 'Development', color: '#8b9cf7' },
  { id: 2, name: 'Learning', color: '#63b99a' },
  { id: 3, name: 'Planning', color: '#e5a85c' },
]

const statuses = ['All', 'Ongoing', 'Pending', 'Completed']

// GLAVNA KOMPONENTA
function App() {
  const [page, setPage] = useState('Overview')
  const [theme, setTheme] = useState('dark')
  const [tasks, setTasks] = useState(initialTasks)
  const [categories, setCategories] = useState(initialCategories)
  const [modal, setModal] = useState(null)

  // Dodavanje taska
  function addTask(task) {
    setTasks(current => [...current, { ...task, id: Date.now() }])
    setModal(null)
  }

  // Promjena podataka taska
  function updateTask(id, changes) {
    setTasks(current =>
      current.map(task =>
        task.id === id ? { ...task, ...changes } : task
      )
    )
  }

  // Brisanje taska
  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id))
  }

  // Dodavanje kategorije
  function addCategory(category) {
    setCategories(current => [...current, { ...category, id: Date.now() }])
  }

  // Brisanje kategorije
  function deleteCategory(id) {
    const category = categories.find(item => item.id === id)

    // Ne dozvoljavamo brisanje kategorije koja se koristi.
    if (category && tasks.some(task => task.category === category.name)) {
      alert('This category is assigned to a task. Move those tasks first.')
      return
    }

    setCategories(current => current.filter(item => item.id !== id))
  }

  return (
    <div className={`app ${theme}`}>

      <Sidebar
        page={page}
        navigate={setPage}
        setModal={setModal}
      />

      <main className="main-content">

        {/* Gornja navigacija */}
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              WORKSPACE / {page.toUpperCase()}
            </div>
            <h1>{page}</h1>
          </div>

          <div className="topbar-actions">
            <button
              className="plain-button"
              onClick={() => setModal('categories')}
            >
              Categories
            </button>

            <button
              className="icon-button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? '☼' : '☾'}
            </button>
          </div>
        </header>

        {/* Prikaz odabrane stranice */}
        {page === 'Overview' && (
          <Dashboard
            tasks={tasks}
            navigate={setPage}
            updateTask={updateTask}
          />
        )}

        {page === 'Manage Tasks' && (
          <ManageTasks
            tasks={tasks}
            updateTask={updateTask}
            deleteTask={deleteTask}
          />
        )}

        {page === 'Settings' && (
          <Settings
            theme={theme}
            setTheme={setTheme}
          />
        )}

      </main>

      {/* Modal za dodavanje taska */}
      {modal === 'task' && (
        <Modal title="New task" onClose={() => setModal(null)}>
          <TaskForm
            categories={categories}
            onSave={addTask}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {/* Modal za upravljanje kategorijama */}
      {modal === 'categories' && (
        <Modal title="Manage categories" onClose={() => setModal(null)}>
          <CategoryManager
            categories={categories}
            addCategory={addCategory}
            deleteCategory={deleteCategory}
          />
        </Modal>
      )}

    </div>
  )
}


// SIDEBAR
function Sidebar({ page, navigate, setModal }) {
  return (
    <aside className="sidebar">

      <div>
        <div className="brand">
          <span className="brand-symbol">progmag.</span>
        </div>

        <div className="nav-section-label">WORKSPACE</div>

        <nav>
          <button
            className="new-task-sidebar"
            onClick={() => setModal('task')}
          >
            <span>+</span> New task
          </button>

          <button
            className="new-categorie-sidebar"
            onClick={() => setModal('categories')}
          >
            <span>+</span> New Category
          </button>

          <button
            className={`nav-link ${page === 'Overview' ? 'active' : ''}`}
            onClick={() => navigate('Overview')}
          >
            <span>◫</span> Overview
          </button>

          <button
            className={`nav-link ${page === 'Manage Tasks' ? 'active' : ''}`}
            onClick={() => navigate('Manage Tasks')}
          >
            <span>☷</span> Manage tasks
          </button>
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          className={`nav-link ${page === 'Settings' ? 'active' : ''}`}
          onClick={() => navigate('Settings')}
        >
          <span>⚙</span> Settings
        </button>
      </div>

    </aside>
  )
}


// DASHBOARD
function Dashboard({ tasks, navigate, updateTask }) {
  // Izdvajamo taskove prema statusu.
  const ongoing = tasks.filter(task => task.status === 'Ongoing')
  const pending = tasks.filter(task => task.status === 'Pending')
  const completed = tasks.filter(task => task.status === 'Completed')

  // Procenat završenih taskova.
  const progress = tasks.length
    ? Math.round(completed.length / tasks.length * 100)
    : 0

  // Pronalazimo četiri najbliža roka.
  const upcoming = tasks
    .filter(task => task.status !== 'Completed' && task.deadline !== 'No deadline')
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4)

  return (
    <div className="page-content">

      <div className="overview-summary">
        <div>
          <span>All tasks</span>
          <strong>{tasks.length}</strong>
        </div>

        <div>
          <span>Ongoing</span>
          <strong>{ongoing.length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>{pending.length}</strong>
        </div>

        <div>
          <span>Completed</span>
          <strong>{completed.length}</strong>
        </div>
      </div>

      <div className="dashboard-columns">

        <section className="content-section">

          {/* Aktivni taskovi */}
          <div className="section-title">
            <div>
              <h3>Ongoing</h3>
              <span>{ongoing.length} active tasks</span>
            </div>

            <button
              className="plain-button"
              onClick={() => navigate('Manage Tasks')}
            >
              View all →
            </button>
          </div>

          <div className="simple-task-list">
            {ongoing.length === 0 && (
              <p className="empty-message">No ongoing tasks.</p>
            )}

            {ongoing.map(task => (
              <div className="simple-task" key={task.id}>
                <div className="task-main">
                  <span className="task-indicator" />

                  <div>
                    <strong>{task.title}</strong>
                    <small>{task.category} · Due {task.deadline}</small>
                  </div>
                </div>

                <button
                  className="subtle-action"
                  onClick={() => updateTask(task.id, { status: 'Completed' })}
                >
                  Complete
                </button>
              </div>
            ))}
          </div>

          {/* Predstojeći rokovi */}
          <div className="section-title upcoming-title">
            <div>
              <h3>Upcoming deadlines</h3>
              <span>Tasks that need your attention</span>
            </div>
          </div>

          <div className="simple-task-list">
            {upcoming.length === 0 && (
              <p className="empty-message">No upcoming deadlines.</p>
            )}

            {upcoming.map(task => (
              <div className="simple-task" key={task.id}>
                <div className="task-main">
                  <span className={`priority-indicator ${task.priority.toLowerCase().replace(' ', '-')}`} />

                  <div>
                    <strong>{task.title}</strong>
                    <small>{task.category}</small>
                  </div>
                </div>

                <span className="deadline-text">{task.deadline}</span>
              </div>
            ))}
          </div>

        </section>

        {/* Desna strana dashboarda */}
        <aside className="dashboard-side">

          <section className="content-section">
            <div className="section-title">
              <div>
                <h3>Progress</h3>
                <span>Task completion</span>
              </div>
            </div>

            <div className="progress-number">{progress}%</div>

            <div className="progress-track">
              <div style={{ width: `${progress}%` }} />
            </div>

            <p className="progress-caption">
              {completed.length} of {tasks.length} tasks completed
            </p>
          </section>

          <section className="content-section">
            <div className="section-title">
              <div>
                <h3>Pending</h3>
                <span>Waiting to be started</span>
              </div>

              <span className="number-label">{pending.length}</span>
            </div>

            {pending.length === 0 ? (
              <p className="empty-message">Nothing waiting.</p>
            ) : (
              pending.map(task => (
                <div className="pending-line" key={task.id}>
                  <span>{task.title}</span>

                  <button
                    onClick={() => updateTask(task.id, { status: 'Ongoing' })}
                  >
                    Start
                  </button>
                </div>
              ))
            )}
          </section>

        </aside>
      </div>
    </div>
  )
}


// MANAGE TASKS
function ManageTasks({ tasks, updateTask, deleteTask }) {
  const [filter, setFilter] = useState('All')

  // Filtriramo taskove prema odabranom statusu.
  const filtered = filter === 'All'
    ? tasks
    : tasks.filter(task => task.status === filter)

  return (
    <div className="page-content">

      <div className="page-heading-row">
        <div>
          <p className="muted-label">WORKSPACE</p>
          <h2>Manage tasks</h2>
          <p className="subtext">All your tasks in one place.</p>
        </div>
      </div>

      {/* Filteri */}
      <div className="filter-tabs">
        {statuses.map(status => {
          const count = status === 'All'
            ? tasks.length
            : tasks.filter(task => task.status === status).length

          return (
            <button
              key={status}
              className={filter === status ? 'selected' : ''}
              onClick={() => setFilter(status)}
            >
              {status}
              <span>{count}</span>
            </button>
          )
        })}
      </div>

      {/* Tabela taskova */}
      <div className="task-table">

        <div className="table-heading">
          <span>NAME</span>
          <span>CATEGORY</span>
          <span>PRIORITY</span>
          <span>DEADLINE</span>
          <span>STATUS</span>
          <span />
        </div>

        {filtered.map(task => (
          <div className="table-entry" key={task.id}>

            <strong>{task.title}</strong>

            <span className="table-muted">{task.category}</span>

            <span className={`priority-text ${task.priority.toLowerCase().replace(' ', '-')}`}>
              {task.priority}
            </span>

            <span className="table-muted">{task.deadline}</span>

            <select
              value={task.status}
              onChange={event => updateTask(task.id, { status: event.target.value })}
            >
              <option>Pending</option>
              <option>Ongoing</option>
              <option>Completed</option>
            </select>

            <button
              className="row-delete"
              onClick={() => deleteTask(task.id)}
              title="Delete task"
            >
              ×
            </button>

          </div>
        ))}

        {filtered.length === 0 && (
          <p className="empty-message table-empty">No tasks found.</p>
        )}

      </div>

      <p className="table-count">{filtered.length} tasks</p>

    </div>
  )
}


// FORMA ZA NOVI TASK
function TaskForm({ categories, onSave, onCancel }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0]?.name || '')
  const [priority, setPriority] = useState('Medium')
  const [deadline, setDeadline] = useState('')
  const [status, setStatus] = useState('Pending')

  function handleSubmit(event) {
    event.preventDefault()

    if (!title.trim()) return

    onSave({
      title: title.trim(),
      description,
      category,
      priority,
      deadline: deadline || 'No deadline',
      status,
    })
  }

  return (
    <form className="modal-form" onSubmit={handleSubmit}>

      <label>Task name</label>
      <input
        autoFocus
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
        placeholder="Enter task name"
      />

      <label>Description <span>OPTIONAL</span></label>
      <textarea
        value={description}
        onChange={event => setDescription(event.target.value)}
        placeholder="Add a description..."
        rows="3"
      />

      <div className="modal-form-grid">

        <div>
          <label>Category</label>
          <select
            value={category}
            onChange={event => setCategory(event.target.value)}
          >
            {categories.map(item => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}

            {categories.length === 0 && (
              <option value="">No categories</option>
            )}
          </select>
        </div>

        <div>
          <label>Priority</label>
          <select
            value={priority}
            onChange={event => setPriority(event.target.value)}
          >
            {['Very low', 'Low', 'Medium', 'High', 'Very high'].map(item => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Deadline</label>
          <input
            type="date"
            value={deadline}
            onChange={event => setDeadline(event.target.value)}
          />
        </div>

        <div>
          <label>Status</label>
          <select
            value={status}
            onChange={event => setStatus(event.target.value)}
          >
            <option>Pending</option>
            <option>Ongoing</option>
          </select>
        </div>

      </div>

      <div className="modal-actions">
        <button type="button" className="secondary-button" onClick={onCancel}>
          Cancel
        </button>

        <button type="submit" className="primary-button">
          Create task
        </button>
      </div>

    </form>
  )
}


// UPRAVLJANJE KATEGORIJAMA
function CategoryManager({ categories, addCategory, deleteCategory }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#8b9cf7')

  function handleSubmit(event) {
    event.preventDefault()

    const categoryName = name.trim()

    if (!categoryName) return

    // Provjera da li kategorija već postoji.
    const alreadyExists = categories.some(
      item => item.name.toLowerCase() === categoryName.toLowerCase()
    )

    if (alreadyExists) {
      alert('A category with this name already exists.')
      return
    }

    addCategory({ name: categoryName, color })
    setName('')
  }

  return (
    <div className="category-manager">

      <form className="category-add-form" onSubmit={handleSubmit}>
        <input
          value={name}
          onChange={event => setName(event.target.value)}
          placeholder="Category name"
          required
        />

        <input
          type="color"
          value={color}
          onChange={event => setColor(event.target.value)}
          title="Category color"
        />

        <button className="primary-button" type="submit">
          Add
        </button>
      </form>

      <div className="modal-category-list">

        {categories.map(category => (
          <div className="modal-category-row" key={category.id}>

            <span
              className="category-swatch"
              style={{ background: category.color }}
            />

            <strong>{category.name}</strong>

            <button
              className="row-delete"
              onClick={() => deleteCategory(category.id)}
            >
              ×
            </button>

          </div>
        ))}

        {categories.length === 0 && (
          <p className="empty-message">No categories yet.</p>
        )}

      </div>
    </div>
  )
}


// ZAJEDNIČKI MODAL
function Modal({ title, onClose, children }) {

  // Zatvaranje modala pritiskom na Escape.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="modal-window"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >

        <header className="modal-header">
          <h2>{title}</h2>

          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        {children}

      </section>
    </div>
  )
}


// SETTINGS
function Settings({ theme, setTheme }) {
  return (
    <div className="page-content">

      <div className="page-heading-row">
        <div>
          <p className="muted-label">PREFERENCES</p>
          <h2>Settings</h2>
          <p className="subtext">Configure your workspace.</p>
        </div>
      </div>

      <section className="content-section settings-section">

        <div>
          <strong>Appearance</strong>
          <p className="subtext">Choose your preferred color scheme.</p>
        </div>

        <div className="theme-switch">
          <button
            className={theme === 'light' ? 'selected' : ''}
            onClick={() => setTheme('light')}
          >
            Light
          </button>

          <button
            className={theme === 'dark' ? 'selected' : ''}
            onClick={() => setTheme('dark')}
          >
            Dark
          </button>
        </div>

      </section>
    </div>
  )
}

export default App