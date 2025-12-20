// ==================== SHARED AUTHENTICATION HELPER ====================
// Include this file in ALL pages that need authentication

// Get current logged-in user
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Check if user is logged in
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Check if user is admin
function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'Admin';
}

// Check if user is student
function isStudent() {
    const user = getCurrentUser();
    return user && user.role === 'Student';
}

// Logout user
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}

// Require login (redirect to login if not logged in)
function requireLogin() {
    if (!isLoggedIn()) {
        alert('⚠️ Please login to access this page!');
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Require admin (redirect if not admin)
function requireAdmin() {
    if (!requireLogin()) return false;
    
    if (!isAdmin()) {
        alert('⚠️ This page is only accessible to administrators!');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Update navbar based on user role
function updateNavbar() {
    const user = getCurrentUser();
    const navbar = document.querySelector('.navbar-nav');
    
    if (!navbar) return;
    
    // Clear existing items
    navbar.innerHTML = '';
    
    if (!user) {
        // Not logged in - show only basic items
        navbar.innerHTML = `
            <li class="nav-item">
                <a class="nav-link" href="index.html"><i class="fas fa-home"></i> Home</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="login.html"><i class="fas fa-sign-in-alt"></i> Login</a>
            </li>
        `;
        return;
    }
    
    // Common items for all logged-in users
    navbar.innerHTML = `
        <li class="nav-item">
            <a class="nav-link" href="index.html"><i class="fas fa-home"></i> Home</a>
        </li>
    `;
    
    // Add Societies and Events links only for students, not admins
    if (user.role === 'Student') {
        navbar.innerHTML += `
            <li class="nav-item">
                <a class="nav-link" href="index.html#societies"><i class="fas fa-users"></i> Societies</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="events.html"><i class="fas fa-calendar"></i> Events</a>
            </li>
        `;
    }
    
    // Role-specific items
    if (user.role === 'Student') {
        navbar.innerHTML += `
            <li class="nav-item">
                <a class="nav-link" href="my-applications.html"><i class="fas fa-clipboard-list"></i> My Applications</a>
            </li>
        `;
    } else if (user.role === 'Admin') {
        navbar.innerHTML += `
            <li class="nav-item">
                <a class="nav-link" href="admin.html"><i class="fas fa-lock"></i> Admin Panel</a>
            </li>
        `;
    }
    
    // User menu
    navbar.innerHTML += `
        <li class="nav-item dropdown">
            <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                <i class="fas fa-user-circle"></i> ${user.name}
            </a>
            <ul class="dropdown-menu" style="background: rgba(0, 31, 63, 0.95); border: 2px solid var(--primary-blue);">
                <li><a class="dropdown-item" href="#" style="color: #b0c4d4;">
                    <i class="fas fa-id-badge"></i> Role: ${user.role}
                </a></li>
                <li><hr class="dropdown-divider" style="border-color: var(--secondary-blue);"></li>
                <li><a class="dropdown-item" href="#" onclick="logout()" style="color: #ff4757;">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </a></li>
            </ul>
        </li>
    `;
}

// Show/hide elements based on user role
function updateUIForRole() {
    const user = getCurrentUser();
    
    // Hide/show elements with data-role attribute
    document.querySelectorAll('[data-role]').forEach(element => {
        const allowedRoles = element.getAttribute('data-role').split(',');
        
        if (!user) {
            element.style.display = 'none';
        } else if (allowedRoles.includes(user.role) || allowedRoles.includes('any')) {
            element.style.display = '';
        } else {
            element.style.display = 'none';
        }
    });
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
    updateUIForRole();
});