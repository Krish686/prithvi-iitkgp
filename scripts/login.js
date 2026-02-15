// ===========================
// LOGIN & AUTH STATE
// ===========================

// 1. Listen for Auth Changes (Updates UI buttons)
auth.onAuthStateChanged((user) => {
    const navBtn = document.getElementById('navAuthBtn');
    const mobileBtn = document.getElementById('mobileAuthBtn');
    const profileIcon = '<i class="fas fa-user-circle"></i> PROFILE';

    if (user && user.emailVerified) {
        if (navBtn) navBtn.innerHTML = profileIcon;
        if (mobileBtn) mobileBtn.innerHTML = profileIcon;
    } else {
        if (navBtn) navBtn.innerHTML = 'LOGIN';
        if (mobileBtn) mobileBtn.innerHTML = 'Login';
    }
});

// 2. Open Modal Logic
window.handleAuthClick = function() {
    const user = auth.currentUser;
    if (user && user.emailVerified) {
        openAuthModal('profile');
    } else {
        openAuthModal('login');
    }
};

window.openAuthModal = function(view) {
    document.getElementById('authModal').classList.add('active');
    switchView(view);
};

window.closeAuthModal = function() {
    document.getElementById('authModal').classList.remove('active');
};

window.switchView = function(viewName) {
    // Hide all views
    document.querySelectorAll('.auth-view').forEach(el => el.classList.add('hidden'));
    
    // Show requested view
    if (viewName === 'login') {
        document.getElementById('loginView').classList.remove('hidden');
    } else if (viewName === 'register') {
        document.getElementById('registerView').classList.remove('hidden');
        if(window.resetRegSteps) window.resetRegSteps(); // Function from register.js
    } else if (viewName === 'profile') {
        document.getElementById('profileView').classList.remove('hidden');
        if(window.loadUserProfile) window.loadUserProfile(); // Function from profile.js
    } else if (viewName === 'forgot') {
        document.getElementById('forgotPassView').classList.remove('hidden');
    }
};

// 3. Login Functions
window.handleLogin = async function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;

    try {
        await auth.signInWithEmailAndPassword(email, pass);
        showToast("Login Successful!", "success");
        closeAuthModal();
    } catch (error) {
        showToast("Login Failed: " + error.message, "error");
    }
};

window.handleGoogleLogin = async function() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        const doc = await db.collection("registrations").doc(user.uid).get();

        if (!doc.exists) {
            showToast("Google Sign-In Successful! Please complete your profile.", "success");
            switchView('register');
            // Slight delay to ensure view is visible
            setTimeout(() => {
                const emailField = document.getElementById('regEmail');
                if (emailField) {
                    emailField.value = user.email;
                    emailField.disabled = true;
                }
                if(window.nextStep) window.nextStep(2);
            }, 100);
        } else {
            showToast("Welcome back!", "success");
            closeAuthModal();
        }
    } catch (error) {
        console.error(error);
        showToast("Google Sign-In Failed.", "error");
    }
};

window.handleLogout = function() {
    auth.signOut().then(() => {
        showToast("Logged out.", "success");
        closeAuthModal();
        window.location.reload();
    });
};