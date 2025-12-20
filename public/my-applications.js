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

// Load student's applications
async function loadMyApplications() {
    const email = document.getElementById('studentEmail').value.trim();
    
    if (!email) {
        alert('⚠️ Please enter your email address!');
        return;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('⚠️ Please enter a valid email address!');
        return;
    }
    
    const container = document.getElementById('applicationsContainer');
    
    container.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: var(--primary-blue);"></i>
            <p style="margin-top: 20px; color: #b0c4d4;">Loading your applications...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`/api/applications/student/${encodeURIComponent(email)}`);
        const applications = await response.json();
        
        container.innerHTML = '';
        
        if (applications.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px;">
                    <i class="fas fa-inbox" style="font-size: 64px; color: var(--primary-blue);"></i>
                    <p style="margin-top: 20px; color: #b0c4d4; font-size: 18px;">No applications found for this email.</p>
                    <p style="color: #7f8c8d; font-size: 14px;">Apply to societies from the home page!</p>
                </div>
            `;
            return;
        }
        
        applications.forEach(app => {
            const appCard = document.createElement('div');
            appCard.className = 'application-card';
            
            const interviewDate = new Date(app.interviewDate);
            const appliedDate = new Date(app.appliedDate);
            
            let statusClass = 'status-pending';
            let statusIcon = 'fa-clock';
            if (app.status === 'Approved') {
                statusClass = 'status-approved';
                statusIcon = 'fa-check-circle';
            } else if (app.status === 'Rejected') {
                statusClass = 'status-rejected';
                statusIcon = 'fa-times-circle';
            }
            
            appCard.innerHTML = `
                <div class="row align-items-center">
                    <div class="col-md-9">
                        <h3 style="color: var(--primary-blue); font-size: 24px; font-weight: 700; margin-bottom: 15px;">
                            ${app.societyName}
                        </h3>
                        <p class="app-detail">
                            <i class="fas fa-calendar-check"></i> <strong>Applied:</strong> ${appliedDate.toLocaleDateString()}
                        </p>
                        <p class="app-detail">
                            <i class="fas fa-calendar-alt"></i> <strong>Interview Date:</strong> ${interviewDate.toLocaleDateString()} at ${interviewDate.toLocaleTimeString()}
                        </p>
                        <p class="app-detail">
                            <i class="fas fa-user"></i> <strong>Applicant:</strong> ${app.studentName}
                        </p>
                        <p class="app-detail">
                            <i class="fas fa-envelope"></i> <strong>Email:</strong> ${app.studentEmail}
                        </p>
                    </div>
                    <div class="col-md-3 text-center">
                        <span class="status-badge ${statusClass}">
                            <i class="fas ${statusIcon}"></i> ${app.status}
                        </span>
                    </div>
                </div>
            `;
            container.appendChild(appCard);
        });
        
    } catch (error) {
        console.error('Error loading applications:', error);
        container.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff4757;"></i>
                <p style="margin-top: 20px; color: #ff4757;">Error loading applications. Make sure the server is running!</p>
            </div>
        `;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    
    // Check if user is logged in
    if (!requireLogin()) return;
    
    // Auto-fill email if user is logged in
    const user = getCurrentUser();
    if (user) {
        document.getElementById('studentEmail').value = user.email;
        loadMyApplications(); // Auto-load applications
    }
    
    // Allow Enter key to load applications
    document.getElementById('studentEmail').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loadMyApplications();
        }
    });
});