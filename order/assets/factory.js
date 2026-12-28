(function () {
  'use strict';

  const REFRESH_INTERVAL = 60000;
  const KIND_LABELS = { deposit: '定金', balance: '尾款', other: '其他' };
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const state = {
    client: null,
    token: '',
    bill: null,
    loading: false,
    exporting: false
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
    status: document.getElementById('action-status'),
    retry: document.getElementById('retry-button'),
    refresh: document.getElementById('refresh-button'),
    print: document.getElementById('print-button'),
    image: document.getElementById('image-button')
  };

  function makeNode(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text == null ? '' : String(text);
    return element;
  }

  function numberOrNull(value) {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function money(value, currency) {
    const number = numberOrNull(value);
    if (number === null) return '—';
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

  function factNode(label, value, tone) {
    const item = makeNode('div', 'factory-fact' + (tone ? ' factory-fact--' + tone : ''));
    item.append(makeNode('dt', '', label));
    item.append(makeNode('dd', '', value));
    return item;
  }

  function renderTotals(bill) {
    const currency = bill.currency || 'CNY';
    const outstanding = numberOrNull(bill.outstanding);
    const overpaid = outstanding !== null && outstanding < 0;
    const settled = outstanding !== null && outstanding <= 0;

    ui.totals.replaceChildren();
    ui.totals.append(factNode('总额', money(bill.contract, currency), 'total'));
    ui.totals.append(factNode('定金', money(bill.deposit, currency)));
    ui.totals.append(factNode('提点', money(bill.commission, currency)));
    ui.totals.append(factNode('应付', money(bill.payable, currency)));
    ui.totals.append(factNode('已付尾款合计', money(bill.balance_paid, currency)));
    ui.totals.append(factNode(
      overpaid ? '剩余尾款（多付）' : '剩余尾款',
      overpaid ? '多付 ' + money(Math.abs(outstanding), currency) : money(outstanding, currency),
      overpaid ? 'warn' : ''
    ));
    ui.totals.append(factNode(
      '款项状态',
      outstanding === null ? '—' : settled ? '已结清' : '未完成',
      settled ? 'settled' : 'pending'
    ));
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

  function slipNode(path, name, mime) {
    const url = slipUrl(path);
    if (!url) return null;
    if (String(mime || '').indexOf('image/') === 0) {
      const link = makeNode('a', 'factory-entry__slip-image');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = '点击查看大图';
      const img = makeNode('img');
      img.src = url;
      img.alt = name || '付款水单';
      img.loading = 'lazy';
      link.append(img);
      return link;
    }
    const slip = makeNode('a', 'factory-entry__slip', '查看水单');
    slip.href = url;
    slip.target = '_blank';
    slip.rel = 'noopener noreferrer';
    if (name) slip.title = name;
    return slip;
  }

  // 定金水单：定金为 0 时只要有水单也照常展示。
  function renderDepositSlip(bill) {
    const existing = document.getElementById('deposit-slip');
    if (existing) existing.remove();
    const slip = slipNode(bill.deposit_slip_path, bill.deposit_slip_name, bill.deposit_slip_mime);
    if (!slip || !ui.totals.parentNode) return;

    const wrapper = makeNode('div', 'factory-slip');
    wrapper.id = 'deposit-slip';
    const body = makeNode('div', 'factory-slip__body');
    const label = makeNode('p', 'factory-slip__label', '定金水单');
    if (bill.deposit_slip_name && String(bill.deposit_slip_mime || '').indexOf('image/') !== 0) {
      label.textContent = '定金水单 · ' + bill.deposit_slip_name;
    }
    body.append(label, slip);
    wrapper.append(body);
    ui.totals.parentNode.insertBefore(wrapper, ui.totals.nextSibling);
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
        const slip = slipNode(payment.slip_path, payment.slip_name, payment.slip_mime);
        if (slip) body.append(slip);
      }
      item.append(body);
      ui.timeline.append(item);
    });
  }

  function renderBill(bill) {
    const payments = paymentsOf(bill);
    const currency = bill.currency || 'CNY';
    ui.factoryName.textContent = bill.factory_code || '工厂';
    renderTotals(bill);
    renderDepositSlip(bill);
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

  function setStatus(text, isError) {
    if (!ui.status) return;
    ui.status.textContent = text || '';
    ui.status.classList.toggle('is-error', Boolean(isError));
    ui.status.hidden = !text;
  }

  function safeFileName(value) {
    const cleaned = String(value || '')
      .replace(/[\\/:*?"<>|\s]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return cleaned || 'factory';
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
    if (state.exporting || !state.bill || !ui.bill) return;
    if (typeof window.html2canvas !== 'function') {
      setStatus('无法在当前浏览器生成图片，请改用“下载 PDF”。', true);
      return;
    }

    state.exporting = true;
    if (ui.image) ui.image.disabled = true;
    setStatus('正在生成图片…');

    try {
      const canvas = await window.html2canvas(ui.bill, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        windowWidth: Math.ceil(ui.bill.scrollWidth || ui.bill.offsetWidth || document.documentElement.clientWidth),
        onclone: (doc) => {
          doc.querySelectorAll('.no-export').forEach((element) => { element.style.display = 'none'; });
        }
      });
      await saveCanvas(canvas, 'factory-' + safeFileName(state.bill.factory_code) + '.png');
      setStatus('');
    } catch (_) {
      setStatus('图片生成失败，请改用“下载 PDF”。', true);
    } finally {
      state.exporting = false;
      if (ui.image) ui.image.disabled = false;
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
    if (ui.image) ui.image.addEventListener('click', downloadImage);

    load();
    window.setInterval(load, REFRESH_INTERVAL);
  }

  initialise();
})();
