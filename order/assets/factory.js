(function () {
  'use strict';

  const REFRESH_INTERVAL = 60000;
  const KIND_LABELS = { deposit: '定金', balance: '尾款', other: '其他' };
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const state = {
    client: null,
    token: '',
    bill: null,
    loading: false
  };

  const ui = {
    loading: document.getElementById('loading-view'),
    invalid: document.getElementById('invalid-view'),
    error: document.getElementById('error-view'),
    bill: document.getElementById('bill-view'),
    factoryName: document.getElementById('factory-name'),
    totals: document.getElementById('bill-totals'),
    timeline: document.getElementById('bill-timeline'),
    empty: document.getElementById('bill-empty'),
    sub: document.getElementById('bill-sub'),
    updatedAt: document.getElementById('updated-at'),
    retry: document.getElementById('retry-button'),
    refresh: document.getElementById('refresh-button'),
    print: document.getElementById('print-button')
  };

  function makeNode(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text == null ? '' : String(text);
    return element;
  }

  function money(value, currency) {
    if (value === null || value === undefined || value === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    const body = number.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
    return currency ? body + ' ' + currency : body;
  }

  function showView(view) {
    ui.loading.hidden = view !== 'loading';
    ui.invalid.hidden = view !== 'invalid';
    ui.error.hidden = view !== 'error';
    ui.bill.hidden = view !== 'ready';
  }

  function paymentsOf(bill) {
    return Array.isArray(bill.payments) ? bill.payments : [];
  }

  function sumKind(payments, kind) {
    return payments
      .filter((payment) => (payment.kind || 'deposit') === kind)
      .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
  }

  function factNode(label, value, tone) {
    const item = makeNode('div', 'factory-fact' + (tone ? ' factory-fact--' + tone : ''));
    item.append(makeNode('dt', '', label));
    item.append(makeNode('dd', '', value));
    return item;
  }

  function renderTotals(bill, payments) {
    const currency = bill.currency || 'CNY';
    const payable = bill.payable === null || bill.payable === undefined ? null : Number(bill.payable);
    const contract = bill.contract === null || bill.contract === undefined ? null : Number(bill.contract);
    const commission = bill.commission === null || bill.commission === undefined ? null : Number(bill.commission);
    const paid = Number(bill.paid) || 0;
    const outstanding = payable === null ? null : payable - paid;
    const overpaid = outstanding !== null && outstanding < 0;

    ui.totals.replaceChildren();
    ui.totals.append(factNode('工厂总款', money(contract, currency), 'total'));
    ui.totals.append(factNode(bill.commission_mode === 'charge' ? '佣金（加收）' : '折扣（返点）', money(commission, currency)));
    ui.totals.append(factNode('应付工厂', money(payable, currency)));
    ui.totals.append(factNode('已付合计', money(paid, currency)));
    ui.totals.append(factNode(overpaid ? '多付金额' : '未付余额', money(outstanding, currency), overpaid ? 'warn' : ''));
    ui.totals.append(factNode('定金合计', money(sumKind(payments, 'deposit'), currency)));
    ui.totals.append(factNode('尾款合计', money(sumKind(payments, 'balance'), currency)));
    const other = sumKind(payments, 'other');
    if (other > 0) ui.totals.append(factNode('其他合计', money(other, currency)));
  }

  function renderTimeline(payments, currency) {
    ui.timeline.replaceChildren();
    ui.empty.hidden = payments.length !== 0;
    ui.timeline.hidden = payments.length === 0;
    if (!payments.length) return;

    payments.forEach((payment) => {
      const item = makeNode('li', 'factory-entry');
      item.append(makeNode('span', 'factory-entry__dot', ''));

      const body = makeNode('div', 'factory-entry__body');
      const head = makeNode('div', 'factory-entry__head');
      const kind = payment.kind || 'deposit';
      head.append(makeNode('span', 'factory-entry__kind factory-entry__kind--' + kind, KIND_LABELS[kind] || '其他'));
      head.append(makeNode('strong', 'factory-entry__amount', money(payment.amount, currency)));
      head.append(makeNode('time', 'factory-entry__date', payment.paid_on || '日期未记录'));
      body.append(head);

      const meta = [payment.method, payment.reference].filter(Boolean).join(' · ');
      body.append(makeNode('p', 'factory-entry__meta', meta || '未填写付款方式与参考号'));
      if (payment.slip_path) {
        const url = state.client.storage.from('order-files').getPublicUrl(payment.slip_path).data.publicUrl;
        if (String(payment.slip_mime || '').indexOf('image/') === 0) {
          const link = makeNode('a', 'factory-entry__slip-image');
          link.href = url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          const img = makeNode('img');
          img.src = url;
          img.alt = '付款水单';
          img.loading = 'lazy';
          link.append(img);
          body.append(link);
        } else {
          const slip = makeNode('a', 'factory-entry__slip', '查看水单');
          slip.href = url;
          slip.target = '_blank';
          slip.rel = 'noopener noreferrer';
          body.append(slip);
        }
      }
      item.append(body);
      ui.timeline.append(item);
    });
  }

  function renderBill(bill) {
    const payments = paymentsOf(bill);
    const currency = bill.currency || 'CNY';
    ui.factoryName.textContent = bill.factory_code || '工厂';
    renderTotals(bill, payments);
    renderTimeline(payments, currency);
    ui.sub.textContent = payments.length
      ? '共 ' + payments.length + ' 笔付款，按时间顺序排列。'
      : '按付款时间顺序排列。';
    ui.updatedAt.textContent = '更新于 ' + new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  async function load() {
    if (state.loading) return;
    state.loading = true;
    if (ui.refresh) ui.refresh.disabled = true;
    try {
      const { data, error } = await state.client.rpc('get_shared_factory_settlement', { p_token: state.token });
      if (error) throw error;
      if (!data || !data.factory_code) {
        state.bill = null;
        showView('invalid');
        return;
      }
      state.bill = data;
      renderBill(data);
      showView('ready');
    } catch (_) {
      showView(state.bill ? 'ready' : 'error');
    } finally {
      state.loading = false;
      if (ui.refresh) ui.refresh.disabled = false;
    }
  }

  function initialise() {
    const params = new URLSearchParams(window.location.search);
    state.token = (params.get('t') || params.get('token') || '').trim();
    if (!UUID_PATTERN.test(state.token)) {
      showView('invalid');
      return;
    }

    const config = window.AOFANDISI_ORDER_CONFIG || {};
    if (!String(config.supabaseUrl || '').trim() || !String(config.supabaseAnonKey || '').trim()
      || !window.supabase || typeof window.supabase.createClient !== 'function') {
      showView('error');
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
      showView('error');
      return;
    }

    ui.retry.addEventListener('click', () => {
      showView('loading');
      load();
    });
    ui.refresh.addEventListener('click', load);
    ui.print.addEventListener('click', () => window.print());

    load();
    window.setInterval(load, REFRESH_INTERVAL);
  }

  initialise();
})();
