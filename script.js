const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskDate = document.getElementById("task-date");
const taskTime = document.getElementById("task-time");

const taskListSelect = document.getElementById("task-list");
const tasksContainer = document.getElementById("tasks-container");
const emptyMessage = document.getElementById("empty-message");
const taskCount = document.getElementById("task-count");
const taskHeading = document.getElementById("task-heading");
const listContainer = document.getElementById("list-container");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let lists = JSON.parse(localStorage.getItem("lists")) || [
    "Personal",
    "Work",
    "Study"
];

let activeFilter = "all";
let selectedList = null;

function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("lists", JSON.stringify(lists));
}

document.getElementById("today-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    });

function renderLists() {
    listContainer.innerHTML = "";
    taskListSelect.innerHTML = "";

    lists.forEach(list => {
        const listRow = document.createElement("div");
        listRow.className = "list-row";

        const button = document.createElement("button");
        button.className = "list-item";
        button.textContent = "📁 " + list;

        if (selectedList === list) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            selectedList = list;
            activeFilter = "all";

            updateFilterButtons();
            renderLists();
            renderTasks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-list-btn";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete " + list;
        deleteButton.setAttribute("aria-label", "Delete " + list);

        deleteButton.addEventListener("click", () => {
            deleteList(list);
        });

        listRow.append(button, deleteButton);
        listContainer.appendChild(listRow);

        const option = document.createElement("option");
        option.value = list;
        option.textContent = list;

        taskListSelect.appendChild(option);
    });
}

document.getElementById("add-list-btn").addEventListener("click", () => {
    const newList = prompt("Enter the name of your new list:");

    if (!newList || !newList.trim()) return;

    const name = newList.trim();

    if (lists.some(list =>
        list.toLowerCase() === name.toLowerCase()
    )) {
        alert("This list already exists.");
        return;
    }

    lists.push(name);
    selectedList = name;

    saveData();
    renderLists();
    renderTasks();
});

function deleteList(listName) {
    const confirmed = confirm(
        `Are you sure you want to delete "${listName}" and all its tasks?`
    );

    if (!confirmed) return;

    lists = lists.filter(list => list !== listName);
    tasks = tasks.filter(task => task.list !== listName);

    if (selectedList === listName) {
        selectedList = null;
        activeFilter = "all";
    }

    saveData();

    renderLists();
    updateFilterButtons();
    renderTasks();
}

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) {
        alert("Please enter a task name.");
        return;
    }

    const task = {
        id: Date.now().toString() +
            Math.random().toString(16).slice(2),
        title: title,
        completed: false,
        list: taskListSelect.value,
        date: taskDate.value,
        time: taskTime.value
    };

    tasks.push(task);

    saveData();
    renderTasks();

    taskForm.reset();
});

function renderTasks() {
    tasksContainer.innerHTML = "";

    let filteredTasks = tasks;

    if (selectedList) {
        filteredTasks = filteredTasks.filter(
            task => task.list === selectedList
        );
    }

    if (activeFilter === "pending") {
        filteredTasks = filteredTasks.filter(
            task => !task.completed
        );
    } else if (activeFilter === "completed") {
        filteredTasks = filteredTasks.filter(
            task => task.completed
        );
    }

    filteredTasks = [...filteredTasks].sort(
        (a, b) => Number(a.completed) - Number(b.completed)
    );

    if (selectedList) {
        taskHeading.textContent = selectedList;
    } else {
        const headings = {
            all: "All Tasks",
            pending: "Pending Tasks",
            completed: "Completed Tasks"
        };

        taskHeading.textContent = headings[activeFilter];
    }

    taskCount.textContent =
        `${filteredTasks.length} ${
            filteredTasks.length === 1 ? "task" : "tasks"
        }`;

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task completed");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("p");
        title.className = "task-title";
        title.textContent = task.title;

        const meta = document.createElement("p");
        meta.className = "task-meta";

        let metaText = task.list;

        const taskDateValue = task.date || (
            task.dateTime ? task.dateTime.slice(0, 10) : ""
        );

        const taskTimeValue = task.time || (
            task.dateTime ? task.dateTime.slice(11, 16) : ""
        );

        if (taskDateValue) {
            const date = new Date(taskDateValue + "T00:00:00");

            if (!Number.isNaN(date.getTime())) {
                metaText += " • " + date.toLocaleDateString(
                    "en-IN",
                    {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                    }
                );
            }
        }

        if (taskTimeValue) {
            metaText += " at " + taskTimeValue;
        }

        meta.textContent = metaText;
        details.append(title, meta);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(editButton, deleteButton);
        card.append(checkbox, details, actions);

        tasksContainer.appendChild(card);
    });
}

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

    saveData();
    renderTasks();
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newTitle = prompt("Edit task:", task.title);

    if (newTitle === null) return;

    if (!newTitle.trim()) {
        alert("Task name cannot be empty.");
        return;
    }

    const newDate = prompt(
        "Enter due date (YYYY-MM-DD):",
        task.date || (
            task.dateTime ? task.dateTime.slice(0, 10) : ""
        )
    );

    if (newDate === null) return;

    if (newDate && !isValidDate(newDate)) {
        alert("Please enter a valid date in YYYY-MM-DD format.");
        return;
    }

    const newTime = prompt(
        "Enter due time (HH:MM):",
        task.time || (
            task.dateTime ? task.dateTime.slice(11, 16) : ""
        )
    );

    if (newTime === null) return;

    if (newTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(newTime)) {
        alert("Please enter a valid time in HH:MM format.");
        return;
    }

    task.title = newTitle.trim();
    task.date = newDate;
    task.time = newTime;

    delete task.dateTime;

    saveData();
    renderTasks();
}

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(value + "T00:00:00");

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function deleteTask(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    renderTasks();
}

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        selectedList = null;

        updateFilterButtons();
        renderLists();
        renderTasks();
    });
});

function updateFilterButtons() {
    document.querySelectorAll(".filter").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === activeFilter &&
            !selectedList
        );
    });
}

renderLists();
updateFilterButtons();
renderTasks();