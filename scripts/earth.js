// ===========================
// THREE.JS 3D EARTH
// ===========================
(function() {
    let scene, camera, renderer, earthGroup, earthModel, stars;
    let mouseX = 0, mouseY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    function initThreeJS() {
        const container = document.getElementById('geo-canvas');
        if (!container) return;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 12;

        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Lights
        scene.add(new THREE.AmbientLight(0xffffff, 1.2));
        const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
        dirLight.position.set(5, 3, 5);
        scene.add(dirLight);

        createStars();
        loadEarth();
        animate();
    }

    function createStars() {
        if (stars) scene.remove(stars); // Reset if exists
        
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const starGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(3000 * 3);

        for (let i = 0; i < 3000 * 3; i++) {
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

    function loadEarth() {
        earthGroup = new THREE.Group();
        earthGroup.rotation.z = 23.5 * Math.PI / 180;
        scene.add(earthGroup);

        const loader = new THREE.GLTFLoader();
        const textureLoader = new THREE.TextureLoader();
        const earthTexture = textureLoader.load("./assets/models/earth/textures/Material.002_diffuse.jpeg");
        earthTexture.encoding = THREE.sRGBEncoding;

        loader.load("./assets/models/earth/scene.gltf", (gltf) => {
            earthModel = gltf.scene;
            earthModel.traverse((child) => {
                if (child.isMesh) {
                    child.material = new THREE.MeshStandardMaterial({
                        map: earthTexture, roughness: 0.6, metalness: 0.1
                    });
                }
            });

            // Scale & Center
            const box = new THREE.Box3().setFromObject(earthModel);
            const size = new THREE.Vector3();
            box.getSize(size);
            const scale = 4.5 / Math.max(size.x, size.y, size.z);
            earthModel.scale.set(scale, scale, scale);
            earthModel.position.sub(box.getCenter(new THREE.Vector3()));
            earthGroup.add(earthModel);
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        if (earthModel && earthGroup) {
            earthModel.rotation.y += 0.002;
            earthGroup.rotation.y += 0.05 * ((mouseX * 0.5) - earthGroup.rotation.y);
            earthGroup.rotation.x += 0.05 * ((mouseY * 0.5) - earthGroup.rotation.x);
        }
        if (stars) stars.rotation.y += 0.0002;
        if (renderer && scene && camera) renderer.render(scene, camera);
    }

    // Event Listeners
    document.addEventListener("mousemove", (e) => {
        mouseX = (e.clientX - windowHalfX) / 200;
        mouseY = (e.clientY - windowHalfY) / 200;
    });

    window.addEventListener('resize', () => {
        if (camera && renderer) {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }
    });

    // Listen for theme change from theme.js
    window.addEventListener('themeChanged', createStars);

    // Initialize
    initThreeJS();
})();