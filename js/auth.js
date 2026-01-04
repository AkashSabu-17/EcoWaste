// =====================================================
// Authentication Module
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    setupAuthForms();
});

// Setup authentication forms
function setupAuthForms() {
    const registrationForm = document.getElementById('registrationForm');
    const loginForm = document.getElementById('loginForm');
    
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistration);
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// =====================================================
// Registration Handler
// =====================================================
function handleRegistration(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearErrors();
    
    // Get form data
    const formData = {
        fullName: document.getElementById('fullName').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        address: document.getElementById('address').value.trim(),
        city: document.getElementById('city').value.trim(),
        password: document.getElementById('password').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        terms: document.getElementById('terms').checked
    };
    
    // Validate form
    if (!validateRegistration(formData)) {
        return;
    }
    
    // Store user data in localStorage (in production, send to server)
    const userData = {
        id: generateUserId(),
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: `${formData.address}, ${formData.city}`,
        registeredDate: new Date().toISOString(),
        pickups: [],
        reports: []
    };
    
    // Save to localStorage
    localStorage.setItem(`user_${formData.email}`, JSON.stringify(userData));
    
    // Show success message
    showNotification('Account created successfully! Redirecting to login...', 'success');
    
    // Redirect to login after 2 seconds
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 2000);
}

// =====================================================
// Login Handler
// =====================================================
function handleLogin(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearErrors();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    // Validate login
    if (!email || !password) {
        if (!email) {
            showFieldError('loginEmail', 'Email is required');
        }
        if (!password) {
            showFieldError('loginPassword', 'Password is required');
        }
        return;
    }
    
    if (!validateEmail(email)) {
        showFieldError('loginEmail', 'Invalid email address');
        return;
    }
    
    // Check if user exists (in production, verify with server)
    const userData = localStorage.getItem(`user_${email}`);
    
    if (!userData) {
        showFieldError('loginEmail', 'User not found. Please register first.');
        return;
    }
    
    // For demo purposes, accept any password
    // In production, verify password with hashed version on server
    
    // Set session
    const user = JSON.parse(userData);
    localStorage.setItem('userLoggedIn', 'true');
    localStorage.setItem('userName', user.fullName);
    localStorage.setItem('userEmail', user.email);
    localStorage.setItem('userData', JSON.stringify(user));
    
    // Show success message
    showNotification('Login successful! Redirecting to dashboard...', 'success');
    
    // Redirect to dashboard after 1.5 seconds
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

// =====================================================
// Validation Functions
// =====================================================
function validateRegistration(data) {
    let isValid = true;
    
    // Name validation
    if (!data.fullName) {
        showFieldError('fullName', 'Full name is required');
        isValid = false;
    } else if (data.fullName.length < 3) {
        showFieldError('fullName', 'Full name must be at least 3 characters');
        isValid = false;
    }
    
    // Email validation
    if (!data.email) {
        showFieldError('email', 'Email is required');
        isValid = false;
    } else if (!validateEmail(data.email)) {
        showFieldError('email', 'Invalid email address');
        isValid = false;
    }
    
    // Phone validation
    if (!data.phone) {
        showFieldError('phone', 'Phone number is required');
        isValid = false;
    } else if (!validatePhone(data.phone)) {
        showFieldError('phone', 'Invalid phone number');
        isValid = false;
    }
    
    // Address validation
    if (!data.address) {
        showFieldError('address', 'Address is required');
        isValid = false;
    }
    
    // City validation
    if (!data.city) {
        showFieldError('city', 'City is required');
        isValid = false;
    }
    
    // Password validation
    if (!data.password) {
        showFieldError('password', 'Password is required');
        isValid = false;
    } else if (data.password.length < 6) {
        showFieldError('password', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    // Confirm password validation
    if (!data.confirmPassword) {
        showFieldError('confirmPassword', 'Please confirm your password');
        isValid = false;
    } else if (data.password !== data.confirmPassword) {
        showFieldError('confirmPassword', 'Passwords do not match');
        isValid = false;
    }
    
    // Terms validation
    if (!data.terms) {
        showFieldError('terms', 'You must accept the terms of service');
        isValid = false;
    }
    
    return isValid;
}

// =====================================================
// Error Handling
// =====================================================
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(fieldId + 'Error');
    
    if (field && errorElement) {
        field.classList.add('error');
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.classList.remove('show');
        el.textContent = '';
    });
    
    document.querySelectorAll('input.error, select.error, textarea.error').forEach(el => {
        el.classList.remove('error');
    });
}

// Clear error on field input
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                this.classList.remove('error');
                const errorElement = document.getElementById(this.id + 'Error');
                if (errorElement) {
                    errorElement.classList.remove('show');
                }
            }
        });
    });
});

// =====================================================
// Utility Functions
// =====================================================
function generateUserId() {
    return 'USER_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validate phone number
function validatePhone(phone) {
    const re = /^[\d\s\-\+\(\)]{10,}$/;
    return re.test(phone.replace(/\s/g, ''));
}

// Show notification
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
