const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const clearCompletedBtn = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateCounter() {
  const active = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${active} Task${active !== 1 ? "s" : ""} Left`;
}

function renderTasks() {
  taskList.innerHTML = "";

  let filtered = tasks;

  if (currentFilter === "active") {
    filtered = tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    filtered = tasks.filter((task) => task.completed);
  }

  if (filtered.length === 0) {
    taskList.innerHTML = `
            <div class="empty">
                <h3>No Tasks Found</h3>
                <p>Add one to get started.</p>
            </div>
        `;
    updateCounter();
    return;
  }

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task ${task.completed ? "completed" : ""}`;

    li.innerHTML = `
            <input type="checkbox"
                class="checkbox"
                ${task.completed ? "checked" : ""}>

            <span class="task-text">${task.text}</span>

            <div class="actions">

                <button class="edit">
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button class="delete">
                    <i class="fa-solid fa-trash"></i>
                </button>

            </div>
        `;

    // Toggle Complete
    li.querySelector(".checkbox").onclick = () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    };

    // Delete
    li.querySelector(".delete").onclick = () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      renderTasks();
    };

    // Edit
    li.querySelector(".edit").onclick = () => {
      const span = li.querySelector(".task-text");

      const input = document.createElement("input");
      input.className = "edit-input";
      input.value = task.text;

      span.replaceWith(input);

      input.focus();

      function finishEdit() {
        const value = input.value.trim();

        if (value !== "") {
          task.text = value;
        }

        saveTasks();
        renderTasks();
      }

      input.addEventListener("blur", finishEdit);

      input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
          finishEdit();
        }
      });
    };

    taskList.appendChild(li);
  });

  updateCounter();
}

function addTask() {
  const text = taskInput.value.trim();

  if (text === "") return;

  tasks.unshift({
    id: Date.now(),
    text,
    completed: false,
  });

  taskInput.value = "";

  saveTasks();
  renderTasks();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);

  saveTasks();

  renderTasks();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));

    btn.classList.add("active");

    currentFilter = btn.dataset.filter;

    renderTasks();
  });
});

renderTasks();
