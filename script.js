(function () {
  'use strict';

  /* ============================================================
     Footer year
     ============================================================ */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================================================
     Mobile nav toggle
     ============================================================ */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  function closeNav() {
    navToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mainNav.classList.toggle('is-open');
    });

    // Close nav when a link is tapped (mobile)
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    // Close nav on outside click
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('is-open')) return;
      var isClickInsideNav = mainNav.contains(e.target) || navToggle.contains(e.target);
      if (!isClickInsideNav) closeNav();
    });

    // Close nav on escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ============================================================
     Header shadow/opacity on scroll
     ============================================================ */
  var header = document.getElementById('siteHeader');
  var lastScrollY = window.scrollY;

  function onScroll() {
    if (!header) return;
    if (window.scrollY > 12) {
      header.style.boxShadow = '0 4px 24px rgba(22,48,47,0.08)';
    } else {
      header.style.boxShadow = 'none';
    }
    lastScrollY = window.scrollY;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ============================================================
     Scroll-reveal animation (IntersectionObserver)
     ============================================================ */
  var revealTargets = document.querySelectorAll(
    '.listing-card, .service-card, .step, .about-media, .about-copy, .contact-card'
  );

  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = 'opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1)';
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = (i % 3) * 90;
            setTimeout(function () {
              el.style.opacity = '1';
              el.style.transform = 'translateY(0)';
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ============================================================
     Booking Modal
     ============================================================ */
  var modal = document.getElementById('bookingModal');
  var modalClose = document.getElementById('modalClose');
  var modalDone = document.getElementById('modalDone');
  var bookingForm = document.getElementById('bookingForm');
  var modalFormView = document.getElementById('modalFormView');
  var modalSuccessView = document.getElementById('modalSuccessView');
  var successSummary = document.getElementById('successSummary');
  var propertyInterestInput = document.getElementById('propertyInterest');

  var lastFocusedElement = null;

  function openModal(triggerBtn) {
    if (!modal) return;
    lastFocusedElement = document.activeElement;

    // Pre-fill property of interest if the trigger had data-property
    if (triggerBtn && triggerBtn.dataset && triggerBtn.dataset.property && propertyInterestInput) {
      propertyInterestInput.value = triggerBtn.dataset.property;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Reset to form view in case it was left on success
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;

    // Focus first field shortly after transition starts
    setTimeout(function () {
      var firstField = modal.querySelector('#fullName');
      if (firstField) firstField.focus();
    }, 120);

    // Set min date to today
    var dateInput = document.getElementById('apptDate');
    if (dateInput) {
      var today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  // Open modal from any trigger with data-open-modal="bookingModal"
  document.querySelectorAll('[data-open-modal="bookingModal"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalDone) modalDone.addEventListener('click', closeModal);

  // Close on overlay click (but not when clicking inside the modal card)
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
  }

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Basic focus trap within modal
  if (modal) {
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var focusable = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ============================================================
     Form validation + fake submit
     ============================================================ */
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    // Accept digits, spaces, +, -, ( ) — require at least 7 digits
    var digitCount = (value.match(/\d/g) || []).length;
    return digitCount >= 7;
  }

  function setFieldError(fieldEl, hasError) {
    var wrapper = fieldEl.closest('.field');
    if (!wrapper) return;
    wrapper.classList.toggle('has-error', hasError);
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var fullName = document.getElementById('fullName');
      var phone = document.getElementById('phone');
      var email = document.getElementById('email');
      var apptDate = document.getElementById('apptDate');
      var apptTime = document.getElementById('apptTime');
      var serviceType = document.getElementById('serviceType');

      var valid = true;

      // Full name
      if (!fullName.value.trim()) {
        setFieldError(fullName, true);
        valid = false;
      } else {
        setFieldError(fullName, false);
      }

      // Phone
      if (!phone.value.trim() || !isValidPhone(phone.value)) {
        setFieldError(phone, true);
        valid = false;
      } else {
        setFieldError(phone, false);
      }

      // Email (optional, but must be valid if filled)
      if (email.value.trim() && !isValidEmail(email.value.trim())) {
        setFieldError(email, true);
        valid = false;
      } else {
        setFieldError(email, false);
      }

      // Date
      if (!apptDate.value) {
        setFieldError(apptDate, true);
        valid = false;
      } else {
        setFieldError(apptDate, false);
      }

      // Time
      if (!apptTime.value) {
        setFieldError(apptTime, true);
        valid = false;
      } else {
        setFieldError(apptTime, false);
      }

      // Service type
      if (!serviceType.value) {
        setFieldError(serviceType, true);
        valid = false;
      } else {
        setFieldError(serviceType, false);
      }

      if (!valid) {
        var firstError = bookingForm.querySelector('.has-error input, .has-error select, .has-error textarea');
        if (firstError) firstError.focus();
        return;
      }

      // "Submit" — in a real deployment this would POST to a server.
      // Here we build a friendly confirmation summary from the entered data.
      var dateObj = new Date(apptDate.value + 'T00:00:00');
      var formattedDate = dateObj.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      successSummary.textContent =
        'Thanks, ' + fullName.value.trim().split(' ')[0] + '. We\'ve noted your request for ' +
        serviceType.value.toLowerCase() + ' on ' + formattedDate + ' at ' + apptTime.value +
        '. Our team will call ' + phone.value.trim() + ' shortly to confirm.';

      modalFormView.hidden = true;
      modalSuccessView.hidden = false;

      // Move focus to success heading for screen readers
      var successHeading = modalSuccessView.querySelector('h3');
      if (successHeading) {
        successHeading.setAttribute('tabindex', '-1');
        successHeading.focus();
      }

      bookingForm.reset();
    });

    // Clear error state as user corrects a field
    bookingForm.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('input', function () {
        setFieldError(el, false);
      });
      el.addEventListener('change', function () {
        setFieldError(el, false);
      });
    });
  }

})();
