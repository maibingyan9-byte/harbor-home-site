/* =========================================================
   HARBOR HOME — site behaviour
   Renders catalog / updates from content/*.json (edited in
   Pages CMS), plus language switch, nav, filters, lightbox.
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var STORAGE_KEY = 'hh-lang';
  var lang = 'en';

  try {
    lang = localStorage.getItem(STORAGE_KEY) || 'en';
  } catch (e) {
    lang = 'en';
  }

  var TAG_CLASS = {
    inspection: 'tag--inspection',
    loading: 'tag--loading',
    production: 'tag--production',
    shipment: 'tag--shipment'
  };
  var TAG_LABEL = {
    inspection: { en: 'Inspection', zh: '验货' },
    loading: { en: 'Container loading', zh: '装柜' },
    production: { en: 'Production', zh: '生产' },
    shipment: { en: 'Shipment', zh: '出货' }
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '';
    if (lang === 'zh') return iso;
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /* ---------------- language ---------------- */
  function applyLang(next) {
    lang = next === 'zh' ? 'zh' : 'en';
    root.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');

    doc.querySelectorAll('[data-en][data-zh]').forEach(function (el) {
      var text = lang === 'zh' ? el.getAttribute('data-zh') : el.getAttribute('data-en');
      if (text) el.textContent = text;
    });

    doc.querySelectorAll('[data-date]').forEach(function (el) {
      el.textContent = formatDate(el.getAttribute('data-date'));
    });

    doc.querySelectorAll('[data-aria-en][data-aria-zh]').forEach(function (el) {
      el.setAttribute('aria-label', lang === 'zh' ? el.getAttribute('data-aria-zh') : el.getAttribute('data-aria-en'));
    });

    doc.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      var on = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* storage blocked — ignore */
    }
  }

  doc.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-lang-btn'));
    });
  });

  /* ---------------- header state ---------------- */
  var header = doc.querySelector('.site-header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- mobile nav ---------------- */
  var nav = doc.getElementById('site-nav');
  var navToggle = doc.getElementById('navToggle');

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    doc.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
  }

  if (nav) {
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setNav(false);
      });
    });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) setNav(false);
  });

  /* ---------------- scroll reveal ---------------- */
  var revealObserver = null;

  function refreshReveal(nodes) {
    if (!nodes.length) return;
    if (!revealObserver) {
      nodes.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }
    nodes.forEach(function (el) {
      if (!el.classList.contains('is-visible')) revealObserver.observe(el);
    });
  }

  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
  }
  refreshReveal(Array.prototype.slice.call(doc.querySelectorAll('.reveal')));

  /* ---------------- number counters ---------------- */
  var counters = doc.querySelectorAll('[data-count]');

  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1200;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(2, -10 * progress);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals) + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ---------------- content rendering ---------------- */
  function specRow(labelEn, labelZh, valueEn, valueZh) {
    if (!valueEn && !valueZh) return '';
    return (
      '<span><b data-en="' + esc(labelEn) + '" data-zh="' + esc(labelZh) + '">' + esc(labelEn) + '</b>' +
      '<em data-en="' + esc(valueEn) + '" data-zh="' + esc(valueZh || valueEn) + '">' + esc(valueEn) + '</em></span>'
    );
  }

  function unitLabel(unit) {
    return unit === 'pc' ? { en: 'pc', zh: '件' } : { en: 'set', zh: '套' };
  }

  function priceLine(item) {
    if (item.price_min == null || item.price_max == null) return '';
    var u = unitLabel(item.unit);
    return (
      '<p class="pcard__price">US$ ' + esc(item.price_min) + '–' + esc(item.price_max) +
      '<small data-en="per ' + esc(u.en) + '" data-zh="每' + esc(u.zh) + '">per ' + esc(u.en) + '</small></p>'
    );
  }

  function productCard(item) {
    var tags = Array.isArray(item.tags) ? item.tags.join(' ') : item.tags || '';
    var href = 'cooperation.html?product=' + encodeURIComponent(item.name_en || '') + '#inquiry';

    return (
      '<article class="pcard reveal" data-tags="' + esc(tags) + '">' +
        '<div class="pcard__media">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.name_en) + '" loading="lazy">' +
          '<span class="pcard__cat" data-en="' + esc(item.cat_en) + '" data-zh="' + esc(item.cat_zh) + '">' + esc(item.cat_en) + '</span>' +
        '</div>' +
        '<div class="pcard__body">' +
          '<h3 data-en="' + esc(item.name_en) + '" data-zh="' + esc(item.name_zh) + '">' + esc(item.name_en) + '</h3>' +
          priceLine(item) +
          '<div class="pcard__specs">' +
            specRow('Material', '材质', item.material_en, item.material_zh) +
            specRow('Size', '尺寸', item.size_en, item.size_zh) +
            specRow('Packing', '箱规', item.packing_en, item.packing_zh) +
          '</div>' +
          '<div class="pcard__foot">' +
            '<span class="pcard__moq"><span data-en="MOQ" data-zh="起订">MOQ</span> <b>' + esc(item.moq) + '</b></span>' +
            '<a class="pcard__inquire" href="' + href + '" data-en="Inquire" data-zh="询价">Inquire</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function updateCard(item) {
    var tag = TAG_CLASS[item.tag] || '';
    var label = TAG_LABEL[item.tag] || { en: item.tag || '', zh: item.tag || '' };

    return (
      '<article class="ucard reveal" data-tags="' + esc(item.tag) + '">' +
        '<button class="ucard__media media-btn" type="button" data-lightbox="' + esc(item.image) + '"' +
          ' data-caption-en="' + esc(item.caption_en) + '" data-caption-zh="' + esc(item.caption_zh) + '">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.caption_en) + '" loading="lazy">' +
        '</button>' +
        '<div class="ucard__body">' +
          '<div class="ucard__meta">' +
            '<span class="tag ' + tag + '" data-en="' + esc(label.en) + '" data-zh="' + esc(label.zh) + '">' + esc(label.en) + '</span>' +
            '<span class="date" data-date="' + esc(item.date) + '">' + esc(formatDate(item.date)) + '</span>' +
          '</div>' +
          '<h3 data-en="' + esc(item.title_en) + '" data-zh="' + esc(item.title_zh) + '">' + esc(item.title_en) + '</h3>' +
          '<p data-en="' + esc(item.body_en) + '" data-zh="' + esc(item.body_zh) + '">' + esc(item.body_en) + '</p>' +
        '</div>' +
      '</article>'
    );
  }

  function priceRow(item) {
    var tags = Array.isArray(item.tags) ? item.tags.join(' ') : item.tags || '';
    var u = unitLabel(item.unit);
    var href = 'cooperation.html?product=' + encodeURIComponent(item.name_en || '') + '#inquiry';
    var specEn = [item.material_en, item.size_en].filter(Boolean).join(' · ');
    var specZh = [item.material_zh, item.size_zh].filter(Boolean).join(' · ');
    var hasPrice = item.price_min != null && item.price_max != null;

    return (
      '<article class="prow reveal" data-tags="' + esc(tags) + '">' +
        '<div class="prow__main">' +
          '<h3 data-en="' + esc(item.name_en) + '" data-zh="' + esc(item.name_zh) + '">' + esc(item.name_en) + '</h3>' +
          '<p class="prow__spec" data-en="' + esc(specEn) + '" data-zh="' + esc(specZh) + '">' + esc(specEn) + '</p>' +
        '</div>' +
        '<div class="prow__price">' +
          (hasPrice
            ? '<strong>US$ ' + esc(item.price_min) + '–' + esc(item.price_max) + '</strong>' +
              '<span data-en="per ' + esc(u.en) + ' · FOB Ningbo" data-zh="每' + esc(u.zh) + ' · FOB 宁波">per ' + esc(u.en) + ' · FOB Ningbo</span>'
            : '<strong data-en="On request" data-zh="询价">On request</strong>' +
              '<span data-en="depends on spec" data-zh="视规格而定">depends on spec</span>') +
        '</div>' +
        '<div class="prow__meta">' +
          '<span><b data-en="MOQ" data-zh="起订">MOQ</b> ' + esc(item.moq) + '</span>' +
          (item.price_note_en
            ? '<span class="prow__note" data-en="' + esc(item.price_note_en) + '" data-zh="' + esc(item.price_note_zh || item.price_note_en) + '">' + esc(item.price_note_en) + '</span>'
            : '') +
          '<a class="prow__cta" href="' + href + '" data-en="Ask price →" data-zh="询价 →">Ask price →</a>' +
        '</div>' +
      '</article>'
    );
  }

  function trackRow(item) {
    var seriesEn = item.series === 'afcx' ? 'Light film main track' : 'Matching profile';
    var seriesZh = item.series === 'afcx' ? '灯膜主轨' : '配套型材';

    return (
      '<tr data-tags="' + esc(item.series) + '">' +
        '<td><b>' + esc(item.model) + '</b>' +
          '<small data-en="' + esc(seriesEn) + '" data-zh="' + esc(seriesZh) + '">' + esc(seriesEn) + '</small></td>' +
        '<td>' + esc(item.size) + '</td>' +
        '<td>' + esc(item.spec) + '</td>' +
        '<td>' + esc(item.packing) + ' <span class="unit" data-en="pcs/ctn" data-zh="条/件">pcs/ctn</span></td>' +
      '</tr>'
    );
  }

  var pendingFilter = null;
  try {
    pendingFilter = (new URLSearchParams(window.location.search).get('cat') || '').replace(/[^a-z0-9]/gi, '') || null;
  } catch (e) {
    pendingFilter = null;
  }

  function renderList(config) {
    var grid = doc.getElementById(config.gridId);
    if (!grid) return;

    fetch(config.url)
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var items = (data && data.items) || [];
        if (config.limit) items = items.slice(0, config.limit);
        if (!items.length) throw new Error('empty');

        grid.innerHTML = items.map(config.template).join('');
        applyLang(lang);
        refreshReveal(Array.prototype.slice.call(grid.querySelectorAll('.reveal')));
        var note = doc.querySelector('[data-render-error]');
        if (note) note.hidden = true;
        if (pendingFilter) {
          var preset = doc.querySelector('[data-filter="' + pendingFilter + '"]');
          if (preset) preset.click();
          pendingFilter = null;
        }
      })
      .catch(function () {
        var note = doc.querySelector('[data-render-error]');
        if (note) note.hidden = false;
      });
  }

  renderList({ gridId: 'productGrid', url: 'content/products.json', template: productCard });
  renderList({ gridId: 'updateGrid', url: 'content/updates.json', template: updateCard });
  renderList({ gridId: 'latestGrid', url: 'content/updates.json', template: updateCard, limit: 3 });
  renderList({ gridId: 'priceGrid', url: 'content/products.json', template: priceRow });
  renderList({ gridId: 'trackBody', url: 'content/lighting.json', template: trackRow });

  applyLang(lang);

  /* ---------------- filters ---------------- */
  doc.querySelectorAll('[data-filter-bar]').forEach(function (bar) {
    var scope = doc.querySelector(bar.getAttribute('data-filter-bar'));
    if (!scope) return;

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;

      var value = btn.getAttribute('data-filter');
      bar.querySelectorAll('[data-filter]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });

      var shown = 0;
      scope.querySelectorAll('[data-tags]').forEach(function (item) {
        var tags = item.getAttribute('data-tags').split(/\s+/);
        var match = value === 'all' || tags.indexOf(value) > -1;
        item.classList.toggle('is-hidden', !match);
        if (match) shown += 1;
      });

      var empty = scope.parentNode.querySelector('[data-empty]');
      if (empty) empty.classList.toggle('is-hidden', shown !== 0);
    });
  });

  /* ---------------- lightbox ---------------- */
  var lightbox = null;

  function buildLightbox() {
    var box = doc.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="Close">✕</button>' +
      '<figure class="lightbox__figure"><img alt=""><figcaption class="lightbox__cap"></figcaption></figure>';
    doc.body.appendChild(box);

    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.lightbox__close')) closeLightbox();
    });
    return box;
  }

  function openLightbox(src, caption) {
    if (!lightbox) lightbox = buildLightbox();
    lightbox.querySelector('img').src = src;
    lightbox.querySelector('.lightbox__cap').textContent = caption || '';
    lightbox.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    doc.body.style.overflow = '';
  }

  doc.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-lightbox]');
    if (!trigger) return;
    e.preventDefault();
    var src = trigger.getAttribute('data-lightbox');
    var caption =
      lang === 'zh'
        ? trigger.getAttribute('data-caption-zh') || trigger.getAttribute('data-caption-en')
        : trigger.getAttribute('data-caption-en') || trigger.getAttribute('data-caption-zh');
    openLightbox(src, caption);
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------------- whatsapp prefill ---------------- */
  try {
    var productParam = new URLSearchParams(window.location.search).get('product');
    if (productParam) {
      var waText =
        "Hello Harbor Home, I'd like a quotation for: " +
        productParam +
        '. Could you send the price, MOQ and lead time?';
      doc.querySelectorAll('[data-wa-link]').forEach(function (el) {
        var base = el.getAttribute('href').split('?')[0];
        el.setAttribute('href', base + '?text=' + encodeURIComponent(waText));
      });
    }
  } catch (e) {
    /* ignore */
  }

  /* ---------------- footer year ---------------- */
  doc.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
