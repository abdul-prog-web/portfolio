document.addEventListener('DOMContentLoaded', () => {
    
    // --- PROFESSIONAL INTRO SCENE (PRELOADER) ---
    const introOverlay = document.getElementById('intro-overlay');
    const loaderProgress = document.getElementById('loader-progress');
    const loaderText = document.getElementById('loader-text');
    const statusPercent = document.getElementById('status-percent');
    const statusMessage = document.getElementById('status-message');
    const systemChecks = document.querySelectorAll('.check-item');

    // Text Scramble Effect for Title
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
    let width = 0;
    
    // Canvas for Intro Particles
    const introCanvas = document.getElementById('intro-canvas');
    const iCtx = introCanvas.getContext('2d');
    let introParticles = [];

    function resizeIntroCanvas() {
        introCanvas.width = window.innerWidth;
        introCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeIntroCanvas);
    resizeIntroCanvas();

    class IntroParticle {
        constructor() {
            this.x = Math.random() * introCanvas.width;
            this.y = Math.random() * introCanvas.height;
            this.vx = (Math.random() - 0.5) * 1;
            this.vy = (Math.random() - 0.5) * 1;
            this.size = Math.random() * 2;
            this.color = Math.random() > 0.5 ? '#00f3ff' : '#bc13fe';
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if(this.x < 0 || this.x > introCanvas.width) this.vx *= -1;
            if(this.y < 0 || this.y > introCanvas.height) this.vy *= -1;
        }
        draw() {
            iCtx.beginPath();
            iCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            iCtx.fillStyle = this.color;
            iCtx.globalAlpha = 0.5;
            iCtx.fill();
        }
    }

    for(let i=0; i<50; i++) introParticles.push(new IntroParticle());

    function animateIntroCanvas() {
        iCtx.clearRect(0,0, introCanvas.width, introCanvas.height);
        // Draw connections
        iCtx.strokeStyle = '#00f3ff';
        iCtx.lineWidth = 0.1;
        for(let i=0; i<introParticles.length; i++){
            for(let j=i; j<introParticles.length; j++){
                let dx = introParticles[i].x - introParticles[j].x;
                let dy = introParticles[i].y - introParticles[j].y;
                let dist = Math.sqrt(dx*dx + dy*dy);
                if(dist < 100) {
                    iCtx.beginPath();
                    iCtx.moveTo(introParticles[i].x, introParticles[i].y);
                    iCtx.lineTo(introParticles[j].x, introParticles[j].y);
                    iCtx.stroke();
                }
            }
            introParticles[i].update();
            introParticles[i].draw();
        }
        requestAnimationFrame(animateIntroCanvas);
    }
    animateIntroCanvas();

    // Scramble Text Function
    class TextScramble {
        constructor(el) {
            this.el = el;
            this.chars = '!<>-_\\/[]{}—=+*^?#________';
            this.update = this.update.bind(this);
        }
        setText(newText) {
            const oldText = this.el.innerText;
            const length = Math.max(oldText.length, newText.length);
            const promise = new Promise((resolve) => this.resolve = resolve);
            this.queue = [];
            for (let i = 0; i < length; i++) {
                const from = oldText[i] || '';
                const to = newText[i] || '';
                const start = Math.floor(Math.random() * 40);
                const end = start + Math.floor(Math.random() * 40);
                this.queue.push({ from, to, start, end });
            }
            cancelAnimationFrame(this.frameRequest);
            this.frame = 0;
            this.update();
            return promise;
        }
        update() {
            let output = '';
            let complete = 0;
            for (let i = 0, n = this.queue.length; i < n; i++) {
                let { from, to, start, end, char } = this.queue[i];
                if (this.frame >= end) {
                    complete++;
                    output += to;
                } else if (this.frame >= start) {
                    if (!char || Math.random() < 0.28) {
                        char = this.randomChar();
                        this.queue[i].char = char;
                    }
                    output += `<span style="color: #00f3ff;">${char}</span>`;
                } else {
                    output += from;
                }
            }
            this.el.innerHTML = output;
            if (complete === this.queue.length) {
                this.resolve();
            } else {
                this.frameRequest = requestAnimationFrame(this.update);
                this.frame++;
            }
        }
        randomChar() {
            return this.chars[Math.floor(Math.random() * this.chars.length)];
        }
    }

    const el = document.querySelector('.loader-title');
    const fx = new TextScramble(el);

    // Main Loading Logic
    const loadingInterval = setInterval(() => {
        if (width >= 100) {
            clearInterval(loadingInterval);
            fx.setText('SYSTEM READY').then(() => {
                statusMessage.innerText = "ACCESS GRANTED";
                statusMessage.style.color = "#00ff00";
                setTimeout(() => {
                    introOverlay.style.opacity = '0';
                    introOverlay.style.visibility = 'hidden';
                    document.getElementById('canvas-container').style.opacity = '1';
                    typeWriter();
                }, 800);
            });
        } else {
            width++;
            loaderProgress.style.width = width + '%';
            statusPercent.innerText = width + '%';

            // Activate check items based on progress
            const totalChecks = systemChecks.length;
            const activatedChecks = Math.floor((width / 100) * totalChecks);
            
            systemChecks.forEach((item, index) => {
                if (index < activatedChecks) {
                    item.classList.add('active');
                }
            });

            // Randomize Scramble Text
            if (width % 10 === 0) {
                fx.setText('INITIALIZING');
            }
        }
    }, 25);

    // --- Three.js Background Animation (Original Bright Settings) ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Geometry: Neural Network Particles
    const geometry = new THREE.BufferGeometry();
    const count = 1000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const color1 = new THREE.Color(0x00f3ff); // Cyan
    const color2 = new THREE.Color(0xbc13fe); // Purple

    for (let i = 0; i < count; i++) {
        // Create a spherical cloud
        const r = 40 * Math.cbrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        // Mix colors
        const mixedColor = Math.random() > 0.5 ? color1 : color2;
        colors[i * 3] = mixedColor.r;
        colors[i * 3 + 1] = mixedColor.g;
        colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.8 // Original Brightness
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Connecting Lines (Abstract Neural Connections)
    const wireGeo = new THREE.IcosahedronGeometry(15, 2);
    const wireMat = new THREE.MeshBasicMaterial({ 
        color: 0x222222, 
        wireframe: true, 
        transparent: true, 
        opacity: 0.1 // Original Brightness
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);

    camera.position.z = 30;

    // Mouse Interaction
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = event.clientX - window.innerWidth / 2;
        mouseY = event.clientY - window.innerHeight / 2;
    });

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        // Rotate entire system
        particles.rotation.y += 0.001;
        particles.rotation.x += 0.0005;
        wireMesh.rotation.y -= 0.002;

        // Mouse Parallax
        camera.position.x += (mouseX * 0.01 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.01 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- Typewriter Effect ---
    const textElement = document.getElementById('typewriter');
    const phrases = ["Software Developer", "AI Enthusiast", "BCA Student", "Creative Thinker"];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeWriter() {
        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            textElement.innerText = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            textElement.innerText = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let typeSpeed = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentPhrase.length) {
            typeSpeed = 2000; 
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typeSpeed = 500;
        }

        setTimeout(typeWriter, typeSpeed);
    }

    // --- Intersection Observer for Scroll Animations ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                if(entry.target.classList.contains('timeline-item')){
                    entry.target.classList.add('show');
                }
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section-title, .timeline-item').forEach(el => observer.observe(el));

    // --- Toast Notification ---
    function showToast() {
        const toast = document.getElementById('toast');
        toast.style.transform = 'translateY(0)';
        setTimeout(() => {
            toast.style.transform = 'translateY(150%)';
        }, 3000);
    }

    // --- Custom Cursor Logic ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorFollower = document.querySelector('.cursor-follower');
    let cursorX = 0;
    let cursorY = 0;
    let followerX = 0;
    let followerY = 0;

    document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;
        
        cursorDot.style.left = cursorX + 'px';
        cursorDot.style.top = cursorY + 'px';
    });

    const clickables = document.querySelectorAll('a, button, .project-card, .cert-card');
    clickables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorFollower.classList.add('hovered');
        });
        el.addEventListener('mouseleave', () => {
            cursorFollower.classList.remove('hovered');
        });
    });

    function animateCursor() {
        followerX += (cursorX - followerX) * 0.15;
        followerY += (cursorY - followerY) * 0.15;

        cursorFollower.style.left = followerX + 'px';
        cursorFollower.style.top = followerY + 'px';

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // --- Sys.Status Logic (New Addition) ---
    const sysStatusText = document.getElementById('sys-status-text');
    const statuses = ["ANALYZING", "MONITORING", "STANDBY", "OPTIMIZED"];
    let statusIndex = 0;

    setInterval(() => {
        statusIndex = (statusIndex + 1) % statuses.length;
        sysStatusText.innerText = statuses[statusIndex];
    }, 3000); 
});