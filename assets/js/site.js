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

  /* --- Search core: cross-field token matching with alias expansion ------- */
  var SEARCH_SYNONYM_GROUPS = [
    ['password reset', 'sspr', 'self-service password reset', 'mfa reset', 'authentication method', 're-authentication', 'reauthentication'],
    ['sign in', 'sign-in', 'signin', 'aadsts'],
    ['error', 'aadsts', 'failure', 'failed', 'block', 'blocked'],
    ['cross-tenant', 'cross tenant', 'multi-tenant', 'multi tenant', 'mto'],
    ['pim', 'privileged identity management', 'role activation'],
    ['conditional access', 'conditionalaccess', 'conditionaccess', 'ca policy'],
    ['mfa', 'multi-factor', 'multifactor', 'authentication method', 'phishing-resistant'],
    ['entra', 'entraid', 'entra id', 'azure ad', 'azuread']
  ];

  var SEARCH_STOP_WORDS = {
    'a': true,
    'an': true,
    'the': true,
    'of': true,
    'for': true,
    'to': true,
    'on': true,
    'with': true,
    'and': true,
    'or': true
  };

  function normalizeSearchText(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[\u2013\u2014\-_/\\]+/g, ' ')
      .replace(/[^\w\s]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stemToken(token) {
    if (token.length > 6 && token.slice(-5) === 'ation') {
      return token.slice(0, -5);
    }
    if (token.length > 5 && token.slice(-4) === 'tion') {
      return token.slice(0, -4);
    }
    if (token.length > 5 && token.slice(-3) === 'ing') {
      return token.slice(0, -3);
    }
    if (token.length > 4 && token.slice(-2) === 'ed') {
      return token.slice(0, -2);
    }
    if (token.length > 4 && token.slice(-1) === 's' && token.slice(-2) !== 'ss') {
      return token.slice(0, -1);
    }
    return token;
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildQueryGroups(rawQuery) {
    var norm = normalizeSearchText(rawQuery);
    if (!norm) {
      return [];
    }

    var groups = [];
    var consumed = ' ' + norm + ' ';

    /* Match longest multi-word synonym phrases first. */
    var phraseCandidates = [];
    SEARCH_SYNONYM_GROUPS.forEach(function (group) {
      group.forEach(function (term) {
        var normTerm = normalizeSearchText(term);
        if (normTerm.indexOf(' ') !== -1) {
          phraseCandidates.push({ term: normTerm, group: group });
        }
      });
    });
    phraseCandidates.sort(function (a, b) {
      return b.term.length - a.term.length;
    });

    phraseCandidates.forEach(function (candidate) {
      var needle = ' ' + candidate.term + ' ';
      if (consumed.indexOf(needle) !== -1) {
        consumed = consumed.replace(needle, ' ');
        var aliases = [];
        candidate.group.forEach(function (t) {
          var nt = normalizeSearchText(t);
          if (nt && nt !== candidate.term && aliases.indexOf(nt) === -1) {
            aliases.push(nt);
          }
        });
        groups.push({ primary: candidate.term, aliases: aliases });
      }
    });

    var remaining = consumed.trim();
    if (remaining) {
      remaining.split(/\s+/).forEach(function (token) {
        if (!token) {
          return;
        }
        if (SEARCH_STOP_WORDS[token] && (groups.length > 0 || remaining.split(/\s+/).length > 1)) {
          return;
        }
        var aliases = [];
        SEARCH_SYNONYM_GROUPS.forEach(function (group) {
          var matched = group.some(function (t) {
            return normalizeSearchText(t) === token;
          });
          if (matched) {
            group.forEach(function (t) {
              var nt = normalizeSearchText(t);
              if (nt && nt !== token && aliases.indexOf(nt) === -1) {
                aliases.push(nt);
              }
            });
          }
        });
        groups.push({ primary: token, aliases: aliases });
      });
    }

    return groups;
  }

  function termMatchesField(term, fieldText, fieldTokens) {
    if (!term || !fieldText) {
      return false;
    }
    if (term.indexOf(' ') !== -1) {
      return fieldText.indexOf(term) !== -1;
    }
    if (fieldText.indexOf(term) !== -1) {
      return true;
    }
    var stemmed = stemToken(term);
    if (stemmed.length >= 4) {
      for (var i = 0; i < fieldTokens.length; i += 1) {
        if (fieldTokens[i].indexOf(stemmed) === 0 || stemToken(fieldTokens[i]) === stemmed) {
          return true;
        }
      }
    }
    return false;
  }

  function searchCorpus(entries, rawQuery, limit) {
    var normQuery = normalizeSearchText(rawQuery);
    if (normQuery.length < 2 || !Array.isArray(entries)) {
      return [];
    }

    var groups = buildQueryGroups(normQuery);
    if (!groups.length) {
      return [];
    }

    var maxResults = typeof limit === 'number' && limit > 0 ? limit : 12;
    var scored = [];

    for (var i = 0; i < entries.length; i += 1) {
      var entry = entries[i];
      if (!entry || !entry.title || !entry.url) {
        continue;
      }

      var fields = [
        { name: 'title', text: normalizeSearchText(entry.title), weight: 12, aliasWeight: 7, phraseBonus: 40 },
        { name: 'category', text: normalizeSearchText(entry.category), weight: 9, aliasWeight: 6, phraseBonus: 25 },
        { name: 'headings', text: normalizeSearchText(entry.headings), weight: 7, aliasWeight: 5, phraseBonus: 20 },
        { name: 'desc', text: normalizeSearchText(entry.desc), weight: 5, aliasWeight: 4, phraseBonus: 15 },
        { name: 'body', text: normalizeSearchText(entry.body), weight: 3, aliasWeight: 2, phraseBonus: 8 }
      ];
      for (var f = 0; f < fields.length; f += 1) {
        fields[f].tokens = fields[f].text ? fields[f].text.split(' ') : [];
      }

      var score = 0;
      var matchedGroups = 0;
      var exactGroupHits = 0;

      for (var f2 = 0; f2 < fields.length; f2 += 1) {
        if (fields[f2].text && fields[f2].text.indexOf(normQuery) !== -1) {
          score += fields[f2].phraseBonus;
        }
      }

      for (var g = 0; g < groups.length; g += 1) {
        var group = groups[g];
        var bestPrimary = 0;
        var bestAlias = 0;

        for (var fi = 0; fi < fields.length; fi += 1) {
          var field = fields[fi];
          if (termMatchesField(group.primary, field.text, field.tokens)) {
            if (field.weight > bestPrimary) {
              bestPrimary = field.weight;
            }
          } else if (group.aliases.length) {
            for (var ai = 0; ai < group.aliases.length; ai += 1) {
              if (termMatchesField(group.aliases[ai], field.text, field.tokens)) {
                if (field.aliasWeight > bestAlias) {
                  bestAlias = field.aliasWeight;
                }
                break;
              }
            }
          }
        }

        if (bestPrimary > 0) {
          matchedGroups += 1;
          exactGroupHits += 1;
          score += bestPrimary;
        } else if (bestAlias > 0) {
          matchedGroups += 1;
          score += bestAlias;
        }
      }

      if (matchedGroups === groups.length && score > 0) {
        /* Small tie-breaker favoring entries matching more primary tokens directly. */
        scored.push({ entry: entry, score: score + exactGroupHits * 0.5 });
      }
    }

    scored.sort(function (a, b) {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return String(a.entry.title).localeCompare(String(b.entry.title));
    });

    return scored.slice(0, maxResults).map(function (item) {
      return item.entry;
    });
  }

  window.mimSearch = {
    normalize: normalizeSearchText,
    search: searchCorpus
  };

  /* --- Mobile navigation helpers (shared with search dialog) -------------- */
  var navbar = document.getElementById('main-navbar');
  var navbarToggler = document.querySelector('.navbar-toggler');

  var isVisible = function (el) {
    return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));
  };

  var collapseMenu = function (restoreFocus) {
    if (!navbar || !navbar.classList.contains('show')) {
      return false;
    }
    if (window.jQuery && window.jQuery.fn && window.jQuery.fn.collapse) {
      window.jQuery(navbar).collapse('hide');
    } else {
      navbar.classList.remove('show');
    }
    if (navbarToggler) {
      navbarToggler.setAttribute('aria-expanded', 'false');
      if (restoreFocus && isVisible(navbarToggler)) {
        navbarToggler.focus();
      }
    }
    return true;
  };

  /* --- Search dialog: open/close, focus trap, Escape, cross-field search -- */
  var overlay = document.getElementById('beautifuljekyll-search-overlay');
  var trigger = document.getElementById('nav-search-link');
  var input = document.getElementById('nav-search-input');
  var closeBtn = document.getElementById('nav-search-exit');
  var resultsList = document.getElementById('search-results-container');
  var emptyState = document.getElementById('search-empty-state');

  if (overlay && trigger && input && closeBtn) {
    var corpusUrl = overlay.getAttribute('data-search-corpus') || '/assets/data/searchcorpus.json';
    var corpusEntries = null;
    var corpusPromise = null;
    var lastFocused = null;
    var openedFromMobileMenu = false;
    var inertTargets = [];
    var searchTimer = null;

    var loadCorpus = function () {
      if (corpusEntries) {
        return Promise.resolve(corpusEntries);
      }
      if (corpusPromise) {
        return corpusPromise;
      }
      corpusPromise = fetch(corpusUrl)
        .then(function (resp) {
          if (!resp.ok) {
            throw new Error('HTTP ' + resp.status);
          }
          return resp.json();
        })
        .then(function (data) {
          corpusEntries = Array.isArray(data) ? data : [];
          return corpusEntries;
        })
        .catch(function () {
          corpusPromise = null;
          return null;
        });
      return corpusPromise;
    };

    var renderSearchResults = function (rawQuery) {
      var trimmed = rawQuery.trim();
      if (!resultsList) {
        return;
      }
      if (trimmed.length < 2) {
        resultsList.innerHTML = '';
        resultsList.hidden = true;
        if (emptyState) {
          emptyState.hidden = false;
        }
        return;
      }

      if (emptyState) {
        emptyState.hidden = true;
      }
      resultsList.hidden = false;

      loadCorpus().then(function (entries) {
        if (input.value.trim() !== trimmed) {
          return;
        }
        if (!entries) {
          resultsList.innerHTML = '<li class="search-no-results">Search index could not be loaded. Please try again.</li>';
          return;
        }
        var matches = searchCorpus(entries, trimmed, 12);
        if (!matches.length) {
          resultsList.innerHTML =
            '<li class="search-no-results">' +
            '<p class="search-no-results-title">No matching guides for &ldquo;' + escapeHtml(trimmed) + '&rdquo;.</p>' +
            '<p class="search-no-results-hint">Try a broader keyword or select one of the suggested searches above.</p>' +
            '</li>';
          if (emptyState) {
            emptyState.hidden = false;
          }
          return;
        }

        var html = matches.map(function (item) {
          var metaParts = [];
          if (item.date) {
            metaParts.push(escapeHtml(item.date));
          }
          if (item.category && item.category !== 'page') {
            metaParts.push(escapeHtml(item.category.split(',').slice(0, 3).join(', ')));
          }
          return (
            '<li class="search-result-item">' +
            '<a href="' + escapeHtml(item.url) + '">' +
            '<span class="search-result-title">' + escapeHtml(item.title) + '</span>' +
            (metaParts.length ? '<span class="search-result-meta">' + metaParts.join(' · ') + '</span>' : '') +
            (item.desc ? '<span class="search-result-desc">' + escapeHtml(item.desc) + '</span>' : '') +
            '</a>' +
            '</li>'
          );
        }).join('');
        resultsList.innerHTML = html;
      });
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
      openedFromMobileMenu = !!(navbar && (navbar.classList.contains('show') || navbar.classList.contains('collapsing')));
      overlay.hidden = false;
      overlay.style.display = '';
      overlay.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('search-open');
      document.body.classList.remove('overflow-hidden');
      collapseMenu(false);
      loadCorpus();

      inertTargets = Array.prototype.filter.call(document.body.children, function (el) {
        return el !== overlay && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE';
      });
      inertTargets.forEach(function (el) {
        el.setAttribute('inert', '');
      });

      renderSearchResults(input.value || '');
      window.setTimeout(function () {
        input.focus();
      }, 0);
    };

    var closeSearch = function () {
      if (overlay.hidden && !overlay.classList.contains('is-open')) {
        return;
      }
      var target = lastFocused || trigger;
      var restoreToToggler = openedFromMobileMenu && navbar && navbar.contains(target);

      overlay.hidden = true;
      overlay.style.display = '';
      overlay.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('search-open');
      document.body.classList.remove('overflow-hidden');
      collapseMenu(false);
      inertTargets.forEach(function (el) {
        el.removeAttribute('inert');
      });
      inertTargets = [];
      openedFromMobileMenu = false;

      if (restoreToToggler && isVisible(navbarToggler)) {
        target = navbarToggler;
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

    overlay.querySelectorAll('.search-suggestion-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var q = btn.getAttribute('data-search-query') || '';
        input.value = q;
        input.focus();
        renderSearchResults(q);
      });
    });

    /* Render results immediately and track search usage count only — never transmit raw query text. */
    input.addEventListener('input', function () {
      renderSearchResults(input.value || '');
      window.clearTimeout(searchTimer);
      var qLen = input.value.trim().length;
      if (qLen < 2) {
        return;
      }
      searchTimer = window.setTimeout(function () {
        var count = resultsList ? resultsList.querySelectorAll('li.search-result-item a').length : 0;
        track('search_used', { result_count: count });
      }, 650);
    });

    document.addEventListener('keydown', function (event) {
      if (overlay.hidden) {
        if (event.key === 'Escape' && navbar && navbar.classList.contains('show')) {
          event.preventDefault();
          collapseMenu(true);
        }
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
  } else {
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navbar && navbar.classList.contains('show')) {
        event.preventDefault();
        collapseMenu(true);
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

  /* --- Anchor stabilization for deep TOC jumps and lazy images ------------ */
  var anchorSettleCancel = null;

  function jumpToAnchor(id, updateHash) {
    if (!id) {
      return;
    }
    var target = document.getElementById(id);
    if (!target) {
      return;
    }
    if (anchorSettleCancel) {
      anchorSettleCancel();
      anchorSettleCancel = null;
    }

    if (updateHash && window.location.hash !== '#' + id) {
      if (window.history && typeof window.history.pushState === 'function') {
        window.history.pushState(null, '', '#' + id);
      } else {
        window.location.hash = '#' + id;
      }
    }

    var article = document.querySelector('article.blog-post');
    var pendingImages = [];
    if (article) {
      article.querySelectorAll('img').forEach(function (img) {
        var pos = target.compareDocumentPosition(img);
        var isBeforeTarget = !!(pos & Node.DOCUMENT_POSITION_PRECEDING);
        if (isBeforeTarget) {
          if (img.getAttribute('loading') === 'lazy') {
            img.setAttribute('loading', 'eager');
          }
          if (!img.complete) {
            pendingImages.push(img);
          }
        }
      });
    }

    var cancelled = false;
    var timerIds = [];
    var scrollToTarget = function () {
      if (cancelled) {
        return;
      }
      var offset = 84;
      var style = window.getComputedStyle(target);
      var scrollMargin = parseFloat(style.scrollMarginTop);
      if (!isNaN(scrollMargin) && scrollMargin > 0) {
        offset = scrollMargin;
      }
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    };

    var cancelOnUserScroll = function () {
      cancelled = true;
      timerIds.forEach(function (tid) { window.clearTimeout(tid); });
      window.removeEventListener('wheel', cancelOnUserScroll);
      window.removeEventListener('touchmove', cancelOnUserScroll);
    };

    scrollToTarget();
    window.addEventListener('wheel', cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener('touchmove', cancelOnUserScroll, { passive: true, once: true });

    pendingImages.forEach(function (img) {
      var onSettle = function () {
        if (!cancelled) {
          scrollToTarget();
        }
      };
      img.addEventListener('load', onSettle, { once: true });
      img.addEventListener('error', onSettle, { once: true });
    });

    [150, 450, 900, 1500].forEach(function (delay) {
      timerIds.push(window.setTimeout(scrollToTarget, delay));
    });

    anchorSettleCancel = function () {
      cancelOnUserScroll();
    };
  }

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

      /* Intercept TOC link clicks so deep jumps stay anchored after media settles. */
      tocNav.addEventListener('click', function (event) {
        var link = event.target.closest('a[href^="#"]');
        if (!link) {
          return;
        }
        var id = decodeURIComponent(link.getAttribute('href').slice(1));
        if (document.getElementById(id)) {
          event.preventDefault();
          jumpToAnchor(id, true);
        }
      });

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

  /* Stabilize direct hash navigation on load and hash changes. */
  if (window.location.hash && window.location.hash.length > 1) {
    var initialId = decodeURIComponent(window.location.hash.slice(1));
    if (document.getElementById(initialId)) {
      window.setTimeout(function () {
        jumpToAnchor(initialId, false);
      }, 0);
    }
  }
  window.addEventListener('hashchange', function () {
    if (window.location.hash && window.location.hash.length > 1) {
      jumpToAnchor(decodeURIComponent(window.location.hash.slice(1)), false);
    }
  });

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

  /* --- Theme toggle (light / dark) ---------------------------------------- */
  var THEME_STORAGE_KEY = 'mim-theme';
  var THEME_COLOR_LIGHT = '#0B1F3A';
  var THEME_COLOR_DARK = '#0f1724';
  var themeToggleBtn = document.getElementById('nav-theme-toggle');

  function getStoredTheme() {
    try {
      var val = localStorage.getItem(THEME_STORAGE_KEY);
      return (val === 'dark' || val === 'light') ? val : null;
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    if (root && typeof root.setAttribute === 'function') {
      root.setAttribute('data-theme', theme);
    }
    if (root && root.style) {
      root.style.colorScheme = theme;
    }
    var metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor && typeof metaThemeColor.setAttribute === 'function') {
      metaThemeColor.setAttribute('content', theme === 'dark' ? THEME_COLOR_DARK : THEME_COLOR_LIGHT);
    }
    if (themeToggleBtn) {
      var isDark = theme === 'dark';
      var nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
      themeToggleBtn.setAttribute('aria-label', nextLabel);
      themeToggleBtn.setAttribute('title', nextLabel);
      themeToggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      var labelSpan = themeToggleBtn.querySelector('.nav-theme-label');
      if (labelSpan) {
        labelSpan.textContent = isDark ? 'Light mode' : 'Dark mode';
      }
    }
  }

  var initialTheme = (document.documentElement && typeof document.documentElement.getAttribute === 'function')
    ? document.documentElement.getAttribute('data-theme')
    : null;
  if (initialTheme !== 'dark' && initialTheme !== 'light') {
    var storedTheme = getStoredTheme();
    if (storedTheme) {
      initialTheme = storedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      initialTheme = 'dark';
    } else {
      initialTheme = 'light';
    }
  }
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      var current = (document.documentElement && typeof document.documentElement.getAttribute === 'function')
        ? document.documentElement.getAttribute('data-theme')
        : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (e) {
        /* Storage unavailable (private mode, blocked); still apply for this session. */
      }
      applyTheme(next);
      track('theme_toggle', { theme: next });
    });
  }

  if (window.matchMedia) {
    var darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemThemeChange = function (event) {
      if (!getStoredTheme()) {
        applyTheme(event.matches ? 'dark' : 'light');
      }
    };
    if (darkMedia && typeof darkMedia.addEventListener === 'function') {
      darkMedia.addEventListener('change', onSystemThemeChange);
    } else if (darkMedia && typeof darkMedia.addListener === 'function') {
      darkMedia.addListener(onSystemThemeChange);
    }
  }
})();
