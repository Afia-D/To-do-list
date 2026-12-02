
// ==============================
// TASKFLOW - TODO APPLICATION
// ==============================

// DOM ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const clearCompleted = document.getElementById("clearCompleted");

const themeToggle = document.getElementById("themeToggle");
const toast = document.getElementById("toast");


// ==============================
// APPLICATION DATA
// ==============================

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("taskflowTasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks.filter(task =>
        task &&
        typeof task.id === "string" &&
        typeof task.title === "string" &&
        typeof task.completed === "boolean" &&
        ["Personal", "College", "Work"].includes(task.category) &&
        ["High", "Medium", "Low"].includes(task.priority)
    ) : [];
} catch {
    tasks = [];
}

let currentFilter = "all";
let currentCategory = null;


// ==============================
// SAVE TASKS
// ==============================

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}


// ==============================
// NOTIFICATION
// ==============================

let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// ==============================
// ADD NEW TASK
// ==============================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) {
        showToast("Please enter a task!");
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        title: title,
        category: categoryInput.value,
        priority: priorityInput.value,
        date: dateInput.value,
        completed: false,
        createdAt: Date.now()
    };

    tasks.unshift(newTask);

    saveTasks();

    taskForm.reset();
    priorityInput.value = "Medium";

    renderTasks();
    showToast("Task added successfully!");

});


// ==============================
// DISPLAY TASKS
// ==============================

function renderTasks() {

    taskList.innerHTML = "";

    let filteredTasks = [...tasks];

    // Filter by status

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    if (currentFilter === "pending") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    // Filter by category

    if (currentCategory) {
        filteredTasks = filteredTasks.filter(
            task => task.category === currentCategory
        );
    }

    // Search tasks

    const searchText = searchInput.value.trim().toLowerCase();

    if (searchText) {
        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(searchText) ||
            task.category.toLowerCase().includes(searchText) ||
            task.priority.toLowerCase().includes(searchText)
        );
    }

    // Sort tasks

    const sortValue = sortSelect.value;

    if (sortValue === "newest") {
        filteredTasks.sort((a, b) => b.createdAt - a.createdAt);
    }

    else if (sortValue === "oldest") {
        filteredTasks.sort((a, b) => a.createdAt - b.createdAt);
    }

    else if (sortValue === "priority") {
        const priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        filteredTasks.sort((a, b) =>
            priorityOrder[a.priority] - priorityOrder[b.priority]
        );
    }

    else if (sortValue === "date") {
        filteredTasks.sort((a, b) => {
            if (!a.date) return 1;
            if (!b.date) return -1;
            return a.date.localeCompare(b.date);
        });
    }

    // Show empty message

    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    // Create task elements

    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("completed");
        }

        // Checkbox

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        // Task details

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("div");
        title.className = "task-title";
        title.textContent = task.title;

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const category = document.createElement("span");
        category.textContent = task.category;

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = `${task.priority} Priority`;

        meta.append(category, priority);

        if (task.date) {
            const dueDate = document.createElement("span");

            dueDate.textContent = `Due: ${formatDate(task.date)}`;

            meta.appendChild(dueDate);
        }

        details.append(title, meta);

        // Action buttons

        const buttons = document.createElement("div");
        buttons.className = "task-buttons";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "✎ Edit";
        editButton.setAttribute("aria-label", "Edit task");

        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "✕";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        buttons.append(editButton, deleteButton);

        taskElement.append(
            checkbox,
            details,
            buttons
        );

        taskList.appendChild(taskElement);

    });

    updateStatistics();
}


// ==============================
// FORMAT DATE
// ==============================

function formatDate(date) {

    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}


// ==============================
// COMPLETE / UNCOMPLETE TASK
// ==============================

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;

    });

    saveTasks();
    renderTasks();

    showToast("Task status updated!");

}


// ==============================
// EDIT TASK
// ==============================

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const updatedTitle = prompt(
        "Edit your task:",
        task.title
    );

    if (updatedTitle === null) return;

    const cleanTitle = updatedTitle.trim();

    if (!cleanTitle) {
        showToast("Task cannot be empty!");
        return;
    }

    task.title = cleanTitle;

    saveTasks();
    renderTasks();

    showToast("Task updated successfully!");

}


// ==============================
// DELETE TASK
// ==============================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();

    showToast("Task deleted successfully!");

}


// ==============================
// UPDATE STATISTICS
// ==============================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    progressText.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";

}


// ==============================
// FILTER TASKS
// ==============================

document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;
        currentCategory = null;

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        document.querySelectorAll(".category-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        renderTasks();

    });

});


// ==============================
// CATEGORY FILTER
// ==============================

document.querySelectorAll(".category-btn").forEach(button => {

    button.addEventListener("click", () => {

        currentCategory = button.dataset.category;
        currentFilter = "all";

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".category-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();

    });

});


// ==============================
// SEARCH FUNCTION
// ==============================

searchInput.addEventListener("input", renderTasks);


// ==============================
// SORT FUNCTION
// ==============================

sortSelect.addEventListener("change", renderTasks);


// ==============================
// CLEAR COMPLETED TASKS
// ==============================

clearCompleted.addEventListener("click", () => {

    const completedCount = tasks.filter(
        task => task.completed
    ).length;

    if (completedCount === 0) {
        showToast("No completed tasks to clear!");
        return;
    }

    const confirmClear = confirm(
        "Delete all completed tasks?"
    );

    if (!confirmClear) return;

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();

    showToast("Completed tasks cleared!");

});


// ==============================
// DARK / LIGHT MODE
// ==============================

function updateThemeButton() {

    themeToggle.textContent = document.body.classList.contains("dark")
        ? "☀ Light Mode"
        : "☾ Dark Mode";

}

const savedTheme = localStorage.getItem("taskflowTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

updateThemeButton();

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("taskflowTheme", theme);

    updateThemeButton();

});


// ==============================
// DATE AND TIME DISPLAY
// ==============================

function updateDateTime() {

    const now = new Date();

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("currentTime").textContent =
        now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });

}

updateDateTime();

setInterval(updateDateTime, 1000);


// ==============================
// INITIALIZE APPLICATION
// ==============================

renderTasks();
