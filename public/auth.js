// Generate particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Switch between login and signup tabs
function showTab(tab) {
    // Update buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.closest('.tab-btn').classList.add('active');
    
    // Update forms
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    document.getElementById(tab + 'Form').classList.add('active');
}

// Handle Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('⚠️ Please fill in all fields!');
        return;
    }
    
    try {
        console.log('Attempting login...'); // Debug log
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        console.log('Response status:', response.status); // Debug log
        
        if (response.ok) {
            const user = await response.json();
            console.log('Login successful:', user); // Debug log
            
            // Store user in localStorage (simple approach for student project)
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            alert(`✅ Welcome back, ${user.name}!`);
            
            // Redirect based on role
            if (user.role === 'Admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            const error = await response.json();
            console.error('Login error:', error); // Debug log
            alert('❌ ' + error.message);
        }
    } catch (error) {
        console.error('Connection error:', error);
        alert('❌ Error connecting to server!\n\nMake sure:\n1. Server is running (npm start)\n2. MongoDB is connected\n3. Check browser console (F12) for details');
    }
});

// Handle Signup
document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    
    if (!name || !email || !password) {
        alert('⚠️ Please fill in all fields!');
        return;
    }
    
    if (password.length < 6) {
        alert('⚠️ Password must be at least 6 characters long!');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        
        if (response.ok) {
            const user = await response.json();
            
            // Store user in localStorage
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            alert(`✅ Account created successfully!\n\nWelcome to UniSociety, ${user.name}!`);
            
            // Redirect based on role
            if (user.role === 'Admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            const error = await response.json();
            alert('❌ ' + error.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error connecting to server!');
    }
});

// Check if user is already logged in
function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        const userData = JSON.parse(user);
        if (confirm(`You are already logged in as ${userData.name}.\n\nDo you want to go to the home page?`)) {
            if (userData.role === 'Admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    checkAuth();
});