
// ===================================
// 1. Select HTML Elements
// ===================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const currentDate = document.getElementById("currentDate");


// ===================================
// 2. Application State
// ===================================

// Load saved tasks from LocalStorage.
// If no data exists, start with an empty array.

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );

    } catch (error) {
        console.error("Could not load tasks:", error);
        return [];
    }
}


// Keep all tasks in one array.

let tasks = loadTasks();


// ===================================
// 3. Save Tasks to LocalStorage
// ===================================

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}


// ===================================
// 4. Add New Task
// ===================================

function addTask(text) {

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        text: text,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    renderTasks();

}


// ===================================
// 5. Complete Task
// ===================================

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

}


// ===================================
// 6. Delete Task
// ===================================

function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();

}


// ===================================
// 7. Render Tasks Using DOM
// ===================================

function renderTasks() {

    // Clear old list elements.
    taskList.replaceChildren();

    // Rebuild the list from the tasks array.
    tasks.forEach(task => {

        const listItem = document.createElement("li");
        listItem.className = "task-item";

        if (task.completed) {
            listItem.classList.add("completed");
        }

        // Create checkbox.
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Mark task as completed"
        );

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });


        // Create task text safely.
        const taskText = document.createElement("span");

        taskText.className = "task-text";

        // textContent prevents HTML injection.
        taskText.textContent = task.text;


        // Create delete button.
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            "Delete task"
        );

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });


        // Add elements to the list item.
        listItem.append(
            checkbox,
            taskText,
            deleteButton
        );

        taskList.appendChild(listItem);

    });


    // Update task statistics.
    updateStatistics();

}


// ===================================
// 8. Update Statistics and Progress
// ===================================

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

    taskCount.textContent =
        total + (total === 1 ? " task" : " tasks");


    progressText.textContent = percentage + "%";

    progressBar.style.width = percentage + "%";


    // Show empty message if there are no tasks.
    emptyMessage.hidden = total !== 0;

}


// ===================================
// 9. Handle Form Submit and Enter Key
// ===================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const text = taskInput.value.trim();

    // Do not add empty tasks.
    if (text === "") {
        taskInput.focus();
        return;
    }

    addTask(text);

    // Clear input after adding.
    taskInput.value = "";

    taskInput.focus();

});


// ===================================
// 10. Display Current Date
// ===================================

const today = new Date();

currentDate.textContent = today.toLocaleDateString(
    "en-US",
    {
        day: "numeric",
        month: "short",
        year: "numeric"
    }
);


// ===================================
// 11. Initial Application Render
// ===================================

// Load and display saved tasks when page opens.

renderTasks();
