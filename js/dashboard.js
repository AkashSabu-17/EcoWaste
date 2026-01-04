// =====================================================
// Dashboard Module
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

// Initialize Dashboard
function initializeDashboard() {
    // Check if user is logged in
    if (!localStorage.getItem('userLoggedIn')) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load user data
    loadUserData();
    
    // Setup sidebar navigation
    setupSidebarNavigation();
    
    // Setup forms
    setupBookingForm();
    setupReportForm();
    
    // Setup logout
    setupLogout();
}

// =====================================================
// User Data Management
// =====================================================
function loadUserData() {
    const userData = localStorage.getItem('userData');
    if (userData) {
        const user = JSON.parse(userData);
        
        // Update profile section
        if (document.getElementById('profileName')) {
            document.getElementById('profileName').textContent = user.fullName;
            document.getElementById('profileEmail').textContent = user.email;
            document.getElementById('profilePhone').textContent = user.phone;
            document.getElementById('profileAddress').textContent = user.address;
        }
        
        // Update welcome message
        if (document.getElementById('userName')) {
            document.getElementById('userName').textContent = user.fullName.split(' ')[0];
        }
    }
}

// Get current user data
function getCurrentUser() {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
}

// =====================================================
// Sidebar Navigation
// =====================================================
function setupSidebarNavigation() {
    const menuLinks = document.querySelectorAll('.menu-link');
    
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            menuLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Get section name
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });
}

// Switch sections
function switchSection(section) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(s => {
        s.classList.remove('active');
    });
    
    // Show selected section
    const selectedSection = document.getElementById(section + '-section');
    if (selectedSection) {
        selectedSection.classList.add('active');
    }
    
    // Update active menu link
    document.querySelectorAll('.menu-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === section) {
            link.classList.add('active');
        }
    });
}

// =====================================================
// Booking Form Handler
// =====================================================
function setupBookingForm() {
    const form = document.getElementById('bookingForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleBookingSubmit();
    });
}

function handleBookingSubmit() {
    const form = document.getElementById('bookingForm');
    const pickupDate = document.getElementById('pickupDate').value;
    const pickupTime = document.getElementById('pickupTime').value;
    const wasteType = document.getElementById('wasteType').value;
    const wasteQuantity = document.getElementById('wasteQuantity').value;
    const specialNotes = document.getElementById('specialNotes').value;
    
    // Validation
    if (!pickupDate || !pickupTime || !wasteType) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Create booking object
    const booking = {
        id: generateBookingId(),
        date: pickupDate,
        time: pickupTime,
        wasteType: wasteType,
        quantity: wasteQuantity || 'Not specified',
        notes: specialNotes || 'None',
        status: 'Confirmed',
        bookedDate: new Date().toISOString()
    };
    
    // Save booking
    const user = getCurrentUser();
    if (user) {
        user.pickups = user.pickups || [];
        user.pickups.push(booking);
        localStorage.setItem(`user_${user.email}`, JSON.stringify(user));
        localStorage.setItem('userData', JSON.stringify(user));
    }
    
    // Show success message
    showNotification(`Pickup booked successfully for ${formatDate(pickupDate)} (${getTimeSlotLabel(pickupTime)})`, 'success');
    
    // Reset form
    form.reset();
    
    // Switch to bookings section
    setTimeout(() => {
        switchSection('bookings');
        displayBookings();
    }, 1000);
}

// Display bookings
function displayBookings() {
    const user = getCurrentUser();
    if (!user || !user.pickups || user.pickups.length === 0) {
        const section = document.getElementById('bookings-section');
        if (section) {
            section.innerHTML = '<h2>My Bookings</h2><p>No bookings yet. <a href="#" onclick="switchSection(\'book-pickup\')">Book a pickup</a></p>';
        }
        return;
    }
    
    let bookingsHTML = '<h2>My Bookings</h2><div class="bookings-list">';
    
    user.pickups.forEach((booking, index) => {
        bookingsHTML += `
            <div class="booking-card" style="background: white; padding: 1.5rem; margin-bottom: 1rem; border-radius: 0.5rem; border-left: 4px solid #10b981; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <h4 style="margin-bottom: 0.5rem; color: #1f2937;">Booking #${index + 1}</h4>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Date:</strong> ${formatDate(booking.date)}</p>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Time:</strong> ${getTimeSlotLabel(booking.time)}</p>
                    </div>
                    <div>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Waste Type:</strong> ${getWasteTypeLabel(booking.wasteType)}</p>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Quantity:</strong> ${booking.quantity}</p>
                        <p style="margin: 0.25rem 0;"><span style="display: inline-block; background: #d1fae5; color: #059669; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.85rem; font-weight: 600;">${booking.status}</span></p>
                    </div>
                </div>
                <p style="margin-top: 1rem; color: #6b7280; font-size: 0.9rem;"><strong>Notes:</strong> ${booking.notes}</p>
            </div>
        `;
    });
    
    bookingsHTML += '</div>';
    
    const section = document.getElementById('bookings-section');
    if (section) {
        section.innerHTML = bookingsHTML;
    }
}

// =====================================================
// Report Form Handler
// =====================================================
function setupReportForm() {
    const form = document.getElementById('reportForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        handleReportSubmit();
    });
}

function handleReportSubmit() {
    const form = document.getElementById('reportForm');
    const reportDate = document.getElementById('reportDate').value;
    const location = document.getElementById('reportLocation').value;
    const description = document.getElementById('reportDescription').value;
    const personName = document.getElementById('personName').value;
    const vehicleNumber = document.getElementById('vehicleNumber').value;
    const contactNumber = document.getElementById('contactNumber').value;
    const photo = document.getElementById('photo').files[0];
    
    // Validation
    if (!reportDate || !location || !description || !contactNumber || !photo) {
        showNotification('Please fill in all required fields including a photo', 'error');
        return;
    }
    
    // Create report object
    const report = {
        id: generateReportId(),
        date: reportDate,
        location: location,
        description: description,
        personName: personName || 'Unknown',
        vehicleNumber: vehicleNumber || 'Not provided',
        contactNumber: contactNumber,
        photoName: photo.name,
        status: 'Pending Review',
        submittedDate: new Date().toISOString()
    };
    
    // Save report
    const user = getCurrentUser();
    if (user) {
        user.reports = user.reports || [];
        user.reports.push(report);
        localStorage.setItem(`user_${user.email}`, JSON.stringify(user));
        localStorage.setItem('userData', JSON.stringify(user));
    }
    
    // Show success message
    showNotification('Report submitted successfully! Our team will review it shortly.', 'success');
    
    // Reset form
    form.reset();
    
    // Switch to reports section
    setTimeout(() => {
        switchSection('reports');
        displayReports();
    }, 1000);
}

// Display reports
function displayReports() {
    const user = getCurrentUser();
    if (!user || !user.reports || user.reports.length === 0) {
        const section = document.getElementById('reports-section');
        if (section) {
            section.innerHTML = '<h2>My Reports</h2><p>No reports filed yet. <a href="#" onclick="switchSection(\'report\')">File a report</a></p>';
        }
        return;
    }
    
    let reportsHTML = '<h2>My Reports</h2><div class="reports-list">';
    
    user.reports.forEach((report, index) => {
        reportsHTML += `
            <div class="report-card" style="background: white; padding: 1.5rem; margin-bottom: 1rem; border-radius: 0.5rem; border-left: 4px solid #ef4444; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <h4 style="margin-bottom: 0.5rem; color: #1f2937;">Report #${index + 1}</h4>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Date:</strong> ${formatDate(report.date)}</p>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Location:</strong> ${report.location}</p>
                    </div>
                    <div>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Person Name:</strong> ${report.personName}</p>
                        <p style="margin: 0.25rem 0; color: #6b7280;"><strong>Vehicle #:</strong> ${report.vehicleNumber}</p>
                        <p style="margin: 0.25rem 0;"><span style="display: inline-block; background: #fef3c7; color: #b45309; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.85rem; font-weight: 600;">${report.status}</span></p>
                    </div>
                </div>
                <p style="margin-top: 1rem; color: #6b7280;"><strong>Description:</strong> ${report.description}</p>
                <p style="margin-top: 0.5rem; color: #6b7280; font-size: 0.9rem;"><strong>Evidence:</strong> ${report.photoName}</p>
            </div>
        `;
    });
    
    reportsHTML += '</div>';
    
    const section = document.getElementById('reports-section');
    if (section) {
        section.innerHTML = reportsHTML;
    }
}

// =====================================================
// Logout
// =====================================================
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('userLoggedIn');
                localStorage.removeItem('userName');
                localStorage.removeItem('userEmail');
                localStorage.removeItem('userData');
                window.location.href = 'index.html';
            }
        });
    }
}

// =====================================================
// Utility Functions
// =====================================================
function generateBookingId() {
    return 'BK_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function generateReportId() {
    return 'RP_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString(undefined, options);
}

function getTimeSlotLabel(timeSlot) {
    const slots = {
        'morning': 'Morning (8 AM - 12 PM)',
        'afternoon': 'Afternoon (12 PM - 4 PM)',
        'evening': 'Evening (4 PM - 8 PM)'
    };
    return slots[timeSlot] || timeSlot;
}

function getWasteTypeLabel(wasteType) {
    const types = {
        'general': 'General/Mixed Waste',
        'organic': 'Organic Waste',
        'recyclable': 'Recyclable Materials',
        'hazardous': 'Hazardous Waste',
        'bulky': 'Bulky Items',
        'electronic': 'Electronic Waste'
    };
    return types[wasteType] || wasteType;
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background-color: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Load bookings and reports on dashboard view
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('bookings-section')) {
        setTimeout(displayBookings, 100);
        setTimeout(displayReports, 100);
    }
});
