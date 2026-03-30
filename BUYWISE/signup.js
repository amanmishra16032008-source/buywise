function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function getApiOrigin() {
    const saved = localStorage.getItem('buywiseApiOrigin');
    if (saved) return saved;
    if (window.location.protocol === 'file:') return 'http://localhost:5173';
    return window.location.origin;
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

const signupForm = document.getElementById('signupForm');
const fullNameInput = document.getElementById('fullName');
const signupEmailInput = document.getElementById('signupEmail');
const signupPasswordInput = document.getElementById('signupPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const termsCheckbox = document.getElementById('terms');

const nameError = document.getElementById('nameError');
const signupEmailError = document.getElementById('signupEmailError');
const signupPasswordError = document.getElementById('signupPasswordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const termsError = document.getElementById('termsError');

function showError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
}

function clearError(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.remove('show');
}

function validateSignupForm() {
    let isValid = true;

    const fullName = (fullNameInput?.value || '').trim();
    const email = (signupEmailInput?.value || '').trim();
    const password = signupPasswordInput?.value || '';
    const confirmPassword = confirmPasswordInput?.value || '';

    if (!fullName) {
        showError(nameError, 'Full name is required');
        isValid = false;
    } else if (fullName.length < 2) {
        showError(nameError, 'Please enter a valid name');
        isValid = false;
    } else {
        clearError(nameError);
    }

    if (!email) {
        showError(signupEmailError, 'Email is required');
        isValid = false;
    } else if (!validateEmail(email)) {
        showError(signupEmailError, 'Please enter a valid email address');
        isValid = false;
    } else {
        clearError(signupEmailError);
    }

    if (!password) {
        showError(signupPasswordError, 'Password is required');
        isValid = false;
    } else if (password.length < 6) {
        showError(signupPasswordError, 'Password must be at least 6 characters');
        isValid = false;
    } else {
        clearError(signupPasswordError);
    }

    if (!confirmPassword) {
        showError(confirmPasswordError, 'Please confirm your password');
        isValid = false;
    } else if (password !== confirmPassword) {
        showError(confirmPasswordError, 'Passwords do not match');
        isValid = false;
    } else {
        clearError(confirmPasswordError);
    }

    if (!termsCheckbox?.checked) {
        showError(termsError, 'Please accept the Terms & Privacy');
        isValid = false;
    } else {
        clearError(termsError);
    }

    return isValid;
}

function attachClearOnFocus(input, errorEl) {
    if (!input) return;
    input.addEventListener('focus', () => clearError(errorEl));
}

attachClearOnFocus(fullNameInput, nameError);
attachClearOnFocus(signupEmailInput, signupEmailError);
attachClearOnFocus(signupPasswordInput, signupPasswordError);
attachClearOnFocus(confirmPasswordInput, confirmPasswordError);

if (termsCheckbox) {
    termsCheckbox.addEventListener('change', () => {
        if (termsCheckbox.checked) clearError(termsError);
    });
}

const toggleSignupPasswordBtn = document.getElementById('toggleSignupPassword');
const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');

togglePasswordVisibility(toggleSignupPasswordBtn, signupPasswordInput);
togglePasswordVisibility(toggleConfirmPasswordBtn, confirmPasswordInput);

if (signupForm) {
    signupForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const isValid = validateSignupForm();
        if (!isValid) return;

        const btn = signupForm.querySelector('.btn-login');
        const original = btn?.innerHTML;

        if (btn) {
            btn.classList.add('loading');
            btn.innerHTML = '<i class="fas fa-spinner"></i><span>Creating...</span>';
        }

        const payload = {
            fullName: fullNameInput.value.trim(),
            email: signupEmailInput.value.trim(),
            password: signupPasswordInput.value,
        };

        fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        })
            .catch(() => {
                const apiOrigin = getApiOrigin();
                return fetch(`${apiOrigin}/api/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
            })
            .then(async (r) => {
                const data = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(data.error || 'Signup failed');
                return data;
            })
            .then((data) => {
                localStorage.setItem('buywiseToken', data.token);
                localStorage.setItem('buywiseUser', JSON.stringify(data.user));
                window.location.href = 'language.html';
            })
            .catch((err) => {
                const msg = err?.message || 'Signup failed';
                if (/Failed to fetch/i.test(msg)) {
                    alert('Failed to connect to server. Start the backend with: pip3 install -r requirements.txt && python3 app.py (then open http://localhost:5173/)');
                    return;
                }
                alert(msg);
            })
            .finally(() => {
                if (btn) {
                    btn.classList.remove('loading');
                    btn.innerHTML = original || '<span>Create Account</span><i class="fas fa-arrow-right"></i>';
                }
            });
    });
}

// Social signup handlers
document.querySelectorAll('.social-btn').forEach((btn) => {
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        const provider = this.className.split(' ')[1];
        alert(`Sign up with ${provider} will be added soon.`);
    });
});
