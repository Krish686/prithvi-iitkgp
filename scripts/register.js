// ===========================
// REGISTRATION LOGIC
// ===========================
let currentStep = 1;

window.resetRegSteps = function() {
    currentStep = 1;
    updateSteps();
};

window.nextStep = function(step) {
    const user = auth.currentUser;
    const isGoogleAuth = user && user.providerData[0].providerId === 'google.com';

    // Validation for Step 1
    if (step === 2 && !isGoogleAuth) {
        const email = document.getElementById('regEmail').value.trim();
        const pass = document.getElementById('regPass').value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(email)) {
            showToast("Please enter a valid email.", "error");
            return;
        }
        if (pass.length < 8) {
            showToast("Password too weak (min 8 chars).", "error");
            return;
        }
    }

    // Validation for Step 2
    if (step === 3) {
        const name = document.getElementById('regName').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        
        if (!name) {
            showToast("Name is required.", "error");
            return;
        }
        if (phone.length < 10) {
            showToast("Valid phone number required.", "error");
            return;
        }
    }

    currentStep = step;
    updateSteps();
};

window.prevStep = function(step) {
    currentStep = step;
    updateSteps();
};

function updateSteps() {
    ['step1', 'step2', 'step3'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.classList.add('hidden');
    });
    const target = document.getElementById(`step${currentStep}`);
    if(target) target.classList.remove('hidden');
}

window.submitRegistration = async function() {
    const txn = document.getElementById('regTxn').value;
    if (!txn || txn.length < 5) { 
        showToast("Please enter a valid Transaction ID.", "error"); 
        return; 
    }

    const submitBtn = document.querySelector('#step3 .btn-submit');
    submitBtn.innerText = "PROCESSING...";
    submitBtn.disabled = true;

    try {
        let user = auth.currentUser;
        const email = document.getElementById('regEmail').value;

        // If not logged in (Email/Pass flow), create user
        if (!user) {
            const pass = document.getElementById('regPass').value;
            const userCredential = await auth.createUserWithEmailAndPassword(email, pass);
            user = userCredential.user;
            await user.sendEmailVerification();
        }

        // Save data to Firestore
        await db.collection("registrations").doc(user.uid).set({
            fullName: document.getElementById('regName').value,
            phone: document.getElementById('regPhone').value,
            institution: document.getElementById('regInst').value || "N/A",
            year: document.getElementById('regYear').value || "1st",
            paymentTxn: txn,
            email: user.email,
            verified: false,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        showToast("Registration Complete!", "success");
        closeAuthModal();

    } catch (error) {
        showToast("Error: " + error.message, "error");
    } finally {
        submitBtn.innerText = "COMPLETE";
        submitBtn.disabled = false;
    }
};