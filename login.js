// Role configuration
const roleConfig = {
    'admin': {
        title: 'Admin Login',
        icon: `<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/><path d="M19.43 18.02c.36-.59.57-1.28.57-2.02 0-2.21-1.79-4-4-4-.41 0-.8.08-1.16.2.63.89 1.11 2.02 1.11 3.8 0 .7-.07 1.37-.18 2.02h3.66z"/><path d="M16.5 13c.83 0 1.5-.67 1.5-1.5 0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5c0 .83.67 1.5 1.5 1.5zm1.5 2.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5.22-.5.5-.5.5.22.5.5z"/><path d="M19 14.5c0-.28-.22-.5-.5-.5s-.5.22-.5.5.22.5.5.5.5-.22.5-.5zm-1.5-2c.28 0 .5-.22.5-.5s-.22-.5-.5-.5-.5.22-.5.5.22.5.5.5z"/>`,
        dashboard: './Roles/admin-dashboard/index.html'
    },
    'manager': {
        title: 'Manager Login',
        icon: `<circle cx="8" cy="6" r="4"/><path d="M4 14c0-2.21 3.58-4 8-4v8H4v-4z"/><rect x="15" y="7" width="7" height="3" rx="1"/><rect x="15" y="11.5" width="7" height="3" rx="1"/><rect x="15" y="16" width="7" height="3" rx="1"/><line x1="14" y1="8.5" x2="15" y2="8.5" stroke="currentColor" stroke-width="1.5"/><line x1="14" y1="13" x2="15" y2="13" stroke="currentColor" stroke-width="1.5"/><line x1="14" y1="17.5" x2="15" y2="17.5" stroke="currentColor" stroke-width="1.5"/>`,
        dashboard: './Roles/manager-dashboard/customer-info.html'
    },
    'field-officer': {
        title: 'Field Officer Login',
        icon: `<circle cx="7" cy="5" r="3"/><path d="M3 13c0-1.66 2.69-3 6-3s6 1.34 6 3v1H3v-1z"/><rect x="16" y="6" width="6" height="8" rx="1" stroke="currentColor" stroke-width="0.5" fill="none"/><path d="M17 8h4M17 10h4M17 12h2" stroke="currentColor" stroke-width="0.8" fill="none"/><rect x="18" y="15" width="2" height="4" rx="0.5"/><path d="M13 11l2-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
        dashboard: './Roles/Field-officer dashboard/index.html'
    },
    'cashier': {
        title: 'Cashier Login',
        icon: `<circle cx="9" cy="6" r="4"/><path d="M3 18c0-2.66 5.33-4 8-4s8 1.34 8 4v2H3v-2z"/><rect x="13" y="8" width="9" height="6" rx="1.5"/><rect x="14" y="16" width="2" height="1.5" rx="0.5"/><rect x="17" y="16" width="4" height="1.5" rx="0.5"/><rect x="15" y="10" width="5" height="1.5" rx="0.5" fill="white"/><circle cx="19" cy="12" r="1" fill="white"/>`,
        dashboard: './Roles/Cashier Dashboard/index.html'
    }
};

let isSignUpMode = false;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    const selectedRole = sessionStorage.getItem('selectedRole');
    
    if (!selectedRole || !roleConfig[selectedRole]) {
        // If no role selected, redirect back to role selection
        window.location.href = 'index.html';
        return;
    }
    
    // Set role-specific UI
    const config = roleConfig[selectedRole];
    document.getElementById('roleTitle').textContent = config.title;
    document.getElementById('roleIcon').innerHTML = config.icon;
    
    // Update form title based on role
    updateFormTitle();
});

// Update form title
function updateFormTitle() {
    const selectedRole = sessionStorage.getItem('selectedRole');
    const roleName = selectedRole.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    const formTitle = document.getElementById('formTitle');
    
    if (isSignUpMode) {
        formTitle.textContent = `Create your ${roleName} account`;
    } else {
        formTitle.textContent = 'Enter your credentials to access your dashboard';
    }
}

// Go back to role selection
function goBack() {
    sessionStorage.removeItem('selectedRole');
    window.location.href = 'index.html';
}

// Toggle password visibility
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>`;
    } else {
        passwordInput.type = 'password';
        eyeIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>`;
    }
}

// Toggle confirm password visibility
function toggleConfirmPassword() {
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const eyeIcon2 = document.getElementById('eyeIcon2');
    
    if (confirmPasswordInput.type === 'password') {
        confirmPasswordInput.type = 'text';
        eyeIcon2.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>`;
    } else {
        confirmPasswordInput.type = 'password';
        eyeIcon2.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>`;
    }
}

// Show alert message
function showAlert(message, type) {
    const alertDiv = document.getElementById('alertMessage');
    alertDiv.textContent = message;
    alertDiv.className = `alert ${type}`;
    alertDiv.style.display = 'block';
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 5000);
}

// Toggle between login and signup forms
function toggleForm(event) {
    event.preventDefault();
    isSignUpMode = !isSignUpMode;
    
    const fullNameGroup = document.getElementById('fullNameGroup');
    const emailGroup = document.getElementById('emailGroup');
    const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
    const rememberForgot = document.getElementById('rememberForgot');
    const btnText = document.getElementById('btnText');
    const switchText = document.getElementById('switchText');
    const switchLink = document.getElementById('switchLink');
    const roleTitle = document.getElementById('roleTitle');
    const selectedRole = sessionStorage.getItem('selectedRole');
    const config = roleConfig[selectedRole];
    
    if (isSignUpMode) {
        // Switch to sign up mode
        fullNameGroup.style.display = 'block';
        emailGroup.style.display = 'block';
        confirmPasswordGroup.style.display = 'block';
        rememberForgot.style.display = 'none';
        btnText.textContent = 'Sign Up';
        switchText.textContent = 'Already have an account?';
        switchLink.textContent = 'Login';
        roleTitle.textContent = config.title.replace('Login', 'Sign Up');
        
        // Make fields required
        document.getElementById('fullName').required = true;
        document.getElementById('email').required = true;
        document.getElementById('confirmPassword').required = true;
    } else {
        // Switch to login mode
        fullNameGroup.style.display = 'none';
        emailGroup.style.display = 'none';
        confirmPasswordGroup.style.display = 'none';
        rememberForgot.style.display = 'flex';
        btnText.textContent = 'Login';
        switchText.textContent = "Don't have an account?";
        switchLink.textContent = 'Sign Up';
        roleTitle.textContent = config.title;
        
        // Make fields not required
        document.getElementById('fullName').required = false;
        document.getElementById('email').required = false;
        document.getElementById('confirmPassword').required = false;
    }
    
    updateFormTitle();
    
    // Clear form
    document.getElementById('loginForm').reset();
    document.getElementById('alertMessage').style.display = 'none';
}

// Handle login form submission
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const selectedRole = sessionStorage.getItem('selectedRole');
    
    // Show loading state
    const loginBtn = document.getElementById('loginBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');
    
    loginBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline-block';
    
    if (isSignUpMode) {
        // Handle sign up
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validate passwords match
        if (password !== confirmPassword) {
            showAlert('Passwords do not match!', 'error');
            loginBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
            return;
        }
        
        // Validate password strength
        if (password.length < 6) {
            showAlert('Password must be at least 6 characters long', 'error');
            loginBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
            return;
        }
        
        // Create FormData for signup
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        formData.append('fullName', fullName);
        formData.append('email', email);
        formData.append('role', selectedRole);
        
        // Send signup request to PHP backend
        fetch('backend/signup.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            console.log('Signup response:', data);
            if (data.success) {
                // Store user data in session
                sessionStorage.setItem('userId', data.userId);
                sessionStorage.setItem('username', data.username);
                sessionStorage.setItem('userRole', data.role);
                
                showAlert('Account created successfully! Redirecting...', 'success');
                
                // Redirect to role-specific dashboard
                setTimeout(() => {
                    window.location.href = roleConfig[selectedRole].dashboard;
                }, 1500);
            } else {
                showAlert(data.message || 'Sign up failed. Please try again.', 'error');
                loginBtn.disabled = false;
                btnText.style.display = 'inline';
                btnLoader.style.display = 'none';
            }
        })
        .catch(error => {
            console.error('Signup error:', error);
            showAlert('An error occurred. Please try again.', 'error');
            console.log('Full error details:', error);
            loginBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
        });
    } else {
        // Handle login
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // Create FormData for PHP
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        formData.append('role', selectedRole);
        formData.append('rememberMe', rememberMe);
        
        // Send login request to PHP backend
        fetch('backend/login.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Store user data in session
                sessionStorage.setItem('userId', data.userId);
                sessionStorage.setItem('username', data.username);
                sessionStorage.setItem('userRole', data.role);
                
                showAlert('Login successful! Redirecting...', 'success');
                
                // Redirect to role-specific dashboard
                setTimeout(() => {
                    window.location.href = roleConfig[selectedRole].dashboard;
                }, 1000);
            } else {
                showAlert(data.message || 'Invalid username or password', 'error');
                loginBtn.disabled = false;
                btnText.style.display = 'inline';
                btnLoader.style.display = 'none';
            }
        })
        .catch(error => {
            console.error('Login error:', error);
            showAlert('An error occurred. Please try again.', 'error');
            loginBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
        });
    }
}
