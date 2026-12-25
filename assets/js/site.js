(function () {
  'use strict';

  /* Search ownership stays in this file. The theme registers its own search
     handlers against the same controls, so disable that copy before the theme's
     DOMContentLoaded initializer runs. */
  if (typeof BeautifulJekyllJS !== 'undefined' && BeautifulJekyllJS) {
    BeautifulJekyllJS.initSearch = function () {};
  }

  /* Search dialog: open/close, focus return, focus trap, Escape, backdrop click. */
  var overlay = document.getElementById('beautifuljekyll-search-overlay');
  var trigger = document.getElementById('nav-search-link');
  var input = document.getElementById('nav-search-input');
  var closeBtn = document.getElementById('nav-search-exit');

  if (overlay && trigger && input && closeBtn) {
    var navbar = document.getElementById('main-navbar');
    var navbarToggler = document.querySelector('.navbar-toggler');
    var lastFocused = null;
    var inertTargets = [];

    var isVisible = function (el) {
      return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));
    };

    var collapseMenu = function () {
      if (!navbar || !navbar.classList.contains('show')) {
        return;
      }
      if (window.jQuery && window.jQuery.fn && window.jQuery.fn.collapse) {
        window.jQuery(navbar).collapse('hide');
      } else {
        navbar.classList.remove('show');
        if (navbarToggler) {
          navbarToggler.setAttribute('aria-expanded', 'false');
        }
      }
    };

    var getFocusable = function () {
      return Array.prototype.slice
        .call(overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) {
          return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
        });
    };

    var openSearch = function () {
      lastFocused = document.activeElement || trigger;
      overlay.hidden = false;
      overlay.style.display = '';
      overlay.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('search-open');
      document.body.classList.remove('overflow-hidden');
      collapseMenu();

      inertTargets = Array.prototype.filter.call(document.body.children, function (el) {
        return el !== overlay && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE';
      });
      inertTargets.forEach(function (el) {
        el.setAttribute('inert', '');
      });

      window.setTimeout(function () {
        input.focus();
      }, 0);
    };

    var closeSearch = function () {
      if (overlay.hidden && !overlay.classList.contains('is-open')) {
        return;
      }
      var target = lastFocused || trigger;
      var menuWasOpen = navbar && (navbar.classList.contains('show') || navbar.classList.contains('collapsing'));

      overlay.hidden = true;
      overlay.style.display = '';
      overlay.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('search-open');
      document.body.classList.remove('overflow-hidden');
      collapseMenu();
      inertTargets.forEach(function (el) {
        el.removeAttribute('inert');
      });
      inertTargets = [];

      if (menuWasOpen && navbar && navbar.contains(target)) {
        target = isVisible(navbarToggler) ? navbarToggler : target;
      }
      if (!isVisible(target)) {
        target = isVisible(trigger) ? trigger : (isVisible(navbarToggler) ? navbarToggler : trigger);
      }
      target.focus();
    };

    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      if (overlay.hidden) {
        openSearch();
      } else {
        closeSearch();
      }
    });

    closeBtn.addEventListener('click', closeSearch);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) {
        closeSearch();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (overlay.hidden) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSearch();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }
      var focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* Fallback lazy loading for article/page images that were not marked in
     static HTML. The layouts emit loading="lazy" decoding="async" directly. */
  document.querySelectorAll('.blog-post img, .page-content img').forEach(function (img) {
    if (!img.hasAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
    if (!img.hasAttribute('decoding')) {
      img.setAttribute('decoding', 'async');
    }
  });

  /* Make wide tables keyboard-scrollable, without touching code line-number tables. */
  document.querySelectorAll('.blog-post table, .page-content table').forEach(function (table) {
    if (table.closest('.highlight') || table.closest('pre')) {
      return;
    }
    if (table.parentElement && table.parentElement.classList.contains('table-scroll')) {
      return;
    }
    var wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', 'Scrollable table');
    wrapper.setAttribute('tabindex', '0');
    table.parentNode.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });

  /* Make code samples keyboard-scrollable. */
  document.querySelectorAll('.blog-post pre, .page-content pre').forEach(function (pre) {
    if (!pre.hasAttribute('tabindex')) {
      pre.setAttribute('tabindex', '0');
    }
    if (!pre.hasAttribute('role')) {
      pre.setAttribute('role', 'region');
      pre.setAttribute('aria-label', 'Code sample');
    }
  });
})();
