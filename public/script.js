// Generate particles
function createParticles() {
    const particlesContainer = document.getElementById('particles');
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

// Counter animation
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };

        updateCounter();
    });
}

// Load dynamic statistics
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        // Update stat cards with real data
        document.querySelector('[data-target="5"]').setAttribute('data-target', stats.societies || 0);
        document.querySelector('[data-target="2500"]').setAttribute('data-target', stats.members || 0);
        document.querySelector('[data-target="120"]').setAttribute('data-target', stats.events || 0);
        
        animateCounters();
    } catch (error) {
        console.error('Error loading stats:', error);
        animateCounters(); // Use default values if error
    }
}

// Load societies from database
async function loadSocieties() {
    const container = document.getElementById('societiesContainer');
    
    // Show loading state
    container.innerHTML = `
        <div class="col-12 text-center" style="padding: 50px;">
            <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: var(--primary-blue);"></i>
            <p style="margin-top: 20px; color: #b0c4d4;">Loading societies...</p>
        </div>
    `;
    
    try {
        const response = await fetch('/api/societies');
        const societies = await response.json();
        
        container.innerHTML = '';
        
        if (societies.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center" style="padding: 50px;">
                    <i class="fas fa-info-circle" style="font-size: 48px; color: var(--primary-blue);"></i>
                    <p style="margin-top: 20px; color: #b0c4d4;">No societies found. Add your first society from the admin panel!</p>
                    <a href="admin.html" class="btn-primary-custom" style="display: inline-block; margin-top: 20px;">
                        <i class="fas fa-plus"></i> Go to Admin Panel
                    </a>
                </div>
            `;
            return;
        }
        
        societies.forEach((society, index) => {
            const col = document.createElement('div');
            col.className = 'col-lg-4 col-md-6';
            col.style.animationDelay = `${index * 0.1}s`;
            
            // Check if current user is a student to show join button
            const user = getCurrentUser();
            const isStudent = user && user.role === 'Student';
            
            col.innerHTML = `
                <div class="society-card">
                    <div class="society-icon">
                        <i class="${society.icon}"></i>
                    </div>
                    <h3 class="society-title">${society.name}</h3>
                    <p class="society-desc">${society.description}</p>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
                        <span style="color: var(--primary-blue); font-weight: 700;">
                            <i class="fas fa-users"></i> ${society.members} Members
                        </span>
                        ${isStudent ? `
                        <button class="btn-join" onclick='showJoinModal(${JSON.stringify(society).replace(/'/g, "&#39;")})'>
                            <i class="fas fa-plus-circle"></i> Join
                        </button>
                        ` : `
                        <span style="color: var(--accent-cyan); font-weight: 700; font-size: 14px;">
                            <i class="fas fa-cog"></i> Admin View
                        </span>
                        `}
                    </div>
                </div>
            `;
            container.appendChild(col);
        });
        
        // Observe society cards for animation
        setTimeout(() => {
            document.querySelectorAll('.society-card').forEach(card => {
                observer.observe(card.parentElement);
            });
        }, 100);
        
    } catch (error) {
        console.error('Error loading societies:', error);
        container.innerHTML = `
            <div class="col-12 text-center" style="padding: 50px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff4757;"></i>
                <p style="margin-top: 20px; color: #ff4757;">Error loading societies. Make sure the server is running!</p>
                <p style="color: #b0c4d4; margin-top: 10px;">Run: <code>npm start</code></p>
            </div>
        `;
    }
}

function exploreClick() {
    document.getElementById('societies').scrollIntoView({ behavior: 'smooth' });
}

// Show Join Society Modal with Interview Details
function showJoinModal(society) {
    // Check if user is logged in
    if (!isLoggedIn()) {
        alert('⚠️ Please login to join a society!');
        window.location.href = 'login.html';
        return;
    }
    
    // Check if user is a student
    const user = getCurrentUser();
    if (user.role !== 'Student') {
        alert('⚠️ Only students can join societies!');
        return;
    }
    
    // Generate interview dates (next 3 available slots)
    const interviewDates = [];
    const today = new Date();
    
    for (let i = 1; i <= 3; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + (i * 7)); // Weekly slots
        interviewDates.push(date);
    }
    
    // Create modal HTML with proper scrolling
    const modalHTML = `
        <div id="joinModal" style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.85);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            overflow-y: auto;
            padding: 20px;
        ">
            <div style="
                background: rgba(0, 31, 63, 0.98);
                border: 2px solid var(--primary-blue);
                border-radius: 20px;
                padding: 30px;
                max-width: 600px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 60px rgba(0, 212, 255, 0.5);
                margin: auto;
            ">
                <h2 style="
                    color: var(--primary-blue);
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 20px;
                    text-align: center;
                ">
                    Join ${society.name}
                </h2>
                
                <div style="
                    background: rgba(0, 13, 26, 0.5);
                    padding: 15px;
                    border-radius: 15px;
                    margin-bottom: 15px;
                    border: 1px solid var(--secondary-blue);
                ">
                    <h4 style="color: var(--accent-cyan); margin-bottom: 10px; font-size: 16px;">
                        <i class="fas fa-check-circle"></i> Eligibility Criteria
                    </h4>
                    <ul style="color: #b0c4d4; line-height: 1.8; font-size: 13px; margin-bottom: 0;">
                        <li>Must be a registered university student</li>
                        <li>Minimum CGPA: 2.5</li>
                        <li>Active participation in university activities</li>
                        <li>Good communication skills</li>
                    </ul>
                </div>
                
                <div style="
                    background: rgba(0, 13, 26, 0.5);
                    padding: 15px;
                    border-radius: 15px;
                    margin-bottom: 20px;
                    border: 1px solid var(--secondary-blue);
                ">
                    <h4 style="color: var(--accent-cyan); margin-bottom: 10px; font-size: 16px;">
                        <i class="fas fa-calendar-alt"></i> Interview Slots
                    </h4>
                    <select id="interviewSlot" style="
                        width: 100%;
                        padding: 10px;
                        background: rgba(0, 13, 26, 0.8);
                        border: 2px solid var(--secondary-blue);
                        color: white;
                        border-radius: 10px;
                        font-size: 13px;
                    ">
                        ${interviewDates.map((date, idx) => `
                            <option value="${date.toISOString()}">
                                ${date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at 10:00 AM
                            </option>
                        `).join('')}
                    </select>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="color: var(--primary-blue); font-weight: 700; display: block; margin-bottom: 8px; font-size: 12px;">
                        Your Name
                    </label>
                    <input type="text" id="studentName" value="${user.name}" placeholder="Enter your full name" style="
                        width: 100%;
                        padding: 10px;
                        background: rgba(0, 13, 26, 0.8);
                        border: 2px solid var(--secondary-blue);
                        color: white;
                        border-radius: 10px;
                        font-size: 13px;
                    ">
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="color: var(--primary-blue); font-weight: 700; display: block; margin-bottom: 8px; font-size: 12px;">
                        Your Email
                    </label>
                    <input type="email" id="studentEmail" value="${user.email}" placeholder="your.email@university.edu" style="
                        width: 100%;
                        padding: 10px;
                        background: rgba(0, 13, 26, 0.8);
                        border: 2px solid var(--secondary-blue);
                        color: white;
                        border-radius: 10px;
                        font-size: 13px;
                    ">
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="submitApplication('${society._id}', '${society.name}')" style="
                        background: linear-gradient(45deg, var(--primary-blue), var(--secondary-blue));
                        border: none;
                        padding: 10px 25px;
                        color: white;
                        font-weight: 700;
                        border-radius: 50px;
                        cursor: pointer;
                        text-transform: uppercase;
                        font-size: 13px;
                    ">
                        <i class="fas fa-paper-plane"></i> Submit Application
                    </button>
                    <button onclick="closeJoinModal()" style="
                        background: linear-gradient(45deg, #555, #777);
                        border: none;
                        padding: 10px 25px;
                        color: white;
                        font-weight: 700;
                        border-radius: 50px;
                        cursor: pointer;
                        text-transform: uppercase;
                        font-size: 13px;
                    ">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Close modal
function closeJoinModal() {
    const modal = document.getElementById('joinModal');
    if (modal) {
        modal.remove();
    }
}

// Submit application
async function submitApplication(societyId, societyName) {
    const name = document.getElementById('studentName').value.trim();
    const email = document.getElementById('studentEmail').value.trim();
    const interviewDate = document.getElementById('interviewSlot').value;
    
    // Validation
    if (!name) {
        alert('⚠️ Please enter your name!');
        return;
    }
    
    if (!email) {
        alert('⚠️ Please enter your email!');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('⚠️ Please enter a valid email address!');
        return;
    }
    
    // Submit application
    try {
        const response = await fetch('/api/applications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                studentName: name,
                studentEmail: email,
                societyId: societyId,
                societyName: societyName,
                interviewDate: interviewDate
            })
        });
        
        if (response.ok) {
            alert(`✅ Application submitted successfully!\n\nSociety: ${societyName}\nYour interview details have been sent to ${email}\n\nCheck "My Applications" to track your status!`);
            closeJoinModal();
        } else {
            alert('❌ Error submitting application!');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error connecting to server!');
    }
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
        }
    });
}, observerOptions);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    loadStats();
    loadSocieties();
});

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});