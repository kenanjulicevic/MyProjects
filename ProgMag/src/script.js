import { invoke } from '@tauri-apps/api/core'
import { Calendar } from 'fullcalendar'
import themePlugin from 'fullcalendar/themes/pulse'
import dayGridPlugin from 'fullcalendar/daygrid'

import 'fullcalendar/skeleton.css'
import 'fullcalendar/themes/pulse/theme.css'
import 'fullcalendar/themes/pulse/palettes/blue.css'
import interactionPlugin from 'fullcalendar/interaction'

// GLAVNO STANJE APLIKACIJE

let page = 'Overview'
let theme = 'dark'
let tasks = []
let categories = []
let widgetPositions = JSON.parse(localStorage.getItem('widgetPositions') ?? '{}')
let topZ = 1

const pageContent = document.getElementById('page-content')
const pageTitle = document.getElementById('page-title')
const breadcrumb = document.getElementById('breadcrumb')
const app = document.getElementById('app')

// NAVIGACIJA

function navigate(newPage) {
    page = newPage

    pageTitle.textContent = page
    breadcrumb.textContent = `WORKSPACE / ${page.toUpperCase()}`

    document.querySelectorAll('[data-page]').forEach(button => {
        button.classList.toggle('active', button.dataset.page === page)
    })

    renderPage()
}

// TEMA

function setTheme(newTheme) {
    theme = newTheme
    app.className = `app ${theme}`

    document.getElementById('theme-button').textContent =
        theme === 'dark' ? '☼' : '☾'

    renderPage()
}

function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
}

// PRIKAZ STRANICE

function renderPage() {
    if (page === 'Overview') renderDashboard()
    if (page === 'Manage Tasks') renderManageTasks()
    if (page === 'Settings') renderSettings()
    if (page === 'Calendar') renderCalendar()
}

// POMOĆNE FUNKCIJE

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character])
}

function formatDeadline(deadline) {
    if (!deadline) return 'No deadline'

    return new Date(Number(deadline)).toLocaleString('bs-BA', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

function getCategoryName(id) {
    return categories.find(c => c.id === id)?.name ?? 'No category'
}

// KALENDAR

let calendar

function renderCalendar() {
    calendar?.destroy()
    pageContent.innerHTML = '<div id="calendar"></div>'

    const now = new Date()

    calendar = new Calendar(document.getElementById('calendar'), {
        plugins: [themePlugin, dayGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        firstDay: 1,
        height: 'calc(100vh - 160px)',
        colorScheme: theme,

        //mjesec i godina gore , strelice desno i lijevo
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: ''
        },
        titleFormat: { year: 'numeric', month: 'long' },

        //ne moze se ic prije trenurnog mjeseca
        validRange: {
            start: new Date(now.getFullYear(), now.getMonth(), 1)
        },

        //task kao obojena traka unutar dana
        eventDisplay: 'block',
        eventTimeFormat: {hour: '2-digit', minute: '2-digit', hour12: false},

        eventClick: info => openTaskDetails(Number(info.event.id)),

        dateClick: info => {
            openTaskModal()
            document.getElementById('task-date').value = info.dateStr
        },


        events: tasks
            .filter(task => task.deadline)
            .map(task => ({
                id: String(task.id),
                title: task.title,
                start: new Date(Number(task.deadline)),
                color: task.status === 'Completed'
                    ? '#888888'
                    : categories.find(c => c.id === task.categoryId)?.color ?? '#a6b0ff'
            }))
    })
    
    calendar.render()
}


// DASHBOARD

function renderDashboard() {
    const ongoing = tasks.filter(task => task.status === 'InProgress')
    const pending = tasks.filter(task => task.status === 'Pending')
    const completed = tasks.filter(task => task.status === 'Completed')

    const upcoming = tasks
        .filter(task => task.status !== 'Completed' && task.deadline)
        .sort((a, b) => a.deadline - b.deadline)
        .slice(0, 5)

    const progress = tasks.length
        ? Math.round(completed.length / tasks.length * 100)
        : 0

    pageContent.innerHTML = `
        <div class="overview-summary">
            <div><span>All tasks</span><strong>${tasks.length}</strong></div>
            <div><span>Ongoing</span><strong>${ongoing.length}</strong></div>
            <div><span>Pending</span><strong>${pending.length}</strong></div>
            <div><span>Completed</span><strong>${completed.length}</strong></div>
        </div>

        <div class="dashboard-columns">
            <section class="content-section">
                <div class="section-title">
                    <div>
                        <h3>Ongoing</h3>
                        <span>${ongoing.length} active tasks</span>
                    </div>
                    <button class="plain-button" id="view-all-button">View all →</button>
                </div>

                <div class="simple-task-list">
                    ${ongoing.length === 0
                        ? '<p class="empty-message">No ongoing tasks.</p>'
                        : ongoing.map(task => `
                            <div class="simple-task">
                                <div class="task-main">
                                    <span class="task-indicator"></span>
                                    <div>
                                        <strong>${escapeHTML(task.title)}</strong>
                                        <small>${escapeHTML(getCategoryName(task.categoryId))} · Due ${escapeHTML(formatDeadline(task.deadline))}</small>
                                    </div>
                                </div>
                                <button class="subtle-action" data-complete="${task.id}">Complete</button>
                            </div>
                        `).join('')
                    }
                </div>

                <div class="section-title upcoming-title">
                    <div>
                        <h3>Upcoming deadlines</h3>
                        <span>Tasks that need your attention</span>
                    </div>
                </div>

                <div class="simple-task-list">
                    ${upcoming.length === 0
                        ? '<p class="empty-message">No upcoming deadlines.</p>'
                        : upcoming.map(task => `
                            <div class="pending-line">
                                <span>${escapeHTML(task.title)}</span>
                                <small>${task.deadline < Date.now() ? 'Overdue · ' : ''}${escapeHTML(formatDeadline(task.deadline))}</small>
                            </div>
                        `).join('')
                    }
                </div>
            </section>

            <aside class="dashboard-side">
                <section class="content-section">
                    <div class="section-title">
                        <div>
                            <h3>Progress</h3>
                            <span>Task completion</span>
                        </div>
                    </div>

                    <div class="progress-number">${progress}%</div>
                    <div class="progress-track">
                        <div style="width: ${progress}%"></div>
                    </div>
                    <p class="progress-caption">
                        ${completed.length} of ${tasks.length} tasks completed
                    </p>
                </section>

                <section class="content-section">
                    <div class="section-title">
                        <div>
                            <h3>Pending</h3>
                            <span>Waiting to be started</span>
                        </div>
                        <span class="number-label">${pending.length}</span>
                    </div>

                    ${pending.length === 0
                        ? '<p class="empty-message">Nothing waiting.</p>'
                        : pending.map(task => `
                            <div class="pending-line">
                                <span>${escapeHTML(task.title)}</span>
                                <button data-start="${task.id}">Start</button>
                            </div>
                        `).join('')
                    }
                </section>
            </aside>
        </div>
    `

    document.getElementById('view-all-button')
        .addEventListener('click', () => navigate('Manage Tasks'))

    document.querySelectorAll('[data-complete]').forEach(button => {
        button.addEventListener('click', () =>
            updateTaskStatus(Number(button.dataset.complete), 'Completed'))
    })

    document.querySelectorAll('[data-start]').forEach(button => {
        button.addEventListener('click', () =>
            updateTaskStatus(Number(button.dataset.start), 'InProgress'))
    })
}

// MANAGE TASKS

function renderManageTasks() {
    pageContent.innerHTML = `
        <div class="widget-board" id="widget-board">
            ${tasks.length === 0 ? '<p class="empty-message">No tasks yet.</p>' : ''}
            ${tasks.map(task => {
                const color = categories.find(c => c.id === task.categoryId)?.color ?? '#888'

                return `
                    <div class="widget" data-widget="${task.id}">
                        <div class="widget-header" style="border-top: 4px solid ${escapeHTML(color)}">
                            <strong>${escapeHTML(task.title)}</strong>
                            <span>⠿</span>
                        </div>
                        <div class="widget-body">
                            <p>${escapeHTML(task.description)}</p>
                            <small>${escapeHTML(getCategoryName(task.categoryId))} · ${escapeHTML(task.priority)}</small>
                            <small>${escapeHTML(task.status)}</small>
                            <small>${escapeHTML(formatDeadline(task.deadline))}</small>
                            <button class="subtle-action" data-open-task="${task.id}">Details</button>
                            <button class="subtle-action-edit" data-edit-task="${task.id}">Edit</button>
                            <button class="subtle-action-delete" data-delete-task="${task.id}">Delete</button>
                        </div>
                    </div>
                `
            }).join('')}
        </div>
    `

    const board = document.getElementById('widget-board')
    const columns = Math.max(1, Math.floor(board.clientWidth / 276))

    board.querySelectorAll('[data-widget]').forEach((widget, index) => {
        const position = widgetPositions[widget.dataset.widget] ?? {
            x: (index % columns) * 276,
            y: Math.floor(index / columns) * 196
        }

        makeDraggable(widget, board, position)
    })

    board.querySelectorAll('[data-delete-task]').forEach(button => {
        button.addEventListener('click', () =>
            deleteTask(Number(button.dataset.deleteTask)))
    })

    board.querySelectorAll('[data-open-task]').forEach(button => {
    button.addEventListener('click', () => openTaskDetails(Number(button.dataset.openTask)))
    })

    board.querySelectorAll('[data-edit-task]').forEach(button => {
    button.addEventListener('click', () => editTask(Number(button.dataset.editTask)))
    })
}

function makeDraggable(widget, board, start) {
    const handle = widget.querySelector('.widget-header')
    let offsetX = 0
    let offsetY = 0

    function moveTo(x, y) {
        const maxX = Math.max(0, board.clientWidth - widget.offsetWidth)
        const position = {
            x: Math.min(Math.max(0, x), maxX),
            y: Math.max(0, y)
        }

        widget.style.left = `${position.x}px`
        widget.style.top = `${position.y}px`

        const bottom = position.y + widget.offsetHeight
        if (bottom > board.offsetHeight) board.style.height = `${bottom}px`

        return position
    }

    moveTo(start.x, start.y)

    handle.addEventListener('pointerdown', event => {
        offsetX = event.clientX - widget.offsetLeft
        offsetY = event.clientY - widget.offsetTop
        widget.style.zIndex = ++topZ
        handle.setPointerCapture(event.pointerId)
    })

    handle.addEventListener('pointermove', event => {
        if (!handle.hasPointerCapture(event.pointerId)) return

        widgetPositions[widget.dataset.widget] =
            moveTo(event.clientX - offsetX, event.clientY - offsetY)

        localStorage.setItem('widgetPositions', JSON.stringify(widgetPositions))
    })
}

// SETTINGS

function renderSettings() {
    pageContent.innerHTML = `
        <div class="page-heading-row">
            <div>
                <p class="muted-label">PREFERENCES</p>
                <h2>Settings</h2>
                <p class="subtext">Configure your workspace.</p>
            </div>
        </div>

        <section class="content-section settings-section">
            <div>
                <strong>Appearance</strong>
                <p class="subtext">Choose your preferred color scheme.</p>
            </div>

            <div class="theme-switch">
                <button id="light-theme-button" class="${theme === 'light' ? 'selected' : ''}">Light</button>
                <button id="dark-theme-button" class="${theme === 'dark' ? 'selected' : ''}">Dark</button>
            </div>
        </section>
    `

    document.getElementById('light-theme-button')
        .addEventListener('click', () => setTheme('light'))

    document.getElementById('dark-theme-button')
        .addEventListener('click', () => setTheme('dark'))
}

// TASKOVI

async function loadTasks() {
    try {
        const result = await invoke('get_tasks')

        tasks = result.map(task => ({
            id: task.task_id,
            title: task.task_name,
            description: task.task_description,
            categoryId: task.category_id,
            status: task.task_status,
            priority: task.task_priority,
            deadline: task.task_deadline,
            createdAt: task.task_created_at
        }))

    } catch (error) {
        console.error('Error loading tasks:', error)
    }
}

function timeOptions(count, selected) {
    return Array.from({ length: count }, (_, i) => {
        const value = String(i).padStart(2, '0')
        return `<option value="${value}" ${i === selected ? 'selected' : ''}>${value}</option>`
    }).join('')
}

function readDeadline() {
    const date = document.getElementById('task-date').value
    const hour = document.getElementById('task-hour').value
    const minute = document.getElementById('task-minute').value

    return date ? new Date(`${date}T${hour}:${minute}`).getTime() : null
}

async function addTask() {
    const taskName = document.getElementById('task-name').value.trim()
    const taskDescription = document.getElementById('task-description').value.trim()
    const categoryId = document.getElementById('task-category').value
    const taskPriority = document.getElementById('task-priority').value
    const taskDeadline = readDeadline()

    if (!taskName) {
        alert('Enter task name!')
        return
    }

    try {
        await invoke('add_task', {
            taskName,
            taskDescription: taskDescription || null,
            categoryId: categoryId ? Number(categoryId) : null,
            taskStatus: 'Pending',
            taskPriority,
            taskDeadline: taskDeadline ? new Date(taskDeadline).getTime() : null,
            taskCreatedAt: Date.now()
        })

        await loadTasks()
        closeModal()
        renderPage()

    } catch (error) {
        console.error('Error adding task:', error)
        alert('Failed to add task: ' + error)
    }
}

async function updateTaskStatus(id, status) {
    try {
        await invoke('update_task_status', { taskId: id, taskStatus: status })

        await loadTasks()
        renderPage()

    } catch (error) {
        console.error('Error updating task:', error)
        alert('Failed to update task: ' + error)
    }
}

async function deleteTask(id) {
    try {
        await invoke('delete_task', { taskId: id })

        delete widgetPositions[id]
        localStorage.setItem('widgetPositions', JSON.stringify(widgetPositions))

        await loadTasks()
        renderPage()

    } catch (error) {
        console.error('Error deleting task:', error)
        alert('Failed to delete task: ' + error)
    }
}

async function editTask(id) {
    const task = tasks.find(t => t.id === id)
    if (!task) return

    openTaskModal()

    const field = name => document.getElementById(`task-${name}`)
    document.querySelector('.modal-window h2').textContent = 'Edit Task'
    field('name').value = task.title
    field('description').value = task.description ?? ''
    field('category').value = task.categoryId ?? ''
    field('priority').value = task.priority
    if (task.deadline) {
    const d = new Date(task.deadline)
    const pad = n => String(n).padStart(2, '0')

    field('date').value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    field('hour').value = pad(d.getHours())
    field('minute').value = pad(d.getMinutes())
}

    // kopija dugmeta nema stari listener (addTask)
    const oldButton = document.getElementById('save-task')
    const saveButton = oldButton.cloneNode(true)
    saveButton.textContent = 'Save changes'
    oldButton.replaceWith(saveButton)

    saveButton.addEventListener('click', async () => {
        const name = field('name').value.trim()
        if (!name) return alert('Enter task name!')

        try {
            await invoke('edit_task', {
                taskId: id,
                taskName: name,
                taskDescription: field('description').value.trim() || null,
                categoryId: field('category').value ? Number(field('category').value) : null,
                taskStatus: task.status,
                taskPriority: field('priority').value,
                taskDeadline: readDeadline()
            })

            await loadTasks()
            closeModal()
            renderPage()
        } catch (error) {
            alert('Failed to edit task: ' + error)
        }
    })
}

// modal za detalje taska
function openTaskDetails(id) {
    const task = tasks.find(t => t.id === id)
    if (!task) return

    document.getElementById('modal-container').innerHTML = `
        <div class="modal-backdrop" id="modal-backdrop">
            <div class="modal-window">
                <h2>${escapeHTML(task.title)}</h2>
                <p>${escapeHTML(task.description || 'No description.')}</p>

                <label>Category</label>
                <div>${escapeHTML(getCategoryName(task.categoryId))}</div>

                <label>Priority</label>
                <div>${escapeHTML(task.priority)}</div>

                <label>Status</label>
                <div>${escapeHTML(task.status)}</div>

                <label>Deadline</label>
                <div>${escapeHTML(formatDeadline(task.deadline))}</div>

                <div class="modal-actions">
                    <button id="close-details">Close</button>
                </div>
            </div>
        </div>
    `

    document.getElementById('close-details')
        .addEventListener('click', closeModal)

    closeOnBackdrop()
}

// KATEGORIJE

async function loadCategories() {
    try {
        const result = await invoke('get_categories')

        categories = result.map(category => ({
            id: category.category_id,
            name: category.category_name,
            color: category.category_color
        }))

        renderCategories()

    } catch (error) {
        console.error('Error loading categories:', error)
    }
}

function renderCategories() {
    const list = document.getElementById('category-list')

    list.innerHTML = categories.map(c => `
        <div class="category-item">
            <span class="widget-dot" style="background: ${escapeHTML(c.color)}"></span>
            ${escapeHTML(c.name)}
            <button class="row-delete" style="margin-left: auto"
                data-delete-category="${c.id}">×</button>
        </div>
    `).join('')

    list.querySelectorAll('[data-delete-category]').forEach(button => {
        button.addEventListener('click', () =>
            deleteCategory(Number(button.dataset.deleteCategory)))
    })
}

async function addCategory() {
    const name = document.getElementById('category-name').value.trim()
    const color = document.getElementById('category-color').value

    if (!name) {
        alert('Enter category name!')
        return
    }

    try {
        await invoke('add_category', { categoryName: name, categoryColor: color })

        await loadCategories()
        closeModal()
        renderPage()

    } catch (error) {
        console.error('Error adding category:', error)
        alert('Failed to add category: ' + error)
    }
}

async function deleteCategory(id) {
    try {
        await invoke('delete_category', { categoryId: id })

        await loadCategories()
        await loadTasks()
        renderPage()

    } catch (error) {
        console.error('Error deleting category:', error)
        alert('Failed to delete category: ' + error)
    }
}

// MODALI

function closeModal() {
    document.getElementById('modal-container').innerHTML = ''
}

function closeOnBackdrop() {
    document.getElementById('modal-backdrop')
        .addEventListener('click', event => {
            if (event.target.id === 'modal-backdrop') closeModal()
        })
}

function openCategoryModal() {
    document.getElementById('modal-container').innerHTML = `
        <div class="modal-backdrop" id="modal-backdrop">
            <div class="modal-window">
                <h2>New Category</h2>
                <p>Create a category to organize your tasks.</p>

                <label>Category name</label>
                <input type="text" id="category-name" placeholder="e.g. University">

                <label>Category color</label>
                <input type="color" id="category-color" value="#a6b0ff">

                <div class="modal-actions">
                    <button id="cancel-category">Cancel</button>
                    <button id="save-category">Create category</button>
                </div>
            </div>
        </div>
    `

    document.getElementById('save-category')
        .addEventListener('click', addCategory)

    document.getElementById('cancel-category')
        .addEventListener('click', closeModal)

    closeOnBackdrop()
}

function openTaskModal() {
    document.getElementById('modal-container').innerHTML = `
        <div class="modal-backdrop" id="modal-backdrop">
            <div class="modal-window">
                <h2>New Task</h2>
                <p>Create a task and organize your progress.</p>

                <label>Task name</label>
                <input type="text" id="task-name" placeholder="e.g. Finish project">

                <label>Description</label>
                <textarea id="task-description" placeholder="Task description..."></textarea>

                <label>Category</label>
                <select id="task-category">
                    <option value="">No category</option>
                    ${categories.map(category => `
                        <option value="${category.id}">${escapeHTML(category.name)}</option>
                    `).join('')}
                </select>

                <label>Priority</label>
                <select id="task-priority">
                    <option value="Low">Low</option>
                    <option value="Medium" selected>Medium</option>
                    <option value="High">High</option>
                </select>

                <label>Deadline</label>
                <input type="date" id="task-date">

                <label>Time</label>
                <div style="display: flex; gap: 8px">
                <select id="task-hour">${timeOptions(24, 23)}</select>
                <select id="task-minute">${timeOptions(60, 59)}</select>
                </div>

                <div class="modal-actions">
                    <button id="cancel-task">Cancel</button>
                    <button id="save-task">Create task</button>
                </div>
            </div>
        </div>
    `

    document.getElementById('cancel-task')
        .addEventListener('click', closeModal)

    document.getElementById('save-task')
        .addEventListener('click', addTask)

    closeOnBackdrop()
}

//automatsko slanje mailova
function sendEmailNotifications() {}

// POVEZIVANJE DUGMADI

document.querySelectorAll('[data-page]').forEach(button => {
    button.addEventListener('click', () => navigate(button.dataset.page))
})

document.getElementById('new-category-button')
    .addEventListener('click', openCategoryModal)

document.getElementById('new-task-button')
    .addEventListener('click', openTaskModal)

document.getElementById('theme-button')
    .addEventListener('click', toggleTheme)

// POČETNO POKRETANJE

async function initializeApp() {
    await loadCategories()
    await loadTasks()
    renderPage()
}

initializeApp()