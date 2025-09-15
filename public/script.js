document.addEventListener('DOMContentLoaded', () => {
    const apiUrl = 'http://localhost:3000/api';
    const authContainer = document.getElementById('auth-container');
    const todoContainer = document.getElementById('todo-container');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const todoForm = document.getElementById('todo-form');
    const taskList = document.getElementById('task-list');
    const logoutButton = document.getElementById('logout-button');
    const authMessage = document.getElementById('auth-message');

    const showAuth = () => {
        authContainer.classList.remove('hidden');
        todoContainer.classList.add('hidden');
    };

    const showTodos = () => {
        authContainer.classList.add('hidden');
        todoContainer.classList.remove('hidden');
        fetchTodos();
    };

    const fetchTodos = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${apiUrl}/todos`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Could not fetch todos');
            const todos = await res.json();
            renderTodos(todos);
        } catch (error) {
            console.error(error);
        }
    };
    
    const renderTodos = (todos) => {
        taskList.innerHTML = '';
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.dataset.id = todo._id;
            li.className = todo.isCompleted ? 'completed' : '';
            
            const taskSpan = document.createElement('span');
            taskSpan.textContent = todo.task;
            taskSpan.addEventListener('click', () => toggleTodo(todo._id, !todo.isCompleted));
            
            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', () => deleteTodo(todo._id));
            
            li.appendChild(taskSpan);
            li.appendChild(deleteButton);
            taskList.appendChild(li);
        });
    };

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        try {
            const res = await fetch(`${apiUrl}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Registration failed');
            }
            authMessage.textContent = 'Registration successful! Please login.';
            authMessage.style.color = 'green';
            registerForm.reset();
        } catch (error) {
            authMessage.textContent = error.message;
            authMessage.style.color = 'red';
        }
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        try {
            const res = await fetch(`${apiUrl}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            if (!res.ok) {
                 const data = await res.json();
                 throw new Error(data.error || 'Login failed');
            }
            const { token } = await res.json();
            localStorage.setItem('token', token);
            showTodos();
        } catch (error) {
            authMessage.textContent = error.message;
            authMessage.style.color = 'red';
        }
    });

    todoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const taskInput = document.getElementById('task-input');
        const task = taskInput.value;
        try {
            const token = localStorage.getItem('token');
            await fetch(`${apiUrl}/todos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ task })
            });
            taskInput.value = '';
            fetchTodos();
        } catch (error) {
            console.error('Failed to add todo');
        }
    });
    
    const toggleTodo = async (id, isCompleted) => {
         try {
            const token = localStorage.getItem('token');
            await fetch(`${apiUrl}/todos/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ isCompleted })
            });
            fetchTodos();
        } catch (error) {
            console.error('Failed to toggle todo');
        }
    };
    
    const deleteTodo = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${apiUrl}/todos/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchTodos();
        } catch (error) {
            console.error('Failed to delete todo');
        }
    };

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('token');
        showAuth();
    });

    if (localStorage.getItem('token')) {
        showTodos();
    } else {
        showAuth();
    }
});