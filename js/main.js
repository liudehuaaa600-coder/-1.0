document.addEventListener('DOMContentLoaded', function() {

  // ===== Loading Screen =====
  const loader = document.getElementById('loader');
  const termLines = document.querySelectorAll('.term-line');
  const loaderBar = document.querySelector('.loader-bar span');

  function typeTerminal() {
    termLines.forEach((line, i) => {
      const text = line.querySelector('.cmd');
      if (!text) return;
      const original = text.textContent;
      text.textContent = '';
      setTimeout(() => {
        let idx = 0;
        const type = setInterval(() => {
          text.textContent += original[idx];
          idx++;
          if (idx >= original.length) {
            clearInterval(type);
            if (i === termLines.length - 1) {
              setTimeout(() => {
                loader.classList.add('hidden');
              }, 600);
            }
          }
        }, 25 + Math.random() * 30);
      }, i * 500);
    });
  }

  if (loader) {
    typeTerminal();
  }

  // ===== Particle System =====
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null };
    let mouseTrail = [];

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.3 + 0.1;
        this.color = Math.random() > 0.6 ? '#00D4AA' : '#0088FF';
        this.pulse = Math.random() * Math.PI * 2;
        this.pulseSpeed = 0.01 + Math.random() * 0.02;
      }
      update() {
        this.pulse += this.pulseSpeed;
        this.x += this.speedX + Math.sin(this.pulse) * 0.1;
        this.y += this.speedY + Math.cos(this.pulse) * 0.1;

        if (mouse.x !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            const force = (120 - dist) / 120;
            this.x -= dx * force * 0.015;
            this.y -= dy * force * 0.015;
          }
        }

        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      }
      draw() {
        const alpha = this.opacity * (0.6 + 0.4 * Math.sin(this.pulse));
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    function initParticles() {
      particles = [];
      const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 20000));
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }
    initParticles();

    function connectParticles() {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(0, 212, 170, ${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      connectParticles();
      requestAnimationFrame(animateParticles);
    }
    animateParticles();

    canvas.addEventListener('mousemove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    canvas.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
  }

  // ===== HUD Data Readout =====
  const signalVal = document.getElementById('signalVal');
  const uptimeVal = document.getElementById('uptimeVal');
  let startTime = Date.now();

  function updateHUD() {
    if (signalVal) {
      const signal = Math.floor(Math.random() * 20 + 85);
      signalVal.textContent = signal + '%';
    }
    if (uptimeVal) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
      const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
      const s = String(elapsed % 60).padStart(2, '0');
      uptimeVal.textContent = `${h}:${m}:${s}`;
    }
  }

  setInterval(updateHUD, 1000);
  updateHUD();

  // ===== Navbar Scroll =====
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', function() {
    const currentScrollY = window.scrollY;
    if (currentScrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // ===== Mobile Menu =====
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', function() {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
  });

  // ===== Smooth Scroll =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const headerOffset = 100;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        navLinks.classList.remove('active');
        hamburger.classList.remove('active');
      }
    });
  });

  // ===== Number Animation =====
  const statNumbers = document.querySelectorAll('.stat-number');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target);
        animateNumber(entry.target, target);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(num => statsObserver.observe(num));

  function animateNumber(element, target) {
    let current = 0;
    const increment = target / 60;
    const stepTime = 1500 / 60;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = '>' + target;
        clearInterval(timer);
      } else {
        element.textContent = '>' + Math.floor(current);
      }
    }, stepTime);
  }

  // ===== Scroll Reveal =====
  const revealElements = document.querySelectorAll(
    '.section-header, .tech-card, .project-card, .news-card, ' +
    '.stat-item, .about-content > *, .contact-grid > *, ' +
    '.visual-box, .visual-stats, .partner-item'
  );

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('reveal', 'visible');
        }, index * 60);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });

  // ===== Nav Active State =====
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', function() {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      if (pageYOffset >= sectionTop - 200) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  });

  // ===== Form Submit =====
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = this.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = '// SUBMITTED';
      btn.style.borderColor = '#00D4AA';
      btn.style.color = '#00D4AA';

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.borderColor = '';
        btn.style.color = '';
        contactForm.reset();
      }, 2500);
    });
  }

  // ===== Back to Top =====
  const backToTopBtn = document.getElementById('backToTop');

  window.addEventListener('scroll', function() {
    if (window.scrollY > 500) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  backToTopBtn.addEventListener('click', function() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // ===== Console =====
  console.log('%c[ZHONGHUANG ECO-TECH]', 'font-family: monospace; font-size: 16px; color: #00D4AA;');
  console.log('%c[SYSTEM] Initialized successfully.', 'font-family: monospace; color: #8899AA;');

});
