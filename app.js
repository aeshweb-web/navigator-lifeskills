/* ==========================================================================
   Navigator Life Skills — Interactive Application Logic (Final Enhanced)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. PAGE LOAD PROGRESS BAR
     ========================================================================== */
  const progressBar = document.getElementById('progress-bar');

  const updateProgressBar = () => {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const progress   = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = Math.min(progress, 100) + '%';
  };

  window.addEventListener('scroll', updateProgressBar, { passive: true });


  /* ==========================================================================
     2. STICKY HEADER SCROLL EFFECT
     ========================================================================== */
  const header = document.getElementById('main-header');

  const handleHeaderScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  };

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();


  /* ==========================================================================
     3. MOBILE NAVIGATION — HAMBURGER + BACKDROP
     ========================================================================== */
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu      = document.getElementById('nav-menu');
  const navBackdrop  = document.getElementById('nav-backdrop');
  const navLinks     = document.querySelectorAll('.nav-link');

  const openMobileMenu = () => {
    mobileToggle.classList.add('active');
    navMenu.classList.add('active');
    navBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
    mobileToggle.setAttribute('aria-expanded', 'true');
  };

  const closeMobileMenu = () => {
    mobileToggle.classList.remove('active');
    navMenu.classList.remove('active');
    navBackdrop.classList.remove('active');
    document.body.style.overflow = '';
    mobileToggle.setAttribute('aria-expanded', 'false');
  };

  mobileToggle.addEventListener('click', () => {
    navMenu.classList.contains('active') ? closeMobileMenu() : openMobileMenu();
  });

  // Close when clicking a nav link
  navLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

  // Close when clicking the backdrop
  navBackdrop.addEventListener('click', closeMobileMenu);

  // Close on resize above mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMobileMenu();
  });


  /* ==========================================================================
     4. SCROLL SPY — ACTIVE NAV LINK HIGHLIGHTING
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');

  const runScrollSpy = () => {
    const scrollPos = window.scrollY + 130;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', runScrollSpy, { passive: true });
  runScrollSpy();


  /* ==========================================================================
     5. SCROLL REVEAL ANIMATIONS — INTERSECTION OBSERVER
     ========================================================================== */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));


  /* ==========================================================================
     6. SCROLL-TO-TOP BUTTON
     ========================================================================== */
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ==========================================================================
     7. ANIMATED NUMBER COUNTERS — Global Impact Section
     ========================================================================== */
  const metricNums = document.querySelectorAll('.metric-num');

  const parseTarget = (text) => {
    // Extract leading numeric value, ignoring suffixes like K+, %, +
    const match = text.replace(/,/g, '').match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  };

  const getSuffix = (text) => text.replace(/[\d,.]/g, '').trim();

  const animateCounter = (el) => {
    const original  = el.textContent.trim();
    const target    = parseTarget(original);
    const suffix    = getSuffix(original);
    const duration  = 1800; // ms
    const startTime = performance.now();

    const step = (now) => {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.floor(eased * target);

      el.textContent = current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = original; // Ensure exact final value
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  metricNums.forEach(num => counterObserver.observe(num));


  /* ==========================================================================
     8. PRICING MONTHLY / ANNUAL TOGGLE
     ========================================================================== */
  const billingToggle = document.getElementById('billing-toggle');
  const priceEls      = document.querySelectorAll('.price');

  billingToggle.addEventListener('change', function () {
    const isAnnual = this.checked;

    priceEls.forEach(el => {
      el.style.opacity   = '0';
      el.style.transform = 'translateY(-10px)';

      setTimeout(() => {
        el.textContent     = isAnnual ? el.dataset.annual : el.dataset.monthly;
        el.style.opacity   = '1';
        el.style.transform = 'translateY(0)';
      }, 200);
    });
  });


  /* ==========================================================================
     9. TESTIMONIALS SLIDER — AUTO-PLAY + KEYBOARD NAVIGATION
     ========================================================================== */
  const slides      = document.querySelectorAll('.testimonial-slide');
  const prevBtn     = document.getElementById('prev-testimonial');
  const nextBtn     = document.getElementById('next-testimonial');
  const dotsWrapper = document.getElementById('slider-dots');
  const sliderEl    = document.getElementById('testimonials-slider');

  let current       = 0;
  let autoInterval;
  const AUTO_DELAY  = 6000;

  // Dynamically compute slider height from tallest slide
  const calibrateSliderHeight = () => {
    // Temporarily make all slides visible to measure
    slides.forEach(s => {
      s.style.visibility = 'hidden';
      s.style.opacity    = '1';
      s.style.position   = 'relative';
    });
    const maxH = Math.max(...Array.from(slides).map(s => s.offsetHeight));
    slides.forEach(s => {
      s.style.visibility = '';
      s.style.opacity    = '';
      s.style.position   = '';
    });
    sliderEl.style.minHeight = maxH + 'px';
  };

  calibrateSliderHeight();
  window.addEventListener('resize', calibrateSliderHeight);

  const updateDots = () => {
    dotsWrapper.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  };

  const goTo = (index) => {
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;
    current = index;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    updateDots();
  };

  const startAuto = () => { autoInterval = setInterval(() => goTo(current + 1), AUTO_DELAY); };
  const stopAuto  = () => clearInterval(autoInterval);

  nextBtn.addEventListener('click', () => { goTo(current + 1); stopAuto(); startAuto(); });
  prevBtn.addEventListener('click', () => { goTo(current - 1); stopAuto(); startAuto(); });

  dotsWrapper.addEventListener('click', e => {
    if (e.target.classList.contains('dot')) {
      goTo(parseInt(e.target.dataset.index, 10));
      stopAuto(); startAuto();
    }
  });

  // Pause on hover
  const sliderWrapper = document.querySelector('.testimonials-slider-wrapper');
  sliderWrapper.addEventListener('mouseenter', stopAuto);
  sliderWrapper.addEventListener('mouseleave', startAuto);

  // Keyboard support (left/right arrows when slider is focused)
  sliderWrapper.setAttribute('tabindex', '0');
  sliderWrapper.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { goTo(current + 1); stopAuto(); startAuto(); }
    if (e.key === 'ArrowLeft')  { goTo(current - 1); stopAuto(); startAuto(); }
  });

  startAuto();


  /* ==========================================================================
     10. FAQ ACCORDION — SMOOTH HEIGHT + KEYBOARD ACCESSIBILITY
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const panel   = item.querySelector('.faq-panel');

    const close = (it) => {
      it.classList.remove('open');
      it.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
      it.querySelector('.faq-panel').style.maxHeight = '0px';
    };

    const open = (it) => {
      it.classList.add('open');
      it.querySelector('.faq-trigger').setAttribute('aria-expanded', 'true');
      it.querySelector('.faq-panel').style.maxHeight =
        it.querySelector('.faq-panel').scrollHeight + 'px';
    };

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all others
      faqItems.forEach(other => { if (other !== item) close(other); });
      isOpen ? close(item) : open(item);
    });

    // Keyboard: Space and Enter both trigger click
    trigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger.click();
      }
    });
  });


  /* ==========================================================================
     11. CONTACT FORM — VALIDATED SUBMISSION
     ========================================================================== */
  const contactForm    = document.getElementById('contact-form');
  const formFeedback   = document.getElementById('form-feedback');

  // Simple email format validator
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    // Read values before async
    const fullname = document.getElementById('fullname').value.trim();
    const email    = document.getElementById('email').value.trim();
    const phone    = document.getElementById('phone').value.trim();
    const message  = document.getElementById('message').value.trim();

    // Reset feedback
    formFeedback.textContent = '';
    formFeedback.className   = 'form-feedback';

    // Client-side validation
    if (!fullname || !email || !phone || !message) {
      formFeedback.textContent = 'Please fill in all required fields.';
      formFeedback.classList.add('error');
      return;
    }

    if (!isValidEmail(email)) {
      formFeedback.textContent = 'Please enter a valid email address.';
      formFeedback.classList.add('error');
      return;
    }

    const submitBtn  = contactForm.querySelector('button[type="submit"]');
    const origLabel  = submitBtn.textContent;
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled    = true;

    setTimeout(() => {
      formFeedback.textContent = `Thank you, ${fullname}! Our advisors will be in touch shortly.`;
      formFeedback.classList.add('success');
      contactForm.reset();
      submitBtn.textContent = origLabel;
      submitBtn.disabled    = false;
    }, 1500);
  });


  /* ==========================================================================
     12. NEWSLETTER FORM
     ========================================================================== */
  const newsletterForm     = document.getElementById('newsletter-form');
  const newsletterFeedback = document.getElementById('newsletter-feedback');

  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();

    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const emailVal   = emailInput.value.trim();

    newsletterFeedback.textContent = '';
    newsletterFeedback.className   = 'newsletter-feedback';

    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      newsletterFeedback.textContent = 'Please enter a valid email.';
      newsletterFeedback.classList.add('error');
      return;
    }

    const btn = newsletterForm.querySelector('button');
    btn.disabled = true;

    setTimeout(() => {
      newsletterFeedback.textContent = '✓ Subscribed successfully!';
      newsletterFeedback.classList.add('success');
      newsletterForm.reset();
      btn.disabled = false;
    }, 1000);
  });

  /* ==========================================================================
     13. PREMIUM CUSTOM CURSOR & MAGNETIC MOUSE EFFECT
     ========================================================================== */
  const cursorDot     = document.getElementById('cursor-dot');
  const cursorOutline = document.getElementById('cursor-outline');

  if (cursorDot && cursorOutline && window.innerWidth > 1024) {
    let mouseX = 0, mouseY = 0;
    let dotX = 0, dotY = 0;
    let outlineX = 0, outlineY = 0;
    let isVisible = false;

    // Smooth physics (lerp speeds)
    const dotSpeed     = 0.3;
    const outlineSpeed = 0.15;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        cursorDot.classList.add('visible');
        cursorOutline.classList.add('visible');
      }
    });

    window.addEventListener('mouseout', () => {
      isVisible = false;
      cursorDot.classList.remove('visible');
      cursorOutline.classList.remove('visible');
    });

    document.addEventListener('mousedown', () => {
      cursorDot.classList.add('clicked');
      cursorOutline.classList.add('clicked');
    });

    document.addEventListener('mouseup', () => {
      cursorDot.classList.remove('clicked');
      cursorOutline.classList.remove('clicked');
    });

    // Custom animation tick loop
    const tickCursor = () => {
      dotX += (mouseX - dotX) * dotSpeed;
      dotY += (mouseY - dotY) * dotSpeed;
      outlineX += (mouseX - outlineX) * outlineSpeed;
      outlineY += (mouseY - outlineY) * outlineSpeed;

      cursorDot.style.left = `${dotX}px`;
      cursorDot.style.top  = `${dotY}px`;
      cursorOutline.style.left = `${outlineX}px`;
      cursorOutline.style.top  = `${outlineY}px`;

      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);

    // Standard hover animations on interactive items
    const hoverables = document.querySelectorAll('a, button, .btn, .faq-trigger, .dot, .slider-btn, .mobile-toggle');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.classList.add('hovered');
        cursorOutline.classList.add('hovered');
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('hovered');
        cursorOutline.classList.remove('hovered');
      });
    });

    // Text caret styling on text fields
    const textInputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], textarea');
    textInputs.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.classList.add('text-mode');
        cursorOutline.classList.add('text-mode');
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.classList.remove('text-mode');
        cursorOutline.classList.remove('text-mode');
      });
    });

    // Magnetic effect for premium buttons & logo
    const magneticItems = document.querySelectorAll('.btn, .slider-btn, .social-links a, .logo');
    magneticItems.forEach(item => {
      item.addEventListener('mousemove', e => {
        const rect = item.getBoundingClientRect();
        // Mouse coordinate offset relative to the center of the bounding box
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        // Clear transitions for raw responsive tracking
        item.style.transition = 'none';
        item.style.transform  = `translate(${x * 0.15}px, ${y * 0.15}px)`;

        // Pull the cursor outer outline to center of button
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        mouseX = centerX;
        mouseY = centerY;
        cursorOutline.classList.add('magnetic-active');
      });

      item.addEventListener('mouseleave', () => {
        // Elastic rebound snapback transition
        item.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
        item.style.transform  = '';
        cursorOutline.classList.remove('magnetic-active');
      });
    });
  }

});
