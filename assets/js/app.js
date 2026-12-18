/* =========================================================
   OVENTIS LIGHTING — site behaviour
   Renders the category index and daily updates from
   content/*.json (edited in Pages CMS), plus language
   switch, nav, filters and lightbox.
   ========================================================= */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var STORAGE_KEY = 'ov-lang';
  var lang = 'en';
  var activeCategory = null;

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

    if (activeCategory) {
      doc.title = lang === 'zh'
        ? activeCategory.name_zh + ' — 奥梵蒂斯灯饰'
        : activeCategory.name_en + ' — Oventis Lighting';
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
          '<b data-en="' + esc(item.name_en) + '" data-zh="' + esc(item.name_zh) + '">' + esc(item.name_en) + '</b>' +
          '<small data-en="' + esc(item.group_en) + '" data-zh="' + esc(item.group_zh) + '">' + esc(item.group_en) + '</small>' +
        '</span>' +
        '<span class="prod-row__use" data-en="' + esc(item.use_en) + '" data-zh="' + esc(item.use_zh) + '">' + esc(item.use_en) + '</span>' +
        '<a class="prod-row__go" href="' + href + '" data-en="View products →" data-zh="查看产品 →">View products →</a>' +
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

  function setCategoryText(selector, en, zh) {
    doc.querySelectorAll(selector).forEach(function (el) {
      el.setAttribute('data-en', en || '');
      el.setAttribute('data-zh', zh || '');
      el.textContent = lang === 'zh' ? (zh || en) : (en || zh);
    });
  }

  function specRow(labelEn, labelZh, valueEn, valueZh) {
    if (!valueEn && !valueZh) return '';
    valueEn = valueEn || valueZh;
    valueZh = valueZh || valueEn;
    return (
      '<div><dt data-en="' + esc(labelEn) + '" data-zh="' + esc(labelZh) + '">' + esc(labelEn) + '</dt>' +
      '<dd data-en="' + esc(valueEn) + '" data-zh="' + esc(valueZh) + '">' + esc(valueEn) + '</dd></div>'
    );
  }

  function categoryProductCard(item, category) {
    var model = item.model || '';
    var nameEn = item.name_en || category.name_en;
    var nameZh = item.name_zh || category.name_zh;
    var image = item.image || 'assets/img/hero-lighting.svg';
    var priceEn = item.price || 'Price on request';
    var priceZh = item.price || '联系我们询价';
    var waText = 'Hello Oventis Lighting, I am interested in ' + category.name_en +
      (model ? ', model ' + model : '') + '. Please send your best price, MOQ and lead time.';
    var waHref = 'https://wa.me/8615837848108?text=' + encodeURIComponent(waText);

    return (
      '<article class="model-card reveal">' +
        '<div class="model-card__media"><img src="' + esc(image) + '" alt="' + esc(nameEn + ' ' + model) + '" loading="lazy"></div>' +
        '<div class="model-card__body">' +
          '<div class="model-card__top">' +
            '<span class="model-card__model">' + esc(model) + '</span>' +
            '<span class="model-card__price" data-en="' + esc(priceEn) + '" data-zh="' + esc(priceZh) + '">' + esc(priceEn) + '</span>' +
          '</div>' +
          '<h3 data-en="' + esc(nameEn) + '" data-zh="' + esc(nameZh) + '">' + esc(nameEn) + '</h3>' +
          '<dl class="spec-list">' +
            specRow('Material', '材质', item.material_en, item.material_zh) +
            specRow('Colour', '颜色', item.color_en, item.color_zh) +
            specRow('Wattage', '瓦数', item.wattage, item.wattage) +
            specRow('MOQ', '起订量', item.moq, item.moq) +
          '</dl>' +
          '<a class="btn btn--primary btn--block" href="' + waHref + '" target="_blank" rel="noopener" data-en="Ask about this model" data-zh="咨询这个型号">Ask about this model</a>' +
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
        setCategoryText('[data-category-name]', category.name_en, category.name_zh);
        setCategoryText('[data-category-group]', category.group_en, category.group_zh);
        setCategoryText('[data-category-use]', category.use_en, category.use_zh);

        var detail = details[category.id] || {};
        var products = Array.isArray(detail.products) ? detail.products : [];

        if (products.length) {
          grid.innerHTML = products.map(function (item) {
            return categoryProductCard(item, category);
          }).join('');
        } else {
          grid.innerHTML =
            '<div class="catalog-empty reveal">' +
              '<p class="eyebrow" data-en="Product list in preparation" data-zh="产品资料整理中">Product list in preparation</p>' +
              '<h3 data-en="4–6 selected models will be published here" data-zh="这里将展示 4–6 款精选产品">4–6 selected models will be published here</h3>' +
              '<p data-en="Model, material, colour, wattage, MOQ and a reference price range will be included. Contact us now for the current catalogue." data-zh="每款产品将包含型号、材质、颜色、瓦数、起订量和参考价格区间。现在也可联系我们索取该品类目录。">Model, material, colour, wattage, MOQ and a reference price range will be included. Contact us now for the current catalogue.</p>' +
              '<a class="btn btn--primary" href="https://wa.me/8615837848108" target="_blank" rel="noopener" data-en="Ask for this category" data-zh="索取该品类资料">Ask for this category</a>' +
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

  function socketCard(item) {
    var nameEn = item.name_en || item.model || 'Socket';
    var nameZh = item.name_zh || item.model || '插座';
    var image = item.image || 'assets/img/hero-lighting.svg';

    return (
      '<article class="model-card socket-card reveal">' +
        '<div class="model-card__media"><img src="' + esc(image) + '" alt="' + esc(nameEn + ' ' + (item.model || '')) + '" loading="lazy"></div>' +
        '<div class="model-card__body">' +
          '<div class="model-card__top"><span class="model-card__model">' + esc(item.model || '') + '</span></div>' +
          '<h3 data-en="' + esc(nameEn) + '" data-zh="' + esc(nameZh) + '">' + esc(nameEn) + '</h3>' +
          (item.description_en || item.description_zh
            ? '<p class="socket-card__desc" data-en="' + esc(item.description_en || item.description_zh) + '" data-zh="' + esc(item.description_zh || item.description_en) + '">' + esc(item.description_en || item.description_zh) + '</p>'
            : '') +
          '<dl class="spec-list">' +
            specRow('Material', '材质', item.material_en, item.material_zh) +
            specRow('Colour', '颜色', item.color_en, item.color_zh) +
            specRow('Rating', '额定规格', item.rating, item.rating) +
            specRow('Standard', '制式', item.standard_en, item.standard_zh) +
          '</dl>' +
        '</div>' +
      '</article>'
    );
  }

  function renderSocketPage() {
    var grid = doc.getElementById('socketGrid');
    if (!grid) return;

    fetch('content/sockets.json')
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        var items = (data && data.items) || [];
        if (items.length) {
          grid.innerHTML = items.map(socketCard).join('');
        } else {
          grid.innerHTML =
            '<div class="catalog-empty reveal">' +
              '<p class="eyebrow" data-en="Catalogue in preparation" data-zh="图册整理中">Catalogue in preparation</p>' +
              '<h3 data-en="Socket models will be displayed here" data-zh="插座产品即将在这里展示">Socket models will be displayed here</h3>' +
              '<p data-en="Product photos, model numbers, materials, colours and electrical specifications will be added from the catalogue. No price ranges will be shown." data-zh="我们将根据图册添加产品照片、型号、材质、颜色与电气规格。本专题不显示价格区间。">Product photos, model numbers, materials, colours and electrical specifications will be added from the catalogue. No price ranges will be shown.</p>' +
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

  renderList({ gridId: 'productGrid', url: 'content/products.json', template: categoryRow });
  renderList({ gridId: 'updateGrid', url: 'content/updates.json', template: updateCard });
  renderList({ gridId: 'latestGrid', url: 'content/updates.json', template: updateCard, limit: 3 });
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
        "Hello Oventis Lighting, I'd like a quotation for: " +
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
