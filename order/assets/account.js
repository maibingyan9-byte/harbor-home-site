(() => {
  'use strict';

  const REFRESH_INTERVAL = 60000;
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const i18n = window.OrderI18n;

  const dictionary = {
    en: {
      loadingStatus: 'Loading the customer ledger…',
      refreshingStatus: 'Refreshing the customer ledger…',
      lastRefreshed: 'Last refreshed {date}',
      loadFailedStatus: 'The latest ledger could not be loaded.',
      refreshFailed: 'We could not refresh the ledger. The last loaded information is still shown; please try again.',
      imageBusy: 'Generating the image…',
      imageFailed: 'The image could not be generated. Please use “Download PDF” instead.',
      notAvailable: 'Not available',
      customerKicker: 'Customer ledger',
      ordersCount: '{count} orders',
      summaryTitle: 'Order summary',
      summaryTotal: 'Total order amount',
      summaryPaid: 'Amount paid',
      paymentsTitle: 'Customer payments',
      paymentsLead: 'Every payment received from the customer, ordered by payment date.',
      colIndex: '#',
      colAmount: 'Payment amount',
      colDate: 'Payment date',
      colSlip: 'Payment slip',
      totalRow: 'Total',
      paymentCount: '{count} payments',
      emptyPayments: 'No customer payments recorded yet.',
      settlementTitle: 'Settlement',
      settlementBalance: 'Customer balance',
      settlementNote: 'Customer balance (not yet transferred to export) = total order amount − cumulative customer payments.',
      viewSlip: 'View slip',
      slipAlt: 'Payment slip'
    },
    ar: {
      loadingStatus: 'جارٍ تحميل كشف حساب العميل…',
      refreshingStatus: 'جارٍ تحديث كشف حساب العميل…',
      lastRefreshed: 'آخر تحديث {date}',
      loadFailedStatus: 'تعذر تحميل أحدث كشف.',
      refreshFailed: 'تعذر تحديث الكشف. لا تزال آخر معلومات تم تحميلها بنجاح ظاهرة؛ يرجى المحاولة مرة أخرى.',
      imageBusy: 'جارٍ إنشاء الصورة…',
      imageFailed: 'تعذر إنشاء الصورة. يرجى استخدام «تنزيل PDF» بدلاً من ذلك.',
      notAvailable: 'غير متاح',
      customerKicker: 'كشف حساب العميل',
      ordersCount: '{count} طلبات',
      summaryTitle: 'ملخص الطلبات',
      summaryTotal: 'إجمالي مبلغ الطلبات',
      summaryPaid: 'المبلغ المدفوع',
      paymentsTitle: 'مدفوعات العميل',
      paymentsLead: 'كل مبلغ استلمناه من العميل، مرتباً حسب تاريخ الدفع.',
      colIndex: 'م',
      colAmount: 'مبلغ الدفعة',
      colDate: 'تاريخ الدفع',
      colSlip: 'إيصال الدفع',
      totalRow: 'الإجمالي',
      paymentCount: '{count} دفعات',
      emptyPayments: 'لا توجد مدفوعات مسجلة من العميل بعد.',
      settlementTitle: 'التسوية',
      settlementBalance: 'رصيد العميل',
      settlementNote: 'رصيد العميل (لم يُحوَّل بعد إلى التصدير) = إجمالي مبلغ الطلبات − إجمالي مدفوعات العميل.',
      viewSlip: 'عرض الإيصال',
      slipAlt: 'إيصال الدفع'
    },
    ru: {
      loadingStatus: 'Загрузка квитанции клиента…',
      refreshingStatus: 'Обновление квитанции клиента…',
      lastRefreshed: 'Последнее обновление: {date}',
      loadFailedStatus: 'Не удалось загрузить актуальную квитанцию.',
      refreshFailed: 'Не удалось обновить квитанцию. Показаны последние загруженные данные; повторите попытку.',
      imageBusy: 'Создаём изображение…',
      imageFailed: 'Не удалось создать изображение. Используйте «Скачать PDF».',
      notAvailable: 'Недоступно',
      customerKicker: 'Квитанция клиента',
      ordersCount: 'Заказов: {count}',
      summaryTitle: 'Сводка по заказам',
      summaryTotal: 'Общая сумма заказов',
      summaryPaid: 'Оплачено',
      paymentsTitle: 'Платежи клиента',
      paymentsLead: 'Все полученные от клиента платежи в порядке даты оплаты.',
      colIndex: '№',
      colAmount: 'Сумма платежа',
      colDate: 'Дата платежа',
      colSlip: 'Квитанция об оплате',
      totalRow: 'Итого',
      paymentCount: 'Платежей: {count}',
      emptyPayments: 'Платежи клиента пока не записаны.',
      settlementTitle: 'Расчёт',
      settlementBalance: 'Остаток клиента',
      settlementNote: 'Остаток клиента (не передан в экспорт) = общая сумма заказов − сумма платежей клиента.',
      viewSlip: 'Открыть квитанцию',
      slipAlt: 'Квитанция об оплате'
    }
  };

  Object.keys(dictionary).forEach((language) => i18n.register(language, dictionary[language]));

  const ui = {
    loading: document.getElementById('loadingView'),
    invalid: document.getElementById('invalidView'),
    error: document.getElementById('errorView'),
    content: document.getElementById('accountContent'),
    notice: document.getElementById('accountNotice'),
    refreshStatus: document.getElementById('refreshStatus'),
    print: document.getElementById('printButton'),
    image: document.getElementById('imageButton'),
    refresh: document.getElementById('refreshButton'),
    retry: document.getElementById('retryButton')
  };

  const state = {
    client: null,
    token: '',
    data: null,
    view: 'loading',
    loading: false,
    exporting: false,
    notice: null,
    lastRefreshed: null
  };

  function lang() {
    const current = i18n.getLang();
    return current === 'ar' || current === 'ru' ? current : 'en';
  }

  function t(key, values) {
    return i18n.t(key, values || {});
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  function append(parent, ...children) {
    children.flat().forEach((child) => {
      if (child) parent.appendChild(child);
    });
    return parent;
  }

  function locale() {
    return lang() === 'ar' ? 'ar-EG-u-ca-gregory' : lang() === 'ru' ? 'ru-RU' : 'en-GB';
  }

  function parseDate(value) {
    if (!value) return null;
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
    const date = dateOnly
      ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
      : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatDate(value) {
    const date = parseDate(value);
    if (!date) return value ? String(value) : t('notAvailable');
    try {
      return new Intl.DateTimeFormat(locale(), { dateStyle: 'medium' }).format(date);
    } catch (_) {
      return String(value);
    }
  }

  function formatNumber(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return String(value);
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(number);
  }

  function formatAmount(value, currency) {
    if (value === null || value === undefined || value === '') return t('notAvailable');
    const number = Number(value);
    if (!Number.isFinite(number)) return `${String(value)}${currency ? ` ${String(currency)}` : ''}`;
    const code = String(currency || '').toUpperCase();
    if (code) {
      try {
        return new Intl.NumberFormat(locale(), {
          style: 'currency',
          currency: code,
          currencyDisplay: 'code',
          maximumFractionDigits: 2
        }).format(number);
      } catch (_) {
        return `${formatNumber(number)} ${code}`;
      }
    }
    return formatNumber(number);
  }

  function numberOrNull(value) {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function slipUrl(path) {
    if (!path || !state.client) return null;
    try {
      const result = state.client.storage.from('order-files').getPublicUrl(path);
      return result && result.data ? result.data.publicUrl : null;
    } catch (_) {
      return null;
    }
  }

  // 水单：图片给缩略图（点击看大图），其它类型给“查看水单”按钮；无路径时返回 null。
  function slipNode(path, name, mime) {
    const url = slipUrl(path);
    if (!url) return null;
    if (String(mime || '').indexOf('image/') === 0) {
      const link = node('a', 'acct-slip-image');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = t('viewSlip');
      const img = node('img');
      img.src = url;
      img.alt = name || t('slipAlt');
      img.loading = 'lazy';
      link.appendChild(img);
      return link;
    }
    const link = node('a', 'acct-slip-link', t('viewSlip'));
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (name) link.title = name;
    return link;
  }

  function ordersOf() {
    return state.data && Array.isArray(state.data.orders) ? state.data.orders : [];
  }

  function paymentsOf(order) {
    return order && Array.isArray(order.payments) ? order.payments : [];
  }

  function orderCurrency(order) {
    return String((order && order.currency) || '').toUpperCase();
  }

  // 多币种不混加：按币种分组分别汇总。
  function ledgerTotals() {
    const groups = new Map();
    ordersOf().forEach((order) => {
      const code = orderCurrency(order);
      const group = groups.get(code) || { total: 0, paid: 0 };
      const amount = numberOrNull(order.customer_amount);
      if (amount !== null) group.total += amount;
      paymentsOf(order).forEach((payment) => {
        group.paid += numberOrNull(payment.amount) || 0;
      });
      groups.set(code, group);
    });
    return groups;
  }

  function amountList(groups, pick) {
    if (!groups.size) return t('notAvailable');
    return Array.from(groups.keys())
      .sort()
      .map((code) => formatAmount(pick(groups.get(code)), code))
      .join(' · ');
  }

  function paymentRows() {
    const rows = [];
    ordersOf().forEach((order) => {
      paymentsOf(order).forEach((payment) => {
        rows.push({
          paid_on: payment.paid_on,
          amount: payment.amount,
          currency: orderCurrency(order),
          slip: slipNode(payment.slip_path, payment.slip_name, payment.slip_mime)
        });
      });
    });
    rows.sort((a, b) => String(a.paid_on || '').localeCompare(String(b.paid_on || '')));
    return rows;
  }

  function fact(label, value) {
    const wrapper = node('div', 'detail-fact');
    wrapper.appendChild(node('dt', '', label));
    const detail = node('dd');
    if (value && value.nodeType === 1) detail.appendChild(value);
    else detail.textContent = value === null || value === undefined || value === '' ? t('notAvailable') : String(value);
    wrapper.appendChild(detail);
    return wrapper;
  }

  function renderSummary() {
    const groups = ledgerTotals();
    const section = node('section', 'detail-overview acct-overview');
    const head = node('header', 'detail-overview__head');
    const heading = node('div');
    append(heading,
      node('p', 'detail-kicker', t('customerKicker')),
      node('h2', 'acct-customer', state.data.customer_name || t('notAvailable')),
      node('p', 'detail-client', t('ordersCount', { count: formatNumber(ordersOf().length) }))
    );
    head.appendChild(heading);

    const facts = node('dl', 'detail-facts acct-totals');
    append(facts,
      fact(t('summaryTotal'), amountList(groups, (group) => group.total)),
      fact(t('summaryPaid'), amountList(groups, (group) => group.paid))
    );
    append(section, head, facts);
    return section;
  }

  function renderPaymentsTable() {
    const rows = paymentRows();
    const section = node('section', 'detail-section acct-payments-section');
    const head = node('header', 'detail-section__head');
    append(head, node('h2', '', t('paymentsTitle')), node('p', '', t('paymentsLead')));
    section.appendChild(head);

    if (!rows.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('emptyPayments')));
      return section;
    }

    const wrap = node('div', 'items-table-wrap');
    const table = node('table', 'items-table acct-ledger-table');
    const headRow = node('tr');
    [t('colIndex'), t('colAmount'), t('colDate'), t('colSlip')].forEach((label, index) => {
      const cell = node('th', index === 0 ? 'acct-col-index' : '', label);
      cell.setAttribute('scope', 'col');
      headRow.appendChild(cell);
    });
    const thead = node('thead');
    thead.appendChild(headRow);

    const tbody = node('tbody');
    rows.forEach((row, index) => {
      const tr = node('tr');
      tr.appendChild(node('td', 'acct-col-index', formatNumber(index + 1)));
      tr.appendChild(node('td', 'acct-amount', formatAmount(row.amount, row.currency)));
      tr.appendChild(node('td', 'acct-date', row.paid_on ? formatDate(row.paid_on) : t('notAvailable')));
      const slipCell = node('td', 'acct-slip-cell');
      if (row.slip) slipCell.appendChild(row.slip);
      tr.appendChild(slipCell);
      tbody.appendChild(tr);
    });

    const groups = ledgerTotals();
    const tfoot = node('tfoot');
    const totalRow = node('tr', 'acct-total-row');
    totalRow.appendChild(node('th', 'acct-col-index', t('totalRow')));
    totalRow.appendChild(node('td', 'acct-amount', amountList(groups, (group) => group.paid)));
    const countCell = node('td', 'acct-date', t('paymentCount', { count: formatNumber(rows.length) }));
    countCell.setAttribute('colspan', '2');
    totalRow.appendChild(countCell);
    tfoot.appendChild(totalRow);

    append(table, thead, tbody, tfoot);
    wrap.appendChild(table);
    section.appendChild(wrap);
    return section;
  }

  function renderSettlement() {
    const groups = ledgerTotals();
    const section = node('section', 'detail-section acct-settlement');
    const head = node('header', 'detail-section__head');
    head.appendChild(node('h2', '', t('settlementTitle')));
    section.appendChild(head);

    const facts = node('dl', 'detail-facts acct-settlement__facts');
    facts.appendChild(fact(
      t('settlementBalance'),
      amountList(groups, (group) => group.total - group.paid)
    ));
    section.appendChild(facts);
    section.appendChild(node('p', 'acct-settlement__note', t('settlementNote')));
    return section;
  }

  function renderContent() {
    ui.content.replaceChildren();
    if (!state.data) return;
    append(ui.content, renderSummary(), renderPaymentsTable(), renderSettlement());
  }

  function renderNotice() {
    ui.notice.className = 'customer-message track-notice';
    if (!state.notice) {
      ui.notice.hidden = true;
      ui.notice.replaceChildren();
      return;
    }
    if (state.notice.type === 'error') ui.notice.classList.add('customer-message--error');
    ui.notice.textContent = t(state.notice.key, state.notice.values);
    ui.notice.hidden = false;
  }

  function updateControls() {
    const ready = state.view === 'ready' && Boolean(state.data);
    ui.refresh.disabled = state.loading || !state.client || state.view === 'invalid';
    if (state.loading) {
      ui.refreshStatus.textContent = state.data ? t('refreshingStatus') : t('loadingStatus');
    } else if (state.lastRefreshed && state.data) {
      ui.refreshStatus.textContent = t('lastRefreshed', { date: formatDate(state.lastRefreshed) });
    } else if (state.view === 'error') {
      ui.refreshStatus.textContent = t('loadFailedStatus');
    } else {
      ui.refreshStatus.textContent = '';
    }
    ui.print.disabled = !ready;
    ui.image.disabled = !ready || state.exporting;
  }

  function showView() {
    ui.loading.hidden = state.view !== 'loading';
    ui.invalid.hidden = state.view !== 'invalid';
    ui.error.hidden = state.view !== 'error';
    ui.content.hidden = state.view !== 'ready' || !state.data;
    updateControls();
    renderNotice();
  }

  function applyLanguage() {
    document.documentElement.lang = lang();
    document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    i18n.apply(document);
    if (state.data) renderContent();
    updateControls();
    renderNotice();
  }

  async function load() {
    if (!state.client || !state.token || state.loading) return;
    state.loading = true;
    state.notice = null;
    if (!state.data) state.view = 'loading';
    showView();

    try {
      const { data, error } = await state.client.rpc('get_shared_ledger_customer', { p_token: state.token });
      if (error) throw error;
      const payload = Array.isArray(data) ? data[0] : data;
      if (!payload || typeof payload !== 'object' || !Array.isArray(payload.orders)) {
        state.data = null;
        state.lastRefreshed = null;
        state.view = 'invalid';
        ui.content.replaceChildren();
        return;
      }
      state.data = payload;
      state.lastRefreshed = new Date();
      state.view = 'ready';
      renderContent();
    } catch (_) {
      if (state.data) {
        state.view = 'ready';
        state.notice = { type: 'error', key: 'refreshFailed' };
      } else {
        state.view = 'error';
      }
    } finally {
      state.loading = false;
      showView();
    }
  }

  function safeFileName(value) {
    const cleaned = String(value || '')
      .replace(/[\\/:*?"<>|\s]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return cleaned || 'statement';
  }

  function saveCanvas(canvas, fileName) {
    return new Promise((resolve, reject) => {
      const trigger = (url) => {
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        resolve();
      };
      try {
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            if (!blob) {
              try {
                trigger(canvas.toDataURL('image/png'));
              } catch (error) {
                reject(error);
              }
              return;
            }
            const url = URL.createObjectURL(blob);
            try {
              trigger(url);
            } finally {
              window.setTimeout(() => URL.revokeObjectURL(url), 4000);
            }
          }, 'image/png');
        } else {
          trigger(canvas.toDataURL('image/png'));
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  async function downloadImage() {
    if (state.exporting || !state.data) return;
    const root = ui.content;
    if (typeof window.html2canvas !== 'function') {
      state.notice = { type: 'error', key: 'imageFailed' };
      renderNotice();
      return;
    }

    state.exporting = true;
    state.notice = { key: 'imageBusy' };
    updateControls();
    renderNotice();

    try {
      const canvas = await window.html2canvas(root, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        windowWidth: Math.ceil(root.scrollWidth || root.offsetWidth || document.documentElement.clientWidth),
        onclone: (doc) => {
          doc.querySelectorAll('.no-export').forEach((element) => { element.style.display = 'none'; });
        }
      });
      await saveCanvas(canvas, 'account-' + safeFileName(state.data.customer_name) + '.png');
      state.notice = null;
    } catch (_) {
      state.notice = { type: 'error', key: 'imageFailed' };
    } finally {
      state.exporting = false;
      updateControls();
      renderNotice();
    }
  }

  function bindEvents() {
    ui.print.addEventListener('click', () => window.print());
    ui.image.addEventListener('click', downloadImage);
    ui.refresh.addEventListener('click', load);
    ui.retry.addEventListener('click', () => {
      if (state.client) load();
      else window.location.reload();
    });
    i18n.onChange(applyLanguage);
    window.setInterval(() => {
      if (state.data && !state.loading && state.view === 'ready') load();
    }, REFRESH_INTERVAL);
  }

  function initialise() {
    bindEvents();
    i18n.apply(document);
    applyLanguage();
    document.querySelectorAll('[data-year]').forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });

    const params = new URLSearchParams(window.location.search);
    const token = (params.get('t') || params.get('token') || '').trim();
    if (!UUID_PATTERN.test(token)) {
      state.view = 'invalid';
      showView();
      return;
    }
    state.token = token;

    const config = window.AOFANDISI_ORDER_CONFIG || {};
    if (!String(config.supabaseUrl || '').trim() || !String(config.supabaseAnonKey || '').trim()
      || !window.supabase || typeof window.supabase.createClient !== 'function') {
      state.view = 'error';
      showView();
      return;
    }

    try {
      state.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: {
          fetch: (input, options = {}) => window.fetch(input, { ...options, cache: 'no-store' })
        }
      });
    } catch (_) {
      state.view = 'error';
      showView();
      return;
    }

    load();
  }

  initialise();
})();
