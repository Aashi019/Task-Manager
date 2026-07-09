/**
 * TaskMaster - Premium Minimal Version
 * 
 * This script handles all the functionality of the Task Manager app:
 * - Adding, editing, and deleting tasks
 * - Toggling completion status
 * - Filtering and searching tasks
 * - Saving and loading from localStorage
 */

// --- 1. State Management ---
let tasks = [];
let currentFilter = 'all';
let searchQuery = '';

// --- 2. DOM Elements ---
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-tab');
const taskCountBadge = document.getElementById('task-count');

// Modal Elements
const editModal = document.getElementById('edit-modal');
const editInput = document.getElementById('edit-input');
const saveEditBtn = document.getElementById('save-edit');
const cancelEditBtn = document.getElementById('cancel-edit');
const closeModalX = document.getElementById('close-modal-x');
let editingTaskId = null;

// --- 3. Core Functions ---

/**
 * Adds a new task to the array and updates UI
 */
function addTask(e) {
    e.preventDefault();
    
    const text = taskInput.value.trim();
    if (text === '') return;

    const newTask = {
        id: Date.now(),
        name: text,
        completed: false,
        createdAt: new Date().toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        })
    };

    tasks.unshift(newTask);
    taskInput.value = '';
    
    saveTasksToLocalStorage();
    renderTasks();
}

/**
 * Deletes a task by its ID
 */
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasksToLocalStorage();
    renderTasks();
}

/**
 * Toggles the completed status of a task
 */
function toggleTaskStatus(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasksToLocalStorage();
    renderTasks();
}

/**
 * Opens the edit modal with the current task text
 */
function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    editingTaskId = id;
    editInput.value = task.name;
    editModal.classList.add('active');
    setTimeout(() => editInput.focus(), 100);
}

/**
 * Saves the edited task name
 */
function saveEdit() {
    const newName = editInput.value.trim();
    if (newName === '') return;

    tasks = tasks.map(task => {
        if (task.id === editingTaskId) {
            return { ...task, name: newName };
        }
        return task;
    });

    closeEditModal();
    saveTasksToLocalStorage();
    renderTasks();
}

function closeEditModal() {
    editModal.classList.remove('active');
    editingTaskId = null;
}

/**
 * Renders the tasks to the DOM based on filters and search
 */
function renderTasks() {
    // 1. Filter the tasks
    let filteredTasks = tasks.filter(task => {
        const matchesFilter = 
            currentFilter === 'all' || 
            (currentFilter === 'completed' && task.completed) || 
            (currentFilter === 'pending' && !task.completed);
        
        const matchesSearch = task.name.toLowerCase().includes(searchQuery.toLowerCase());
        
        return matchesFilter && matchesSearch;
    });

    // 2. Update Badge Count
    taskCountBadge.textContent = filteredTasks.length;

    // 3. Clear current list
    taskList.innerHTML = '';

    // 4. Show/Hide empty state
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
    }

    // 5. Create HTML for each task
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-card ${task.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <div class="task-info">
                <div class="task-name">${task.name}</div>
                <div class="task-date">${task.createdAt}</div>
            </div>
            <div class="task-actions">
                <button class="action-btn btn-complete" onclick="toggleTaskStatus(${task.id})" title="${task.completed ? 'Mark Pending' : 'Mark Completed'}">
                    <i data-lucide="${task.completed ? 'rotate-ccw' : 'check'}"></i>
                </button>
                <button class="action-btn btn-edit" onclick="openEditModal(${task.id})" title="Edit Task">
                    <i data-lucide="edit-3"></i>
                </button>
                <button class="action-btn btn-delete" onclick="deleteTask(${task.id})" title="Delete Task">
                    <i data-lucide="trash-2"></i>
                </button>
            </div>
        `;
        taskList.appendChild(li);
    });

    // 6. Re-initialize icons
    if (window.lucide) {
        lucide.createIcons();
    }
}

// --- 4. Persistence ---

function saveTasksToLocalStorage() {
    localStorage.setItem('tasks_premium', JSON.stringify(tasks));
}

function loadTasksFromLocalStorage() {
    const storedTasks = localStorage.getItem('tasks_premium');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// --- 5. Event Listeners ---

taskForm.addEventListener('submit', addTask);

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        renderTasks();
    });
});

saveEditBtn.addEventListener('click', saveEdit);
cancelEditBtn.addEventListener('click', closeEditModal);
closeModalX.addEventListener('click', closeEditModal);

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) closeEditModal();
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeEditModal();
});

// --- 6. Initialization ---
loadTasksFromLocalStorage();
renderTasks();
