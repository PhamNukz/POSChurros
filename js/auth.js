// Authentication Module for Clover Inventory System

const Auth = {
    // Default credentials (in production, this would be server-side)
    defaultUsers: [
        { username: 'admin', password: 'clover123', name: 'Administrador' },
        { username: 'usuario', password: 'user123', name: 'Usuario' }
    ],

    init() {
        // Initialize users in localStorage if not exists
        if (!localStorage.getItem('clover_users')) {
            localStorage.setItem('clover_users', JSON.stringify(this.defaultUsers));
        }

        // Check if we're on login page
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Check if we're on dashboard
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            this.checkAuth();
            logoutBtn.addEventListener('click', () => this.logout());
            this.displayCurrentUser();
        }
    },

    handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('loginError');

        const users = JSON.parse(localStorage.getItem('clover_users'));
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            // Store session
            const session = {
                username: user.username,
                name: user.name,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('clover_session', JSON.stringify(session));

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            errorDiv.textContent = 'Usuario o contraseña incorrectos';
            errorDiv.style.display = 'block';
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 3000);
        }
    },

    checkAuth() {
        const session = localStorage.getItem('clover_session');
        if (!session) {
            window.location.href = 'index.html';
        }
    },

    logout() {
        localStorage.removeItem('clover_session');
        window.location.href = 'index.html';
    },

    displayCurrentUser() {
        const session = JSON.parse(localStorage.getItem('clover_session'));
        if (session) {
            const userDisplay = document.getElementById('currentUser');
            if (userDisplay) {
                userDisplay.textContent = `Bienvenido, ${session.name}`;
            }
        }
    },

    getCurrentUser() {
        const session = localStorage.getItem('clover_session');
        return session ? JSON.parse(session) : null;
    }
};

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => Auth.init());
