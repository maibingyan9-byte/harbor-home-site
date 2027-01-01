(function () {
  'use strict';

  const BUCKET = 'order-files';
  const STAGE_FILE_KIND = {
    pi_confirmed: 'production',
    day15: 'production',
    inspection: 'inspection',
    loading: 'loading',
    other: 'other'
  };

  const STRINGS = {
    'common.selectCustomer': '请选择客户',
    'common.selectOrder': '请选择订单',
    'common.noFactory': '不限工厂',
    'common.noModels': '该筛选条件下没有可用的型号',
    'common.noOrders': '暂无订单，请先创建订单。',
    'common.unknownCustomer': '未知客户',
    'common.loading': '正在加载…',
    'common.saving': '正在保存…',
    'common.accessRevoked': '管理员权限未生效，数据操作已禁用。',
    'orderStatus.production': '生产中',
    'orderStatus.inspection_pending': '待验货',
    'orderStatus.inspected': '已验货',
    'orderStatus.loaded': '已装柜',
    'orderStatus.shipping': '运输中',
    'orderStatus.completed': '已完成',
    'itemStatus.pending': '待开始',
    'itemStatus.materials_ready': '材料已备齐',
    'itemStatus.assembly': '组装中',
    'itemStatus.testing': '测试中',
    'itemStatus.packing': '包装中',
    'itemStatus.ready': '已完工',
    'itemStatus.delayed': '已延期',
    'auth.checking': '正在验证安全登录状态…',
    'auth.signingIn': '正在登录…',
    'auth.signedIn': '登录成功，正在加载后台数据…',
    'auth.badCredentials': '邮箱或密码不正确，请检查后重试。',
    'auth.loginFailed': '登录失败，请稍后再试。',
    'auth.sending': '正在发送登录链接…',
    'auth.sent': '登录链接已发送。请在本设备上打开邮件并点击链接返回此处。',
    'auth.sendFailed': '登录链接发送失败。',
    'auth.noPermission': '该账号没有管理员权限，所有客户与订单数据操作已禁用。',
    'auth.verifyFailed': '无法验证管理员权限，数据操作仍处于禁用状态。',
    'auth.sessionFailed': '无法验证当前登录状态。',
    'auth.signoutFailed': '退出登录失败，请重试。',
    'config.libraryMissing': 'Supabase 浏览器库未能加载，请检查网络连接后刷新页面。',
    'config.invalid': 'Supabase 配置无效。',
    'data.loading': '正在加载客户、订单、型号与物流数据…',
    'data.failed': '部分后台数据加载失败。',
    'customer.saving': '正在创建客户档案…',
    'customer.success': '客户已创建。请将注册邮箱和完整的客户代码发送给客户用于登录。',
    'customer.failed': '客户创建失败。',
    'customer.logoInvalid': 'Logo 必须是图片文件。',
    'customer.logoFailed': 'Logo 保存失败。',
    'customer.logoSaving': '正在保存客户 Logo…',
    'customer.logoSaved': '客户 Logo 已更新，将显示在该客户的每个订单页面上。',
    'order.creating': '正在创建订单…',
    'order.uploading': '订单已创建，正在上传最终 PI…',
    'order.success': '订单已创建，最终 PI 上传成功。',
    'order.failed': '订单创建失败。',
    'order.piFailed': '订单已创建，但 PI 上传失败。请在本页「补传 / 更换最终 PI」里重试。',
    'managePi.uploading': '正在上传最终 PI…',
    'managePi.success': '最终 PI 已上传，客户现在可看到最新版本。',
    'managePi.failed': 'PI 上传失败。',
    'order.pdfOnly': '请选择有效的 PDF 文件作为最终 PI。',
    'import.reading': '正在读取并校验表格…',
    'import.writing': '正在创建缺失的工厂批次并导入型号…',
    'import.success': '已导入 {count} 个型号，涉及 {batches} 个工厂批次。',
    'import.failed': '型号导入失败。',
    'import.fileType': '请选择 XLSX、XLS 或 CSV 文件。',
    'import.libraryMissing': '表格解析库未能加载，请刷新页面后重试。',
    'import.empty': '第一个工作表中没有可导入的型号行。',
    'import.noSheet': '文件中没有可读取的工作表。',
    'import.factoryRequired': '第 {row} 行：factory_order_no 为必填项。',
    'import.modelRequired': '第 {row} 行：model 为必填项。',
    'import.quantityInvalid': '第 {row} 行：quantity 必须是大于 0 的整数。',
    'import.completedInvalid': '第 {row} 行：completed_quantity 必须是 0 到 quantity 之间的整数。',
    'manage.saving': '正在保存订单与型号更新…',
    'manage.success': '订单状态与型号进度已保存。',
    'manage.failed': '更新保存失败。',
    'manage.completedInvalid': '型号 {model} 的完成数量必须是 0 到 {quantity} 之间的整数。',
    'progress.publishing': '正在发布进展更新…',
    'progress.uploading': '正在上传第 {current}/{total} 张照片…',
    'progress.success': '进展已发布，包含所选的型号关联与照片。',
    'progress.failed': '进展更新发布失败。',
    'progress.partial': '进展记录已创建，但后续步骤失败。请先在订单中确认，避免重复发布。',
    'progress.imagesOnly': '所选照片必须均为浏览器可识别的图片文件。',
    'progress.titlesRequired': '请填写标题。',
    'shipment.new': '新增物流',
    'shipment.fallback': '物流',
    'shipment.saving': '正在保存物流信息…',
    'shipment.success': '物流已保存。留空的选填字段不会展示给客户。',
    'shipment.failed': '物流保存失败。',
    'storage.files': '个文件',
    'storage.days': ' 天',
    'storage.order': '订单',
    'storage.status': '状态',
    'storage.completed': '完成日期',
    'storage.size': '文件大小',
    'storage.actions': '操作',
    'storage.due': '可清理',
    'activity.when': '时间',
    'activity.who': '客户与订单',
    'activity.action': '动作',
    'activity.detail': '详情',
    'activity.sign_in': '登录',
    'activity.order_view': '查看订单',
    'activity.file_open': '打开文件',
    'storage.clear': '清理文件',
    'storage.delete': '删除订单',
    'storage.confirmClear': '确定删除该订单的全部照片与 PI 文件？订单号、型号、数量与日期将保留。',
    'storage.confirmDelete': '确定彻底删除该订单，包括其文件、型号与进展记录？此操作不可撤销。',
    'storage.clearDone': '文件已清理，订单摘要仍可查看。',
    'storage.deleteDone': '订单已删除。',
    'storage.failed': '清理操作失败。',
    'status_production': '生产中',
    'status_inspection_pending': '待验货',
    'status_inspected': '已验货',
    'status_loaded': '已装柜',
    'status_shipping': '运输中',
    'status_completed': '已完成',
    'documents.uploading': '正在上传第 {current}/{total} 个文档…',
    'documents.success': '文档已上传，现可在客户订单页与共享进度页查看。',
    'documents.failed': '文档上传失败。',
    'documents.invalid': '请至少选择一个 PDF 或图片文件。',
    'share.copied': '进度链接已复制，请发送给客户。',
    'share.copyFailed': '复制失败，请手动选中链接后复制。',
    'share.missing': '请在 Supabase 中执行 upgrade-2026.sql 以创建分享链接。',
    'claims.select': '请选择售后单',
    'claims.empty': '暂无提交的售后单',
    'claims.saving': '正在发布售后状态…',
    'claims.success': '售后状态已在共享售后页面更新。',
    'claims.failed': '售后状态更新失败。',
    'payment.saving': '正在保存付款记录…',
    'payment.success': '付款记录已保存，客户可在订单中心与共享进度链接中查看。',
    'payment.failed': '付款记录保存失败。',
    'payment.invalid': '请输入大于 0 的付款金额。',
    'payment.delete': '删除',
    'payment.confirmDelete': '确定删除这条付款记录？',
    'payment.deleted': '付款记录已删除。',
    'payment.deleteFailed': '付款记录删除失败。',
    'payment.colDate': '日期',
    'payment.colType': '类型',
    'payment.colAmount': '金额',
    'payment.colReference': '参考号',
    'payment.colSlip': '水单',
    'payment.empty': '该订单暂无付款记录。',
    'payment.deposit': '定金',
    'payment.balance': '尾款',
    'payment.other': '其他',
    'payment.openSlip': '打开水单',
    'fx.selectOrder': '请选择订单',
    'fx.selectBatch': '请选择工厂批次',
    'fx.noBatch': '该订单暂无工厂批次',
    'fx.needSelection': '请先选择订单与工厂批次。',
    'fx.invalidContract': '工厂总款必须是不小于 0 的数字。',
    'fx.invalidRate': '提点比例必须在 0 到 100 之间。',
    'fx.invalidCommission': '提点金额必须是不小于 0 的数字。',
    'fx.saving': '正在保存结算信息…',
    'fx.saved': '结算信息已保存，可在下方登记付款。',
    'fx.saveFailed': '结算信息保存失败。',
    'fx.hint': '请选择订单与工厂批次',
    'fx.contract': '工厂总款',
    'fx.contractFromOrder': '已按订单总额带出，可手工修改。',
    'fx.piReading': '正在从总 PI 识别该工厂金额…',
    'fx.piAuto': '已按总 PI 识别出该工厂金额，请核对后保存。',
    'fx.piNotFound': '总 PI 中未识别到该工厂金额，请手工填写。',
    'fx.piNoFile': '该订单还没有上传总 PI，请手工填写。',
    'fx.deposit': '定金',
    'fx.balancePaid': '已付尾款',
    'fx.commissionWithRate': '提点金额（{rate}%）',
    'fx.payable': '应付工厂',
    'fx.paid': '已付',
    'fx.outstanding': '未付',
    'fx.overpaid': '多付',
    'fx.colFactory': '工厂',
    'fx.colContract': '总款',
    'fx.colDeposit': '定金',
    'fx.colCommission': '提点',
    'fx.colPayable': '应付',
    'fx.colPaid': '已付',
    'fx.colOutstanding': '未付',
    'fx.colMethod': '方式',
    'fx.colKind': '类型',
    'fx.shareMissing': '请先保存该工厂的结算信息，再复制对账链接。',
    'fx.shareCopied': '工厂对账链接已复制，请发送给工厂。',
    'fx.shareCopyFailed': '复制失败，请手动选中链接后复制。',
    'bill.customerAmount': '对客金额',
    'bill.paid': '客户已付',
    'bill.outstanding': '客户未付',
    'bill.deposit': '已付定金',
    'bill.orderStatus': '订单状态',
    'bill.status_production_pending': '生产未完成',
    'bill.status_production_done': '生产已完成',
    'bill.status_shipped_all': '已出完货',
    'bill.status_shipped_partial': '未出完货',
    'bill.status_completed': '订单已全部完成',
    'bill.payTitle': '客户尾款记录',
    'bill.overviewTitle': '本订单客户账单概览',
    'bill.paymentStatus': '货款状态',
    'bill.settled': '已结清',
    'bill.open': '未完成',
    'bill.shareTitle': '客户对账链接',
    'bill.shareCopied': '客户对账链接已复制，请发送给客户。',
    'bill.shareCopyFailed': '复制失败，请手动选中链接后复制。',
    'bill.shareMissing': '请先选择订单。',
    'account.title': '客户总账概览',
    'account.orders': '订单数',
    'account.total': '总款合计',
    'account.deposit': '定金合计',
    'account.balancePaid': '已付尾款合计',
    'account.outstanding': '未付尾款合计',
    'account.colOrder': '订单号',
    'account.colTotal': '总款',
    'account.colDeposit': '定金',
    'account.colBalance': '已付尾款',
    'account.colOutstanding': '未付尾款',
    'account.colStatus': '货款状态',
    'account.shareCopied': '客户总账链接已复制。',
    'account.shareCopyFailed': '复制失败，请手动选中链接后复制。',
    'account.shareMissing': '请先选择订单。',
    'bill.saving': '正在保存客户账单…',
    'bill.saved': '客户账单已保存，客户对账链接已可查看。',
    'bill.saveFailed': '客户账单保存失败。',
    'bill.invalidAmount': '对客金额必须是不小于 0 的数字。',
    'bill.paymentSaving': '正在登记客户可见付款…',
    'bill.paymentSaved': '客户可见付款已登记。',
    'bill.paymentFailed': '客户可见付款登记失败。',
    'bill.paymentInvalid': '请输入大于 0 的付款金额。',
    'bill.needBill': '请先保存该工厂的对客金额。',
    'bill.paymentConfirmDelete': '确定删除这条客户可见付款记录？',
    'bill.paymentDeleted': '客户可见付款记录已删除。',
    'bill.paymentDeleteFailed': '删除客户可见付款记录失败。',
    'fx.slipInvalid': '内部水单只支持 PDF 或图片文件。',
    'fx.paymentNeedsSettlement': '请先保存该工厂的结算信息',
    'fx.paymentInvalid': '请输入大于 0 的付款金额。',
    'fx.paymentSaving': '正在登记工厂付款…',
    'fx.paymentSaved': '付款已登记。',
    'fx.paymentFailed': '付款登记失败。',
    'fx.paymentConfirmDelete': '确定删除这条工厂付款记录？内部水单文件会保留。',
    'fx.paymentDeleted': '工厂付款记录已删除。',
    'fx.paymentDeleteFailed': '工厂付款记录删除失败。',
    'page.title': '奥梵帝斯 · 订单管理'
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    configView: $('config-view'),
    configStatus: $('config-status'),
    authView: $('auth-view'),
    authForm: $('login-form'),
    authStatus: $('auth-status'),
    accessAlert: $('access-alert'),
    authSignout: $('auth-signout'),
    headerSignout: $('header-signout'),
    installButton: $('install-app'),
    installTip: $('install-tip'),
    adminApp: $('admin-app'),
    sessionEmail: $('session-email'),
    dashboardStatus: $('dashboard-status'),
    customerForm: $('customer-form'),
    customerLogo: $('customer-logo'),
    customerStatus: $('customer-status'),
    logoForm: $('logo-form'),
    logoCustomer: $('logo-customer'),
    logoFile: $('logo-file'),
    logoStatus: $('logo-status'),
    orderForm: $('order-form'),
    orderCustomer: $('order-customer'),
    orderStatusMessage: $('order-status-message'),
    orderParent: $('order-parent'),
    piFile: $('pi-file'),
    piParse: $('pi-parse'),
    piAddRow: $('pi-add-row'),
    piParseStatus: $('pi-parse-status'),
    piOrderTable: $('pi-order-table'),
    piReplaceOrder: $('pi-replace-order'),
    piReplaceFile: $('pi-replace-file'),
    piReplaceButton: $('pi-replace-button'),
    piReplaceStatus: $('pi-replace-status'),
    claimForm: $('claim-form'),
    claimId: $('claim-id'),
    claimStatus: $('claim-status-message'),
    fxOrder: $('fx-order'),
    fxBatch: $('fx-batch'),
    fxContract: $('fx-contract'),
    fxContractNote: $('fx-contract-note'),
    fxDeposit: $('fx-deposit'),
    fxDepositSlip: $('fx-deposit-slip'),
    fxDepositSlipName: $('fx-deposit-slip-name'),
    fxDepositSlipView: $('fx-deposit-slip-view'),
    fxRate: $('fx-rate'),
    fxCommission: $('fx-commission'),
    fxSave: $('fx-save'),
    fxStatus: $('fx-status'),
    fxSummary: $('fx-summary'),
    fxAmount: $('fx-amount'),
    fxPaidOn: $('fx-paid-on'),
    fxMethod: $('fx-method'),
    fxSlip: $('fx-slip'),
    fxSlipName: $('fx-slip-name'),
    fxAddPayment: $('fx-add-payment'),
    fxPayStatus: $('fx-pay-status'),
    fxPayments: $('fx-payments'),
    fxOverview: $('fx-overview'),
    fxShareLink: $('fx-share-link'),
    fxCopyShare: $('fx-copy-share'),
    fxOpenShare: $('fx-open-share'),
    fxShareStatus: $('fx-share-status'),
    cbOrder: $('cb-order'),
    cbBatch: $('cb-batch'),
    fxBillAmount: $('cb-amount'),
    fxBillDeposit: $('cb-deposit'),
    fxBillDepositSlip: $('cb-deposit-slip'),
    fxBillDepositSlipName: $('cb-deposit-slip-name'),
    fxBillDepositSlipView: $('cb-deposit-slip-view'),
    fxBillOrderStatus: $('cb-order-status'),
    fxBillSave: $('cb-save'),
    fxBillStatus: $('cb-status'),
    fxBillSummary: $('cb-summary'),
    cbShareLink: $('cb-share-link'),
    cbCopyShare: $('cb-copy-share'),
    cbOpenShare: $('cb-open-share'),
    cbShareStatus: $('cb-share-status'),
    fxBillPayAmount: $('cb-pay-amount'),
    fxBillPaidOn: $('cb-paid-on'),
    fxBillSlip: $('cb-slip'),
    fxBillSlipName: $('cb-slip-name'),
    fxBillAddPayment: $('cb-add-payment'),
    fxBillPayStatus: $('cb-pay-status'),
    fxBillList: $('cb-list'),
    fxBillOverview: $('cb-overview'),
    cbAccountLink: $('cb-account-link'),
    cbCopyAccount: $('cb-copy-account'),
    cbOpenAccount: $('cb-open-account'),
    cbAccountStatus: $('cb-account-status'),
    cbAccountSummary: $('cb-account-summary'),
    cbAccountTable: $('cb-account-table'),
    lgOrder: $('lg-order'),
    lgOrderTotal: $('lg-order-total'),
    lgFactoryName: $('lg-factory-name'),
    lgBatch: $('lg-batch'),
    lgContract: $('lg-contract'),
    lgMode: $('lg-mode'),
    lgRate: $('lg-rate'),
    lgStatus: $('lg-status'),
    lgSave: $('lg-save'),
    lgSaveStatus: $('lg-save-status'),
    lgDirection: $('lg-direction'),
    lgType: $('lg-type'),
    lgAmount: $('lg-amount'),
    lgDate: $('lg-date'),
    lgSlip: $('lg-slip'),
    lgSlipName: $('lg-slip-name'),
    lgSlipOpen: $('lg-slip-open'),
    lgAdd: $('lg-add'),
    lgEntryStatus: $('lg-entry-status'),
    lgEntries: $('lg-entries'),
    lgFactoryPreview: $('lg-factory-preview'),
    lgCustomerPreview: $('lg-customer-preview'),
    lgLedger: $('lg-ledger'),
    lgPreviewFactory: $('lg-preview-factory'),
    lgCopyPreviewFactory: $('lg-preview-factory-copy'),
    lgOpenPreviewFactory: $('lg-preview-factory-open'),
    lgPreviewCustomer: $('lg-preview-customer'),
    lgCopyPreviewCustomer: $('lg-preview-customer-copy'),
    lgOpenPreviewCustomer: $('lg-preview-customer-open'),
    lgPreviewAccount: $('lg-preview-account'),
    lgCopyPreviewAccount: $('lg-preview-account-copy'),
    lgOpenPreviewAccount: $('lg-preview-account-open'),
    lgFactoryLinkRow: $('lg-factory-link-row'),
    lgFactoryLink: $('lg-factory-link'),
    lgCopyFactoryLink: $('lg-copy-factory'),
    lgOpenFactoryLink: $('lg-open-factory'),
    lgLinkStatus: $('lg-link-status'),
    yeYear: $('ye-year'),
    yeScope: $('ye-scope'),
    yeExport: $('ye-export'),
    yeTable: $('ye-table'),
    yeStatus: $('ye-status'),
    progressForm: $('progress-form'),
    progressOrder: $('progress-order'),
    progressFactory: $('progress-factory'),
    progressItems: $('progress-items'),
    progressDate: $('progress-date'),
    progressStatus: $('progress-status'),
    shipmentForm: $('shipment-form'),
    shipmentOrder: $('shipment-order'),
    shipmentRecord: $('shipment-record'),
    shipmentId: $('shipment-id'),
    newShipment: $('new-shipment'),
    shipmentStatus: $('shipment-status-message'),
    storageRefresh: $('storage-refresh'),
    retentionDays: $('retention-days'),
    storageTotal: $('storage-total'),
    storageTableWrap: $('storage-table-wrap'),
    storageEmpty: $('storage-empty'),
    storageMessage: $('storage-message'),
    activityRefresh: $('activity-refresh'),
    activityTableWrap: $('activity-table-wrap'),
    activityEmpty: $('activity-empty'),
    activityMessage: $('activity-message')
  };

  const state = {
    client: null,
    isAdmin: false,
    user: null,
    authVersion: 0,
    loading: false,
    customers: [],
    orders: [],
    archivedOrders: [],
    batches: [],
    items: [],
    shipments: [],
    claims: [],
    payments: [],
    factorySettlements: [],
    factoryPayments: [],
    files: [],
    storageUsage: [],
    activity: [],
    selectedOrderId: null,
    autoArchiving: false,
    archiveSkips: new Set(),
    ledgerSlipId: null,
    ledgerSlipName: '',
    ledgerDraft: null,
    scrollRestored: false,
    installPrompt: null
  };

  function t(key, vars) {
    let text = STRINGS[key] !== undefined ? STRINGS[key] : key;
    Object.keys(vars || {}).forEach((name) => {
      text = text.replace(new RegExp('\\{' + name + '\\}', 'g'), String(vars[name]));
    });
    return text;
  }

  function showStatus(element, type, message) {
    if (!element) return;
    element.className = 'order-alert' + (type === 'error' ? ' order-alert--error' : (type === 'neutral' || type === 'loading') ? ' order-alert--neutral' : '');
    element.textContent = message || '';
    element.hidden = !message;
  }

  function hideStatus(element) {
    if (!element) return;
    element.hidden = true;
    element.textContent = '';
  }

  // 手机屏幕小，提示容易被忽略：不在可视区时滚到中间，确保能看到保存结果。
  function revealStatus(element) {
    if (!element || element.hidden) return;
    try {
      const rect = element.getBoundingClientRect();
      if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
      element.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } catch (_) { /* 忽略 */ }
  }

  function errorWith(prefix, error) {
    const detail = error && error.message ? ' ' + error.message : '';
    return prefix + detail;
  }

  function setBusy(form, busy) {
    if (!form) return;
    form.setAttribute('aria-busy', String(busy));
    const submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = busy;
  }

  function requireAdmin() {
    if (state.isAdmin && state.client) return true;
    showStatus(els.accessAlert, 'error', t('common.accessRevoked'));
    return false;
  }

  function setView(view) {
    els.configView.hidden = view !== 'config';
    els.authView.hidden = view !== 'auth';
    els.adminApp.hidden = view !== 'admin';
    els.adminApp.inert = view !== 'admin';
    els.headerSignout.hidden = view !== 'admin';
  }

  function trimmed(form, name) {
    const value = new FormData(form).get(name);
    return value == null ? '' : String(value).trim();
  }

  function nullable(value) {
    const text = String(value == null ? '' : value).trim();
    return text || null;
  }

  function numberOrNull(value) {
    if (String(value == null ? '' : value).trim() === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }

  function makeNode(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text == null ? '' : String(text);
    return element;
  }

  function replaceOptions(select, options, placeholder, selectedValue) {
    const previous = selectedValue !== undefined ? selectedValue : select.value;
    select.replaceChildren();
    if (placeholder !== null) select.append(new Option(placeholder, ''));
    options.forEach((entry) => select.append(new Option(entry.label, entry.value)));
    if (previous && options.some((entry) => String(entry.value) === String(previous))) {
      select.value = previous;
    } else {
      select.value = '';
    }
  }

  function customerById(id) {
    return state.customers.find((customer) => customer.id === id);
  }

  function customerLabel(id) {
    const customer = customerById(id);
    if (!customer) return t('common.unknownCustomer');
    return customer.company_name + (customer.code ? ' · ' + customer.code : '');
  }

  function orderLabel(order) {
    return order.order_number + ' · ' + customerLabel(order.customer_id);
  }

  function statusLabel(group, value) {
    const key = group + '.' + value;
    const label = t(key);
    return label === key ? String(value || '') : label;
  }

  function setSelectValue(select, value, group) {
    const current = value == null ? '' : String(value);
    if (current && !Array.from(select.options).some((option) => option.value === current)) {
      select.append(new Option(group ? statusLabel(group, current) : current, current));
    }
    select.value = current;
  }

  // 上传前把手机原图压到长边 1600px、JPEG 0.82，单个订单体积约降为原来的 1/8。
  async function compressImage(file) {
    if (!file || !file.type || !file.type.startsWith('image/') || file.type === 'image/gif') return file;
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      if (scale === 1 && file.size < 600 * 1024) {
        bitmap.close?.();
        return file;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
    } catch (error) {
      return file;
    }
  }

  // 大体积解析库按需加载：手机上一次加载 xlsx / pdf 容易占满内存，导致页面被系统回收。
  const scriptPromises = {};
  function loadScriptOnce(src, globalName) {
    if (window[globalName]) return Promise.resolve(window[globalName]);
    if (!scriptPromises[src]) {
      scriptPromises[src] = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve(window[globalName] || null);
        script.onerror = () => resolve(null);
        document.head.append(script);
      });
    }
    return scriptPromises[src];
  }

  function ensurePdfLib() {
    return loadScriptOnce('assets/vendor/pdf.min.js', 'pdfjsLib');
  }

  // 部分手机内置浏览器没有 crypto.randomUUID，回退到手写 UUID。
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
      const random = Math.random() * 16 | 0;
      const value = char === 'x' ? random : (random & 0x3 | 0x8);
      return value.toString(16);
    });
  }

  // 内部水单统一入口：压缩图片后上传，并写入 order_files（visibility=internal）。
  async function uploadInternalFile(orderId, file) {
    const uploadFile = await compressImage(file);
    const path = orderId + '/' + uuid() + '-' + safeFileName(uploadFile.name);
    const uploaded = await state.client.storage.from(BUCKET).upload(path, uploadFile, {
      contentType: uploadFile.type || undefined,
      upsert: false
    });
    if (uploaded.error) throw uploaded.error;
    const record = await state.client.from('order_files').insert({
      order_id: orderId,
      progress_update_id: null,
      kind: 'other',
      storage_path: path,
      original_name: file.name,
      mime_type: uploadFile.type || null,
      size_bytes: uploadFile.size,
      visibility: 'internal'
    }).select('id').single();
    if (record.error) throw record.error;
    return record.data.id;
  }

  function safeFileName(name) {
    const original = String(name || 'file');
    const match = original.match(/\.[a-zA-Z0-9]{1,10}$/);
    const extension = match ? match[0].toLowerCase() : '';
    const withoutExtension = extension ? original.slice(0, -extension.length) : original;
    let base = withoutExtension.normalize('NFKD')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^[-_]+|[-_]+$/g, '')
      .slice(0, 100);
    if (!base) base = 'file';
    return base + extension;
  }

  function isPdf(file) {
    if (!file || !/\.pdf$/i.test(file.name)) return false;
    const type = String(file.type || '').toLowerCase();
    return !type || type === 'application/pdf' || type === 'application/x-pdf' || type === 'application/octet-stream';
  }

  function isImage(file) {
    return Boolean(file) && Boolean(file.type) && file.type.indexOf('image/') === 0;
  }

  // ——— 从总 PI 识别工厂金额 ———
  // 只用于给「原始总额」一个默认值：识别失败就留空，由人工填写。
  const piTextCache = new Map();
  let piAmountSeq = 0;

  function latestPiFile(orderId) {
    return (state.files || [])
      .filter((file) => String(file.order_id) === String(orderId) && file.kind === 'pi')
      .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))[0] || null;
  }

  function normalizeCode(value) {
    return String(value || '').replace(/[^0-9a-z]/gi, '').toUpperCase();
  }

  async function piTextLines(file) {
    if (!file || !file.storage_path) return [];
    if (piTextCache.has(file.id)) return piTextCache.get(file.id);
    const promise = (async () => {
      const lib = await ensurePdfLib();
      if (!lib || !state.client) return [];
      lib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdf.worker.min.js';
      const url = state.client.storage.from(BUCKET).getPublicUrl(file.storage_path).data.publicUrl;
      const doc = await lib.getDocument({ url, isEvalSupported: false }).promise;
      const lines = [];
      const pageCount = Math.min(doc.numPages, 10);
      for (let index = 1; index <= pageCount; index += 1) {
        const page = await doc.getPage(index);
        const content = await page.getTextContent();
        const rows = new Map();
        (content.items || []).forEach((item) => {
          if (!item.str || !item.str.trim()) return;
          const y = Math.round(item.transform[5] / 3) * 3;
          if (!rows.has(y)) rows.set(y, []);
          rows.get(y).push({ x: item.transform[4], str: item.str });
        });
        Array.from(rows.keys())
          .sort((a, b) => b - a)
          .forEach((y) => {
            const cells = rows.get(y).sort((a, b) => a.x - b.x);
            lines.push(cells.map((cell) => cell.str).join(' '));
          });
      }
      return lines;
    })().catch(() => []);
    piTextCache.set(file.id, promise);
    return promise;
  }

  function piAmountsIn(text) {
    const cleaned = String(text)
      .replace(/\d{4}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{1,2}/g, ' ')
      .replace(/[A-Za-z]{2,}[0-9][0-9A-Za-z-]*/g, ' ');
    return (cleaned.match(/\d[\d,]*(?:\.\d+)?/g) || [])
      .map((raw) => Number(raw.replace(/,/g, '')))
      .filter((value) => Number.isFinite(value) && value > 0);
  }

  async function piFactoryAmount(file, factoryCode, siblingCodes) {
    const target = normalizeCode(factoryCode);
    if (!target) return null;
    const lines = await piTextLines(file);
    for (let index = 0; index < lines.length; index += 1) {
      if (!normalizeCode(lines[index]).includes(target)) continue;
      const values = piAmountsIn(lines[index]);
      if (values.length) return Math.max.apply(null, values);
      // 金额被拆到下一行时，只在下一行没有任何文字（纯数字）时采用，避免误取合计行。
      const nextLine = lines[index + 1] || '';
      const hasSibling = siblingCodes.some((code) => normalizeCode(nextLine).includes(code));
      if (!hasSibling && !/[A-Za-z]{2,}/.test(nextLine)) {
        const extra = piAmountsIn(nextLine);
        if (extra.length) return Math.max.apply(null, extra);
      }
    }
    return null;
  }

  function setContractNote(message) {
    if (!els.fxContractNote) return;
    els.fxContractNote.textContent = message || '';
    els.fxContractNote.hidden = !message;
  }

  async function fillContractFromPi(order, batch, orderBatches) {
    if (!els.fxContract || !order || !batch) {
      setContractNote('');
      return;
    }
    const file = latestPiFile(order.id);
    if (!file) {
      setContractNote(t('fx.piNoFile'));
      return;
    }
    const seq = ++piAmountSeq;
    setContractNote(t('fx.piReading'));
    const amount = await piFactoryAmount(file, batch.factory_code, orderBatches.map((item) => normalizeCode(item.factory_code)));
    if (seq !== piAmountSeq) return;
    if (String(els.fxBatch.value) !== String(batch.id)) return;
    if (els.fxContract.value) return;
    if (amount === null) {
      setContractNote(t('fx.piNotFound'));
      return;
    }
    els.fxContract.value = String(amount);
    setContractNote(t('fx.piAuto'));
    renderFactorySummary();
  }

  function readAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('read failed'));
      reader.readAsDataURL(file);
    });
  }

  // 客户 logo 直接以 data URL 存进 customers.logo_url：无需额外公开桶，客户登录后也能取到。
  // 大图先等比缩到 320px，避免订单查询返回过大的文本。
  async function fileToLogoDataUrl(file) {
    const raw = await readAsDataUrl(file);
    if (/image\/svg\+xml/i.test(file.type) || /\.svg$/i.test(file.name)) return raw;
    if (raw.length <= 40000) return raw;
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('image decode failed'));
      element.src = raw;
    });
    const limit = 320;
    const scale = Math.min(1, limit / Math.max(image.width || limit, image.height || limit));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round((image.width || limit) * scale));
    canvas.height = Math.max(1, Math.round((image.height || limit) * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }

  function today() {
    const date = new Date();
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function resetAdminData() {
    state.customers = [];
    state.orders = [];
    state.batches = [];
    state.items = [];
    state.shipments = [];
    state.claims = [];
    state.payments = [];
    state.factorySettlements = [];
    state.factoryPayments = [];
    state.factoryBills = [];
    state.factoryBillPayments = [];
    state.files = [];
    state.storageUsage = [];
    state.selectedOrderId = null;
    [els.orderCustomer, els.logoCustomer, els.orderParent, els.progressOrder, els.shipmentOrder, els.progressFactory, els.progressItems, els.shipmentRecord, els.fxOrder, els.fxBatch, els.cbOrder, els.cbBatch].forEach((select) => {
      if (select) select.replaceChildren();
    });
    if (els.piOrderTable) {
      els.piOrderTable.replaceChildren();
      els.piOrderTable.hidden = true;
    }
    els.fxSummary.replaceChildren();
    els.fxPayments.replaceChildren();
    els.fxPayments.hidden = true;
    els.fxOverview.replaceChildren();
    els.fxOverview.hidden = true;
    els.fxShareLink.value = '';
    els.fxCopyShare.disabled = true;
    els.fxOpenShare.hidden = true;
    hideStatus(els.fxShareStatus);
    if (els.fxBillList) {
      els.fxBillList.replaceChildren();
      els.fxBillList.hidden = true;
    }
    if (els.fxBillOverview) {
      els.fxBillOverview.replaceChildren();
      els.fxBillOverview.hidden = true;
    }
    if (els.fxBillSummary) els.fxBillSummary.replaceChildren();
    hideStatus(els.fxBillStatus);
    hideStatus(els.fxBillPayStatus);    if (els.claimId) els.claimId.replaceChildren();
    els.sessionEmail.textContent = '';
  }

  async function loadDashboard() {
    if (!state.isAdmin || !state.client) return false;
    const version = state.authVersion;
    state.loading = true;
    els.adminApp.inert = true;
    showStatus(els.dashboardStatus, 'loading', t('data.loading'));

    try {
      const [customers, orders, batches, items, shipments, usage, activity, claims, payments, files, settlements, factoryPayments, bills, billPayments] = await Promise.all([
        state.client.from('customers').select('*').order('company_name'),
        state.client.from('orders').select('*').order('order_number'),
        state.client.from('factory_batches').select('*').order('factory_code'),
        state.client.from('order_items').select('*').order('model'),
        state.client.from('shipments').select('*').order('last_updated', { ascending: false }),
        state.client.from('order_storage_usage').select('*').order('order_number'),
        state.client
          .from('access_logs')
          .select('id,action,detail,created_at,orders(order_number),customers(company_name)')
          .order('created_at', { ascending: false })
          .limit(60),
        state.client.from('after_sales_claims').select('*').order('created_at', { ascending: false }).limit(300),
        state.client.from('order_payments').select('*').order('paid_on', { ascending: true }),
        state.client.from('order_files').select('id,order_id,kind,storage_path,original_name,created_at,visibility'),
        state.client.from('factory_settlements').select('*').order('created_at'),
        state.client.from('factory_payments').select('*').order('created_at'),
        state.client.from('factory_bills').select('*').order('created_at'),
        state.client.from('factory_bill_payments').select('*').order('paid_on', { ascending: true })
      ]);
      const failure = [customers, orders, batches, items, shipments, usage, activity].find((result) => result.error);
      if (failure) throw failure.error;
      if (version !== state.authVersion || !state.isAdmin) return false;

      state.customers = customers.data || [];
      // 已归档订单不进入日常工作区，但数据与文件都保留，可在「历史订单」里查阅。
      const allOrders = orders.data || [];
      state.orders = allOrders.filter((order) => !order.archived_at);
      state.archivedOrders = allOrders.filter((order) => order.archived_at);
      state.batches = batches.data || [];
      state.items = items.data || [];
      state.shipments = shipments.data || [];
      state.storageUsage = usage.data || [];
      state.activity = activity.data || [];
      state.claims = claims.error ? [] : claims.data || [];
      state.payments = payments.error ? [] : payments.data || [];
      state.files = files.error ? [] : files.data || [];
      // 工厂账目表可能尚未建好：查询失败只当作空数据，不影响整个后台。
      state.factorySettlements = settlements.error ? [] : settlements.data || [];
      state.factoryPayments = factoryPayments.error ? [] : factoryPayments.data || [];
      // 客户账单表同样可能尚未建好，失败时按空数据处理。
      state.factoryBills = bills.error ? [] : bills.data || [];
      state.factoryBillPayments = billPayments.error ? [] : billPayments.data || [];
      if (state.selectedOrderId && !state.orders.some((order) => order.id === state.selectedOrderId)) {
        state.selectedOrderId = null;
      }
      renderAll();
      hideStatus(els.dashboardStatus);
      // 与工厂结清的订单在这里自动归档（内部会再拉一次数据）。
      autoArchiveSettledOrders();
      return true;
    } catch (error) {
      if (version === state.authVersion && state.isAdmin) {
        showStatus(els.dashboardStatus, 'error', errorWith(t('data.failed'), error));
      }
      return false;
    } finally {
      if (version === state.authVersion) {
        state.loading = false;
        els.adminApp.inert = !state.isAdmin;
      }
    }
  }

  async function refreshAccess() {
    if (!state.client) return;
    const version = ++state.authVersion;
    state.isAdmin = false;
    state.user = null;
    state.loading = false;
    resetAdminData();
    setView('auth');
    els.authForm.hidden = false;
    els.authSignout.hidden = true;
    hideStatus(els.accessAlert);
    showStatus(els.authStatus, 'loading', t('auth.checking'));
    setBusy(els.authForm, true);

    try {
      const sessionResult = await state.client.auth.getSession();
      if (version !== state.authVersion) return;
      if (sessionResult.error) throw sessionResult.error;
      const session = sessionResult.data.session;
      if (!session) {
        hideStatus(els.authStatus);
        setBusy(els.authForm, false);
        return;
      }

      els.authForm.hidden = true;
      els.authSignout.hidden = false;
      const userResult = await state.client.auth.getUser();
      if (version !== state.authVersion) return;
      if (userResult.error || !userResult.data.user) throw userResult.error || new Error('No authenticated user');
      const user = userResult.data.user;
      state.user = user;

      const profileResult = await state.client.from('profiles').select('role').eq('user_id', user.id).maybeSingle();
      if (version !== state.authVersion) return;
      if (profileResult.error || !profileResult.data || profileResult.data.role !== 'admin') {
        showStatus(els.accessAlert, 'error', profileResult.error
          ? errorWith(t('auth.verifyFailed'), profileResult.error)
          : t('auth.noPermission'));
        hideStatus(els.authStatus);
        state.isAdmin = false;
        setView('auth');
        els.authForm.hidden = true;
        els.authSignout.hidden = false;
        return;
      }

      state.isAdmin = true;
      els.sessionEmail.textContent = user.email || user.id;
      hideStatus(els.authStatus);
      hideStatus(els.accessAlert);
      els.authSignout.hidden = true;
      setView('admin');
      renderAll();
      await loadDashboard();
      await syncCloudDraft();
    } catch (error) {
      if (version !== state.authVersion) return;
      // 上传大文件或网络抖动时，临时校验失败不应把已登录的管理员踢回登录页。
      if (state.isAdmin && state.user) {
        showStatus(els.dashboardStatus, 'error', errorWith(t('data.failed'), error));
        return;
      }
      state.isAdmin = false;
      setView('auth');
      showStatus(els.authStatus, 'error', errorWith(t('auth.sessionFailed'), error));
      els.authSignout.hidden = !state.user;
    } finally {
      if (version === state.authVersion) setBusy(els.authForm, false);
    }
  }

  async function signOut() {
    if (!state.client) return;
    const source = state.isAdmin ? els.dashboardStatus : els.authStatus;
    els.headerSignout.disabled = true;
    els.authSignout.disabled = true;
    const result = await state.client.auth.signOut();
    els.headerSignout.disabled = false;
    els.authSignout.disabled = false;
    if (result.error) {
      showStatus(source, 'error', errorWith(t('auth.signoutFailed'), result.error));
      return;
    }
    clearAuthCookie();
    clearLoginCredential();
    ++state.authVersion;
    state.isAdmin = false;
    state.user = null;
    resetAdminData();
    setView('auth');
    els.authForm.hidden = false;
    els.authSignout.hidden = true;
    hideStatus(els.accessAlert);
    hideStatus(els.authStatus);
    els.authForm.reset();
  }

  function renderOrderChoices() {
    const customerOptions = state.customers.map((customer) => ({
      value: customer.id,
      label: customerLabel(customer.id)
    }));
    replaceOptions(els.orderCustomer, customerOptions, t('common.selectCustomer'));
    replaceOptions(els.logoCustomer, customerOptions, t('common.selectCustomer'));

    const orderOptions = state.orders.map((order) => ({ value: order.id, label: orderLabel(order) }));
    [els.progressOrder, els.shipmentOrder].forEach((select) => {
      if (select) replaceOptions(select, orderOptions, t('common.selectOrder'));
    });
    if (els.piReplaceOrder) replaceOptions(els.piReplaceOrder, orderOptions, t('common.selectOrder'));
    renderProgressFilters(true);
    renderShipmentRecords();
  }

  function renderArchivedOrders() {
    const list = document.getElementById('archived-list');
    const search = document.getElementById('archived-search');
    if (!list) return;
    const keyword = search ? search.value.trim().toLowerCase() : '';
    const rows = state.archivedOrders.filter((order) => {
      if (!keyword) return true;
      const customer = customerLabel(order.customer_id).toLowerCase();
      return String(order.order_number || '').toLowerCase().indexOf(keyword) >= 0 || customer.indexOf(keyword) >= 0;
    });
    list.replaceChildren();
    if (!rows.length) {
      list.append(makeNode('p', 'order-empty', state.archivedOrders.length ? '没有匹配的订单。' : '暂无归档订单。'));
      return;
    }
    rows.forEach((order) => {
      const row = makeNode('div', 'admin-order-button');
      row.append(makeNode('span', 'admin-order-button__number admin-ltr', order.order_number));
      row.append(makeNode('span', 'admin-order-button__customer', customerLabel(order.customer_id)));
      row.append(makeNode('span', 'order-badge order-badge--gold', statusLabel('orderStatus', order.status)));
      if (order.archived_at) {
        row.append(makeNode('span', 'admin-order-button__customer', '归档于 ' + String(order.archived_at).slice(0, 10)));
      }
      const restore = makeNode('button', 'order-button order-button--secondary order-button--small', '恢复到工作区');
      restore.type = 'button';
      restore.dataset.unarchiveOrder = order.id;
      row.append(restore);
      list.append(row);
    });
  }

  async function setOrderArchived(orderId, archived) {
    if (!requireAdmin()) return;
    const status = document.getElementById('archived-status');
    const result = await state.client.from('orders')
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq('id', orderId);
    if (result.error) {
      if (status) {
        showStatus(status, 'error', '归档操作失败：' + result.error.message);
        revealStatus(status);
      }
      return;
    }
    // 手动恢复到工作区的订单本次不再自动归档，方便先把工厂账改对。
    if (archived) state.archiveSkips.delete(String(orderId));
    else state.archiveSkips.add(String(orderId));
    await loadDashboard();
    if (status) {
      showStatus(status, 'success', archived ? '订单已归档到历史订单。' : '订单已恢复到工作区。');
      revealStatus(status);
    }
  }

  function renderProgressFilters(preserve) {
    const orderId = els.progressOrder.value;
    const factoryId = preserve ? els.progressFactory.value : '';
    const selectedItems = preserve ? Array.from(els.progressItems.selectedOptions).map((option) => option.value) : [];
    const batches = state.batches.filter((batch) => batch.order_id === orderId);
    replaceOptions(els.progressFactory, batches.map((batch) => ({
      value: batch.id,
      label: batch.factory_code
    })), t('common.noFactory'), factoryId);

    const selectedFactory = els.progressFactory.value;
    const items = state.items.filter((item) => item.order_id === orderId && (!selectedFactory || item.factory_batch_id === selectedFactory));
    els.progressItems.replaceChildren();
    if (!items.length) {
      const empty = new Option(t('common.noModels'), '');
      empty.disabled = true;
      els.progressItems.append(empty);
      return;
    }
    items.forEach((item) => {
      const batch = state.batches.find((entry) => entry.id === item.factory_batch_id);
      const option = new Option(item.model + (batch ? ' · ' + batch.factory_code : ''), item.id);
      option.selected = selectedItems.indexOf(item.id) !== -1;
      els.progressItems.append(option);
    });
  }

  function renderShipmentRecords(selectedValue) {
    const orderId = els.shipmentOrder.value;
    const previous = selectedValue !== undefined ? selectedValue : els.shipmentRecord.value;
    const records = state.shipments.filter((shipment) => shipment.order_id === orderId).map((shipment) => {
      const label = shipment.vessel_name || shipment.container_no || shipment.bl_no || (t('shipment.fallback') + ' ' + String(shipment.id).slice(0, 8));
      return { value: shipment.id, label: label };
    });
    replaceOptions(els.shipmentRecord, records, t('shipment.new'), previous);
  }

  function fillClaimForm() {
    if (!els.claimForm) return;
    const claim = state.claims.find((entry) => String(entry.id) === String(els.claimId.value));
    const submit = els.claimForm.querySelector('button[type="submit"]');
    submit.disabled = !claim;
    els.claimForm.elements.status.value = claim ? claim.status : 'received';
    const note = claim ? (claim.note_en || claim.note_ar || claim.note_ru || '') : '';
    els.claimForm.elements.note_en.value = note;
    hideStatus(els.claimStatus);
  }

  function renderClaimChoices() {
    if (!els.claimId) return;
    const previous = els.claimId.value;
    const options = state.claims.map((claim) => ({
      value: claim.id,
      label: claim.claim_id + ' · ' + claim.company_name + ' · ' + claim.order_reference
    }));
    replaceOptions(els.claimId, options, state.claims.length ? t('claims.select') : t('claims.empty'), previous);
    fillClaimForm();
  }

  function paymentLabel(kind) {
    const key = 'payment.' + (kind || 'other');
    const label = t(key);
    return label === key ? (kind || '') : label;
  }

  function renderAll() {
    renderOrderChoices();
    renderOrderParentChoices();
    renderClaimChoices();
    renderFactoryChoices();
    renderCustomerBillChoices();
    renderLedgerAll();
    renderYearSettlement();
    renderStorage();
    renderActivity();
    renderArchivedOrders();
    // 每次重绘后都按草稿回填：登录状态变化会重绘表单，不回填会把已填内容清空。
    // 订单数据还没加载时先不消耗「首次恢复」标记，等数据到了再带提示恢复到账目区。
    restoreBillDraft(state.draftRestored);
    if (state.orders.length) state.draftRestored = true;
    // 从手机上传页返回时，把已上传的水单接回当前表单。
    handleSlipSlotReturn();
    restoreScrollPosition();
  }

  // 页面被系统回收重开后，尽量回到原来浏览的位置（用 localStorage，进程被杀也不丢）。
  const SCROLL_KEY = 'aof_admin_scroll_v1';
  let scrollSaveTimer = null;

  function saveScrollNow() {
    try { window.localStorage.setItem(SCROLL_KEY, String(window.scrollY || 0)); } catch (_) { /* 忽略 */ }
  }

  function rememberScrollPosition() {
    // 页面刚加载、位置还没恢复时不要记录，避免把“顶部 0”存成上次位置。
    if (!state.scrollRestored) return;
    if (scrollSaveTimer) return;
    scrollSaveTimer = window.setTimeout(() => {
      scrollSaveTimer = null;
      saveScrollNow();
    }, 400);
  }

  function restoreScrollPosition() {
    if (state.scrollRestored) return;
    state.scrollRestored = true;
    // 已经按草稿把账目表单填回来时，直接去账目区，比恢复像素位置更准。
    if (state.ledgerRestored) return;
    let offset = 0;
    try { offset = Number(window.localStorage.getItem(SCROLL_KEY) || 0); } catch (_) { offset = 0; }
    if (!offset) return;
    // 后台视图是登录后才展开的，页面高度会逐步撑开，所以多试几次直到滚到位。
    [120, 400, 900, 1600, 2600].forEach((delay) => {
      window.setTimeout(() => {
        try {
          if (Math.abs(window.scrollY - offset) < 8) return;
          window.scrollTo(0, offset);
        } catch (_) { /* 忽略 */ }
      }, delay);
    });
  }

  function formatMoney(value, currency) {
    if (value === null || value === undefined || value === '') return '—';
    const number = Number(value);
    if (!Number.isFinite(number)) return '—';
    return (number.toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' ' + (currency || '')).trim();
  }

  function formatRate(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return '0';
    return String(Math.round(number * 100) / 100);
  }

  function factItem(label, value) {
    const item = makeNode('div', 'detail-fact');
    item.append(makeNode('dt', '', label));
    item.append(makeNode('dd', 'admin-ltr', value));
    return item;
  }

  // 已保存的定金水单：显示为可点击链接。
  function renderSlipView(container, fileId) {
    if (!container) return;
    container.replaceChildren();
    container.hidden = true;
    if (!fileId) return;
    const file = state.files.find((entry) => entry.id === fileId);
    if (!file || !file.storage_path) return;
    const link = makeNode('a', '', '查看已上传水单');
    link.href = state.client.storage.from(BUCKET).getPublicUrl(file.storage_path).data.publicUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    container.append(link);
    container.hidden = false;
  }

  function factorySettlementFor(batchId) {
    if (!batchId) return null;
    return state.factorySettlements.find((entry) => String(entry.factory_batch_id) === String(batchId)) || null;
  }

  function currentFactorySettlement() {
    return factorySettlementFor(els.fxBatch ? els.fxBatch.value : '');
  }

  function factoryPaymentsFor(settlementId) {
    if (!settlementId) return [];
    return state.factoryPayments
      .filter((payment) => String(payment.settlement_id) === String(settlementId))
      .sort((a, b) => String(a.paid_on || '').localeCompare(String(b.paid_on || '')));
  }

  // 应付 = 总额 − 提点金额；已付 = 定金 + 尾款记录合计。
  function factoryTotals(settlement) {
    if (!settlement) return null;
    const contract = settlement.contract_amount === null || settlement.contract_amount === undefined
      ? null
      : Number(settlement.contract_amount);
    const deposit = Number(settlement.deposit_amount) || 0;
    const rate = Number(settlement.commission_rate);
    const rateValue = Number.isFinite(rate) ? rate : 0;
    const manual = settlement.commission_amount === null || settlement.commission_amount === undefined
      ? null
      : Number(settlement.commission_amount);
    const commission = manual !== null ? manual : (contract === null ? null : contract * rateValue / 100);
    const payable = contract === null ? null : contract - (commission === null ? 0 : commission);
    const balancePaid = factoryPaymentsFor(settlement.id)
      .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    const paid = deposit + balancePaid;
    return {
      currency: settlement.currency || 'CNY',
      rate: rateValue,
      contract: contract,
      deposit: deposit,
      commission: commission,
      payable: payable,
      balancePaid: balancePaid,
      paid: paid,
      outstanding: payable === null ? null : payable - paid
    };
  }

  // 汇总区按表单当前值预览；选中已有结算单时即为已保存的数据。
  function factoryDraftTotals() {
    const contract = numberOrNull(els.fxContract.value);
    const deposit = numberOrNull(els.fxDeposit.value) || 0;
    const rate = numberOrNull(els.fxRate.value);
    const rateValue = rate === null ? 0 : rate;
    const manual = numberOrNull(els.fxCommission.value);
    const commission = manual !== null ? manual : (contract === null ? null : contract * rateValue / 100);
    const payable = contract === null ? null : contract - (commission === null ? 0 : commission);
    const settlement = currentFactorySettlement();
    const balancePaid = settlement
      ? factoryPaymentsFor(settlement.id).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0)
      : 0;
    const paid = deposit + balancePaid;
    return {
      currency: (currentFactorySettlement() && currentFactorySettlement().currency) || 'CNY',
      rate: rateValue,
      contract: contract,
      deposit: deposit,
      commission: commission,
      payable: payable,
      balancePaid: balancePaid,
      paid: paid,
      outstanding: payable === null ? null : payable - paid
    };
  }

  function renderFactorySummary() {
    if (!els.fxSummary) return;
    els.fxSummary.replaceChildren();
    if (!els.fxBatch.value) {
      els.fxSummary.append(factItem(t('fx.hint'), '—'));
      return;
    }
    const totals = factoryDraftTotals();
    els.fxSummary.append(factItem(t('fx.contract'), formatMoney(totals.contract, totals.currency)));
    els.fxSummary.append(factItem(t('fx.deposit'), formatMoney(totals.deposit, totals.currency)));
    els.fxSummary.append(factItem(
      t('fx.commissionWithRate', { rate: formatRate(totals.rate) }),
      formatMoney(totals.commission, totals.currency)
    ));
    els.fxSummary.append(factItem(t('fx.payable'), formatMoney(totals.payable, totals.currency)));
    els.fxSummary.append(factItem(t('fx.balancePaid'), formatMoney(totals.balancePaid, totals.currency)));
    const overpaid = totals.outstanding !== null && totals.outstanding < 0;
    els.fxSummary.append(factItem(t(overpaid ? 'fx.overpaid' : 'fx.outstanding'), formatMoney(totals.outstanding, totals.currency)));
  }

  function renderFactoryPayments() {
    if (!els.fxPayments) return;
    els.fxPayments.replaceChildren();
    const settlement = currentFactorySettlement();
    const rows = settlement ? factoryPaymentsFor(settlement.id) : [];
    els.fxPayments.hidden = rows.length === 0;
    if (!rows.length) return;
    const currency = settlement.currency || 'CNY';

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['payment.colDate', 'payment.colAmount', 'fx.colMethod', 'payment.colSlip', 'storage.actions']
      .forEach((key) => head.append(makeNode('th', '', t(key))));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    rows.forEach((payment) => {
      const tr = makeNode('tr');
      tr.append(makeNode('td', 'admin-ltr', payment.paid_on || '—'));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(payment.amount, currency)));
      tr.append(makeNode('td', '', payment.method || '—'));

      const slipCell = makeNode('td');
      const slip = state.files.find((file) => file.id === payment.slip_file_id);
      if (slip && slip.storage_path) {
        const link = makeNode('a', 'order-button order-button--secondary order-button--small', t('payment.openSlip'));
        link.href = state.client.storage.from(BUCKET).getPublicUrl(slip.storage_path).data.publicUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        slipCell.append(link);
      } else {
        slipCell.append(makeNode('span', '', '—'));
      }
      tr.append(slipCell);

      const actions = makeNode('td');
      const remove = makeNode('button', 'order-button order-button--danger order-button--small', t('payment.delete'));
      remove.type = 'button';
      remove.dataset.fxPaymentDelete = payment.id;
      actions.append(remove);
      tr.append(actions);
      body.append(tr);
    });
    table.append(body);
    els.fxPayments.append(makeNode('p', 'order-eyebrow', '尾款记录'), table);
  }

  // 当前订单下每个工厂批次一行：工厂、总款、提点、应付、已付、未付。
  function renderFactoryOverview() {
    if (!els.fxOverview) return;
    els.fxOverview.replaceChildren();
    const orderId = els.fxOrder.value;
    const batches = orderId ? state.batches.filter((batch) => batch.order_id === orderId) : [];
    els.fxOverview.hidden = batches.length === 0;
    if (!batches.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['fx.colFactory', 'fx.colContract', 'fx.colDeposit', 'fx.colCommission', 'fx.colPayable', 'fx.colPaid', 'fx.colOutstanding']
      .forEach((key) => head.append(makeNode('th', '', t(key))));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    const sum = { contract: 0, deposit: 0, commission: 0, payable: 0, paid: 0, outstanding: 0 };
    let currency = 'CNY';
    batches.forEach((batch) => {
      const totals = factoryTotals(factorySettlementFor(batch.id));
      if (totals) {
        currency = totals.currency || currency;
        sum.contract += Number(totals.contract) || 0;
        sum.deposit += Number(totals.deposit) || 0;
        sum.commission += Number(totals.commission) || 0;
        sum.payable += Number(totals.payable) || 0;
        sum.paid += Number(totals.paid) || 0;
        sum.outstanding += Number(totals.outstanding) || 0;
      }
      const tr = makeNode('tr');
      tr.append(makeNode('td', 'admin-ltr', batch.factory_code));
      tr.append(makeNode('td', 'admin-ltr', totals ? formatMoney(totals.contract, currency) : '—'));
      tr.append(makeNode('td', 'admin-ltr', totals ? formatMoney(totals.deposit, currency) : '—'));
      tr.append(makeNode('td', 'admin-ltr', totals ? formatMoney(totals.commission, currency) : '—'));
      tr.append(makeNode('td', 'admin-ltr', totals ? formatMoney(totals.payable, currency) : '—'));
      tr.append(makeNode('td', 'admin-ltr', totals ? formatMoney(totals.paid, currency) : '—'));
      tr.append(makeNode('td', 'admin-ltr', totals ? formatMoney(totals.outstanding, currency) : '—'));
      body.append(tr);
    });
    const totalRow = makeNode('tr', 'admin-total-row');
    totalRow.append(makeNode('td', '', '合计'));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.contract, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.deposit, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.commission, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.payable, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.paid, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.outstanding, currency)));
    body.append(totalRow);
    table.append(body);
    els.fxOverview.append(makeNode('p', 'order-eyebrow', '此订单各工厂账目预览'), table);
  }

  function fillFactoryForm() {
    if (!els.fxOrder) return;
    // 每次重填表单都作废上一次尚未完成的 PI 识别结果。
    piAmountSeq += 1;
    const settlement = currentFactorySettlement();
    const hasContract = settlement && settlement.contract_amount !== null && settlement.contract_amount !== undefined;
    const hasCommission = settlement && settlement.commission_amount !== null && settlement.commission_amount !== undefined;
    const hasDeposit = settlement && settlement.deposit_amount !== null && settlement.deposit_amount !== undefined;
    const order = state.orders.find((entry) => String(entry.id) === String(els.fxOrder.value));
    const orderBatches = state.batches.filter((batch) => String(batch.order_id) === String(els.fxOrder.value));
    if (hasContract) {
      els.fxContract.value = String(settlement.contract_amount);
      setContractNote('');
    } else if (order && orderBatches.length === 1 && order.total_amount) {
      els.fxContract.value = String(order.total_amount);
      setContractNote(t('fx.contractFromOrder'));
    } else {
      els.fxContract.value = '';
      const batch = orderBatches.find((entry) => String(entry.id) === String(els.fxBatch.value));
      fillContractFromPi(order, batch, orderBatches);
    }
    els.fxDeposit.value = hasDeposit ? String(settlement.deposit_amount) : '';
    els.fxRate.value = settlement ? String(Number(settlement.commission_rate) || 0) : '0';
    els.fxCommission.value = hasCommission ? String(settlement.commission_amount) : '';
    els.fxAmount.value = '';
    els.fxPaidOn.value = today();
    els.fxMethod.value = '';
    els.fxSlip.value = '';
    els.fxDepositSlip.value = '';
    if (els.fxSlipName) els.fxSlipName.textContent = '未上传水单';
    if (els.fxDepositSlipName) els.fxDepositSlipName.textContent = '未上传水单';
    renderSlipView(els.fxDepositSlipView, settlement ? settlement.deposit_slip_file_id : null);
    hideStatus(els.fxStatus);
    hideStatus(els.fxPayStatus);
    hideStatus(els.fxShareStatus);
    renderFactorySummary();
    renderFactoryPayments();
    renderFactoryOverview();
    renderFactoryShare();
  }

  // 客户账目板块独立选择订单与工厂批次，不与工厂内部账目混在一起。
  function renderCustomerBillChoices() {
    if (!els.cbOrder) return;
    const orderOptions = state.orders.map((order) => ({ value: order.id, label: orderLabel(order) }));
    replaceOptions(els.cbOrder, orderOptions, t('fx.selectOrder'));
    renderCustomerBillBatches();
  }

  function renderCustomerBillBatches(selectedValue) {
    const orderId = els.cbOrder.value;
    const batches = state.batches.filter((batch) => batch.order_id === orderId);
    replaceOptions(els.cbBatch, batches.map((batch) => ({ value: batch.id, label: batch.factory_code })),
      batches.length ? t('fx.selectBatch') : t('fx.noBatch'), selectedValue);
    fillCustomerBillForm();
  }

  function fillCustomerBillForm() {
    if (!els.cbBatch) return;
    const bill = currentFactoryBill();
    els.fxBillAmount.value = bill && bill.amount !== null && bill.amount !== undefined ? String(bill.amount) : '';
    els.fxBillDeposit.value = bill && bill.customer_deposit !== null && bill.customer_deposit !== undefined
      ? String(bill.customer_deposit)
      : '';
    els.fxBillOrderStatus.value = bill && bill.order_status ? bill.order_status : '';
    els.fxBillPayAmount.value = '';
    els.fxBillPaidOn.value = today();
    els.fxBillDepositSlip.value = '';
    els.fxBillSlip.value = '';
    if (els.fxBillDepositSlipName) els.fxBillDepositSlipName.textContent = '未上传水单';
    if (els.fxBillSlipName) els.fxBillSlipName.textContent = '未上传水单';
    renderSlipView(els.fxBillDepositSlipView, bill ? bill.deposit_slip_file_id : null);
    hideStatus(els.fxBillStatus);
    hideStatus(els.fxBillPayStatus);
    hideStatus(els.cbShareStatus);
    renderBillSummary();
    renderBillPayments();
    renderBillOverview();
    renderCustomerAccount();
    renderBillShare();
  }

  // 工厂侧对账页地址：令牌在保存结算时由数据库自动生成。
  function renderFactoryShare() {
    if (!els.fxShareLink) return;
    const settlement = currentFactorySettlement();
    const shareUrl = settlement && settlement.share_token
      ? new URL('factory.html?t=' + encodeURIComponent(settlement.share_token), window.location.href).href
      : '';
    els.fxShareLink.value = shareUrl;
    els.fxCopyShare.disabled = !shareUrl;
    els.fxOpenShare.hidden = !shareUrl;
    els.fxOpenShare.href = shareUrl || '#';
  }

  async function handleFactoryShareCopy() {
    const settlement = currentFactorySettlement();
    if (!settlement || !els.fxShareLink.value) {
      showStatus(els.fxShareStatus, 'error', t('fx.shareMissing'));
      return;
    }
    let copied = false;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(els.fxShareLink.value);
      copied = true;
    } catch (_) {
      els.fxShareLink.focus();
      els.fxShareLink.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    showStatus(els.fxShareStatus, copied ? 'success' : 'error', t(copied ? 'fx.shareCopied' : 'fx.shareCopyFailed'));
  }

  // 客户对账链接：订单级令牌，与工厂对账令牌互不影响。
  function currentBillOrder() {
    return state.orders.find((order) => order.id === els.cbOrder.value) || null;
  }

  function renderBillShare() {
    if (!els.cbShareLink) return;
    const order = currentBillOrder();
    const shareUrl = order && order.bill_token
      ? new URL('bill.html?t=' + encodeURIComponent(order.bill_token), window.location.href).href
      : '';
    els.cbShareLink.value = shareUrl;
    els.cbCopyShare.disabled = !shareUrl;
    els.cbOpenShare.hidden = !shareUrl;
    els.cbOpenShare.href = shareUrl || '#';
  }

  async function handleBillShareCopy() {
    if (!els.cbShareLink.value) {
      showStatus(els.cbShareStatus, 'error', t('bill.shareMissing'));
      return;
    }
    let copied = false;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(els.cbShareLink.value);
      copied = true;
    } catch (_) {
      els.cbShareLink.focus();
      els.cbShareLink.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    showStatus(els.cbShareStatus, copied ? 'success' : 'error', t(copied ? 'bill.shareCopied' : 'bill.shareCopyFailed'));
  }

  function currentBillCustomer() {
    const order = currentBillOrder();
    if (!order) return null;
    return state.customers.find((customer) => customer.id === order.customer_id) || null;
  }

  // 客户总账：该客户名下全部订单的对客金额、定金与尾款汇总。
  function customerAccountTotals(customerId) {
    const rows = state.orders
      .filter((order) => order.customer_id === customerId)
      .map((order) => {
        const bills = state.factoryBills.filter((bill) => bill.order_id === order.id);
        const amount = bills.reduce((sum, bill) => sum + (Number(bill.amount) || 0), 0);
        const deposit = bills.reduce((sum, bill) => sum + (Number(bill.customer_deposit) || 0), 0);
        const balancePaid = bills.reduce((sum, bill) => sum + billPaymentsFor(bill.id)
          .reduce((inner, payment) => inner + (Number(payment.amount) || 0), 0), 0);
        return {
          order: order,
          amount: amount,
          deposit: deposit,
          balancePaid: balancePaid,
          outstanding: amount - deposit - balancePaid
        };
      });
    const totals = rows.reduce((sum, row) => ({
      amount: sum.amount + row.amount,
      deposit: sum.deposit + row.deposit,
      balancePaid: sum.balancePaid + row.balancePaid,
      outstanding: sum.outstanding + row.outstanding
    }), { amount: 0, deposit: 0, balancePaid: 0, outstanding: 0 });
    return { rows: rows, totals: totals };
  }

  function renderCustomerAccount() {
    if (!els.cbAccountSummary) return;
    const customer = currentBillCustomer();
    const shareUrl = customer && customer.bill_token
      ? new URL('account.html?t=' + encodeURIComponent(customer.bill_token), window.location.href).href
      : '';
    els.cbAccountLink.value = shareUrl;
    els.cbCopyAccount.disabled = !shareUrl;
    els.cbOpenAccount.hidden = !shareUrl;
    els.cbOpenAccount.href = shareUrl || '#';
    els.cbAccountSummary.replaceChildren();
    els.cbAccountTable.replaceChildren();
    els.cbAccountTable.hidden = true;
    hideStatus(els.cbAccountStatus);
    if (!customer) return;

    const data = customerAccountTotals(customer.id);
    const currentBill = currentFactoryBill();
    const currency = (currentBill && currentBill.currency) || 'CNY';
    els.cbAccountSummary.append(factItem(t('account.orders'), String(data.rows.length)));
    els.cbAccountSummary.append(factItem(t('account.total'), formatMoney(data.totals.amount, currency)));
    els.cbAccountSummary.append(factItem(t('account.deposit'), formatMoney(data.totals.deposit, currency)));
    els.cbAccountSummary.append(factItem(t('account.balancePaid'), formatMoney(data.totals.balancePaid, currency)));
    els.cbAccountSummary.append(factItem(t('account.outstanding'), formatMoney(data.totals.outstanding, currency)));

    if (!data.rows.length) return;
    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['account.colOrder', 'account.colTotal', 'account.colDeposit', 'account.colBalance', 'account.colOutstanding', 'account.colStatus']
      .forEach((key) => head.append(makeNode('th', '', t(key))));
    thead.append(head);
    table.append(thead);
    const body = makeNode('tbody');
    data.rows.forEach((row) => {
      const tr = makeNode('tr');
      tr.append(makeNode('td', 'admin-ltr', row.order.order_number));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.amount, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.deposit, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.balancePaid, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.outstanding, currency)));
      tr.append(makeNode('td', '', row.outstanding <= 0 ? t('bill.settled') : t('bill.open')));
      body.append(tr);
    });
    table.append(body);
    els.cbAccountTable.append(makeNode('p', 'order-eyebrow', t('account.title')), table);
    els.cbAccountTable.hidden = false;
  }

  async function handleAccountShareCopy() {
    if (!els.cbAccountLink.value) {
      showStatus(els.cbAccountStatus, 'error', t('account.shareMissing'));
      return;
    }
    let copied = false;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(els.cbAccountLink.value);
      copied = true;
    } catch (_) {
      els.cbAccountLink.focus();
      els.cbAccountLink.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    showStatus(els.cbAccountStatus, copied ? 'success' : 'error', t(copied ? 'account.shareCopied' : 'account.shareCopyFailed'));
  }

  function currentFactoryBill() {
    const batchId = els.cbBatch ? els.cbBatch.value : '';
    if (!batchId) return null;
    return state.factoryBills.find((bill) => String(bill.factory_batch_id) === String(batchId)) || null;
  }

  function billPaymentsFor(billId) {
    if (!billId) return [];
    return state.factoryBillPayments
      .filter((payment) => String(payment.bill_id) === String(billId))
      .sort((a, b) => String(a.paid_on || '').localeCompare(String(b.paid_on || '')));
  }

  function billStatusLabel(status) {
    if (!status) return '—';
    const key = 'bill.status_' + status;
    const text = t(key);
    return text === key ? status : text;
  }

  function billTotals(bill) {
    if (!bill) return null;
    const amount = bill.amount === null || bill.amount === undefined ? null : Number(bill.amount);
    const deposit = Number(bill.customer_deposit) || 0;
    const balancePaid = billPaymentsFor(bill.id).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    const paid = deposit + balancePaid;
    return {
      currency: (bill.currency || 'CNY').toUpperCase(),
      amount: amount,
      deposit: deposit,
      balancePaid: balancePaid,
      paid: paid,
      outstanding: amount === null ? null : amount - paid
    };
  }

  // 客户账单汇总按表单当前值预览，已付 = 定金 + 客户尾款记录。
  function renderBillSummary() {
    if (!els.fxBillSummary) return;
    els.fxBillSummary.replaceChildren();
    if (!els.cbBatch.value) {
      els.fxBillSummary.append(factItem(t('fx.hint'), '—'));
      return;
    }
    const bill = currentFactoryBill();
    const currency = (bill && bill.currency) || 'CNY';
    const amount = numberOrNull(els.fxBillAmount.value);
    const deposit = numberOrNull(els.fxBillDeposit.value) || 0;
    const balancePaid = bill
      ? billPaymentsFor(bill.id).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0)
      : 0;
    const paid = deposit + balancePaid;
    const outstanding = amount === null ? null : amount - paid;
    els.fxBillSummary.append(factItem(t('bill.customerAmount'), formatMoney(amount, currency)));
    els.fxBillSummary.append(factItem(t('bill.deposit'), formatMoney(deposit, currency)));
    els.fxBillSummary.append(factItem(t('fx.balancePaid'), formatMoney(balancePaid, currency)));
    els.fxBillSummary.append(factItem(
      outstanding !== null && outstanding < 0 ? t('fx.overpaid') : t('bill.outstanding'),
      formatMoney(outstanding, currency)
    ));
  }

  function renderBillPayments() {
    if (!els.fxBillList) return;
    els.fxBillList.replaceChildren();
    const bill = currentFactoryBill();
    const rows = bill ? billPaymentsFor(bill.id) : [];
    els.fxBillList.hidden = rows.length === 0;
    if (!rows.length) return;
    const currency = (bill.currency || 'CNY').toUpperCase();

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    [t('payment.colDate'), t('payment.colAmount'), t('payment.colSlip'), t('storage.actions')]
      .forEach((label) => head.append(makeNode('th', '', label)));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    rows.forEach((payment) => {
      const tr = makeNode('tr');
      tr.append(makeNode('td', 'admin-ltr', payment.paid_on || '—'));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(payment.amount, currency)));
      const slipCell = makeNode('td');
      const slip = state.files.find((file) => file.id === payment.slip_file_id);
      if (slip && slip.storage_path) {
        const link = makeNode('a', 'order-button order-button--secondary order-button--small', t('payment.openSlip'));
        link.href = state.client.storage.from(BUCKET).getPublicUrl(slip.storage_path).data.publicUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        slipCell.append(link);
      } else {
        slipCell.append(makeNode('span', '', '—'));
      }
      tr.append(slipCell);
      const actions = makeNode('td');
      const remove = makeNode('button', 'order-button order-button--danger order-button--small', t('payment.delete'));
      remove.type = 'button';
      remove.dataset.billPaymentDelete = payment.id;
      actions.append(remove);
      tr.append(actions);
      body.append(tr);
    });
    table.append(body);
    els.fxBillList.append(makeNode('p', 'order-eyebrow', t('bill.payTitle')), table);
  }

  // 当前订单下所有已建客户账单的工厂汇总，方便与客户对账。
  function renderBillOverview() {
    if (!els.fxBillOverview) return;
    els.fxBillOverview.replaceChildren();
    const orderId = els.cbOrder.value;
    const batches = orderId ? state.batches.filter((batch) => batch.order_id === orderId) : [];
    const rows = batches
      .map((batch) => ({ batch, bill: state.factoryBills.find((bill) => String(bill.factory_batch_id) === String(batch.id)) }))
      .filter((entry) => entry.bill);
    els.fxBillOverview.hidden = rows.length === 0;
    if (!rows.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['fx.colFactory', 'bill.customerAmount', 'bill.deposit', 'fx.balancePaid', 'bill.outstanding', 'bill.orderStatus', 'bill.paymentStatus']
      .forEach((key) => head.append(makeNode('th', '', t(key))));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    const sum = { amount: 0, deposit: 0, balancePaid: 0, outstanding: 0 };
    let currency = 'CNY';
    rows.forEach(({ batch, bill }) => {
      const totals = billTotals(bill);
      currency = totals.currency || currency;
      sum.amount += Number(totals.amount) || 0;
      sum.deposit += Number(totals.deposit) || 0;
      sum.balancePaid += Number(totals.balancePaid) || 0;
      sum.outstanding += Number(totals.outstanding) || 0;
      const tr = makeNode('tr');
      tr.append(makeNode('td', 'admin-ltr', batch.factory_code));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(totals.amount, totals.currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(totals.deposit, totals.currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(totals.balancePaid, totals.currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(totals.outstanding, totals.currency)));
      tr.append(makeNode('td', '', billStatusLabel(bill.order_status)));
      tr.append(makeNode('td', '', totals.outstanding !== null && totals.outstanding <= 0 ? t('bill.settled') : t('bill.open')));
      body.append(tr);
    });
    const totalRow = makeNode('tr', 'admin-total-row');
    totalRow.append(makeNode('td', '', '合计'));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.amount, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.deposit, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.balancePaid, currency)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(sum.outstanding, currency)));
    totalRow.append(makeNode('td', '', ''));
    totalRow.append(makeNode('td', '', sum.outstanding <= 0 ? t('bill.settled') : t('bill.open')));
    body.append(totalRow);
    table.append(body);
    els.fxBillOverview.append(makeNode('p', 'order-eyebrow', t('bill.overviewTitle')), table);
  }

  async function handleBillSave() {
    if (!requireAdmin()) return;
    const orderId = els.cbOrder.value;
    const batchId = els.cbBatch.value;
    if (!orderId || !batchId) {
      showStatus(els.fxBillStatus, 'error', t('fx.needSelection'));
      return;
    }
    const amount = numberOrNull(els.fxBillAmount.value);
    if (amount !== null && amount < 0) {
      showStatus(els.fxBillStatus, 'error', t('bill.invalidAmount'));
      els.fxBillAmount.focus();
      return;
    }
    const deposit = numberOrNull(els.fxBillDeposit.value);
    if (deposit !== null && deposit < 0) {
      showStatus(els.fxBillStatus, 'error', t('bill.invalidAmount'));
      els.fxBillDeposit.focus();
      return;
    }
    const payload = {
      order_id: orderId,
      factory_batch_id: batchId,
      amount,
      customer_deposit: deposit,
      order_status: els.fxBillOrderStatus.value || null,
      currency: (currentFactoryBill() && currentFactoryBill().currency) || 'CNY'
    };
    const depositSlip = els.fxBillDepositSlip.files[0];
    if (depositSlip && !isPdf(depositSlip) && !isImage(depositSlip)) {
      showStatus(els.fxBillStatus, 'error', t('fx.slipInvalid'));
      return;
    }

    els.fxBillSave.disabled = true;
    showStatus(els.fxBillStatus, 'loading', t('bill.saving'));
    try {
      const bill = currentFactoryBill();
      payload.deposit_slip_file_id = depositSlip
        ? await uploadInternalFile(orderId, depositSlip)
        : (bill ? bill.deposit_slip_file_id : null);
      const saved = await state.client.from('factory_bills')
        .upsert(payload, { onConflict: 'factory_batch_id' });
      if (saved.error) throw saved.error;
      await loadDashboard();
      els.cbOrder.value = orderId;
      renderCustomerBillBatches(batchId);
      showStatus(els.fxBillStatus, 'success', t('bill.saved'));
    } catch (error) {
      showStatus(els.fxBillStatus, 'error', errorWith(t('bill.saveFailed'), error));
    } finally {
      els.fxBillSave.disabled = false;
    }
  }

  async function handleBillPayment() {
    if (!requireAdmin()) return;
    const orderId = els.cbOrder.value;
    const bill = currentFactoryBill();
    if (!orderId || !els.cbBatch.value || !bill) {
      showStatus(els.fxBillPayStatus, 'error', t('bill.needBill'));
      return;
    }
    const amount = numberOrNull(els.fxBillPayAmount.value);
    if (amount === null || amount <= 0) {
      showStatus(els.fxBillPayStatus, 'error', t('bill.paymentInvalid'));
      els.fxBillPayAmount.focus();
      return;
    }

    const slipFile = els.fxBillSlip.files[0];
    if (slipFile && !isPdf(slipFile) && !isImage(slipFile)) {
      showStatus(els.fxBillPayStatus, 'error', t('fx.slipInvalid'));
      return;
    }

    els.fxBillAddPayment.disabled = true;
    showStatus(els.fxBillPayStatus, 'loading', t('bill.paymentSaving'));
    try {
      const slipFileId = slipFile ? await uploadInternalFile(orderId, slipFile) : null;
      const inserted = await state.client.from('factory_bill_payments').insert({
        bill_id: bill.id,
        order_id: orderId,
        amount,
        paid_on: els.fxBillPaidOn.value || null,
        kind: 'balance',
        slip_file_id: slipFileId
      });
      if (inserted.error) throw inserted.error;

      const batchId = els.cbBatch.value;
      await loadDashboard();
      els.cbOrder.value = orderId;
      renderCustomerBillBatches(batchId);
      showStatus(els.fxBillPayStatus, 'success', t('bill.paymentSaved'));
    } catch (error) {
      showStatus(els.fxBillPayStatus, 'error', errorWith(t('bill.paymentFailed'), error));
    } finally {
      els.fxBillAddPayment.disabled = false;
    }
  }

  async function handleBillPaymentAction(event) {
    const button = event.target.closest('button[data-bill-payment-delete]');
    if (!button || !requireAdmin()) return;
    if (!window.confirm(t('bill.paymentConfirmDelete'))) return;
    button.disabled = true;
    const result = await state.client.from('factory_bill_payments').delete().eq('id', button.dataset.billPaymentDelete);
    if (result.error) {
      showStatus(els.fxBillPayStatus, 'error', errorWith(t('bill.paymentDeleteFailed'), result.error));
      button.disabled = false;
      return;
    }
    const orderId = els.cbOrder.value;
    const batchId = els.cbBatch.value;
    await loadDashboard();
    els.cbOrder.value = orderId;
    renderCustomerBillBatches(batchId);
    showStatus(els.fxBillPayStatus, 'success', t('bill.paymentDeleted'));
  }

  function renderFactoryBatches(selectedValue) {
    const orderId = els.fxOrder.value;
    const batches = state.batches.filter((batch) => batch.order_id === orderId);
    replaceOptions(els.fxBatch, batches.map((batch) => ({ value: batch.id, label: batch.factory_code })),
      batches.length ? t('fx.selectBatch') : t('fx.noBatch'), selectedValue);
    fillFactoryForm();
  }

  function renderFactoryChoices() {
    if (!els.fxOrder) return;
    const orderOptions = state.orders.map((order) => ({ value: order.id, label: orderLabel(order) }));
    replaceOptions(els.fxOrder, orderOptions, t('fx.selectOrder'));
    renderFactoryBatches();
  }

  // 客户访问记录：最近 60 条，最新的在最上面。
  function renderActivity() {
    if (!els.activityTableWrap) return;
    const rows = state.activity || [];
    els.activityTableWrap.replaceChildren();
    els.activityEmpty.hidden = rows.length !== 0;
    els.activityTableWrap.hidden = rows.length === 0;
    if (!rows.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['activity.when', 'activity.who', 'activity.action', 'activity.detail'].forEach((key) => {
      head.append(makeNode('th', '', t(key)));
    });
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    rows.forEach((row) => {
      const tr = makeNode('tr');
      const when = row.created_at ? new Date(row.created_at) : null;
      tr.append(makeNode('td', 'admin-ltr', when ? when.toLocaleString() : '—'));
      const company = row.customers && row.customers.company_name ? row.customers.company_name : '—';
      const order = row.orders && row.orders.order_number ? row.orders.order_number : '';
      tr.append(makeNode('td', '', order ? company + ' · ' + order : company));
      const actionKey = 'activity.' + row.action;
      const actionText = t(actionKey);
      tr.append(makeNode('td', '', actionText === actionKey ? row.action : actionText));
      tr.append(makeNode('td', '', row.detail || '—'));
      body.append(tr);
    });
    table.append(body);
    els.activityTableWrap.append(table);
  }

  function formatBytes(bytes) {
    const value = Number(bytes) || 0;
    if (value < 1024) return value + ' B';
    if (value < 1024 * 1024) return (value / 1024).toFixed(0) + ' KB';
    if (value < 1024 * 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + ' MB';
    return (value / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }

  function renderStorage() {
    const usage = state.storageUsage || [];
    const totalBytes = usage.reduce((sum, row) => sum + Number(row.total_bytes || 0), 0);
    const totalFiles = usage.reduce((sum, row) => sum + Number(row.file_count || 0), 0);
    els.storageTotal.textContent = formatBytes(totalBytes) + ' · ' + totalFiles + ' ' + t('storage.files');

    els.storageTableWrap.replaceChildren();
    els.storageEmpty.hidden = usage.length !== 0;
    els.storageTableWrap.hidden = usage.length === 0;
    if (!usage.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['storage.order', 'storage.status', 'storage.completed', 'storage.files', 'storage.size', 'storage.actions'].forEach((key) => {
      head.append(makeNode('th', '', t(key)));
    });
    thead.append(head);
    table.append(thead);

    const days = Number(els.retentionDays.value);
    const threshold = Number.isFinite(days) && days >= 0 ? days : 90;
    const today = new Date();
    const body = makeNode('tbody');
    usage.forEach((row) => {
      const hasFiles = Number(row.file_count || 0) > 0;
      const completed = row.completed_on ? new Date(row.completed_on + 'T00:00:00') : null;
      const ageDays = completed ? Math.floor((today - completed) / 86400000) : null;
      const due = completed && ageDays >= threshold;

      const tr = makeNode('tr');
      const orderCell = makeNode('td', '', row.order_number || '—');
      if (due) orderCell.append(makeNode('span', 'order-badge order-badge--gold', t('storage.due')));
      tr.append(orderCell);

      const statusKey = 'status_' + row.status;
      const statusText = t(statusKey);
      tr.append(makeNode('td', '', statusText === statusKey ? (row.status || '—') : statusText));
      tr.append(makeNode('td', '', completed ? row.completed_on + ' · ' + ageDays + t('storage.days') : '—'));
      tr.append(makeNode('td', '', String(Number(row.file_count || 0))));
      tr.append(makeNode('td', '', formatBytes(row.total_bytes)));

      const actions = makeNode('td');
      const wrap = makeNode('div', 'order-actions');
      if (hasFiles) {
        const clear = makeNode('button', 'order-button order-button--secondary order-button--small', t('storage.clear'));
        clear.type = 'button';
        clear.dataset.storageAction = 'purge';
        clear.dataset.orderId = row.order_id;
        wrap.append(clear);
      }
      const remove = makeNode('button', 'order-button order-button--danger order-button--small', t('storage.delete'));
      remove.type = 'button';
      remove.dataset.storageAction = 'delete';
      remove.dataset.orderId = row.order_id;
      wrap.append(remove);
      actions.append(wrap);
      tr.append(actions);
      body.append(tr);
    });
    table.append(body);
    els.storageTableWrap.append(table);
  }

  async function handleStorageAction(event) {
    const button = event.target.closest('button[data-storage-action]');
    if (!button || !requireAdmin()) return;
    const orderId = button.dataset.orderId;
    const action = button.dataset.storageAction;
    if (!orderId) return;

    button.disabled = true;
    try {
      const files = await state.client
        .from('order_files')
        .select('storage_path')
        .eq('order_id', orderId);
      if (files.error) throw files.error;
      const paths = (files.data || []).map((file) => file.storage_path).filter(Boolean);

      if (action === 'delete') {
        if (!window.confirm(t('storage.confirmDelete'))) return;
        if (paths.length) {
          const removed = await state.client.storage.from(BUCKET).remove(paths);
          if (removed.error) throw removed.error;
        }
        const deleted = await state.client.from('orders').delete().eq('id', orderId);
        if (deleted.error) throw deleted.error;
        if (state.selectedOrderId === orderId) state.selectedOrderId = null;
        await loadDashboard();
        showStatus(els.storageMessage, 'success', t('storage.deleteDone'));
        return;
      }

      if (!window.confirm(t('storage.confirmClear'))) return;
      if (paths.length) {
        const removed = await state.client.storage.from(BUCKET).remove(paths);
        if (removed.error) throw removed.error;
      }
      const cleared = await state.client.from('order_files').delete().eq('order_id', orderId);
      if (cleared.error) throw cleared.error;
      const stamped = await state.client.from('orders')
        .update({ files_purged_at: new Date().toISOString() })
        .eq('id', orderId);
      if (stamped.error) throw stamped.error;
      await loadDashboard();
      showStatus(els.storageMessage, 'success', t('storage.clearDone'));
    } catch (error) {
      showStatus(els.storageMessage, 'error', errorWith(t('storage.failed'), error));
    } finally {
      button.disabled = false;
    }
  }

  function resetShipmentFields(orderId) {
    const selectedOrder = orderId !== undefined ? orderId : els.shipmentOrder.value;
    els.shipmentForm.reset();
    els.shipmentId.value = '';
    els.shipmentOrder.disabled = false;
    els.shipmentOrder.value = selectedOrder || '';
    els.shipmentRecord.value = '';
    els.shipmentForm.elements.namedItem('status').value = 'booked';
  }

  function fillShipmentForm(shipmentId) {
    if (!shipmentId) {
      resetShipmentFields();
      return;
    }
    const shipment = state.shipments.find((entry) => entry.id === shipmentId);
    if (!shipment) {
      resetShipmentFields();
      return;
    }
    resetShipmentFields(shipment.order_id);
    els.shipmentId.value = shipment.id;
    els.shipmentRecord.value = shipment.id;
    ['vessel_name', 'voyage', 'container_no', 'bl_no', 'etd', 'eta', 'current_location', 'carrier_tracking_url', 'status'].forEach((name) => {
      const field = els.shipmentForm.elements.namedItem(name);
      if (field) field.value = shipment[name] == null ? '' : String(shipment[name]);
    });
    els.shipmentOrder.disabled = true;
  }

  async function handleLogin(event) {
    event.preventDefault();
    if (!state.client) return;
    hideStatus(els.accessAlert);
    const email = trimmed(els.authForm, 'email').toLowerCase();
    const password = trimmed(els.authForm, 'password');
    if (!email || !password) {
      showStatus(els.authStatus, 'error', t('auth.badCredentials'));
      return;
    }
    setBusy(els.authForm, true);
    showStatus(els.authStatus, 'loading', t('auth.signingIn'));
    const result = await state.client.auth.signInWithPassword({ email, password });
    setBusy(els.authForm, false);
    if (result.error) {
      showStatus(els.authStatus, 'error', t('auth.badCredentials'));
      return;
    }
    // 本机记住登录：手机被系统回收后自动重新登录，不用再输邮箱密码。
    saveLoginCredential(email, password);
    showStatus(els.authStatus, 'success', t('auth.signedIn'));
  }

  async function handleCustomer(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const logoFile = els.customerLogo && els.customerLogo.files[0];
    if (logoFile && !isImage(logoFile)) {
      showStatus(els.customerStatus, 'error', t('customer.logoInvalid'));
      return;
    }
    const payload = {
      company_name: trimmed(els.customerForm, 'company_name'),
      code: trimmed(els.customerForm, 'code'),
      contact_email: trimmed(els.customerForm, 'contact_email').toLowerCase(),
      country: trimmed(els.customerForm, 'country'),
      active: true
    };
    setBusy(els.customerForm, true);
    showStatus(els.customerStatus, 'loading', t('customer.saving'));
    try {
      if (logoFile) payload.logo_url = await fileToLogoDataUrl(logoFile);
    } catch (error) {
      showStatus(els.customerStatus, 'error', errorWith(t('customer.logoFailed'), error));
      setBusy(els.customerForm, false);
      return;
    }
    const result = await state.client.from('customers').insert(payload);
    if (result.error) {
      showStatus(els.customerStatus, 'error', errorWith(t('customer.failed'), result.error));
      setBusy(els.customerForm, false);
      return;
    }
    els.customerForm.reset();
    await loadDashboard();
    showStatus(els.customerStatus, 'success', t('customer.success'));
    setBusy(els.customerForm, false);
  }

  // 为已有客户替换 logo：客户记录建好之后仍需要补图。
  async function handleLogo(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const file = els.logoFile && els.logoFile.files[0];
    if (!file || !isImage(file)) {
      showStatus(els.logoStatus, 'error', t('customer.logoInvalid'));
      return;
    }
    const customerId = trimmed(els.logoForm, 'customer_id');
    if (!customerId) return;
    setBusy(els.logoForm, true);
    showStatus(els.logoStatus, 'loading', t('customer.logoSaving'));
    let logoUrl;
    try {
      logoUrl = await fileToLogoDataUrl(file);
    } catch (error) {
      showStatus(els.logoStatus, 'error', errorWith(t('customer.logoFailed'), error));
      setBusy(els.logoForm, false);
      return;
    }
    const result = await state.client.from('customers').update({ logo_url: logoUrl }).eq('id', customerId);
    if (result.error) {
      showStatus(els.logoStatus, 'error', errorWith(t('customer.logoFailed'), result.error));
      setBusy(els.logoForm, false);
      return;
    }
    els.logoForm.reset();
    await loadDashboard();
    showStatus(els.logoStatus, 'success', t('customer.logoSaved'));
    setBusy(els.logoForm, false);
  }

  // ============================================================
  // 订单编号规则（19 位）：
  //   1–6   客户代码，例如 AFZA04
  //   7–11  工厂编号，例如 SZ006
  //   12–13 批次号，例如 01（该工厂的第 1 批）
  //   14–19 下单日期，YYMMDD，例如 261231 = 2026/12/31
  // 例：AFZA04SZ00601261231
  // ============================================================
  const ORDER_CODE_LENGTH = 19;

  function parseOrderCode(raw) {
    const code = String(raw || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (code.length !== ORDER_CODE_LENGTH) return null;
    const batchNo = code.slice(11, 13);
    const stamp = code.slice(13, 19);
    if (!/^[0-9]{8}$/.test(batchNo + stamp)) return null;
    const month = Number(stamp.slice(2, 4));
    const day = Number(stamp.slice(4, 6));
    const year = 2000 + Number(stamp.slice(0, 2));
    const check = new Date(Date.UTC(year, month - 1, day));
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
    return {
      code: code,
      customerCode: code.slice(0, 6),
      factoryCode: code.slice(6, 11),
      batchNo: batchNo,
      date: year + '-' + stamp.slice(2, 4) + '-' + stamp.slice(4, 6)
    };
  }

  // 金额只认带小数的数字（PI 里的金额都带小数），避免把数量当成金额。
  function moneyValues(line) {
    const matches = String(line).match(/[0-9][0-9,]*(?:\.[0-9]{1,2})?/g) || [];
    return matches
      .map((raw) => raw.replace(/,/g, ''))
      .filter((raw) => raw.indexOf('.') !== -1)
      .map((raw) => Number(raw))
      .filter((value) => Number.isFinite(value) && value > 0);
  }

  function piLineAmount(line) {
    const money = moneyValues(line);
    return money.length ? Math.max.apply(null, money) : null;
  }

  // PI 的总金额写在表格最后一行的 TOTAL 里：按 TOTAL 行取金额（排除 SUBTOTAL）。
  function piTotalAmounts(lines) {
    const totals = [];
    (lines || []).forEach((line) => {
      const text = String(line);
      if (!/total/i.test(text) || /sub\s*-?\s*total/i.test(text)) return;
      const money = moneyValues(text);
      if (money.length) totals.push(money[money.length - 1]);
    });
    return totals;
  }

  // 从 PI 每一行里找 19 位编号；编号被空格拆开时把相邻片段拼回来。
  function parsePiOrderRows(lines) {
    const rows = [];
    const seen = new Set();
    (lines || []).forEach((line) => {
      const tokens = String(line).toUpperCase().replace(/[-_/.#]/g, '').split(/\s+/).filter(Boolean);
      for (let index = 0; index < tokens.length; index += 1) {
        let buffer = '';
        for (let cursor = index; cursor < tokens.length && buffer.length < ORDER_CODE_LENGTH; cursor += 1) {
          buffer += tokens[cursor].replace(/[^0-9A-Z]/g, '');
          if (buffer.length < ORDER_CODE_LENGTH) continue;
          // 片段里可能粘着前后文字，按 19 位窗口逐个校验。
          for (let offset = 0; offset + ORDER_CODE_LENGTH <= buffer.length; offset += 1) {
            const parsed = parseOrderCode(buffer.slice(offset, offset + ORDER_CODE_LENGTH));
            if (!parsed || seen.has(parsed.code)) continue;
            seen.add(parsed.code);
            parsed.amount = piLineAmount(line);
            rows.push(parsed);
          }
          break;
        }
      }
    });
    return rows;
  }

  async function localPdfLines(file) {
    const lib = await ensurePdfLib();
    if (!lib) return [];
    lib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdf.worker.min.js';
    const data = await file.arrayBuffer();
    const doc = await lib.getDocument({ data: data, isEvalSupported: false }).promise;
    const lines = [];
    const pageCount = Math.min(doc.numPages, 20);
    for (let index = 1; index <= pageCount; index += 1) {
      const page = await doc.getPage(index);
      const content = await page.getTextContent();
      const rows = new Map();
      (content.items || []).forEach((item) => {
        if (!item.str || !item.str.trim()) return;
        const y = Math.round(item.transform[5] / 3) * 3;
        if (!rows.has(y)) rows.set(y, []);
        rows.get(y).push({ x: item.transform[4], str: item.str });
      });
      Array.from(rows.keys()).sort((a, b) => b - a).forEach((key) => {
        const cells = rows.get(key).sort((a, b) => a.x - b.x);
        lines.push(cells.map((cell) => cell.str).join(' '));
      });
    }
    return lines;
  }

  function piRowNode(row, index) {
    const tr = makeNode('tr');
    tr.dataset.piIndex = String(index);

    const codeCell = document.createElement('td');
    const codeInput = document.createElement('input');
    codeInput.className = 'order-input admin-ltr admin-pi-code';
    codeInput.type = 'text';
    codeInput.maxLength = ORDER_CODE_LENGTH;
    codeInput.placeholder = 'AFZA04SZ00601261231';
    codeInput.value = row.code || '';
    codeCell.append(codeInput);
    tr.append(codeCell);

    const factoryCell = document.createElement('td');
    const factoryInput = document.createElement('input');
    factoryInput.className = 'order-input admin-ltr admin-pi-factory';
    factoryInput.type = 'text';
    factoryInput.maxLength = 20;
    factoryInput.value = row.factoryCode || '';
    factoryCell.append(factoryInput);
    tr.append(factoryCell);

    tr.append(makeNode('td', 'admin-ltr admin-pi-batch', row.batchNo || ''));

    const dateCell = document.createElement('td');
    const dateInput = document.createElement('input');
    dateInput.className = 'order-input admin-pi-date';
    dateInput.type = 'date';
    dateInput.value = row.date || '';
    dateCell.append(dateInput);
    tr.append(dateCell);

    const amountCell = document.createElement('td');
    const amountInput = document.createElement('input');
    amountInput.className = 'order-input admin-ltr admin-pi-amount';
    amountInput.type = 'number';
    amountInput.min = '0';
    amountInput.step = '0.01';
    amountInput.placeholder = '0.00';
    amountInput.value = row.amount === null || row.amount === undefined ? '' : String(row.amount);
    amountCell.append(amountInput);
    tr.append(amountCell);

    const actionCell = makeNode('td');
    const remove = makeNode('button', 'order-button order-button--secondary order-button--small', '删除');
    remove.type = 'button';
    remove.dataset.piRemove = String(index);
    actionCell.append(remove);
    tr.append(actionCell);
    return tr;
  }

  function renderPiOrderTable(rows) {
    const wrap = els.piOrderTable;
    if (!wrap) return;
    wrap.replaceChildren();
    wrap.hidden = !rows.length;
    if (!rows.length) return;
    const table = makeNode('table', 'order-table admin-model-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['订单编号', '工厂编号', '批次', '下单日期', '总金额', '操作'].forEach((label) => head.append(makeNode('th', '', label)));
    thead.append(head);
    table.append(thead);
    const body = makeNode('tbody');
    rows.forEach((row, index) => body.append(piRowNode(row, index)));
    table.append(body);
    wrap.append(table);
  }

  // 改编号后立即把工厂编号、批次、下单日期跟着改过来。
  function handlePiRowEdit(event) {
    const input = event.target.closest('.admin-pi-code');
    if (!input) return;
    const tr = input.closest('tr');
    if (!tr) return;
    const parsed = parseOrderCode(input.value);
    if (!parsed) return;
    const factory = tr.querySelector('.admin-pi-factory');
    const batch = tr.querySelector('.admin-pi-batch');
    const date = tr.querySelector('.admin-pi-date');
    if (factory) factory.value = parsed.factoryCode;
    if (batch) batch.textContent = parsed.batchNo;
    if (date) date.value = parsed.date;
  }

  function handlePiRowAction(event) {
    const button = event.target.closest('button[data-pi-remove]');
    if (!button) return;
    const row = button.closest('tr');
    if (row) row.remove();
    if (els.piOrderTable && !els.piOrderTable.querySelector('tbody tr')) els.piOrderTable.hidden = true;
  }

  function handlePiAddRow() {
    if (!els.piOrderTable) return;
    let body = els.piOrderTable.querySelector('tbody');
    if (!body) {
      renderPiOrderTable([{ code: '', factoryCode: '', batchNo: '', date: '', amount: null }]);
      return;
    }
    els.piOrderTable.hidden = false;
    body.append(piRowNode({ code: '', factoryCode: '', batchNo: '', date: '', amount: null }, body.children.length));
  }

  // 编号前 6 位就是客户代码，能对上客户档案时自动选中，省一次手选。
  function applyCustomerFromCode(customerCode) {
    if (!customerCode || !els.orderCustomer) return;
    const target = (state.customers || []).find((customer) =>
      String(customer.code || '').trim().toUpperCase() === customerCode);
    if (target) els.orderCustomer.value = target.id;
  }

  // 把 PI 的 TOTAL 金额回填到确认表：单张订单直接取总额；
  // 多张订单且每张都有 TOTAL 时按顺序对应；否则只提示人工核对。
  function applyPiTotals(rows, totals) {
    if (!rows.length) return { message: '', warning: false };
    if (!totals.length) {
      return { message: '已识别 ' + rows.length + ' 个订单编号，但没找到 TOTAL 行，金额请手工填写或核对。', warning: true };
    }
    const grand = totals[totals.length - 1];
    if (rows.length === 1) {
      rows[0].amount = grand;
      return { message: '已识别订单编号，总金额取自 PI 的 TOTAL：' + grand.toFixed(2), warning: false };
    }
    if (totals.length === rows.length) {
      rows.forEach((row, index) => { row.amount = totals[index]; });
      return { message: '已识别 ' + rows.length + ' 个订单编号，金额按各段 TOTAL 行依次填入，请核对。', warning: false };
    }
    const sum = rows.reduce((total, row) => total + (Number(row.amount) || 0), 0);
    const mismatch = Math.abs(sum - grand) > MONEY_EPSILON;
    return {
      message: '已识别 ' + rows.length + ' 个订单编号；PI 只有一个合计 TOTAL ' + grand.toFixed(2)
        + (mismatch ? '，与各行金额合计 ' + sum.toFixed(2) + ' 不一致' : '') + '，请逐批核对金额。',
      warning: true
    };
  }

  async function handlePiParse() {
    const file = els.piFile && els.piFile.files ? els.piFile.files[0] : null;
    if (!isPdf(file)) {
      showStatus(els.piParseStatus, 'error', '请先选择 PDF 格式的总 PI，再识别订单编号。');
      revealStatus(els.piParseStatus);
      return;
    }
    els.piParse.disabled = true;
    showStatus(els.piParseStatus, 'loading', '正在读取 PI 里的订单编号…');
    revealStatus(els.piParseStatus);
    try {
      const lines = await localPdfLines(file);
      const rows = parsePiOrderRows(lines);
      const totals = piTotalAmounts(lines);
      if (!rows.length) {
        showStatus(els.piParseStatus, 'error', '没识别到 19 位订单编号。请点「手动添加一行」，照 PI 里的编号填写。');
      } else {
        const applied = applyPiTotals(rows, totals);
        showStatus(els.piParseStatus, applied.warning ? 'neutral' : 'success', applied.message);
        applyCustomerFromCode(rows[0].customerCode);
        renderPiOrderTable(rows);
      }
      revealStatus(els.piParseStatus);
    } catch (error) {
      showStatus(els.piParseStatus, 'error', errorWith('PI 解析失败，请手动添加订单编号。', error));
      revealStatus(els.piParseStatus);
    } finally {
      els.piParse.disabled = false;
    }
  }

  function readPiOrderRows() {
    const wrap = els.piOrderTable;
    if (!wrap) return [];
    return Array.from(wrap.querySelectorAll('tbody tr')).map((tr) => {
      const codeInput = tr.querySelector('.admin-pi-code');
      const factoryInput = tr.querySelector('.admin-pi-factory');
      const dateInput = tr.querySelector('.admin-pi-date');
      const amountInput = tr.querySelector('.admin-pi-amount');
      const parsed = parseOrderCode(codeInput ? codeInput.value : '');
      return {
        code: parsed ? parsed.code : String(codeInput ? codeInput.value : '').trim().toUpperCase(),
        valid: Boolean(parsed),
        factoryCode: String(factoryInput ? factoryInput.value : '').trim().toUpperCase(),
        date: dateInput ? dateInput.value : '',
        amount: numberOrNull(amountInput ? amountInput.value : '')
      };
    }).filter((row) => row.code || row.factoryCode);
  }

  async function uploadOrderPi(orderId, file) {
    const storagePath = orderId + '/pi/' + uuid() + '-' + safeFileName(file.name);
    const uploaded = await state.client.storage.from(BUCKET).upload(storagePath, file, {
      cacheControl: '3600',
      contentType: 'application/pdf',
      upsert: false
    });
    if (uploaded.error) throw uploaded.error;
    const record = await state.client.from('order_files').insert({
      order_id: orderId,
      progress_update_id: null,
      kind: 'pi',
      storage_path: storagePath,
      original_name: file.name,
      mime_type: file.type || 'application/pdf',
      size_bytes: file.size
    });
    if (record.error) throw record.error;
  }

  // 补传 / 更换最终 PI：建单时上传失败或客户换了 PI 时用。
  async function handlePiReplace() {
    if (!requireAdmin()) return;
    const orderId = els.piReplaceOrder ? els.piReplaceOrder.value : '';
    const file = els.piReplaceFile && els.piReplaceFile.files ? els.piReplaceFile.files[0] : null;
    if (!orderId) {
      showStatus(els.piReplaceStatus, 'error', '请先选择订单。');
      revealStatus(els.piReplaceStatus);
      return;
    }
    if (!isPdf(file)) {
      showStatus(els.piReplaceStatus, 'error', t('order.pdfOnly'));
      revealStatus(els.piReplaceStatus);
      return;
    }
    els.piReplaceButton.disabled = true;
    showStatus(els.piReplaceStatus, 'loading', '正在上传 PI…');
    try {
      await uploadOrderPi(orderId, file);
      els.piReplaceFile.value = '';
      await loadDashboard();
      showStatus(els.piReplaceStatus, 'success', 'PI 已上传，客户现在看到的就是这一版。');
    } catch (error) {
      showStatus(els.piReplaceStatus, 'error', errorWith('PI 上传失败。', error));
    } finally {
      els.piReplaceButton.disabled = false;
      revealStatus(els.piReplaceStatus);
    }
  }

  // 一张 PI 可能对应多个工厂批次：每个编号建一张订单，并各带一个工厂批次。
  async function handleOrder(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const customerId = els.orderCustomer ? els.orderCustomer.value : '';
    if (!customerId) {
      showStatus(els.orderStatusMessage, 'error', '请选择客户。');
      revealStatus(els.orderStatusMessage);
      return;
    }
    const file = els.piFile && els.piFile.files ? els.piFile.files[0] : null;
    if (!isPdf(file)) {
      showStatus(els.orderStatusMessage, 'error', t('order.pdfOnly'));
      revealStatus(els.orderStatusMessage);
      return;
    }
    const rows = readPiOrderRows();
    if (!rows.length) {
      showStatus(els.orderStatusMessage, 'error', '还没有订单编号：请选择 PI 自动识别，或点「手动添加一行」。');
      revealStatus(els.orderStatusMessage);
      return;
    }
    const invalid = rows.find((row) => !row.valid || row.factoryCode.length !== 5);
    if (invalid) {
      showStatus(els.orderStatusMessage, 'error', '订单编号必须是 19 位、工厂编号必须是 5 位：' + (invalid.code || '（空）'));
      revealStatus(els.orderStatusMessage);
      return;
    }
    const used = new Set((state.orders || []).concat(state.archivedOrders || [])
      .map((order) => String(order.order_number || '')));
    const duplicated = rows.filter((row) => used.has(row.code)).map((row) => row.code);
    if (duplicated.length) {
      showStatus(els.orderStatusMessage, 'error', '订单编号已存在：' + duplicated.join('、'));
      revealStatus(els.orderStatusMessage);
      return;
    }

    const currency = nullable(trimmed(els.orderForm, 'currency')) || 'CNY';
    const note = nullable(trimmed(els.orderForm, 'notes_en'));
    const parentId = els.orderParent && els.orderParent.value ? els.orderParent.value : null;

    setBusy(els.orderForm, true);
    const created = [];
    const failed = [];
    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      showStatus(els.orderStatusMessage, 'loading', '正在创建订单 ' + (index + 1) + '/' + rows.length + '：' + row.code);
      try {
        const inserted = await state.client.from('orders').insert({
          customer_id: customerId,
          order_number: row.code,
          client_order_number: null,
          pi_number: null,
          status: 'production',
          confirmed_on: row.date || null,
          currency: currency,
          deposit_percent: 30,
          total_amount: row.amount,
          planned_inspection_on: null,
          planned_loading_on: null,
          notes_en: note,
          notes_ar: note,
          parent_order_id: parentId
        }).select('id').single();
        if (inserted.error) throw inserted.error;
        const batch = await state.client.from('factory_batches').insert({
          order_id: inserted.data.id,
          factory_code: row.factoryCode
        });
        if (batch.error) throw batch.error;
        await uploadOrderPi(inserted.data.id, file);
        created.push(row.code);
      } catch (error) {
        failed.push(row.code + '（' + (error && error.message ? error.message : '创建失败') + '）');
      }
    }

    els.orderForm.reset();
    els.piFile.value = '';
    renderPiOrderTable([]);
    hideStatus(els.piParseStatus);
    await loadDashboard();
    setBusy(els.orderForm, false);
    if (failed.length) {
      showStatus(els.orderStatusMessage, 'error',
        (created.length ? '已创建：' + created.join('、') + '。' : '') + '失败：' + failed.join('；'));
    } else {
      showStatus(els.orderStatusMessage, 'success',
        '已创建 ' + created.length + ' 张订单：' + created.join('、') + '，并各建好一个工厂批次。');
    }
    revealStatus(els.orderStatusMessage);
  }

  function renderOrderParentChoices() {
    if (!els.orderParent) return;
    replaceOptions(els.orderParent, state.orders.map((order) => ({ value: order.id, label: orderLabel(order) })),
      '不挂原订单（新建订单）', els.orderParent.value);
  }

  // ============================================================
  // 年终客户结算：只算每个客户的对客下单总额与已打款总额，不含工厂成本。
  // ============================================================
  function orderYear(order) {
    const parsed = parseOrderCode(order.order_number);
    if (parsed) return parsed.date.slice(0, 4);
    if (order.confirmed_on) return String(order.confirmed_on).slice(0, 4);
    if (order.created_at) return String(order.created_at).slice(0, 4);
    return '';
  }

  function allOrdersWithArchived() {
    return (state.orders || []).concat(state.archivedOrders || []);
  }

  function yearSettlementRows() {
    const scope = els.yeScope && els.yeScope.value === 'all' ? 'all' : 'year';
    const year = els.yeYear ? els.yeYear.value : '';
    const rows = new Map();
    allOrdersWithArchived().forEach((order) => {
      if (scope === 'year' && year && orderYear(order) !== year) return;
      const key = String(order.customer_id || '');
      if (!rows.has(key)) {
        const customer = customerById(order.customer_id);
        rows.set(key, {
          name: customer ? customer.company_name : t('common.unknownCustomer'),
          code: customer && customer.code ? customer.code : '',
          orders: 0,
          total: 0,
          paid: 0
        });
      }
      const row = rows.get(key);
      row.orders += 1;
      row.total += Number(order.total_amount) || 0;
      row.paid += (state.factoryBillPayments || [])
        .filter((payment) => String(payment.order_id) === String(order.id))
        .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    });
    return Array.from(rows.values()).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }

  function renderYearSettlement() {
    if (!els.yeTable) return;
    const years = [];
    allOrdersWithArchived().forEach((order) => {
      const year = orderYear(order);
      if (year && years.indexOf(year) === -1) years.push(year);
    });
    years.sort().reverse();
    if (els.yeYear) {
      const previous = els.yeYear.value;
      els.yeYear.replaceChildren();
      if (!years.length) els.yeYear.append(new Option('暂无订单', ''));
      years.forEach((year) => els.yeYear.append(new Option(year + ' 年', year)));
      if (years.indexOf(previous) !== -1) els.yeYear.value = previous;
    }

    const rows = yearSettlementRows();
    els.yeTable.replaceChildren();
    els.yeTable.hidden = rows.length === 0;
    if (!rows.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['客户', '订单数', '对客下单总额', '客户已打款', '结余'].forEach((label) => head.append(makeNode('th', '', label)));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    let total = 0;
    let paid = 0;
    let count = 0;
    rows.forEach((row) => {
      total += row.total;
      paid += row.paid;
      count += row.orders;
      const tr = makeNode('tr');
      tr.append(makeNode('td', '', row.name + (row.code ? ' · ' + row.code : '')));
      tr.append(makeNode('td', 'admin-ltr', String(row.orders)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.total, 'CNY')));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.paid, 'CNY')));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.total - row.paid, 'CNY')));
      body.append(tr);
    });
    const totalRow = makeNode('tr', 'admin-total-row');
    totalRow.append(makeNode('td', '', '合计（' + rows.length + ' 个客户）'));
    totalRow.append(makeNode('td', 'admin-ltr', String(count)));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(total, 'CNY')));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(paid, 'CNY')));
    totalRow.append(makeNode('td', 'admin-ltr', formatMoney(total - paid, 'CNY')));
    body.append(totalRow);
    table.append(body);
    els.yeTable.append(table);
  }

  function csvCell(value) {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function exportYearSettlement() {
    const rows = yearSettlementRows();
    if (!rows.length) {
      showStatus(els.yeStatus, 'error', '当前范围没有可导出的订单。');
      revealStatus(els.yeStatus);
      return;
    }
    const scope = els.yeScope && els.yeScope.value === 'all' ? 'all' : 'year';
    const label = scope === 'all' ? '全部年份' : ((els.yeYear && els.yeYear.value) || '全部年份');
    const lines = [['客户', '客户代码', '订单数', '对客下单总额', '客户已打款', '结余'].join(',')];
    rows.forEach((row) => {
      lines.push([
        csvCell(row.name),
        csvCell(row.code),
        row.orders,
        row.total.toFixed(2),
        row.paid.toFixed(2),
        (row.total - row.paid).toFixed(2)
      ].join(','));
    });
    const total = rows.reduce((sum, row) => sum + row.total, 0);
    const paid = rows.reduce((sum, row) => sum + row.paid, 0);
    const count = rows.reduce((sum, row) => sum + row.orders, 0);
    lines.push(['合计', '', count, total.toFixed(2), paid.toFixed(2), (total - paid).toFixed(2)].join(','));
    const blob = new Blob(['\ufeff' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aofandisi-客户结算-' + label + '.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    showStatus(els.yeStatus, 'success', '已导出 ' + label + ' 的客户结算表（' + rows.length + ' 个客户）。');
    revealStatus(els.yeStatus);
  }

  // ============================================================
  // 自动归档：只看与工厂是否结清，客户是否付清不参与。
  // 订单下每个工厂批次的应付（总额 − 提点）都已付满，就按下单时间归档。
  // ============================================================
  const MONEY_EPSILON = 0.01;

  function orderFactorySettled(order) {
    const batches = (state.batches || []).filter((batch) => String(batch.order_id) === String(order.id));
    if (!batches.length) return false;
    return batches.every((batch) => {
      const settlement = (state.factorySettlements || [])
        .find((entry) => String(entry.factory_batch_id) === String(batch.id));
      if (!settlement) return false;
      const totals = factoryTotals(settlement);
      if (!totals || totals.payable === null || totals.payable <= 0) return false;
      return totals.paid + MONEY_EPSILON >= totals.payable;
    });
  }

  async function autoArchiveSettledOrders() {
    if (state.autoArchiving || !state.isAdmin || !state.client) return;
    const pending = (state.orders || [])
      .filter((order) => !order.archived_at && !state.archiveSkips.has(String(order.id)) && orderFactorySettled(order))
      .sort((a, b) => String(a.confirmed_on || a.order_number).localeCompare(String(b.confirmed_on || b.order_number)));
    if (!pending.length) return;
    state.autoArchiving = true;
    try {
      for (const order of pending) {
        const result = await state.client.from('orders')
          .update({ archived_at: new Date().toISOString() })
          .eq('id', order.id);
        if (result.error) throw result.error;
      }
    } catch (error) {
      state.autoArchiving = false;
      showStatus(els.dashboardStatus, 'error', errorWith('自动归档失败。', error));
      return;
    }
    state.autoArchiving = false;
    await loadDashboard();
    showStatus(els.dashboardStatus, 'success',
      pending.length + ' 张订单已与工厂结清，按下单时间自动归档到历史订单：' + pending.map((order) => order.order_number).join('、'));
  }

  async function handleProgress(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const photos = Array.from($('progress-photos').files || []);
    if (!photos.every(isImage)) {
      showStatus(els.progressStatus, 'error', t('progress.imagesOnly'));
      return;
    }
    const titleEn = trimmed(els.progressForm, 'title_en');
    if (!titleEn) {
      showStatus(els.progressStatus, 'error', t('progress.titlesRequired'));
      return;
    }
    const orderId = els.progressOrder.value;
    const stage = trimmed(els.progressForm, 'stage');
    const itemIds = Array.from(els.progressItems.selectedOptions).map((option) => option.value).filter(Boolean);
    const payload = {
      order_id: orderId,
      factory_batch_id: els.progressFactory.value || null,
      stage: stage,
      title_en: titleEn,
      title_ar: titleEn,
      note_en: nullable(trimmed(els.progressForm, 'note_en')),
      note_ar: nullable(trimmed(els.progressForm, 'note_en')),
      occurred_on: trimmed(els.progressForm, 'occurred_on'),
      published_at: new Date().toISOString()
    };

    setBusy(els.progressForm, true);
    showStatus(els.progressStatus, 'loading', t('progress.publishing'));
    let progress = null;
    try {
      const inserted = await state.client.from('progress_updates').insert(payload).select('id').single();
      if (inserted.error) throw inserted.error;
      progress = inserted.data;
      if (itemIds.length) {
        const links = await state.client.from('progress_update_items').insert(itemIds.map((itemId) => ({
          progress_update_id: progress.id,
          order_item_id: itemId
        })));
        if (links.error) throw links.error;
      }
      for (let index = 0; index < photos.length; index += 1) {
        const original = photos[index];
        showStatus(els.progressStatus, 'loading', t('progress.uploading', { current: index + 1, total: photos.length }));
        const file = await compressImage(original);
        const storagePath = orderId + '/' + progress.id + '/' + crypto.randomUUID() + '-' + safeFileName(file.name);
        const uploaded = await state.client.storage.from(BUCKET).upload(storagePath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false
        });
        if (uploaded.error) throw uploaded.error;
        const fileRecord = await state.client.from('order_files').insert({
          order_id: orderId,
          progress_update_id: progress.id,
          kind: STAGE_FILE_KIND[stage] || 'other',
          storage_path: storagePath,
          original_name: original.name,
          mime_type: file.type,
          size_bytes: file.size
        });
        if (fileRecord.error) throw fileRecord.error;
      }
    } catch (error) {
      showStatus(els.progressStatus, 'error', errorWith(progress ? t('progress.partial') : t('progress.failed'), error));
      setBusy(els.progressForm, false);
      return;
    }

    els.progressForm.reset();
    els.progressDate.value = today();
    renderProgressFilters(false);
    showStatus(els.progressStatus, 'success', t('progress.success'));
    setBusy(els.progressForm, false);
  }

  async function handleShipment(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const shipmentId = els.shipmentId.value;
    const payload = {
      order_id: els.shipmentOrder.value,
      vessel_name: nullable(trimmed(els.shipmentForm, 'vessel_name')),
      voyage: nullable(trimmed(els.shipmentForm, 'voyage')),
      container_no: nullable(trimmed(els.shipmentForm, 'container_no')),
      bl_no: nullable(trimmed(els.shipmentForm, 'bl_no')),
      etd: nullable(trimmed(els.shipmentForm, 'etd')),
      eta: nullable(trimmed(els.shipmentForm, 'eta')),
      current_location: nullable(trimmed(els.shipmentForm, 'current_location')),
      carrier_tracking_url: nullable(trimmed(els.shipmentForm, 'carrier_tracking_url')),
      status: trimmed(els.shipmentForm, 'status'),
      last_updated: new Date().toISOString()
    };

    setBusy(els.shipmentForm, true);
    showStatus(els.shipmentStatus, 'loading', t('shipment.saving'));
    let query = state.client.from('shipments');
    query = shipmentId ? query.update(payload).eq('id', shipmentId) : query.insert(payload);
    const result = await query.select().single();
    if (result.error) {
      showStatus(els.shipmentStatus, 'error', errorWith(t('shipment.failed'), result.error));
      setBusy(els.shipmentForm, false);
      return;
    }

    const saved = result.data;
    await loadDashboard();
    els.shipmentOrder.disabled = false;
    els.shipmentOrder.value = saved.order_id;
    renderShipmentRecords(saved.id);
    fillShipmentForm(saved.id);
    showStatus(els.shipmentStatus, 'success', t('shipment.success'));
    setBusy(els.shipmentForm, false);
  }

  async function handleFactorySave() {
    if (!requireAdmin()) return;
    const orderId = els.fxOrder.value;
    const batchId = els.fxBatch.value;
    if (!orderId || !batchId) {
      showStatus(els.fxStatus, 'error', t('fx.needSelection'));
      return;
    }
    const contract = numberOrNull(els.fxContract.value);
    if (contract !== null && contract < 0) {
      showStatus(els.fxStatus, 'error', t('fx.invalidContract'));
      els.fxContract.focus();
      return;
    }
    const rate = numberOrNull(els.fxRate.value);
    const rateValue = rate === null ? 0 : rate;
    if (rateValue < 0 || rateValue > 100) {
      showStatus(els.fxStatus, 'error', t('fx.invalidRate'));
      els.fxRate.focus();
      return;
    }
    const deposit = numberOrNull(els.fxDeposit.value);
    if (deposit !== null && deposit < 0) {
      showStatus(els.fxStatus, 'error', t('fx.invalidContract'));
      els.fxDeposit.focus();
      return;
    }
    const commission = numberOrNull(els.fxCommission.value);
    if (commission !== null && commission < 0) {
      showStatus(els.fxStatus, 'error', t('fx.invalidCommission'));
      els.fxCommission.focus();
      return;
    }
    const payload = {
      order_id: orderId,
      factory_batch_id: batchId,
      contract_amount: contract,
      deposit_amount: deposit,
      commission_rate: rateValue,
      commission_amount: commission,
      currency: (currentFactorySettlement() && currentFactorySettlement().currency) || 'CNY'
    };
    const depositSlip = els.fxDepositSlip.files[0];
    if (depositSlip && !isPdf(depositSlip) && !isImage(depositSlip)) {
      showStatus(els.fxStatus, 'error', t('fx.slipInvalid'));
      return;
    }

    els.fxSave.disabled = true;
    showStatus(els.fxStatus, 'loading', t('fx.saving'));
    try {
      const settlement = currentFactorySettlement();
      payload.deposit_slip_file_id = depositSlip
        ? await uploadInternalFile(orderId, depositSlip)
        : (settlement ? settlement.deposit_slip_file_id : null);
      const saved = await state.client.from('factory_settlements')
        .upsert(payload, { onConflict: 'factory_batch_id' });
      if (saved.error) throw saved.error;
      await loadDashboard();
      els.fxOrder.value = orderId;
      renderFactoryBatches(batchId);
      showStatus(els.fxStatus, 'success', t('fx.saved'));
    } catch (error) {
      showStatus(els.fxStatus, 'error', errorWith(t('fx.saveFailed'), error));
    } finally {
      els.fxSave.disabled = false;
    }
  }

  async function handleFactoryPayment() {
    if (!requireAdmin()) return;
    const orderId = els.fxOrder.value;
    const settlement = currentFactorySettlement();
    if (!orderId || !els.fxBatch.value || !settlement) {
      showStatus(els.fxPayStatus, 'error', t('fx.paymentNeedsSettlement'));
      return;
    }
    const amount = numberOrNull(els.fxAmount.value);
    if (amount === null || amount <= 0) {
      showStatus(els.fxPayStatus, 'error', t('fx.paymentInvalid'));
      els.fxAmount.focus();
      return;
    }
    const slipFile = els.fxSlip.files[0];
    if (slipFile && !isPdf(slipFile) && !isImage(slipFile)) {
      showStatus(els.fxPayStatus, 'error', t('fx.slipInvalid'));
      return;
    }

    els.fxAddPayment.disabled = true;
    showStatus(els.fxPayStatus, 'loading', t('fx.paymentSaving'));
    try {
      let slipFileId = null;
      if (slipFile) {
        const uploadFile = await compressImage(slipFile);
        const path = orderId + '/' + uuid() + '-' + safeFileName(uploadFile.name);
        const uploaded = await state.client.storage.from(BUCKET).upload(path, uploadFile, {
          contentType: uploadFile.type || undefined,
          upsert: false
        });
        if (uploaded.error) throw uploaded.error;
        // 内部水单必须标为 internal，否则会出现在客户订单页与分享链接中。
        const fileRecord = await state.client.from('order_files').insert({
          order_id: orderId,
          progress_update_id: null,
          kind: 'factory_payment',
          storage_path: path,
          original_name: slipFile.name,
          mime_type: uploadFile.type || null,
          size_bytes: uploadFile.size,
          visibility: 'internal'
        }).select('id').single();
        if (fileRecord.error) throw fileRecord.error;
        slipFileId = fileRecord.data.id;
      }

      const inserted = await state.client.from('factory_payments').insert({
        settlement_id: settlement.id,
        amount,
        paid_on: els.fxPaidOn.value || null,
        kind: 'balance',
        method: nullable(els.fxMethod.value),
        slip_file_id: slipFileId
      });
      if (inserted.error) throw inserted.error;

      const batchId = settlement.factory_batch_id;
      await loadDashboard();
      els.fxOrder.value = orderId;
      renderFactoryBatches(batchId);
      showStatus(els.fxPayStatus, 'success', t('fx.paymentSaved'));
    } catch (error) {
      showStatus(els.fxPayStatus, 'error', errorWith(t('fx.paymentFailed'), error));
    } finally {
      els.fxAddPayment.disabled = false;
    }
  }

  async function handleFactoryPaymentAction(event) {
    const button = event.target.closest('button[data-fx-payment-delete]');
    if (!button || !requireAdmin()) return;
    if (!window.confirm(t('fx.paymentConfirmDelete'))) return;
    button.disabled = true;
    const result = await state.client.from('factory_payments').delete().eq('id', button.dataset.fxPaymentDelete);
    if (result.error) {
      showStatus(els.fxPayStatus, 'error', errorWith(t('fx.paymentDeleteFailed'), result.error));
      button.disabled = false;
      return;
    }
    const orderId = els.fxOrder.value;
    const batchId = els.fxBatch.value;
    await loadDashboard();
    els.fxOrder.value = orderId;
    renderFactoryBatches(batchId);
    showStatus(els.fxPayStatus, 'success', t('fx.paymentDeleted'));
  }

  // ============================================================
  // 统一账目：一张结算单同时记工厂成本与对客金额，流水区分方向。
  // 旧「工厂账目」「客户账目」板块只隐藏，逻辑保持不变。
  // ============================================================
  const LG_KIND_LABELS = { deposit: '定金', balance: '尾款', discount: '让利抵扣', other: '其他' };

  function lgKindLabel(kind) {
    return LG_KIND_LABELS[kind] || kind || '—';
  }

  function lgOrder() {
    if (!els.lgOrder) return null;
    return state.orders.find((order) => String(order.id) === String(els.lgOrder.value)) || null;
  }

  function lgCurrency() {
    const order = lgOrder();
    return (order && order.currency) || 'CNY';
  }

  function lgSettlements() {
    const order = lgOrder();
    if (!order) return [];
    return (state.factorySettlements || [])
      .filter((settlement) => String(settlement.order_id) === String(order.id));
  }

  function lgCurrentBatch() {
    if (!els.lgBatch) return null;
    return state.batches.find((batch) => String(batch.id) === String(els.lgBatch.value)) || null;
  }

  function lgCurrentSettlement() {
    const batch = lgCurrentBatch();
    if (!batch) return null;
    return (state.factorySettlements || [])
      .find((settlement) => String(settlement.factory_batch_id) === String(batch.id)) || null;
  }

  function lgCustomerOfOrder(order) {
    if (!order) return null;
    return state.customers.find((customer) => String(customer.id) === String(order.customer_id)) || null;
  }

  // 付工厂流水按类型拆分：定金、让利抵扣、尾款（含 other）、合计。
  function lgFactoryParts(settlementId) {
    const parts = { deposit: 0, discount: 0, balance: 0, other: 0, paid: 0, balanceTotal: 0 };
    if (!settlementId) return parts;
    (state.factoryPayments || [])
      .filter((payment) => String(payment.settlement_id) === String(settlementId))
      .forEach((payment) => {
        const amount = Number(payment.amount) || 0;
        parts.paid += amount;
        if (payment.kind === 'deposit') parts.deposit += amount;
        else if (payment.kind === 'discount') parts.discount += amount;
        else if (payment.kind === 'other') parts.other += amount;
        else parts.balance += amount;
      });
    // 尾款列包含 other，保证「定金 + 让利 + 尾款 = 已付」。
    parts.balanceTotal = parts.balance + parts.other;
    return parts;
  }

  // 提点金额：rate 按比例，fixed 用固定值，旧数据（rebate/charge）两者兼容。
  function lgCommission(settlement) {
    if (!settlement) return 0;
    const contract = numberOrNull(settlement.contract_amount);
    const rate = numberOrNull(settlement.commission_rate) || 0;
    const fixed = numberOrNull(settlement.commission_amount);
    if (settlement.commission_mode === 'fixed') return fixed || 0;
    if (settlement.commission_mode === 'rate') return contract === null ? 0 : contract * rate / 100;
    return fixed !== null ? fixed : (contract === null ? 0 : contract * rate / 100);
  }

  function lgCommissionLabel(settlement) {
    if (!settlement) return '—';
    const amount = formatMoney(lgCommission(settlement), lgCurrency());
    if (settlement.commission_mode === 'fixed') return '固定 · ' + amount;
    const rate = numberOrNull(settlement.commission_rate);
    return formatRate(rate === null ? 0 : rate) + '% · ' + amount;
  }

  function lgCustomerPayments(orderId) {
    if (!orderId) return [];
    return (state.factoryBillPayments || [])
      .filter((payment) => String(payment.order_id) === String(orderId))
      .sort((a, b) => String(a.paid_on || '').localeCompare(String(b.paid_on || '')));
  }

  function lgCustomerTotals(orderId) {
    const settlements = lgSettlements();
    const order = lgOrder();
    const total = order && order.total_amount !== null && order.total_amount !== undefined
      ? Number(order.total_amount) || 0
      : settlements.reduce((sum, settlement) => sum + (Number(settlement.customer_amount) || 0), 0);
    const payments = lgCustomerPayments(orderId);
    const paid = payments.reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    const statusSettlement = settlements.find((settlement) => settlement.order_status) || null;
    return {
      total: total,
      paid: paid,
      outstanding: total - paid,
      payments: payments,
      orderStatus: statusSettlement ? statusSettlement.order_status : ''
    };
  }

  function lgFacts(items) {
    const list = makeNode('dl', 'admin-facts');
    items.forEach(([label, value]) => list.append(factItem(label, value)));
    return list;
  }

  // 水单单元格：图片给缩略图，PDF 给「查看」链接。
  // 已上传但还没挂到任何流水上的内部水单（手机上传统一先存文件，再登记流水）。
  function spareSlipFiles(orderId) {
    if (!orderId) return [];
    const settlements = (state.factorySettlements || [])
      .filter((settlement) => String(settlement.order_id) === String(orderId))
      .map((settlement) => settlement.id);
    const used = new Set();
    (state.factoryPayments || []).forEach((payment) => {
      if (payment.slip_file_id && settlements.indexOf(payment.settlement_id) !== -1) used.add(payment.slip_file_id);
    });
    (state.factoryBillPayments || []).forEach((payment) => {
      if (payment.slip_file_id && String(payment.order_id) === String(orderId)) used.add(payment.slip_file_id);
    });
    return (state.files || [])
      .filter((file) => String(file.order_id) === String(orderId)
        && file.visibility === 'internal'
        && (file.kind === 'factory_payment' || file.kind === 'other')
        && !used.has(file.id))
      .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  }

  function lgSlipCell(fileId) {
    const cell = makeNode('td');
    const file = fileId ? state.files.find((entry) => String(entry.id) === String(fileId)) : null;
    if (!file || !file.storage_path || !state.client) {
      cell.append(makeNode('span', '', '—'));
      return cell;
    }
    const url = state.client.storage.from(BUCKET).getPublicUrl(file.storage_path).data.publicUrl;
    const isImageFile = /\.(png|jpe?g|webp|gif)$/i.test(file.storage_path)
      || /\.(png|jpe?g|webp|gif)$/i.test(file.original_name || '');
    const link = makeNode('a', isImageFile ? 'admin-slip-thumb' : 'admin-slip-link', isImageFile ? '' : '查看');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (isImageFile) {
      const image = makeNode('img');
      image.src = url;
      image.alt = file.original_name || '水单';
      image.loading = 'lazy';
      link.append(image);
    }
    cell.append(link);
    return cell;
  }

  function renderLedgerAll() {
    if (!els.lgOrder) return;
    const orderOptions = state.orders.map((order) => ({ value: order.id, label: orderLabel(order) }));
    replaceOptions(els.lgOrder, orderOptions, t('fx.selectOrder'), els.lgOrder.value);
    renderLedgerBatches();
  }

  function renderLedgerBatches(selectedValue) {
    if (!els.lgBatch) return;
    const order = lgOrder();
    const batches = order ? state.batches.filter((batch) => String(batch.order_id) === String(order.id)) : [];
    const previous = selectedValue !== undefined ? selectedValue : els.lgBatch.value;
    replaceOptions(els.lgBatch, batches.map((batch) => ({ value: batch.id, label: batch.factory_code })),
      batches.length ? t('fx.selectBatch') : t('fx.noBatch'), previous);
    fillLedgerForm();
  }

  function fillLedgerForm() {
    if (!els.lgBatch) return;
    const order = lgOrder();
    if (els.lgOrderTotal) {
      els.lgOrderTotal.value = order && order.total_amount !== null && order.total_amount !== undefined
        ? formatMoney(order.total_amount, (order.currency || 'CNY'))
        : '';
    }
    const batch = lgCurrentBatch();
    const settlement = lgCurrentSettlement();
    els.lgFactoryName.value = settlement && settlement.factory_name
      ? settlement.factory_name
      : (batch ? batch.factory_code : '');
    if (settlement && settlement.contract_amount !== null && settlement.contract_amount !== undefined) {
      els.lgContract.value = String(settlement.contract_amount);
    } else {
      // 新流程一张订单只对应一个工厂批次：原始总额直接带出订单总额（PI 的 TOTAL 行）。
      const orderBatches = order ? state.batches.filter((entry) => String(entry.order_id) === String(order.id)) : [];
      els.lgContract.value = order && orderBatches.length === 1
        && order.total_amount !== null && order.total_amount !== undefined
        ? String(Number(order.total_amount))
        : '';
    }
    const mode = settlement && settlement.commission_mode === 'fixed' ? 'fixed' : 'rate';
    els.lgMode.value = mode;
    if (settlement) {
      const value = mode === 'fixed' ? settlement.commission_amount : settlement.commission_rate;
      els.lgRate.value = value === null || value === undefined ? '0' : String(Number(value) || 0);
    } else {
      els.lgRate.value = '0';
    }
    setSelectValue(els.lgStatus, settlement && settlement.order_status ? settlement.order_status : '');
    els.lgAmount.value = '';
    els.lgDate.value = today();
    els.lgSlip.value = '';
    renderLedgerSlipState();
    hideStatus(els.lgSaveStatus);
    hideStatus(els.lgEntryStatus);
    hideStatus(els.lgLinkStatus);
    applyLedgerDirectionState();
    renderLedgerEntries();
    renderLedgerLinks();
    renderLedgerSlipLink();
    applyLedgerDraft();
  }

  // 页面被系统回收重开后重绘表单时，把草稿里还没保存的内容填回去。
  // 注意：表单可能被重绘多次（登录状态变化会重新拉数据），每次都要填。
  function applyLedgerDraft() {
    const draft = state.ledgerDraft;
    if (!draft || !els.lgOrder || !els.lgBatch) return;
    if (String(draft.order) !== String(els.lgOrder.value)) return;
    if (draft.batch && String(draft.batch) !== String(els.lgBatch.value)) return;
    if (draft.factoryName !== undefined) els.lgFactoryName.value = draft.factoryName || '';
    if (draft.contract) els.lgContract.value = draft.contract;
    if (draft.mode) els.lgMode.value = draft.mode;
    if (draft.rate !== undefined) els.lgRate.value = draft.rate || '0';
    if (draft.status !== undefined) els.lgStatus.value = draft.status || '';
    if (draft.amount) els.lgAmount.value = draft.amount;
    if (draft.date) els.lgDate.value = draft.date;
    if (draft.direction) els.lgDirection.value = draft.direction;
    if (draft.type) els.lgType.value = draft.type;
    applyLedgerDirectionState();
  }

  // 手机上传水单走独立轻量页面，回填结果暂存在 localStorage 的固定槽位。
  const SLIP_SLOT_KEY = 'aof_slip_slot_lg-slip';

  function renderLedgerSlipState() {
    if (!els.lgSlipName) return;
    if (state.ledgerSlipId) {
      els.lgSlipName.textContent = '已上传：' + (state.ledgerSlipName || '水单')
        + '。填写金额后点【登记流水】才会写入记录。';
      if (els.lgAdd) els.lgAdd.textContent = '登记流水（含水单）';
    } else {
      els.lgSlipName.textContent = '未上传水单';
      if (els.lgAdd) els.lgAdd.textContent = '登记流水';
    }
  }

  // 上传页入口跟随当前订单：未选订单时禁用。
  function renderLedgerSlipLink() {
    if (!els.lgSlipOpen) return;
    const order = lgOrder();
    const href = order
      ? 'slip-upload.html?' + new URLSearchParams({ order: String(order.id), slot: 'lg-slip' }).toString()
      : '';
    els.lgSlipOpen.href = href || 'slip-upload.html?slot=lg-slip';
    els.lgSlipOpen.setAttribute('aria-disabled', href ? 'false' : 'true');
    els.lgSlipOpen.tabIndex = href ? 0 : -1;
  }

  // 从上传页返回后台时读取槽位，取到即删除，避免重复登记。
  // 槽位按订单分开存，换订单不会把刚上传的水单弄丢。
  function handleSlipSlotReturn() {
    const orderId = els.lgOrder ? els.lgOrder.value : '';
    if (!orderId) return;
    const key = SLIP_SLOT_KEY + '-' + orderId;
    let raw = '';
    try {
      raw = window.localStorage.getItem(key) || '';
      if (!raw) {
        // 兼容旧版固定槽位：只有属于本订单（或没写订单）时才采用。
        const legacy = window.localStorage.getItem(SLIP_SLOT_KEY) || '';
        if (legacy) {
          let legacyPayload = null;
          try { legacyPayload = JSON.parse(legacy); } catch (_) { legacyPayload = null; }
          if (legacyPayload && (!legacyPayload.order || String(legacyPayload.order) === String(orderId))) {
            raw = legacy;
            window.localStorage.removeItem(SLIP_SLOT_KEY);
            window.localStorage.setItem(key, legacy);
          }
        }
      }
      if (!raw) return;
      window.localStorage.removeItem(key);
    } catch (_) {
      return;
    }
    let payload = null;
    try { payload = JSON.parse(raw); } catch (_) { return; }
    const id = payload && payload.id ? String(payload.id) : '';
    if (!id) return;
    state.ledgerSlipId = id;
    state.ledgerSlipName = payload.name ? String(payload.name) : '';
    renderLedgerSlipState();
    // 回到后台后把「登记流水」按钮带到眼前，避免上传完以为已经保存。
    if (els.lgAdd) {
      try { els.lgAdd.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { /* 忽略 */ }
    }
  }

  // 收客户时禁用「让利抵扣」。
  function applyLedgerDirectionState() {
    if (!els.lgDirection || !els.lgType) return;
    const isFactory = els.lgDirection.value === 'factory';
    Array.from(els.lgType.options).forEach((option) => {
      if (option.value === 'discount') option.disabled = !isFactory;
    });
    if (!isFactory && els.lgType.value === 'discount') els.lgType.value = 'deposit';
  }

  // 工厂预览：当前订单所有结算单 + 付工厂流水，最后一行为合计。
  function renderLedgerFactoryPreview() {
    const wrap = els.lgFactoryPreview;
    if (!wrap) return;
    wrap.replaceChildren();
    const settlements = lgSettlements();
    wrap.hidden = settlements.length === 0;
    if (!settlements.length) return;

    const currency = lgCurrency();
    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['工厂名称', '工厂订单编号', '原始总额', '提点', '应付工厂', '定金', '让利抵扣', '尾款', '已付工厂合计', '工厂剩余尾款', '本单毛利']
      .forEach((label) => head.append(makeNode('th', '', label)));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    const sum = { contract: 0, commission: 0, payable: 0, deposit: 0, discount: 0, balance: 0, paid: 0, outstanding: 0, gross: 0 };
    settlements.forEach((settlement) => {
      const batch = state.batches.find((entry) => String(entry.id) === String(settlement.factory_batch_id)) || null;
      const contract = numberOrNull(settlement.contract_amount);
      const commission = lgCommission(settlement);
      const payable = contract === null ? null : contract - commission;
      const parts = lgFactoryParts(settlement.id);
      const outstanding = payable === null ? null : payable - parts.paid;
      const customerAmount = numberOrNull(settlement.customer_amount);
      const gross = customerAmount === null || payable === null ? null : customerAmount - payable;

      sum.contract += contract || 0;
      sum.commission += commission || 0;
      sum.payable += payable || 0;
      sum.deposit += parts.deposit;
      sum.discount += parts.discount;
      sum.balance += parts.balanceTotal;
      sum.paid += parts.paid;
      sum.outstanding += outstanding || 0;
      sum.gross += gross || 0;

      const tr = makeNode('tr');
      tr.append(makeNode('td', '', settlement.factory_name || (batch ? batch.factory_code : '—')));
      tr.append(makeNode('td', 'admin-ltr', batch ? batch.factory_code : '—'));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(contract, currency)));
      tr.append(makeNode('td', 'admin-ltr', lgCommissionLabel(settlement)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(payable, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(parts.deposit, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(parts.discount, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(parts.balanceTotal, currency)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(parts.paid, currency)));
      const outstandingCell = makeNode('td', 'admin-ltr');
      const overpaid = outstanding !== null && outstanding < 0;
      outstandingCell.append(makeNode('span', overpaid ? 'admin-neg' : '', formatMoney(outstanding, currency)));
      if (overpaid) outstandingCell.append(makeNode('span', 'admin-neg-tag', '已超付'));
      tr.append(outstandingCell);
      tr.append(makeNode('td', 'admin-ltr', formatMoney(gross, currency)));
      body.append(tr);
    });

    const totalRow = makeNode('tr', 'admin-total-row');
    const titleCell = makeNode('td', '', '合计');
    titleCell.colSpan = 2;
    totalRow.append(titleCell);
    [sum.contract, sum.commission, sum.payable, sum.deposit, sum.discount, sum.balance, sum.paid, sum.outstanding, sum.gross]
      .forEach((value) => totalRow.append(makeNode('td', 'admin-ltr', formatMoney(value, currency))));
    body.append(totalRow);
    table.append(body);
    wrap.append(table);
  }

  // 客户预览：按当前订单汇总对客总额与收客户流水。
  function renderLedgerCustomerPreview() {
    const wrap = els.lgCustomerPreview;
    if (!wrap) return;
    wrap.replaceChildren();
    const order = lgOrder();
    wrap.hidden = !order;
    if (!order) return;

    const currency = lgCurrency();
    const totals = lgCustomerTotals(order.id);
    const settled = totals.total > 0 && totals.outstanding <= 0;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['客户订单编号', '对客总额', '已到账', '剩余尾款', '订单状态', '款项状态']
      .forEach((label) => head.append(makeNode('th', '', label)));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    const tr = makeNode('tr');
    tr.append(makeNode('td', 'admin-ltr', order.client_order_number || order.order_number));
    tr.append(makeNode('td', 'admin-ltr', formatMoney(totals.total, currency)));
    tr.append(makeNode('td', 'admin-ltr', formatMoney(totals.paid, currency)));
    tr.append(makeNode('td', totals.outstanding < 0 ? 'admin-ltr admin-neg' : 'admin-ltr', formatMoney(totals.outstanding, currency)));
    tr.append(makeNode('td', '', totals.orderStatus ? billStatusLabel(totals.orderStatus) : '—'));
    tr.append(makeNode('td', '', settled ? '已结清' : '未结清'));
    body.append(tr);
    table.append(body);
    wrap.append(table);
  }

  // 流水列表：付工厂 + 收客户合并，按日期倒序。
  function renderLedgerEntries() {
    const wrap = els.lgEntries;
    if (!wrap) return;
    wrap.replaceChildren();
    const order = lgOrder();
    if (!order) {
      wrap.hidden = true;
      return;
    }
    const currency = (order.currency || 'CNY');
    const customer = lgCustomerOfOrder(order);
    const rows = [];
    lgSettlements().forEach((settlement) => {
      const batch = state.batches.find((entry) => String(entry.id) === String(settlement.factory_batch_id)) || null;
      const target = settlement.factory_name || (batch ? batch.factory_code : '工厂');
      (state.factoryPayments || [])
        .filter((payment) => String(payment.settlement_id) === String(settlement.id))
        .forEach((payment) => {
          rows.push({
            direction: 'factory',
            id: payment.id,
            target: target,
            kind: payment.kind,
            amount: payment.amount,
            paid_on: payment.paid_on,
            slip_file_id: payment.slip_file_id,
            created_at: payment.created_at
          });
        });
    });
    lgCustomerPayments(order.id).forEach((payment) => {
      rows.push({
        direction: 'customer',
        id: payment.id,
        target: customer ? customer.company_name : order.order_number,
        kind: payment.kind,
        amount: payment.amount,
        paid_on: payment.paid_on,
        slip_file_id: payment.slip_file_id,
        created_at: payment.created_at
      });
    });
    rows.sort((a, b) => String(b.paid_on || '').localeCompare(String(a.paid_on || ''))
      || String(b.created_at || '').localeCompare(String(a.created_at || '')));
    wrap.hidden = rows.length === 0;
    if (!rows.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['对象', '类型', '金额', '日期', '操作'].forEach((label) => head.append(makeNode('th', '', label)));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    rows.forEach((row) => {
      const tr = makeNode('tr');
      tr.append(makeNode('td', '', (row.direction === 'factory' ? '付工厂 · ' : '收客户 · ') + row.target));
      tr.append(makeNode('td', '', lgKindLabel(row.kind)));
      tr.append(makeNode('td', 'admin-ltr', formatMoney(row.amount, currency)));
      tr.append(makeNode('td', 'admin-ltr', row.paid_on || '—'));
      const actions = makeNode('td');
      const remove = makeNode('button', 'order-button order-button--danger order-button--small', '删除');
      remove.type = 'button';
      remove.dataset.lgEntryDelete = row.id;
      remove.dataset.lgEntryDirection = row.direction;
      actions.append(remove);
      tr.append(actions);
      body.append(tr);
    });
    table.append(body);
    wrap.append(table);
  }

  // 客户对账流水表：订单汇总 → 客户打款明细 → 结算。
  function renderLedgerSheet() {
    if (!els.lgLedger) return;
    els.lgLedger.replaceChildren();
    const order = lgOrder();
    if (!order) {
      els.lgLedger.append(makeNode('p', 'order-empty', '请选择订单后查看客户对账流水表。'));
      return;
    }
    const currency = order.currency || 'CNY';
    const customer = lgCustomerOfOrder(order);
    const totals = lgCustomerTotals(order.id);

    els.lgLedger.append(makeNode('p', 'order-eyebrow', '客户 · ' + (customer ? customer.company_name : t('common.unknownCustomer'))));
    els.lgLedger.append(makeNode('h3', 'admin-ledger__title', '客户对账流水表'));

    const summary = makeNode('div', 'admin-ledger__block');
    summary.append(makeNode('p', 'order-eyebrow', '订单汇总'));
    summary.append(lgFacts([
      ['总订单金额', formatMoney(totals.total, currency)],
      ['已付金额', formatMoney(totals.paid, currency)]
    ]));
    els.lgLedger.append(summary);

    const detail = makeNode('div', 'admin-ledger__block');
    detail.append(makeNode('p', 'order-eyebrow', '客户打款明细'));
    if (!totals.payments.length) {
      detail.append(makeNode('p', 'order-help', '暂无客户打款记录。'));
    } else {
      const table = makeNode('table', 'order-table');
      const thead = makeNode('thead');
      const head = makeNode('tr');
      ['序号', '客户打款金额', '客户打款时间', '打款水单'].forEach((label) => head.append(makeNode('th', '', label)));
      thead.append(head);
      table.append(thead);
      const body = makeNode('tbody');
      totals.payments.forEach((payment, index) => {
        const tr = makeNode('tr');
        tr.append(makeNode('td', 'admin-ltr', String(index + 1)));
        tr.append(makeNode('td', 'admin-ltr', formatMoney(payment.amount, currency)));
        tr.append(makeNode('td', 'admin-ltr', payment.paid_on || '—'));
        tr.append(lgSlipCell(payment.slip_file_id));
        body.append(tr);
      });
      const totalRow = makeNode('tr', 'admin-total-row');
      totalRow.append(makeNode('td', '', '合计'));
      totalRow.append(makeNode('td', 'admin-ltr', formatMoney(totals.paid, currency)));
      totalRow.append(makeNode('td', '', ''));
      totalRow.append(makeNode('td', '', ''));
      body.append(totalRow);
      table.append(body);
      const tableWrap = makeNode('div', 'order-table-wrap');
      tableWrap.append(table);
      detail.append(tableWrap);
    }
    els.lgLedger.append(detail);

    const settle = makeNode('div', 'admin-ledger__block');
    settle.append(makeNode('p', 'order-eyebrow', '结算'));
    settle.append(lgFacts([['客户尾款', formatMoney(totals.outstanding, currency)]]));
    settle.append(makeNode('p', 'order-help', '客户尾款 = 总订单金额 − 累计客户打款'));
    els.lgLedger.append(settle);
  }

  function setLedgerLink(input, copyButton, openLink, url) {
    if (input) input.value = url || '';
    if (copyButton) copyButton.disabled = !url;
    if (openLink) {
      openLink.hidden = !url;
      openLink.href = url || '#';
    }
  }

  // 预览与链接：按当前订单/客户实时生成，未选订单时全部禁用。
  function renderLedgerLinks() {
    const order = lgOrder();
    const customer = lgCustomerOfOrder(order);
    const base = window.location.href;
    const previewBase = order
      ? 'order-ledger.html?order=' + encodeURIComponent(order.id) + '&view='
      : '';
    setLedgerLink(els.lgPreviewFactory, els.lgCopyPreviewFactory, els.lgOpenPreviewFactory,
      previewBase ? new URL(previewBase + 'factory', base).href : '');
    setLedgerLink(els.lgPreviewCustomer, els.lgCopyPreviewCustomer, els.lgOpenPreviewCustomer,
      previewBase ? new URL(previewBase + 'customer', base).href : '');
    setLedgerLink(els.lgPreviewAccount, els.lgCopyPreviewAccount, els.lgOpenPreviewAccount,
      customer && customer.bill_token
        ? new URL('account.html?t=' + encodeURIComponent(customer.bill_token), base).href
        : '');

    const settlement = lgCurrentSettlement();
    const factoryUrl = settlement && settlement.share_token
      ? new URL('factory.html?t=' + encodeURIComponent(settlement.share_token), base).href
      : '';
    if (els.lgFactoryLinkRow) els.lgFactoryLinkRow.hidden = !factoryUrl;
    setLedgerLink(els.lgFactoryLink, els.lgCopyFactoryLink, els.lgOpenFactoryLink, factoryUrl);
  }

  async function handleLedgerCopy(input, label) {
    if (!input) return;
    if (!input.value) {
      showStatus(els.lgLinkStatus, 'error', '暂无可复制的' + label + '。');
      return;
    }
    let copied = false;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(input.value);
      copied = true;
    } catch (_) {
      input.focus();
      input.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    showStatus(els.lgLinkStatus, copied ? 'success' : 'error',
      copied ? label + '已复制。' : label + '复制失败，请手动选择链接复制。');
  }

  async function handleLedgerSave() {
    if (!requireAdmin()) return;
    const orderId = els.lgOrder.value;
    const batchId = els.lgBatch.value;
    if (!orderId || !batchId) {
      showStatus(els.lgSaveStatus, 'error', '请先选择订单与工厂批次。');
      return;
    }
    const contract = numberOrNull(els.lgContract.value);
    if (contract !== null && contract < 0) {
      showStatus(els.lgSaveStatus, 'error', '原始总额不能为负数。');
      els.lgContract.focus();
      return;
    }
    const commissionInput = numberOrNull(els.lgRate.value);    const commissionValue = commissionInput === null ? 0 : commissionInput;
    if (commissionValue < 0) {
      showStatus(els.lgSaveStatus, 'error', '提点值不能为负数。');
      els.lgRate.focus();
      return;
    }
    const mode = els.lgMode.value === 'fixed' ? 'fixed' : 'rate';
    if (mode === 'rate' && commissionValue > 100) {
      showStatus(els.lgSaveStatus, 'error', '按比例提点不能超过 100。');
      els.lgRate.focus();
      return;
    }

    // 保存前的防漏洞核对：金额填反、漏填总额、提点吃掉全部货款都要先确认。
    const order = lgOrder();
    const currentSettlement = lgCurrentSettlement();
    const currency = (currentSettlement && currentSettlement.currency) || (order && order.currency) || 'CNY';
    const existingPaid = currentSettlement
      ? factoryPaymentsFor(currentSettlement.id).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0)
      : 0;
    const orderTotal = order && order.total_amount !== null && order.total_amount !== undefined
      ? Number(order.total_amount)
      : null;
    if ((contract === null || contract === 0) && existingPaid > 0) {
      if (!window.confirm('该批次已经登记了 ' + formatMoney(existingPaid, currency)
        + ' 的付款，但原始总额为空或 0，保存后会显示成超付。仍然保存吗？')) return;
    }
    if (orderTotal !== null && Number.isFinite(orderTotal) && contract !== null && contract > orderTotal + MONEY_EPSILON) {
      if (!window.confirm('工厂原始总额 ' + formatMoney(contract, currency) + ' 高于该订单总金额 '
        + formatMoney(orderTotal, currency) + '，可能填错了。仍然保存吗？')) return;
    }
    if (contract !== null && contract > 0
      && ((mode === 'rate' && contract * commissionValue / 100 >= contract)
        || (mode === 'fixed' && commissionValue >= contract))) {
      if (!window.confirm('提点金额已达到或超过原始总额，该批次的应付会变成 0。仍然保存吗？')) return;
    }

    const settlement = lgCurrentSettlement();
    const payload = {
      order_id: orderId,
      factory_batch_id: batchId,
      factory_name: nullable(els.lgFactoryName.value),
      contract_amount: contract,
      order_status: els.lgStatus.value || null,
      commission_mode: mode,
      commission_rate: mode === 'fixed' ? 0 : commissionValue,
      commission_amount: mode === 'fixed' ? commissionValue : null,
      currency: (settlement && settlement.currency) || ((lgOrder() && lgOrder().currency) || 'CNY')
    };

    els.lgSave.disabled = true;
    showStatus(els.lgSaveStatus, 'loading', '正在保存账目…');
    try {
      const saved = await state.client.from('factory_settlements')
        .upsert(payload, { onConflict: 'factory_batch_id' });
      if (saved.error) throw saved.error;
      await loadDashboard();
      els.lgOrder.value = orderId;
      renderLedgerBatches(batchId);
      showStatus(els.lgSaveStatus, 'success', '账目已保存。');
      revealStatus(els.lgSaveStatus);
    } catch (error) {
      showStatus(els.lgSaveStatus, 'error', errorWith('保存失败。', error));
      revealStatus(els.lgSaveStatus);
    } finally {
      els.lgSave.disabled = false;
    }
  }

  // 登记流水时若该批次还没保存结算单，用当前表单里的「原始总额 / 提点」自动补建，
  // 避免「先保存记录、再登记流水」两步走时漏掉一步，导致预览里查不到任何记录。
  async function ensureLedgerSettlement() {
    const orderId = els.lgOrder.value;
    const batchId = els.lgBatch.value;
    if (!orderId || !batchId) return null;
    const existing = lgCurrentSettlement();
    if (existing) return existing;
    const contract = numberOrNull(els.lgContract.value);
    if (contract === null) return null;
    const mode = els.lgMode.value === 'fixed' ? 'fixed' : 'rate';
    const value = numberOrNull(els.lgRate.value);
    const commissionValue = value === null ? 0 : value;
    const saved = await state.client.from('factory_settlements').upsert({
      order_id: orderId,
      factory_batch_id: batchId,
      factory_name: nullable(els.lgFactoryName.value),
      contract_amount: contract,
      order_status: els.lgStatus.value || null,
      commission_mode: mode,
      commission_rate: mode === 'fixed' ? 0 : commissionValue,
      commission_amount: mode === 'fixed' ? commissionValue : null,
      currency: (lgOrder() && lgOrder().currency) || 'CNY'
    }, { onConflict: 'factory_batch_id' }).select('id').single();
    if (saved.error) throw saved.error;
    await loadDashboard();
    els.lgOrder.value = orderId;
    renderLedgerBatches(batchId);
    return lgCurrentSettlement();
  }

  // 同一个工厂编号下的全部批次（可能分布在多张订单里）的应付与已付合计。
  function factoryCodeTotals(factoryCode) {
    const code = String(factoryCode || '').trim().toUpperCase();
    const result = { batches: 0, payable: 0, paid: 0, complete: true };
    if (!code) return result;
    (state.factorySettlements || []).forEach((settlement) => {
      const batch = (state.batches || []).find((entry) => String(entry.id) === String(settlement.factory_batch_id));
      if (!batch || String(batch.factory_code || '').trim().toUpperCase() !== code) return;
      const totals = factoryTotals(settlement);
      if (!totals) return;
      result.batches += 1;
      if (totals.payable === null) result.complete = false;
      else result.payable += totals.payable;
      result.paid += totals.paid;
    });
    return result;
  }

  // 登记流水前的防漏洞核对：超付 / 超收 / 重复登记都要人工确认一次。
  function confirmLedgerEntry(direction, amount, paidOn, settlement, orderId) {
    const currency = (lgOrder() && lgOrder().currency) || 'CNY';
    if (direction === 'factory') {
      const batch = (state.batches || []).find((entry) => String(entry.id) === String(settlement.factory_batch_id)) || null;
      const totals = factoryTotals(settlement);
      const paidBefore = totals ? totals.paid : 0;
      const payable = totals ? totals.payable : null;
      const paidAfter = paidBefore + amount;
      if (payable === null) {
        if (!window.confirm('该批次还没有填写「原始总额」，无法判断是否超付。仍然登记这笔付款吗？')) return false;
      } else if (payable <= 0) {
        if (!window.confirm('该批次应付为 0（原始总额为空，或已被提点抵完）。仍然登记这笔付款吗？')) return false;
      } else if (paidAfter > payable + MONEY_EPSILON) {
        if (!window.confirm('超付提醒：本批次应付 ' + formatMoney(payable, currency)
          + '，已付 ' + formatMoney(paidBefore, currency) + '，本次 ' + formatMoney(amount, currency)
          + ' 登记后合计 ' + formatMoney(paidAfter, currency)
          + '，超出 ' + formatMoney(paidAfter - payable, currency) + '。确定继续登记吗？')) return false;
      }
      const code = batch ? batch.factory_code : '';
      const group = factoryCodeTotals(code);
      const groupAfter = group.paid + amount;
      if (group.complete && group.payable > 0 && groupAfter > group.payable + MONEY_EPSILON) {
        if (!window.confirm('超付提醒：工厂 ' + code + ' 共 ' + group.batches + ' 个订单批次，应付合计 '
          + formatMoney(group.payable, currency) + '，已付合计 ' + formatMoney(group.paid, currency)
          + '，本次登记后 ' + formatMoney(groupAfter, currency)
          + '，超出 ' + formatMoney(groupAfter - group.payable, currency) + '。确定继续登记吗？')) return false;
      }
    } else {
      const order = lgOrder();
      const total = order && order.total_amount !== null && order.total_amount !== undefined
        ? Number(order.total_amount)
        : null;
      const paidBefore = lgCustomerPayments(orderId).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
      const paidAfter = paidBefore + amount;
      if (total === null || !Number.isFinite(total)) {
        if (!window.confirm('该订单还没有「总金额」，无法判断客户是否付多了。仍然登记这笔收款吗？')) return false;
      } else if (paidAfter > total + MONEY_EPSILON) {
        if (!window.confirm('超收提醒：订单总额 ' + formatMoney(total, currency)
          + '，客户已付 ' + formatMoney(paidBefore, currency) + '，本次 ' + formatMoney(amount, currency)
          + ' 登记后合计 ' + formatMoney(paidAfter, currency)
          + '，超出 ' + formatMoney(paidAfter - total, currency) + '。确定继续登记吗？')) return false;
      }
    }

    const duplicated = direction === 'factory'
      ? (state.factoryPayments || []).some((payment) => String(payment.settlement_id) === String(settlement.id)
        && Number(payment.amount) === Number(amount) && String(payment.paid_on || '') === String(paidOn || ''))
      : (state.factoryBillPayments || []).some((payment) => String(payment.order_id) === String(orderId)
        && Number(payment.amount) === Number(amount) && String(payment.paid_on || '') === String(paidOn || ''));
    if (duplicated) {
      if (!window.confirm('同一天已经登记过一笔相同金额（' + formatMoney(amount, currency)
        + '）的流水，可能是重复登记。还要再登记一次吗？')) return false;
    }
    return true;
  }

  async function handleLedgerEntry() {
    if (!requireAdmin()) return;
    const orderId = els.lgOrder.value;
    if (!orderId || !els.lgBatch.value) {
      showStatus(els.lgEntryStatus, 'error', '请先选择订单与工厂批次。');
      revealStatus(els.lgEntryStatus);
      return;
    }
    const direction = els.lgDirection.value === 'factory' ? 'factory' : 'customer';
    const kind = els.lgType.value || 'balance';
    if (direction === 'customer' && kind === 'discount') {
      showStatus(els.lgEntryStatus, 'error', '让利抵扣只能用于付工厂流水。');
      revealStatus(els.lgEntryStatus);
      return;
    }
    const amount = numberOrNull(els.lgAmount.value);
    if (amount === null || amount <= 0) {
      showStatus(els.lgEntryStatus, 'error', '金额必须大于 0。');
      els.lgAmount.focus();
      revealStatus(els.lgEntryStatus);
      return;
    }
    const slipFile = els.lgSlip.files[0];
    if (slipFile && !isPdf(slipFile) && !isImage(slipFile)) {
      showStatus(els.lgEntryStatus, 'error', '水单只支持图片或 PDF 文件。');
      revealStatus(els.lgEntryStatus);
      return;
    }
    const paidOn = els.lgDate.value || null;

    els.lgAdd.disabled = true;
    showStatus(els.lgEntryStatus, 'loading', '正在登记流水…');
    try {
      const settlement = lgCurrentSettlement() || await ensureLedgerSettlement();
      if (!settlement) throw new Error('请先填写「原始总额」并点【保存记录】，再登记流水。');
      if (!confirmLedgerEntry(direction, amount, paidOn, settlement, orderId)) {
        showStatus(els.lgEntryStatus, 'neutral', '已取消登记，金额与日期仍保留在表单里。');
        revealStatus(els.lgEntryStatus);
        return;
      }
      // 本地文件优先（桌面兜底），否则使用手机上传页回填的文件。
      const slipFileId = slipFile
        ? await uploadInternalFile(orderId, slipFile)
        : (state.ledgerSlipId || (spareSlipFiles(orderId)[0] || {}).id || null);
      const result = direction === 'factory'
        ? await state.client.from('factory_payments').insert({
          settlement_id: settlement.id,
          kind: kind,
          amount: amount,
          paid_on: paidOn,
          slip_file_id: slipFileId
        })
        : await state.client.from('factory_bill_payments').insert({
          order_id: orderId,
          settlement_id: settlement.id,
          bill_id: null,
          kind: kind,
          amount: amount,
          paid_on: paidOn,
          slip_file_id: slipFileId
        });
      if (result.error) throw result.error;
      const batchId = els.lgBatch.value;
      state.ledgerSlipId = null;
      state.ledgerSlipName = '';
      if (els.lgSlip) els.lgSlip.value = '';
      // 本次流水已入库：清掉草稿金额，避免重绘表单时又填回来被重复登记。
      els.lgAmount.value = '';
      if (state.ledgerDraft) state.ledgerDraft.amount = '';
      saveBillDraft();
      await loadDashboard();
      els.lgOrder.value = orderId;
      renderLedgerBatches(batchId);
      renderLedgerSlipState();
      showStatus(els.lgEntryStatus, 'success', '流水已登记，可在下方流水中查看。');
      revealStatus(els.lgEntryStatus);
    } catch (error) {
      showStatus(els.lgEntryStatus, 'error', errorWith('登记流水失败。', error));
      revealStatus(els.lgEntryStatus);
    } finally {
      els.lgAdd.disabled = false;
    }
  }

  async function handleLedgerEntryDelete(event) {
    const attach = event.target.closest('button[data-lg-entry-attach]');
    if (attach) {
      if (!requireAdmin()) return;
      const orderId = els.lgOrder.value;
      const spare = spareSlipFiles(orderId)[0];
      if (!spare) {
        showStatus(els.lgEntryStatus, 'error', '该订单还没有可关联的水单，请先点「上传水单」。');
        revealStatus(els.lgEntryStatus);
        return;
      }
      if (!window.confirm('把最近上传的水单（' + (spare.original_name || '水单') + '）关联到这条流水？')) return;
      const targetTable = attach.dataset.lgEntryDirection === 'factory' ? 'factory_payments' : 'factory_bill_payments';
      attach.disabled = true;
      const patched = await state.client.from(targetTable)
        .update({ slip_file_id: spare.id })
        .eq('id', attach.dataset.lgEntryAttach);
      if (patched.error) {
        showStatus(els.lgEntryStatus, 'error', errorWith('关联水单失败。', patched.error));
        revealStatus(els.lgEntryStatus);
        attach.disabled = false;
        return;
      }
      const keepBatch = els.lgBatch.value;
      await loadDashboard();
      els.lgOrder.value = orderId;
      renderLedgerBatches(keepBatch);
      showStatus(els.lgEntryStatus, 'success', '水单已关联到这条流水。');
      revealStatus(els.lgEntryStatus);
      return;
    }
    const button = event.target.closest('button[data-lg-entry-delete]');
    if (!button || !requireAdmin()) return;
    if (!window.confirm('确定删除这条流水？删除后相关汇总会立即更新。')) return;
    const table = button.dataset.lgEntryDirection === 'factory' ? 'factory_payments' : 'factory_bill_payments';
    const orderId = els.lgOrder.value;
    const batchId = els.lgBatch.value;
    button.disabled = true;
    const result = await state.client.from(table).delete().eq('id', button.dataset.lgEntryDelete);
    if (result.error) {
      showStatus(els.lgEntryStatus, 'error', errorWith('删除流水失败。', result.error));
      button.disabled = false;
      return;
    }
    await loadDashboard();
    els.lgOrder.value = orderId;
    renderLedgerBatches(batchId);
    showStatus(els.lgEntryStatus, 'success', '流水已删除。');
  }

  function bindLedger() {
    if (!els.lgOrder || !els.lgBatch) return;
    els.lgOrder.addEventListener('change', () => {
      // 换订单后重新接上该订单自己的待登记水单，避免串单也避免丢失。
      state.ledgerSlipId = null;
      state.ledgerSlipName = '';
      renderLedgerBatches('');
      handleSlipSlotReturn();
    });
    els.lgBatch.addEventListener('change', fillLedgerForm);
    els.lgDirection.addEventListener('change', applyLedgerDirectionState);
    els.lgSave.addEventListener('click', handleLedgerSave);
    els.lgAdd.addEventListener('click', handleLedgerEntry);
    els.lgEntries.addEventListener('click', handleLedgerEntryDelete);
    [
      [els.lgCopyPreviewFactory, els.lgPreviewFactory, '工厂总预览链接'],
      [els.lgCopyPreviewCustomer, els.lgPreviewCustomer, '客户预览链接'],
      [els.lgCopyPreviewAccount, els.lgPreviewAccount, '客户流水链接'],
      [els.lgCopyFactoryLink, els.lgFactoryLink, '工厂对账链接']
    ].forEach(([button, input, label]) => {
      if (!button || !input) return;
      button.addEventListener('click', () => handleLedgerCopy(input, label));
    });
    if (els.lgSlipOpen) {
      els.lgSlipOpen.addEventListener('click', (event) => {
        if (els.lgSlipOpen.getAttribute('aria-disabled') === 'true') {
          event.preventDefault();
          return;
        }
        // 同标签跳转到上传页，后台会重新加载：先存草稿，回来再自动填回。
        saveBillDraft();
        saveScrollNow();
      });
    }
    ['lg-preview-factory-open', 'lg-preview-customer-open', 'lg-open-factory'].forEach((id) => {
      const link = document.getElementById(id);
      if (link) link.addEventListener('click', saveScrollNow);
    });
    if (els.lgSlip) {
      els.lgSlip.addEventListener('change', () => {
        els.lgSlipName.textContent = els.lgSlip.files && els.lgSlip.files[0] ? els.lgSlip.files[0].name : '未上传水单';
      });
    }
    // 手机上从上传页返回时读取槽位。
    window.addEventListener('focus', handleSlipSlotReturn);
  }

  async function handleClaim(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const claimId = trimmed(els.claimForm, 'claim_id');
    if (!claimId) return;
    const note = nullable(trimmed(els.claimForm, 'note_en'));
    const payload = {
      status: trimmed(els.claimForm, 'status'),
      note_en: note,
      note_ar: note,
      note_ru: note
    };
    setBusy(els.claimForm, true);
    showStatus(els.claimStatus, 'loading', t('claims.saving'));
    const result = await state.client.from('after_sales_claims').update(payload).eq('id', claimId);
    if (result.error) {
      showStatus(els.claimStatus, 'error', errorWith(t('claims.failed'), result.error));
      setBusy(els.claimForm, false);
      return;
    }
    await loadDashboard();
    setBusy(els.claimForm, false);
    showStatus(els.claimStatus, 'success', t('claims.success'));
  }

  function bindEvents() {
    els.authForm.addEventListener('submit', handleLogin);
    els.headerSignout.addEventListener('click', signOut);
    els.authSignout.addEventListener('click', signOut);
    els.customerForm.addEventListener('submit', handleCustomer);
    els.logoForm.addEventListener('submit', handleLogo);
    els.orderForm.addEventListener('submit', handleOrder);
    if (els.piFile) els.piFile.addEventListener('change', handlePiParse);
    if (els.piParse) els.piParse.addEventListener('click', handlePiParse);
    if (els.piAddRow) els.piAddRow.addEventListener('click', handlePiAddRow);
    if (els.piOrderTable) els.piOrderTable.addEventListener('click', handlePiRowAction);
    if (els.piOrderTable) els.piOrderTable.addEventListener('input', handlePiRowEdit);
    if (els.piReplaceButton) els.piReplaceButton.addEventListener('click', handlePiReplace);
    if (els.yeYear) els.yeYear.addEventListener('change', renderYearSettlement);
    if (els.yeScope) els.yeScope.addEventListener('change', renderYearSettlement);
    if (els.yeExport) els.yeExport.addEventListener('click', exportYearSettlement);
    els.claimForm.addEventListener('submit', handleClaim);
    els.claimId.addEventListener('change', fillClaimForm);
    els.fxSave.addEventListener('click', handleFactorySave);
    els.fxAddPayment.addEventListener('click', handleFactoryPayment);
    els.fxPayments.addEventListener('click', handleFactoryPaymentAction);
    els.fxCopyShare.addEventListener('click', handleFactoryShareCopy);
    if (els.cbCopyShare) els.cbCopyShare.addEventListener('click', handleBillShareCopy);
    if (els.cbCopyAccount) els.cbCopyAccount.addEventListener('click', handleAccountShareCopy);
    if (els.fxBillSave) els.fxBillSave.addEventListener('click', handleBillSave);
    if (els.fxBillAddPayment) els.fxBillAddPayment.addEventListener('click', handleBillPayment);
    if (els.fxBillList) els.fxBillList.addEventListener('click', handleBillPaymentAction);
    els.fxOrder.addEventListener('change', () => renderFactoryBatches(''));
    els.fxBatch.addEventListener('change', fillFactoryForm);
    if (els.cbOrder) els.cbOrder.addEventListener('change', () => renderCustomerBillBatches(''));
    if (els.cbBatch) els.cbBatch.addEventListener('change', fillCustomerBillForm);
    [els.fxContract, els.fxDeposit, els.fxRate, els.fxCommission].forEach((field) => {
      field.addEventListener('input', renderFactorySummary);
    });
    [els.fxBillAmount, els.fxBillDeposit].forEach((field) => {
      if (field) field.addEventListener('input', renderBillSummary);
    });
    [
      [els.fxDepositSlip, els.fxDepositSlipName],
      [els.fxSlip, els.fxSlipName],
      [els.fxBillDepositSlip, els.fxBillDepositSlipName],
      [els.fxBillSlip, els.fxBillSlipName]
    ].forEach(([input, label]) => {
      if (!input || !label) return;
      input.addEventListener('change', () => {
        label.textContent = input.files && input.files[0] ? input.files[0].name : '未上传水单';
      });
    });
    DRAFT_FIELDS.forEach((name) => {
      if (!els[name]) return;
      els[name].addEventListener('input', saveBillDraft);
      els[name].addEventListener('change', saveBillDraft);
    });
    const archivedSearch = document.getElementById('archived-search');
    if (archivedSearch) archivedSearch.addEventListener('input', renderArchivedOrders);
    const archivedList = document.getElementById('archived-list');
    if (archivedList) {
      archivedList.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-unarchive-order]');
        if (button) setOrderArchived(button.dataset.unarchiveOrder, false);
      });
    }
    els.progressForm.addEventListener('submit', handleProgress);
    els.shipmentForm.addEventListener('submit', handleShipment);

    els.progressOrder.addEventListener('change', () => renderProgressFilters(false));
    els.progressFactory.addEventListener('change', () => renderProgressFilters(true));
    els.shipmentOrder.addEventListener('change', () => {
      resetShipmentFields(els.shipmentOrder.value);
      renderShipmentRecords('');
    });
    els.shipmentRecord.addEventListener('change', () => fillShipmentForm(els.shipmentRecord.value));
    els.newShipment.addEventListener('click', () => resetShipmentFields());
    els.storageRefresh.addEventListener('click', () => loadDashboard());
    if (els.activityRefresh) els.activityRefresh.addEventListener('click', () => loadDashboard());
    els.retentionDays.addEventListener('change', renderStorage);
    els.storageTableWrap.addEventListener('click', handleStorageAction);
  }

  // “添加到桌面”：安卓走系统安装提示，iPhone/iPad 只能手动通过分享菜单添加。
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || window.navigator.standalone === true;
  }

  function installHint() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) return 'iPhone / iPad：点浏览器底部的「分享」按钮，选择「添加到主屏幕」，再点右上角「添加」。';
    if (/Android/i.test(ua)) return '安卓：点浏览器右上角菜单（⋮），选择「添加到主屏幕」或「安装应用」。';
    return '电脑：点 Chrome / Edge 地址栏右侧的安装图标，或在浏览器菜单中选择「安装应用」。';
  }

  function setupInstall() {
    if (!els.installButton) return;
    els.installButton.hidden = isStandalone();

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      state.installPrompt = event;
      els.installButton.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      state.installPrompt = null;
      els.installButton.hidden = true;
      hideStatus(els.installTip);
    });

    els.installButton.addEventListener('click', async () => {
      if (state.installPrompt) {
        state.installPrompt.prompt();
        try {
          await state.installPrompt.userChoice;
        } catch (_) {
          /* 用户取消或浏览器不支持时忽略 */
        }
        state.installPrompt = null;
        return;
      }
      showStatus(els.installTip, 'neutral', installHint());
    });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
      });
    }
  }

  // 安卓手机（如一加）或桌面 PWA 在选择图片时可能直接杀掉页面，
  // 完整会话写 Cookie 会超长被丢弃，这里只保存体积很小的 refresh_token，
  // 页面被重启后用它换回新会话，不需要重新登录。
  const AUTH_COOKIE = 'aof_admin_rt';
  const AUTH_BACKUP_KEY = 'aof_admin_rt_backup';
  const LOGIN_KEY = 'aof_admin_login_v1';

  // 本机记住的登录信息（仅存在这台设备的浏览器里，不上传、不写进网页文件）。
  function saveLoginCredential(email, password) {
    try {
      const raw = email + '\n' + password;
      window.localStorage.setItem(LOGIN_KEY, window.btoa(unescape(encodeURIComponent(raw))));
    } catch (_) { /* 隐私模式等场景忽略 */ }
  }

  function readLoginCredential() {
    try {
      const stored = window.localStorage.getItem(LOGIN_KEY);
      if (!stored) return null;
      const text = decodeURIComponent(escape(window.atob(stored)));
      const parts = text.split('\n');
      if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
      return { email: parts[0], password: parts[1] };
    } catch (_) {
      return null;
    }
  }

  function clearLoginCredential() {
    try { window.localStorage.removeItem(LOGIN_KEY); } catch (_) { /* 忽略 */ }
  }

  // 会话彻底失效时（手机杀进程、令牌轮换），用本机记住的账号密码自动登录。
  async function tryAutoLogin() {
    if (!state.client) return false;
    try {
      const current = await state.client.auth.getSession();
      if (current && current.data && current.data.session) return true;
      const credential = readLoginCredential();
      if (!credential) return false;
      const result = await state.client.auth.signInWithPassword(credential);
      return !result.error;
    } catch (_) {
      return false;
    }
  }

  function readAuthCookie() {
    const match = document.cookie.match(new RegExp('(?:^|; )' + AUTH_COOKIE + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  // Cookie 可能被浏览器清理，localStorage 里再留一份同样很小的令牌作为兜底。
  function readAuthBackup() {
    try {
      const raw = window.localStorage.getItem(AUTH_BACKUP_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.refresh_token ? String(parsed.refresh_token) : null;
    } catch (_) {
      return null;
    }
  }

  function clearAuthCookie() {
    document.cookie = AUTH_COOKIE + '=; path=/order; max-age=0; samesite=lax';
    try { window.localStorage.removeItem(AUTH_BACKUP_KEY); } catch (_) { /* 忽略 */ }
  }

  function saveRefreshCookie(value) {
    try {
      const parsed = JSON.parse(value);
      const token = parsed && parsed.refresh_token;
      if (!token) return;
      const secure = window.location.protocol === 'https:' ? '; secure' : '';
      document.cookie = AUTH_COOKIE + '=' + encodeURIComponent(token)
        + '; path=/order; max-age=2592000; samesite=lax' + secure;
      window.localStorage.setItem(AUTH_BACKUP_KEY, JSON.stringify({ refresh_token: token }));
    } catch (_) { /* 忽略解析失败 */ }
  }

  const authStorage = {
    getItem(key) {
      return window.localStorage.getItem(key);
    },
    setItem(key, value) {
      window.localStorage.setItem(key, value);
      if (key.indexOf('auth-token') !== -1) saveRefreshCookie(value);
    },
    removeItem(key) {
      window.localStorage.removeItem(key);
      // 刷新令牌失败时 Supabase 也会清本地会话，这里故意保留 Cookie 与备份，
      // 让下次打开页面还能静默恢复；只有用户主动退出登录才会真正清掉。
    }
  };

  async function restoreSessionFromCookie() {
    const token = readAuthCookie() || readAuthBackup();
    if (!token) return;
    const current = await state.client.auth.getSession();
    if (current && current.data && current.data.session) return;
    try {
      const result = await state.client.auth.refreshSession({ refresh_token: token });
      if (result.error) {
        // 只有令牌确实失效才丢弃；网络抖动等临时错误保留，下次打开还能恢复。
        const message = String(result.error.message || result.error.error_description || '');
        if (/invalid|not\s*found|revoked|expired/i.test(message)) clearAuthCookie();
      }
    } catch (_) {
      /* 网络异常：保留令牌 */
    }
  }

  // 账目表单草稿：选择图片导致页面重载后自动填回，避免重复录入。
  const DRAFT_KEY = 'aof_admin_bill_draft_v1';
  // 按订单记住上次选的工厂批次，重开后批次下拉还没加载完也能回填。
  const LAST_BATCH_KEY = 'aof_admin_last_batch_v1';

  function rememberLastBatch(orderId, batchId) {
    if (!orderId || !batchId) return;
    try {
      const raw = window.localStorage.getItem(LAST_BATCH_KEY);
      const map = raw ? JSON.parse(raw) : {};
      map[orderId] = batchId;
      window.localStorage.setItem(LAST_BATCH_KEY, JSON.stringify(map));
    } catch (_) { /* 忽略存储异常 */ }
  }

  function lastBatchFor(orderId) {
    try {
      const raw = window.localStorage.getItem(LAST_BATCH_KEY);
      const map = raw ? JSON.parse(raw) : {};
      return (orderId && map[orderId]) || '';
    } catch (_) { return ''; }
  }

  // 云端草稿：手机清理缓存或换浏览器也不会丢上次填写的订单、批次与金额。
  let cloudDraftTimer = null;

  async function loadCloudDraft() {
    if (!state.client || !state.user) return null;
    const result = await state.client.from('admin_drafts').select('payload').eq('user_id', state.user.id).maybeSingle();
    if (result.error || !result.data) return null;
    return result.data.payload || null;
  }

  function queueCloudDraft(draft) {
    if (!state.client || !state.user || !state.isAdmin) return;
    if (cloudDraftTimer) window.clearTimeout(cloudDraftTimer);
    cloudDraftTimer = window.setTimeout(() => {
      state.client.from('admin_drafts').upsert({
        user_id: state.user.id,
        payload: draft,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' }).then(() => {}, () => {});
    }, 1000);
  }

  async function syncCloudDraft() {
    try {
      const cloud = await loadCloudDraft();
      if (!cloud) return;
      let local = null;
      try { local = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) { local = null; }
      const merged = Object.assign({}, cloud, local || {});
      Object.keys(cloud).forEach((key) => {
        const value = cloud[key];
        const empty = merged[key] === undefined || merged[key] === null || merged[key] === '';
        if (value !== undefined && value !== null && value !== '' && empty) merged[key] = value;
      });
      if (!merged.lgOrder) return;
      try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(merged)); } catch (_) { /* 忽略 */ }
      restoreBillDraft(false);
    } catch (_) { /* 云端不可用时按本地草稿处理 */ }
  }
  const DRAFT_FIELDS = [
    'fxOrder', 'fxBatch', 'fxContract', 'fxDeposit', 'fxRate', 'fxCommission',
    'fxAmount', 'fxPaidOn', 'fxMethod',
    'cbOrder', 'cbBatch', 'fxBillAmount', 'fxBillDeposit', 'fxBillOrderStatus',
    'fxBillPayAmount', 'fxBillPaidOn',
    'lgOrder', 'lgBatch', 'lgFactoryName', 'lgContract', 'lgMode', 'lgRate', 'lgStatus',
    'lgDirection', 'lgType', 'lgAmount', 'lgDate'
  ];

  function saveBillDraft() {
    try {
      // 表单被重绘成空时不要覆盖已有草稿，否则会把用户填好的订单/金额冲掉。
      let prev = null;
      try { prev = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) { prev = null; }
      if (prev && prev.lgOrder && els.lgOrder && !els.lgOrder.value) return;
      const draft = {};
      DRAFT_FIELDS.forEach((name) => {
        if (els[name]) draft[name] = els[name].value;
      });
      if (prev && prev.lgOrder && prev.lgOrder === draft.lgOrder && !draft.lgBatch && prev.lgBatch) {
        // 表单被重绘后批次被清空时，沿用上一次选中的批次。
        draft.lgBatch = prev.lgBatch;
      }
      if (draft.lgOrder && draft.lgBatch) rememberLastBatch(draft.lgOrder, draft.lgBatch);
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      queueCloudDraft(draft);
      // 同步内存草稿，避免之后重绘表单时用旧值覆盖刚输入的内容。
      if (state.ledgerDraft) {
        state.ledgerDraft.order = els.lgOrder ? els.lgOrder.value : '';
        state.ledgerDraft.batch = els.lgBatch ? els.lgBatch.value : '';
        state.ledgerDraft.factoryName = els.lgFactoryName ? els.lgFactoryName.value : '';
        state.ledgerDraft.contract = els.lgContract ? els.lgContract.value : '';
        state.ledgerDraft.mode = els.lgMode ? els.lgMode.value : 'rate';
        state.ledgerDraft.rate = els.lgRate ? els.lgRate.value : '0';
        state.ledgerDraft.status = els.lgStatus ? els.lgStatus.value : '';
        state.ledgerDraft.amount = els.lgAmount ? els.lgAmount.value : '';
        state.ledgerDraft.date = els.lgDate ? els.lgDate.value : '';
        state.ledgerDraft.direction = els.lgDirection ? els.lgDirection.value : 'customer';
        state.ledgerDraft.type = els.lgType ? els.lgType.value : 'balance';
      }
    } catch (_) { /* 存储不可用时忽略 */ }
  }

  function restoreBillDraft(silent) {
    let draft = null;
    try { draft = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) { draft = null; }
    if (!draft) return;
    if (draft.fxOrder && state.orders.some((order) => order.id === draft.fxOrder)) {
      els.fxOrder.value = draft.fxOrder;
      renderFactoryBatches(draft.fxBatch || '');
      ['fxContract', 'fxDeposit', 'fxRate', 'fxCommission', 'fxAmount', 'fxPaidOn', 'fxMethod'].forEach((name) => {
        if (draft[name] !== undefined && els[name]) els[name].value = draft[name];
      });
      renderFactorySummary();
    }
    if (draft.cbOrder && state.orders.some((order) => order.id === draft.cbOrder)) {
      els.cbOrder.value = draft.cbOrder;
      renderCustomerBillBatches(draft.cbBatch || '');
      ['fxBillAmount', 'fxBillDeposit', 'fxBillOrderStatus', 'fxBillPayAmount', 'fxBillPaidOn'].forEach((name) => {
        if (draft[name] !== undefined && els[name]) els[name].value = draft[name];
      });
      renderBillSummary();
    }
    if (draft.lgOrder && els.lgOrder && state.orders.some((order) => String(order.id) === String(draft.lgOrder))) {
      const batchId = draft.lgBatch || lastBatchFor(draft.lgOrder) || '';
      els.lgOrder.value = draft.lgOrder;
      renderLedgerBatches(batchId);
      ['lgFactoryName', 'lgContract', 'lgMode', 'lgRate', 'lgStatus', 'lgDirection', 'lgType', 'lgAmount', 'lgDate']
        .forEach((name) => {
          if (draft[name] !== undefined && els[name]) els[name].value = draft[name];
        });
      applyLedgerDirectionState();
      // 记下草稿，页面再次重绘（例如网络恢复刷新）时还能把未保存的内容填回来。
      state.ledgerDraft = {
        order: draft.lgOrder,
        batch: batchId,
        factoryName: draft.lgFactoryName || '',
        contract: draft.lgContract || '',
        mode: draft.lgMode || 'rate',
        rate: draft.lgRate || '0',
        status: draft.lgStatus || '',
        direction: draft.lgDirection || 'customer',
        type: draft.lgType || 'balance',
        amount: draft.lgAmount || '',
        date: draft.lgDate || ''
      };
      state.ledgerRestored = true;
      if (!silent) showStatus(els.lgSaveStatus, 'neutral', '已恢复上次填写的账目内容，可直接继续。');
      // 视图展开有先后，多次尝试把账目区带到眼前（仅首次恢复时滚动）。
      if (!silent) [300, 900, 1800, 3000].forEach((delay) => {
        window.setTimeout(() => {
          try {
            const section = document.getElementById('ledger');
            if (section) section.scrollIntoView({ block: 'start' });
          } catch (_) { /* 忽略 */ }
        }, delay);
      });
    }
  }

  async function init() {
    setupInstall();
    bindEvents();
    bindLedger();
    window.addEventListener('scroll', rememberScrollPosition, { passive: true });
    // 手机切到相册/别的应用时页面可能被系统回收，离开前再存一次草稿。
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        saveBillDraft();
        saveScrollNow();
      }
    });
    els.progressDate.value = today();
    document.title = t('page.title');

    // 诊断：地址后加 ?diag=1 可查看本机保存的账目草稿内容。
    if (new URLSearchParams(window.location.search).get('diag') === '1') {
      let raw = '';
      try { raw = window.localStorage.getItem(DRAFT_KEY) || ''; } catch (_) { raw = '（读取失败）'; }
      window.alert('本机账目草稿：' + (raw ? raw.slice(0, 500) : '（空）'));
    }

    const config = window.AOFANDISI_ORDER_CONFIG || { supabaseUrl: '', supabaseAnonKey: '' };
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      setView('config');
      return;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      setView('config');
      showStatus(els.configStatus, 'error', t('config.libraryMissing'));
      return;
    }

    try {
      state.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage: authStorage
        }
      });
    } catch (error) {
      setView('config');
      showStatus(els.configStatus, 'error', errorWith(t('config.invalid'), error));
      return;
    }

    state.client.auth.onAuthStateChange((event) => {
      if (['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED', 'USER_UPDATED'].indexOf(event) === -1) return;
      setTimeout(() => {
        if (event === 'SIGNED_OUT') {
          // 若 Cookie 里还有 refresh_token，先尝试静默恢复，避免手机端被杀进程后要求重登。
          if (readAuthCookie() || readAuthBackup()) {
            restoreSessionFromCookie().then(() => refreshAccess());
            return;
          }
          ++state.authVersion;
          state.isAdmin = false;
          state.user = null;
          resetAdminData();
          setView('auth');
          els.authForm.hidden = false;
          els.authSignout.hidden = true;
          hideStatus(els.authStatus);
          hideStatus(els.accessAlert);
        } else {
          refreshAccess();
        }
      }, 0);
    });
    await restoreSessionFromCookie();
    await tryAutoLogin();
    refreshAccess();
  }

  init();
})();
