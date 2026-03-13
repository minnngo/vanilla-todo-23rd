const selectedDate = document.querySelector("#selectedDate");
const prevDateButton = document.querySelector(".prevDateButton");
const nextDateButton = document.querySelector(".nextDateButton");
const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");

const totalTodoCount = document.querySelector("#totalTodoCount");
const completedTodoCount = document.querySelector("#completedTodoCount");
const achievementRate = document.querySelector("#achievementRate");

const menuButton = document.querySelector("#menuButton");
const viewMenu = document.querySelector("#viewMenu");
const viewMenuButtons = document.querySelectorAll(".viewMenuButton");

let currentDate = new Date();
let viewMode = "daily";

const todoData = {};

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}년 ${month}월 ${day}일`;
}

function getWeekOfMonth(date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const day = date.getDate();
  const offset = firstDay.getDay();
  return Math.ceil((day + offset) / 7);
}

function formatWeeklyDisplay(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const week = getWeekOfMonth(date);
  return `${year}년 ${month}월 ${week}째 주`;
}

function renderSelectedDate() {
  if (viewMode === "daily") {
    selectedDate.textContent = formatDisplayDate(currentDate);
  } else {
    selectedDate.textContent = formatWeeklyDisplay(currentDate);
  }
}

function getCurrentTodos() {
  const dateKey = formatDateKey(currentDate);
  if (!todoData[dateKey]) {
    todoData[dateKey] = [];
  }
  return todoData[dateKey];
}

function getStartOfWeek(date) {
  const start = new Date(date);
  const day = start.getDay();
  start.setDate(start.getDate() - day);
  start.setHours(0, 0, 0, 0);
  return start;
}

function getWeeklyTodos() {
  const start = getStartOfWeek(currentDate);
  const result = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);

    const key = formatDateKey(date);
    const todos = todoData[key] || [];

    result.push({
      date,
      todos
    });
  }

  return result;
}

function createTodoItemElement(todo) {
  const todoItem = document.createElement("li");
  todoItem.className = "todoItem";

  const todoLeft = document.createElement("div");
  todoLeft.className = "todoLeft";

  const todoCheckbox = document.createElement("input");
  todoCheckbox.type = "checkbox";
  todoCheckbox.className = "todoCheckbox";
  todoCheckbox.id = `todo-${todo.id}`;
  todoCheckbox.checked = todo.isCompleted;

  const todoLabel = document.createElement("label");
  todoLabel.className = "todoText";
  todoLabel.setAttribute("for", `todo-${todo.id}`);
  todoLabel.textContent = todo.text;

  if (todo.isCompleted) {
    todoLabel.classList.add("completedTodo");
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "deleteButton";
  deleteButton.textContent = "삭제";

  todoCheckbox.addEventListener("change", function () {
    todo.isCompleted = todoCheckbox.checked;

    if (todo.isCompleted) {
      todoLabel.classList.add("completedTodo");
    } else {
      todoLabel.classList.remove("completedTodo");
    }

    renderSummary();
  });

  deleteButton.addEventListener("click", function () {
    deleteTodo(todo.id);
  });

  todoLeft.append(todoCheckbox, todoLabel);
  todoItem.append(todoLeft, deleteButton);

  return todoItem;
}

function renderDailyTodoList() {
  const todos = getCurrentTodos();

  if (todos.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "todoItem";

    const emptyText = document.createElement("p");
    emptyText.className = "emptyTodoText";
    emptyText.textContent = "아직 등록된 할 일이 없어요.";

    emptyItem.append(emptyText);
    todoList.append(emptyItem);
    return;
  }

  todos.forEach(todo => {
    const element = createTodoItemElement(todo);
    todoList.append(element);
  });
}

function renderWeeklyTodoList() {
  const weekly = getWeeklyTodos();

  weekly.forEach(day => {
    const group = document.createElement("li");
    group.className = "weeklyTodoGroup";

    const title = document.createElement("h3");
    title.className = "weeklyTodoTitle";
    title.textContent = formatDisplayDate(day.date);

    group.append(title);

    if (day.todos.length === 0) {
      const empty = document.createElement("p");
      empty.className = "weeklyEmptyText";
      empty.textContent = "등록된 할 일이 없어요.";
      group.append(empty);
    } else {
      day.todos.forEach(todo => {
        const element = createTodoItemElement(todo);
        group.append(element);
      });
    }

    todoList.append(group);
  });
}

function renderTodoList() {
  todoList.innerHTML = "";

  if (viewMode === "daily") {
    renderDailyTodoList();
  } else {
    renderWeeklyTodoList();
  }
}

function renderSummary() {
  let todos = [];

  if (viewMode === "daily") {
    todos = getCurrentTodos();
  } else {
    const weekly = getWeeklyTodos();
    todos = weekly.flatMap(d => d.todos);
  }

  const totalCount = todos.length;
  const completedCount = todos.filter(t => t.isCompleted).length;

  let rate = 0;
  if (totalCount > 0) {
    rate = Math.round((completedCount / totalCount) * 100);
  }

  totalTodoCount.textContent = `${totalCount}개`;
  completedTodoCount.textContent = `${completedCount}개`;
  achievementRate.textContent = `${rate}%`;
}

function renderInputState() {
  if (viewMode === "daily") {
    todoInput.disabled = false;
    todoInput.placeholder = "오늘의 할 일을 적어주세요!";
  } else {
    todoInput.disabled = true;
    todoInput.placeholder = "주간 보기에서는 추가할 수 없어요.";
  }
}

function renderApp() {
  renderSelectedDate();
  renderInputState();
  renderTodoList();
  renderSummary();
}

function addTodo(text) {
  const todos = getCurrentTodos();

  const newTodo = {
    id: Date.now(),
    text,
    isCompleted: false
  };

  todos.push(newTodo);
  renderApp();
}

function deleteTodo(id) {
  const todos = getCurrentTodos();
  const updated = todos.filter(todo => todo.id !== id);

  const key = formatDateKey(currentDate);
  todoData[key] = updated;

  renderApp();
}

function changePeriod(offset) {
  const newDate = new Date(currentDate);

  if (viewMode === "daily") {
    newDate.setDate(newDate.getDate() + offset);
  } else {
    newDate.setDate(newDate.getDate() + offset * 7);
  }

  currentDate = newDate;
  renderApp();
}

menuButton.addEventListener("click", () => {
  viewMenu.classList.toggle("hidden");
});

viewMenuButtons.forEach(button => {
  button.addEventListener("click", () => {
    viewMode = button.dataset.view;
    viewMenu.classList.add("hidden");
    renderApp();
  });
});

todoForm.addEventListener("submit", event => {
  event.preventDefault();

  if (viewMode !== "daily") return;

  const text = todoInput.value.trim();
  if (text === "") return;

  addTodo(text);
  todoInput.value = "";
});

prevDateButton.addEventListener("click", () => {
  changePeriod(-1);
});

nextDateButton.addEventListener("click", () => {
  changePeriod(1);
});

renderApp();