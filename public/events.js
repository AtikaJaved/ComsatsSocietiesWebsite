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

// Load events
async function loadEvents() {
    const container = document.getElementById('eventsContainer');
    
    container.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: var(--primary-blue);"></i>
            <p style="margin-top: 20px; color: #b0c4d4;">Loading events...</p>
        </div>
    `;
    
    try {
        const response = await fetch('/api/events');
        const events = await response.json();
        
        container.innerHTML = '';
        
        if (events.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px;">
                    <i class="fas fa-calendar-times" style="font-size: 64px; color: var(--primary-blue);"></i>
                    <p style="margin-top: 20px; color: #b0c4d4; font-size: 18px;">No upcoming events yet!</p>
                </div>
            `;
            return;
        }
        
        // Filter only future events
        const now = new Date();
        const upcomingEvents = events.filter(event => new Date(event.date) > now);
        
        if (upcomingEvents.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px;">
                    <i class="fas fa-calendar-times" style="font-size: 64px; color: var(--primary-blue);"></i>
                    <p style="margin-top: 20px; color: #b0c4d4; font-size: 18px;">No upcoming events at the moment!</p>
                </div>
            `;
            return;
        }
        
        upcomingEvents.forEach(event => {
            const eventDate = new Date(event.date);
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.innerHTML = `
                <div class="row align-items-center">
                    <div class="col-md-8">
                        <h3 class="event-title">${event.title}</h3>
                        <p class="event-detail">
                            <i class="fas fa-users"></i> <strong>Society:</strong> ${event.society}
                        </p>
                        <p class="event-detail">
                            <i class="fas fa-calendar-alt"></i> <strong>Date:</strong> ${eventDate.toLocaleDateString()} at ${eventDate.toLocaleTimeString()}
                        </p>
                        <p class="event-detail">
                            <i class="fas fa-map-marker-alt"></i> <strong>Location:</strong> ${event.location}
                        </p>
                        <p class="event-detail">
                            <i class="fas fa-info-circle"></i> <strong>Description:</strong> ${event.description}
                        </p>
                        <p class="event-detail">
                            <i class="fas fa-user-check"></i> <strong>Registered:</strong> ${event.attendees} attendees
                        </p>
                    </div>
                    <div class="col-md-4 text-center">
                        <button class="btn-register" onclick="registerForEvent('${event._id}', '${event.title}')">
                            <i class="fas fa-check-circle"></i> Register Now
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(eventCard);
        });
        
    } catch (error) {
        console.error('Error loading events:', error);
        container.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff4757;"></i>
                <p style="margin-top: 20px; color: #ff4757;">Error loading events. Make sure the server is running!</p>
            </div>
        `;
    }
}

// Register for event
async function registerForEvent(eventId, eventTitle) {
    // Check if user is logged in
    if (!isLoggedIn()) {
        alert('⚠️ Please login to register for events!');
        window.location.href = 'login.html';
        return;
    }
    
    // Check if user is a student
    const user = getCurrentUser();
    if (user.role !== 'Student') {
        alert('⚠️ Only students can register for events!');
        return;
    }
    
    try {
        // Get event details
        const response = await fetch(`/api/events/${eventId}`);
        const event = await response.json();
        
        // Show confirmation modal with event details
        showRegistrationModal(event, user);
        
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error loading event details!');
    }
}

// Show registration confirmation modal
function showRegistrationModal(event, user) {
    const eventDate = new Date(event.date);
    const isPaid = event.fee && event.fee !== 'Free';
    
    const modalHTML = `
        <div id="registerModal" style="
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
                max-width: 500px;
                width: 100%;
                box-shadow: 0 20px 60px rgba(0, 212, 255, 0.5);
            ">
                <h2 style="
                    color: var(--primary-blue);
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 20px;
                    text-align: center;
                ">
                    <i class="fas fa-ticket-alt"></i> Event Registration
                </h2>
                
                <div style="
                    background: rgba(0, 13, 26, 0.5);
                    padding: 20px;
                    border-radius: 15px;
                    margin-bottom: 20px;
                    border: 1px solid var(--secondary-blue);
                ">
                    <h3 style="color: var(--accent-cyan); margin-bottom: 15px; font-size: 18px;">
                        ${event.title}
                    </h3>
                    <p style="color: #b0c4d4; margin-bottom: 8px; font-size: 14px;">
                        <i class="fas fa-users" style="color: var(--primary-blue); margin-right: 8px;"></i>
                        <strong>Society:</strong> ${event.society}
                    </p>
                    <p style="color: #b0c4d4; margin-bottom: 8px; font-size: 14px;">
                        <i class="fas fa-calendar" style="color: var(--primary-blue); margin-right: 8px;"></i>
                        <strong>Date:</strong> ${eventDate.toLocaleDateString()} at ${eventDate.toLocaleTimeString()}
                    </p>
                    <p style="color: #b0c4d4; margin-bottom: 8px; font-size: 14px;">
                        <i class="fas fa-map-marker-alt" style="color: var(--primary-blue); margin-right: 8px;"></i>
                        <strong>Venue:</strong> ${event.location}
                    </p>
                    <p style="color: #b0c4d4; margin-bottom: 0; font-size: 14px;">
                        <i class="fas fa-money-bill-wave" style="color: var(--primary-blue); margin-right: 8px;"></i>
                        <strong>Fee:</strong> <span style="color: ${isPaid ? '#f39c12' : '#27ae60'}; font-weight: 700;">${event.fee || 'Free'}</span>
                    </p>
                </div>
                
                ${isPaid ? `
                    <div style="
                        background: rgba(255, 193, 7, 0.1);
                        padding: 15px;
                        border-radius: 15px;
                        margin-bottom: 20px;
                        border: 2px solid #f39c12;
                    ">
                        <h4 style="color: #f39c12; margin-bottom: 10px; font-size: 16px;">
                            <i class="fas fa-credit-card"></i> Payment Details
                        </h4>
                        <p style="color: #b0c4d4; font-size: 13px; line-height: 1.6; white-space: pre-line;">
                            ${event.paymentDetails || 'Contact society admin for payment details'}
                        </p>
                        <p style="color: #f39c12; font-size: 12px; margin-top: 10px; margin-bottom: 0;">
                            <i class="fas fa-info-circle"></i> Please complete payment before the event
                        </p>
                    </div>
                ` : ''}
                
                <div style="
                    background: rgba(0, 13, 26, 0.5);
                    padding: 15px;
                    border-radius: 15px;
                    margin-bottom: 20px;
                    border: 1px solid var(--secondary-blue);
                ">
                    <p style="color: #b0c4d4; font-size: 13px; margin-bottom: 8px;">
                        <strong style="color: var(--primary-blue);">Registering as:</strong>
                    </p>
                    <p style="color: white; font-size: 14px; margin-bottom: 5px;">
                        ${user.name}
                    </p>
                    <p style="color: #7f8c8d; font-size: 12px; margin-bottom: 0;">
                        ${user.email}
                    </p>
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="confirmRegistration('${event._id}', '${event.title}')" style="
                        background: linear-gradient(45deg, #27ae60, #2ecc71);
                        border: none;
                        padding: 12px 30px;
                        color: white;
                        font-weight: 700;
                        border-radius: 50px;
                        cursor: pointer;
                        text-transform: uppercase;
                        font-size: 13px;
                    ">
                        <i class="fas fa-check-circle"></i> Confirm Registration
                    </button>
                    <button onclick="closeRegisterModal()" style="
                        background: linear-gradient(45deg, #555, #777);
                        border: none;
                        padding: 12px 30px;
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
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Close registration modal
function closeRegisterModal() {
    const modal = document.getElementById('registerModal');
    if (modal) {
        modal.remove();
    }
}

// Confirm registration
async function confirmRegistration(eventId, eventTitle) {
    const user = getCurrentUser();
    
    try {
        // Get event details
        const response = await fetch(`/api/events/${eventId}`);
        const event = await response.json();
        
        // Update attendees count
        const updateResponse = await fetch(`/api/events/${eventId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...event,
                attendees: event.attendees + 1
            })
        });
        
        if (updateResponse.ok) {
            closeRegisterModal();
            alert(`✅ Successfully registered for "${eventTitle}"!\n\n${event.fee !== 'Free' ? 'Please complete payment as per the details provided.\n\n' : ''}Confirmation sent to ${user.email}`);
            loadEvents(); // Reload to show updated count
        } else {
            alert('❌ Error registering for event!');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error connecting to server!');
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    loadEvents();
});