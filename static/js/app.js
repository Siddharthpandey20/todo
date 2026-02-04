// Token management
function getToken() {
    return localStorage.getItem('access_token');
}

function setToken(token) {
    localStorage.setItem('access_token', token);
}

function removeToken() {
    localStorage.removeItem('access_token');
}

function logout() {
    removeToken();
    window.location.href = '/login';
}

// Check if user is authenticated
function checkAuth() {
    const token = getToken();
    if (!token) {
        window.location.href = '/login';
        return false;
    }
    return true;
}

// API helper with auth
async function apiRequest(url, options = {}) {
    const token = getToken();
    
    const headers = {
        ...options.headers,
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (options.body && !(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }
    
    const response = await fetch(url, {
        ...options,
        headers,
    });
    
    // Handle unauthorized (token expired or invalid)
    if (response.status === 401) {
        removeToken();
        window.location.href = '/login';
        return null;
    }
    
    return response;
}

// Toggle password visibility
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.querySelector('.toggle-password');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.textContent = 'Hide';
    } else {
        passwordInput.type = 'password';
        toggleBtn.textContent = 'Show';
    }
}

// Show message
function showMessage(elementId, message, isError = false) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = `message ${isError ? 'error' : 'success'}`;
        element.classList.remove('hidden');
        
        setTimeout(() => {
            element.classList.add('hidden');
        }, 5000);
    }
}

// Login
async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    
    try {
        const response = await fetch('/auth/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData,
        });
        
        if (response.ok) {
            const data = await response.json();
            setToken(data.access_token);
            window.location.href = '/dashboard';
        } else {
            const error = await response.json();
            showMessage('login-message', error.detail || 'Login failed', true);
        }
    } catch (error) {
        showMessage('login-message', 'An error occurred. Please try again.', true);
    }
}

// Register
async function handleRegister(event) {
    event.preventDefault();
    
    const userData = {
        username: document.getElementById('username').value,
        email: document.getElementById('email').value,
        contact: document.getElementById('contact').value,
        full_name: document.getElementById('full_name').value,
        password: document.getElementById('password').value,
    };
    
    try {
        const response = await fetch('/users/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });
        
        if (response.ok) {
            showMessage('register-message', 'Registration successful! Redirecting to login...', false);
            setTimeout(() => {
                window.location.href = '/login';
            }, 2000);
        } else {
            const error = await response.json();
            showMessage('register-message', error.detail || 'Registration failed', true);
        }
    } catch (error) {
        showMessage('register-message', 'An error occurred. Please try again.', true);
    }
}

// Load user info
async function loadUserInfo() {
    const response = await apiRequest('/users/me/');
    if (response && response.ok) {
        const user = await response.json();
        const userInfoElement = document.getElementById('user-info');
        if (userInfoElement) {
            userInfoElement.textContent = `Hello, ${user.full_name}`;
        }
    }
}

// Load todos
async function loadTodos() {
    const response = await apiRequest('/todos/my-todos');
    if (response && response.ok) {
        const todos = await response.json();
        renderTodos(todos);
    }
}

// Render todos
function renderTodos(todos) {
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    
    if (!todoList) return;
    
    if (todos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    todoList.innerHTML = todos.map((todo) => `
        <li class="todo-item ${todo.finished ? 'finished' : ''}" data-id="${todo.id}">
            <div class="todo-content">
                <div class="todo-title">${escapeHtml(todo.title)}</div>
                <div class="todo-description">${escapeHtml(todo.description)}</div>
            </div>
            <div class="todo-actions">
                <button class="btn-complete" onclick="toggleTodo(${todo.id}, ${!todo.finished})">
                    ${todo.finished ? 'Undo' : 'Complete'}
                </button>
                <button class="btn-delete" onclick="deleteTodo(${todo.id})">Delete</button>
            </div>
        </li>
    `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add todo
async function handleAddTodo(event) {
    event.preventDefault();
    
    const title = document.getElementById('todo-title').value;
    const description = document.getElementById('todo-description').value;
    
    const response = await apiRequest('/todos/create', {
        method: 'POST',
        body: JSON.stringify({ title, description }),
    });
    
    if (response && response.ok) {
        document.getElementById('todo-title').value = '';
        document.getElementById('todo-description').value = '';
        loadTodos();
        showMessage('todo-message', 'Todo added successfully!', false);
    } else {
        showMessage('todo-message', 'Failed to add todo', true);
    }
}

// Toggle todo completion
async function toggleTodo(id, finished) {
    const response = await apiRequest(`/todos/edit/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ finished }),
    });
    
    if (response && response.ok) {
        loadTodos();
    }
}

// Delete todo
async function deleteTodo(id) {
    if (!confirm('Are you sure you want to delete this todo?')) {
        return;
    }
    
    const response = await apiRequest(`/todos/delete/${id}`, {
        method: 'DELETE',
    });
    
    if (response && response.ok) {
        loadTodos();
        showMessage('todo-message', 'Todo deleted successfully!', false);
    }
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    
    // Login page
    if (path === '/login') {
        // If already logged in, redirect to dashboard
        if (getToken()) {
            window.location.href = '/dashboard';
            return;
        }
        
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }
    }
    
    // Register page
    if (path === '/register') {
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', handleRegister);
        }
    }
    
    // Dashboard page
    if (path === '/dashboard') {
        if (!checkAuth()) return;
        
        loadUserInfo();
        loadTodos();
        
        const addTodoForm = document.getElementById('add-todo-form');
        if (addTodoForm) {
            addTodoForm.addEventListener('submit', handleAddTodo);
        }
    }
});
