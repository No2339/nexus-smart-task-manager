
// ======================================
// 1. HTML Elements
// ======================================

const progressValue = document.getElementById("progressValue");
const progressBar = document.getElementById("progressBar");
const taskCount = document.getElementById("taskCount");
const searchInput = document.getElementById("searchInput");

const totalTasksElement = document.getElementById("totalTasks");
const completedTasksElement = document.getElementById("completedTasks");
const pendingTasksElement = document.getElementById("pendingTasks");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyIcon = document.getElementById("emptyIcon");
const emptyTitle = document.getElementById("emptyTitle");
const emptyMessage = document.getElementById("emptyMessage");

const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");

const filterSelect = document.getElementById("filterSelect");
const themeBtn = document.getElementById("themeBtn");
const toastContainer = document.getElementById("toastContainer");
const submitButton = taskForm.querySelector('[type="submit"]');
const defaultSubmitText = submitButton
    ? submitButton.textContent.trim() || "Add Task"
    : "Add Task";


// ======================================
// 2. Tasks Array
// ======================================

let tasks = [];

let deletedTask = null;
let deletedTaskIndex = -1;

let editingTaskId = null;


// ======================================
// 3. Toast Notifications
// ======================================

function showToast(message, type, undo = false) {

    const toast = document.createElement("div");
    toast.classList.add("toast", type);

    const text = document.createElement("span");
    text.textContent = message;

    toast.appendChild(text);

    if (undo) {

        const undoButton = document.createElement("button");

        undoButton.textContent = "Undo";
        undoButton.classList.add("undo-btn");

        undoButton.addEventListener("click", function() {

            if (deletedTask) {

                tasks.splice(
                    deletedTaskIndex,
                    0,
                    deletedTask
                );

                saveTasks();

                deletedTask = null;
                deletedTaskIndex = -1;

                renderCurrentTasks();
                updateStats();

                toast.remove();

                showToast(
                    "Task restored successfully!",
                    "success"
                );

            }

        });

        toast.appendChild(undoButton);

    }

    toastContainer.appendChild(toast);

    setTimeout(function() {
        toast.remove();
    }, 5000);

}


// ======================================
// 4. Update Dashboard Statistics
// ======================================

function updateStats() {

    const completedCount = tasks.filter(function(task) {
        return task.completed === true;
    }).length;

    const pendingCount = tasks.filter(function(task) {
        return task.completed !== true;
    }).length;

    const totalCount = tasks.length;

    const progress = totalCount === 0
        ? 0
        : Math.round((completedCount / totalCount) * 100);

    totalTasksElement.textContent = totalCount;
    completedTasksElement.textContent = completedCount;
    pendingTasksElement.textContent = pendingCount;

    progressValue.textContent = progress + "%";
    progressBar.style.width = progress + "%";

    taskCount.textContent = totalCount +
        (totalCount === 1 ? " Task" : " Tasks");

}


// ======================================
// 5. Save Tasks
// ======================================

function saveTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

}


// ======================================
// 6. Load Tasks
// ======================================

function loadTasks() {

    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks !== null) {

        try {
            tasks = JSON.parse(savedTasks);

            if (!Array.isArray(tasks)) {
                tasks = [];
            }

        } catch (error) {
            tasks = [];
            console.error("Unable to load tasks:", error);
        }

    }

}


// ======================================
// 7. Update Empty State
// ======================================

function updateEmptyState() {

    if (tasks.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
    }

}


// ======================================
// 8. Theme
// ======================================

const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
}

themeBtn.addEventListener("click", function() {

    const currentTheme =
        document.documentElement.getAttribute("data-theme");

    if (currentTheme === "light") {

        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");

    } else {

        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("theme", "light");

    }

});


// ======================================
// 9. Get Visible Tasks
// ======================================

function getVisibleTasks() {

    const searchText = searchInput.value.trim().toLowerCase();
    const filterValue = filterSelect.value;

    return tasks.filter(function(task) {

        const matchesSearch = task.text
            .toLowerCase()
            .includes(searchText);

        const matchesFilter =
            filterValue === "all" ||
            (filterValue === "pending" && !task.completed) ||
            (filterValue === "completed" && task.completed);

        return matchesSearch && matchesFilter;

    });

}


// ======================================
// 10. Render Current Tasks
// ======================================

function renderCurrentTasks() {

    renderTasks(getVisibleTasks());

}


// ======================================
// 11. Filter Tasks
// ======================================

filterSelect.addEventListener("change", function() {

    renderCurrentTasks();

});


// ======================================
// 12. Render Tasks
// ======================================

function renderTasks(tasksToRender) {

    taskList.textContent = "";

    tasksToRender.forEach(function(task) {

        const taskItem = document.createElement("div");
        taskItem.classList.add("task-item");


        // Task Title

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.text;


        // Task Date

        const date = document.createElement("p");
        date.textContent = task.date;


        // Task Priority

        const priority = document.createElement("p");

        priority.textContent = task.priority;

        priority.classList.add("task-priority");
        priority.classList.add("priority-" + task.priority);


        // Task Meta

        const taskMeta = document.createElement("div");
        taskMeta.classList.add("task-meta");

        taskMeta.appendChild(priority);
        taskMeta.appendChild(date);


        // Completed Task

        if (task.completed === true) {

            taskItem.classList.add("completed");

            const doneBadge = document.createElement("span");

            doneBadge.classList.add("done-badge");
            doneBadge.textContent = "✓ Completed";

            taskMeta.appendChild(doneBadge);

        } else {

            // Create Buttons

            const button = document.createElement("button");

            button.textContent = "Delete";
            button.classList.add("delete-btn");


            const complete = document.createElement("button");

            complete.textContent = "Complete";
            complete.classList.add("comp-btn");


            const edit = document.createElement("button");

            edit.textContent = "Edit";
            edit.classList.add("edit-btn");


            // Buttons Container

            const taskActions = document.createElement("div");

            taskActions.classList.add("task-actions");

            taskActions.appendChild(complete);
            taskActions.appendChild(edit);
            taskActions.appendChild(button);


            // Delete Task

            button.addEventListener("click", function() {

                const confirmed = confirm(
                    "Are you sure you want to delete this task?"
                );

                if (!confirmed) {
                    return;
                }

                deletedTaskIndex = tasks.findIndex(function(item) {
                    return item.id === task.id;
                });

                deletedTask = task;

                tasks = tasks.filter(function(item) {
                    return item.id !== task.id;
                });

                saveTasks();

                showToast(
                    "Task deleted!",
                    "success",
                    true
                );

                renderCurrentTasks();
                updateStats();
                updateEmptyState();

            });


            // Complete Task

            complete.addEventListener("click", function() {

                task.completed = true;

                saveTasks();

                showToast(
                    "Task completed successfully!",
                    "success"
                );

                renderCurrentTasks();
                updateStats();

            });


            // Edit Task

            edit.addEventListener("click", function() {

                taskInput.value = task.text;
                priorityInput.value = task.priority;
                dateInput.value = task.date;

                editingTaskId = task.id;

                if (submitButton) {
                    submitButton.textContent = "Update Task";
                }

                taskInput.focus();

            });


            taskItem.appendChild(taskActions);

        }


        taskItem.appendChild(taskTitle);
        taskItem.appendChild(taskMeta);

        taskList.appendChild(taskItem);

    });


    // Empty State

    if (tasksToRender.length === 0) {
        emptyState.style.display = "block";
    } else {
        emptyState.style.display = "none";
    }

}


// ======================================
// 13. Search Tasks
// ======================================

searchInput.addEventListener("input", function() {

    renderCurrentTasks();

});


// ======================================
// 14. Add / Edit Task
// ======================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    const taskPriority = priorityInput.value;
    const taskDate = dateInput.value;

    if (taskDate === "") {
        alert("Please enter a date!");
        return;
    }


    // Edit Existing Task

    if (editingTaskId !== null) {

        const task = tasks.find(function(item) {
            return item.id === editingTaskId;
        });

        if (!task) {

            editingTaskId = null;

            if (submitButton) {
                submitButton.textContent = defaultSubmitText;
            }

            showToast("Task not found!", "error");

            renderCurrentTasks();

            return;

        }

        task.text = taskText;
        task.priority = taskPriority;
        task.date = taskDate;

        editingTaskId = null;

        saveTasks();

        showToast(
            "Task updated successfully!",
            "success"
        );

        if (submitButton) {
            submitButton.textContent = defaultSubmitText;
        }

        taskForm.reset();

        renderCurrentTasks();
        updateStats();

        return;

    }


    // Create New Task

    const task = {

        text: taskText,
        priority: taskPriority,
        date: taskDate,
        id: Date.now(),
        completed: false

    };


    // Store Task

    tasks.push(task);

    saveTasks();

    showToast(
        "Task added successfully!",
        "success"
    );


    // Render Tasks

    taskForm.reset();

    renderCurrentTasks();

    updateStats();

});


// ======================================
// 15. Initial Dashboard Update
// ======================================

loadTasks();

updateStats();

updateEmptyState();

renderCurrentTasks();
