
// Current module state
let currentModule = 'societies';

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

// Switch between modules (Societies, Events, Members)
function switchModule(module) {
    currentModule = module;
    
    // Update active button
    document.querySelectorAll('.module-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.module-btn[data-module="${module}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // Show dashboard for selected module
    showDashboard();
}

// Show Dashboard
function showDashboard() {
    document.getElementById('mainContent').innerHTML = '';
    document.getElementById('dashboardSection').style.display = 'block';
    
    const dashboardCards = document.getElementById('dashboardCards');
    
    // Define operations based on current module
    const operations = {
        societies: [
            { icon: 'fa-plus-circle', title: 'Create', desc: 'Add New Society', action: 'addSociety' },
            { icon: 'fa-eye', title: 'Read', desc: 'View All Societies', action: 'viewSocieties' },
            { icon: 'fa-edit', title: 'Update', desc: 'Edit Society Details', action: 'updateSocieties' },
            { icon: 'fa-trash-alt', title: 'Delete', desc: 'Remove Society', action: 'deleteSocieties' }
        ],
        events: [
            { icon: 'fa-eye', title: 'View', desc: 'View All Events', action: 'viewEvents' }
        ],
        members: [
            { icon: 'fa-plus-circle', title: 'Create', desc: 'Add New Member', action: 'addMember' },
            { icon: 'fa-eye', title: 'Read', desc: 'View All Members', action: 'viewMembers' },
            { icon: 'fa-edit', title: 'Update', desc: 'Edit Member Details', action: 'updateMembers' },
            { icon: 'fa-trash-alt', title: 'Delete', desc: 'Remove Member', action: 'deleteMembers' }
        ],
        applications: [
            { icon: 'fa-eye', title: 'View All', desc: 'View All Applications', action: 'viewApplications' },
            { icon: 'fa-tasks', title: 'Manage', desc: 'Approve/Reject', action: 'manageApplications' }
        ]
    };
    
    const ops = operations[currentModule];
    dashboardCards.innerHTML = ops.map(op => `
        <div class="col-md-3 col-sm-6">
            <div class="crud-card" onclick="${op.action}()">
                <div class="crud-icon">
                    <i class="fas ${op.icon}"></i>
                </div>
                <h3 class="crud-title">${op.title}</h3>
                <p class="crud-desc">${op.desc}</p>
            </div>
        </div>
    `).join('');
}

// ==================== SOCIETIES ====================

function addSociety() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="form-card">
            <h2 class="section-subtitle">
                <i class="fas fa-plus-circle"></i> Add New Society
            </h2>
            <form id="addForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Society Name</label>
                        <input type="text" class="form-control" id="name" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Icon Class</label>
                        <select class="form-select" id="icon" required>
                            <option value="fas fa-laptop-code">💻 Laptop Code</option>
                            <option value="fas fa-robot">🤖 Robot</option>
                            <option value="fas fa-chart-line">📊 Chart</option>
                            <option value="fas fa-users">👥 Users</option>
                            <option value="fab fa-google">🔍 Google</option>
                            <option value="fas fa-palette">🎨 Palette</option>
                            <option value="fas fa-music">🎵 Music</option>
                        </select>
                    </div>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" id="description" rows="3" required></textarea>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Members Count</label>
                    <input type="number" class="form-control" id="members" value="0" required>
                </div>
                
                <button type="submit" class="btn-admin">
                    <i class="fas fa-save"></i> Add Society
                </button>
                <button type="button" class="btn-back" onclick="showDashboard()">
                    <i class="fas fa-arrow-left"></i> Back
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('addForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('name').value,
            icon: document.getElementById('icon').value,
            description: document.getElementById('description').value,
            members: parseInt(document.getElementById('members').value)
        };
        
        try {
            const response = await fetch('/api/societies', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✅ Society added successfully!');
                showDashboard();
            } else {
                alert('❌ Error adding society!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error connecting to server!');
        }
    });
}

async function viewSocieties() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-list"></i> All Societies
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Icon</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Members</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/societies');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ? 
            '<tr><td colspan="4" style="text-align: center; padding: 30px; color: #b0c4d4;">No societies found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><i class="${item.icon}" style="font-size: 24px; color: var(--primary-blue);"></i></td>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.description}</td>
                    <td>${item.members}</td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function updateSocieties() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-edit"></i> Update Society
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Icon</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Members</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
        <div id="editFormContainer"></div>
    `;
    
    try {
        const response = await fetch('/api/societies');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No societies found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><i class="${item.icon}" style="font-size: 24px; color: var(--primary-blue);"></i></td>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.description.substring(0, 50)}...</td>
                    <td>${item.members}</td>
                    <td>
                        <button class="btn-edit" onclick='editSociety(${JSON.stringify(item).replace(/'/g, "&apos;")})'>
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    </td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

function editSociety(item) {
    document.getElementById('editFormContainer').innerHTML = `
        <div class="form-card" style="margin-top: 30px;">
            <h2 class="section-subtitle">
                <i class="fas fa-edit"></i> Edit Society: ${item.name}
            </h2>
            <form id="editForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Society Name</label>
                        <input type="text" class="form-control" id="editName" value="${item.name}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Icon Class</label>
                        <select class="form-select" id="editIcon" required>
                            <option value="fas fa-laptop-code" ${item.icon === 'fas fa-laptop-code' ? 'selected' : ''}>💻 Laptop Code</option>
                            <option value="fas fa-robot" ${item.icon === 'fas fa-robot' ? 'selected' : ''}>🤖 Robot</option>
                            <option value="fas fa-chart-line" ${item.icon === 'fas fa-chart-line' ? 'selected' : ''}>📊 Chart</option>
                            <option value="fas fa-users" ${item.icon === 'fas fa-users' ? 'selected' : ''}>👥 Users</option>
                            <option value="fab fa-google" ${item.icon === 'fab fa-google' ? 'selected' : ''}>🔍 Google</option>
                            <option value="fas fa-palette" ${item.icon === 'fas fa-palette' ? 'selected' : ''}>🎨 Palette</option>
                            <option value="fas fa-music" ${item.icon === 'fas fa-music' ? 'selected' : ''}>🎵 Music</option>
                        </select>
                    </div>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" id="editDescription" rows="3" required>${item.description}</textarea>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Members Count</label>
                    <input type="number" class="form-control" id="editMembers" value="${item.members}" required>
                </div>
                
                <button type="submit" class="btn-admin">
                    <i class="fas fa-save"></i> Update Society
                </button>
                <button type="button" class="btn-back" onclick="document.getElementById('editFormContainer').innerHTML = ''">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('editFormContainer').scrollIntoView({ behavior: 'smooth' });
    
    document.getElementById('editForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('editName').value,
            icon: document.getElementById('editIcon').value,
            description: document.getElementById('editDescription').value,
            members: parseInt(document.getElementById('editMembers').value)
        };
        
        try {
            const response = await fetch(`/api/societies/${item._id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✅ Society updated successfully!');
                updateSocieties();
            } else {
                alert('❌ Error updating society!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error connecting to server!');
        }
    });
}

async function deleteSocieties() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-trash-alt"></i> Delete Society
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Icon</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Members</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/societies');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No societies found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><i class="${item.icon}" style="font-size: 24px; color: var(--primary-blue);"></i></td>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.description.substring(0, 50)}...</td>
                    <td>${item.members}</td>
                    <td>
                        <button class="btn-delete" onclick="confirmDelete('${item._id}', '${item.name}', 'societies')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// ==================== EVENTS ====================

function addEvent() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="form-card">
            <h2 class="section-subtitle">
                <i class="fas fa-plus-circle"></i> Add New Event
            </h2>
            <form id="addForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Event Title</label>
                        <input type="text" class="form-control" id="title" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Society</label>
                        <input type="text" class="form-control" id="society" required>
                    </div>
                </div>
                
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Date</label>
                        <input type="datetime-local" class="form-control" id="date" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Location</label>
                        <input type="text" class="form-control" id="location" required>
                    </div>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" id="description" rows="3" required></textarea>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Expected Attendees</label>
                    <input type="number" class="form-control" id="attendees" value="0" required>
                </div>
                
                <button type="submit" class="btn-admin">
                    <i class="fas fa-save"></i> Add Event
                </button>
                <button type="button" class="btn-back" onclick="showDashboard()">
                    <i class="fas fa-arrow-left"></i> Back
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('addForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            title: document.getElementById('title').value,
            society: document.getElementById('society').value,
            date: document.getElementById('date').value,
            location: document.getElementById('location').value,
            description: document.getElementById('description').value,
            attendees: parseInt(document.getElementById('attendees').value)
        };
        
        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✅ Event added successfully!');
                showDashboard();
            } else {
                alert('❌ Error adding event!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error connecting to server!');
        }
    });
}

async function viewEvents() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-list"></i> All Events
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Society</th>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Attendees</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/events');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No events found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><strong>${item.title}</strong></td>
                    <td>${item.society}</td>
                    <td>${new Date(item.date).toLocaleString()}</td>
                    <td>${item.location}</td>
                    <td>${item.attendees}</td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function updateEvents() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-edit"></i> Update Event
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Society</th>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
        <div id="editFormContainer"></div>
    `;
    
    try {
        const response = await fetch('/api/events');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No events found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><strong>${item.title}</strong></td>
                    <td>${item.society}</td>
                    <td>${new Date(item.date).toLocaleString()}</td>
                    <td>${item.location}</td>
                    <td>
                        <button class="btn-edit" onclick='editEvent(${JSON.stringify(item).replace(/'/g, "&apos;")})'>
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    </td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

function editEvent(item) {
    // Format date for datetime-local input
    const dateValue = new Date(item.date).toISOString().slice(0, 16);
    
    document.getElementById('editFormContainer').innerHTML = `
        <div class="form-card" style="margin-top: 30px;">
            <h2 class="section-subtitle">
                <i class="fas fa-edit"></i> Edit Event: ${item.title}
            </h2>
            <form id="editForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Event Title</label>
                        <input type="text" class="form-control" id="editTitle" value="${item.title}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Society</label>
                        <input type="text" class="form-control" id="editSociety" value="${item.society}" required>
                    </div>
                </div>
                
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Date</label>
                        <input type="datetime-local" class="form-control" id="editDate" value="${dateValue}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Location</label>
                        <input type="text" class="form-control" id="editLocation" value="${item.location}" required>
                    </div>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" id="editDescription" rows="3" required>${item.description}</textarea>
                </div>
                
                <div class="mb-3">
                    <label class="form-label">Expected Attendees</label>
                    <input type="number" class="form-control" id="editAttendees" value="${item.attendees}" required>
                </div>
                
                <button type="submit" class="btn-admin">
                    <i class="fas fa-save"></i> Update Event
                </button>
                <button type="button" class="btn-back" onclick="document.getElementById('editFormContainer').innerHTML = ''">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('editFormContainer').scrollIntoView({ behavior: 'smooth' });
    
    document.getElementById('editForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            title: document.getElementById('editTitle').value,
            society: document.getElementById('editSociety').value,
            date: document.getElementById('editDate').value,
            location: document.getElementById('editLocation').value,
            description: document.getElementById('editDescription').value,
            attendees: parseInt(document.getElementById('editAttendees').value)
        };
        
        try {
            const response = await fetch(`/api/events/${item._id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✅ Event updated successfully!');
                updateEvents();
            } else {
                alert('❌ Error updating event!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error connecting to server!');
        }
    });
}

async function deleteEvents() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-trash-alt"></i> Delete Event
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Society</th>
                        <th>Date</th>
                        <th>Location</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/events');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No events found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><strong>${item.title}</strong></td>
                    <td>${item.society}</td>
                    <td>${new Date(item.date).toLocaleString()}</td>
                    <td>${item.location}</td>
                    <td>
                        <button class="btn-delete" onclick="confirmDelete('${item._id}', '${item.title}', 'events')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// ==================== MEMBERS ====================

function addMember() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="form-card">
            <h2 class="section-subtitle">
                <i class="fas fa-plus-circle"></i> Add New Member
            </h2>
            <form id="addForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Member Name</label>
                        <input type="text" class="form-control" id="name" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" id="email" required>
                    </div>
                </div>
                
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Society</label>
                        <input type="text" class="form-control" id="society" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Role</label>
                        <select class="form-select" id="role" required>
                            <option value="Member">Member</option>
                            <option value="Admin">Admin</option>
                            <option value="President">President</option>
                            <option value="Vice President">Vice President</option>
                        </select>
                    </div>
                </div>
                
                <button type="submit" class="btn-admin">
                    <i class="fas fa-save"></i> Add Member
                </button>
                <button type="button" class="btn-back" onclick="showDashboard()">
                    <i class="fas fa-arrow-left"></i> Back
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('addForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            society: document.getElementById('society').value,
            role: document.getElementById('role').value
        };
        
        try {
            const response = await fetch('/api/members', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✅ Member added successfully!');
                showDashboard();
            } else {
                alert('❌ Error adding member!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error connecting to server!');
        }
    });
}

async function viewMembers() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-list"></i> All Members
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Society</th>
                        <th>Role</th>
                        <th>Joined Date</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/members');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No members found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.email}</td>
                    <td>${item.society}</td>
                    <td><span style="color: var(--primary-blue); font-weight: 700;">${item.role}</span></td>
                    <td>${new Date(item.joinedDate).toLocaleDateString()}</td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function updateMembers() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-edit"></i> Update Member
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Society</th>
                        <th>Role</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
        <div id="editFormContainer"></div>
    `;
    
    try {
        const response = await fetch('/api/members');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No members found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.email}</td>
                    <td>${item.society}</td>
                    <td><span style="color: var(--primary-blue); font-weight: 700;">${item.role}</span></td>
                    <td>
                        <button class="btn-edit" onclick='editMember(${JSON.stringify(item).replace(/'/g, "&apos;")})'>
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    </td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

function editMember(item) {
    document.getElementById('editFormContainer').innerHTML = `
        <div class="form-card" style="margin-top: 30px;">
            <h2 class="section-subtitle">
                <i class="fas fa-edit"></i> Edit Member: ${item.name}
            </h2>
            <form id="editForm">
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Member Name</label>
                        <input type="text" class="form-control" id="editName" value="${item.name}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" id="editEmail" value="${item.email}" required>
                    </div>
                </div>
                
                <div class="row mb-3">
                    <div class="col-md-6">
                        <label class="form-label">Society</label>
                        <input type="text" class="form-control" id="editSociety" value="${item.society}" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label">Role</label>
                        <select class="form-select" id="editRole" required>
                            <option value="Member" ${item.role === 'Member' ? 'selected' : ''}>Member</option>
                            <option value="Admin" ${item.role === 'Admin' ? 'selected' : ''}>Admin</option>
                            <option value="President" ${item.role === 'President' ? 'selected' : ''}>President</option>
                            <option value="Vice President" ${item.role === 'Vice President' ? 'selected' : ''}>Vice President</option>
                        </select>
                    </div>
                </div>
                
                <button type="submit" class="btn-admin">
                    <i class="fas fa-save"></i> Update Member
                </button>
                <button type="button" class="btn-back" onclick="document.getElementById('editFormContainer').innerHTML = ''">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </form>
        </div>
    `;
    
    document.getElementById('editFormContainer').scrollIntoView({ behavior: 'smooth' });
    
    document.getElementById('editForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('editName').value,
            email: document.getElementById('editEmail').value,
            society: document.getElementById('editSociety').value,
            role: document.getElementById('editRole').value
        };
        
        try {
            const response = await fetch(`/api/members/${item._id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('✅ Member updated successfully!');
                updateMembers();
            } else {
                alert('❌ Error updating member!');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error connecting to server!');
        }
    });
}

async function deleteMembers() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-trash-alt"></i> Delete Member
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Society</th>
                        <th>Role</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/members');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No members found.</td></tr>' :
            items.map(item => `
                <tr>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.email}</td>
                    <td>${item.society}</td>
                    <td><span style="color: var(--primary-blue); font-weight: 700;">${item.role}</span></td>
                    <td>
                        <button class="btn-delete" onclick="confirmDelete('${item._id}', '${item.name}', 'members')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// ==================== DELETE CONFIRMATION ====================

async function confirmDelete(id, name, type) {
    if (!confirm(`⚠️ Are you sure you want to delete "${name}"?\n\nThis action cannot be undone!`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/${type}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('✅ Deleted successfully!');
            // Reload current view
            if (type === 'societies') deleteSocieties();
            else if (type === 'events') deleteEvents();
            else if (type === 'members') deleteMembers();
        } else {
            alert('❌ Error deleting!');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error connecting to server!');
    }
}

// ==================== APPLICATIONS FUNCTIONS ====================

async function viewApplications() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-list"></i> All Applications
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Society</th>
                        <th>Interview Date</th>
                        <th>Status</th>
                        <th>Applied Date</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/applications');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="6" style="text-align: center; padding: 30px; color: #b0c4d4;">No applications found.</td></tr>' :
            items.map(item => {
                const statusColor = item.status === 'Approved' ? '#27ae60' : 
                                  item.status === 'Rejected' ? '#e74c3c' : '#f39c12';
                return `
                    <tr>
                        <td><strong>${item.studentName}</strong></td>
                        <td>${item.studentEmail}</td>
                        <td>${item.societyName}</td>
                        <td>${new Date(item.interviewDate).toLocaleString()}</td>
                        <td><span style="color: ${statusColor}; font-weight: 700;">${item.status}</span></td>
                        <td>${new Date(item.appliedDate).toLocaleDateString()}</td>
                    </tr>
                `;
            }).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function manageApplications() {
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('mainContent').innerHTML = `
        <div class="table-card">
            <h2 class="section-subtitle">
                <i class="fas fa-tasks"></i> Manage Applications
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Society</th>
                        <th>Interview Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="tableBody">
                    <tr>
                        <td colspan="5" style="text-align: center; padding: 30px;">
                            <i class="fas fa-spinner fa-spin" style="font-size: 30px; color: var(--primary-blue);"></i>
                        </td>
                    </tr>
                </tbody>
            </table>
            <button class="btn-back" onclick="showDashboard()" style="margin-top: 20px;">
                <i class="fas fa-arrow-left"></i> Back
            </button>
        </div>
    `;
    
    try {
        const response = await fetch('/api/applications');
        const items = await response.json();
        
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = items.length === 0 ?
            '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #b0c4d4;">No applications found.</td></tr>' :
            items.map(item => {
                const statusColor = item.status === 'Approved' ? '#27ae60' : 
                                  item.status === 'Rejected' ? '#e74c3c' : '#f39c12';
                
                const buttons = item.status === 'Pending' ? `
                    <button class="btn-edit" style="background: linear-gradient(45deg, #27ae60, #2ecc71); margin-right: 5px;" 
                        onclick="updateApplicationStatus('${item._id}', 'Approved')">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn-delete" 
                        onclick="updateApplicationStatus('${item._id}', 'Rejected')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                ` : `<span style="color: ${statusColor}; font-weight: 700;">${item.status}</span>`;
                
                return `
                    <tr>
                        <td>
                            <strong>${item.studentName}</strong><br>
                            <small style="color: #7f8c8d;">${item.studentEmail}</small>
                        </td>
                        <td>${item.societyName}</td>
                        <td>${new Date(item.interviewDate).toLocaleString()}</td>
                        <td><span style="color: ${statusColor}; font-weight: 700;">${item.status}</span></td>
                        <td>${buttons}</td>
                    </tr>
                `;
            }).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function updateApplicationStatus(id, status) {
    if (!confirm(`Are you sure you want to ${status.toLowerCase()} this application?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/applications/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: status })
        });
        
        if (response.ok) {
            alert(`✅ Application ${status.toLowerCase()} successfully!`);
            manageApplications(); // Reload
        } else {
            alert('❌ Error updating application!');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error connecting to server!');
    }
}
// Initialize
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    showDashboard();
});