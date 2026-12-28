(function () {
  'use strict';

  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const ORDER_STATUS_LABELS = {
    production_pending: '生产未完成',
    production_done: '生产已完成',
    shipped_all: '已出完货',
    shipped_partial: '未出完货',
    completed: '订单已全部完成'
  };
  const FACTORY_COLUMNS = [
    '工厂名称', '工厂订单编号', '原始总额', '提点', '应付工厂',
    '定金', '让利抵扣', '尾款', '已付工厂合计', '工厂剩余尾款', '对账'
  ];

  const state = {
    client: null,
    orderId: '',
    view: 'factory',
    order: null,
    customer: null,
    batches: [],
    settlements: [],
    payments: [],
    billPayments: [],
    loading: false,
    exporting: false
  };

  const ui = {
    loading: document.getElementById('loading-view'),
    login: document.getElementById('login-view'),
    loginTitle: document.getElementById('login-title'),
    loginMessage: document.getElementById('login-message'),
    invalid: document.getElementById('invalid-view'),
    error: document.getElementById('error-view'),
    ledger: document.getElementById('ledger-view'),
    eyebrow: document.getElementById('view-eyebrow'),
    orderNumber: document.getElementById('order-number'),
    customerName: document.getElementById('customer-name'),
    generatedAt: document.getElementById('generated-at'),
    status: document.getElementById('action-status'),
    factoryView: document.getElementById('factory-view'),
    factoryWrap: document.getElementById('factory-table-wrap'),
    factoryEmpty: document.getElementById('factory-empty'),
    factoryCount: document.getElementById('factory-count'),
    customerView: document.getElementById('customer-view'),
    customerFacts: document.getElementById('customer-facts'),
    customerWrap: document.getElementById('customer-table-wrap'),
    customerEmpty: document.getElementById('customer-empty'),
    customerCount: document.getElementById('customer-count'),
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

  function formatRate(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return '0';
    return String(Math.round(number * 100) / 100);
  }

  function showView(name) {
    ui.loading.hidden = name !== 'loading';
    ui.login.hidden = name !== 'login';
    ui.invalid.hidden = name !== 'invalid';
    ui.error.hidden = name !== 'error';
    ui.ledger.hidden = name !== 'ready';
    const busy = name !== 'ready';
    [ui.print, ui.image, ui.refresh].forEach((button) => {
      if (button) button.disabled = busy;
    });
  }

  function setStatus(text, isError) {
    if (!ui.status) return;
    ui.status.textContent = text || '';
    ui.status.classList.toggle('is-error', Boolean(isError));
    ui.status.hidden = !text;
  }

  function orderCurrency() {
    return (state.order && state.order.currency) || 'CNY';
  }

  function batchOf(settlement) {
    if (!settlement) return null;
    return state.batches.find((batch) => String(batch.id) === String(settlement.factory_batch_id)) || null;
  }

  // 提点金额：rate 按比例，fixed 取固定值，旧数据两种都兼容。
  function commissionOf(settlement) {
    if (!settlement) return 0;
    const contract = numberOrNull(settlement.contract_amount);
    const rate = numberOrNull(settlement.commission_rate) || 0;
    const fixed = numberOrNull(settlement.commission_amount);
    if (settlement.commission_mode === 'fixed') return fixed || 0;
    if (settlement.commission_mode === 'rate') return contract === null ? 0 : contract * rate / 100;
    return fixed !== null ? fixed : (contract === null ? 0 : contract * rate / 100);
  }

  function commissionLabel(settlement, currency) {
    const amount = money(commissionOf(settlement), currency);
    if (settlement.commission_mode === 'fixed') return '固定 · ' + amount;
    return formatRate(numberOrNull(settlement.commission_rate) || 0) + '% · ' + amount;
  }

  // 付工厂流水按类型拆分：定金、让利抵扣、尾款（含 other）、合计。
  function paymentsOf(settlementId) {
    const parts = { deposit: 0, discount: 0, balance: 0, other: 0, paid: 0, balanceTotal: 0 };
    if (!settlementId) return parts;
    state.payments
      .filter((payment) => String(payment.settlement_id) === String(settlementId))
      .forEach((payment) => {
        const amount = Number(payment.amount) || 0;
        parts.paid += amount;
        if (payment.kind === 'deposit') parts.deposit += amount;
        else if (payment.kind === 'discount') parts.discount += amount;
        else if (payment.kind === 'other') parts.other += amount;
        else parts.balance += amount;
      });
    // 尾款列含 other，保证「定金 + 让利 + 尾款 = 已付」。
    parts.balanceTotal = parts.balance + parts.other;
    return parts;
  }

  function factNode(label, value, tone) {
    const item = makeNode('div', 'ledger-fact' + (tone ? ' ledger-fact--' + tone : ''));
    item.append(makeNode('dt', '', label));
    item.append(makeNode('dd', '', value));
    return item;
  }

  function cellNode(text, className) {
    return makeNode('td', className || '', text);
  }

  // 水单只在「单个工厂对账页」和「客户流水表」展示，本总预览页不显示。

  function linkNode(settlement) {
    const cell = makeNode('td', 'ledger-col-link');
    const token = settlement.share_token ? String(settlement.share_token).trim() : '';
    if (!token) {
      cell.append(makeNode('span', 'ledger-muted', '暂无链接'));
      return cell;
    }
    const link = makeNode('a', 'ledger-link', '查看对账');
    link.href = 'factory.html?t=' + encodeURIComponent(token);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.title = '新窗口打开该工厂单独账目，可打印或存图';
    cell.append(link);
    return cell;
  }

  function renderFactory() {
    const settlements = state.settlements;
    ui.factoryEmpty.hidden = settlements.length !== 0;
    ui.factoryWrap.hidden = settlements.length === 0;
    ui.factoryWrap.replaceChildren();
    ui.factoryCount.textContent = settlements.length ? '共 ' + settlements.length + ' 张结算单' : '';
    if (!settlements.length) return;

    const totalCurrency = orderCurrency();
    const table = makeNode('table', 'order-table ledger-table');
    const thead = makeNode('thead');
    const headRow = makeNode('tr');
    FACTORY_COLUMNS.forEach((label) => {
      let className = '';
      if (label === '对账') className = 'ledger-col-link';
      else if (label !== '工厂名称' && label !== '工厂订单编号') className = 'ledger-num';
      headRow.append(makeNode('th', className, label));
    });
    thead.append(headRow);
    table.append(thead);

    const body = makeNode('tbody');
    const sum = { contract: 0, commission: 0, payable: 0, deposit: 0, discount: 0, balance: 0, paid: 0, outstanding: 0 };

    settlements.forEach((settlement) => {
      const batch = batchOf(settlement);
      const currency = settlement.currency || totalCurrency;
      const contract = numberOrNull(settlement.contract_amount);
      const commission = commissionOf(settlement);
      const payable = contract === null ? null : contract - commission;
      const parts = paymentsOf(settlement.id);
      const outstanding = payable === null ? null : payable - parts.paid;

      sum.contract += contract || 0;
      sum.commission += commission || 0;
      sum.payable += payable || 0;
      sum.deposit += parts.deposit;
      sum.discount += parts.discount;
      sum.balance += parts.balanceTotal;
      sum.paid += parts.paid;
      sum.outstanding += outstanding || 0;

      const tr = makeNode('tr');
      tr.append(cellNode(settlement.factory_name || (batch ? batch.factory_code : '—'), 'ledger-name'));
      tr.append(cellNode(batch ? batch.factory_code : '—'));
      tr.append(cellNode(money(contract, currency), 'ledger-num'));
      tr.append(cellNode(commissionLabel(settlement, currency), 'ledger-num'));
      tr.append(cellNode(money(payable, currency), 'ledger-num'));
      tr.append(cellNode(money(parts.deposit, currency), 'ledger-num'));
      tr.append(cellNode(money(parts.discount, currency), 'ledger-num'));
      tr.append(cellNode(money(parts.balanceTotal, currency), 'ledger-num'));
      tr.append(cellNode(money(parts.paid, currency), 'ledger-num'));

      const outstandingCell = cellNode(money(outstanding, currency), 'ledger-num');
      if (outstanding !== null && outstanding < 0) {
        outstandingCell.classList.add('ledger-neg');
        outstandingCell.append(makeNode('span', 'ledger-tag', '多付'));
      }
      tr.append(outstandingCell);
      tr.append(linkNode(settlement));
      body.append(tr);
    });

    const totalRow = makeNode('tr', 'ledger-total');
    const labelCell = makeNode('td', '', '合计');
    labelCell.colSpan = 2;
    totalRow.append(labelCell);
    [sum.contract, sum.commission, sum.payable, sum.deposit, sum.discount, sum.balance, sum.paid, sum.outstanding]
      .forEach((value) => totalRow.append(cellNode(money(value, totalCurrency), 'ledger-num')));
    totalRow.append(cellNode('', 'ledger-col-link'));
    body.append(totalRow);

    table.append(body);
    ui.factoryWrap.append(table);
  }

  function renderCustomer() {
    const currency = orderCurrency();
    const total = state.order && state.order.total_amount !== null && state.order.total_amount !== undefined
      ? Number(state.order.total_amount) || 0
      : state.settlements.reduce((sum, settlement) => sum + (Number(settlement.customer_amount) || 0), 0);
    const paid = state.billPayments.reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    const outstanding = total - paid;
    const overpaid = outstanding < 0;
    const settled = total > 0 && outstanding <= 0;
    const statusSettlement = state.settlements.find((settlement) => settlement.order_status) || null;
    const orderStatus = statusSettlement
      ? (ORDER_STATUS_LABELS[statusSettlement.order_status] || String(statusSettlement.order_status))
      : '—';

    ui.customerFacts.replaceChildren();
    ui.customerFacts.append(factNode('订单总额', money(total, currency), 'total'));
    ui.customerFacts.append(factNode('已到账', money(paid, currency)));
    ui.customerFacts.append(factNode(
      overpaid ? '剩余尾款（多付）' : '剩余尾款',
      overpaid ? '多付 ' + money(Math.abs(outstanding), currency) : money(outstanding, currency),
      overpaid ? 'warn' : ''
    ));
    ui.customerFacts.append(factNode('订单状态', orderStatus));
    ui.customerFacts.append(factNode('款项状态', settled ? '已结清' : '未结清', settled ? 'settled' : 'pending'));

    // 客户视图表格与工厂视图同构，但去掉提点、应付工厂、尾款流水与对账入口。
    const settlements = state.settlements;
    ui.customerEmpty.hidden = settlements.length !== 0;
    ui.customerWrap.hidden = settlements.length === 0;
    ui.customerWrap.replaceChildren();
    ui.customerCount.textContent = settlements.length ? '共 ' + settlements.length + ' 个工厂' : '';
    if (!settlements.length) return;

    const columns = ['工厂名称', '工厂订单编号', '原始总额', '定金', '让利抵扣', '已付工厂合计', '剩余尾款'];
    const table = makeNode('table', 'order-table ledger-table');
    const thead = makeNode('thead');
    const headRow = makeNode('tr');
    columns.forEach((label) => {
      const numeric = label !== '工厂名称' && label !== '工厂订单编号';
      headRow.append(makeNode('th', numeric ? 'ledger-num' : '', label));
    });
    thead.append(headRow);
    table.append(thead);

    const body = makeNode('tbody');
    const sum = { contract: 0, deposit: 0, discount: 0, paid: 0, outstanding: 0 };

    settlements.forEach((settlement) => {
      const batch = batchOf(settlement);
      const rowCurrency = settlement.currency || currency;
      const contract = numberOrNull(settlement.contract_amount);
      const parts = paymentsOf(settlement.id);
      const rowOutstanding = contract === null ? null : contract - parts.paid;

      sum.contract += contract || 0;
      sum.deposit += parts.deposit;
      sum.discount += parts.discount;
      sum.paid += parts.paid;
      sum.outstanding += rowOutstanding || 0;

      const tr = makeNode('tr');
      tr.append(cellNode(settlement.factory_name || (batch ? batch.factory_code : '—'), 'ledger-name'));
      tr.append(cellNode(batch ? batch.factory_code : '—'));
      tr.append(cellNode(money(contract, rowCurrency), 'ledger-num'));
      tr.append(cellNode(money(parts.deposit, rowCurrency), 'ledger-num'));
      tr.append(cellNode(money(parts.discount, rowCurrency), 'ledger-num'));
      tr.append(cellNode(money(parts.paid, rowCurrency), 'ledger-num'));

      const outstandingCell = cellNode(money(rowOutstanding, rowCurrency), 'ledger-num');
      if (rowOutstanding !== null && rowOutstanding < 0) {
        outstandingCell.classList.add('ledger-neg');
        outstandingCell.append(makeNode('span', 'ledger-tag', '多付'));
      }
      tr.append(outstandingCell);
      body.append(tr);
    });

    const totalRow = makeNode('tr', 'ledger-total');
    const labelCell = makeNode('td', '', '合计');
    labelCell.colSpan = 2;
    totalRow.append(labelCell);
    [sum.contract, sum.deposit, sum.discount, sum.paid, sum.outstanding]
      .forEach((value) => totalRow.append(cellNode(money(value, currency), 'ledger-num')));
    body.append(totalRow);

    table.append(body);
    ui.customerWrap.append(table);
  }

  function renderLedger() {
    const isCustomer = state.view === 'customer';
    const customerName = state.customer && state.customer.company_name
      ? state.customer.company_name
      : '—';

    ui.eyebrow.textContent = isCustomer ? '客户视图 · CUSTOMER STATEMENT' : '工厂视图 · FACTORY LEDGER';
    ui.orderNumber.textContent = state.order.order_number || '—';
    ui.customerName.textContent = customerName;
    ui.generatedAt.textContent = new Date().toLocaleString('zh-CN', { hour12: false });
    ui.factoryView.hidden = isCustomer;
    ui.customerView.hidden = !isCustomer;

    if (isCustomer) renderCustomer();
    else renderFactory();

    document.title = '订单账目 · ' + (state.order.order_number || '本单') + ' · 奥梵帝斯';
  }

  // 预览页只借用后台已登录的会话读一次数据：不持久化、不自动刷新，
  // 避免和后台页抢着刷新令牌，把后台踢回登录页。
  function readStoredSession() {
    try {
      let key = '';
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const name = window.localStorage.key(index) || '';
        if (name.indexOf('sb-') === 0 && name.indexOf('-auth-token') !== -1) {
          key = name;
          break;
        }
      }
      if (!key) return null;
      const parsed = JSON.parse(window.localStorage.getItem(key) || 'null');
      return parsed && parsed.access_token ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  async function restoreAdminSession() {
    if (!state.client) return;
    const current = await state.client.auth.getSession();
    if (current && current.data && current.data.session) return;
    const stored = readStoredSession();
    if (!stored) return;
    const expiresAt = Number(stored.expires_at || 0);
    // 令牌快过期时不动它，避免触发刷新轮换导致后台掉线。
    if (expiresAt && expiresAt * 1000 < Date.now() + 60000) return;
    try {
      await state.client.auth.setSession({
        access_token: stored.access_token,
        refresh_token: stored.refresh_token
      });
    } catch (_) { /* 忽略，交给下面的登录提示 */ }
  }

  async function guardAccess() {
    const sessionResult = await state.client.auth.getSession();
    if (sessionResult.error) throw sessionResult.error;
    const session = sessionResult.data && sessionResult.data.session;
    if (!session) return 'anonymous';

    const userResult = await state.client.auth.getUser();
    if (userResult.error) throw userResult.error;
    const user = userResult.data && userResult.data.user;
    if (!user) return 'anonymous';

    const profileResult = await state.client
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();
    if (profileResult.error) throw profileResult.error;
    const role = profileResult.data && profileResult.data.role;
    return role === 'admin' ? 'admin' : 'forbidden';
  }

  function showLogin(access) {
    if (ui.loginTitle) ui.loginTitle.textContent = '请先在后台登录';
    if (ui.loginMessage) {
      ui.loginMessage.textContent = access === 'forbidden'
        ? '当前账号没有管理员权限，请使用管理员账号在后台登录后重新打开本页。'
        : '请先在后台登录，再回到本页查看订单账目。本页只对已登录的管理员开放。';
    }
    showView('login');
  }

  async function load() {
    if (state.loading) return;
    state.loading = true;
    const firstLoad = !state.order;
    if (firstLoad) showView('loading');
    else setStatus('正在刷新…');

    try {
      await restoreAdminSession();
      const access = await guardAccess();
      if (access !== 'admin') {
        state.order = null;
        setStatus('');
        showLogin(access);
        return;
      }

      const orderResult = await state.client
        .from('orders')
        .select('id,order_number,customer_id,currency,total_amount')
        .eq('id', state.orderId)
        .maybeSingle();
      if (orderResult.error) throw orderResult.error;
      const order = orderResult.data;
      if (!order) {
        state.order = null;
        setStatus('');
        showView('invalid');
        return;
      }

      const [customerResult, batchResult, settlementResult, billPaymentResult] = await Promise.all([
        order.customer_id
          ? state.client.from('customers').select('id,company_name,bill_token,code').eq('id', order.customer_id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
        state.client.from('factory_batches').select('id,order_id,factory_code').eq('order_id', order.id),
        state.client
          .from('factory_settlements')
          .select('id,order_id,factory_batch_id,factory_name,contract_amount,commission_mode,commission_rate,commission_amount,customer_amount,order_status,currency,share_token')
          .eq('order_id', order.id),
        state.client.from('factory_bill_payments').select('order_id,kind,amount,paid_on,slip_file_id').eq('order_id', order.id)
      ]);
      if (customerResult.error) throw customerResult.error;
      if (batchResult.error) throw batchResult.error;
      if (settlementResult.error) throw settlementResult.error;
      if (billPaymentResult.error) throw billPaymentResult.error;

      const settlements = settlementResult.data || [];
      let payments = [];
      const settlementIds = settlements.map((settlement) => settlement.id).filter(Boolean);
      if (settlementIds.length) {
        const paymentResult = await state.client
          .from('factory_payments')
          .select('settlement_id,kind,amount,paid_on,slip_file_id')
          .in('settlement_id', settlementIds);
        if (paymentResult.error) throw paymentResult.error;
        payments = paymentResult.data || [];
      }

      state.order = order;
      state.customer = customerResult.data || null;
      state.batches = batchResult.data || [];
      state.settlements = settlements;
      state.payments = payments;
      state.billPayments = billPaymentResult.data || [];

      renderLedger();
      showView('ready');
      setStatus('');
    } catch (_) {
      if (state.order) {
        showView('ready');
        setStatus('刷新失败，显示的是上次加载的数据。', true);
      } else {
        showView('error');
      }
    } finally {
      state.loading = false;
    }
  }

  function safeFileName(value) {
    const cleaned = String(value || '')
      .replace(/[\\/:*?"<>|\s]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return cleaned || 'order';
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
    if (state.exporting || !state.order || ui.ledger.hidden) return;
    if (typeof window.html2canvas !== 'function') {
      setStatus('无法在当前浏览器生成图片，请改用“下载 PDF”。', true);
      return;
    }

    state.exporting = true;
    if (ui.image) ui.image.disabled = true;
    setStatus('正在生成图片…');

    try {
      const sheet = ui.ledger;
      const tableWidth = Array.from(sheet.querySelectorAll('.ledger-table-wrap'))
        .reduce((max, wrap) => Math.max(max, wrap.scrollWidth || 0), 0);
      const sheetWidth = Math.max(sheet.offsetWidth || 0, tableWidth + 64);

      const canvas = await window.html2canvas(sheet, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        width: sheetWidth,
        windowWidth: sheetWidth,
        onclone: (doc) => {
          doc.querySelectorAll('.no-export').forEach((element) => { element.style.display = 'none'; });
          const clone = doc.getElementById('ledger-view');
          if (clone) {
            clone.style.width = sheetWidth + 'px';
            clone.style.maxWidth = 'none';
          }
          const main = doc.querySelector('.ledger-main');
          if (main) {
            main.style.width = (sheetWidth + 48) + 'px';
            main.style.maxWidth = 'none';
          }
          doc.querySelectorAll('.ledger-table-wrap').forEach((element) => {
            element.style.overflow = 'visible';
            element.style.maxWidth = 'none';
          });
        }
      });

      await saveCanvas(canvas, 'order-ledger-' + safeFileName(state.order.order_number) + '-' + state.view + '.png');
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
    state.orderId = (params.get('order') || '').trim();
    state.view = (params.get('view') || '').trim().toLowerCase() === 'customer' ? 'customer' : 'factory';

    if (!UUID_PATTERN.test(state.orderId)) {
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

    ui.retry.addEventListener('click', load);
    ui.refresh.addEventListener('click', load);
    ui.print.addEventListener('click', () => window.print());
    if (ui.image) ui.image.addEventListener('click', downloadImage);

    load();
  }

  initialise();
})();
