const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskDescription = document.getElementById('task-description');
const taskDueDate = document.getElementById('task-due-date');
const taskList = document.getElementById('task-list');

let tasks = [];
let editingTask = null;
let currentFilter = 'all';
let remindedTasks = new Set();

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    return `${month}/${day}/${year} ${hours}:${minutes} ${ampm}`;
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function createTaskElement(task) {
    const li = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done || false;
    if (checkbox.checked) {
        li.style.textDecoration = 'line-through';
        li.classList.add('done');
    }
    checkbox.addEventListener('change', function() {
        task.done = checkbox.checked;
        if (checkbox.checked) {
            li.style.textDecoration = 'line-through';
            li.classList.add('done');
        } else {
            li.style.textDecoration = 'none';
            li.classList.remove('done');
        }
        saveTasks();
    });
    li.appendChild(checkbox);
    li.appendChild(document.createTextNode(' ' + task.title));
    if (task.description) {
        li.appendChild(document.createTextNode(' - ' + task.description));
    }
    if (task.dueDate) {
        li.appendChild(document.createTextNode(' (Due: ' + formatDateTime(task.dueDate) + ')'));
    }
    
    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.style.marginLeft = '10px';
    editBtn.style.padding = '5px 10px';
    editBtn.style.fontSize = '14px';
    editBtn.addEventListener('click', function() {
        editingTask = task;
        taskTitle.value = task.title;
        taskDescription.value = task.description || '';
        taskDueDate.value = task.dueDate || '';
        taskTitle.focus();
    });
    
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.style.marginLeft = '5px';
    deleteBtn.style.padding = '5px 10px';
    deleteBtn.style.fontSize = '14px';
    deleteBtn.style.backgroundColor = '#f44336';
    deleteBtn.addEventListener('click', function() {
        const index = tasks.indexOf(task);
        if (index > -1) {
            tasks.splice(index, 1);
            saveTasks();
        }
        li.remove();
    });
    
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    return li;
}

function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        try {
            tasks = JSON.parse(stored);
            tasks.forEach(task => {
                const li = createTaskElement(task);
                taskList.appendChild(li);
            });
        } catch (e) {
            console.error('Error loading tasks from localStorage:', e);
            tasks = [];
        }
    }
}

if (taskForm && taskTitle && taskDescription && taskDueDate && taskList) {
    loadTasks();

    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const title = taskTitle.value.trim();
        const description = taskDescription.value.trim();
        const dueDate = taskDueDate.value;
        if (title) {
            if (editingTask) {
                // Update existing task
                editingTask.title = title;
                editingTask.description = description;
                editingTask.dueDate = dueDate;
                remindedTasks.delete(editingTask.title); // Reset reminder for this task
                saveTasks();
                // Refresh the task list
                filterTasks(currentFilter);
                editingTask = null;
            } else {
                // Create new task
                const task = {title, description, dueDate, done: false};
                tasks.push(task);
                saveTasks();
                filterTasks(currentFilter);
            }
            taskTitle.value = '';
            taskDescription.value = '';
            taskDueDate.value = '';
        }
    });

    function filterTasks(filter) {
        taskList.innerHTML = '';
        tasks.forEach(task => {
            if (filter === 'all' || (filter === 'completed' && task.done) || (filter === 'pending' && !task.done)) {
                const li = createTaskElement(task);
                taskList.appendChild(li);
            }
        });
    }

    document.getElementById('filter-all').addEventListener('click', function() {
        currentFilter = 'all';
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        filterTasks('all');
    });

    document.getElementById('filter-pending').addEventListener('click', function() {
        currentFilter = 'pending';
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        filterTasks('pending');
    });

    document.getElementById('filter-completed').addEventListener('click', function() {
        currentFilter = 'completed';
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        filterTasks('completed');
    });

    document.getElementById('clear-all').addEventListener('click', function() {
        if (confirm('Are you sure you want to delete all tasks?')) {
            tasks = [];
            remindedTasks.clear();
            saveTasks();
            taskList.innerHTML = '';
        }
    });

    function checkReminders() {
        const now = new Date();
        tasks.forEach(task => {
            if (task.dueDate && !task.done) {
                const due = new Date(task.dueDate);
                const diff = due - now;
                if (diff > 0 && diff <= 60000 && !remindedTasks.has(task.title)) {
                    alert(`Reminder: ${task.title} is due soon!`);
                    remindedTasks.add(task.title);
                }
            }
        });
    }

    setInterval(checkReminders, 10000); // check every 10 seconds for testing
}