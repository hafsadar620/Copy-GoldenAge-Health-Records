// API Base URL
const API_URL = 'http://localhost:5000/api';

// Initialize data storage
let residents = [];
let currentUser = null;
let authToken = localStorage.getItem('authToken') || null;
let isEditMode = false;

// Toggle password visibility
function togglePassword() {
    const passwordField = document.getElementById('password');
    const eyeIcon = event.target;
    
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        eyeIcon.textContent = '🙈';
    } else {
        passwordField.type = 'password';
        eyeIcon.textContent = '👁️';
    }
}

// Login functionality
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store token and user info
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Show dashboard
            document.getElementById('loginPage').classList.remove('active');
            document.getElementById('dashboardPage').classList.add('active');
            
            // Update user display
            document.getElementById('userDisplay').textContent = `${data.user.role.charAt(0).toUpperCase() + data.user.role.slice(1)}: ${data.user.username}`;
            
            // Apply role-based UI restrictions
            applyRoleRestrictions();
            
            // Load dashboard data
            await loadDashboard();
        } else {
            alert('❌ ' + data.message);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('❌ Error connecting to server. Make sure the server is running!');
    }
});

// Apply role-based UI restrictions
function applyRoleRestrictions() {
    if (currentUser && currentUser.role === 'staff') {
        // Hide "Add Resident" navigation item
        const addResidentNav = document.querySelector('a[onclick*="addResident"]');
        if (addResidentNav) {
            addResidentNav.style.display = 'none';
        }
    } else {
        // Show "Add Resident" navigation item for admin/doctor
        const addResidentNav = document.querySelector('a[onclick*="addResident"]');
        if (addResidentNav) {
            addResidentNav.style.display = 'flex';
        }
    }
}

// Logout functionality
function logout() {
    currentUser = null;
    authToken = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    document.getElementById('dashboardPage').classList.remove('active');
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('loginForm').reset();
}

// Navigation
function showSection(sectionId, evt) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Add active class to clicked nav item
    if (evt && evt.target) {
        const navItem = evt.target.closest('.nav-item');
        if (navItem) {
            navItem.classList.add('active');
        }
    } else {
        // If not clicked from nav, find and activate the corresponding nav item
        const correspondingNav = document.querySelector(`a[onclick*="${sectionId}"]`);
        if (correspondingNav) {
            correspondingNav.classList.add('active');
        }
    }
    
    // Load section data
    if (sectionId === 'dashboard') {
        loadDashboard();
    } else if (sectionId === 'residents') {
        loadResidents();
    } else if (sectionId === 'reminders') {
        loadReminders();
    } else if (sectionId === 'upcomingCheckups') {
        loadUpcomingCheckups();
    }
}

// Load Dashboard
async function loadDashboard() {
    try {
        // Fetch all residents
        await fetchResidents();
        
        // Update stats
        document.getElementById('totalResidents').textContent = residents.length;
        
        // Count today's medicines
        let todayMedicines = 0;
        residents.forEach(resident => {
            if (resident.medications) {
                todayMedicines++;
            }
        });
        document.getElementById('todayMedicines').textContent = todayMedicines;
        
        // Count upcoming checkups (only non-completed ones)
        let upcomingCheckups = 0;
        const today = new Date();
        residents.forEach(resident => {
            if (resident.checkupDate && !resident.checkupCompleted) {
                const checkupDate = new Date(resident.checkupDate);
                if (checkupDate >= today) {
                    upcomingCheckups++;
                }
            }
        });
        document.getElementById('upcomingCheckups').textContent = upcomingCheckups;
        
        // Show recent residents
        const recentResidents = residents.slice(-5).reverse();
        const recentContainer = document.getElementById('recentResidents');
        
        if (recentResidents.length === 0) {
            recentContainer.innerHTML = '<div class="empty-state"><h3>No residents yet</h3><p>Add your first resident to get started</p></div>';
        } else {
            recentContainer.innerHTML = recentResidents.map(resident => `
                <div class="resident-list-item" onclick="viewResident('${resident._id}')">
                    <div class="resident-list-info">
                        <h4>${resident.name}</h4>
                        <p>Room: ${resident.room} | Age: ${resident.age} | ${resident.gender}</p>
                    </div>
                    <span class="resident-room">${resident.room}</span>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Dashboard error:', error);
    }
}

// Fetch residents from API
async function fetchResidents() {
    try {
        const response = await fetch(`${API_URL}/residents`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            residents = data.residents;
        } else {
            console.error('Error fetching residents:', data.message);
        }
    } catch (error) {
        console.error('Fetch residents error:', error);
    }
}

// Load All Residents
async function loadResidents() {
    await fetchResidents();
    
    const container = document.getElementById('residentsList');
    
    if (residents.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>No residents found</h3><p>Click "Add Resident" to add your first resident</p></div>';
        return;
    }
    
    // Check if user is staff to hide edit/delete buttons
    const isStaff = currentUser && currentUser.role === 'staff';
    
    container.innerHTML = residents.map(resident => `
        <div class="resident-card">
            <div class="resident-header">
                <div class="resident-name">${resident.name}</div>
                <div class="resident-room">Room ${resident.room}</div>
            </div>
            <div class="resident-info">
                <p><strong>Age:</strong> ${resident.age} years</p>
                <p><strong>Gender:</strong> ${resident.gender}</p>
                <p><strong>Blood Group:</strong> ${resident.bloodGroup || 'N/A'}</p>
                <p><strong>Emergency Contact:</strong> ${resident.emergencyContact?.name || 'N/A'}</p>
                ${resident.emergencyContact?.phone ? `<p><strong>Phone:</strong> ${resident.emergencyContact.phone}</p>` : ''}
            </div>
            <div class="resident-actions">
                <button class="btn btn-small btn-info" onclick="viewResident('${resident._id}')">View Details</button>
                ${!isStaff ? `
                    <button class="btn btn-small btn-warning" onclick="editResident('${resident._id}')">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteResident('${resident._id}')">Delete</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Search Residents
async function searchResidents() {
    const searchTerm = document.getElementById('searchResident').value.toLowerCase();
    
    try {
        const response = await fetch(`${API_URL}/residents?search=${searchTerm}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const filtered = data.residents;
            const container = document.getElementById('residentsList');
            
            if (filtered.length === 0) {
                container.innerHTML = '<div class="empty-state"><h3>No results found</h3><p>Try a different search term</p></div>';
                return;
            }
            
            const isStaff = currentUser && currentUser.role === 'staff';
            
            container.innerHTML = filtered.map(resident => `
                <div class="resident-card">
                    <div class="resident-header">
                        <div class="resident-name">${resident.name}</div>
                        <div class="resident-room">Room ${resident.room}</div>
                    </div>
                    <div class="resident-info">
                        <p><strong>Age:</strong> ${resident.age} years</p>
                        <p><strong>Gender:</strong> ${resident.gender}</p>
                        <p><strong>Blood Group:</strong> ${resident.bloodGroup || 'N/A'}</p>
                        <p><strong>Emergency Contact:</strong> ${resident.emergencyContact?.name || 'N/A'}</p>
                    </div>
                    <div class="resident-actions">
                        <button class="btn btn-small btn-info" onclick="viewResident('${resident._id}')">View Details</button>
                        ${!isStaff ? `
                            <button class="btn btn-small btn-warning" onclick="editResident('${resident._id}')">Edit</button>
                            <button class="btn btn-small btn-danger" onclick="deleteResident('${resident._id}')">Delete</button>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Search error:', error);
    }
}

// Add/Update Resident
document.getElementById('residentForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Check if user is staff
    if (currentUser && currentUser.role === 'staff') {
        alert('❌ Staff members do not have permission to add or edit residents.');
        return;
    }
    
    const residentId = document.getElementById('residentId').value;
    const residentData = {
        name: document.getElementById('residentName').value,
        age: document.getElementById('residentAge').value,
        gender: document.getElementById('residentGender').value,
        room: document.getElementById('residentRoom').value,
        emergencyName: document.getElementById('emergencyName').value,
        emergencyPhone: document.getElementById('emergencyPhone').value,
        medicalHistory: document.getElementById('medicalHistory').value,
        diagnosis: document.getElementById('diagnosis').value,
        medications: document.getElementById('medications').value,
        allergies: document.getElementById('allergies').value,
        checkupDate: document.getElementById('checkupDate').value,
        bloodGroup: document.getElementById('bloodGroup').value
    };
    
    try {
        let response;
        
        if (isEditMode && residentId) {
            // Update existing resident
            response = await fetch(`${API_URL}/residents/${residentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(residentData)
            });
        } else {
            // Add new resident
            response = await fetch(`${API_URL}/residents`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(residentData)
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            alert(isEditMode ? '✅ Resident updated successfully!' : '✅ Resident added successfully!');
            resetForm();
            await loadDashboard();
            showSection('residents');
        } else {
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Save resident error:', error);
        alert('❌ Error saving resident. Make sure the server is running!');
    }
});

// Reset Form
function resetForm() {
    document.getElementById('residentForm').reset();
    document.getElementById('residentId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Resident';
    document.getElementById('submitBtn').textContent = 'Add Resident';
    isEditMode = false;
}

// Cancel Edit
function cancelEdit() {
    resetForm();
    showSection('residents');
}

// Edit Resident
async function editResident(id) {
    // Check if user is staff
    if (currentUser && currentUser.role === 'staff') {
        alert('❌ Staff members do not have permission to edit residents.');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/residents/${id}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const resident = data.resident;
            
            // Fill form with resident data
            document.getElementById('residentId').value = resident._id;
            document.getElementById('residentName').value = resident.name;
            document.getElementById('residentAge').value = resident.age;
            document.getElementById('residentGender').value = resident.gender;
            document.getElementById('residentRoom').value = resident.room;
            document.getElementById('emergencyName').value = resident.emergencyContact?.name || '';
            document.getElementById('emergencyPhone').value = resident.emergencyContact?.phone || '';
            document.getElementById('medicalHistory').value = resident.medicalHistory || '';
            document.getElementById('diagnosis').value = resident.diagnosis || '';
            document.getElementById('medications').value = resident.medications || '';
            document.getElementById('allergies').value = resident.allergies || '';
            document.getElementById('checkupDate').value = resident.checkupDate ? resident.checkupDate.split('T')[0] : '';
            document.getElementById('bloodGroup').value = resident.bloodGroup || '';
            
            // Update form title and button
            document.getElementById('formTitle').textContent = 'Edit Resident';
            document.getElementById('submitBtn').textContent = 'Update Resident';
            isEditMode = true;
            
            // Show form section
            showSection('addResident');
        }
    } catch (error) {
        console.error('Edit resident error:', error);
        alert('❌ Error loading resident data');
    }
}

// View Resident Details
async function viewResident(id) {
    try {
        const response = await fetch(`${API_URL}/residents/${id}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const resident = data.resident;
            const modal = document.getElementById('residentModal');
            const details = document.getElementById('residentDetails');
            
            const isStaff = currentUser && currentUser.role === 'staff';
            
            details.innerHTML = `
                <h2 style="color: #667eea; margin-bottom: 20px;">${resident.name}</h2>
                
                <div class="detail-section">
                    <h3>Personal Information</h3>
                    <div class="detail-grid">
                        <p><strong>Age:</strong> ${resident.age} years</p>
                        <p><strong>Gender:</strong> ${resident.gender}</p>
                        <p><strong>Room/Bed:</strong> ${resident.room}</p>
                        <p><strong>Blood Group:</strong> ${resident.bloodGroup || 'N/A'}</p>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>Emergency Contact</h3>
                    <p><strong>Name:</strong> ${resident.emergencyContact?.name || 'N/A'}</p>
                    <p><strong>Phone:</strong> ${resident.emergencyContact?.phone || 'N/A'}</p>
                </div>
                
                <div class="detail-section">
                    <h3>Medical History</h3>
                    <p>${resident.medicalHistory || 'No medical history recorded'}</p>
                </div>
                
                <div class="detail-section">
                    <h3>Current Diagnosis</h3>
                    <p>${resident.diagnosis || 'No current diagnosis'}</p>
                </div>
                
                <div class="detail-section">
                    <h3>Medications</h3>
                    <p style="white-space: pre-line;">${resident.medications || 'No medications prescribed'}</p>
                </div>
                
                <div class="detail-section">
                    <h3>Allergies</h3>
                    <p>${resident.allergies || 'No known allergies'}</p>
                </div>
                
                <div class="detail-section">
                    <h3>Next Checkup</h3>
                    <p>${resident.checkupDate ? new Date(resident.checkupDate).toLocaleDateString() : 'Not scheduled'}</p>
                </div>
                
                <div class="detail-section">
                    <p style="color: #999; font-size: 0.85em;">Added on: ${new Date(resident.createdAt).toLocaleString()}</p>
                </div>
                
                <div style="margin-top: 20px; display: flex; gap: 10px;">
                    ${!isStaff ? `
                        <button class="btn btn-warning" onclick="editResident('${id}'); closeModal();">✏️ Edit</button>
                        <button class="btn btn-danger" onclick="deleteResident('${id}'); closeModal();">🗑️ Delete</button>
                    ` : ''}
                    <button class="btn btn-secondary" onclick="printResident('${id}')">🖨️ Print</button>
                </div>
            `;
            
            modal.classList.add('active');
        }
    } catch (error) {
        console.error('View resident error:', error);
        alert('❌ Error loading resident details');
    }
}

// Close Modal
function closeModal() {
    document.getElementById('residentModal').classList.remove('active');
}

// Delete Resident
async function deleteResident(id) {
    // Check if user is staff
    if (currentUser && currentUser.role === 'staff') {
        alert('❌ Staff members do not have permission to delete residents.');
        return;
    }
    
    if (confirm('Are you sure you want to delete this resident?')) {
        try {
            const response = await fetch(`${API_URL}/residents/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert('✅ Resident deleted successfully!');
                await loadResidents();
                await loadDashboard();
            } else {
                alert('❌ Error: ' + data.message);
            }
        } catch (error) {
            console.error('Delete resident error:', error);
            alert('❌ Error deleting resident');
        }
    }
}

// Print Resident Details
function printResident(id) {
    window.print();
}

// Load Medicine Reminders
async function loadReminders() {
    await fetchResidents();
    
    const container = document.getElementById('remindersList');
    
    const residentsWithMeds = residents.filter(r => r.medications);
    
    if (residentsWithMeds.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>No medicine reminders</h3><p>Add medications to residents to see reminders here</p></div>';
        return;
    }
    
    container.innerHTML = residentsWithMeds.map(resident => `
        <div class="reminder-item">
            <h4>💊 ${resident.name} - Room ${resident.room}</h4>
            <p><strong>Medications:</strong></p>
            <p style="white-space: pre-line; margin-left: 15px;">${resident.medications}</p>
            ${resident.checkupDate ? `<p><strong>Next Checkup:</strong> ${new Date(resident.checkupDate).toLocaleDateString()}</p>` : ''}
        </div>
    `).join('');
}

// Change Password Form Handler
document.getElementById('changePasswordForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
        alert('❌ New passwords do not match!');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('❌ Password must be at least 6 characters long!');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/auth/change-password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ currentPassword, newPassword })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('✅ Password changed successfully!');
            document.getElementById('changePasswordForm').reset();
        } else {
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Change password error:', error);
        alert('❌ Error changing password. Make sure the server is running!');
    }
});

// Change Username Form Handler
document.getElementById('changeUsernameForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const newUsername = document.getElementById('newUsername').value;
    const password = document.getElementById('confirmPasswordUsername').value;
    
    if (!newUsername || newUsername.trim() === '') {
        alert('❌ Username cannot be empty!');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/auth/change-username`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ newUsername, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('✅ Username changed successfully!');
            
            // Update token and user info
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            // Update user display
            document.getElementById('userDisplay').textContent = `${data.user.role.charAt(0).toUpperCase() + data.user.role.slice(1)}: ${data.user.username}`;
            
            document.getElementById('changeUsernameForm').reset();
        } else {
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Change username error:', error);
        alert('❌ Error changing username. Make sure the server is running!');
    }
});

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('residentModal');
    if (event.target === modal) {
        closeModal();
    }
}

// Load Upcoming Checkups
async function loadUpcomingCheckups() {
    const container = document.getElementById('upcomingCheckupsList');

    if (!container) {
        return;
    }

    // Show loading state
    container.innerHTML = '<div class="empty-state"><h3>⏳ Loading checkups...</h3></div>';

    try {
        const response = await fetch(`${API_URL}/residents/upcoming-checkups/list`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || 'Failed to load checkups');
        }

        const checkups = data.residents || [];

        if (checkups.length === 0) {
            container.innerHTML = '<div class="empty-state"><h3>✅ No upcoming checkups</h3><p>All checkups are completed or no checkups scheduled</p></div>';
            return;
        }

        // Check if user is staff (staff cannot complete checkups)
        const isStaff = currentUser && currentUser.role === 'staff';

        const html = checkups.map(resident => {
            const checkupDate = new Date(resident.checkupDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time for accurate comparison
            const isOverdue = checkupDate < today;

            return '<div class="checkup-item ' + (isOverdue ? 'overdue' : '') + '">' +
                '<div class="checkup-checkbox">' +
                    (!isStaff ? '<input type="checkbox" id="checkup-' + resident._id + '" onchange="markCheckupComplete(\'' + resident._id + '\')">' : '<span class="checkbox-disabled">☐</span>') +
                '</div>' +
                '<div class="checkup-info">' +
                    '<h4>' + resident.name + ' - Room ' + resident.room + '</h4>' +
                    '<p><strong>Age:</strong> ' + resident.age + ' | <strong>Gender:</strong> ' + resident.gender + '</p>' +
                    '<p><strong>Checkup Date:</strong> ' + checkupDate.toLocaleDateString() + (isOverdue ? ' ⚠️ <span class="overdue-text">Overdue</span>' : '') + '</p>' +
                    (resident.diagnosis ? '<p><strong>Diagnosis:</strong> ' + resident.diagnosis + '</p>' : '') +
                    (resident.medications ? '<p><strong>Medications:</strong> ' + resident.medications + '</p>' : '') +
                '</div>' +
                '<div class="checkup-actions">' +
                    '<button class="btn btn-small btn-info" onclick="viewResident(\'' + resident._id + '\')">View Details</button>' +
                '</div>' +
            '</div>';
        }).join('');

        container.innerHTML = html;

        if (isStaff) {
            container.innerHTML += '<div class="info-message">ℹ️ Only Admin can mark checkups as completed</div>';
        }

    } catch (error) {
        container.innerHTML = `<div class="empty-state"><h3>❌ Error loading checkups</h3><p>Please try again later</p></div>`;
    }
}

// Mark Checkup as Complete
async function markCheckupComplete(residentId) {
    // Check if user is staff
    if (currentUser && currentUser.role === 'staff') {
        alert('❌ Staff members do not have permission to complete checkups.');
        // Uncheck the checkbox
        const checkbox = document.getElementById(`checkup-${residentId}`);
        if (checkbox) checkbox.checked = false;
        return;
    }
    
    const checkbox = document.getElementById(`checkup-${residentId}`);
    
    if (!confirm('Mark this checkup as completed? The patient will be removed from this list.')) {
        // Uncheck the checkbox if user cancels
        if (checkbox) checkbox.checked = false;
        return;
    }
    
    // Disable checkbox during processing
    if (checkbox) checkbox.disabled = true;
    
    try {
        const response = await fetch(`${API_URL}/residents/${residentId}/complete-checkup`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('✅ Checkup marked as completed! Patient removed from list.');
            
            // Reload the checkups list to remove the completed checkup
            await loadUpcomingCheckups();
            
            // Update dashboard stats
            await loadDashboard();
        } else {
            console.error('Error completing checkup:', data.message);
            alert('❌ Error: ' + data.message);
            // Uncheck and re-enable the checkbox on error
            if (checkbox) {
                checkbox.checked = false;
                checkbox.disabled = false;
            }
        }
    } catch (error) {
        console.error('Complete checkup error:', error);
        alert('❌ Error completing checkup. Please try again.');
        // Uncheck and re-enable the checkbox on error
        if (checkbox) {
            checkbox.checked = false;
            checkbox.disabled = false;
        }
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in (for page refresh)
    const savedUser = localStorage.getItem('currentUser');
    if (authToken && savedUser) {
        currentUser = JSON.parse(savedUser);
        document.getElementById('loginPage').classList.remove('active');
        document.getElementById('dashboardPage').classList.add('active');
        document.getElementById('userDisplay').textContent = `${currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}: ${currentUser.username}`;
        
        // Apply role-based UI restrictions
        applyRoleRestrictions();
        
        loadDashboard();
    }
});
