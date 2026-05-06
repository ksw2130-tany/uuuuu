import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-analytics.js";
import {
  getDatabase,
  remove,
  push,
  ref,
  update,
} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDBU7rMW3ld0L2ujHKX_GtuWPyUPn77IRA",
  authDomain: "todo-backend-ae7ac.firebaseapp.com",
  projectId: "todo-backend-ae7ac",
  storageBucket: "todo-backend-ae7ac.firebasestorage.app",
  messagingSenderId: "806776542755",
  appId: "1:806776542755:web:ad7e466bd28628ee258396",
  databaseURL: "https://todo-backend-ae7ac-default-rtdb.firebaseio.com/",
  measurementId: "G-VQSB9Z0092",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const todosRef = ref(db, "todos");
let analytics = null;

try {
  analytics = getAnalytics(app);
} catch (error) {
  console.warn("Analytics initialization skipped:", error.message);
}

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");

const todos = [];
let editingTodoId = null;

function renderTodos() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item";
    const isEditing = editingTodoId === todo.id;

    if (isEditing) {
      const editInput = document.createElement("input");
      editInput.className = "edit-input";
      editInput.type = "text";
      editInput.value = todo.text;

      const actions = document.createElement("div");
      actions.className = "todo-actions";

      const saveButton = document.createElement("button");
      saveButton.className = "save-btn";
      saveButton.type = "button";
      saveButton.textContent = "저장";
      saveButton.addEventListener("click", () => saveTodo(todo.id, editInput.value));

      const cancelButton = document.createElement("button");
      cancelButton.className = "cancel-btn";
      cancelButton.type = "button";
      cancelButton.textContent = "취소";
      cancelButton.addEventListener("click", cancelEditMode);

      actions.append(saveButton, cancelButton);
      li.append(editInput, actions);

      // 편집 모드 진입 시 바로 입력 가능하게 포커스를 이동합니다.
      setTimeout(() => {
        editInput.focus();
        editInput.select();
      }, 0);
    } else {
      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;

      const actions = document.createElement("div");
      actions.className = "todo-actions";

      const editButton = document.createElement("button");
      editButton.className = "edit-btn";
      editButton.type = "button";
      editButton.textContent = "수정";
      editButton.addEventListener("click", () => startEditMode(todo.id));

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-btn";
      deleteButton.type = "button";
      deleteButton.textContent = "삭제";
      deleteButton.addEventListener("click", () => deleteTodo(todo.id));

      actions.append(editButton, deleteButton);
      li.append(text, actions);
    }

    todoList.append(li);
  });
}

async function addTodo(event) {
  event.preventDefault();

  const value = todoInput.value.trim();
  if (!value) return;

  let newTodoRef = null;
  try {
    newTodoRef = await push(todosRef, {
      text: value,
      createdAt: Date.now(),
    });
  } catch (error) {
    alert("Firebase 저장에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.error("Failed to save todo:", error);
    return;
  }

  todos.push({ id: newTodoRef.key, text: value });
  todoInput.value = "";
  renderTodos();
}

function startEditMode(todoId) {
  editingTodoId = todoId;
  renderTodos();
}

function cancelEditMode() {
  editingTodoId = null;
  renderTodos();
}

async function saveTodo(todoId, updatedText) {
  const targetIndex = todos.findIndex((todo) => todo.id === todoId);
  if (targetIndex === -1) return;

  const trimmed = updatedText.trim();
  if (!trimmed) {
    alert("빈 값으로 수정할 수 없습니다.");
    return;
  }

  try {
    await update(ref(db, `todos/${todoId}`), {
      text: trimmed,
      updatedAt: Date.now(),
    });
  } catch (error) {
    alert("Firebase 수정에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.error("Failed to update todo:", error);
    return;
  }

  todos[targetIndex] = { ...todos[targetIndex], text: trimmed };
  editingTodoId = null;
  renderTodos();
}

async function deleteTodo(todoId) {
  const targetIndex = todos.findIndex((todo) => todo.id === todoId);
  const target = todos[targetIndex];
  if (!target) return;

  try {
    await remove(ref(db, `todos/${target.id}`));
  } catch (error) {
    alert("Firebase 삭제에 실패했습니다. 잠시 후 다시 시도하세요.");
    console.error("Failed to delete todo:", error);
    return;
  }

  if (editingTodoId === todoId) {
    editingTodoId = null;
  }
  todos.splice(targetIndex, 1);
  renderTodos();
}

todoForm.addEventListener("submit", addTodo);
