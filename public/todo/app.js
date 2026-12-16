'use strict';

const API_URL = '/api/v1/todos';

const form = document.getElementById('todo-form');
const titleInput = document.getElementById('todo-title');
const addButton = document.getElementById('add-button');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const errorMessage = document.getElementById('error-message');
const loadingMessage = document.getElementById('loading-message');
const emptyMessage = document.getElementById('empty-message');

let todos = [];
let busy = false;

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

function clearError() {
    errorMessage.textContent = '';
    errorMessage.hidden = true;
}

function setBusy(value) {
    busy = value;
    addButton.disabled = value;
    titleInput.disabled = value;

    todoList.querySelectorAll('button, input').forEach(element => {
        element.disabled = value;
    });
}

async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    if (response.status === 204) {
        return null;
    }

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.error?.message ||
            `通信エラーが発生しました (${response.status})`
        );
    }

    if (!result || !Object.hasOwn(result, 'data')) {
        throw new Error('APIの応答形式が正しくありません');
    }

    return result.data;
}

function renderTodos() {
    todoList.replaceChildren();

    todoCount.textContent = `${todos.length}件のタスク`;
    emptyMessage.hidden = todos.length !== 0;

    todos.forEach(todo => {
        const item = document.createElement('li');
        item.className = 'todo-item';

        if (todo.isCompleted) {
            item.classList.add('completed');
        }

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.isCompleted;
        checkbox.disabled = busy;
        checkbox.setAttribute(
            'aria-label',
            `${todo.title}の完了状態`
        );

        checkbox.addEventListener('change', () => {
            changeTodoStatus(todo.id, checkbox.checked);
        });

        const title = document.createElement('span');
        title.className = 'todo-title';
        title.textContent = todo.title;

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'delete-button';
        deleteButton.textContent = '削除';
        deleteButton.disabled = busy;
        deleteButton.setAttribute(
            'aria-label',
            `${todo.title}を削除`
        );

        deleteButton.addEventListener('click', () => {
            removeTodo(todo.id);
        });

        item.append(checkbox, title, deleteButton);
        todoList.appendChild(item);
    });
}

async function loadTodos() {
    clearError();
    setBusy(true);
    loadingMessage.hidden = false;

    try {
        const data = await request(API_URL);

        if (!Array.isArray(data)) {
            throw new Error('TODO一覧の取得に失敗しました');
        }

        todos = data;
        renderTodos();
    } catch (error) {
        showError(error.message);
    } finally {
        loadingMessage.hidden = true;
        setBusy(false);
    }
}

form.addEventListener('submit', async event => {
    event.preventDefault();

    if (busy) {
        return;
    }

    clearError();

    const title = titleInput.value.trim();

    if (title.length < 1 || title.length > 100) {
        showError('タイトルは1文字以上100文字以下で入力してください');
        return;
    }

    setBusy(true);

    try {
        const todo = await request(API_URL, {
            method: 'POST',
            body: JSON.stringify({ title })
        });

        todos.unshift(todo);
        titleInput.value = '';
        renderTodos();
    } catch (error) {
        showError(error.message);
    } finally {
        setBusy(false);
        titleInput.focus();
    }
});

async function changeTodoStatus(id, isCompleted) {
    if (busy) {
        return;
    }

    clearError();
    setBusy(true);

    try {
        const updatedTodo = await request(`${API_URL}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isCompleted })
        });

        todos = todos.map(todo =>
            todo.id === id ? updatedTodo : todo
        );
    } catch (error) {
        showError(error.message);
    } finally {
        renderTodos();
        setBusy(false);
    }
}

async function removeTodo(id) {
    if (busy) {
        return;
    }

    if (!window.confirm('このTODOを削除しますか？')) {
        return;
    }

    clearError();
    setBusy(true);

    try {
        await request(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        todos = todos.filter(todo => todo.id !== id);
        renderTodos();
    } catch (error) {
        showError(error.message);
    } finally {
        setBusy(false);
    }
}

loadTodos();
