const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterTasks = document.getElementById("filterTasks");

let tasks = loadTasks();

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem("taskflow-tasks"));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    priority: priorityInput.value,
    dueDate: dueDateInput.value,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  priorityInput.value = "Medium";
  renderTasks();
  taskInput.focus();
});

function renderTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const filter = filterTasks.value;

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(query);
    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && !task.completed) ||
      (filter === "completed" && task.completed);
    return matchesSearch && matchesFilter;
  });

  taskList.replaceChildren();

  if (visibleTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = tasks.length === 0
      ? "No tasks yet. Add your first task above."
      : "No tasks match your search or filter.";
    taskList.append(empty);
  }

  visibleTasks.forEach((task) => taskList.append(createTaskElement(task)));
  updateDashboard();
}

function createTaskElement(task) {
  const item = document.createElement("article");
  item.className = `task-item${task.completed ? " completed" : ""}`;

  const main = document.createElement("div");
  main.className = "task-main";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark ${task.title} as ${task.completed ? "pending" : "completed"}`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const info = document.createElement("div");
  info.className = "task-info";

  const title = document.createElement("h3");
  title.textContent = task.title;

  const details = document.createElement("p");
  details.textContent = `Due: ${task.dueDate || "No due date"}`;

  const priority = document.createElement("span");
  priority.className = `priority priority-${task.priority.toLowerCase()}`;
  priority.textContent = task.priority;
  details.append(priority);

  info.append(title, details);
  main.append(checkbox, info);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editButton = makeActionButton("Edit", "action-btn", () => editTask(task.id));
  const deleteButton = makeActionButton("Delete", "action-btn delete-btn", () => deleteTask(task.id));
  actions.append(editButton, deleteButton);

  item.append(main, actions);
  return item;
}

function makeActionButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  const updatedTitle = prompt("Edit task name:", task.title);
  if (updatedTitle === null) return;
  if (!updatedTitle.trim()) {
    alert("Task name cannot be empty.");
    return;
  }

  task.title = updatedTitle.trim();
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task || !confirm(`Delete "${task.title}"?`)) return;

  tasks = tasks.filter((item) => item.id !== id);
  saveTasks();
  renderTasks();
}

function updateDashboard() {
  document.getElementById("totalTasks").textContent = tasks.length;
  document.getElementById("pendingTasks").textContent =
    tasks.filter((task) => !task.completed).length;
  document.getElementById("completedTasks").textContent =
    tasks.filter((task) => task.completed).length;
}

searchInput.addEventListener("input", renderTasks);
filterTasks.addEventListener("change", renderTasks);

document.getElementById("todayLabel").textContent =
  new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date());

renderTasks();
