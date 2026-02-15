// ==========================================
// SHARED UI COMPONENTS (Auth Modal & Footer)
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    injectAuthModal();
});

function injectAuthModal() {
    // Check if modal already exists to avoid duplicates
    if (document.getElementById('authModal')) return;

    const modalHTML = `
    <div id="authModal" class="modal-overlay" aria-hidden="true">
        <div class="modal-container">
            <div id="forgotPassView" class="auth-view hidden">
                <h2>RECOVER ACCESS</h2>
                <p>Enter your registered email to receive a reset link.</p>
                <form onsubmit="handlePasswordResetSubmit(event)">
                    <div class="input-group">
                        <label>Email Address</label>
                        <input type="email" id="resetEmail" class="input-field" required>
                    </div>
                    <button type="submit" class="btn-primary full-width" style="margin-top: 1.5rem;">SEND RESET LINK</button>
                </form>
                <p class="switch-auth">Remembered it? <a onclick="switchView('login')">Back to Login</a></p>
            </div>

            <button class="close-modal" onclick="closeAuthModal()">✕</button>

            <div id="loginView" class="auth-view">
                <h2>WELCOME BACK</h2>
                <p>Access your expedition profile.</p>
                <form id="loginForm" onsubmit="handleLogin(event)">
                    <div class="input-group">
                        <label>Email</label>
                        <input type="email" id="loginEmail" class="input-field" required>
                    </div>
                    <div class="input-group">
                        <label>Password</label>
                        <input type="password" id="loginPass" class="input-field" required>
                    </div>
                    <div style="text-align: right; margin-bottom: 1rem;">
                        <a onclick="switchView('forgot')" style="color: var(--primary); font-size: 0.85rem; cursor: pointer;">Forgot Password?</a>
                    </div>
                    <button type="submit" class="btn-submit">LOGIN</button>
                </form>
                <div class="auth-divider"><span>OR</span></div>
                <button type="button" class="btn-google" onclick="handleGoogleLogin()">
                    <i class="fab fa-google"></i> Continue with Google
                </button>
                <p class="switch-auth">New explorer? <a onclick="switchView('register')">Create Account</a></p>
            </div>

            <div id="registerView" class="auth-view hidden">
                <div id="step1" class="reg-step">
                    <h2>CREATE ACCOUNT</h2>
                    <p>Start your journey.</p>
                    <button type="button" class="btn-google" onclick="handleGoogleLogin()">
                        <i class="fab fa-google"></i> Sign up with Google
                    </button>
                    <div class="auth-divider"><span>OR USE EMAIL</span></div>
                    <div class="input-group">
                        <label>Email <span class="required">*</span></label>
                        <input type="email" id="regEmail" class="input-field">
                    </div>
                    <div class="input-group">
                        <label>Create Password <span class="required">*</span></label>
                        <input type="password" id="regPass" class="input-field" placeholder="8+ chars, Symbol, Number">
                    </div>
                    <button type="button" class="btn-primary full-width" onclick="nextStep(2)">NEXT: DETAILS &rarr;</button>
                    <p class="switch-auth">Already registered? <a onclick="switchView('login')">Login here</a></p>
                </div>

                <div id="step2" class="reg-step hidden">
                    <h2>YOUR PROFILE</h2>
                    <div class="input-group">
                        <label>Full Name <span class="required">*</span></label>
                        <input type="text" id="regName" class="input-field">
                    </div>
                    <div class="input-group">
                        <label>Phone Number <span class="required">*</span></label>
                        <input type="tel" id="regPhone" class="input-field">
                    </div>
                    <div class="input-group">
                        <label>Institution <span class="required">*</span></label>
                        <input type="text" id="regInst" class="input-field">
                    </div>
                    <div class="input-group">
                        <label>Year <span class="required">*</span></label>
                        <select id="regYear" class="input-field">
                            <option value="1st">1st Year</option>
                            <option value="2nd">2nd Year</option>
                            <option value="3rd">3rd Year</option>
                            <option value="4th">4th Year</option>
                            <option value="PG">PG/PhD</option>
                        </select>
                    </div>
                    <div class="btn-group">
                        <button onclick="prevStep(1)" class="btn-secondary">BACK</button>
                        <button onclick="nextStep(3)" class="btn-primary">NEXT &rarr;</button>
                    </div>
                </div>

                <div id="step3" class="reg-step hidden">
                    <h2>CONFIRM SPOT</h2>
                    <div class="payment-box">
                        <p>Registration Fee: <strong>₹2500</strong></p>
                        <p>UPI ID: <strong>prithvi@upi</strong></p>
                    </div>
                    <div class="input-group">
                        <label>Transaction ID (UTR) *</label>
                        <input type="text" id="regTxn" class="input-field" placeholder="Enter 12-digit UTR">
                    </div>
                    <div class="btn-group">
                        <button onclick="prevStep(2)" class="btn-secondary">BACK</button>
                        <button onclick="submitRegistration()" class="btn-submit">COMPLETE</button>
                    </div>
                </div>
            </div>

            <div id="profileView" class="auth-view hidden">
                <div class="profile-header">
                    <div class="profile-avatar"><i class="fas fa-user-astronaut"></i></div>
                    <h2 id="profileNameDisplay">Explorer</h2>
                    <p id="profileEmailDisplay" style="color: var(--primary);">user@example.com</p>
                </div>
                <div class="profile-tabs">
                    <button class="tab-btn active" onclick="switchProfileTab('details')">Details</button>
                    <button class="tab-btn" onclick="switchProfileTab('security')">Security</button>
                </div>
                <div id="tabDetails" class="profile-content">
                    <div class="digital-id-card">
                        <div class="id-details">
                            <span class="id-badge">Explorer Pass</span>
                            <h3 id="cardName">LOADING...</h3>
                            <p id="cardId">ID: ....</p>
                        </div>
                        <i class="fas fa-qrcode" style="font-size: 3rem; color: var(--text-main); opacity: 0.8;"></i>
                    </div>
                    <div style="text-align: right; margin-bottom: 1rem;">
                        <button id="editProfileBtn" onclick="toggleEditMode(true)" style="background: none; border: none; color: var(--primary); cursor: pointer;">
                            <i class="fas fa-pen"></i> Edit Details
                        </button>
                    </div>
                    <form onsubmit="updateUserProfile(event)">
                        <div class="form-row" style="margin-bottom: 1rem; gap: 1rem;">
                            <div class="input-group"><label>Full Name</label><input type="text" id="profName" class="input-field" disabled></div>
                            <div class="input-group"><label>Phone</label><input type="tel" id="profPhone" class="input-field" disabled></div>
                        </div>
                        <div class="form-row" style="margin-bottom: 1rem; gap: 1rem;">
                            <div class="input-group"><label>Institution</label><input type="text" id="profInst" class="input-field" disabled></div>
                            <div class="input-group">
                                <label>Year</label>
                                <select id="profYear" class="input-field" disabled>
                                    <option value="1st">1st Year</option>
                                    <option value="2nd">2nd Year</option>
                                    <option value="3rd">3rd Year</option>
                                    <option value="4th">4th Year</option>
                                    <option value="PG">PG/PhD</option>
                                </select>
                            </div>
                        </div>
                        <div id="editActions" class="btn-group hidden">
                            <button type="button" class="btn-secondary" onclick="toggleEditMode(false)">CANCEL</button>
                            <button type="submit" class="btn-primary">VERIFY & SAVE</button>
                        </div>
                    </form>
                </div>
                <div id="tabSecurity" class="profile-content hidden">
                    <form onsubmit="changeUserPassword(event)">
                        <div class="input-group"><label>New Password</label><input type="password" id="newPass" class="input-field"></div>
                        <div class="input-group" style="margin-top: 1rem;"><label>Confirm Password</label><input type="password" id="confirmPass" class="input-field"></div>
                        <button type="submit" class="btn-primary full-width" style="margin-top: 1.5rem;">UPDATE PASSWORD</button>
                    </form>
                </div>
                <button onclick="handleLogout()" class="btn-logout"><i class="fas fa-sign-out-alt"></i> LOGOUT</button>
            </div>
        </div>
    </div>
    
    <div id="reauthModal" class="modal-overlay hidden" style="z-index: 4000;">
        <div class="modal-container" style="max-width: 400px; border-color: var(--accent);">
            <h3 style="margin-bottom: 1rem; color: var(--accent);">SECURITY CHECK</h3>
            <p style="margin-bottom: 1.5rem;">Please enter your current password.</p>
            <input type="password" id="reauthPass" class="input-field" placeholder="Current Password">
            <div class="btn-group" style="margin-top: 1.5rem;">
                <button onclick="cancelReauth()" class="btn-secondary">CANCEL</button>
                <button onclick="confirmReauth()" class="btn-primary" style="background: var(--accent); border-color: var(--accent);">CONFIRM</button>
            </div>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}