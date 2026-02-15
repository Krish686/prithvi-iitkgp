// ===========================
// FIREBASE CONFIGURATION (SHARED)
// ===========================
const firebaseConfig = {
    apiKey: "AIzaSyAaQONyUOTMdPvG_1ovVuYiJH17ta82V90",
    authDomain: "prithvi-26.firebaseapp.com",
    projectId: "prithvi-26",
    storageBucket: "prithvi-26.firebasestorage.app",
    messagingSenderId: "823596921518",
    appId: "1:823596921518:web:88af0a6faf31f4d72eb33f"
};

// Initialize Firebase only once
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    console.log("Firebase Initialized");
}

const auth = firebase.auth();
const db = firebase.firestore();

// Global Toast Helper (Used by all scripts)
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);
    
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Make showToast globally available
window.showToast = showToast;