(function () {
  'use strict';

  const STORAGE_KEY = 'aofandisi-order-lang';
  const dictionaries = { en: {}, ar: {} };
  const listeners = new Set();
  let lang = 'en';
  try {
    lang = (localStorage.getItem(STORAGE_KEY) || localStorage.getItem('af-lang')) === 'ar' ? 'ar' : 'en';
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

  function apply(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-en]').forEach((el) => {
      const value = el.dataset[lang];
      if (value !== undefined) el.textContent = value;
    });
    scope.querySelectorAll('[data-placeholder-en]').forEach((el) => {
      const value = el.dataset[lang === 'ar' ? 'placeholderAr' : 'placeholderEn'];
      if (value !== undefined) el.setAttribute('placeholder', value);
    });
    scope.querySelectorAll('[data-aria-en]').forEach((el) => {
      const value = el.dataset[lang === 'ar' ? 'ariaAr' : 'ariaEn'];
      if (value !== undefined) el.setAttribute('aria-label', value);
    });
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const active = btn.dataset.langBtn === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function setLang(next) {
    lang = next === 'ar' ? 'ar' : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      localStorage.setItem('af-lang', lang);
    } catch (e) {
      /* 隐私模式下仍允许本次页面切换语言 */
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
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
