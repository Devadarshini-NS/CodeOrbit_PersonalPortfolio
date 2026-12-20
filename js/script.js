/* ==========================================================================
   DEVA DARSHINI N.S. - CINEMATIC 3D PORTFOLIO
   JavaScript with Three.js Integration
   Handles: 3D monitor, particles, orbital rings, scroll animations, navigation, form
   ========================================================================== */

(function () {
  'use strict';

  // ------------------------------------------------------------------
  // Configuration
  // ------------------------------------------------------------------
  const TYPING_WORDS = [
    'Aspiring Full Stack Developer',
    'IT Student',
    'Technology Enthusiast',
    'Creative Problem Solver'
  ];
  const TYPING_SPEED = 60;
  const ERASE_SPEED = 40;
  const TYPING_PAUSE = 2000;

  const SCREEN_SECTIONS = [
    { id: 'home', title: 'HOME', content: 'Welcome to my digital portfolio' },
    { id: 'about', title: 'ABOUT', content: 'IT Student | Developer' },
    { id: 'education', title: 'EDUCATION', content: 'B.Tech Information Technology' },
    { id: 'skills', title: 'SKILLS', content: 'HTML5, CSS3, JavaScript, Python, Java' },
    { id: 'projects', title: 'PROJECTS', content: 'Portfolio, DirectFarm, Study2Success' },
    { id: 'experience', title: 'EXPERIENCE', content: 'CodeOrbit Tech Internship' },
    { id: 'contact', title: 'CONTACT', content: 'Get in touch' }
  ];

  // ------------------------------------------------------------------
  // DOM Elements
  // ------------------------------------------------------------------
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const hamburger = document.getElementById('nav-hamburger');
  const navMenu = document.getElementById('nav-links');
  const backToTop = document.getElementById('back-to-top');
  const contactForm = document.getElementById('contact-form');
  const formMessage = document.getElementById('form-message');
  const projectCards = document.querySelectorAll('[data-tilt]');
  const monitor3D = document.getElementById('monitor-3d');
  const monitorContainer = document.getElementById('monitor-container');
  const screenContent = document.getElementById('screen-content');

  // ------------------------------------------------------------------
  // Three.js Variables
  // ------------------------------------------------------------------
  let scene, camera, renderer, monitorGroup, particleSystem, orbitalRings;
  let mouseX = 0, mouseY = 0;
  let windowHalfX = window.innerWidth / 2;
  let windowHalfY = window.innerHeight / 2;
  let isWebGLAvailable = true;

  // ------------------------------------------------------------------
  // Three.js Initialization
  // ------------------------------------------------------------------
  function initThreeJS() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // If the Three.js CDN failed to load, skip straight to the CSS-only fallback
    if (typeof THREE === 'undefined') {
      console.warn('Three.js failed to load, falling back to CSS-only mode.');
      isWebGLAvailable = false;
      canvas.style.display = 'none';
      return;
    }

    try {
      // Scene
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x050505, 0.002);

      // Camera
      camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.set(0, 0, 800);

      // Renderer
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x050505, 1);

      // Ambient Light
      const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
      scene.add(ambientLight);

      // Red Point Light
      const redLight = new THREE.PointLight(0xFF1717, 2, 1000);
      redLight.position.set(0, 100, 200);
      scene.add(redLight);

      // Accent Light
      const accentLight = new THREE.PointLight(0xFF4545, 1.5, 1000);
      accentLight.position.set(-200, -100, 200);
      scene.add(accentLight);

      // Create 3D Monitor
      createMonitor();

      // Create Particle System
      createParticles();

      // Create Orbital Rings
      createOrbitalRings();

      // Handle Resize
      window.addEventListener('resize', onWindowResize, false);

      // Start Animation Loop
      animate();

    } catch (e) {
      console.warn('WebGL not available, falling back to CSS-only mode:', e);
      isWebGLAvailable = false;
      canvas.style.display = 'none';
    }
  }

  // ------------------------------------------------------------------
  // Create 3D Monitor
  // ------------------------------------------------------------------
  function createMonitor() {
    monitorGroup = new THREE.Group();

    // Monitor Frame (metallic black)
    const frameGeometry = new THREE.BoxGeometry(320, 240, 40);
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x111111,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0x110000
    });
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    frame.position.z = 20;
    monitorGroup.add(frame);

    // Inner bezel
    const bezelGeometry = new THREE.BoxGeometry(300, 220, 30);
    const bezelMaterial = new THREE.MeshStandardMaterial({
      color: 0x050505,
      metalness: 0.9,
      roughness: 0.1
    });
    const bezel = new THREE.Mesh(bezelGeometry, bezelMaterial);
    bezel.position.z = 35;
    monitorGroup.add(bezel);

    // Screen (black plane)
    const screenGeometry = new THREE.PlaneGeometry(280, 200);
    const screenMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      side: THREE.DoubleSide
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.z = 50;
    monitorGroup.add(screen);

    // Screen glow (red)
    const glowGeometry = new THREE.PlaneGeometry(300, 220);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xFF1717,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    const screenGlow = new THREE.Mesh(glowGeometry, glowMaterial);
    screenGlow.position.z = 52;
    screenGlow.userData = { mesh: screenGlow, baseOpacity: 0 };
    monitorGroup.add(screenGlow);

    // Monitor Stand
    const standGeometry = new THREE.CylinderGeometry(4, 4, 60, 16);
    const standMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      metalness: 0.7,
      roughness: 0.3
    });
    const stand = new THREE.Mesh(standGeometry, standMaterial);
    stand.position.set(0, -160, 0);
    monitorGroup.add(stand);

    // Monitor Base
    const baseGeometry = new THREE.BoxGeometry(100, 12, 40);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x111111,
      metalness: 0.8,
      roughness: 0.2
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(0, -200, 0);
    monitorGroup.add(base);

    // Position the monitor group
    monitorGroup.position.set(0, 0, 0);
    monitorGroup.rotation.x = 0.15;
    monitorGroup.rotation.y = -0.1;

    scene.add(monitorGroup);

    // Store references for animation
    monitorGroup.userData = {
      frame: frame,
      screenGlow: screenGlow,
      baseRotationY: -0.1
    };
  }

  // ------------------------------------------------------------------
  // Create Particle System
  // ------------------------------------------------------------------
  function createParticles() {
    const particleCount = window.innerWidth < 768 ? 150 : 400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount);
    const opacities = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2000;     // x
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2000; // y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1000; // z

      sizes[i] = Math.random() * 2 + 0.5;
      velocities[i] = Math.random() * 0.5 + 0.1;
      opacities[i] = Math.random() * 0.8 + 0.2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1));
    geometry.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));

    const material = new THREE.PointsMaterial({
      color: 0xFF1717,
      size: 2,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending
    });

    particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);
  }

  // ------------------------------------------------------------------
  // Create Orbital Rings
  // ------------------------------------------------------------------
  function createOrbitalRings() {
    orbitalRings = new THREE.Group();

    const ringData = [
      { radius: 120, color: 0xFF1717, speed: 0.0005, opacity: 0.6 },
      { radius: 180, color: 0xFF4545, speed: 0.0003, opacity: 0.4 },
      { radius: 240, color: 0xFF1717, speed: 0.0007, opacity: 0.5 },
      { radius: 300, color: 0xFF4545, speed: 0.0002, opacity: 0.3 }
    ];

    ringData.forEach((data, index) => {
      const curve = new THREE.EllipseCurve(
        0, 0,            // center
        data.radius,     // x radius
        data.radius * 0.6, // y radius (elliptical)
        0, 2 * Math.PI,  // angle start/end
        false,           // clockwise
        0                // rotation
      );

      const points = curve.getPoints(128);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: data.color,
        transparent: true,
        opacity: data.opacity,
        blending: THREE.AdditiveBlending
      });

      const ring = new THREE.Line(geometry, material);
      ring.rotation.x = Math.PI / 4;
      ring.userData = { speed: data.speed, angle: index * (Math.PI / 2) };
      orbitalRings.add(ring);

      // Add particles moving along the ring
      const particleCount = 20;
      const pGeometry = new THREE.BufferGeometry();
      const pPositions = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount; i++) {
        const t = (i / particleCount) * 2 * Math.PI;
        pPositions[i * 3] = Math.cos(t) * data.radius;
        pPositions[i * 3 + 1] = Math.sin(t) * data.radius * 0.6;
        pPositions[i * 3 + 2] = 0;
      }

      pGeometry.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
      const pMaterial = new THREE.PointsMaterial({
        color: data.color,
        size: 3,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });

      const ringParticles = new THREE.Points(pGeometry, pMaterial);
      ringParticles.rotation.x = Math.PI / 4;
      ringParticles.userData = { speed: data.speed * 0.5, angle: 0, radius: data.radius, yRadius: data.radius * 0.6 };
      orbitalRings.add(ringParticles);
    });

    orbitalRings.position.set(0, 0, -100);
    scene.add(orbitalRings);
  }

  // ------------------------------------------------------------------
  // Animation Loop
  // ------------------------------------------------------------------
  function animate() {
    if (!isWebGLAvailable) return;

    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Monitor subtle floating animation
    if (monitorGroup) {
      monitorGroup.position.y = Math.sin(time * 0.5) * 5;
      monitorGroup.rotation.x = 0.15 + Math.sin(time * 0.3) * 0.02 + (mouseY * 0.001);
      monitorGroup.rotation.y = -0.1 + (mouseX * 0.002);

      // Screen glow pulse
      const screenGlow = monitorGroup.userData.screenGlow;
      if (screenGlow) {
        const glowOpacity = 0.1 + Math.sin(time * 3) * 0.1;
        screenGlow.material.opacity = glowOpacity;
      }
    }

    // Particle system movement
    if (particleSystem) {
      const positions = particleSystem.geometry.attributes.position.array;
      const velocities = particleSystem.geometry.attributes.velocity.array;
      const opacities = particleSystem.geometry.attributes.opacity.array;

      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += velocities[i / 3];
        if (positions[i + 1] > 1000) positions[i + 1] = -1000;

        // Subtle x movement based on mouse
        positions[i] += mouseX * 0.001;
        if (positions[i] > 1000) positions[i] = -1000;
        if (positions[i] < -1000) positions[i] = 1000;
      }

      particleSystem.geometry.attributes.position.needsUpdate = true;
      particleSystem.rotation.y += 0.0005;
    }

    // Orbital rings rotation
    if (orbitalRings) {
      orbitalRings.children.forEach((child) => {
        if (child.userData.speed) {
          child.rotation.z += child.userData.speed;
        }
        if (child.userData.radius) {
          // Animate particles along ring path
          child.userData.angle += child.userData.speed;
          const positions = child.geometry.attributes.position.array;
          for (let i = 0; i < positions.length; i += 3) {
            const t = (i / positions.length) * 2 * Math.PI + child.userData.angle;
            positions[i] = Math.cos(t) * child.userData.radius;
            positions[i + 1] = Math.sin(t) * child.userData.yRadius;
          }
          child.geometry.attributes.position.needsUpdate = true;
        }
      });
    }

    renderer.render(scene, camera);
  }

  // ------------------------------------------------------------------
  // Window Resize Handler
  // ------------------------------------------------------------------
  function onWindowResize() {
    if (!isWebGLAvailable) return;

    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // ------------------------------------------------------------------
  // Mouse Move Handler (3D interaction)
  // ------------------------------------------------------------------
  function handleMouseMove(e) {
    mouseX = (e.clientX - windowHalfX) / 2;
    mouseY = (e.clientY - windowHalfY) / 2;

    // Calculate normalized mouse position (-1 to 1)
    const normX = (e.clientX / window.innerWidth) * 2 - 1;
    const normY = (e.clientY / window.innerHeight) * 2 - 1;

    // CSS monitor 3D tilt based on mouse (always active for visible monitor)
    if (monitor3D) {
      const rotateX = normY * -12;
      const rotateY = normX * 15;
      monitor3D.style.transform = `rotateX(${15 + rotateX}deg) rotateY(${-10 + rotateY}deg)`;
    }

    // CSS monitor container parallax (subtle position shift)
    if (monitorContainer) {
      const x = normX * 20;
      const y = normY * 15;
      monitorContainer.style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  // ------------------------------------------------------------------
  // Navigation: Scroll effect
  // ------------------------------------------------------------------
  function handleScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
      backToTop.classList.add('visible');
    } else {
      navbar.classList.remove('scrolled');
      backToTop.classList.remove('visible');
    }

    updateActiveNavLink();
    revealOnScroll();
    updateMonitorScreen();
  }

  // ------------------------------------------------------------------
  // Navigation: Active link highlighting
  // ------------------------------------------------------------------
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 200) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  // ------------------------------------------------------------------
  // Navigation: Smooth scroll
  // ------------------------------------------------------------------
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const offsetTop = target.offsetTop - 80;
          window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        }
        closeMobileMenu();
      }
    });
  });

  // ------------------------------------------------------------------
  // Navigation: Mobile hamburger
  // ------------------------------------------------------------------
  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  function closeMobileMenu() {
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      closeMobileMenu();
    }
  });

  // ------------------------------------------------------------------
  // Monitor Screen Content Update on Scroll
  // ------------------------------------------------------------------
  let lastMonitorSection = null;

  function updateMonitorScreen() {
    if (!screenContent) return;

    const scrollPos = window.scrollY;
    const windowHeight = window.innerHeight;

    // Determine which section is currently active based on scroll
    let activeSection = 'home';
    SCREEN_SECTIONS.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el && scrollPos >= el.offsetTop - windowHeight / 3) {
        activeSection = section.id;
      }
    });

    // Only rewrite the screen when the section actually changes
    if (activeSection === lastMonitorSection) return;
    lastMonitorSection = activeSection;

    const sectionData = SCREEN_SECTIONS.find(s => s.id === activeSection);
    if (sectionData) {
      screenContent.innerHTML = `
        <div style="margin-top: 2rem;">
          <div style="color: #FF1717; font-family: 'Orbitron', sans-serif; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 1rem; text-shadow: 0 0 10px #FF1717;">
            SYSTEM_SECTION: ${sectionData.title}
          </div>
          <div style="color: #00ff41; font-family: 'Courier New', monospace; font-size: 1.2rem; font-weight: bold; line-height: 1.6;">
            ${sectionData.content}
          </div>
          <div style="margin-top: 2rem; color: #666; font-size: 0.7rem; font-family: 'Courier New', monospace;">
            STATUS: ONLINE<br>
            SECURE_CONNECTION: ACTIVE<br>
            TIMESTAMP: ${new Date().toLocaleTimeString()}
          </div>
        </div>
      `;
    }
  }

  // ------------------------------------------------------------------
  // Scroll Reveal Animations
  // ------------------------------------------------------------------
  const revealElements = document.querySelectorAll(
    '.timeline-item, .skill-card, .project-card, .about-card, .achievement-card, .experience-card, .section-header'
  );

  // Initialize reveal elements as hidden
  revealElements.forEach((el) => {
    el.classList.add('reveal-el');
  });

  function revealOnScroll() {
    const windowHeight = window.innerHeight;
    const revealPoint = 100;

    revealElements.forEach((el) => {
      const elementTop = el.getBoundingClientRect().top;
      if (elementTop < windowHeight - revealPoint) {
        el.classList.add('revealed');
      }
    });
  }

  // ------------------------------------------------------------------
  // Project Cards: 3D Tilt Effect
  // ------------------------------------------------------------------
  function handleCardTilt(e) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  }

  function resetCardTilt(e) {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
  }

  projectCards.forEach((card) => {
    card.addEventListener('mousemove', handleCardTilt);
    card.addEventListener('mouseleave', resetCardTilt);
  });

  // ------------------------------------------------------------------
  // Contact Form: Validation and mailto submission
  // ------------------------------------------------------------------
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function showError(inputId, message) {
    const errorEl = document.getElementById(inputId + '-error');
    const inputEl = document.getElementById(inputId);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.style.borderColor = '#ff4444';
  }

  function clearError(inputId) {
    const errorEl = document.getElementById(inputId + '-error');
    const inputEl = document.getElementById(inputId);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) inputEl.style.borderColor = '';
  }

  function clearAllErrors() {
    ['name', 'email', 'subject', 'message'].forEach(clearError);
    formMessage.style.display = 'none';
    formMessage.textContent = '';
    formMessage.className = 'form-message';
  }

  function showFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    formMessage.style.display = 'block';
  }

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAllErrors();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    let isValid = true;

    if (!name) {
      showError('name', 'Please enter your full name.');
      isValid = false;
    }

    if (!email) {
      showError('email', 'Please enter your email address.');
      isValid = false;
    } else if (!validateEmail(email)) {
      showError('email', 'Please enter a valid email address.');
      isValid = false;
    }

    if (!subject) {
      showError('subject', 'Please enter a subject.');
      isValid = false;
    }

    if (!message) {
      showError('message', 'Please enter your message.');
      isValid = false;
    }

    if (!isValid) return;

    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');

    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';
    submitBtn.disabled = true;

    setTimeout(() => {
      const mailtoUrl =
        `mailto:ddnaren2008@gmail.com` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
        )}`;

      window.location.href = mailtoUrl;

      showFormMessage(
        'Your email application has opened. Please send the message to complete.',
        'success'
      );

      btnText.style.display = 'inline';
      btnLoading.style.display = 'none';
      submitBtn.disabled = false;

      setTimeout(() => {
        contactForm.reset();
        formMessage.style.display = 'none';
      }, 5000);
    }, 800);
  });

  ['name', 'email', 'subject', 'message'].forEach((fieldId) => {
    const field = document.getElementById(fieldId);
    field.addEventListener('input', () => clearError(fieldId));
  });

  // ------------------------------------------------------------------
  // Back to Top
  // ------------------------------------------------------------------
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ------------------------------------------------------------------
  // Lightning Flash (random strikes)
  // ------------------------------------------------------------------
  function initLightning() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const flash = document.getElementById('lightning-flash');
    if (!flash) return;

    function strike() {
      flash.classList.remove('strike');
      // Force reflow so the animation can restart
      void flash.offsetWidth;
      flash.classList.add('strike');
      setTimeout(() => flash.classList.remove('strike'), 600);
      scheduleNext();
    }

    function scheduleNext() {
      const delay = 6000 + Math.random() * 9000; // 6–15s
      setTimeout(strike, delay);
    }

    // First strike shortly after load, then random intervals
    setTimeout(strike, 2500);
  }

  // ------------------------------------------------------------------
  // Glass Mouse-Tracking Highlight
  // ------------------------------------------------------------------
  function initGlassTracking() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const glassTargets = document.querySelectorAll(
      '.about-card, .skill-card, .project-card, .timeline-card, .experience-card, .achievement-card, .glass-panel'
    );

    glassTargets.forEach((el) => {
      const track = document.createElement('div');
      track.className = 'glass-track';
      el.appendChild(track);

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        track.style.setProperty('--mx', x + '%');
        track.style.setProperty('--my', y + '%');
      });
    });
  }

  // ------------------------------------------------------------------
  // Initialization
  // ------------------------------------------------------------------
  function init() {
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('load', revealOnScroll);

    initThreeJS();
    initLightning();
    initGlassTracking();
    handleScroll(); // initial call
    updateMonitorScreen();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();