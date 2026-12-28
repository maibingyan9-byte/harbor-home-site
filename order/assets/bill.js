(() => {
  'use strict';

  const REFRESH_INTERVAL = 60000;
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const i18n = window.OrderI18n;

  const dictionary = {
    en: {
      loadingStatus: 'Loading the latest statement…',
      refreshingStatus: 'Refreshing the latest statement…',
      lastRefreshed: 'Last refreshed {date}',
      loadFailedStatus: 'The latest statement could not be loaded.',
      refreshFailed: 'We could not refresh the statement. The last loaded information is still shown; please try again.',
      imageBusy: 'Generating the image…',
      imageFailed: 'The image could not be generated. Please use “Download PDF” instead.',
      notAvailable: 'Not available',
      orderNumber: 'Order number',
      orderTotal: 'Total amount',
      paidTotal: 'Paid to date',
      remainingTotal: 'Remaining',
      paymentStatus: 'Payment status',
      settled: 'Settled',
      outstanding: 'Outstanding',
      factoriesTitle: 'Amounts by factory order',
      factoriesLead: 'Customer amount, deposit, recorded balance payments and the current order status for each factory order.',
      factoryAmount: 'Customer amount',
      factoryDeposit: 'Deposit',
      factoryRemaining: 'Remaining',
      factoryStatus: 'Order status',
      balancePaid: 'Balance paid',
      noFactories: 'No factory amounts have been recorded for this order yet.',
      noPayments: 'No balance payments recorded yet.',
      viewSlip: 'View slip',
      slipAlt: 'Payment slip',
      status_production_pending: 'Production pending',
      status_production_done: 'Production completed',
      status_shipped_all: 'Fully shipped',
      status_shipped_partial: 'Partially shipped',
      status_completed: 'Order fully completed'
    },
    ar: {
      loadingStatus: 'جارٍ تحميل أحدث كشف…',
      refreshingStatus: 'جارٍ تحديث أحدث كشف…',
      lastRefreshed: 'آخر تحديث {date}',
      loadFailedStatus: 'تعذر تحميل أحدث كشف.',
      refreshFailed: 'تعذر تحديث الكشف. لا تزال آخر معلومات تم تحميلها بنجاح ظاهرة؛ يرجى المحاولة مرة أخرى.',
      imageBusy: 'جارٍ إنشاء الصورة…',
      imageFailed: 'تعذر إنشاء الصورة. يرجى استخدام «تنزيل PDF» بدلاً من ذلك.',
      notAvailable: 'غير متاح',
      orderNumber: 'رقم الطلب',
      orderTotal: 'إجمالي المبلغ',
      paidTotal: 'المدفوع حتى الآن',
      remainingTotal: 'المتبقي',
      paymentStatus: 'حالة السداد',
      settled: 'مسدد بالكامل',
      outstanding: 'غير مسدد',
      factoriesTitle: 'المبالغ حسب طلب المصنع',
      factoriesLead: 'مبلغ العميل والدفعة المقدمة ومدفوعات الرصيد المسجلة وحالة الطلب الحالية لكل طلب مصنع.',
      factoryAmount: 'مبلغ العميل',
      factoryDeposit: 'دفعة مقدمة',
      factoryRemaining: 'المتبقي',
      factoryStatus: 'حالة الطلب',
      balancePaid: 'الرصيد المدفوع',
      noFactories: 'لم يتم تسجيل مبالغ مصانع لهذا الطلب بعد.',
      noPayments: 'لا توجد مدفوعات رصيد مسجلة بعد.',
      viewSlip: 'عرض الإيصال',
      slipAlt: 'إيصال الدفع',
      status_production_pending: 'الإنتاج لم يكتمل',
      status_production_done: 'اكتمل الإنتاج',
      status_shipped_all: 'تم شحن الكمية بالكامل',
      status_shipped_partial: 'لم تُشحن الكمية بالكامل',
      status_completed: 'اكتمل الطلب بالكامل'
    },
    ru: {
      loadingStatus: 'Загрузка актуальной квитанции…',
      refreshingStatus: 'Обновление квитанции…',
      lastRefreshed: 'Последнее обновление: {date}',
      loadFailedStatus: 'Не удалось загрузить актуальную квитанцию.',
      refreshFailed: 'Не удалось обновить квитанцию. Показаны последние загруженные данные; повторите попытку.',
      imageBusy: 'Создаём изображение…',
      imageFailed: 'Не удалось создать изображение. Используйте «Скачать PDF».',
      notAvailable: 'Недоступно',
      orderNumber: 'Номер заказа',
      orderTotal: 'Общая сумма',
      paidTotal: 'Оплачено на текущий момент',
      remainingTotal: 'Остаток',
      paymentStatus: 'Статус оплаты',
      settled: 'Оплачено полностью',
      outstanding: 'Не оплачено',
      factoriesTitle: 'Суммы по заказам фабрик',
      factoriesLead: 'Сумма для клиента, предоплата, учтённые платежи остатка и текущий статус по каждому заказу фабрики.',
      factoryAmount: 'Сумма для клиента',
      factoryDeposit: 'Предоплата',
      factoryRemaining: 'Остаток',
      factoryStatus: 'Статус заказа',
      balancePaid: 'Оплаченный остаток',
      noFactories: 'По этому заказу суммы фабрик пока не записаны.',
      noPayments: 'Платежи остатка пока не записаны.',
      viewSlip: 'Открыть квитанцию',
      slipAlt: 'Квитанция об оплате',
      status_production_pending: 'Производство не завершено',
      status_production_done: 'Производство завершено',
      status_shipped_all: 'Отгружено полностью',
      status_shipped_partial: 'Отгружено частично',
      status_completed: 'Заказ полностью завершён'
    }
  };

  Object.keys(dictionary).forEach((language) => i18n.register(language, dictionary[language]));

  const ui = {
    loading: document.getElementById('loadingView'),
    invalid: document.getElementById('invalidView'),
    error: document.getElementById('errorView'),
    content: document.getElementById('billContent'),
    notice: document.getElementById('billNotice'),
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
      const link = node('a', 'bill-slip-image');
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
    const link = node('a', 'bill-slip-link', t('viewSlip'));
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (name) link.title = name;
    return link;
  }

  function normalise(value) {
    return String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  }

  function translatedOrderStatus(value) {
    const key = `status_${normalise(value)}`;
    return value && dictionary.en[key] ? t(key) : value || t('notAvailable');
  }

  function pill(text, tone) {
    return node('span', `bill-pill${tone ? ` bill-pill--${tone}` : ''}`, text);
  }

  function fact(label, value) {
    const wrapper = node('div', 'detail-fact');
    append(wrapper, node('dt', '', label));
    const detail = node('dd');
    if (value && value.nodeType === 1) detail.appendChild(value);
    else detail.textContent = value === null || value === undefined || value === '' ? t('notAvailable') : String(value);
    wrapper.appendChild(detail);
    return wrapper;
  }

  function billsOf() {
    const data = state.data;
    return data && Array.isArray(data.bills) ? data.bills : [];
  }

  function billPayments(bill) {
    return Array.isArray(bill.payments) ? bill.payments.slice() : [];
  }

  // 合计按币种分组，避免多币种订单把不同货币直接相加。
  function totalsByCurrency(bills) {
    const groups = new Map();
    bills.forEach((bill) => {
      const code = String(bill.currency || '').toUpperCase();
      const group = groups.get(code) || { total: 0, paid: 0 };
      group.total += numberOrNull(bill.amount) || 0;
      group.paid += (numberOrNull(bill.deposit) || 0) + (numberOrNull(bill.balance_paid) || 0);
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

  function remainingNode(groups) {
    if (!groups.size) return t('notAvailable');
    return amountList(groups, (group) => group.total - group.paid);
  }

  function overallSettled(groups) {
    if (!groups.size) return null;
    return Array.from(groups.values()).every((group) => group.total - group.paid <= 0);
  }

  function renderOverview(bills) {
    const groups = totalsByCurrency(bills);
    const settled = overallSettled(groups);
    const section = node('section', 'detail-overview bill-overview');
    const head = node('header', 'detail-overview__head');
    const heading = node('div');
    const titleRow = node('div', 'detail-title-row');
    titleRow.appendChild(node('h2', 'bill-order-number', state.data.order_number || t('notAvailable')));
    append(heading, node('p', 'detail-kicker', t('orderNumber')), titleRow);
    head.appendChild(heading);

    const facts = node('dl', 'detail-facts bill-totals');
    append(facts,
      fact(t('orderTotal'), amountList(groups, (group) => group.total)),
      fact(t('paidTotal'), amountList(groups, (group) => group.paid)),
      fact(t('remainingTotal'), remainingNode(groups)),
      fact(t('paymentStatus'), settled === null
        ? pill(t('notAvailable'))
        : pill(settled ? t('settled') : t('outstanding'), settled ? 'ok' : 'due'))
    );
    append(section, head, facts);
    return section;
  }

  function renderPayments(bill, currency) {
    const payments = billPayments(bill).sort((a, b) => String(a.paid_on || '').localeCompare(String(b.paid_on || '')));
    if (!payments.length) return node('p', 'detail-inline-empty', t('noPayments'));
    const list = node('ol', 'bill-payments');
    payments.forEach((payment) => {
      const row = node('li', 'bill-payment');
      append(row,
        node('span', 'bill-payment__date', payment.paid_on ? formatDate(payment.paid_on) : t('notAvailable')),
        node('span', 'bill-payment__amount', formatAmount(payment.amount, currency))
      );
      const slip = slipNode(payment.slip_path, payment.slip_name, payment.slip_mime);
      if (slip) {
        slip.classList.add('bill-payment__slip');
        row.appendChild(slip);
      }
      list.appendChild(row);
    });
    return list;
  }

  function depositValue(bill, deposit, currency) {
    const amountText = formatAmount(deposit, currency);
    const slip = slipNode(bill.deposit_slip_path, bill.deposit_slip_name, bill.deposit_slip_mime);
    if (!slip) return amountText;
    const wrapper = node('div', 'bill-fact-slip');
    append(wrapper, node('span', 'bill-fact-slip__amount', amountText), slip);
    return wrapper;
  }

  function renderFactory(bill) {
    const currency = String(bill.currency || '').toUpperCase();
    const amount = numberOrNull(bill.amount);
    const deposit = numberOrNull(bill.deposit) || 0;
    const paid = deposit + (numberOrNull(bill.balance_paid) || 0);
    const remaining = amount === null ? null : amount - paid;
    const settled = remaining === null ? null : remaining <= 0;

    const group = node('section', 'bill-factory');
    const head = node('header', 'bill-factory__head');
    append(head, node('h3', 'bill-factory__code', bill.factory_code || t('notAvailable')));
    group.appendChild(head);

    const facts = node('dl', 'detail-facts bill-factory__facts');
    append(facts,
      fact(t('factoryAmount'), amount === null ? t('notAvailable') : formatAmount(amount, currency)),
      fact(t('factoryDeposit'), depositValue(bill, deposit, currency)),
      fact(t('factoryRemaining'), remaining === null ? t('notAvailable') : formatAmount(remaining, currency)),
      fact(t('factoryStatus'), pill(translatedOrderStatus(bill.order_status), 'stage')),
      fact(t('paymentStatus'), settled === null
        ? pill(t('notAvailable'))
        : pill(settled ? t('settled') : t('outstanding'), settled ? 'ok' : 'due'))
    );
    group.appendChild(facts);
    group.appendChild(node('h4', 'bill-payments__title', t('balancePaid')));
    group.appendChild(renderPayments(bill, currency));
    return group;
  }

  function renderFactories(bills) {
    const section = node('section', 'detail-section bill-factories');
    const head = node('header', 'detail-section__head');
    append(head, node('h2', '', t('factoriesTitle')), node('p', '', t('factoriesLead')));
    section.appendChild(head);

    if (!bills.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noFactories')));
      return section;
    }
    const list = node('div', 'bill-factory-list');
    bills.slice()
      .sort((a, b) => String(a.factory_code || '').localeCompare(String(b.factory_code || '')))
      .forEach((bill) => list.appendChild(renderFactory(bill)));
    section.appendChild(list);
    return section;
  }

  function renderContent() {
    ui.content.replaceChildren();
    if (!state.data) return;
    const bills = billsOf();
    append(ui.content, renderOverview(bills), renderFactories(bills));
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
    ui.print.disabled = !state.data || state.view !== 'ready';
    ui.image.disabled = !state.data || state.view !== 'ready' || state.exporting;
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
      const { data, error } = await state.client.rpc('get_shared_order_bills', { p_token: state.token });
      if (error) throw error;
      const payload = Array.isArray(data) ? data[0] : data;
      if (!payload || typeof payload !== 'object' || !payload.order_number) {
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
      await saveCanvas(canvas, 'bill-' + safeFileName(state.data.order_number) + '.png');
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
