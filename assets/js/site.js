(function () {
  'use strict';

  /* Search ownership stays in this file. Disable the theme's duplicate copy
     before BeautifulJekyllJS's DOMContentLoaded initializer runs. */
  if (typeof BeautifulJekyllJS !== 'undefined' && BeautifulJekyllJS) {
    BeautifulJekyllJS.initSearch = function () {};
  }

  function track(eventName, params) {
    if (typeof window.mimTrackEvent === 'function') {
      window.mimTrackEvent(eventName, params);
    }
  }

  /* --- Search dialog: open/close, focus trap, Escape, backdrop click ------ */
  var overlay = document.getElementById('beautifuljekyll-search-overlay');
  var trigger = document.getElementById('nav-search-link');
  var input = document.getElementById('nav-search-input');
  var closeBtn = document.getElementById('nav-search-exit');
  var resultsList = document.getElementById('search-results-container');

  if (overlay && trigger && input && closeBtn) {
    var navbar = document.getElementById('main-navbar');
    var navbarToggler = document.querySelector('.navbar-toggler');
    var lastFocused = null;
    var inertTargets = [];
    var searchTimer = null;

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
      var active = document.activeElement;
      lastFocused = active && active !== document.body && active !== document.documentElement ? active : trigger;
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

    /* Track search usage count only — never transmit raw query text. */
    input.addEventListener('input', function () {
      window.clearTimeout(searchTimer);
      var qLen = input.value.trim().length;
      if (qLen < 2) {
        return;
      }
      searchTimer = window.setTimeout(function () {
        var count = resultsList ? resultsList.querySelectorAll('li a').length : 0;
        track('search_used', { result_count: count });
      }, 650);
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

  /* --- Code blocks: language labels + accessible copy-to-clipboard -------- */
  function detectLanguage(pre) {
    var wrapper = pre.closest('[class*="language-"]');
    var sources = [
      wrapper ? wrapper.className : '',
      pre.className || '',
      pre.querySelector('code') ? pre.querySelector('code').className : ''
    ].join(' ');
    var match = /language-([a-zA-Z0-9_+-]+)/.exec(sources);
    if (!match) {
      return '';
    }
    var raw = match[1].toLowerCase();
    var map = {
      ps1: 'PowerShell',
      powershell: 'PowerShell',
      pwsh: 'PowerShell',
      hcl: 'Terraform',
      tf: 'Terraform',
      terraform: 'Terraform',
      json: 'JSON',
      yaml: 'YAML',
      yml: 'YAML',
      bash: 'Bash',
      sh: 'Shell',
      shell: 'Shell',
      js: 'JavaScript',
      javascript: 'JavaScript',
      ts: 'TypeScript',
      py: 'Python',
      python: 'Python',
      xml: 'XML',
      html: 'HTML',
      css: 'CSS',
      sql: 'SQL',
      http: 'HTTP',
      plaintext: 'Text',
      text: 'Text'
    };
    return map[raw] || raw.toUpperCase();
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        onDone(true);
      }, function () {
        onDone(fallbackCopy(text));
      });
      return;
    }
    onDone(fallbackCopy(text));
  }

  function getCodeText(pre) {
    var code = pre.querySelector('code');
    if (code) {
      return code.textContent || '';
    }
    return pre.textContent || '';
  }

  document.querySelectorAll('.blog-post pre, .page-content pre').forEach(function (pre) {
    if (!pre.hasAttribute('tabindex')) {
      pre.setAttribute('tabindex', '0');
    }
    if (!pre.hasAttribute('role')) {
      pre.setAttribute('role', 'region');
      pre.setAttribute('aria-label', 'Code sample');
    }

    if (pre.closest('.code-block-frame') || pre.parentElement && pre.parentElement.classList.contains('code-block-frame')) {
      return;
    }

    /* Skip nested Rouge line-number inner pre elements */
    if (pre.closest('table.rouge-table')) {
      return;
    }

    var lang = detectLanguage(pre);
    var target = pre.parentElement && pre.parentElement.classList.contains('highlight') ? pre.parentElement : pre;
    if (target.parentElement && target.parentElement.classList.contains('code-block-frame')) {
      return;
    }

    var frame = document.createElement('div');
    frame.className = 'code-block-frame';

    var bar = document.createElement('div');
    bar.className = 'code-block-bar';

    var langEl = document.createElement('span');
    langEl.className = 'code-block-lang';
    langEl.textContent = lang || 'Code';
    bar.appendChild(langEl);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.setAttribute('aria-label', 'Copy ' + (lang ? lang + ' ' : '') + 'code snippet');
    btn.textContent = 'Copy';

    var status = document.createElement('span');
    status.className = 'sr-only';
    status.setAttribute('aria-live', 'polite');

    var resetTimer = null;
    btn.addEventListener('click', function () {
      var text = getCodeText(pre);
      copyText(text, function (ok) {
        window.clearTimeout(resetTimer);
        if (ok) {
          btn.textContent = 'Copied';
          btn.dataset.copyState = 'copied';
          status.textContent = 'Code copied to clipboard.';
          track('code_copy', {
            article_path: window.location.pathname,
            language: (lang || 'unknown').toLowerCase()
          });
        } else {
          btn.textContent = 'Copy failed';
          btn.dataset.copyState = 'error';
          status.textContent = 'Could not copy code automatically. Select and copy manually.';
        }
        resetTimer = window.setTimeout(function () {
          btn.textContent = 'Copy';
          delete btn.dataset.copyState;
          status.textContent = '';
        }, 2000);
      });
    });

    bar.appendChild(btn);
    bar.appendChild(status);
    target.parentNode.insertBefore(frame, target);
    frame.appendChild(bar);
    frame.appendChild(target);
  });

  /* --- Auto-generated accessible Table of Contents ------------------------ */
  var tocWrap = document.querySelector('.article-toc-wrap');
  var tocNav = document.getElementById('article-toc');
  var articleBody = document.querySelector('article.blog-post');

  if (tocWrap && tocNav && articleBody) {
    var rawHeadings = Array.prototype.slice.call(articleBody.querySelectorAll('h2, h3'));
    var headings = rawHeadings.filter(function (h) {
      var text = (h.textContent || '').trim();
      return text.length > 0 && text.toLowerCase() !== 'table of contents';
    });

    if (headings.length >= 3) {
      var usedIds = Object.create(null);
      document.querySelectorAll('[id]').forEach(function (el) {
        usedIds[el.id] = true;
      });

      var slugify = function (text) {
        var base = text.toLowerCase().trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-') || 'section';
        var candidate = base;
        var i = 2;
        while (usedIds[candidate]) {
          candidate = base + '-' + i;
          i += 1;
        }
        usedIds[candidate] = true;
        return candidate;
      };

      var list = document.createElement('ol');
      list.className = 'article-toc-list';

      headings.forEach(function (heading) {
        if (!heading.id) {
          heading.id = slugify(heading.textContent || '');
        }
        var li = document.createElement('li');
        li.className = heading.tagName === 'H3' ? 'article-toc-item article-toc-item--sub' : 'article-toc-item';
        var a = document.createElement('a');
        a.href = '#' + heading.id;
        a.textContent = (heading.textContent || '').trim();
        li.appendChild(a);
        list.appendChild(li);
      });

      tocNav.appendChild(list);
      tocWrap.hidden = false;

      var details = tocWrap.querySelector('.article-toc-details');
      if (details && window.matchMedia && window.matchMedia('(max-width: 1199px)').matches) {
        details.removeAttribute('open');
      }

      /* Highlight active section on desktop while reading */
      if ('IntersectionObserver' in window) {
        var tocLinks = Array.prototype.slice.call(tocNav.querySelectorAll('a'));
        var linkById = Object.create(null);
        tocLinks.forEach(function (a) {
          linkById[a.getAttribute('href').slice(1)] = a;
        });
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && linkById[entry.target.id]) {
              tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
              linkById[entry.target.id].classList.add('is-active');
            }
          });
        }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
        headings.forEach(function (h) { observer.observe(h); });
      }
    }
  }

  /* --- Fallback lazy loading for images missing attributes ---------------- */
  document.querySelectorAll('.blog-post img, .page-content img').forEach(function (img) {
    if (!img.hasAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
    if (!img.hasAttribute('decoding')) {
      img.setAttribute('decoding', 'async');
    }
  });

  /* --- Keyboard-scrollable wide tables (skip code line-number tables) ----- */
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

  /* --- Accessible names for kramdown-generated task-list checkboxes ------- */
  document.querySelectorAll('input.task-list-item-checkbox').forEach(function (box) {
    if (!box.getAttribute('aria-label') && !box.getAttribute('aria-labelledby')) {
      box.setAttribute('aria-label', box.checked ? 'Completed checklist item' : 'Incomplete checklist item');
    }
  });
})();
