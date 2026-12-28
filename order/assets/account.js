(() => {
  'use strict';

  const REFRESH_INTERVAL = 60000;
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const i18n = window.OrderI18n;

  const dictionary = {
    en: {
      loadingStatus: 'Loading the customer statement…',
      refreshingStatus: 'Refreshing the customer statement…',
      lastRefreshed: 'Last refreshed {date}',
      loadFailedStatus: 'The latest statement could not be loaded.',
      refreshFailed: 'We could not refresh the statement. The last loaded information is still shown; please try again.',
      imageBusy: 'Generating the image…',
      imageFailed: 'The image could not be generated. Please use “Download PDF” instead.',
      notAvailable: 'Not available',
      customerKicker: 'Customer statement',
      ordersCount: '{count} orders',
      summaryTotal: 'Total of all orders',
      summaryDeposit: 'Deposits',
      summaryBalancePaid: 'Balance paid',
      summaryRemaining: 'Outstanding balance',
      paymentStatus: 'Payment status',
      settled: 'Settled',
      outstanding: 'Outstanding',
      ordersTitle: 'Orders',
      ordersLead: 'Each order lists its factory orders, the customer amount, the deposit and the recorded balance payments.',
      noOrders: 'No orders have been recorded for this customer yet.',
      noFactoryBills: 'No factory amounts have been recorded for this order yet.',
      orderTotal: 'Order total',
      colFactory: 'Factory order',
      colAmount: 'Customer amount',
      colDeposit: 'Deposit',
      colPaid: 'Balance paid',
      colRemaining: 'Remaining',
      colStatus: 'Order status',
      paymentsTitle: 'Balance payments',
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
      loadingStatus: 'جارٍ تحميل كشف حساب العميل…',
      refreshingStatus: 'جارٍ تحديث كشف الحساب…',
      lastRefreshed: 'آخر تحديث {date}',
      loadFailedStatus: 'تعذر تحميل أحدث كشف.',
      refreshFailed: 'تعذر تحديث الكشف. لا تزال آخر معلومات تم تحميلها بنجاح ظاهرة؛ يرجى المحاولة مرة أخرى.',
      imageBusy: 'جارٍ إنشاء الصورة…',
      imageFailed: 'تعذر إنشاء الصورة. يرجى استخدام «تنزيل PDF» بدلاً من ذلك.',
      notAvailable: 'غير متاح',
      customerKicker: 'كشف حساب العميل',
      ordersCount: '{count} طلبات',
      summaryTotal: 'إجمالي جميع الطلبات',
      summaryDeposit: 'الدفعات المقدمة',
      summaryBalancePaid: 'الرصيد المدفوع',
      summaryRemaining: 'الرصيد غير المسدد',
      paymentStatus: 'حالة السداد',
      settled: 'مسدد بالكامل',
      outstanding: 'غير مسدد',
      ordersTitle: 'الطلبات',
      ordersLead: 'يعرض كل طلب أوامر المصانع والمبلغ المتفق عليه مع العميل والدفعة المقدمة ومدفوعات الرصيد المسجلة.',
      noOrders: 'لم يتم تسجيل طلبات لهذا العميل بعد.',
      noFactoryBills: 'لم يتم تسجيل مبالغ مصانع لهذا الطلب بعد.',
      orderTotal: 'إجمالي الطلب',
      colFactory: 'طلب المصنع',
      colAmount: 'مبلغ العميل',
      colDeposit: 'دفعة مقدمة',
      colPaid: 'الرصيد المدفوع',
      colRemaining: 'المتبقي',
      colStatus: 'حالة الطلب',
      paymentsTitle: 'مدفوعات الرصيد',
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
      loadingStatus: 'Загрузка сводной квитанции…',
      refreshingStatus: 'Обновление сводной квитанции…',
      lastRefreshed: 'Последнее обновление: {date}',
      loadFailedStatus: 'Не удалось загрузить актуальную квитанцию.',
      refreshFailed: 'Не удалось обновить квитанцию. Показаны последние загруженные данные; повторите попытку.',
      imageBusy: 'Создаём изображение…',
      imageFailed: 'Не удалось создать изображение. Используйте «Скачать PDF».',
      notAvailable: 'Недоступно',
      customerKicker: 'Сводная квитанция клиента',
      ordersCount: 'Заказов: {count}',
      summaryTotal: 'Итого по всем заказам',
      summaryDeposit: 'Предоплаты',
      summaryBalancePaid: 'Оплачено остатка',
      summaryRemaining: 'Неоплаченный остаток',
      paymentStatus: 'Статус оплаты',
      settled: 'Оплачено полностью',
      outstanding: 'Не оплачено',
      ordersTitle: 'Заказы',
      ordersLead: 'По каждому заказу указаны заказы фабрик, сумма для клиента, предоплата и учтённые платежи остатка.',
      noOrders: 'По этому клиенту заказы пока не записаны.',
      noFactoryBills: 'По этому заказу суммы фабрик пока не записаны.',
      orderTotal: 'Сумма заказа',
      colFactory: 'Заказ фабрики',
      colAmount: 'Сумма для клиента',
      colDeposit: 'Предоплата',
      colPaid: 'Оплаченный остаток',
      colRemaining: 'Остаток',
      colStatus: 'Статус заказа',
      paymentsTitle: 'Платежи остатка',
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

  function moneyWithSlip(value, currency, slip) {
    const amount = node('span', 'acct-cell-slip__amount', formatAmount(value, currency));
    if (!slip) return amount;
    const wrapper = node('div', 'acct-cell-slip');
    append(wrapper, amount, slip);
    return wrapper;
  }

  function normalise(value) {
    return String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  }

  function translatedOrderStatus(value) {
    const key = `status_${normalise(value)}`;
    return value && dictionary.en[key] ? t(key) : value || t('notAvailable');
  }

  function pill(text, tone) {
    return node('span', `acct-pill${tone ? ` acct-pill--${tone}` : ''}`, text);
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

  function ordersOf() {
    return state.data && Array.isArray(state.data.orders) ? state.data.orders : [];
  }

  function billsOf(order) {
    return order && Array.isArray(order.bills) ? order.bills : [];
  }

  function billPayments(bill) {
    return Array.isArray(bill.payments) ? bill.payments : [];
  }

  function billCurrency(bill, order) {
    return String(bill.currency || (order && order.currency) || '').toUpperCase();
  }

  function billRemaining(bill) {
    const amount = numberOrNull(bill.amount);
    if (amount === null) return null;
    return amount - (numberOrNull(bill.deposit) || 0) - (numberOrNull(bill.balance_paid) || 0);
  }

  // 多币种不混加：按币种分组后分别展示。
  function totalsByCurrency(bills, order) {
    const groups = new Map();
    bills.forEach((bill) => {
      const code = billCurrency(bill, order);
      const group = groups.get(code) || { total: 0, deposit: 0, paid: 0 };
      group.total += numberOrNull(bill.amount) || 0;
      group.deposit += numberOrNull(bill.deposit) || 0;
      group.paid += numberOrNull(bill.balance_paid) || 0;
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

  function overallSettled(groups) {
    if (!groups.size) return null;
    return Array.from(groups.values()).every((group) => group.total - group.deposit - group.paid <= 0);
  }

  function renderOverview() {
    const orders = ordersOf();
    const bills = orders.flatMap((order) => billsOf(order));
    const groups = totalsByCurrency(bills, null);
    const settled = overallSettled(groups);

    const section = node('section', 'detail-overview acct-overview');
    const head = node('header', 'detail-overview__head');
    const heading = node('div');
    const titleRow = node('div', 'detail-title-row');
    titleRow.appendChild(node('h2', 'acct-customer', state.data.customer_name || t('notAvailable')));
    append(heading,
      node('p', 'detail-kicker', t('customerKicker')),
      titleRow,
      node('p', 'detail-client', t('ordersCount', { count: formatNumber(orders.length) }))
    );
    head.appendChild(heading);

    const facts = node('dl', 'detail-facts acct-totals');
    append(facts,
      fact(t('summaryTotal'), amountList(groups, (group) => group.total)),
      fact(t('summaryDeposit'), amountList(groups, (group) => group.deposit)),
      fact(t('summaryBalancePaid'), amountList(groups, (group) => group.paid)),
      fact(t('summaryRemaining'), amountList(groups, (group) => group.total - group.deposit - group.paid)),
      fact(t('paymentStatus'), settled === null
        ? pill(t('notAvailable'))
        : pill(settled ? t('settled') : t('outstanding'), settled ? 'ok' : 'due'))
    );
    append(section, head, facts);
    return section;
  }

  function renderPayments(order, bills) {
    const rows = [];
    bills.forEach((bill) => {
      billPayments(bill).forEach((payment) => {
        rows.push({
          paid_on: payment.paid_on,
          amount: payment.amount,
          currency: billCurrency(bill, order),
          factory: bill.factory_code || '',
          slip: slipNode(payment.slip_path, payment.slip_name, payment.slip_mime)
        });
      });
    });

    const wrapper = node('div', 'acct-payments-block');
    wrapper.appendChild(node('h4', 'acct-payments__title', t('paymentsTitle')));
    if (!rows.length) {
      wrapper.appendChild(node('p', 'detail-inline-empty', t('noPayments')));
      return wrapper;
    }
    rows.sort((a, b) => {
      const difference = String(a.paid_on || '').localeCompare(String(b.paid_on || ''));
      return difference || String(a.factory).localeCompare(String(b.factory));
    });
    const list = node('ol', 'acct-payments');
    rows.forEach((row) => {
      const item = node('li', 'acct-payment');
      append(item,
        node('span', 'acct-payment__date', row.paid_on ? formatDate(row.paid_on) : t('notAvailable')),
        node('span', 'acct-payment__factory', row.factory || t('notAvailable')),
        node('span', 'acct-payment__amount', formatAmount(row.amount, row.currency))
      );
      if (row.slip) {
        row.slip.classList.add('acct-payment__slip');
        item.appendChild(row.slip);
      }
      list.appendChild(item);
    });
    wrapper.appendChild(list);
    return wrapper;
  }

  function renderBillsTable(order, bills) {
    const wrap = node('div', 'items-table-wrap');
    const table = node('table', 'items-table acct-table');
    const head = node('thead');
    const headRow = node('tr');
    [t('colFactory'), t('colAmount'), t('colDeposit'), t('colPaid'), t('colRemaining'), t('colStatus')]
      .forEach((label) => headRow.appendChild(node('th', '', label)));
    head.appendChild(headRow);

    const body = node('tbody');
    bills.forEach((bill) => {
      const currency = billCurrency(bill, order);
      const amount = numberOrNull(bill.amount);
      const deposit = numberOrNull(bill.deposit) || 0;
      const paid = numberOrNull(bill.balance_paid) || 0;
      const remaining = billRemaining(bill);
      const row = node('tr');
      row.appendChild(node('td', 'item-model', bill.factory_code || t('notAvailable')));
      row.appendChild(node('td', '', amount === null ? t('notAvailable') : formatAmount(amount, currency)));
      const depositCell = node('td');
      depositCell.appendChild(moneyWithSlip(deposit, currency, slipNode(bill.deposit_slip_path, bill.deposit_slip_name, bill.deposit_slip_mime)));
      row.appendChild(depositCell);
      row.appendChild(node('td', '', formatAmount(paid, currency)));
      row.appendChild(node('td', '', remaining === null ? t('notAvailable') : formatAmount(remaining, currency)));
      const statusCell = node('td');
      statusCell.appendChild(pill(translatedOrderStatus(bill.order_status), 'stage'));
      row.appendChild(statusCell);
      body.appendChild(row);
    });
    append(table, head, body);
    wrap.appendChild(table);
    return wrap;
  }

  function renderOrder(order) {
    const bills = billsOf(order);
    const groups = totalsByCurrency(bills, order);
    const settled = overallSettled(groups);
    const currency = String(order.currency || (bills[0] ? bills[0].currency : '') || '').toUpperCase();

    const section = node('section', 'detail-section acct-order');
    const head = node('header', 'acct-order__head');
    const title = node('div');
    append(title,
      node('p', 'acct-order__label', t('ordersTitle')),
      node('h3', 'acct-order__number', order.order_number || t('notAvailable'))
    );
    append(head, title, settled === null
      ? pill(t('notAvailable'))
      : pill(settled ? t('settled') : t('outstanding'), settled ? 'ok' : 'due'));
    section.appendChild(head);

    const facts = node('dl', 'detail-facts acct-order__facts');
    const orderTotal = numberOrNull(order.order_total);
    append(facts,
      fact(t('orderTotal'), orderTotal === null
        ? (groups.size ? amountList(groups, (group) => group.total) : t('notAvailable'))
        : formatAmount(orderTotal, currency))
    );
    section.appendChild(facts);

    if (!bills.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noFactoryBills')));
      return section;
    }
    section.appendChild(renderBillsTable(order, bills));
    section.appendChild(renderPayments(order, bills));
    return section;
  }

  function renderOrders() {
    const orders = ordersOf();
    const section = node('section', 'detail-section acct-orders');
    const head = node('header', 'detail-section__head');
    append(head, node('h2', '', t('ordersTitle')), node('p', '', t('ordersLead')));
    section.appendChild(head);

    if (!orders.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noOrders')));
      return section;
    }
    const list = node('div', 'acct-order-list');
    orders.forEach((order) => list.appendChild(renderOrder(order)));
    section.appendChild(list);
    return section;
  }

  function renderContent() {
    ui.content.replaceChildren();
    if (!state.data) return;
    append(ui.content, renderOverview(), renderOrders());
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
      const { data, error } = await state.client.rpc('get_shared_customer_bills', { p_token: state.token });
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
