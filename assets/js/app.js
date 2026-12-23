/* =========================================================
   AOFANDISI LIGHTING — site behaviour
   Renders the category index and daily updates from
   content/*.json, plus language switch (EN / AR), nav,
   filters and lightbox.
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var STORAGE_KEY = 'af-lang';
  var lang = 'en';
  var activeCategory = null;

  try {
    lang = localStorage.getItem(STORAGE_KEY) || 'en';
  } catch (e) {
    lang = 'en';
  }
  if (lang !== 'ar') lang = 'en';

  var AR = window.SITE_AR || {};

  function t(text) {
    var key = String(text == null ? '' : text).trim();
    return AR[key] || text;
  }

  var TAG_CLASS = {
    factory: 'tag--factory',
    inspection: 'tag--inspection',
    loading: 'tag--loading',
    case: 'tag--case'
  };
  var TAG_LABEL = {
    factory: 'Factory audit',
    inspection: 'Inspection',
    loading: 'Container loading',
    case: 'Client case study'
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
    if (lang === 'ar') return iso;
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  /* ---------------- language ---------------- */
  function applyLang(next) {
    lang = next === 'ar' ? 'ar' : 'en';
    var isAr = lang === 'ar';
    root.setAttribute('lang', isAr ? 'ar' : 'en');
    root.setAttribute('dir', isAr ? 'rtl' : 'ltr');

    doc.querySelectorAll('[data-en]').forEach(function (el) {
      var text = el.getAttribute('data-en');
      /* 内容型长文本（如客户案例）不走词典，直接读 data-ar 里的阿拉伯语原文。 */
      var ar = el.getAttribute('data-ar');
      el.textContent = isAr ? (ar || t(text)) : text;
    });

    doc.querySelectorAll('[data-date]').forEach(function (el) {
      el.textContent = formatDate(el.getAttribute('data-date'));
    });

    doc.querySelectorAll('[data-aria-en]').forEach(function (el) {
      el.setAttribute('aria-label', isAr ? t(el.getAttribute('data-aria-en')) : el.getAttribute('data-aria-en'));
    });

    doc.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      var on = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (activeCategory) {
      doc.title = (isAr ? t(activeCategory.name_en) : activeCategory.name_en) + ' — Aofandisi Lighting';
    }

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
  function categoryRow(item) {
    var tags = Array.isArray(item.tags) ? item.tags.join(' ') : item.tags || '';
    var href = 'category.html?cat=' + encodeURIComponent(item.id || '');

    return (
      '<article class="prod-row reveal" data-tags="' + esc(tags) + '">' +
        '<span class="prod-row__num">' + esc(item.no) + '</span>' +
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
          '<b>' + esc(stat.value) + '</b>' +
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
      el.textContent = lang === 'ar' ? t(en) : (en || '');
    });
  }

  function specRow(labelEn, value) {
    if (!value) return '';
    return (
      '<div><dt data-en="' + esc(labelEn) + '">' + esc(labelEn) + '</dt>' +
      '<dd data-en="' + esc(value) + '">' + esc(value) + '</dd></div>'
    );
  }

  function categoryProductCard(item, category) {
    var model = item.model || '';
    var nameEn = item.name_en || category.name_en;
    var image = item.image || 'assets/img/hero-lighting.svg';
    var priceEn = item.price_en || item.price || 'Price on request';
    var waText = 'Hello Aofandisi Lighting, I am interested in ' + category.name_en +
      (model ? ', model ' + model : '') + '. Please send your best price, MOQ and lead time.';
    var waHref = 'https://wa.me/8615837848108?text=' + encodeURIComponent(waText);

    return (
      '<article class="model-card reveal">' +
        '<div class="model-card__media"><img src="' + esc(image) + '" alt="' + esc(nameEn + ' ' + model) + '" loading="lazy"></div>' +
        '<div class="model-card__body">' +
          '<div class="model-card__top">' +
            '<span class="model-card__model">' + esc(model) + '</span>' +
            '<span class="model-card__price" data-en="' + esc(priceEn) + '">' + esc(priceEn) + '</span>' +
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
          '<a class="btn btn--primary btn--block" href="' + waHref + '" target="_blank" rel="noopener" data-en="Ask about this model">Ask about this model</a>' +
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

    function getJson(url) {
      return fetch(url).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      });
    }

    Promise.all([getJson('content/products.json'), getJson('content/category-products.json')])
      .then(function (results) {
        var categories = (results[0] && results[0].items) || [];
        var details = (results[1] && results[1].categories) || {};
        var category = categories.filter(function (item) { return item.id === id; })[0];
        if (!category) throw new Error('unknown category');

        activeCategory = category;
        setCategoryText('[data-category-name]', category.name_en);
        setCategoryText('[data-category-group]', category.group_en);
        setCategoryText('[data-category-use]', category.use_en);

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
              '<a class="btn btn--primary" href="https://wa.me/8615837848108" target="_blank" rel="noopener" data-en="Ask for this category">Ask for this category</a>' +
            '</div>';
        }

        applyLang(lang);
        refreshReveal(Array.prototype.slice.call(grid.querySelectorAll('.reveal')));
        var note = doc.querySelector('[data-render-error]');
        if (note) note.hidden = true;
      })
      .catch(function () {
        grid.innerHTML = '';
        var note = doc.querySelector('[data-render-error]');
        if (note) note.hidden = false;
      });
  }

  function socketSection(section) {
    var pages = (section.pages || []).map(function (page) {
      return (
        '<figure class="socket-page">' +
          '<button class="socket-page__zoom" type="button" data-lightbox="' + esc(page.image) + '"' +
            ' data-caption-en="' + esc(page.caption_en) + '">' +
            '<img src="' + esc(page.image) + '" alt="' + esc(page.caption_en) + '" loading="lazy">' +
          '</button>' +
          '<figcaption data-en="' + esc(page.caption_en) + '">' + esc(page.caption_en) + '</figcaption>' +
        '</figure>'
      );
    }).join('');

    return (
      '<section class="socket-series reveal" id="' + esc(section.id) + '">' +
        '<div class="socket-series__head">' +
          '<p class="eyebrow" data-en="Socket series">Socket series</p>' +
          '<h2 data-en="' + esc(section.title_en) + '">' + esc(section.title_en) + '</h2>' +
          '<p class="socket-series__slogan" data-en="' + esc(section.slogan_en) + '">' + esc(section.slogan_en) + '</p>' +
        '</div>' +
        '<div class="socket-series__pages">' + pages + '</div>' +
      '</section>'
    );
  }

  function renderSocketPage() {
    var container = doc.getElementById('socketSections');
    if (!container) return;

    fetch('content/sockets.json')
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var sections = (data && data.sections) || [];
        if (sections.length) {
          container.innerHTML = sections.map(socketSection).join('');
        } else {
          container.innerHTML =
            '<div class="catalog-empty reveal">' +
              '<p class="eyebrow" data-en="Catalogue in preparation">Catalogue in preparation</p>' +
              '<h3 data-en="Socket models will be displayed here">Socket models will be displayed here</h3>' +
            '</div>';
        }
        applyLang(lang);
        refreshReveal(Array.prototype.slice.call(container.querySelectorAll('.reveal')));
        var note = doc.querySelector('[data-render-error]');
        if (note) note.hidden = true;
      })
      .catch(function () {
        container.innerHTML = '';
        var note = doc.querySelector('[data-render-error]');
        if (note) note.hidden = false;
      });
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
        // 草稿（draft: true）默认不展示，避免未核对的内容出现在线上；
        // 加 ?preview=1 可在本地先看排版。
        var showDrafts = /(^|[?&])preview=1(&|$)/.test(window.location.search);
        if (!showDrafts) {
          items = items.filter(function (item) { return !item.draft; });
        }
        if (config.newestFirst) {
          items = items.map(function (item, index) {
            return { item: item, index: index };
          }).sort(function (a, b) {
            /* pin: true 固定排在最前；order 为人工指定顺序，小的在前；其余按 id 中的日期倒序。 */
            if (!!a.item.pin !== !!b.item.pin) return a.item.pin ? -1 : 1;
            var orderA = a.item.order;
            var orderB = b.item.order;
            if (orderA != null || orderB != null) {
              if (orderA == null) return 1;
              if (orderB == null) return -1;
              if (orderA !== orderB) return orderA - orderB;
            }
            var dateA = (a.item.id || '').slice(0, 10);
            var dateB = (b.item.id || '').slice(0, 10);
            return dateB.localeCompare(dateA) || b.index - a.index;
          }).map(function (entry) {
            return entry.item;
          });
        }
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

  renderList({ gridId: 'productGrid', url: 'content/products.json', template: categoryRow });
  renderList({ gridId: 'updateGrid', url: 'content/updates.json', template: updateCard, newestFirst: true });
  renderList({ gridId: 'latestGrid', url: 'content/updates.json', template: updateCard, limit: 3, newestFirst: true });
  renderCategoryPage();
  renderSocketPage();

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
    var capEn = trigger.getAttribute('data-caption-en') || '';
    openLightbox(src, lang === 'ar' ? t(capEn) : capEn);
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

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
