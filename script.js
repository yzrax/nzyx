(function() {
  'use strict';

  // ═══════════════════════════════════════
  // POLYFILL: roundRect for older browsers
  // ═══════════════════════════════════════
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
      var r = typeof radii === 'number' ? [radii, radii, radii, radii] : Array.isArray(radii) ? radii : [0];
      while (r.length < 4) r.push(r[r.length - 1] || 0);
      this.moveTo(x + r[0], y);
      this.lineTo(x + w - r[1], y);
      this.arcTo(x + w, y, x + w, y + r[1], r[1]);
      this.lineTo(x + w, y + h - r[2]);
      this.arcTo(x + w, y + h, x + w - r[2], y + h, r[2]);
      this.lineTo(x + r[3], y + h);
      this.arcTo(x, y + h, x, y + h - r[3], r[3]);
      this.lineTo(x, y + r[0]);
      this.arcTo(x, y, x + r[0], y, r[0]);
      this.closePath();
      return this;
    };
  }

  // ═══════════════════════════════════════
  // PRELOADER
  // ═══════════════════════════════════════
  var preloader = document.getElementById('preloader');
  var preloaderFill = document.querySelector('.preloader-fill');
  var loadProgress = 0;

  function updatePreloader() {
    loadProgress += Math.random() * 15 + 5;
    if (loadProgress > 100) loadProgress = 100;
    preloaderFill.style.width = loadProgress + '%';
    if (loadProgress < 100) {
      requestAnimationFrame(function() { setTimeout(updatePreloader, 100); });
    } else {
      setTimeout(function() {
        preloader.classList.add('hidden');
        setTimeout(function() {
          preloader.style.display = 'none';
          initScene();
        }, 600);
      }, 400);
    }
  }
  updatePreloader();

  // ═══════════════════════════════════════
  // CANVAS SCENE: Person at Desk
  // ═══════════════════════════════════════
  var canvas = document.getElementById('scene-canvas');
  var ctx = canvas.getContext('2d');
  var W, H;
  var zoomProgress = 0;
  var dustParticles = [];
  var sunRays = [];
  var time = 0;

  function resizeCanvas() {
    var dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Initialize dust particles
  for (var i = 0; i < 60; i++) {
    dustParticles.push({
      x: Math.random() * 1.2 - 0.1,
      y: Math.random() * 0.8 + 0.1,
      r: Math.random() * 1.5 + 0.3,
      speed: Math.random() * 0.0003 + 0.0001,
      drift: (Math.random() - 0.5) * 0.0002,
      opacity: Math.random() * 0.3 + 0.1,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Initialize sun rays
  for (var j = 0; j < 5; j++) {
    sunRays.push({
      x: 0.75 + (Math.random() - 0.5) * 0.1,
      width: Math.random() * 0.08 + 0.03,
      opacity: Math.random() * 0.04 + 0.01,
      phase: Math.random() * Math.PI * 2
    });
  }

  // Pre-generate laptop screen code lines (avoid per-frame randomness)
  var codeLines = [];
  for (var cl = 0; cl < 6; cl++) {
    codeLines.push({
      widthRatio: Math.random() * 0.5 + 0.3,
      opacityLight: 0.1 + Math.random() * 0.1,
      opacityDark: 0.2 + Math.random() * 0.15
    });
  }

  function drawScene() {
    time += 0.016;
    ctx.clearRect(0, 0, W, H);

    var isEvening = document.body.classList.contains('evening');
    var bgTop = isEvening ? '#1a1714' : '#f5f0e8';
    var bgBottom = isEvening ? '#221e19' : '#ede6d8';
    var wallColor = isEvening ? '#2a2520' : '#ede6d8';
    var floorColor = isEvening ? '#1f1b16' : '#d4c5b0';
    var deskColor = isEvening ? '#3d352c' : '#b89a6a';
    var deskTop = isEvening ? '#4a3f33' : '#c9a870';
    var personColor = isEvening ? '#2a2520' : '#8b7a60';
    var personHead = isEvening ? '#d4b896' : '#c9a870';
    var laptopGlow = isEvening ? 'rgba(180, 200, 240, 0.15)' : 'rgba(200, 210, 230, 0.12)';
    var laptopScreen = isEvening ? '#3a4a6a' : '#e8e2d6';
    var windowColor = isEvening ? '#1a2040' : '#c8d4e8';

    // Zoom transform
    var zoom = 1 + zoomProgress * 2.5;
    var cx = W * 0.55;
    var cy = H * 0.45;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);

    // Background wall
    ctx.fillStyle = wallColor;
    ctx.fillRect(-W * 0.5, -H * 0.3, W * 2, H * 1.2);

    // Floor
    ctx.fillStyle = floorColor;
    ctx.fillRect(-W * 0.5, H * 0.65, W * 2, H * 0.5);

    // Floor line
    ctx.strokeStyle = isEvening ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-W * 0.5, H * 0.65);
    ctx.lineTo(W * 2, H * 0.65);
    ctx.stroke();

    // Window (right side)
    var winX = W * 0.78;
    var winY = H * 0.12;
    var winW = W * 0.16;
    var winH = H * 0.35;

    ctx.fillStyle = windowColor;
    ctx.fillRect(winX, winY, winW, winH);

    // Window frame
    ctx.strokeStyle = isEvening ? '#4a4030' : '#c9b89a';
    ctx.lineWidth = 3;
    ctx.strokeRect(winX, winY, winW, winH);

    // Window cross
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();

    // Sun rays from window
    for (var r = 0; r < sunRays.length; r++) {
      var ray = sunRays[r];
      var rayOpacity = ray.opacity * (0.7 + Math.sin(time * 0.5 + ray.phase) * 0.3);
      var grad = ctx.createLinearGradient(winX + winW, winY, winX - W * 0.4, H * 0.8);
      grad.addColorStop(0, isEvening ? 'rgba(200, 160, 60, ' + rayOpacity * 2 + ')' : 'rgba(255, 230, 180, ' + rayOpacity * 3 + ')');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(winX + winW, winY + winH * 0.3);
      ctx.lineTo(winX + winW + winW * ray.width, winY + winH * 0.3 - H * 0.1);
      ctx.lineTo(winX - W * 0.35, H * 0.85);
      ctx.lineTo(winX - W * 0.45, H * 0.85);
      ctx.closePath();
      ctx.fill();
    }

    // Desk
    var deskX = W * 0.35;
    var deskY = H * 0.48;
    var deskW = W * 0.35;
    var deskH = H * 0.04;

    // Desk legs
    ctx.fillStyle = deskColor;
    ctx.fillRect(deskX + W * 0.02, deskY + deskH, W * 0.015, H * 0.18);
    ctx.fillRect(deskX + deskW - W * 0.035, deskY + deskH, W * 0.015, H * 0.18);

    // Desk top
    ctx.fillStyle = deskTop;
    ctx.beginPath();
    ctx.roundRect(deskX, deskY, deskW, deskH, 4);
    ctx.fill();

    // Laptop on desk
    var lapX = deskX + deskW * 0.45;
    var lapY = deskY - H * 0.12;
    var lapW = W * 0.08;
    var lapH = H * 0.12;

    // Laptop base
    ctx.fillStyle = isEvening ? '#2a2520' : '#555';
    ctx.beginPath();
    ctx.roundRect(lapX - W * 0.005, deskY - H * 0.005, lapW + W * 0.01, H * 0.008, 2);
    ctx.fill();

    // Laptop screen back
    ctx.fillStyle = isEvening ? '#333' : '#444';
    ctx.beginPath();
    ctx.roundRect(lapX, lapY, lapW, lapH, [6, 6, 0, 0]);
    ctx.fill();

    // Laptop screen
    ctx.fillStyle = laptopScreen;
    ctx.fillRect(lapX + W * 0.003, lapY + H * 0.005, lapW - W * 0.006, lapH - H * 0.01);

    // Screen content (code lines)
    if (zoomProgress < 0.7) {
      var screenX = lapX + W * 0.005;
      var screenY = lapY + H * 0.015;
      for (var l = 0; l < 6; l++) {
        var clData = codeLines[l];
        var lineW = clData.widthRatio * (lapW - W * 0.01);
        ctx.fillStyle = isEvening
          ? 'rgba(180, 200, 240, ' + clData.opacityDark + ')'
          : 'rgba(44, 36, 24, ' + clData.opacityLight + ')';
        ctx.fillRect(screenX, screenY + l * H * 0.015, lineW, H * 0.006);
      }
    }

    // Laptop glow
    var glowGrad = ctx.createRadialGradient(lapX + lapW / 2, lapY + lapH / 2, 0, lapX + lapW / 2, lapY + lapH / 2, lapW);
    glowGrad.addColorStop(0, laptopGlow);
    glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(lapX - lapW, lapY - lapH, lapW * 3, lapH * 3);

    // Person (simplified silhouette)
    var px = deskX + deskW * 0.2;
    var py = deskY + deskH * 0.5;

    // Body
    ctx.fillStyle = personColor;
    ctx.beginPath();
    ctx.ellipse(px + W * 0.03, py + H * 0.05, W * 0.04, H * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = personHead;
    ctx.beginPath();
    ctx.arc(px + W * 0.03, py - H * 0.06, W * 0.018, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = isEvening ? '#2a2520' : '#6b5e4c';
    ctx.beginPath();
    ctx.arc(px + W * 0.03, py - H * 0.07, W * 0.018, Math.PI, Math.PI * 2);
    ctx.fill();

    // Arm reaching to laptop
    ctx.strokeStyle = personColor;
    ctx.lineWidth = W * 0.008;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px + W * 0.055, py + H * 0.01);
    ctx.quadraticCurveTo(px + W * 0.08, py - H * 0.01, px + W * 0.1, py - H * 0.03);
    ctx.stroke();

    // Small plant on desk
    var plantX = deskX + deskW * 0.85;
    var plantY = deskY;
    ctx.fillStyle = isEvening ? '#3a3520' : '#8b9a6a';
    ctx.beginPath();
    ctx.ellipse(plantX, plantY - H * 0.025, W * 0.008, H * 0.018, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isEvening ? '#4a3528' : '#a08060';
    ctx.fillRect(plantX - W * 0.005, plantY - H * 0.008, W * 0.01, H * 0.01);

    // Floating dust particles
    for (var d = 0; d < dustParticles.length; d++) {
      var dp = dustParticles[d];
      dp.y -= dp.speed;
      dp.x += dp.drift + Math.sin(time + dp.phase) * 0.00005;
      if (dp.y < -0.05) { dp.y = 0.85; dp.x = Math.random() * 1.2 - 0.1; }
      if (dp.x < -0.1) dp.x = 1.1;
      if (dp.x > 1.1) dp.x = -0.1;

      var dustOp = dp.opacity * (0.5 + Math.sin(time * 1.5 + dp.phase) * 0.5);
      ctx.fillStyle = isEvening
        ? 'rgba(200, 180, 140, ' + dustOp + ')'
        : 'rgba(200, 180, 140, ' + dustOp + ')';
      ctx.beginPath();
      ctx.arc(dp.x * W, dp.y * H, dp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ═══════════════════════════════════════
  // GSAP SCROLL-DRIVEN ZOOM
  // ═══════════════════════════════════════
  var portfolio = document.getElementById('portfolio');
  var sceneWrapper = document.getElementById('scene-wrapper');
  var sceneOverlay = document.getElementById('scene-overlay');
  var scrollIndicator = document.getElementById('scroll-indicator');

  function initScene() {
    gsap.registerPlugin(ScrollTrigger);

    // Animate scene headline
    gsap.to('.scene-line', {
      opacity: 1, y: 0, duration: 1, stagger: 0.15,
      delay: 0.3, ease: 'power3.out'
    });

    // Scroll-triggered zoom
    ScrollTrigger.create({
      trigger: sceneWrapper,
      start: 'top top',
      end: '+=3000',
      pin: true,
      scrub: 1,
      onUpdate: function(self) {
        zoomProgress = self.progress;

        // Fade out overlay as we zoom
        if (sceneOverlay) {
          sceneOverlay.style.opacity = Math.max(0, 1 - self.progress * 3);
        }

        // Transition to portfolio
        if (self.progress > 0.85) {
          var portfolioProgress = (self.progress - 0.85) / 0.15;
          portfolio.style.opacity = portfolioProgress;
          portfolio.style.transform = 'scale(' + (0.95 + portfolioProgress * 0.05) + ')';
          if (portfolioProgress > 0.5) {
            portfolio.classList.add('active');
          }
        } else {
          portfolio.style.opacity = 0;
          portfolio.style.transform = 'scale(0.95)';
          portfolio.classList.remove('active');
        }

        // Hide scene when portfolio is active
        if (self.progress > 0.95) {
          sceneWrapper.classList.add('hidden');
        } else {
          sceneWrapper.classList.remove('hidden');
        }
      }
    });

    // Scroll indicator animation
    if (scrollIndicator) {
      gsap.to(scrollIndicator, {
        scrollTrigger: {
          trigger: '.section-intro',
          start: 'top 80%',
        },
        opacity: 0, duration: 0.5
      });
    }

    // Section reveal animations
    gsap.utils.toArray('.section-label, .section-heading, .about-text p, .service-card, .contact-form').forEach(function(el) {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0, y: 30, duration: 0.8, ease: 'power3.out'
      });
    });

    // Intro headline
    gsap.from('.intro-headline', {
      scrollTrigger: {
        trigger: '.section-intro',
        start: 'top 70%',
      },
      opacity: 0, x: -40, duration: 1, ease: 'power3.out'
    });

    gsap.from('.intro-tagline', {
      scrollTrigger: {
        trigger: '.section-intro',
        start: 'top 60%',
      },
      opacity: 0, y: 20, duration: 0.8, delay: 0.2, ease: 'power3.out'
    });

    // Start render loop
    requestAnimationFrame(renderLoop);
  }

  function renderLoop() {
    drawScene();
    requestAnimationFrame(renderLoop);
  }

  // ═══════════════════════════════════════
  // NAVIGATION SCROLL STATE
  // ═══════════════════════════════════════
  var nav = document.getElementById('nav');
  var scrollProgress = document.getElementById('scroll-progress');

  window.addEventListener('scroll', function() {
    var sy = window.scrollY;
    var docH = document.documentElement.scrollHeight - window.innerHeight;

    // Nav background
    if (sy > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    // Scroll progress bar (based on scene scroll only)
    if (scrollProgress) {
      var maxScroll = sceneWrapper ? sceneWrapper.offsetTop + 3000 : docH;
      var progress = Math.min(sy / maxScroll, 1);
      scrollProgress.style.width = (progress * 100) + '%';
    }
  }, { passive: true });

  // ═══════════════════════════════════════
  // MAGNETIC HOVER EFFECT
  // ═══════════════════════════════════════
  var magneticEls = document.querySelectorAll('[data-magnetic]');

  magneticEls.forEach(function(el) {
    el.addEventListener('mousemove', function(e) {
      var rect = el.getBoundingClientRect();
      var x = e.clientX - rect.left - rect.width / 2;
      var y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = 'translate(' + (x * 0.2) + 'px, ' + (y * 0.2) + 'px)';
    });

    el.addEventListener('mouseleave', function() {
      el.style.transform = 'translate(0, 0)';
    });
  });

  // ═══════════════════════════════════════
  // SERVICE CARDS TILT
  // ═══════════════════════════════════════
  var serviceCards = document.querySelectorAll('.service-card');

  serviceCards.forEach(function(card) {
    card.addEventListener('mousemove', function(e) {
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = 'translateY(-2px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 4) + 'deg)';
    });

    card.addEventListener('mouseleave', function() {
      card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
    });
  });

  // ═══════════════════════════════════════
  // CAROUSEL
  // ═══════════════════════════════════════
  var carouselCards = document.querySelectorAll('.carousel-card');
  var dots = document.querySelectorAll('.carousel-dot');
  var prevBtn = document.querySelector('.carousel-prev');
  var nextBtn = document.querySelector('.carousel-next');
  var currentSlide = 0;

  function goToSlide(index) {
    carouselCards[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    currentSlide = (index + carouselCards.length) % carouselCards.length;
    carouselCards[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  }

  if (prevBtn) prevBtn.addEventListener('click', function() { goToSlide(currentSlide - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function() { goToSlide(currentSlide + 1); });
  dots.forEach(function(dot, i) {
    dot.addEventListener('click', function() { goToSlide(i); });
  });

  // ═══════════════════════════════════════
  // CONTACT MADLIBS
  // ═══════════════════════════════════════
  var madlibsName = document.getElementById('madlibs-name');
  var madlibsType = document.getElementById('madlibs-type');
  var madlibsEmail = document.getElementById('madlibs-email');
  var madlibsFilled = document.getElementById('madlibs-filled');
  var contactSubmit = document.getElementById('contact-submit');

  function updateMadlibs() {
    var name = madlibsName.textContent.trim();
    var type = madlibsType.textContent.trim();
    var email = madlibsEmail.textContent.trim();
    var parts = [];
    if (name) parts.push(name);
    if (type) parts.push(type);
    if (email) parts.push(email);
    if (madlibsFilled) {
      madlibsFilled.textContent = parts.length > 0 ? 'Preview: ' + parts.join(' / ') : '';
    }
  }

  if (madlibsName) madlibsName.addEventListener('input', updateMadlibs);
  if (madlibsType) madlibsType.addEventListener('input', updateMadlibs);
  if (madlibsEmail) madlibsEmail.addEventListener('input', updateMadlibs);

  if (contactSubmit) {
    contactSubmit.addEventListener('click', function() {
      var name = madlibsName.textContent.trim();
      var type = madlibsType.textContent.trim();
      var email = madlibsEmail.textContent.trim();
      if (name && type && email) {
        contactSubmit.textContent = 'Message Sent!';
        contactSubmit.style.background = '#8b9a6a';
        setTimeout(function() {
          contactSubmit.textContent = 'Send Message';
          contactSubmit.style.background = '';
          madlibsName.textContent = '';
          madlibsType.textContent = '';
          madlibsEmail.textContent = '';
          madlibsFilled.textContent = '';
        }, 2000);
      }
    });
  }

  // ═══════════════════════════════════════
  // TIME OF DAY TOGGLE (Easter Egg)
  // ═══════════════════════════════════════
  var timeToggle = document.getElementById('time-toggle');
  var timeIcon = document.getElementById('time-icon');

  if (timeToggle) {
    timeToggle.addEventListener('click', function() {
      document.body.classList.toggle('evening');
      if (document.body.classList.contains('evening')) {
        timeIcon.textContent = '\u263E'; // moon
      } else {
        timeIcon.textContent = '\u2600'; // sun
      }
    });
  }

  // ═══════════════════════════════════════
  // FOOTER YEAR
  // ═══════════════════════════════════════
  var footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  // ═══════════════════════════════════════
  // SMOOTH ANCHOR SCROLLING
  // ═══════════════════════════════════════
  document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
      var target = this.getAttribute('href');
      if (target === '#') return;
      var el = document.querySelector(target);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();
