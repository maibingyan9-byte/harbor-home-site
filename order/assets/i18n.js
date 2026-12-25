(function () {
  'use strict';

  const STORAGE_KEY = 'aofandisi-order-lang';
  const dictionaries = { en: {}, ar: {}, ru: {} };
  const listeners = new Set();
  let lang = 'en';
  try {
    const urlLang = new URLSearchParams(location.search).get('lang');
    const stored = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('af-lang');
    const candidate = urlLang || stored;
    lang = candidate === 'ar' || candidate === 'ru' ? candidate : 'en';
  } catch (e) {
    lang = 'en';
  }

  function register(entries, values) {
    if (typeof entries === 'string') {
      Object.assign(dictionaries[entries], values || {});
      return;
    }
    Object.keys(entries || {}).forEach((key) => {
      const entry = entries[key];
      if (typeof entry === 'string') {
        dictionaries.en[key] = entry;
      } else {
        if (entry && entry.en) dictionaries.en[key] = entry.en;
        if (entry && entry.ar) dictionaries.ar[key] = entry.ar;
        if (entry && entry.ru) dictionaries.ru[key] = entry.ru;
      }
    });
  }

  function t(key, vars) {
    let text = dictionaries[lang][key] || dictionaries.en[key] || key;
    Object.keys(vars || {}).forEach((name) => {
      text = text.replace(new RegExp('\\{' + name + '\\}', 'g'), String(vars[name]));
    });
    return text;
  }

  function textValue(el) {
    if (lang === 'ar') {
      if (el.dataset.ar !== undefined) return el.dataset.ar;
      const shared = (window.SITE_AR || {})[el.dataset.en];
      return shared || el.dataset.en;
    }
    if (lang === 'ru') {
      if (el.dataset.ru !== undefined) return el.dataset.ru;
      const shared = (window.SITE_RU || {})[el.dataset.en];
      return shared || el.dataset.en;
    }
    return el.dataset.en;
  }

  function attrValue(el, kind) {
    const en = el.dataset[kind + 'En'];
    if (lang === 'ar') {
      const ar = el.dataset[kind + 'Ar'];
      if (ar !== undefined) return ar;
      const shared = (window.SITE_AR || {})[en];
      return shared || en;
    }
    if (lang === 'ru') {
      const ru = el.dataset[kind + 'Ru'];
      if (ru !== undefined) return ru;
      const shared = (window.SITE_RU || {})[en];
      return shared || en;
    }
    return en;
  }

  function apply(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-en]').forEach((el) => {
      const value = textValue(el);
      if (value !== undefined) el.textContent = value;
    });
    scope.querySelectorAll('[data-placeholder-en]').forEach((el) => {
      const value = attrValue(el, 'placeholder');
      if (value !== undefined) el.setAttribute('placeholder', value);
    });
    scope.querySelectorAll('[data-aria-en]').forEach((el) => {
      const value = attrValue(el, 'aria');
      if (value !== undefined) el.setAttribute('aria-label', value);
    });
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const active = btn.dataset.langBtn === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function setLang(next) {
    lang = next === 'ar' || next === 'ru' ? next : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      localStorage.setItem('af-lang', lang);
    } catch (e) {
      /* 隐私模式下仍允许本次页面切换语言 */
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      const url = new URL(location.href);
      if (lang === 'en') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) { /* ignore */ }
    apply();
    listeners.forEach((listener) => listener(lang));
  }

  function onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  window.OrderI18n = {
    getLang: () => lang,
    setLang,
    t,
    apply,
    register,
    onChange
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => setLang(btn.dataset.langBtn));
    });
    apply();
  });
})();
