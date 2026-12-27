/* =========================================================
   AOFANDISI LIGHTING — site behaviour
   Renders the category index, daily updates, socket range and
   order-demo helpers from content/*.json. Language switch
   (EN / AR / RU), inquiry modal, filters, lightbox.
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var STORAGE_KEY = 'af-lang';
  var ASSET_V = '202612260700';
  var lang = 'en';
  var activeCategory = null;
  var rateInfo = null;
  var pendingFilter = null;

  var SUPPORTED = { en: 1, ar: 1, ru: 1 };
  var AR = window.SITE_AR || {};
  var RU = window.SITE_RU || {};
  var DICTS = { ar: AR, ru: RU };

  function readUrlLang() {
    try {
      var value = new URLSearchParams(window.location.search).get('lang');
      return value && SUPPORTED[value] ? value : '';
    } catch (e) {
      return '';
    }
  }

  function readStoredLang() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value && SUPPORTED[value] ? value : '';
    } catch (e) {
      return '';
    }
  }

  lang = readUrlLang() || readStoredLang() || 'en';
  if (!SUPPORTED[lang]) lang = 'en';

  function t(text, target) {
    var key = String(text == null ? '' : text).trim();
    var dict = DICTS[target || lang] || {};
    return dict[key] || text;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var TAG_CLASS = {
    inspection: 'tag--inspection',
    loading: 'tag--loading',
    case: 'tag--case'
  };
  var TAG_LABEL = {
    inspection: 'Inspection',
    loading: 'Container loading',
    case: 'Client case study'
  };

  /* Apply the requested language to one element. Content that ships its own
     Arabic or Russian copy (data-ar / data-ru) wins over the dictionary. */
  function localised(el, target) {
    var en = el.getAttribute('data-en');
    if (target === 'ar') {
      return el.getAttribute('data-ar') || t(en, 'ar');
    }
    if (target === 'ru') {
      return el.getAttribute('data-ru') || t(en, 'ru');
    }
    return en;
  }

  function writeUrlLang(target) {
    try {
      var url = new URL(window.location.href);
      if (target === 'en') {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', target);
      }
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {
      /* file:// or blocked history — ignore */
    }
  }

  function applyLang(next, options) {
    var opts = options || {};
    lang = next === 'ar' || next === 'ru' ? next : 'en';
    var isAr = lang === 'ar';
    var isRu = lang === 'ru';
    root.setAttribute('lang', lang);
    root.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    root.classList.toggle('lang-ar', isAr);
    root.classList.toggle('lang-ru', isRu);

    doc.querySelectorAll('[data-en]').forEach(function (el) {
      el.textContent = localised(el, lang);
    });

    doc.querySelectorAll('[data-spec-en]').forEach(function (el) {
      el.textContent = localiseSpec(el.getAttribute('data-spec-en'));
    });

    doc.querySelectorAll('[data-price-en]').forEach(function (el) {
      el.textContent = usdRange(el.getAttribute('data-price-en'));
    });

    doc.querySelectorAll('[data-stat-en]').forEach(function (el) {
      el.textContent = localiseStat(el.getAttribute('data-stat-en'));
    });

    doc.querySelectorAll('[data-aria-en]').forEach(function (el) {
      var ariaEn = el.getAttribute('data-aria-en');
      var ariaAr = el.getAttribute('data-aria-ar');
      var ariaRu = el.getAttribute('data-aria-ru');
      el.setAttribute('aria-label', lang === 'ar' ? (ariaAr || t(ariaEn, 'ar')) : lang === 'ru' ? (ariaRu || t(ariaEn, 'ru')) : ariaEn);
    });

    doc.querySelectorAll('[data-placeholder-en]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-placeholder-en'), lang));
    });

    doc.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      var on = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (activeCategory) {
      doc.title = t(activeCategory.name_en, lang) + ' — Aofandisi Lighting';
    }

    if (partnerCountries) refreshPartnerGroupLabels();

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* storage blocked — ignore */
    }

    if (!opts.silent) writeUrlLang(lang);

    var canonical = doc.querySelector('link[rel="canonical"]');
    if (canonical) {
      try {
        var cu = new URL(canonical.href);
        if (lang === 'en') cu.searchParams.delete('lang'); else cu.searchParams.set('lang', lang);
        canonical.setAttribute('href', cu.toString());
      } catch (e) { /* ignore */ }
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

  /* ---------------- exchange rate ---------------- */
  function fetchJson(url, options) {
    return fetch(url, options || { cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    });
  }

  function loadRate() {
    var fallbackUrl = 'content/rates.json?v=' + ASSET_V;
    return fetchJson(fallbackUrl, { cache: 'no-store' })
      .catch(function () {
        return { rate: 0.1497, date: '', source: 'European Central Bank', source_url: '' };
      })
      .then(function (snapshot) {
        var cached = null;
        try {
          cached = JSON.parse(localStorage.getItem('af-rate') || 'null');
        } catch (e) {
          cached = null;
        }
        var today = new Date().toISOString().slice(0, 10);
        if (cached && cached.cachedOn === today && cached.rate) {
          return cached;
        }
        var controller = window.AbortController ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 4000) : null;
        return fetch('https://api.frankfurter.dev/v1/latest?from=CNY&to=USD', {
          cache: 'no-store',
          signal: controller ? controller.signal : undefined
        })
          .then(function (response) {
            if (!response.ok) throw new Error('rate HTTP ' + response.status);
            return response.json();
          })
          .then(function (live) {
            if (!live || !live.rates || !live.rates.USD) throw new Error('rate missing');
            var info = {
              rate: live.rates.USD,
              date: live.date || today,
              source: 'European Central Bank reference rates via Frankfurter API',
              source_url: 'https://api.frankfurter.dev/v1/latest?from=CNY&to=USD',
              cachedOn: today
            };
            try { localStorage.setItem('af-rate', JSON.stringify(info)); } catch (e) { /* ignore */ }
            return info;
          })
          .catch(function () {
            var info = {
              rate: snapshot.rate,
              date: snapshot.date,
              source: snapshot.source || 'European Central Bank',
              source_url: snapshot.source_url || '',
              cachedOn: ''
            };
            return info;
          })
          .then(function (info) {
            if (timer) clearTimeout(timer);
            return info;
          });
      });
  }

  function localiseSpec(value) {
    var text = t(String(value == null ? '' : value));
    if (lang === 'ru') {
      return text
        .replace(/\bmm\b/g, 'мм')
        .replace(/\bcm\b/g, 'см')
        .replace(/(\d)\s*W\b/g, '$1 Вт')
        .replace(/(\d)\s*pcs\b/g, '$1 шт.')
        .replace(/\b(\d+)\s*kg\b/g, '$1 кг')
        .replace(/\bsets?\b/g, 'компл.');
    }
    if (lang === 'ar') {
      return text
        .replace(/\bmm\b/g, 'مم')
        .replace(/\bcm\b/g, 'سم')
        .replace(/(\d)\s*W\b/g, '$1 واط')
        .replace(/(\d)\s*pcs\b/g, '$1 قطعة')
        .replace(/\bsets?\b/g, 'طقم');
    }
    return text;
  }

  function localiseStat(value) {
    var text = t(String(value == null ? '' : value));
    if (lang === 'ru') {
      return text
        .replace(/\bDay (\d+)/g, 'День $1')
        .replace(/\b(\d+) days\b/g, '$1 дней')
        .replace(/\b(\d+) sets\b/g, '$1 компл.')
        .replace(/\b(\d+) pcs\b/g, '$1 шт.')
        .replace(/\b(\d+) kg\b/g, '$1 кг');
    }
    if (lang === 'ar') {
      return text
        .replace(/\bDay (\d+)/g, 'اليوم $1')
        .replace(/\b(\d+) days\b/g, '$1 يوم')
        .replace(/\b(\d+) sets\b/g, '$1 طقم')
        .replace(/\b(\d+) pcs\b/g, '$1 قطعة');
    }
    return text;
  }

  function localiseUnit(unit) {
    var value = String(unit || '').trim();
    if (lang === 'ru') {
      if (/^set$/i.test(value)) return 'компл.';
      if (/^pc$/i.test(value)) return 'шт.';
      if (/^m$/i.test(value)) return 'м';
    }
    if (lang === 'ar') {
      if (/^set$/i.test(value)) return 'طقم';
      if (/^pc$/i.test(value)) return 'قطعة';
      if (/^m$/i.test(value)) return 'م';
    }
    return value;
  }

  function usdRange(priceText) {
    if (!rateInfo || !rateInfo.rate) return '';
    var match = String(priceText || '').match(/¥\s*([0-9]+(?:\.[0-9]+)?)(?:\s*[–—\-]\s*([0-9]+(?:\.[0-9]+)?))?/);
    if (!match) return '';
    var low = parseFloat(match[1]) * rateInfo.rate;
    var high = match[2] ? parseFloat(match[2]) * rateInfo.rate : low;
    function money(value) {
      return value >= 100 ? value.toFixed(1) : value.toFixed(2);
    }
    var formatted = match[2] ? money(low) + '–' + money(high) : money(low);
    var unitMatch = String(priceText).match(/\/\s*([^/]+)$/);
    var unit = unitMatch ? ' / ' + localiseUnit(unitMatch[1]) : '';
    return '≈ US$' + formatted + unit;
  }

  function renderRateNote() {
    doc.querySelectorAll('[data-rate-note]').forEach(function (el) {
      if (!rateInfo || !rateInfo.rate) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      var sourceName = '<span data-en="European Central Bank reference rates via Frankfurter API">European Central Bank reference rates via Frankfurter API</span>';
      if (rateInfo.source_url) {
        sourceName = '<a href="' + esc(rateInfo.source_url) + '" target="_blank" rel="noopener">' + sourceName + '</a>';
      }
      el.innerHTML =
        '<span data-en="USD conversion">USD conversion</span>: 1 CNY = ' + rateInfo.rate.toFixed(4) + ' USD · ' +
        '<span data-en="Rate date">Rate date</span>: ' + (rateInfo.date || '—') + ' · ' +
        '<span data-en="Source">Source</span>: ' + sourceName + '. ' +
        '<span data-en="RMB prices are unchanged.">RMB prices are unchanged.</span>';
      applyLang(lang, { silent: true });
    });
  }

  /* ---------------- content rendering ---------------- */
  function categoryRow(item) {
    var tags = Array.isArray(item.tags) ? item.tags.join(' ') : item.tags || '';
    var href = 'category.html?cat=' + encodeURIComponent(item.id || '');
    var image = item.image || 'assets/img/hero-lighting.svg';
    var thumb =
      '<a class="prod-row__thumb" href="' + href + '" tabindex="-1" aria-hidden="true">' +
        '<img src="' + esc(image) + '" alt="" loading="lazy">' +
      '</a>';

    return (
      '<article class="prod-row reveal" data-tags="' + esc(tags) + '">' +
        '<span class="prod-row__num">' + esc(item.no) + '</span>' +
        thumb +
        '<span class="prod-row__name">' +
          '<b data-en="' + esc(item.name_en) + '">' + esc(item.name_en) + '</b>' +
          '<small data-en="' + esc(item.group_en) + '">' + esc(item.group_en) + '</small>' +
        '</span>' +
        '<span class="prod-row__use" data-en="' + esc(item.use_en) + '">' + esc(item.use_en) + '</span>' +
        '<a class="prod-row__go" href="' + href + '" data-en="View products →">View products →</a>' +
      '</article>'
    );
  }

  function updateCard(item) {
    if (item.tag === 'case') return caseCard(item);

    var tag = TAG_CLASS[item.tag] || '';
    var label = TAG_LABEL[item.tag] || item.tag || '';

    return (
      '<article class="ucard reveal" data-tags="' + esc(item.tag) + '">' +
        '<button class="ucard__media media-btn" type="button" data-lightbox="' + esc(item.image) + '"' +
          ' data-caption-en="' + esc(item.caption_en) + '">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.caption_en) + '" loading="lazy">' +
        '</button>' +
        '<div class="ucard__body">' +
          '<div class="ucard__meta">' +
            '<span class="tag ' + tag + '" data-en="' + esc(label) + '">' + esc(label) + '</span>' +
          '</div>' +
          '<h3 data-en="' + esc(item.title_en) + '">' + esc(item.title_en) + '</h3>' +
          '<p data-en="' + esc(item.body_en) + '">' + esc(item.body_en) + '</p>' +
        '</div>' +
      '</article>'
    );
  }

  /* 客户案例分析：横跨整行的版式，结构为「需求 → 计划 → 结果」，右侧一组关键数据。
     内容全部来自 content/updates.json 中 tag 为 case 的条目。
     每个可见文本都成对渲染 data-en / data-ar，切换语言时整块换成对应语言。 */
  function caseCard(item) {
    function pair(en, arValue) {
      return ' data-en="' + esc(en) + '"' + (arValue ? ' data-ar="' + esc(arValue) + '"' : '');
    }

    var stats = (item.stats || []).map(function (stat) {
      return (
        '<div class="ccard__stat">' +
          '<b dir="auto" data-stat-en="' + esc(stat.value) + '">' + esc(localiseStat(stat.value)) + '</b>' +
          '<small' + pair(stat.label_en, stat.label_ar) + '>' + esc(stat.label_en) + '</small>' +
        '</div>'
      );
    }).join('');

    var planEn = item.plan_en || [];
    var planAr = item.plan_ar || [];
    var plan = planEn.map(function (step, i) {
      return '<li' + pair(step, planAr[i]) + '>' + esc(step) + '</li>';
    }).join('');

    return (
      '<article class="ccard reveal" data-tags="case">' +
        '<header class="ccard__head">' +
          '<span class="tag tag--case" data-en="Client case study">Client case study</span>' +
          '<h3' + pair(item.title_en, item.title_ar) + '>' + esc(item.title_en) + '</h3>' +
          '<p class="ccard__client"' + pair(item.client_en, item.client_ar) + '>' + esc(item.client_en) + '</p>' +
        '</header>' +
        (stats ? '<div class="ccard__stats">' + stats + '</div>' : '') +
        '<div class="ccard__cols">' +
          '<div>' +
            '<h4 data-en="The brief" data-ar="المتطلبات">The brief</h4>' +
            '<p' + pair(item.brief_en, item.brief_ar) + '>' + esc(item.brief_en) + '</p>' +
          '</div>' +
          '<div>' +
            '<h4 data-en="Our plan" data-ar="خطتنا">Our plan</h4>' +
            (plan ? '<ol class="ccard__plan">' + plan + '</ol>' : '') +
          '</div>' +
          '<div>' +
            '<h4 data-en="Outcome" data-ar="النتيجة">Outcome</h4>' +
            '<p' + pair(item.outcome_en, item.outcome_ar) + '>' + esc(item.outcome_en) + '</p>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function setCategoryText(selector, en) {
    doc.querySelectorAll(selector).forEach(function (el) {
      el.setAttribute('data-en', en || '');
      el.textContent = localised(el, lang);
    });
  }

  function specRow(labelEn, value) {
    if (!value) return '';
    return (
      '<div><dt data-en="' + esc(labelEn) + '">' + esc(labelEn) + '</dt>' +
      '<dd data-spec-en="' + esc(value) + '">' + esc(localiseSpec(value)) + '</dd></div>'
    );
  }

  function categoryProductCard(item, category) {
    var model = item.model || '';
    var nameEn = item.name_en || category.name_en;
    var image = item.image || 'assets/img/hero-lighting.svg';
    var priceEn = item.price_en || item.price || 'Price on request';
    var priceUsd = usdRange(priceEn);

    return (
      '<article class="model-card reveal">' +
        '<div class="model-card__media"><img src="' + esc(image) + '" alt="' + esc(nameEn + ' ' + model) + '" loading="lazy"></div>' +
        '<div class="model-card__body">' +
          '<div class="model-card__top">' +
            '<span class="model-card__model">' + esc(model) + '</span>' +
            '<span class="model-card__price">' +
              '<span class="price-cny" dir="auto">' + esc(priceEn) + '</span>' +
              (priceUsd ? '<span class="price-usd" dir="auto" data-price-en="' + esc(priceEn) + '">' + esc(priceUsd) + '</span>' : '') +
            '</span>' +
          '</div>' +
          '<h3 data-en="' + esc(nameEn) + '">' + esc(nameEn) + '</h3>' +
          '<dl class="spec-list">' +
            specRow('Size', item.size_en || item.size) +
            specRow('Material', item.material_en) +
            specRow('Colour', item.color_en) +
            specRow('Wattage', item.wattage) +
            specRow('Voltage', item.voltage) +
            specRow('LED / IP', item.led) +
            specRow('MOQ', item.moq_en || item.moq) +
          '</dl>' +
          '<a class="btn btn--primary btn--block" href="#inquiry" data-inquiry-open data-product="' + esc(category.name_en) + '" data-en="Ask about this model">Ask about this model</a>' +
        '</div>' +
      '</article>'
    );
  }

  function renderCategoryPage() {
    var grid = doc.getElementById('categoryProductGrid');
    if (!grid) return;

    var id = '';
    try {
      id = (new URLSearchParams(window.location.search).get('cat') || '').replace(/[^a-z0-9-]/gi, '');
    } catch (e) {
      id = '';
    }

    Promise.all([
      fetchJson('content/products.json?v=' + ASSET_V),
      fetchJson('content/category-products.json?v=' + ASSET_V),
      loadRate()
    ])
      .then(function (results) {
        var categories = (results[0] && results[0].items) || [];
        var details = (results[1] && results[1].categories) || {};
        rateInfo = results[2];
        var category = categories.filter(function (item) { return item.id === id; })[0];
        if (!category) throw new Error('unknown category');

        activeCategory = category;
        setCategoryText('[data-category-name]', category.name_en);
        setCategoryText('[data-category-group]', category.group_en);
        setCategoryText('[data-category-use]', category.use_en);
        if (doc.querySelector('[data-category-name]')) {
          doc.title = t(category.name_en) + ' — Aofandisi Lighting';
        }

        var detail = details[category.id] || {};
        var products = Array.isArray(detail.products) ? detail.products : [];

        if (products.length) {
          grid.innerHTML = products.map(function (item) {
            return categoryProductCard(item, category);
          }).join('');
        } else {
          grid.innerHTML =
            '<div class="catalog-empty reveal">' +
              '<p class="eyebrow" data-en="Product list in preparation">Product list in preparation</p>' +
              '<h3 data-en="4–6 selected models will be published here">4–6 selected models will be published here</h3>' +
              '<p data-en="Model, material, colour, wattage, MOQ and a reference price range will be included. Contact us now for the current catalogue.">Model, material, colour, wattage, MOQ and a reference price range will be included. Contact us now for the current catalogue.</p>' +
              '<a class="btn btn--primary" href="#inquiry" data-inquiry-open data-product="' + esc(activeCategory ? activeCategory.name_en : '') + '" data-en="Ask for this category">Ask for this category</a>' +
            '</div>';
        }

        applyLang(lang, { silent: true });
        renderRateNote();
        refreshReveal(Array.prototype.slice.call(grid.querySelectorAll('.reveal')));
        var note = grid.parentNode.querySelector('[data-render-error]');
        if (note) note.hidden = true;
      })
      .catch(function () {
        grid.innerHTML = '';
        var note = grid.parentNode.querySelector('[data-render-error]');
        if (note) note.hidden = false;
      });
  }

  /* Socket and switch series are shown in the same catalog-row pattern as the
     eleven lighting categories: number, thumbnail, name, use and a view link.
     The extra finish photographs sit as small thumbnails inside the row. */
  function socketRow(section, index) {
    var pages = section.pages || [];
    var overview = pages[0] || { image: 'assets/img/hero-lighting.svg', caption_en: section.title_en };
    var finishes = pages.slice(1).map(function (page) {
      return (
        '<button class="prod-row__finish" type="button" data-lightbox="' + esc(page.image) + '"' +
          ' data-caption-en="' + esc(page.caption_en) + '" aria-label="' + esc(page.caption_en) + '">' +
          '<img src="' + esc(page.image) + '" alt="' + esc(page.caption_en) + '" loading="lazy">' +
        '</button>'
      );
    }).join('');

    return (
      '<article class="prod-row reveal" id="' + esc(section.id) + '">' +
        '<span class="prod-row__num">S' + (index + 1) + '</span>' +
        '<button class="prod-row__thumb" type="button" data-lightbox="' + esc(overview.image) + '"' +
          ' data-caption-en="' + esc(overview.caption_en) + '" aria-label="' + esc(overview.caption_en) + '">' +
          '<img src="' + esc(overview.image) + '" alt="' + esc(overview.caption_en) + '" loading="lazy">' +
        '</button>' +
        '<span class="prod-row__name">' +
          '<b data-en="' + esc(section.title_en) + '">' + esc(section.title_en) + '</b>' +
          '<small data-en="Sockets &amp; switches">Sockets &amp; switches</small>' +
          (finishes ? '<span class="prod-row__finishes">' + finishes + '</span>' : '') +
        '</span>' +
        '<span class="prod-row__use" data-en="' + esc(section.slogan_en) + '">' + esc(section.slogan_en) + '</span>' +
        '<button class="prod-row__go" type="button" data-lightbox="' + esc(overview.image) + '"' +
          ' data-caption-en="' + esc(overview.caption_en) + '" data-en="View finishes →">View finishes →</button>' +
      '</article>'
    );
  }

  function renderSocketPage() {
    var container = doc.getElementById('socketSections');
    if (!container) return;

    fetchJson('content/sockets.json?v=' + ASSET_V)
      .then(function (data) {
        var sections = (data && data.sections) || [];
        if (sections.length) {
          container.innerHTML = sections.map(socketRow).join('');
        } else {
          container.innerHTML =
            '<div class="catalog-empty reveal">' +
              '<p class="eyebrow" data-en="Catalogue in preparation">Catalogue in preparation</p>' +
              '<h3 data-en="Socket models will be displayed here">Socket models will be displayed here</h3>' +
            '</div>';
        }
        applyLang(lang, { silent: true });
        refreshReveal(Array.prototype.slice.call(container.querySelectorAll('.reveal')));
        var note = container.parentNode.querySelector('[data-render-error]');
        if (note) note.hidden = true;
      })
      .catch(function () {
        container.innerHTML = '';
        var note = container.parentNode.querySelector('[data-render-error]');
        if (note) note.hidden = false;
      });
  }

  /* ---------------- application know-how (15 Q&A) ---------------- */
  function knowledgeCard(item) {
    function pair(en, ar, ru) {
      return ' data-en="' + esc(en) + '"' +
        (ar ? ' data-ar="' + esc(ar) + '"' : '') +
        (ru ? ' data-ru="' + esc(ru) + '"' : '');
    }

    var pointsEn = item.points_en || [];
    var pointsAr = item.points_ar || [];
    var pointsRu = item.points_ru || [];
    var points = pointsEn.map(function (point, i) {
      return '<li' + pair(point, pointsAr[i], pointsRu[i]) + '>' + esc(point) + '</li>';
    }).join('');

    return (
      '<article class="kcard reveal" data-tags="knowledge">' +
        '<div class="kcard__q">' +
          '<span class="tag tag--knowledge"' + pair(item.category_en, item.category_ar, item.category_ru) + '>' +
            esc(item.category_en) + '</span>' +
          '<h3' + pair(item.title_en, item.title_ar, item.title_ru) + '>' + esc(item.title_en) + '</h3>' +
        '</div>' +
        '<div class="kcard__a">' +
          (item.answer_en ? '<p' + pair(item.answer_en, item.answer_ar, item.answer_ru) + '>' + esc(item.answer_en) + '</p>' : '') +
          (points ? '<ul class="kcard__list">' + points + '</ul>' : '') +
          (item.note_en ? '<p class="kcard__note"' + pair(item.note_en, item.note_ar, item.note_ru) + '>' + esc(item.note_en) + '</p>' : '') +
        '</div>' +
      '</article>'
    );
  }

  function renderKnowledge() {
    var container = doc.getElementById('knowledgeGrid');
    if (!container) return;

    fetchJson('content/knowledge.json?v=' + ASSET_V)
      .then(function (data) {
        var items = ((data && data.items) || []).slice().sort(function (a, b) {
          return (a.seq || 0) - (b.seq || 0);
        });
        if (items.length) {
          container.innerHTML = items.map(knowledgeCard).join('');
        } else {
          container.innerHTML =
            '<div class="catalog-empty reveal">' +
              '<h3 data-en="Application Q&amp;A will be published here">Application Q&amp;A will be published here</h3>' +
            '</div>';
        }
        applyLang(lang, { silent: true });
        refreshReveal(Array.prototype.slice.call(container.querySelectorAll('.reveal')));
      })
      .catch(function () {
        container.innerHTML = '';
      });
  }

  try {
    pendingFilter = (new URLSearchParams(window.location.search).get('cat') || '').replace(/[^a-z0-9]/gi, '') || null;
  } catch (e) {
    pendingFilter = null;
  }

  function renderList(config) {
    var grid = doc.getElementById(config.gridId);
    if (!grid) return;

    fetchJson(config.url)
      .then(function (data) {
        var items = (data && data.items) || [];
        // 草稿（draft: true）默认不展示，避免未核对的内容出现在线上；
        // 加 ?preview=1 可在本地先看排版。
        var showDrafts = /(^|[?&])preview=1(&|$)/.test(window.location.search);
        if (!showDrafts) {
          items = items.filter(function (item) { return !item.draft; });
        }
        if (config.onlyTags) {
          items = items.filter(function (item) { return config.onlyTags.indexOf(item.tag) > -1; });
        }
        if (config.excludeTags) {
          items = items.filter(function (item) { return config.excludeTags.indexOf(item.tag) === -1; });
        }
        if (config.pinnedFirst) {
          items = items.map(function (item, index) {
            return { item: item, index: index };
          }).sort(function (a, b) {
            /* pin: true 固定排在最前；order 为人工指定顺序，小的在前；其余保持 JSON 顺序。
               不再按 id 中的日期排序，避免页面暴露上传时间。 */
            if (!!a.item.pin !== !!b.item.pin) return a.item.pin ? -1 : 1;
            var orderA = a.item.order;
            var orderB = b.item.order;
            if (orderA != null || orderB != null) {
              if (orderA == null) return 1;
              if (orderB == null) return -1;
              if (orderA !== orderB) return orderA - orderB;
            }
            return a.index - b.index;
          }).map(function (entry) {
            return entry.item;
          });
        }
        if (config.limit) items = items.slice(0, config.limit);
        if (!items.length) throw new Error('empty');

        grid.innerHTML = items.map(config.template).join('');
        applyLang(lang, { silent: true });
        refreshReveal(Array.prototype.slice.call(grid.querySelectorAll('.reveal')));
        var note = grid.parentNode.querySelector('[data-render-error]');
        if (note) note.hidden = true;
        if (pendingFilter) {
          var preset = doc.querySelector('[data-filter="' + pendingFilter + '"]');
          if (preset) preset.click();
          pendingFilter = null;
        }
      })
      .catch(function () {
        var note = grid.parentNode.querySelector('[data-render-error]');
        if (note) note.hidden = false;
      });
  }

  /* ---------------- partner inquiry: country → real ports ---------------- */
  var partnerCountries = null;

  function countryName(country) {
    return (country && country.name && (country.name[lang] || country.name.en)) || '';
  }

  function findCountry(countries, name) {
    for (var i = 0; i < countries.length; i++) {
      if (countries[i].name.en === name) return countries[i];
    }
    return null;
  }

  function buildCountryOptions(select, countries) {
    var priority = countries.filter(function (c) { return c.priority; });
    var others = countries.filter(function (c) { return !c.priority; });

    select.innerHTML = '<option value="" data-en="Select a country">' + esc(t('Select a country')) + '</option>';

    function addGroup(labelKey, items) {
      if (!items.length) return;
      var og = doc.createElement('optgroup');
      og.setAttribute('data-group-key', labelKey);
      og.label = t(labelKey);
      items.forEach(function (c) {
        var opt = doc.createElement('option');
        opt.value = c.name.en;
        opt.setAttribute('data-code', c.code);
        opt.setAttribute('data-en', c.name.en);
        opt.setAttribute('data-ar', c.name.ar || c.name.en);
        opt.setAttribute('data-ru', c.name.ru || c.name.en);
        opt.textContent = countryName(c);
        og.appendChild(opt);
      });
      select.appendChild(og);
    }

    addGroup('Priority markets — Egypt, Middle East, Central Asia', priority);
    addGroup('All other countries', others);
  }

  function fillPorts(portSelect, countries, countryNameValue) {
    var country = findCountry(countries, countryNameValue);
    var ports = (country && country.ports) || [];
    var html = '<option value="" data-en="Select a port">' + esc(t('Select a port')) + '</option>';
    if (ports.length) {
      ports.forEach(function (p) {
        html += '<option value="' + esc(p) + '">' + esc(p) + '</option>';
      });
    } else {
      html += '<option value="Main seaport — please specify" data-en="Main seaport — please specify">' +
        esc(t('Main seaport — please specify')) + '</option>';
    }
    portSelect.innerHTML = html;
  }

  function refreshPartnerGroupLabels() {
    doc.querySelectorAll('.partner-country optgroup[data-group-key]').forEach(function (og) {
      og.label = t(og.getAttribute('data-group-key'));
    });
  }

  var countriesPromise = null;
  function ensureCountries() {
    if (partnerCountries) return Promise.resolve(partnerCountries);
    if (!countriesPromise) {
      countriesPromise = fetchJson('content/countries.json?v=' + ASSET_V).then(function (data) {
        partnerCountries = (data && data.countries) || [];
        return partnerCountries;
      });
    }
    return countriesPromise;
  }

  function initPartnerMarket() {
    var countrySelect = doc.getElementById('partnerCountry');
    var portSelect = doc.getElementById('partnerPort');
    if (!countrySelect || !portSelect) return;

    ensureCountries()
      .then(function (countries) {
        buildCountryOptions(countrySelect, countries);
        fillPorts(portSelect, countries, '');
        applyLang(lang, { silent: true });
        refreshPartnerGroupLabels();
        countrySelect.addEventListener('change', function () {
          fillPorts(portSelect, countries, countrySelect.value);
        });
      })
      .catch(function () {
        /* fallback: plain text inputs so the form still works without the data file */
        var countryFallback = doc.createElement('input');
        countryFallback.id = 'partnerCountry';
        countryFallback.name = 'Country';
        countryFallback.type = 'text';
        countryFallback.required = true;
        countryFallback.maxLength = 120;
        countryFallback.placeholder = 'Saudi Arabia';
        countrySelect.parentNode.replaceChild(countryFallback, countrySelect);
        var portFallback = doc.createElement('input');
        portFallback.id = 'partnerPort';
        portFallback.name = 'Destination port';
        portFallback.type = 'text';
        portFallback.required = true;
        portFallback.maxLength = 120;
        portFallback.placeholder = 'Jeddah';
        portSelect.parentNode.replaceChild(portFallback, portSelect);
      });
  }

  renderList({ gridId: 'productGrid', url: 'content/products.json?v=' + ASSET_V, template: categoryRow });
  renderList({ gridId: 'inspectionGrid', url: 'content/updates.json?v=' + ASSET_V, template: updateCard, pinnedFirst: true, onlyTags: ['inspection'] });
  renderList({ gridId: 'loadingGrid', url: 'content/updates.json?v=' + ASSET_V, template: updateCard, pinnedFirst: true, onlyTags: ['loading'] });
  renderList({ gridId: 'caseGrid', url: 'content/updates.json?v=' + ASSET_V, template: updateCard, pinnedFirst: true, onlyTags: ['case'] });
  renderList({ gridId: 'latestGrid', url: 'content/updates.json?v=' + ASSET_V, template: updateCard, limit: 3, pinnedFirst: true });
  renderCategoryPage();
  renderSocketPage();
  renderKnowledge();
  initUpdateTabs();
  initPartnerMarket();

  if (doc.querySelector('[data-rate-note]') && !doc.getElementById('categoryProductGrid')) {
    loadRate().then(function (info) {
      rateInfo = info;
      renderRateNote();
    });
  }

  initShare();
  initAfterSales();
  applyLang(lang);

  /* ---------------- filters ---------------- */
  /* ---------------- share dialog ---------------- */
  function initShare() {
    if (doc.querySelector('.share-fab')) return;

    var url = location.href.split('#')[0];
    var title = doc.title || 'Aofandisi Lighting';

    var iconShare = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.4 10.8 15.6 6.4M8.4 13.2l7.2 4.4"/></svg>';
    var iconWa = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.04 3C9.4 3 4 8.4 4 15.04c0 2.12.56 4.2 1.62 6.02L4 29l8.12-1.58a12 12 0 0 0 3.92.66C22.68 28.08 28 22.68 28 16.04 28 8.4 22.68 3 16.04 3zm0 22.6c-1.2 0-2.38-.24-3.48-.7l-.62-.26-4.82.94.96-4.7-.3-.62a9.9 9.9 0 0 1-1.14-4.66c0-5.48 4.46-9.94 9.94-9.94 5.48 0 9.94 4.46 9.94 9.94 0 5.48-4.46 9.94-9.94 9.94zm5.46-7.44c-.3-.15-1.76-.86-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.2 5.07 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>';
    var iconMail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>';
    var iconCopy = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1 1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20.1l1-1"/></svg>';
    var iconTg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.3 18.6 20c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 12.9 1.3 11.4c-1-.3-1-1 .2-1.5l19.1-7.4c.9-.3 1.6.2 1.3 1.8z"/></svg>';
    var iconLi = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.5 8.65 22 10.9 22 14.1V21h-4v-6.1c0-1.45-.03-3.3-2-3.3s-2.3 1.57-2.3 3.2V21H9z"/></svg>';
    var iconWx = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 4C5.36 4 2 6.91 2 10.5c0 1.99 1.07 3.76 2.74 4.94l-.7 2.06 2.4-1.17c.63.16 1.29.25 1.98.26h.41A6.43 6.43 0 0 1 8 15c0-3.59 3.36-6.5 7.5-6.5.24 0 .48.01.71.03C15.42 5.95 12.72 4 9.5 4zM7 8a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm5 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/><path d="M23 15c0-3.04-2.91-5.5-6.5-5.5S10 11.96 10 15s2.91 5.5 6.5 5.5c.64 0 1.26-.07 1.85-.21L20.5 22l-.62-1.83C21.5 19.09 23 17.19 23 15zm-8.5-1.75a.875.875 0 1 0 0 1.75.875.875 0 0 0 0-1.75zm4 0a.875.875 0 1 0 0 1.75.875.875 0 0 0 0-1.75z"/></svg>';

    var toast = doc.querySelector('.share-toast');
    if (!toast) {
      toast = doc.createElement('div');
      toast.className = 'share-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      doc.body.appendChild(toast);
    }

    function copyLink(override) {
      function done(ok) {
        var msg = ok
          ? (override && override.en ? override : { en: 'Link copied', ar: 'تم نسخ الرابط', ru: 'Ссылка скопирована' })
          : { en: 'Could not copy the link', ar: 'تعذّر نسخ الرابط', ru: 'Не удалось скопировать ссылку' };
        toast.textContent = msg[lang] || msg.en;
        toast.classList.add('is-on');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      } else {
        try {
          var field = doc.createElement('textarea');
          field.value = url;
          field.style.position = 'fixed';
          field.style.opacity = '0';
          doc.body.appendChild(field);
          field.select();
          var copied = doc.execCommand('copy');
          doc.body.removeChild(field);
          done(copied);
        } catch (e) {
          done(false);
        }
      }
    }

    var fab = doc.createElement('button');
    fab.className = 'share-fab';
    fab.type = 'button';
    fab.setAttribute('data-aria-en', 'Share this page');
    fab.setAttribute('data-aria-ar', 'شارك هذه الصفحة');
    fab.setAttribute('data-aria-ru', 'Поделиться страницей');
    fab.innerHTML = iconShare;

    var modal = doc.createElement('div');
    modal.className = 'share-modal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="share-modal__box" role="dialog" aria-modal="true" aria-labelledby="shareTitle">' +
        '<button class="share-modal__close" type="button" data-share-close data-aria-en="Close" data-aria-ar="إغلاق" data-aria-ru="Закрыть">×</button>' +
        '<h3 id="shareTitle" data-en="Share this page" data-ar="شارك هذه الصفحة" data-ru="Поделиться страницей">Share this page</h3>' +
        '<p class="share-modal__hint" data-en="Send this link to a colleague or customer." data-ar="أرسل هذا الرابط إلى زميل أو عميل." data-ru="Отправьте эту ссылку коллеге или клиенту.">Send this link to a colleague or customer.</p>' +
        '<a class="share-modal__url" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url) + '</a>' +
        '<div class="share-modal__actions">' +
          (typeof navigator.share === 'function' ? '<button type="button" data-share="m-native">' + iconShare + '<span data-en="System share" data-ar="مشاركة النظام" data-ru="Система">System share</span></button>' : '') +
          '<a data-share="m-wa" href="#" target="_blank" rel="noopener">' + iconWa + '<span data-en="WhatsApp" data-ar="واتساب" data-ru="WhatsApp">WhatsApp</span></a>' +
          '<button type="button" data-share="m-wx">' + iconWx + '<span data-en="WeChat" data-ar="وي تشات" data-ru="WeChat">WeChat</span></button>' +
          '<a data-share="m-tg" href="#" target="_blank" rel="noopener">' + iconTg + '<span data-en="Telegram" data-ar="تيليجرام" data-ru="Telegram">Telegram</span></a>' +
          '<a data-share="m-mail" href="#">' + iconMail + '<span data-en="Email" data-ar="البريد الإلكتروني" data-ru="Почта">Email</span></a>' +
          '<a data-share="m-li" href="#" target="_blank" rel="noopener">' + iconLi + '<span data-en="LinkedIn" data-ar="لينكدإن" data-ru="LinkedIn">LinkedIn</span></a>' +
          '<button type="button" data-share="m-copy">' + iconCopy + '<span data-en="Copy link" data-ar="نسخ الرابط" data-ru="Копировать ссылку">Copy link</span></button>' +
        '</div>' +
      '</div>';

    modal.querySelector('[data-share="m-wa"]').href = 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url);
    modal.querySelector('[data-share="m-tg"]').href = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title);
    modal.querySelector('[data-share="m-mail"]').href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(url);
    modal.querySelector('[data-share="m-li"]').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);

    doc.body.appendChild(fab);
    doc.body.appendChild(modal);

    function openModal() {
      modal.hidden = false;
      doc.documentElement.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.hidden = true;
      doc.documentElement.style.overflow = '';
    }

    fab.addEventListener('click', openModal);

    modal.addEventListener('click', function (e) {
      if (e.target === modal || (e.target.closest && e.target.closest('[data-share-close]'))) closeModal();
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    var nativeBtn = modal.querySelector('[data-share="m-native"]');
    if (nativeBtn) {
      nativeBtn.addEventListener('click', function () {
        closeModal();
        navigator.share({ title: title, text: title, url: url }).catch(function () {});
      });
    }

    modal.querySelector('[data-share="m-copy"]').addEventListener('click', function () { copyLink(); });

    /* WeChat has no web share URL: copy the link, then try to open the app so
       the visitor can paste it into a chat (WeChat renders the link card). */
    modal.querySelector('[data-share="m-wx"]').addEventListener('click', function () {
      copyLink({
        en: 'Link copied — open WeChat and paste it into a chat',
        ar: 'تم نسخ الرابط — افتح وي تشات والصقه في محادثة',
        ru: 'Ссылка скопирована — откройте WeChat и вставьте её в чат'
      });
      if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) {
        setTimeout(function () { window.location.href = 'weixin://'; }, 800);
      }
    });
  }

  /* ---------------- after-sales: summary card opens the claim form ---------------- */
  var afterSalesModal = null;

  function syncAfterSalesClaim(record) {
    var config = window.AOFANDISI_ORDER_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      return Promise.reject(new Error('Claim storage is not configured'));
    }
    return fetch(config.supabaseUrl.replace(/\/$/, '') + '/rest/v1/after_sales_claims', {
      method: 'POST',
      headers: {
        apikey: config.supabaseAnonKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(record)
    }).then(function (response) {
      if (!response.ok) throw new Error('Claim sync HTTP ' + response.status);
    });
  }

  function buildAfterSales() {
    var box = doc.createElement('div');
    box.className = 'inquiry after-sales-modal';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'asTitle');
    box.innerHTML =
      '<div class="inquiry__panel" role="document">' +
        '<button class="inquiry__close" type="button" aria-label="Close" data-aria-en="Close">✕</button>' +
        contactTabs('aftersales') +
        '<p class="eyebrow" data-en="After-sales support" data-ar="الدعم بعد البيع" data-ru="Послепродажное обслуживание">After-sales support</p>' +
        '<h2 id="asTitle" data-en="Warranty claim or product issue" data-ar="مطالبة ضمان أو مشكلة في المنتج" data-ru="Гарантийный случай или проблема с товаром">Warranty claim or product issue</h2>' +
        '<p class="inquiry__lead" data-en="Fill this in and WhatsApp opens with your details ready to send. Add fault photos or video in the chat; initial assessment within 2 working days." data-ar="املأ النموذج ليفتح واتساب مع بياناتك جاهزة للإرسال. أرسل صورًا أو فيديو للعطل في المحادثة؛ التقييم المبدئي خلال يومي عمل." data-ru="Заполните форму — откроется WhatsApp с готовым сообщением. Фото или видео неисправности отправьте в чат; первичная оценка — в течение 2 рабочих дней.">Fill this in and WhatsApp opens with your details ready to send. Add fault photos or video in the chat; initial assessment within 2 working days.</p>' +
        '<form class="inquiry__form" id="afterSalesForm" novalidate>' +
          '<label for="asName" data-en="Your name" data-ar="اسمك" data-ru="Ваше имя">Your name</label>' +
          '<input id="asName" type="text" required maxlength="80" autocomplete="name">' +
          '<label for="asCompany" data-en="Company name / brand" data-ar="اسم الشركة / العلامة التجارية" data-ru="Компания / бренд">Company name / brand</label>' +
          '<input id="asCompany" type="text" required maxlength="120" autocomplete="organization">' +
          '<label for="asCountry" data-en="Country" data-ar="الدولة" data-ru="Страна">Country</label>' +
          '<select id="asCountry" class="partner-country" required>' +
            '<option value="" data-en="Select a country" data-ar="اختر الدولة" data-ru="Выберите страну">Select a country</option>' +
          '</select>' +
          '<label for="asOrder" data-en="Order / PI number" data-ar="رقم الطلب / PI" data-ru="Номер заказа / PI">Order / PI number</label>' +
          '<input id="asOrder" type="text" required maxlength="60" placeholder="AFHA18">' +
          '<label for="asProduct" data-en="Product model / category" data-ar="موديل المنتج / الفئة" data-ru="Модель / категория">Product model / category</label>' +
          '<input id="asProduct" type="text" required maxlength="120">' +
          '<label for="asQty" data-en="Quantity affected" data-ar="الكمية المتأثرة" data-ru="Количество с дефектом">Quantity affected</label>' +
          '<input id="asQty" type="text" inputmode="numeric" required maxlength="20">' +
          '<label for="asIssue" data-en="Issue type" data-ar="نوع المشكلة" data-ru="Тип проблемы">Issue type</label>' +
          '<select id="asIssue" required>' +
            '<option value="" data-en="Select an issue" data-ar="اختر نوع المشكلة" data-ru="Выберите проблему">Select an issue</option>' +
            '<option value="Driver failure" data-en="Driver failure" data-ar="عطل في محول القيادة" data-ru="Неисправность драйвера">Driver failure</option>' +
            '<option value="LEDs not lighting or flickering" data-en="LEDs not lighting or flickering" data-ar="الصمامات لا تضيء أو تومض" data-ru="Диоды не горят или мерцают">LEDs not lighting or flickering</option>' +
            '<option value="Colour temperature deviation" data-en="Colour temperature deviation" data-ar="انحراف درجة حرارة اللون" data-ru="Отклонение цветовой температуры">Colour temperature deviation</option>' +
            '<option value="Excessive lumen depreciation" data-en="Excessive lumen depreciation" data-ar="تدهور مفرط في التدفق الضوئي" data-ru="Чрезмерная деградация светового потока">Excessive lumen depreciation</option>' +
            '<option value="Solder or connector defect" data-en="Solder or connector defect" data-ar="عيب في اللحام أو الموصلات" data-ru="Дефект пайки или соединителей">Solder or connector defect</option>' +
            '<option value="Damage on arrival" data-en="Damage on arrival" data-ar="تلف عند الوصول" data-ru="Повреждение при доставке">Damage on arrival</option>' +
            '<option value="Other" data-en="Other" data-ar="أخرى" data-ru="Другое">Other</option>' +
          '</select>' +
          '<label for="asDesc" data-en="Description (optional)" data-ar="الوصف (اختياري)" data-ru="Описание (необязательно)">Description (optional)</label>' +
          '<textarea id="asDesc" rows="3" maxlength="600"></textarea>' +
          '<button class="btn btn--primary btn--block" type="submit" data-en="Send on WhatsApp" data-ar="أرسل عبر واتساب" data-ru="Отправить в WhatsApp">Send on WhatsApp</button>' +
          '<p class="inquiry__status" id="claimSyncStatus" role="status" aria-live="polite" hidden></p>' +
          '<p class="inquiry__privacy" data-en="Defective items never need to be returned. Your order includes 3% free claim spare parts." data-ar="لا حاجة لإرجاع المنتجات المعيبة أبدًا. يشمل طلبك 3% قطع غيار مجانية للمطالبات." data-ru="Брак возвращать не нужно. С вашим заказом идут 3% бесплатных запчастей.">Defective items never need to be returned. Your order includes 3% free claim spare parts.</p>' +
        '</form>' +
        '<div class="claim-result" id="claimResult" hidden>' +
          '<p data-en="Claim link ready — it is also included in the WhatsApp message. Forward it to your team; the page can be printed or saved as a PDF." data-ar="رابط المطالبة جاهز — وهو مضمّن أيضًا في رسالة واتساب. أعد توجيهه إلى فريقك؛ يمكن طباعة الصفحة أو حفظها بصيغة PDF." data-ru="Ссылка на заявку готова — она также есть в сообщении WhatsApp. Перешлите её сотрудникам; страницу можно распечатать или сохранить в PDF.">Claim link ready — it is also included in the WhatsApp message. Forward it to your team; the page can be printed or saved as a PDF.</p>' +
          '<a class="claim-result__url" href="#" target="_blank" rel="noopener">claim</a>' +
          '<button type="button" class="btn btn--light btn--sm" data-claim-copy data-en="Copy claim link" data-ar="نسخ رابط المطالبة" data-ru="Копировать ссылку">Copy claim link</button>' +
        '</div>' +
      '</div>';
    doc.body.appendChild(box);

    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.inquiry__close')) closeAfterSales();
    });

    box.querySelector('#afterSalesForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      function val(id) {
        var el = box.querySelector('#' + id);
        return el ? el.value.trim() : '';
      }
      var desc = val('asDesc');
      var stamp = new Date();
      var claimId = 'AS-' + stamp.toISOString().slice(0, 10).replace(/-/g, '') + '-' +
        Math.random().toString(36).slice(2, 8).toUpperCase();
      var claimParams = [
        ['id', claimId],
        ['date', stamp.toISOString().slice(0, 10)],
        ['name', val('asName')],
        ['company', val('asCompany')],
        ['country', val('asCountry')],
        ['order', val('asOrder')],
        ['product', val('asProduct')],
        ['qty', val('asQty')],
        ['issue', val('asIssue')],
        ['lang', lang]
      ];
      if (desc) claimParams.push(['desc', desc]);
      var claimUrl = 'https://aofandisi.com/claim.html?' + claimParams.map(function (pair) {
        return pair[0] + '=' + encodeURIComponent(pair[1]);
      }).join('&');

      var submitButton = form.querySelector('button[type="submit"]');
      var syncStatus = box.querySelector('#claimSyncStatus');
      var result = box.querySelector('#claimResult');
      submitButton.disabled = true;
      result.hidden = true;
      syncStatus.hidden = false;
      syncStatus.className = 'inquiry__status';
      syncStatus.textContent = t('Sending…');
      var pendingWindow = window.open('about:blank', '_blank');

      syncAfterSalesClaim({
        claim_id: claimId,
        submitted_on: stamp.toISOString().slice(0, 10),
        customer_name: val('asName'),
        company_name: val('asCompany'),
        country: val('asCountry'),
        order_reference: val('asOrder'),
        product_reference: val('asProduct'),
        quantity_affected: val('asQty'),
        issue_type: val('asIssue'),
        description: desc || null
      }).then(function () {
        var lines = [
          'After-sales request — aofandisi.com',
          'Name: ' + val('asName'),
          'Company / brand: ' + val('asCompany'),
          'Country: ' + val('asCountry'),
          'Order / PI: ' + val('asOrder'),
          'Product: ' + val('asProduct'),
          'Quantity affected: ' + val('asQty'),
          'Issue: ' + val('asIssue')
        ];
        if (desc) lines.push('Description: ' + desc);
        lines.push('Claim ID: ' + claimId);
        lines.push('Claim link: ' + claimUrl);
        lines.push('(Photos / video will follow in this chat.)');
        var link = 'https://wa.me/8615515445998?text=' + encodeURIComponent(lines.join('\n'));
        if (pendingWindow && !pendingWindow.closed) pendingWindow.location.href = link;
        else window.location.href = link;

        syncStatus.hidden = true;
        result.hidden = false;
        var urlEl = result.querySelector('.claim-result__url');
        urlEl.href = claimUrl;
        urlEl.textContent = claimId;
        var copyBtn = result.querySelector('[data-claim-copy]');
        copyBtn.onclick = function () {
          function copied() {
            copyBtn.textContent = lang === 'ar' ? 'تم النسخ' : lang === 'ru' ? 'Скопировано' : 'Copied';
            setTimeout(function () { applyLang(lang, { silent: true }); }, 1800);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(claimUrl).then(copied, copied);
          } else {
            var f = doc.createElement('textarea');
            f.value = claimUrl;
            doc.body.appendChild(f);
            f.select();
            try { doc.execCommand('copy'); } catch (err) {}
            doc.body.removeChild(f);
            copied();
          }
        };
        result.scrollIntoView({ block: 'nearest' });
      }).catch(function (error) {
        if (pendingWindow && !pendingWindow.closed) pendingWindow.close();
        syncStatus.hidden = false;
        syncStatus.className = 'inquiry__status is-error';
        syncStatus.textContent = lang === 'ar'
          ? 'تعذر حفظ المطالبة. تحقق من الاتصال وحاول مرة أخرى؛ لم يتم فتح واتساب بعد.'
          : lang === 'ru'
            ? 'Не удалось сохранить заявку. Проверьте подключение и повторите; WhatsApp ещё не открыт.'
            : 'The claim could not be saved. Check your connection and try again; WhatsApp has not been opened yet.';
        console.warn('After-sales claim was not synced', error);
      }).then(function () {
        submitButton.disabled = false;
        applyLang(lang, { silent: true });
      });
    });

    box.querySelector('[data-inquiry-open]').addEventListener('click', closeAfterSales);

    return box;
  }

  function openAfterSales() {
    if (!afterSalesModal) afterSalesModal = buildAfterSales();
    var countrySelect = afterSalesModal.querySelector('#asCountry');
    if (!countrySelect.getAttribute('data-loaded')) {
      ensureCountries().then(function (countries) {
        buildCountryOptions(countrySelect, countries);
        countrySelect.setAttribute('data-loaded', '1');
        applyLang(lang, { silent: true });
        refreshPartnerGroupLabels();
      }).catch(function () { /* keep the placeholder option */ });
    }
    afterSalesModal.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    applyLang(lang, { silent: true });
    setTimeout(function () {
      var first = afterSalesModal.querySelector('#asName');
      if (first) first.focus();
    }, 30);
  }

  function closeAfterSales() {
    if (!afterSalesModal) return;
    afterSalesModal.classList.remove('is-open');
    doc.body.style.overflow = '';
  }

  function initAfterSales() {
    doc.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-after-sales-open]');
      if (!trigger) return;
      e.preventDefault();
      openAfterSales();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAfterSales();
    });
    if (location.hash === '#after-sales') {
      setTimeout(openAfterSales, 350);
    }
  }

  /* ---------------- daily update tabs: one section at a time ---------------- */
  function initUpdateTabs() {
    var bar = doc.querySelector('[data-update-tabs]');
    if (!bar) return;

    var names = ['all', 'inspection', 'loading', 'cases', 'knowledge', 'markets'];
    var panels = {};
    names.forEach(function (name) {
      if (name !== 'all') panels[name] = doc.getElementById(name);
    });

    function activate(name) {
      if (names.indexOf(name) < 0) name = 'inspection';
      bar.querySelectorAll('[data-update-tab]').forEach(function (btn) {
        var on = btn.getAttribute('data-update-tab') === name;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      names.forEach(function (key) {
        if (key === 'all') return;
        var panel = panels[key];
        if (!panel) return;
        var visible = name === 'all' || name === key;
        panel.hidden = !visible;
        if (visible) {
          panel.querySelectorAll('.reveal').forEach(function (el) {
            el.classList.add('is-visible');
          });
        }
      });
      if (name !== 'all') {
        try {
          var url = new URL(location.href);
          if (name === 'inspection') url.searchParams.delete('tab');
          else url.searchParams.set('tab', name);
          history.replaceState(null, '', url.toString());
        } catch (e) { /* ignore */ }
      }
    }

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-update-tab]');
      if (!btn) return;
      activate(btn.getAttribute('data-update-tab'));
    });

    var initial = 'inspection';
    try {
      var fromQuery = new URLSearchParams(location.search).get('tab');
      var fromHash = (location.hash || '').replace('#', '');
      if (fromQuery && names.indexOf(fromQuery) > -1) initial = fromQuery;
      else if (fromHash && names.indexOf(fromHash) > -1) initial = fromHash;
    } catch (e) { /* ignore */ }
    activate(initial);
  }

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
    var capEn = trigger.getAttribute('data-caption-en') || '';
    openLightbox(src, t(capEn));
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------------- inquiry modal ---------------- */
  var inquiry = null;
  var lastFocus = null;
  var productOptionsLoaded = false;

  var CATEGORY_MOQ = [
    { name: 'Pendant Light', moq: 30, unit: 'sets' },
    { name: 'Ceiling Light', moq: 30, unit: 'sets' },
    { name: 'Office Panel Light', moq: 30, unit: 'sets' },
    { name: 'Downlight', moq: 100, unit: 'sets' },
    { name: 'Lighting Bracket', moq: 500, unit: 'sets' },
    { name: 'Track Light', moq: 100, unit: 'sets' },
    { name: 'Grille Light / Flood Light', moq: 100, unit: 'sets' },
    { name: 'Wall Lamp / Sconce', moq: 50, unit: 'sets' },
    { name: 'Track Aluminium Profile', moq: 500, unit: 'sets' },
    { name: 'LED Strip Light', moq: 3000, unit: 'm' },
    { name: 'Mirror Light', moq: 100, unit: 'sets' },
    { name: 'Sockets & switches', moq: 100, unit: 'sets' }
  ];
  var EXTRA_PRODUCTS = ['Other / not listed', 'Multiple categories / mixed container'];

  function categoryByName(name) {
    for (var i = 0; i < CATEGORY_MOQ.length; i++) {
      if (CATEGORY_MOQ[i].name === name) return CATEGORY_MOQ[i];
    }
    return null;
  }

  function fillProductOptions(select) {
    var names = CATEGORY_MOQ.map(function (c) { return c.name; }).concat(EXTRA_PRODUCTS);
    select.innerHTML = '<option value="" data-en="Select a product">' + esc(t('Select a product')) + '</option>' +
      names.map(function (name) {
        return '<option value="' + esc(name) + '" data-en="' + esc(name) + '">' + esc(name) + '</option>';
      }).join('');
    applyLang(lang, { silent: true });
    productOptionsLoaded = true;
  }

  /* Quantity is driven by the MOQ table in "How we work": picking a category
     fills the quantity select with 1×, 2×, 3×, 5× and 10× its MOQ. */
  function fillQuantity(select, noteEl, productName, displayName) {
    if (!select) return;
    if (!productName) {
      select.innerHTML = '<option value="" data-en="Select a product first">' + esc(t('Select a product first')) + '</option>';
      select.disabled = true;
      if (noteEl) { noteEl.hidden = true; noteEl.textContent = ''; }
      return;
    }
    var cat = categoryByName(productName);
    var html;
    if (cat && cat.moq > 0) {
      var unit = cat.unit === 'm' ? t('m') : t('sets');
      html = '<option value="" data-en="Select quantity">' + esc(t('Select quantity')) + '</option>';
      [1, 2, 3, 5, 10].forEach(function (mult) {
        var total = cat.moq * mult;
        var suffix = mult === 1 ? ' (MOQ)' : ' (' + mult + ' × MOQ)';
        var value = total.toLocaleString('en-US') + ' ' + cat.unit + suffix;
        var label = total.toLocaleString('en-US') + ' ' + unit + suffix;
        html += '<option value="' + esc(value) + '">' + esc(label) + '</option>';
      });
      html += '<option value="Below MOQ — trial order" data-en="Below MOQ — trial order">' + esc(t('Below MOQ — trial order')) + '</option>';
      html += '<option value="Full container / mixed categories" data-en="Full container / mixed categories">' + esc(t('Full container / mixed categories')) + '</option>';
    } else {
      html = '<option value="" data-en="Select quantity">' + esc(t('Select quantity')) + '</option>' +
        '<option value="To be advised — we will confirm" data-en="To be advised — we will confirm">' + esc(t('To be advised — we will confirm')) + '</option>' +
        '<option value="Full container / mixed categories" data-en="Full container / mixed categories">' + esc(t('Full container / mixed categories')) + '</option>';
    }
    select.innerHTML = html;
    select.disabled = false;
    if (noteEl) {
      if (cat && cat.moq > 0) {
        var u = cat.unit === 'm' ? t('m') : t('sets');
        noteEl.hidden = false;
        noteEl.textContent = t('MOQ') + ': ' + cat.moq.toLocaleString('en-US') + ' ' + u + ' · ' + (displayName || productName);
      } else {
        noteEl.hidden = true;
        noteEl.textContent = '';
      }
    }
  }

  /* Shared top tabs so the inquiry and after-sales entries sit side by side. */
  function contactTabs(active) {
    function btn(key, en, ar, ru, attr) {
      var on = active === key;
      return '<button type="button" class="contact-tabs__btn' + (on ? ' is-active' : '') + '"' + (on ? '' : ' ' + attr) +
        ' data-en="' + en + '" data-ar="' + ar + '" data-ru="' + ru + '">' + en + '</button>';
    }
    return '<div class="contact-tabs">' +
      btn('inquiry', 'New inquiry', 'استفسار جديد', 'Новый запрос', 'data-inquiry-open') +
      btn('aftersales', 'After-sales', 'ما بعد البيع', 'Сервис', 'data-after-sales-open') +
    '</div>';
  }

  function buildInquiry() {
    var box = doc.createElement('div');
    box.className = 'inquiry';
    box.id = 'inquiryModal';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'inquiryTitle');
    box.innerHTML =
      '<div class="inquiry__panel" role="document">' +
        '<button class="inquiry__close" type="button" aria-label="Close" data-aria-en="Close">✕</button>' +
        contactTabs('inquiry') +
        '<p class="eyebrow" data-en="Inquiry">Inquiry</p>' +
        '<h2 id="inquiryTitle" data-en="Tell us what you need">Tell us what you need</h2>' +
        '<p class="inquiry__lead" data-en="Four details are enough for a quotation. We reply within one working day.">Four details are enough for a quotation. We reply within one working day.</p>' +
        '<form class="inquiry__form" id="inquiryForm" novalidate>' +
          '<label for="inqName" data-en="Your name">Your name</label>' +
          '<input id="inqName" name="Customer name" type="text" autocomplete="name" required maxlength="80" placeholder="Your name" data-placeholder-en="Your name">' +
          '<label for="inqCompany" data-en="Company name / brand">Company name / brand</label>' +
          '<input id="inqCompany" name="Company" type="text" autocomplete="organization" required maxlength="120" placeholder="Company or brand — e.g. ABC Lighting" data-placeholder-en="Company or brand — e.g. ABC Lighting">' +
          '<label for="inqCountry" data-en="Country">Country</label>' +
          '<select id="inqCountry" class="partner-country" name="Country" required>' +
            '<option value="" data-en="Select a country">' + esc(t('Select a country')) + '</option>' +
          '</select>' +
          '<label for="inqPort" data-en="Destination port">Destination port</label>' +
          '<select id="inqPort" name="Destination port" required>' +
            '<option value="" data-en="Select a port">' + esc(t('Select a port')) + '</option>' +
          '</select>' +
          '<label for="inqProduct" data-en="Product">Product</label>' +
          '<select id="inqProduct" name="Product" required>' +
            '<option value="" data-en="Select a product">' + esc(t('Select a product')) + '</option>' +
          '</select>' +
          '<label for="inqQty" data-en="Quantity">Quantity</label>' +
          '<select id="inqQty" name="Quantity" required disabled>' +
            '<option value="" data-en="Select a product first">' + esc(t('Select a product first')) + '</option>' +
          '</select>' +
          '<p class="inquiry__moq" id="inqMoqNote" hidden></p>' +
          '<label for="inqPreviousOrder" data-en="Repeat order? Previous order / PI number (optional)" data-ar="طلب متكرر؟ رقم الطلب / PI السابق (اختياري)" data-ru="Повторный заказ? Предыдущий заказ / PI (необязательно)">Repeat order? Previous order / PI number (optional)</label>' +
          '<input id="inqPreviousOrder" name="Previous order / PI" type="text" maxlength="100" placeholder="e.g. AFHA18" data-placeholder-en="e.g. AFHA18" data-placeholder-ar="مثال: AFHA18" data-placeholder-ru="Например: AFHA18">' +
          '<label for="inqContact" data-en="Email or WhatsApp (optional, so we can reply)">Email or WhatsApp (optional, so we can reply)</label>' +
          '<input id="inqContact" name="Contact" type="text" autocomplete="email" maxlength="120" placeholder="name@company.com or +20 …" data-placeholder-en="name@company.com or +20 …">' +
          '<p class="inquiry__privacy" data-en="Your details are used only to answer this inquiry. They are not published.">Your details are used only to answer this inquiry. They are not published.</p>' +
          '<button class="btn btn--primary btn--block" type="submit" id="inquirySubmit" data-en="Send inquiry">Send inquiry</button>' +
          '<a class="btn btn--light btn--block" id="inquiryWhatsapp" href="https://wa.me/8615837848108" target="_blank" rel="noopener" data-en="Send on WhatsApp instead">Send on WhatsApp instead</a>' +
          '<p class="inquiry__status" id="inquiryStatus" role="status" aria-live="polite" hidden></p>' +
        '</form>' +
      '</div>';
    doc.body.appendChild(box);

    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.inquiry__close')) closeInquiry();
    });

    var form = box.querySelector('#inquiryForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      submitInquiry(form, box);
    });

    box.querySelector('#inquiryWhatsapp').addEventListener('click', function () {
      updateWhatsappLink(box);
    });

    box.querySelectorAll('input, select').forEach(function (field) {
      field.addEventListener('input', function () {
        updateWhatsappLink(box);
      });
      field.addEventListener('change', function () {
        updateWhatsappLink(box);
      });
    });

    /* country drives the destination port; product drives the MOQ-based quantity */
    var countryField = box.querySelector('#inqCountry');
    var portField = box.querySelector('#inqPort');
    var productField = box.querySelector('#inqProduct');
    var qtyField = box.querySelector('#inqQty');
    var moqNote = box.querySelector('#inqMoqNote');
    if (countryField && portField) {
      countryField.addEventListener('change', function () {
        fillPorts(portField, partnerCountries || [], countryField.value);
      });
    }
    if (productField && qtyField) {
      productField.addEventListener('change', function () {
        var chosen = productField.options[productField.selectedIndex];
        fillQuantity(qtyField, moqNote, productField.value, chosen ? chosen.textContent : '');
      });
    }

    var afterSalesBtn = box.querySelector('[data-after-sales-open]');
    if (afterSalesBtn) {
      afterSalesBtn.addEventListener('click', closeInquiry);
    }

    return box;
  }

  function openInquiry(trigger) {
    lastFocus = trigger || doc.activeElement;
    if (!inquiry) inquiry = buildInquiry();
    var select = inquiry.querySelector('#inqProduct');
    if (!productOptionsLoaded) {
      fillProductOptions(select);
    }
    var preset = (trigger && trigger.getAttribute) ? trigger.getAttribute('data-product') : '';
    if (preset && select) {
      select.value = preset;
      if (select.value === preset) {
        var chosen = select.options[select.selectedIndex];
        fillQuantity(inquiry.querySelector('#inqQty'), inquiry.querySelector('#inqMoqNote'), preset, chosen ? chosen.textContent : '');
      }
    }
    ensureCountries().then(function (countries) {
      var countryField = inquiry.querySelector('#inqCountry');
      if (countryField && !countryField.getAttribute('data-loaded')) {
        buildCountryOptions(countryField, countries);
        countryField.setAttribute('data-loaded', '1');
        fillPorts(inquiry.querySelector('#inqPort'), countries, '');
        applyLang(lang, { silent: true });
        refreshPartnerGroupLabels();
      }
    }).catch(function () { /* keep the placeholder selects */ });
    inquiry.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    applyLang(lang, { silent: true });
    setTimeout(function () {
      var first = inquiry.querySelector('#inqName');
      if (first) first.focus();
    }, 30);
  }

  function closeInquiry() {
    if (!inquiry) return;
    inquiry.classList.remove('is-open');
    doc.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function inquiryValues(box) {
    var nameField = box.querySelector('#inqName');
    var companyField = box.querySelector('#inqCompany');
    return {
      name: nameField ? nameField.value.trim() : '',
      company: companyField ? companyField.value.trim() : '',
      country: box.querySelector('#inqCountry').value.trim(),
      port: box.querySelector('#inqPort').value.trim(),
      product: box.querySelector('#inqProduct').value,
      qty: box.querySelector('#inqQty').value.trim(),
      previousOrder: box.querySelector('#inqPreviousOrder').value.trim(),
      contact: box.querySelector('#inqContact').value.trim()
    };
  }

  function updateWhatsappLink(box) {
    var v = inquiryValues(box);
    var text = 'Hello Aofandisi Lighting,\n' +
      'Name: ' + (v.name || '—') + '\n' +
      'Company / brand: ' + (v.company || '—') + '\n' +
      'Country: ' + (v.country || '—') + '\n' +
      'Destination port: ' + (v.port || '—') + '\n' +
      'Product: ' + (v.product || '—') + '\n' +
      'Quantity: ' + (v.qty || '—') +
      (v.previousOrder ? '\nRepeat of previous order / PI: ' + v.previousOrder : '') +
      (v.contact ? '\nContact: ' + v.contact : '');
    var link = box.querySelector('#inquiryWhatsapp');
    link.href = 'https://wa.me/8615837848108?text=' + encodeURIComponent(text);
  }

  function submitInquiry(form, box) {
    var status = box.querySelector('#inquiryStatus');
    var button = box.querySelector('#inquirySubmit');
    var v = inquiryValues(box);

    if (!v.name || !v.company || !v.country || !v.port || !v.product || !v.qty) {
      status.hidden = false;
      status.className = 'inquiry__status is-error';
      status.textContent = t('Please fill in your name, company, country, destination port, product and quantity.');
      return;
    }

    updateWhatsappLink(box);
    button.disabled = true;
    button.textContent = t('Sending…');
    status.hidden = true;

    var payload = {
      _subject: 'New inquiry from aofandisi.com',
      _template: 'table',
      _captcha: 'false',
      'Customer name': v.name,
      Company: v.company,
      Country: v.country,
      'Destination port': v.port,
      Product: v.product,
      Quantity: v.qty,
      'Previous order / PI': v.previousOrder || 'Not provided',
      Contact: v.contact || 'Not provided',
      Page: window.location.href,
      Language: lang
    };

    fetch('https://formsubmit.co/ajax/1170315241@qq.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json().catch(function () { return {}; });
      })
      .then(function (data) {
        if (data && (data.success === false || data.success === 'false')) {
          throw new Error(data.message || 'Form service rejected the request');
        }
        status.hidden = false;
        status.className = 'inquiry__status is-success';
        status.textContent = t('Thank you — your inquiry has been sent. We reply within one working day.');
        form.querySelectorAll('input, select, button[type="submit"]').forEach(function (el) {
          el.disabled = true;
        });
        button.textContent = t('Inquiry sent');
      })
      .catch(function () {
        status.hidden = false;
        status.className = 'inquiry__status is-error';
        status.innerHTML = esc(t('The form could not be sent. Use WhatsApp or email — your details are already filled in.')) +
          ' <a href="mailto:1170315241@qq.com?subject=' + encodeURIComponent('Lighting inquiry') +
          '&body=' + encodeURIComponent('Name: ' + v.name + '\nCompany / brand: ' + v.company + '\nCountry: ' + v.country + '\nPort: ' + v.port + '\nProduct: ' + v.product + '\nQuantity: ' + v.qty + '\nPrevious order / PI: ' + (v.previousOrder || 'Not provided') + '\nContact: ' + v.contact) +
          '">' + esc(t('Open email')) + '</a>.';
        button.disabled = false;
        button.textContent = t('Send inquiry');
      });
  }

  doc.addEventListener('click', function (e) {
    var trigger = e.target.closest('a[href*="#inquiry"], a[href*="#contact"], [data-inquiry-open]');
    if (!trigger) return;
    var href = trigger.getAttribute('href') || '';
    /* Only intercept links that lead to a contact/inquiry section, not the
       section anchor itself when a form is already visible. */
    if (href && href.indexOf('#') === -1 && href.indexOf('contact') === -1 && href.indexOf('inquiry') === -1) return;
    e.preventDefault();
    openInquiry(trigger);
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeInquiry();
  });

  /* ---------------- route forms (starter / partner) ---------------- */
  function routeFormPayload(form) {
    var data = new FormData(form);
    var payload = {
      _subject: (form.querySelector('[name="_subject"]') || {}).value || 'New route inquiry — aofandisi.com',
      _template: 'table',
      _captcha: 'false',
      Route: form.getAttribute('data-route-form') || '',
      Page: window.location.href,
      Language: lang
    };
    data.forEach(function (value, key) {
      if (!key || key.charAt(0) === '_') return;
      var text = String(value).trim();
      if (!text) return;
      payload[key] = payload[key] ? payload[key] + ', ' + text : text;
    });
    return payload;
  }

  function routeWhatsappText(payload) {
    var lines = ['Hello Aofandisi Lighting,'];
    Object.keys(payload).forEach(function (key) {
      if (key.charAt(0) === '_' || key === 'Page' || key === 'Language' || key === 'Route') return;
      lines.push(key + ': ' + payload[key]);
    });
    return lines.join('\n');
  }

  function bindRouteForm(form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var status = form.querySelector('[data-form-status]');
      var button = form.querySelector('[type="submit"]');
      var payload = routeFormPayload(form);
      var whatsapp = 'https://wa.me/8615837848108?text=' + encodeURIComponent(routeWhatsappText(payload));
      var mailBody = encodeURIComponent(routeWhatsappText(payload));
      button.disabled = true;
      button.textContent = t('Sending…');
      if (status) status.hidden = true;

      fetch('https://formsubmit.co/ajax/1170315241@qq.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json().catch(function () { return {}; });
        })
        .then(function (data) {
          if (data && (data.success === false || data.success === 'false')) {
            throw new Error(data.message || 'Form service rejected the request');
          }
          if (status) {
            status.hidden = false;
            status.className = 'form-status is-success';
            status.textContent = t('Thank you — your route inquiry has been sent. We reply within one working day.');
          }
          button.textContent = t('Inquiry sent');
        })
        .catch(function () {
          if (status) {
            status.hidden = false;
            status.className = 'form-status is-error';
            status.innerHTML = esc(t('The form could not be sent. Use WhatsApp or email — your details are already saved.')) +
              ' <a href="' + whatsapp + '" target="_blank" rel="noopener">WhatsApp</a> · ' +
              '<a href="mailto:1170315241@qq.com?subject=' + encodeURIComponent('Route inquiry') + '&body=' + mailBody + '">' +
              esc(t('Open email')) + '</a>.';
          }
          button.disabled = false;
          button.textContent = t(form.getAttribute('data-route-form') === 'partner' ? 'Send partner inquiry' : 'Send starter inquiry');
        });
    });
  }

  doc.querySelectorAll('form[data-route-form]').forEach(bindRouteForm);

  /* FormSubmit no-JS fallback returns to ?sent=<route>#<route>-form */
  try {
    var sentRoute = new URLSearchParams(window.location.search).get('sent');
    if (sentRoute === 'starter' || sentRoute === 'partner') {
      var sentForm = doc.querySelector('form[data-route-form="' + sentRoute + '"]');
      var sentStatus = sentForm && sentForm.querySelector('[data-form-status]');
      if (sentStatus) {
        sentStatus.hidden = false;
        sentStatus.className = 'form-status is-success';
        sentStatus.textContent = t('Thank you — your route inquiry has been sent. We reply within one working day.');
        window.setTimeout(function () {
          sentForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      }
      var cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('sent');
      history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    }
  } catch (e) { /* old browsers / file:// — ignore */ }

  /* ---------------- whatsapp prefill ---------------- */
  try {
    var productParam = new URLSearchParams(window.location.search).get('product');
    if (productParam) {
      var waText =
        "Hello Aofandisi Lighting, I'd like a quotation for: " +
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

  if (window.location.hash === '#contact' || window.location.hash === '#inquiry') {
    setTimeout(function () {
      openInquiry(doc.querySelector('[data-inquiry-open]:not([data-product])') || doc.querySelector('[data-inquiry-open]'));
    }, 250);
  }

  /* ---------------- floating whatsapp menu (touch) ---------------- */
  var waWrap = doc.querySelector('.wa');
  var waBtn = waWrap ? waWrap.querySelector('.wa-float') : null;
  if (waWrap && waBtn && window.matchMedia && window.matchMedia('(hover: none)').matches) {
    waBtn.addEventListener('click', function (e) {
      if (!waWrap.classList.contains('is-open')) {
        e.preventDefault();
        waWrap.classList.add('is-open');
      }
    });
    doc.addEventListener('click', function (e) {
      if (!waWrap.contains(e.target)) waWrap.classList.remove('is-open');
    });
  }
})();
