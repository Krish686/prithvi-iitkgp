// ===========================
// PROFILE & SECURITY LOGIC
// ===========================

let currentUser = null; // Local reference

// Listen for auth state to keep currentUser updated
auth.onAuthStateChanged((user) => {
    currentUser = user;
});

// 1. Tab Switching
window.switchProfileTab = function(tab) {
    const detailsTab = document.getElementById('tabDetails');
    const securityTab = document.getElementById('tabSecurity');
    const tabs = document.querySelectorAll('.tab-btn');

    if (tab === 'details') {
        if(detailsTab) detailsTab.classList.remove('hidden');
        if(securityTab) securityTab.classList.add('hidden');
        if(tabs[0]) tabs[0].classList.add('active');
        if(tabs[1]) tabs[1].classList.remove('active');
    } else {
        if(detailsTab) detailsTab.classList.add('hidden');
        if(securityTab) securityTab.classList.remove('hidden');
        if(tabs[0]) tabs[0].classList.remove('active');
        if(tabs[1]) tabs[1].classList.add('active');
    }
};

// 2. Edit Mode Toggle
window.toggleEditMode = function(enable) {
    const inputs = document.querySelectorAll('#tabDetails .input-field');
    const actions = document.getElementById('editActions');
    const editBtn = document.getElementById('editProfileBtn');

    inputs.forEach(input => input.disabled = !enable);

    if (enable) {
        if(actions) actions.classList.remove('hidden');
        if(editBtn) editBtn.classList.add('hidden');
    } else {
        if(actions) actions.classList.add('hidden');
        if(editBtn) editBtn.classList.remove('hidden');
        // If cancelling, reload original data
        if(!enable) loadUserProfile();
    }
};

// 3. Load User Data from Firestore
window.loadUserProfile = async function() {
    if (!auth.currentUser) return;
    
    try {
        const doc = await db.collection("registrations").doc(auth.currentUser.uid).get();
        if (doc.exists) {
            const data = doc.data();
            // Update Text Displays
            setText('profileNameDisplay', data.fullName || "Explorer");
            setText('profileEmailDisplay', auth.currentUser.email);
            setText('cardName', data.fullName || "EXPLORER");
            setText('cardId', `ID: PRITHVI-${auth.currentUser.uid.substring(0, 6).toUpperCase()}`);

            // Update Form Inputs
            setVal('profName', data.fullName);
            setVal('profPhone', data.phone);
            setVal('profInst', data.institution);
            setVal('profYear', data.year);
        }
    } catch (error) {
        showToast("Failed to load profile.", "error");
        console.error(error);
    }
};

// 4. Update Profile
window.updateUserProfile = async function(e) {
    e.preventDefault();
    if (!auth.currentUser) return;

    // Security Check before major edits
    try { await promptReauth(); } catch { return; }

    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText;
    btn.innerText = "SAVING...";
    btn.disabled = true;

    try {
        await db.collection("registrations").doc(auth.currentUser.uid).update({
            fullName: document.getElementById('profName').value,
            phone: document.getElementById('profPhone').value,
            institution: document.getElementById('profInst').value,
            year: document.getElementById('profYear').value
        });
        showToast("Profile Updated!", "success");
        toggleEditMode(false);
        // Refresh display name immediately
        setText('profileNameDisplay', document.getElementById('profName').value);
    } catch (error) {
        showToast("Update failed: " + error.message, "error");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
};

// 5. Change Password
window.changeUserPassword = async function(e) {
    e.preventDefault();
    const newPass = document.getElementById('newPass').value;
    const confirmPass = document.getElementById('confirmPass').value;

    if (newPass.length < 8) {
        showToast("Password too weak (min 8 chars).", "error");
        return;
    }
    if (newPass !== confirmPass) {
        showToast("Passwords do not match.", "error");
        return;
    }

    try { await promptReauth(); } catch { return; }

    try {
        await auth.currentUser.updatePassword(newPass);
        showToast("Password Changed! Please login again.", "success");
        // Force logout for security
        if(window.handleLogout) window.handleLogout();
    } catch (error) {
        showToast("Error: " + error.message, "error");
    }
};

// --- SECURITY: RE-AUTHENTICATION ---
let reauthResolve = null;
let reauthReject = null;

window.promptReauth = function() {
    return new Promise((resolve, reject) => {
        const modal = document.getElementById('reauthModal');
        const passInput = document.getElementById('reauthPass');
        if(passInput) passInput.value = '';
        
        if(modal) {
            modal.classList.remove('hidden');
            modal.classList.add('active');
        }
        reauthResolve = resolve;
        reauthReject = reject;
    });
};

window.cancelReauth = function() {
    const modal = document.getElementById('reauthModal');
    if(modal) {
        modal.classList.remove('active');
        modal.classList.add('hidden');
    }
    if (reauthReject) reauthReject(new Error("Cancelled"));
};

window.confirmReauth = async function() {
    const pass = document.getElementById('reauthPass').value;
    if (!pass) { showToast("Enter password.", "error"); return; }

    const modal = document.getElementById('reauthModal');
    
    try {
        const user = auth.currentUser;
        const providerId = user.providerData[0].providerId;

        if (providerId === 'password') {
            const cred = firebase.auth.EmailAuthProvider.credential(user.email, pass);
            await user.reauthenticateWithCredential(cred);
        } else if (providerId === 'google.com') {
            const provider = new firebase.auth.GoogleAuthProvider();
            await user.reauthenticateWithPopup(provider);
        }
        
        if(modal) {
            modal.classList.remove('active');
            modal.classList.add('hidden');
        }
        if (reauthResolve) reauthResolve(true);

    } catch (error) {
        showToast("Verification Failed.", "error");
    }
};

// Helpers
function setText(id, val) { const el = document.getElementById(id); if(el) el.innerText = val; }
function setVal(id, val) { const el = document.getElementById(id); if(el) el.value = val || ""; }