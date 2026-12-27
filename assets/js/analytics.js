(function () {
  'use strict';

  /* Privacy-conscious analytics helper.
     - Safe no-op when gtag is absent, blocked, or disabled on localhost.
     - Respects Do Not Track and Global Privacy Control.
     - Never collects clipboard text, code text, raw search queries, or PII. */
  var fired = Object.create(null);

  function trackingAllowed() {
    if (window.__mimGaDisabled === true) {
      return false;
    }
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') {
      return false;
    }
    if (navigator.globalPrivacyControl === true) {
      return false;
    }
    return true;
  }

  function sanitizeParams(params) {
    var clean = {};
    if (!params || typeof params !== 'object') {
      return clean;
    }
    Object.keys(params).forEach(function (key) {
      var val = params[key];
      if (val === undefined || val === null || val === '') {
        return;
      }
      if (typeof val === 'number' || typeof val === 'boolean') {
        clean[key] = val;
      } else {
        clean[key] = String(val).slice(0, 120);
      }
    });
    return clean;
  }

  function trackEvent(name, params) {
    if (!name || !trackingAllowed()) {
      return false;
    }
    var payload = sanitizeParams(params);
    if (typeof window.gtag === 'function') {
      try {
        window.gtag('event', name, payload);
        return true;
      } catch (err) {
        return false;
      }
    }
    return false;
  }

  window.mimTrackEvent = trackEvent;

  /* Delegated click tracking for internal discovery & verified external profiles. */
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }
    var link = target.closest('a[href]');
    if (!link) {
      return;
    }

    var trackKind = link.getAttribute('data-track');
    var placement = link.getAttribute('data-placement') || 'page';
    var articlePath = window.location.pathname;

    if (trackKind === 'featured-article') {
      trackEvent('featured_article_click', {
        article_path: link.getAttribute('href'),
        placement: placement
      });
      return;
    }
    if (trackKind === 'related-article') {
      trackEvent('related_article_click', {
        article_path: articlePath,
        destination_path: link.getAttribute('data-destination') || link.getAttribute('href')
      });
      return;
    }
    if (trackKind === 'topic') {
      trackEvent('topic_click', {
        topic_id: link.getAttribute('data-topic-id') || '',
        placement: placement
      });
      return;
    }
    if (trackKind === 'rss') {
      trackEvent('rss_click', { placement: placement });
      return;
    }
    if (trackKind === 'contact') {
      trackEvent('contact_click', { placement: placement });
      return;
    }

    if (link.closest('#search-results-container')) {
      trackEvent('search_result_click', {
        destination_path: link.getAttribute('href')
      });
      return;
    }

    var href = link.getAttribute('href') || '';
    if (href.indexOf('mailto:') === 0) {
      trackEvent('contact_click', { placement: placement });
      return;
    }
    if (href.indexOf('/feed.xml') !== -1) {
      trackEvent('rss_click', { placement: placement });
      return;
    }

    try {
      var parsed = new URL(href, window.location.href);
      var host = parsed.hostname.toLowerCase();
      if (host === 'github.com' || host.endsWith('.github.com')) {
        trackEvent('github_click', { link_host: host, placement: placement });
      } else if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) {
        trackEvent('linkedin_click', { link_host: host, placement: placement });
      }
    } catch (err) {
      /* Ignore malformed hrefs */
    }
  });

  /* Deduplicated scroll threshold tracking on long articles (>= 600px). */
  var article = document.querySelector('article.blog-post');
  if (article) {
    var ticking = false;
    var checkScroll = function () {
      ticking = false;
      var rect = article.getBoundingClientRect();
      var height = article.scrollHeight;
      if (height < 600) {
        return;
      }
      var scrolled = Math.max(0, window.innerHeight - rect.top);
      var pct = Math.min(100, Math.round((scrolled / height) * 100));
      [75, 90].forEach(function (threshold) {
        var key = 'scroll_' + threshold;
        if (pct >= threshold && !fired[key]) {
          fired[key] = true;
          trackEvent('article_scroll_' + threshold, {
            article_path: article.getAttribute('data-article-path') || window.location.pathname,
            threshold: threshold
          });
        }
      });
    };

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(checkScroll);
      }
    }, { passive: true });
  }
})();
