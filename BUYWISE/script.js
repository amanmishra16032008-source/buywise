function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function togglePasswordVisibility(toggleBtn, input) {
    if (!toggleBtn || !input) return;

    toggleBtn.addEventListener('click', function () {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';

        this.classList.remove(isPassword ? 'fa-eye' : 'fa-eye-slash');
        this.classList.add(isPassword ? 'fa-eye-slash' : 'fa-eye');
    });
}

function getApiOrigin() {
    const saved = localStorage.getItem('buywiseApiOrigin');
    if (saved) return saved;
    if (window.location.protocol === 'file:') return 'http://localhost:5173';
    return window.location.origin;
}

// Toggle password visibility (Login page)
const togglePasswordBtn = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
togglePasswordVisibility(togglePasswordBtn, passwordInput);

// Form validation (Login page)
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');

if (emailInput) emailInput.addEventListener('blur', function() {
    if (this.value && !validateEmail(this.value)) {
        emailError.textContent = 'Please enter a valid email address';
        emailError.classList.add('show');
        this.parentElement.parentElement.classList.add('error');
    } else {
        emailError.classList.remove('show');
        this.parentElement.parentElement.classList.remove('error');
    }
});

if (emailInput) emailInput.addEventListener('focus', function() {
    emailError.classList.remove('show');
    this.parentElement.parentElement.classList.remove('error');
});

// Password validation
if (passwordInput) passwordInput.addEventListener('blur', function() {
    if (this.value && this.value.length < 6) {
        passwordError.textContent = 'Password must be at least 6 characters';
        passwordError.classList.add('show');
        this.parentElement.parentElement.classList.add('error');
    } else {
        passwordError.classList.remove('show');
        this.parentElement.parentElement.classList.remove('error');
    }
});

if (passwordInput) passwordInput.addEventListener('focus', function() {
    passwordError.classList.remove('show');
    this.parentElement.parentElement.classList.remove('error');
});

// Form submission
if (loginForm) loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    let isValid = true;

    // Validate email
    if (!email) {
        emailError.textContent = 'Email is required';
        emailError.classList.add('show');
        isValid = false;
    } else if (!validateEmail(email)) {
        emailError.textContent = 'Please enter a valid email address';
        emailError.classList.add('show');
        isValid = false;
    } else {
        emailError.classList.remove('show');
    }

    // Validate password
    if (!password) {
        passwordError.textContent = 'Password is required';
        passwordError.classList.add('show');
        isValid = false;
    } else if (password.length < 6) {
        passwordError.textContent = 'Password must be at least 6 characters';
        passwordError.classList.add('show');
        isValid = false;
    } else {
        passwordError.classList.remove('show');
    }

    if (isValid) {
        // Show loading state
        const loginBtn = document.querySelector('.btn-login');
        const originalContent = loginBtn.innerHTML;
        loginBtn.classList.add('loading');
        loginBtn.innerHTML = '<i class="fas fa-spinner"></i><span>Signing In...</span>';

        fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        })
            .catch((err) => {
                // If page is opened from file:// or different origin, retry against local backend
                const apiOrigin = getApiOrigin();
                return fetch(`${apiOrigin}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password }),
                });
            })
            .then(async (r) => {
                const data = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(data.error || 'Login failed');
                return data;
            })
            .then((data) => {
                localStorage.setItem('buywiseToken', data.token);
                localStorage.setItem('buywiseUser', JSON.stringify(data.user));
                window.location.href = 'language.html';
            })
            .catch((err) => {
                const msg = err?.message || 'Login failed';
                if (/Failed to fetch/i.test(msg)) {
                    alert('Failed to connect to server. Start the backend with: pip3 install -r requirements.txt && python3 app.py (then open http://localhost:5173/)');
                    return;
                }
                alert(msg);
            })
            .finally(() => {
                loginBtn.classList.remove('loading');
                loginBtn.innerHTML = originalContent;
            });
    }
});

// Social login handlers
document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        const provider = this.className.split(' ')[1];
        console.log(`Login with ${provider}`);
        // Implement your social login logic here
    });
});

// Add enter key support for form submission
document.addEventListener('keypress', function(e) {
    if (!loginForm) return;
    if (e.key === 'Enter' && loginForm.contains(e.target)) {
        if (e.target !== emailInput && e.target !== passwordInput) {
            loginForm.dispatchEvent(new Event('submit'));
        }
    }
});

// Add smooth animations on page load
window.addEventListener('load', function() {
    document.body.style.opacity = '1';
});

// Remember me checkbox functionality
const rememberMeCheckbox = document.getElementById('remember');
if (rememberMeCheckbox) rememberMeCheckbox.addEventListener('change', function() {
    if (this.checked) {
        localStorage.setItem('rememberedEmail', emailInput ? emailInput.value : '');
    } else {
        localStorage.removeItem('rememberedEmail');
    }
});

// Load remembered email on page load
window.addEventListener('load', function() {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail && emailInput && rememberMeCheckbox) {
        emailInput.value = rememberedEmail;
        rememberMeCheckbox.checked = true;
    }
});

console.log('BUYWISE Login Page Loaded Successfully!');
