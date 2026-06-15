document.addEventListener('DOMContentLoaded', () => {
  // Initialize Core Accessibility Features
  initThemeToggle();
  initMobileMenu();
  initContactForm();
  initActiveNavigation();
});

/**
 * Theme Toggle Utility (Accessible Switch Pattern)
 */
function initThemeToggle() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  // Read saved theme or system preferences
  const savedTheme = localStorage.getItem('portfolio-theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

  // Set initial state
  setTheme(initialTheme);

  // Toggle button handler
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  });
}

function setTheme(theme) {
  const themeToggle = document.getElementById('theme-toggle');
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('portfolio-theme', theme);

  if (theme === 'dark') {
    themeToggle.setAttribute('aria-checked', 'true');
    themeToggle.setAttribute('aria-label', 'Switch to light theme');
  } else {
    themeToggle.setAttribute('aria-checked', 'false');
    themeToggle.setAttribute('aria-label', 'Switch to dark theme');
  }
}

/**
 * Mobile Navigation Drawer (Keyboard trap & ARIA Management)
 */
function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const overlay = document.getElementById('menu-overlay');

  if (!menuToggle || !navMenu) return;

  // Create overlay if it doesn't exist
  let menuOverlay = overlay;
  if (!menuOverlay) {
    menuOverlay = document.createElement('div');
    menuOverlay.id = 'menu-overlay';
    menuOverlay.className = 'menu-overlay';
    navMenu.parentNode.insertBefore(menuOverlay, navMenu.nextSibling);
  }

  function openMenu() {
    menuToggle.setAttribute('aria-expanded', 'true');
    navMenu.classList.add('active');
    menuOverlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling background
    
    // Set focus to the first interactive link in the nav menu
    const firstLink = navMenu.querySelector('.nav-link');
    if (firstLink) {
      setTimeout(() => firstLink.focus(), 100);
    }

    // Add keyboard listeners for trap and esc
    document.addEventListener('keydown', handleMenuKeydown);
  }

  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('active');
    menuOverlay.classList.remove('active');
    document.body.style.overflow = '';
    
    // Return focus to menu toggle button
    menuToggle.focus();

    // Clean up keyboard listener
    document.removeEventListener('keydown', handleMenuKeydown);
  }

  function toggleMenu() {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    if (isExpanded) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  menuToggle.addEventListener('click', toggleMenu);
  menuOverlay.addEventListener('click', closeMenu);

  // Focus Trapping and Close on Escape
  function handleMenuKeydown(e) {
    const isEsc = e.key === 'Escape' || e.keyCode === 27;
    const isTab = e.key === 'Tab' || e.keyCode === 9;

    if (isEsc) {
      closeMenu();
      return;
    }

    if (isTab) {
      // Find all focusable elements inside the menu (including the toggle button, since it is outside the menu but acts as part of the loop)
      const focusableSelectors = 'a, button, [tabindex="0"]';
      const menuFocusables = Array.from(navMenu.querySelectorAll(focusableSelectors));
      // Include the close button/toggle in loop if mobile layout
      const focusables = [menuToggle, ...menuFocusables];
      
      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];

      if (e.shiftKey) { // Tab backwards
        if (document.activeElement === firstFocusable) {
          lastFocusable.focus();
          e.preventDefault();
        }
      } else { // Tab forwards
        if (document.activeElement === lastFocusable) {
          firstFocusable.focus();
          e.preventDefault();
        }
      }
    }
  }

  // Handle Resize: If screen expands past mobile breakpoint, reset nav drawer attributes
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      if (navMenu.classList.contains('active')) {
        closeMenu();
      }
      menuToggle.removeAttribute('aria-expanded');
      document.body.style.overflow = '';
    } else {
      if (!menuToggle.hasAttribute('aria-expanded')) {
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });
}

/**
 * Live Navigation State Setter
 */
function initActiveNavigation() {
  const currentPath = window.location.pathname;
  const pageName = currentPath.split('/').pop() || 'index.html';
  
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === pageName || (pageName === 'index.html' && href === './') || (pageName === '' && href === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Accessible Contact Form Logic
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const alertContainer = document.getElementById('form-alert-container');
  if (!form) return;

  const inputs = form.querySelectorAll('.form-control');

  // Real-time validation listeners
  inputs.forEach(input => {
    input.addEventListener('blur', () => validateInput(input));
    input.addEventListener('input', () => {
      // Clear invalid state on type
      if (input.getAttribute('aria-invalid') === 'true') {
        clearInputError(input);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    let isFormValid = true;
    let firstInvalidInput = null;

    inputs.forEach(input => {
      const isValid = validateInput(input);
      if (!isValid) {
        isFormValid = false;
        if (!firstInvalidInput) {
          firstInvalidInput = input;
        }
      }
    });

    if (isFormValid) {
      // Collect form values
      const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value
      };

      // Set button to loading state
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        if (alertContainer) {
          alertContainer.innerHTML = `
            <div class="alert alert-success" role="alert" tabindex="-1" id="success-alert">
              <svg aria-hidden="true" width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>
              <span>Thank you! Your message has been sent successfully. We'll be in touch soon.</span>
            </div>
          `;
          const alertEl = document.getElementById('success-alert');
          if (alertEl) alertEl.focus();
        }
        form.reset();
      })
      .catch(error => {
        console.error('Submission error:', error);
        if (alertContainer) {
          alertContainer.innerHTML = `
            <div class="alert alert-error" role="alert" tabindex="-1" id="error-alert">
              <svg aria-hidden="true" width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
              <span>Network error: Failed to connect to the backend server. Please try again later.</span>
            </div>
          `;
          const errorAlert = document.getElementById('error-alert');
          if (errorAlert) errorAlert.focus();
        }
      })
      .finally(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      });
    } else {
      // Display global error summary
      if (alertContainer) {
        alertContainer.innerHTML = `
          <div class="alert alert-error" role="alert" tabindex="-1" id="error-alert">
            <svg aria-hidden="true" width="20" height="20" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>
            <span>Please correct the errors in the form below before submitting.</span>
          </div>
        `;
        const errorAlert = document.getElementById('error-alert');
        if (errorAlert) errorAlert.focus();
      }

      // Focus first erroneous input
      if (firstInvalidInput) {
        firstInvalidInput.focus();
      }
    }
  });
}

function validateInput(input) {
  const value = input.value.trim();
  let isValid = true;
  let errorMsgId = `${input.id}-error`;
  
  if (input.hasAttribute('required') && value === '') {
    isValid = false;
  } else if (input.type === 'email' && value !== '') {
    // Basic accessible email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      isValid = false;
    }
  }

  if (!isValid) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errorMsgId);
  } else {
    clearInputError(input);
  }

  return isValid;
}

function clearInputError(input) {
  input.setAttribute('aria-invalid', 'false');
  input.removeAttribute('aria-describedby');
}

/**
 * Dynamic Screen Reader live-announcements helper
 */
window.announceToScreenReader = function(message, politeness = 'polite') {
  let announcer = document.getElementById('sr-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'sr-announcer';
    announcer.className = 'sr-only';
    announcer.setAttribute('aria-live', politeness);
    announcer.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcer);
  }
  // Force announcement update
  announcer.textContent = '';
  setTimeout(() => {
    announcer.textContent = message;
  }, 50);
};
