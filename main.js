/* ═══════════════════════════════════════════════════════════
   KANCHANA TANJORE ART GALLERY — MAIN JAVASCRIPT
═══════════════════════════════════════════════════════════ */

'use strict';

/* ── Utility ── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ══════════════════════════════════════════════════════════
   CURSOR GLOW
══════════════════════════════════════════════════════════ */
(function initCursorGlow() {
  const glow = qs('#cursorGlow');
  if (!glow || window.matchMedia('(pointer: coarse)').matches) {
    if (glow) glow.style.display = 'none';
    return;
  }

  let mouseX = 0, mouseY = 0;
  let currentX = 0, currentY = 0;
  let rafId = null;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animate() {
    currentX += (mouseX - currentX) * 0.12;
    currentY += (mouseY - currentY) * 0.12;
    glow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
    rafId = requestAnimationFrame(animate);
  }

  animate();
})();

/* ══════════════════════════════════════════════════════════
   NAVBAR — SCROLL + MOBILE TOGGLE
══════════════════════════════════════════════════════════ */
(function initNavbar() {
  const navbar    = qs('#navbar');
  const toggle    = qs('#navToggle');
  const navLinks  = qs('#navLinks');
  const links     = qsa('.nav-link');

  // Scroll state
  let lastScroll = 0;
  let ticking    = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 40);
        lastScroll = scrollY;
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  toggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('mobile-open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('mobile-open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });

  // Active link on scroll
  const sections = qsa('section[id]');

  function updateActiveLink() {
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = qs(`.nav-link[href="#${id}"]`);
      if (link) {
        link.classList.toggle('active', scrollPos >= top && scrollPos < top + height);
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
})();

/* ══════════════════════════════════════════════════════════
   SCROLL REVEAL
══════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  const elements = qsa('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseInt(el.dataset.delay || 0, 10);

        setTimeout(() => {
          el.classList.add('visible');
        }, delay);

        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -48px 0px'
  });

  elements.forEach(el => observer.observe(el));
})();

/* ══════════════════════════════════════════════════════════
   LIGHTBOX
══════════════════════════════════════════════════════════ */
(function initLightbox() {
  const lightbox      = qs('#lightbox');
  const lightboxImg   = qs('#lightboxImg');
  const lightboxCap   = qs('#lightboxCaption');
  const closeBtn      = qs('#lightboxClose');
  const prevBtn       = qs('#lightboxPrev');
  const nextBtn       = qs('#lightboxNext');
  const galleryItems  = qsa('.gallery-item');

  let currentIndex = 0;
  let images = [];

  // Build image array from gallery
  galleryItems.forEach((item, i) => {
    const img     = item.querySelector('img');
    const caption = item.querySelector('.gallery-item-overlay span');
    images.push({
      src:     img ? img.src : '',
      alt:     img ? img.alt : '',
      caption: caption ? caption.textContent : ''
    });
  });

  function openLightbox(index) {
    currentIndex = index;
    showImage(currentIndex);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function showImage(index) {
    if (!images[index]) return;
    lightboxImg.style.opacity = '0';
    lightboxImg.style.transform = 'scale(0.97)';

    setTimeout(() => {
      lightboxImg.src = images[index].src;
      lightboxImg.alt = images[index].alt;
      lightboxCap.textContent = images[index].caption;

      lightboxImg.style.transition = 'opacity 0.35s, transform 0.35s';
      lightboxImg.style.opacity    = '1';
      lightboxImg.style.transform  = 'scale(1)';
    }, 150);
  }

  function goPrev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    showImage(currentIndex);
  }

  function goNext() {
    currentIndex = (currentIndex + 1) % images.length;
    showImage(currentIndex);
  }

  // Open on gallery item click
  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.style.cursor = 'zoom-in';
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);

  // Click outside to close
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  goPrev();
    if (e.key === 'ArrowRight') goNext();
  });

  // Touch swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goNext() : goPrev();
    }
  }, { passive: true });
})();

/* ══════════════════════════════════════════════════════════
   INQUIRY FORM
══════════════════════════════════════════════════════════ */
(function initForm() {
  const form    = qs('#inquiryForm');
  const success = qs('#formSuccess');

  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    // Basic validation
    const required = qsa('[required]', form);
    let valid = true;

    required.forEach(field => {
      field.style.borderColor = '';
      if (!field.value.trim()) {
        field.style.borderColor = '#c0392b';
        valid = false;
      }
    });

    if (!valid) {
      const firstInvalid = form.querySelector('[required]:invalid, [style*="c0392b"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulate submission
    const submitBtn = form.querySelector('.form-submit');
    submitBtn.innerHTML = '<span>Sending…</span> <i class="fa-solid fa-spinner fa-spin"></i>';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.reset();
      submitBtn.style.display = 'none';
      success.classList.add('show');

      // Reset after 6 seconds
      setTimeout(() => {
        success.classList.remove('show');
        submitBtn.style.display = '';
        submitBtn.innerHTML = '<span>Send Inquiry</span> <i class="fa-solid fa-paper-plane"></i>';
        submitBtn.disabled = false;
      }, 6000);
    }, 1600);
  });

  // Remove error highlight on input
  qsa('input, select, textarea', form).forEach(field => {
    field.addEventListener('input', () => {
      field.style.borderColor = '';
    });
  });
})();

/* ══════════════════════════════════════════════════════════
   BACK TO TOP
══════════════════════════════════════════════════════════ */
(function initBackToTop() {
  const btn = qs('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ══════════════════════════════════════════════════════════
   SMOOTH SCROLL FOR ANCHOR LINKS
══════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = qs(href);
      if (!target) return;

      e.preventDefault();
      const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 80;
      const top    = target.getBoundingClientRect().top + window.scrollY - navH;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ══════════════════════════════════════════════════════════
   PARALLAX — Hero panels subtle scroll effect
══════════════════════════════════════════════════════════ */
(function initParallax() {
  const panels = qsa('.artwork-panel img');
  if (!panels.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        panels.forEach((img, i) => {
          const speed  = 0.04 + i * 0.015;
          const offset = scrollY * speed;
          img.style.transform = `translateY(${offset}px) scale(1.08)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ══════════════════════════════════════════════════════════
   MARQUEE — Pause on hover
══════════════════════════════════════════════════════════ */
(function initMarquee() {
  const track = qs('.marquee-track');
  if (!track) return;

  track.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });

  track.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
})();

/* ══════════════════════════════════════════════════════════
   GALLERY ITEMS — Tilt on Hover (desktop only)
══════════════════════════════════════════════════════════ */
(function initTiltEffect() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = qsa('.art-card, .testi-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const rotX   = ((y - cy) / cy) * -3;
      const rotY   = ((x - cx) / cx) *  3;

      card.style.transform    = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
      card.style.transition   = 'transform 0.1s';
      card.style.willChange   = 'transform';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      card.style.willChange = '';
    });
  });
})();

/* ══════════════════════════════════════════════════════════
   COUNT-UP ANIMATION — Hero stats
══════════════════════════════════════════════════════════ */
(function initCountUp() {
  const statNums = qsa('.stat-num');
  if (!statNums.length) return;

  const targets = [2400, 38, 64];
  let animated  = false;

  function countUp(el, target, duration) {
    const startTime  = performance.now();
    const suffix     = el.innerHTML.includes('<sup>') ? '<sup>+</sup>' : '';
    const isPlus     = el.innerHTML.includes('+');

    function tick(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      const value    = Math.round(eased * target);

      el.innerHTML = value.toLocaleString() + (isPlus ? '<sup>+</sup>' : '');

      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;
      statNums.forEach((el, i) => {
        countUp(el, targets[i], 1800);
      });
    }
  }, { threshold: 0.5 });

  const heroStats = qs('.hero-stats');
  if (heroStats) observer.observe(heroStats);
})();

/* ══════════════════════════════════════════════════════════
   GOLD PARTICLE EFFECT — Hero section
══════════════════════════════════════════════════════════ */
(function initGoldParticles() {
  const hero = qs('.hero');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const canvas  = document.createElement('canvas');
  const ctx     = canvas.getContext('2d');

  canvas.style.cssText = `
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    opacity: 0.45;
  `;

  hero.appendChild(canvas);

  let W, H, particles;

  function resize() {
    W = canvas.width  = hero.offsetWidth;
    H = canvas.height = hero.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }

    reset(initial = false) {
      this.x    = Math.random() * W;
      this.y    = initial ? Math.random() * H : H + 10;
      this.size = Math.random() * 1.5 + 0.4;
      this.vx   = (Math.random() - 0.5) * 0.3;
      this.vy   = -(Math.random() * 0.5 + 0.2);
      this.alpha = 0;
      this.maxAlpha = Math.random() * 0.5 + 0.15;
      this.phase  = Math.random() * Math.PI * 2;
      this.life   = 0;
      this.maxLife = Math.random() * 300 + 200;
    }

    update() {
      this.life++;
      this.x += this.vx + Math.sin(this.life * 0.02 + this.phase) * 0.2;
      this.y += this.vy;

      const lifeRatio = this.life / this.maxLife;
      if (lifeRatio < 0.2) {
        this.alpha = (lifeRatio / 0.2) * this.maxAlpha;
      } else if (lifeRatio > 0.7) {
        this.alpha = ((1 - lifeRatio) / 0.3) * this.maxAlpha;
      } else {
        this.alpha = this.maxAlpha;
      }

      if (this.life >= this.maxLife || this.y < -10) this.reset();
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = '#c9954a';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: 55 }, () => new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize, { passive: true });

  init();
  animate();
})();

/* ══════════════════════════════════════════════════════════
   CATEGORY CARDS — Mouse parallax on desktop
══════════════════════════════════════════════════════════ */
(function initCatParallax() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const catCards = qsa('.cat-card');

  catCards.forEach(card => {
    const img = card.querySelector('.cat-image img');
    if (!img) return;

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x    = (e.clientX - rect.left) / rect.width  - 0.5;
      const y    = (e.clientY - rect.top)  / rect.height - 0.5;
      img.style.transform    = `scale(1.12) translate(${x * 14}px, ${y * 10}px)`;
      img.style.transition   = 'transform 0.15s ease';
    });

    card.addEventListener('mouseleave', () => {
      img.style.transform  = 'scale(1)';
      img.style.transition = 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    });
  });
})();

/* ══════════════════════════════════════════════════════════
   PROCESS STEPS — Number highlight on scroll
══════════════════════════════════════════════════════════ */
(function initProcessHighlight() {
  const steps = qsa('.process-step');
  if (!steps.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const num = entry.target.querySelector('.process-num');
      if (!num) return;
      if (entry.isIntersecting) {
        num.style.opacity = '1';
        num.style.transition = 'opacity 0.6s ease, color 0.6s ease';
        num.style.color = 'var(--gold-light)';
      } else {
        num.style.opacity = '0.2';
        num.style.color   = 'var(--gold)';
      }
    });
  }, { threshold: 0.5 });

  steps.forEach(step => observer.observe(step));
})();

/* ══════════════════════════════════════════════════════════
   GOLD ORNAMENT LINE — dynamic resize
══════════════════════════════════════════════════════════ */
(function initOrnamentLines() {
  // Nothing to do — CSS handles it.
  // Placeholder for future ornament SVG injection if needed.
})();

/* ══════════════════════════════════════════════════════════
   IMAGE LAZY LOADING — Progressive enhancement
══════════════════════════════════════════════════════════ */
(function initLazyImages() {
  const imgs = qsa('img[src]');

  if ('loading' in HTMLImageElement.prototype) {
    imgs.forEach(img => {
      if (!img.closest('.hero-artwork-grid') && !img.closest('.about-img-main')) {
        img.loading = 'lazy';
      }
    });
    return;
  }

  // Fallback for older browsers
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  imgs.forEach(img => {
    if (!img.closest('.hero') && !img.closest('.about-img-main')) {
      observer.observe(img);
    }
  });
})();

/* ══════════════════════════════════════════════════════════
   PRELOADER (optional enhancement)
══════════════════════════════════════════════════════════ */
(function initPageLoad() {
  document.documentElement.classList.add('js-loaded');

  window.addEventListener('load', () => {
    document.documentElement.classList.add('fully-loaded');
  });
})();
