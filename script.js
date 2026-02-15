// ===========================
// 1. THREE.JS 3D EARTH (REALISTIC MODEL)
// ===========================
let scene, camera, renderer;
let earthGroup, earthModel, stars;
let mouseX = 0;
let mouseY = 0;
let targetRotationX = 0;
let targetRotationY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

function initThreeJS() {
    try {
        const container = document.getElementById('geo-canvas');
        if (!container) return;

        // 1. Scene & Camera
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 12;

        // 2. Renderer
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // 3. Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
        dirLight.position.set(5, 3, 5);
        scene.add(dirLight);

        // 4. Starfield
        createStars();

        // 5. Load Texture & Model
        earthGroup = new THREE.Group();
        earthGroup.rotation.z = 23.5 * Math.PI / 180; // Tilt axis
        scene.add(earthGroup);

        const textureLoader = new THREE.TextureLoader();
        // ENSURE THIS PATH IS CORRECT IN YOUR FOLDER STRUCTURE
        const earthTexture = textureLoader.load("./assets/models/earth/textures/Material.002_diffuse.jpeg");
        earthTexture.encoding = THREE.sRGBEncoding; // Use sRGB for correct color

        const loader = new THREE.GLTFLoader();
        // ENSURE THIS PATH IS CORRECT IN YOUR FOLDER STRUCTURE
        loader.load(
            "./assets/models/earth/scene.gltf",
            (gltf) => {
                earthModel = gltf.scene;

                earthModel.traverse((child) => {
                    if (child.isMesh) {
                        child.material = new THREE.MeshStandardMaterial({
                            map: earthTexture,
                            roughness: 0.6,
                            metalness: 0.1
                        });
                    }
                });

                // Auto-Scale
                const box = new THREE.Box3().setFromObject(earthModel);
                const size = new THREE.Vector3();
                box.getSize(size);
                const scale = 4.5 / Math.max(size.x, size.y, size.z);
                earthModel.scale.set(scale, scale, scale);

                // Auto-Center
                const center = box.getCenter(new THREE.Vector3());
                earthModel.position.sub(center);

                earthGroup.add(earthModel);
            },
            undefined,
            (error) => console.error("An error happened loading the Earth model:", error)
        );

        animate();

    } catch (error) {
        console.error('Three.js initialization failed:', error);
    }
}

function createStars() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    const starGeometry = new THREE.BufferGeometry();
    const starCount = 3000;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 200;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const starMaterial = new THREE.PointsMaterial({
        color: isDark ? 0xffffff : 0x94a3b8,
        size: 0.3,
        transparent: true,
        opacity: isDark ? 0.8 : 0.4,
    });

    stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}

// Mouse Interaction
document.addEventListener("mousemove", (event) => {
    mouseX = (event.clientX - windowHalfX) / 200;
    mouseY = (event.clientY - windowHalfY) / 200;
});

// Resize Handler
window.addEventListener('resize', () => {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// Animate Loop
function animate() {
    requestAnimationFrame(animate);

    if (earthModel && earthGroup) {
        // 1. Constant Spin
        earthModel.rotation.y += 0.002;

        // 2. Mouse Interaction (Tilt)
        targetRotationY = mouseX * 0.5;
        targetRotationX = mouseY * 0.5;

        // Smooth easing
        earthGroup.rotation.y += 0.05 * (targetRotationY - earthGroup.rotation.y);
        earthGroup.rotation.x += 0.05 * (targetRotationX - earthGroup.rotation.x);
    }

    if (stars) {
        stars.rotation.y += 0.0002; // Subtle star movement
    }

    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

// Start Three.js
initThreeJS();


// ===========================
// 2. THEME SWITCHER
// ===========================
const themeBtn = document.getElementById('themeToggle');
const html = document.documentElement;

// Load saved theme preference
const savedTheme = localStorage.getItem('theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

function updateThemeIcon(theme) {
    if (themeBtn) {
        if (theme === 'light') {
            themeBtn.innerHTML = '<i class="fas fa-sun" aria-hidden="true"></i>';
        } else {
            themeBtn.innerHTML = '<i class="fas fa-moon" aria-hidden="true"></i>';
        }
    }
}

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);

        // UPDATE STAR COLORS ON THEME CHANGE
        if (stars) {
            if (next === 'light') {
                stars.material.color.setHex(0x94a3b8);
                stars.material.opacity = 0.4;
            } else {
                stars.material.color.setHex(0xffffff);
                stars.material.opacity = 0.8;
            }
        }
    });
}

// ===========================
// 3. MOBILE MENU
// ===========================
const hamburger = document.getElementById('hamburger');
const closeMenu = document.getElementById('closeMenu');
const mobileMenu = document.getElementById('mobileMenu');

function toggleMenu(show) {
    if (mobileMenu && hamburger) {
        const isOpen = show !== undefined ? show : !mobileMenu.classList.contains('active');

        mobileMenu.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
        mobileMenu.setAttribute('aria-hidden', !isOpen)

    }
}

if (hamburger) hamburger.addEventListener('click', () => toggleMenu());
if (closeMenu) closeMenu.addEventListener('click', () => toggleMenu(false));

document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu?.classList.contains('active')) {
        toggleMenu(false);
    }
});

const mobileLinks = document.querySelectorAll('.mobile-menu a, .mobile-menu button');
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        toggleMenu(false);
    });
});

// ===========================
// 4. COUNTDOWN TIMER
// ===========================
function updateCountdown() {
    const d = document.getElementById('d');
    if (!d) return;

    const target = new Date("2026-04-03T09:00:00+05:30").getTime();

    const countdownTimer = setInterval(() => {
        const now = new Date().getTime();
        const diff = target - now;

        if (diff < 0) {
            clearInterval(countdownTimer);
            document.getElementById('d').innerText = '00';
            document.getElementById('h').innerText = '00';
            document.getElementById('m').innerText = '00';
            document.getElementById('s').innerText = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('d').innerText = String(days).padStart(2, '0');
        document.getElementById('h').innerText = String(hours).padStart(2, '0');
        document.getElementById('m').innerText = String(minutes).padStart(2, '0');
        document.getElementById('s').innerText = String(seconds).padStart(2, '0');
    }, 1000);
}

updateCountdown();

// ===========================
// 5. GSAP SCROLL REVEAL
// ===========================
if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach(elem => {
        gsap.from(elem, {
            y: 50,
            opacity: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: elem,
                start: "top 85%",
                once: true
            }
        });
    });
}

// ===========================
// 6. VANILLA TILT
// ===========================
if (typeof VanillaTilt !== 'undefined') {
    const tiltElements = document.querySelectorAll('[data-tilt]');
    tiltElements.forEach(element => {
        VanillaTilt.init(element, {
            max: 10,
            speed: 400,
            glare: true,
            "max-glare": 0.5,
        });
    });
}

// ===========================
// 7. POPUP AUTH SYSTEM
// ===========================

const firebaseConfig = {
    apiKey: "AIzaSyAaQONyUOTMdPvG_1ovVuYiJH17ta82V90",
    authDomain: "prithvi-26.firebaseapp.com",
    projectId: "prithvi-26",
    storageBucket: "prithvi-26.firebasestorage.app",
    messagingSenderId: "823596921518",
    appId: "1:823596921518:web:88af0a6faf31f4d72eb33f"
};

if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    } else {
        firebase.app();
    }

    const auth = firebase.auth();
    auth.useDeviceLanguage();
    const db = firebase.firestore();

    let currentUser = null;

    auth.onAuthStateChanged(async (user) => {
        const navBtn = document.getElementById('navAuthBtn');
        const mobileBtn = document.getElementById('mobileAuthBtn');

        if (user && user.emailVerified) {
            currentUser = user;
            const profileIcon = '<i class="fas fa-user-circle"></i> PROFILE';
            if (navBtn) navBtn.innerHTML = profileIcon;
            if (mobileBtn) mobileBtn.innerHTML = profileIcon;
        } else {
            currentUser = null;
            if (user && !user.emailVerified) {
                auth.signOut();
            }
            if (navBtn) navBtn.innerHTML = 'LOGIN';
            if (mobileBtn) mobileBtn.innerHTML = 'Login';
        }
    });

    function handleAuthClick() {
        if (currentUser) {
            openAuthModal('profile');
        } else {
            openAuthModal('login');
        }
    }

    function openAuthModal(view = 'login') {
        document.getElementById('authModal').classList.add('active');
        switchView(view);
    }

    function closeAuthModal() {
        document.getElementById('authModal').classList.remove('active');
    }

    function switchView(view) {
        ['loginView', 'registerView', 'profileView', 'forgotPassView'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });

        document.getElementById('loginForm').reset();

        if (view === 'login') {
            document.getElementById('loginView').classList.remove('hidden');
        } else if (view === 'register') {
            document.getElementById('registerView').classList.remove('hidden');
            currentStep = 1;
            updateSteps();
        } else if (view === 'profile') {
            document.getElementById('profileView').classList.remove('hidden');
            loadUserProfile();
        } else if (view === 'forgot') {
            document.getElementById('forgotPassView').classList.remove('hidden');
        }
    }
}
else {
    console.warn("Firebase SDK not loaded. Authentication features disabled.");
    // Disable buttons that require auth to prevent errors
    const authBtns = document.querySelectorAll('.auth-btn');
    authBtns.forEach(btn => {
        btn.style.display = 'none';
    });
}

// --- REGISTRATION LOGIC ---
let currentStep = 1;

function nextStep(step) {
    const user = auth.currentUser;
    const isGoogleAuth = user && user.providerData[0].providerId === 'google.com';

    if (step === 2 && !isGoogleAuth) {
        const email = document.getElementById('regEmail').value.trim();
        const pass = document.getElementById('regPass').value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast("Please enter a valid email address.", "error");
            return;
        }
        const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passRegex.test(pass)) {
            showToast("Password must have min 8 chars, 1 Uppercase, 1 Number, 1 Symbol.", "error");
            return;
        }
    }

    if (step === 3) {
        const name = document.getElementById('regName').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const inst = document.getElementById('regInst').value.trim();

        if (!name || !inst) {
            showToast("Please fill in your Name and Institution.", "error");
            return;
        }
        if (phone.length < 10) {
            showToast("Please enter a valid Phone Number.", "error");
            return;
        }
    }

    currentStep = step;
    updateSteps();
}

function prevStep(step) {
    currentStep = step;
    updateSteps();
}

function updateSteps() {
    document.getElementById('step1').classList.add('hidden');
    document.getElementById('step2').classList.add('hidden');
    document.getElementById('step3').classList.add('hidden');
    document.getElementById(`step${currentStep}`).classList.remove('hidden');
}

async function submitRegistration() {
    const txn = document.getElementById('regTxn').value;
    if (!txn || txn.length < 5) { showToast("Please enter a valid Transaction ID.", "error"); return; }

    const submitBtn = document.querySelector('#step3 .btn-submit');
    submitBtn.innerText = "PROCESSING...";
    submitBtn.disabled = true;

    try {
        let user = auth.currentUser;
        const email = document.getElementById('regEmail').value;

        if (!user) {
            const pass = document.getElementById('regPass').value;
            const userCredential = await auth.createUserWithEmailAndPassword(email, pass);
            user = userCredential.user;
            await user.sendEmailVerification();
        }

        await db.collection("registrations").doc(user.uid).set({
            fullName: document.getElementById('regName').value,
            phone: document.getElementById('regPhone').value,
            institution: document.getElementById('regInst').value,
            year: document.getElementById('regYear').value,
            paymentTxn: txn,
            email: user.email,
            verified: false,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        showToast("Registration Complete! Welcome to Prithvi.", "success");
        closeAuthModal();

    } catch (error) {
        showToast("Registration Error: " + error.message, "error");
    } finally {
        submitBtn.innerText = "COMPLETE";
        submitBtn.disabled = false;
    }
}

async function handleGoogleLogin() {
    if (!auth) return;
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        const doc = await db.collection("registrations").doc(user.uid).get();

        if (!doc.exists) {
            showToast("Google Sign-In Successful! Please complete your details.", "success");
            switchView('register');
            setTimeout(() => {
                const emailField = document.getElementById('regEmail');
                if (emailField) {
                    emailField.value = user.email;
                    emailField.disabled = true;
                }
                nextStep(2);
            }, 100);
        } else {
            showToast("Welcome back, " + (doc.data().fullName || "Explorer"), "success");
            closeAuthModal();
        }
    } catch (error) {
        console.error(error);
        showToast("Google Sign-In Failed.", "error");
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPass').value;

    try {
        await auth.signInWithEmailAndPassword(email, pass);
        // Auth state listener will handle UI updates
        showToast("Login Successful!", "success");
        closeAuthModal();
    } catch (error) {
        showToast("Login Failed: " + error.message, "error");
    }
}

async function handlePasswordResetSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('resetEmail').value.trim();
    const btn = e.target.querySelector('button');
    const originalText = btn.innerText;

    btn.innerText = "CHECKING...";
    btn.disabled = true;

    try {
        const signInMethods = await auth.fetchSignInMethodsForEmail(email);
        if (signInMethods.length === 0) {
            showToast("This email is not registered.", "error");
            return;
        }
        await auth.sendPasswordResetEmail(email);
        showToast("Reset link sent!", "success");
        switchView('login');
    } catch (error) {
        showToast("Error: " + error.message, "error");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

// Global Exports
window.handleLogin = handleLogin;
window.handleGoogleLogin = handleGoogleLogin;
window.handlePasswordResetSubmit = handlePasswordResetSubmit;

// --- PROFILE CONTROLS ---
function switchProfileTab(tab) {
    const detailsTab = document.getElementById('tabDetails');
    const securityTab = document.getElementById('tabSecurity');
    const tabs = document.querySelectorAll('.tab-btn');

    if (tab === 'details') {
        detailsTab.classList.remove('hidden');
        securityTab.classList.add('hidden');
        tabs[0].classList.add('active');
        tabs[1].classList.remove('active');
    } else {
        detailsTab.classList.add('hidden');
        securityTab.classList.remove('hidden');
        tabs[0].classList.remove('active');
        tabs[1].classList.add('active');
    }
}

function toggleEditMode(enable) {
    const inputs = document.querySelectorAll('#tabDetails .input-field');
    const actions = document.getElementById('editActions');
    const editBtn = document.getElementById('editProfileBtn');

    inputs.forEach(input => input.disabled = !enable);

    if (enable) {
        actions.classList.remove('hidden');
        editBtn.classList.add('hidden');
    } else {
        actions.classList.add('hidden');
        editBtn.classList.remove('hidden');
        loadUserProfile();
    }
}

async function loadUserProfile() {
    if (!currentUser) return;
    try {
        const doc = await db.collection("registrations").doc(currentUser.uid).get();
        if (doc.exists) {
            const data = doc.data();
            document.getElementById('profileNameDisplay').innerText = data.fullName || "Explorer";
            document.getElementById('profileEmailDisplay').innerText = currentUser.email;
            document.getElementById('profName').value = data.fullName || "";
            document.getElementById('profPhone').value = data.phone || "";
            document.getElementById('profInst').value = data.institution || "";
            document.getElementById('profYear').value = data.year || "1st";
            document.getElementById('cardName').innerText = data.fullName || "EXPLORER";
            document.getElementById('cardId').innerText = `ID: PRITHVI-${currentUser.uid.substring(0, 6).toUpperCase()}`;
        }
    } catch (error) {
        showToast("Failed to load profile data", "error");
    }
}

let reauthResolve = null;
let reauthReject = null;

function promptReauth() {
    return new Promise((resolve, reject) => {
        const modal = document.getElementById('reauthModal');
        document.getElementById('reauthPass').value = '';
        modal.classList.remove('hidden');
        modal.classList.add('active');
        reauthResolve = resolve;
        reauthReject = reject;
    });
}

function cancelReauth() {
    document.getElementById('reauthModal').classList.remove('active');
    document.getElementById('reauthModal').classList.add('hidden');
    if (reauthReject) reauthReject(new Error("Cancelled by user"));
}

async function confirmReauth() {
    const pass = document.getElementById('reauthPass').value;
    const modal = document.getElementById('reauthModal');
    if (!pass) { showToast("Please enter password.", "error"); return; }

    try {
        const providerId = currentUser.providerData[0].providerId;
        if (providerId === 'password') {
            const cred = firebase.auth.EmailAuthProvider.credential(currentUser.email, pass);
            await currentUser.reauthenticateWithCredential(cred);
        } else if (providerId === 'google.com') {
            const provider = new firebase.auth.GoogleAuthProvider();
            await currentUser.reauthenticateWithPopup(provider);
        }
        modal.classList.remove('active');
        modal.classList.add('hidden');
        if (reauthResolve) reauthResolve(true);
    } catch (error) {
        showToast("Verification Failed.", "error");
    }
}

async function updateUserProfile(e) {
    e.preventDefault();
    if (!currentUser) return;
    try { await promptReauth(); } catch { return; }

    const btn = e.target.querySelector('button[type="submit"]');
    btn.innerText = "SAVING...";
    btn.disabled = true;

    try {
        await db.collection("registrations").doc(currentUser.uid).update({
            fullName: document.getElementById('profName').value,
            phone: document.getElementById('profPhone').value,
            institution: document.getElementById('profInst').value,
            year: document.getElementById('profYear').value
        });
        showToast("Profile Updated Successfully!", "success");
        document.getElementById('profileNameDisplay').innerText = document.getElementById('profName').value;
        toggleEditMode(false);
    } catch (error) {
        showToast("Update failed: " + error.message, "error");
    } finally {
        btn.innerText = "VERIFY & SAVE";
        btn.disabled = false;
    }
}

async function changeUserPassword(e) {
    e.preventDefault();
    const newPass = document.getElementById('newPass').value;
    const confirmPass = document.getElementById('confirmPass').value;
    if (newPass.length < 8 || newPass !== confirmPass) {
        showToast("Invalid or mismatching passwords.", "error");
        return;
    }
    try { await promptReauth(); } catch { return; }

    try {
        await currentUser.updatePassword(newPass);
        showToast("Password Changed! Please login again.", "success");
        handleLogout();
    } catch (error) {
        showToast("Error: " + error.message, "error");
    }
}

function handleLogout() {
    auth.signOut().then(() => {
        showToast("Logged out.", "success");
        closeAuthModal();
        window.location.reload();
    });
}

window.switchProfileTab = switchProfileTab;
window.toggleEditMode = toggleEditMode;
window.updateUserProfile = updateUserProfile;
window.changeUserPassword = changeUserPassword;
window.handleLogout = handleLogout;
window.cancelReauth = cancelReauth;
window.confirmReauth = confirmReauth;

// ===========================
// 8. NEWSLETTER
// ===========================
async function handleNewsletterSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('.news-btn');
    const originalIcon = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

    try {
        await emailjs.sendForm('service_3rh241b', 'template_djrpfme', form);
        showToast('Subscribed successfully!', "success");
        form.reset();
    } catch (error) {
        showToast('Subscription failed.', "error");
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalIcon;
    }
}
window.handleNewsletterSubmit = handleNewsletterSubmit;

// ===========================
// 9. UTILS & TOASTS
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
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
window.showToast = showToast;

/* ===========================
   ADD THESE TO THE BOTTOM OF SCRIPT.JS
   =========================== */

// 1. PRELOADER LOGIC
// Dismiss the loader when the window is fully loaded
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        // Fade out
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
        
        // Optional: Trigger a welcome animation on the Hero text after load
        const heroText = document.querySelector('.hero h1');
        if(heroText) heroText.classList.add('reveal-active');
    }
});

// 2. SCROLL PROGRESS BAR LOGIC
window.addEventListener('scroll', () => {
    const scrollProgress = document.getElementById('scroll-progress');
    if (scrollProgress) {
        // Calculate percentage of page scrolled
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        
        // Update width
        scrollProgress.style.width = scrolled + "%";
    }
});

// 3. ENHANCED HOVER EFFECT FOR BUTTONS (Magnetic Effect)
// This adds a subtle movement to buttons when you hover near them
const buttons = document.querySelectorAll('.btn-primary');

buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Move the button slightly towards the mouse
        btn.style.transform = `translate(${(x - rect.width/2)/5}px, ${(y - rect.height/2)/5}px)`;
    });

    btn.addEventListener('mouseleave', () => {
        // Reset position
        btn.style.transform = 'translate(0, 0)';
    });
});