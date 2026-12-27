(function () {
  'use strict';

  const BUCKET = 'order-files';
  const ITEM_STATUSES = ['pending', 'materials_ready', 'assembly', 'testing', 'packing', 'ready', 'delayed'];
  const STAGE_FILE_KIND = {
    pi_confirmed: 'production',
    day15: 'production',
    inspection: 'inspection',
    loading: 'loading',
    other: 'other'
  };

  const STRINGS = {
    'common.selectCustomer': { en: 'Select a customer', ar: 'اختر العميل' },
    'common.selectOrder': { en: 'Select an order', ar: 'اختر الطلب' },
    'common.noFactory': { en: 'No specific factory', ar: 'دون مصنع محدد' },
    'common.noModels': { en: 'No models available for this selection', ar: 'لا توجد طرازات متاحة لهذا الاختيار' },
    'common.noOrders': { en: 'No orders yet. Create an order first.', ar: 'لا توجد طلبات بعد. أنشئ طلباً أولاً.' },
    'common.unknownCustomer': { en: 'Unknown customer', ar: 'عميل غير معروف' },
    'common.loading': { en: 'Loading…', ar: 'جارٍ التحميل…' },
    'common.saving': { en: 'Saving…', ar: 'جارٍ الحفظ…' },
    'common.accessRevoked': { en: 'Administrator access is not active. Data operations are disabled.', ar: 'صلاحية المسؤول غير نشطة. عمليات البيانات معطلة.' },
    'orderStatus.production': { en: 'Production', ar: 'الإنتاج' },
    'orderStatus.inspection_pending': { en: 'Inspection pending', ar: 'بانتظار الفحص' },
    'orderStatus.inspected': { en: 'Inspected', ar: 'تم الفحص' },
    'orderStatus.loaded': { en: 'Loaded', ar: 'تم التحميل' },
    'orderStatus.shipping': { en: 'Shipping', ar: 'قيد الشحن' },
    'orderStatus.completed': { en: 'Completed', ar: 'مكتمل' },
    'itemStatus.pending': { en: 'Pending', ar: 'قيد الانتظار' },
    'itemStatus.materials_ready': { en: 'Materials ready', ar: 'المواد جاهزة' },
    'itemStatus.assembly': { en: 'Assembly', ar: 'التجميع' },
    'itemStatus.testing': { en: 'Testing', ar: 'الاختبار' },
    'itemStatus.packing': { en: 'Packing', ar: 'التغليف' },
    'itemStatus.ready': { en: 'Ready', ar: 'جاهز' },
    'itemStatus.delayed': { en: 'Delayed', ar: 'متأخر' },
    'auth.checking': { en: 'Checking your secure session…', ar: 'جارٍ التحقق من جلستك الآمنة…' },
    'auth.sending': { en: 'Sending your magic link…', ar: 'جارٍ إرسال الرابط السحري…' },
    'auth.sent': { en: 'Magic link sent. Open the email on this device and follow the link to return here.', ar: 'تم إرسال الرابط السحري. افتح البريد على هذا الجهاز واتبع الرابط للعودة إلى هنا.' },
    'auth.sendFailed': { en: 'The magic link could not be sent.', ar: 'تعذر إرسال الرابط السحري.' },
    'auth.noPermission': { en: 'This account does not have administrator permission. All customer and order data operations are disabled.', ar: 'هذا الحساب لا يملك صلاحية المسؤول. جميع عمليات بيانات العملاء والطلبات معطلة.' },
    'auth.verifyFailed': { en: 'Administrator permission could not be verified. Data operations remain disabled.', ar: 'تعذر التحقق من صلاحية المسؤول. تظل عمليات البيانات معطلة.' },
    'auth.sessionFailed': { en: 'Your session could not be checked.', ar: 'تعذر التحقق من جلستك.' },
    'auth.signoutFailed': { en: 'Sign out failed. Please try again.', ar: 'فشل تسجيل الخروج. يرجى المحاولة مرة أخرى.' },
    'config.libraryMissing': { en: 'The Supabase browser library did not load. Check the network connection and reload.', ar: 'لم يتم تحميل مكتبة Supabase للمتصفح. تحقق من الاتصال بالشبكة وأعد التحميل.' },
    'config.invalid': { en: 'The Supabase configuration is invalid.', ar: 'إعدادات Supabase غير صالحة.' },
    'data.loading': { en: 'Loading customers, orders, models and shipments…', ar: 'جارٍ تحميل العملاء والطلبات والطرازات والشحنات…' },
    'data.failed': { en: 'Some dashboard data could not be loaded.', ar: 'تعذر تحميل بعض بيانات لوحة التحكم.' },
    'customer.saving': { en: 'Creating the customer record…', ar: 'جارٍ إنشاء سجل العميل…' },
    'customer.success': {
      en: 'Customer created. Send the registered email and exact customer code to the customer for sign-in.',
      ar: 'تم إنشاء العميل. أرسل البريد المسجل ورمز العميل الدقيق للعميل لتسجيل الدخول.',
      ru: 'Клиент создан. Отправьте ему зарегистрированную почту и точный код клиента для входа.'
    },
    'customer.failed': { en: 'The customer could not be created.', ar: 'تعذر إنشاء العميل.' },
    'customer.logoInvalid': { en: 'The logo must be an image file.', ar: 'يجب أن يكون الشعار ملف صورة.' },
    'customer.logoFailed': { en: 'The logo could not be saved.', ar: 'تعذر حفظ الشعار.' },
    'customer.logoSaving': { en: 'Saving the customer logo…', ar: 'جارٍ حفظ شعار العميل…' },
    'customer.logoSaved': { en: 'Customer logo updated. It appears on every order page for this customer.', ar: 'تم تحديث شعار العميل. يظهر في كل صفحة طلب لهذا العميل.' },
    'order.creating': { en: 'Creating the order…', ar: 'جارٍ إنشاء الطلب…' },
    'order.uploading': { en: 'Order created. Uploading the final PI…', ar: 'تم إنشاء الطلب. جارٍ رفع الفاتورة الأولية النهائية…' },
    'order.success': { en: 'Order created and final PI uploaded successfully.', ar: 'تم إنشاء الطلب ورفع الفاتورة الأولية النهائية بنجاح.' },
    'order.failed': { en: 'The order could not be created.', ar: 'تعذر إنشاء الطلب.' },
    'order.piFailed': { en: 'The order was created, but the PI upload failed. Select it in Manage orders and use Upload final PI to retry.', ar: 'تم إنشاء الطلب لكن رفع الفاتورة فشل. اختره في إدارة الطلبات واستخدم زر رفع الفاتورة النهائية لإعادة المحاولة.' },
    'managePi.uploading': { en: 'Uploading the final PI…', ar: 'جارٍ رفع الفاتورة المبدئية النهائية…' },
    'managePi.success': { en: 'Final PI uploaded. The customer now sees the newest version.', ar: 'تم رفع الفاتورة النهائية. يرى العميل الآن أحدث نسخة.' },
    'managePi.failed': { en: 'The PI could not be uploaded.', ar: 'تعذر رفع الفاتورة المبدئية.' },
    'order.pdfOnly': { en: 'Choose a valid PDF file for the final PI.', ar: 'اختر ملف PDF صالحاً للفاتورة الأولية النهائية.' },
    'import.reading': { en: 'Reading and validating the spreadsheet…', ar: 'جارٍ قراءة الجدول والتحقق منه…' },
    'import.writing': { en: 'Creating missing factory batches and importing models…', ar: 'جارٍ إنشاء دفعات المصانع الناقصة واستيراد الطرازات…' },
    'import.success': { en: 'Imported {count} models across {batches} factory batches.', ar: 'تم استيراد {count} طرازاً عبر {batches} دفعات مصنع.' },
    'import.failed': { en: 'The models could not be imported.', ar: 'تعذر استيراد الطرازات.' },
    'import.fileType': { en: 'Choose an XLSX, XLS or CSV file.', ar: 'اختر ملف XLSX أو XLS أو CSV.' },
    'import.libraryMissing': { en: 'The spreadsheet library did not load. Reload the page and try again.', ar: 'لم يتم تحميل مكتبة الجداول. أعد تحميل الصفحة وحاول مرة أخرى.' },
    'import.empty': { en: 'The first worksheet has no model rows to import.', ar: 'لا تحتوي ورقة العمل الأولى على صفوف طرازات للاستيراد.' },
    'import.noSheet': { en: 'The workbook has no readable worksheet.', ar: 'لا يحتوي الملف على ورقة عمل قابلة للقراءة.' },
    'import.factoryRequired': { en: 'Row {row}: factory_order_no is required.', ar: 'الصف {row}: الحقل factory_order_no مطلوب.' },
    'import.modelRequired': { en: 'Row {row}: model is required.', ar: 'الصف {row}: الحقل model مطلوب.' },
    'import.quantityInvalid': { en: 'Row {row}: quantity must be a whole number greater than zero.', ar: 'الصف {row}: يجب أن تكون quantity عدداً صحيحاً أكبر من صفر.' },
    'import.completedInvalid': { en: 'Row {row}: completed_quantity must be a whole number between zero and quantity.', ar: 'الصف {row}: يجب أن تكون completed_quantity عدداً صحيحاً بين صفر وquantity.' },
    'manage.saving': { en: 'Saving the order and model updates…', ar: 'جارٍ حفظ تحديثات الطلب والطرازات…' },
    'manage.success': { en: 'Order status and model progress saved.', ar: 'تم حفظ حالة الطلب وتقدم الطرازات.' },
    'manage.failed': { en: 'The updates could not be saved.', ar: 'تعذر حفظ التحديثات.' },
    'manage.completedInvalid': { en: 'Completed quantity for {model} must be a whole number between zero and {quantity}.', ar: 'يجب أن تكون الكمية المكتملة للطراز {model} عدداً صحيحاً بين صفر و{quantity}.' },
    'progress.publishing': { en: 'Publishing the progress update…', ar: 'جارٍ نشر تحديث التقدم…' },
    'progress.uploading': { en: 'Uploading photo {current} of {total}…', ar: 'جارٍ رفع الصورة {current} من {total}…' },
    'progress.success': { en: 'Progress published successfully with the selected model links and photos.', ar: 'تم نشر التقدم بنجاح مع روابط الطرازات والصور المحددة.' },
    'progress.failed': { en: 'The progress update could not be published.', ar: 'تعذر نشر تحديث التقدم.' },
    'progress.partial': { en: 'The progress record was created, but a later step failed. Check the order before publishing a duplicate update.', ar: 'تم إنشاء سجل التقدم، لكن إحدى الخطوات اللاحقة فشلت. تحقق من الطلب قبل نشر تحديث مكرر.' },
    'progress.imagesOnly': { en: 'Every selected photo must be a browser-recognised image file.', ar: 'يجب أن تكون كل صورة محددة ملف صورة معروفاً للمتصفح.' },
    'progress.titlesRequired': { en: 'Enter both the English and Arabic titles.', ar: 'أدخل العنوانين الإنجليزي والعربي.' },
    'shipment.new': { en: 'New shipment', ar: 'شحنة جديدة' },
    'shipment.fallback': { en: 'Shipment', ar: 'شحنة' },
    'shipment.saving': { en: 'Saving the shipment…', ar: 'جارٍ حفظ الشحنة…' },
    'shipment.success': { en: 'Shipment saved. Blank optional fields remain hidden from customers.', ar: 'تم حفظ الشحنة. تظل الحقول الاختيارية الفارغة مخفية عن العملاء.' },
    'shipment.failed': { en: 'The shipment could not be saved.', ar: 'تعذر حفظ الشحنة.' },
    'storage.files': { en: 'files', ar: 'ملف' },
    'storage.days': { en: ' days', ar: ' يوم' },
    'storage.order': { en: 'Order', ar: 'الطلب' },
    'storage.status': { en: 'Status', ar: 'الحالة' },
    'storage.completed': { en: 'Completed', ar: 'أُكمل' },
    'storage.size': { en: 'Files size', ar: 'حجم الملفات' },
    'storage.actions': { en: 'Actions', ar: 'الإجراءات' },
    'storage.due': { en: 'Ready to clear', ar: 'جاهز للمسح' },
    'activity.when': { en: 'When', ar: 'الوقت' },
    'activity.who': { en: 'Customer and order', ar: 'العميل والطلب' },
    'activity.action': { en: 'Action', ar: 'الإجراء' },
    'activity.detail': { en: 'Detail', ar: 'التفصيل' },
    'activity.sign_in': { en: 'Signed in', ar: 'تسجيل دخول' },
    'activity.order_view': { en: 'Opened order', ar: 'عرض الطلب' },
    'activity.file_open': { en: 'Opened file', ar: 'فتح ملف' },
    'storage.clear': { en: 'Clear files', ar: 'مسح الملفات' },
    'storage.delete': { en: 'Delete order', ar: 'حذف الطلب' },
    'storage.confirmClear': {
      en: 'Delete every photo and PI file of this order? The order number, models, quantities and dates are kept.',
      ar: 'حذف كل صور وملفات هذه الطلب؟ يبقى رقم الطلب والطرازات والكميات والتواريخ.'
    },
    'storage.confirmDelete': {
      en: 'Delete this order completely, including its files, models and progress records? This cannot be undone.',
      ar: 'حذف هذا الطلب بالكامل مع ملفاته وطرازاته وسجلات تقدمه؟ لا يمكن التراجع.'
    },
    'storage.clearDone': { en: 'Files cleared. The order summary is still available.', ar: 'تم مسح الملفات. ملخص الطلب ما زال متاحًا.' },
    'storage.deleteDone': { en: 'Order deleted.', ar: 'تم حذف الطلب.' },
    'storage.failed': { en: 'The cleanup action failed.', ar: 'فشل إجراء التنظيف.' },
    'status_production': { en: 'Production', ar: 'الإنتاج' },
    'status_inspection_pending': { en: 'Inspection pending', ar: 'بانتظار الفحص' },
    'status_inspected': { en: 'Inspected', ar: 'تم الفحص' },
    'status_loaded': { en: 'Loaded', ar: 'تم التحميل' },
    'status_shipping': { en: 'Shipping', ar: 'قيد الشحن' },
    'status_completed': { en: 'Completed', ar: 'مكتمل' },
    'documents.uploading': {
      en: 'Uploading document {current} of {total}…',
      ar: 'جارٍ رفع المستند {current} من {total}…',
      ru: 'Загрузка документа {current} из {total}…'
    },
    'documents.success': {
      en: 'Documents uploaded. They are now available in the customer order and shared progress page.',
      ar: 'تم رفع المستندات. هي الآن متاحة في طلب العميل وصفحة التقدم المشتركة.',
      ru: 'Документы загружены и доступны в заказе клиента и на общей странице прогресса.'
    },
    'documents.failed': { en: 'The documents could not be uploaded.', ar: 'تعذر رفع المستندات.', ru: 'Не удалось загрузить документы.' },
    'documents.invalid': { en: 'Choose at least one PDF or image file.', ar: 'اختر ملف PDF أو صورة واحداً على الأقل.', ru: 'Выберите хотя бы один PDF или изображение.' },
    'share.copied': { en: 'Progress link copied. Send it to your customer.', ar: 'تم نسخ رابط التقدم. أرسله إلى عميلك.', ru: 'Ссылка скопирована. Отправьте её клиенту.' },
    'share.copyFailed': { en: 'Copy failed. Select the link and copy it manually.', ar: 'فشل النسخ. حدد الرابط وانسخه يدوياً.', ru: 'Не удалось скопировать. Выделите ссылку и скопируйте вручную.' },
    'share.missing': { en: 'Run upgrade-2026.sql in Supabase to create the share link.', ar: 'نفّذ upgrade-2026.sql في Supabase لإنشاء رابط المشاركة.', ru: 'Выполните upgrade-2026.sql в Supabase, чтобы создать ссылку.' },
    'claims.select': { en: 'Select a claim', ar: 'اختر المطالبة', ru: 'Выберите заявку' },
    'claims.empty': { en: 'No claims submitted yet', ar: 'لا توجد مطالبات مرسلة بعد', ru: 'Заявок пока нет' },
    'claims.saving': { en: 'Publishing the claim status…', ar: 'جارٍ نشر حالة المطالبة…', ru: 'Публикация статуса заявки…' },
    'claims.success': { en: 'Claim status updated on the shared claim page.', ar: 'تم تحديث حالة المطالبة على صفحة المطالبة المشتركة.', ru: 'Статус заявки обновлён на общей странице.' },
    'claims.failed': { en: 'The claim status could not be updated.', ar: 'تعذر تحديث حالة المطالبة.', ru: 'Не удалось обновить статус заявки.' },
    'payment.saving': { en: 'Saving the payment record…', ar: 'جارٍ حفظ سجل الدفع…', ru: 'Сохранение платежа…' },
    'payment.success': { en: 'Payment record saved. The customer sees it in the order centre and shared progress link.', ar: 'تم حفظ سجل الدفع. يراه العميل في مركز الطلبات ورابط التقدم المشترك.', ru: 'Платёж сохранён. Клиент увидит его в кабинете и по ссылке на прогресс.' },
    'payment.failed': { en: 'The payment record could not be saved.', ar: 'تعذر حفظ سجل الدفع.', ru: 'Не удалось сохранить платёж.' },
    'payment.invalid': { en: 'Enter a payment amount greater than zero.', ar: 'أدخل مبلغ دفع أكبر من صفر.', ru: 'Введите сумму больше нуля.' },
    'payment.delete': { en: 'Delete', ar: 'حذف', ru: 'Удалить' },
    'payment.confirmDelete': { en: 'Delete this payment record?', ar: 'حذف سجل الدفع هذا؟', ru: 'Удалить эту платёжную запись?' },
    'payment.deleted': { en: 'Payment record deleted.', ar: 'تم حذف سجل الدفع.', ru: 'Платёж удалён.' },
    'payment.deleteFailed': { en: 'The payment record could not be deleted.', ar: 'تعذر حذف سجل الدفع.', ru: 'Не удалось удалить платёж.' },
    'payment.colDate': { en: 'Date', ar: 'التاريخ', ru: 'Дата' },
    'payment.colType': { en: 'Type', ar: 'النوع', ru: 'Тип' },
    'payment.colAmount': { en: 'Amount', ar: 'المبلغ', ru: 'Сумма' },
    'payment.colReference': { en: 'Reference', ar: 'المرجع', ru: 'Референс' },
    'payment.colSlip': { en: 'Slip', ar: 'الإيصال', ru: 'Квитанция' },
    'payment.empty': { en: 'No payment records for this order yet.', ar: 'لا توجد سجلات دفع لهذا الطلب بعد.', ru: 'Платежей по этому заказу пока нет.' },
    'payment.deposit': { en: 'Deposit', ar: 'دفعة مقدمة', ru: 'Предоплата' },
    'payment.balance': { en: 'Balance', ar: 'الرصيد', ru: 'Остаток' },
    'payment.other': { en: 'Other', ar: 'أخرى', ru: 'Другое' },
    'payment.openSlip': { en: 'Open slip', ar: 'فتح الإيصال', ru: 'Открыть квитанцию' },
    'page.title': { en: 'Order administration', ar: 'إدارة الطلبات', ru: 'Управление заказами' }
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
    importForm: $('import-form'),
    importOrder: $('import-order'),
    importStatus: $('import-status'),
    templateDownload: $('template-download'),
    orderList: $('order-list'),
    manageEmpty: $('manage-empty'),
    manageForm: $('manage-form'),
    manageTitle: $('manage-order-title'),
    manageCustomer: $('manage-order-customer'),
    manageStatusSelect: $('manage-order-status'),
    manageItems: $('manage-items'),
    manageTableWrap: $('manage-table-wrap'),
    manageNoItems: $('manage-no-items'),
    manageStatus: $('manage-status'),
    managePiFile: $('manage-pi-file'),
    managePiButton: $('manage-pi-button'),
    managePiStatus: $('manage-pi-status'),
    shareLink: $('share-link'),
    copyShareLink: $('copy-share-link'),
    openShareLink: $('open-share-link'),
    shareStatus: $('share-status'),
    documentKind: $('document-kind'),
    documentFiles: $('document-files'),
    documentUpload: $('document-upload'),
    documentStatus: $('document-status'),
    claimForm: $('claim-form'),
    claimId: $('claim-id'),
    claimStatus: $('claim-status-message'),
    paymentKind: $('payment-kind'),
    paymentAmount: $('payment-amount'),
    paymentCurrency: $('payment-currency'),
    paymentDate: $('payment-date'),
    paymentMethod: $('payment-method'),
    paymentReference: $('payment-reference'),
    paymentNote: $('payment-note'),
    paymentSlip: $('payment-slip'),
    paymentAdd: $('payment-add'),
    paymentList: $('payment-list'),
    paymentStatus: $('payment-status'),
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
    batches: [],
    items: [],
    shipments: [],
    claims: [],
    payments: [],
    files: [],
    storageUsage: [],
    activity: [],
    selectedOrderId: null
  };

  const i18n = window.OrderI18n;
  if (i18n && typeof i18n.register === 'function') i18n.register(STRINGS);

  function t(key, vars) {
    return i18n ? i18n.t(key, vars) : key;
  }

  function showStatus(element, type, message) {
    if (!element) return;
    element.className = 'order-alert' + (type === 'error' ? ' order-alert--error' : type === 'loading' ? ' order-alert--neutral' : '');
    element.textContent = message || '';
    element.hidden = !message;
  }

  function hideStatus(element) {
    if (!element) return;
    element.hidden = true;
    element.textContent = '';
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
    return Boolean(file) && /\.pdf$/i.test(file.name) && (!file.type || file.type === 'application/pdf');
  }

  function isImage(file) {
    return Boolean(file) && Boolean(file.type) && file.type.indexOf('image/') === 0;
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

  function addDays(dateString, days) {
    if (!dateString) return '';
    const date = new Date(dateString + 'T00:00:00');
    if (Number.isNaN(date.getTime())) return '';
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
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
    state.files = [];
    state.storageUsage = [];
    state.selectedOrderId = null;
    els.orderList.replaceChildren();
    els.manageItems.replaceChildren();
    els.manageForm.hidden = true;
    els.manageEmpty.hidden = false;
    [els.orderCustomer, els.logoCustomer, els.importOrder, els.progressOrder, els.shipmentOrder, els.progressFactory, els.progressItems, els.shipmentRecord].forEach((select) => select.replaceChildren());
    if (els.claimId) els.claimId.replaceChildren();
    els.sessionEmail.textContent = '';
  }

  async function loadDashboard() {
    if (!state.isAdmin || !state.client) return false;
    const version = state.authVersion;
    state.loading = true;
    els.adminApp.inert = true;
    showStatus(els.dashboardStatus, 'loading', t('data.loading'));

    try {
      const [customers, orders, batches, items, shipments, usage, activity, claims, payments, files] = await Promise.all([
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
        state.client.from('order_files').select('id,order_id,kind,storage_path,original_name')
      ]);
      const failure = [customers, orders, batches, items, shipments, usage, activity].find((result) => result.error);
      if (failure) throw failure.error;
      if (version !== state.authVersion || !state.isAdmin) return false;

      state.customers = customers.data || [];
      state.orders = orders.data || [];
      state.batches = batches.data || [];
      state.items = items.data || [];
      state.shipments = shipments.data || [];
      state.storageUsage = usage.data || [];
      state.activity = activity.data || [];
      state.claims = claims.error ? [] : claims.data || [];
      state.payments = payments.error ? [] : payments.data || [];
      state.files = files.error ? [] : files.data || [];
      if (state.selectedOrderId && !state.orders.some((order) => order.id === state.selectedOrderId)) {
        state.selectedOrderId = null;
      }
      renderAll();
      hideStatus(els.dashboardStatus);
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
    } catch (error) {
      if (version !== state.authVersion) return;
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
    [els.importOrder, els.progressOrder, els.shipmentOrder].forEach((select) => {
      replaceOptions(select, orderOptions, t('common.selectOrder'));
    });
    renderProgressFilters(true);
    renderShipmentRecords();
  }

  function renderOrderList() {
    els.orderList.replaceChildren();
    if (!state.orders.length) {
      els.orderList.append(makeNode('p', 'order-empty', t('common.noOrders')));
      return;
    }
    state.orders.forEach((order) => {
      const button = makeNode('button', 'admin-order-button' + (order.id === state.selectedOrderId ? ' is-active' : ''));
      button.type = 'button';
      button.dataset.orderId = order.id;
      button.setAttribute('aria-pressed', String(order.id === state.selectedOrderId));
      button.append(makeNode('span', 'admin-order-button__number admin-ltr', order.order_number));
      button.append(makeNode('span', 'admin-order-button__customer', customerLabel(order.customer_id)));
      button.append(makeNode('span', 'order-badge order-badge--gold', statusLabel('orderStatus', order.status)));
      els.orderList.append(button);
    });
  }

  function populateItemStatus(select, current) {
    select.replaceChildren();
    ITEM_STATUSES.forEach((status) => select.append(new Option(statusLabel('itemStatus', status), status)));
    setSelectValue(select, current, 'itemStatus');
  }

  function renderManageOrder() {
    const order = state.orders.find((entry) => entry.id === state.selectedOrderId);
    els.manageForm.hidden = !order;
    els.manageEmpty.hidden = Boolean(order);
    els.manageItems.replaceChildren();
    if (!order) return;

    els.manageTitle.textContent = order.order_number;
    els.manageCustomer.textContent = customerLabel(order.customer_id);
    const shareUrl = order.share_token
      ? new URL('track.html?token=' + encodeURIComponent(order.share_token), window.location.href).href
      : '';
    els.shareLink.value = shareUrl;
    els.copyShareLink.disabled = !shareUrl;
    els.openShareLink.hidden = !shareUrl;
    els.openShareLink.href = shareUrl || '#';
    setSelectValue(els.manageStatusSelect, order.status, 'orderStatus');
    const items = state.items.filter((item) => item.order_id === order.id).sort((a, b) => {
      const factoryA = (state.batches.find((batch) => batch.id === a.factory_batch_id) || {}).factory_code || '';
      const factoryB = (state.batches.find((batch) => batch.id === b.factory_batch_id) || {}).factory_code || '';
      return factoryA.localeCompare(factoryB) || String(a.model).localeCompare(String(b.model));
    });

    items.forEach((item) => {
      const row = document.createElement('tr');
      row.dataset.itemId = item.id;
      row.dataset.quantity = String(item.quantity);
      row.dataset.model = item.model;
      const batch = state.batches.find((entry) => entry.id === item.factory_batch_id);
      row.append(makeNode('td', 'admin-model-name admin-ltr', item.model));
      row.append(makeNode('td', 'admin-ltr', batch ? batch.factory_code : ''));
      const quantityCell = makeNode('td', 'admin-model-qty', String(item.quantity) + (item.unit ? ' ' + item.unit : ''));
      row.append(quantityCell);

      const completedCell = document.createElement('td');
      const input = document.createElement('input');
      input.className = 'order-input admin-completed-input';
      input.type = 'number';
      input.min = '0';
      input.max = String(item.quantity);
      input.step = '1';
      input.required = true;
      input.value = item.completed_quantity == null ? '0' : String(item.completed_quantity);
      input.dataset.itemId = item.id;
      input.setAttribute('aria-label', item.model + ' completed quantity');
      completedCell.append(input);
      row.append(completedCell);

      const statusCell = document.createElement('td');
      const select = document.createElement('select');
      select.className = 'order-select admin-item-status';
      select.dataset.itemId = item.id;
      select.setAttribute('aria-label', item.model + ' status');
      populateItemStatus(select, item.status || 'pending');
      statusCell.append(select);
      row.append(statusCell);
      els.manageItems.append(row);
    });

    els.manageTableWrap.hidden = items.length === 0;
    els.manageNoItems.hidden = items.length !== 0;
    els.managePiFile.value = '';
    els.documentFiles.value = '';
    if (els.paymentAmount) {
      els.paymentAmount.value = '';
      els.paymentCurrency.value = order.currency || 'USD';
      els.paymentDate.value = today();
      els.paymentMethod.value = '';
      els.paymentReference.value = '';
      els.paymentNote.value = '';
      els.paymentSlip.value = '';
      hideStatus(els.paymentStatus);
      renderPayments(order.id);
    }
    hideStatus(els.manageStatus);
    hideStatus(els.managePiStatus);
    hideStatus(els.documentStatus);
    if (shareUrl) hideStatus(els.shareStatus);
    else showStatus(els.shareStatus, 'error', t('share.missing'));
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
    ['note_en', 'note_ar', 'note_ru'].forEach((name) => {
      els.claimForm.elements[name].value = claim && claim[name] ? claim[name] : '';
    });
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

  function renderPayments(orderId) {
    if (!els.paymentList) return;
    els.paymentList.replaceChildren();
    const rows = state.payments.filter((payment) => payment.order_id === orderId);
    els.paymentList.hidden = rows.length === 0;
    if (!rows.length) return;

    const table = makeNode('table', 'order-table');
    const thead = makeNode('thead');
    const head = makeNode('tr');
    ['payment.colDate', 'payment.colType', 'payment.colAmount', 'payment.colReference', 'payment.colSlip', 'storage.actions']
      .forEach((key) => head.append(makeNode('th', '', t(key))));
    thead.append(head);
    table.append(thead);

    const body = makeNode('tbody');
    rows.forEach((payment) => {
      const tr = makeNode('tr');
      tr.append(makeNode('td', 'admin-ltr', payment.paid_on || '—'));
      tr.append(makeNode('td', '', paymentLabel(payment.kind)));
      let amount = '—';
      if (payment.amount !== null && payment.amount !== undefined) {
        amount = Number(payment.amount).toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' ' + (payment.currency || '');
      }
      tr.append(makeNode('td', 'admin-ltr', amount.trim()));
      tr.append(makeNode('td', '', [payment.method, payment.reference].filter(Boolean).join(' · ') || '—'));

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
      remove.dataset.paymentDelete = payment.id;
      actions.append(remove);
      tr.append(actions);
      body.append(tr);
    });
    table.append(body);
    els.paymentList.append(table);
  }

  function renderAll() {
    renderOrderChoices();
    renderOrderList();
    renderManageOrder();
    renderClaimChoices();
    renderStorage();
    renderActivity();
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
    setBusy(els.authForm, true);
    showStatus(els.authStatus, 'loading', t('auth.sending'));
    const result = await state.client.auth.signInWithOtp({
      email: email,
      options: { emailRedirectTo: window.location.origin + window.location.pathname }
    });
    setBusy(els.authForm, false);
    if (result.error) {
      showStatus(els.authStatus, 'error', errorWith(t('auth.sendFailed'), result.error));
      return;
    }
    showStatus(els.authStatus, 'success', t('auth.sent'));
    els.authForm.reset();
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

  async function handleOrder(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const file = $('pi-file').files[0];
    if (!isPdf(file)) {
      showStatus(els.orderStatusMessage, 'error', t('order.pdfOnly'));
      return;
    }

    const payload = {
      customer_id: trimmed(els.orderForm, 'customer_id'),
      order_number: trimmed(els.orderForm, 'order_number'),
      client_order_number: nullable(trimmed(els.orderForm, 'client_order_number')),
      pi_number: nullable(trimmed(els.orderForm, 'pi_number')),
      status: trimmed(els.orderForm, 'status') || 'production',
      confirmed_on: nullable(trimmed(els.orderForm, 'confirmed_on')),
      currency: nullable(trimmed(els.orderForm, 'currency')) || 'CNY',
      deposit_percent: numberOrNull(trimmed(els.orderForm, 'deposit_percent')) ?? 30,
      total_amount: numberOrNull(trimmed(els.orderForm, 'total_amount')),
      planned_inspection_on: nullable(trimmed(els.orderForm, 'planned_inspection_on')),
      planned_loading_on: nullable(trimmed(els.orderForm, 'planned_loading_on')),
      notes_en: nullable(trimmed(els.orderForm, 'notes_en')),
      notes_ar: nullable(trimmed(els.orderForm, 'notes_ar'))
    };

    setBusy(els.orderForm, true);
    showStatus(els.orderStatusMessage, 'loading', t('order.creating'));
    let order;
    try {
      const pathToken = crypto.randomUUID();
      const filename = safeFileName(file.name);
      const inserted = await state.client.from('orders').insert(payload).select('id').single();
      if (inserted.error) throw inserted.error;
      order = inserted.data;
      showStatus(els.orderStatusMessage, 'loading', t('order.uploading'));
      const storagePath = order.id + '/pi/' + pathToken + '-' + filename;
      const uploaded = await state.client.storage.from(BUCKET).upload(storagePath, file, {
        cacheControl: '3600',
        contentType: 'application/pdf',
        upsert: false
      });
      if (uploaded.error) throw uploaded.error;
      const fileRecord = await state.client.from('order_files').insert({
        order_id: order.id,
        progress_update_id: null,
        kind: 'pi',
        storage_path: storagePath,
        original_name: file.name,
        mime_type: file.type || 'application/pdf',
        size_bytes: file.size
      });
      if (fileRecord.error) throw fileRecord.error;
    } catch (error) {
      showStatus(els.orderStatusMessage, 'error', errorWith(order ? t('order.piFailed') : t('order.failed'), error));
      if (order) {
        els.orderForm.reset();
        await loadDashboard();
      }
      setBusy(els.orderForm, false);
      return;
    }

    els.orderForm.reset();
    await loadDashboard();
    showStatus(els.orderStatusMessage, 'success', t('order.success'));
    setBusy(els.orderForm, false);
  }

  function downloadTemplate() {
    const header = 'factory_order_no,model,description_en,description_ar,color,wattage,size,quantity,completed_quantity,unit,status';
    const sample = 'GL-A-001,GL-CH101,Crystal chandelier 8 heads,ثريا كريستال 8 رؤوس,Gold,60W,Ø800mm,60,0,pcs,pending';
    const blob = new Blob(['\ufeff' + header + '\r\n' + sample + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aofandisi-order-items-template.csv';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function readImportRows(file) {
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) throw new Error(t('import.fileType'));
    if (!window.XLSX) throw new Error(t('import.libraryMissing'));
    const workbook = window.XLSX.read(await file.arrayBuffer(), { type: 'array' });
    if (!workbook.SheetNames.length) throw new Error(t('import.noSheet'));
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = window.XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });
    const normalized = rows.map((row, index) => {
      const clean = { __row: index + 2 };
      Object.keys(row).forEach((key) => {
        clean[String(key).trim().toLowerCase()] = String(row[key] == null ? '' : row[key]).trim();
      });
      return clean;
    }).filter((row) => Object.keys(row).some((key) => key !== '__row' && row[key] !== ''));
    if (!normalized.length) throw new Error(t('import.empty'));

    return normalized.map((row) => {
      // factory_order_no 是工厂专属订单编号；兼容旧模板里的 factory_code 列名。
      const factoryOrderNo = row.factory_order_no || row.factory_code || '';
      if (!factoryOrderNo) throw new Error(t('import.factoryRequired', { row: row.__row }));
      if (!row.model) throw new Error(t('import.modelRequired', { row: row.__row }));
      const quantity = Number(row.quantity);
      if (row.quantity === '' || !Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(t('import.quantityInvalid', { row: row.__row }));
      }
      const completed = row.completed_quantity === '' ? 0 : Number(row.completed_quantity);
      if (!Number.isInteger(completed) || completed < 0 || completed > quantity) {
        throw new Error(t('import.completedInvalid', { row: row.__row }));
      }
      return {
        factory_code: factoryOrderNo,
        model: row.model,
        description_en: nullable(row.description_en),
        description_ar: nullable(row.description_ar),
        color: nullable(row.color),
        wattage: nullable(row.wattage),
        size_info: nullable(row.size),
        quantity: quantity,
        completed_quantity: completed,
        unit: row.unit || 'pcs',
        status: row.status || 'pending'
      };
    });
  }

  async function handleManagePi() {
    if (!requireAdmin()) return;
    const orderId = state.selectedOrderId;
    const file = els.managePiFile.files[0];
    if (!orderId) return;
    if (!isPdf(file)) {
      showStatus(els.managePiStatus, 'error', t('order.pdfOnly'));
      return;
    }

    els.managePiButton.disabled = true;
    showStatus(els.managePiStatus, 'loading', t('managePi.uploading'));
    try {
      const storagePath = orderId + '/pi/' + crypto.randomUUID() + '-' + safeFileName(file.name);
      const uploaded = await state.client.storage.from(BUCKET).upload(storagePath, file, {
        cacheControl: '3600',
        contentType: 'application/pdf',
        upsert: false
      });
      if (uploaded.error) throw uploaded.error;
      const fileRecord = await state.client.from('order_files').insert({
        order_id: orderId,
        progress_update_id: null,
        kind: 'pi',
        storage_path: storagePath,
        original_name: file.name,
        mime_type: 'application/pdf',
        size_bytes: file.size
      });
      if (fileRecord.error) throw fileRecord.error;
      els.managePiFile.value = '';
      showStatus(els.managePiStatus, 'success', t('managePi.success'));
    } catch (error) {
      showStatus(els.managePiStatus, 'error', errorWith(t('managePi.failed'), error));
    } finally {
      els.managePiButton.disabled = false;
    }
  }

  async function handleImport(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const orderId = els.importOrder.value;
    const file = $('import-file').files[0];
    if (!file) return;
    setBusy(els.importForm, true);
    showStatus(els.importStatus, 'loading', t('import.reading'));

    try {
      const rows = await readImportRows(file);
      showStatus(els.importStatus, 'loading', t('import.writing'));
      const factoryCodes = Array.from(new Set(rows.map((row) => row.factory_code)));
      const batchMap = new Map();
      state.batches.filter((batch) => batch.order_id === orderId).forEach((batch) => {
        batchMap.set(batch.factory_code, batch.id);
      });
      const missing = factoryCodes.filter((code) => !batchMap.has(code)).map((factory_code) => ({
        order_id: orderId,
        factory_code: factory_code
      }));
      if (missing.length) {
        const inserted = await state.client.from('factory_batches').insert(missing).select('id,factory_code');
        if (inserted.error) throw inserted.error;
        (inserted.data || []).forEach((batch) => batchMap.set(batch.factory_code, batch.id));
      }
      const items = rows.map((row) => ({
        order_id: orderId,
        factory_batch_id: batchMap.get(row.factory_code),
        model: row.model,
        description_en: row.description_en,
        description_ar: row.description_ar,
        quantity: row.quantity,
        completed_quantity: row.completed_quantity,
        unit: row.unit,
        status: row.status
      }));
      const insertedItems = await state.client.from('order_items').insert(items);
      if (insertedItems.error) throw insertedItems.error;
      $('import-file').value = '';
      await loadDashboard();
      showStatus(els.importStatus, 'success', t('import.success', { count: rows.length, batches: factoryCodes.length }));
    } catch (error) {
      showStatus(els.importStatus, 'error', errorWith(t('import.failed'), error));
    } finally {
      setBusy(els.importForm, false);
    }
  }

  async function handleManage(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const orderId = state.selectedOrderId;
    if (!orderId) return;
    const rows = Array.from(els.manageItems.querySelectorAll('tr[data-item-id]'));
    const itemUpdates = [];
    for (const row of rows) {
      const input = row.querySelector('.admin-completed-input');
      const select = row.querySelector('.admin-item-status');
      const completed = Number(input.value);
      const quantity = Number(row.dataset.quantity);
      if (!Number.isInteger(completed) || completed < 0 || completed > quantity) {
        showStatus(els.manageStatus, 'error', t('manage.completedInvalid', {
          model: row.dataset.model,
          quantity: row.dataset.quantity
        }));
        input.focus();
        return;
      }
      itemUpdates.push({ id: row.dataset.itemId, completed_quantity: completed, status: select.value });
    }

    setBusy(els.manageForm, true);
    showStatus(els.manageStatus, 'loading', t('manage.saving'));
    try {
      const orderUpdate = await state.client.from('orders').update({ status: els.manageStatusSelect.value }).eq('id', orderId);
      if (orderUpdate.error) throw orderUpdate.error;
      for (const item of itemUpdates) {
        const updated = await state.client.from('order_items').update({
          completed_quantity: item.completed_quantity,
          status: item.status
        }).eq('id', item.id).eq('order_id', orderId);
        if (updated.error) throw updated.error;
      }
      await loadDashboard();
      showStatus(els.manageStatus, 'success', t('manage.success'));
    } catch (error) {
      showStatus(els.manageStatus, 'error', errorWith(t('manage.failed'), error));
    } finally {
      setBusy(els.manageForm, false);
    }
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
    const titleAr = trimmed(els.progressForm, 'title_ar');
    if (!titleEn || !titleAr) {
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
      title_ar: titleAr,
      note_en: nullable(trimmed(els.progressForm, 'note_en')),
      note_ar: nullable(trimmed(els.progressForm, 'note_ar')),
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

  async function handleShareCopy() {
    if (!els.shareLink.value) return;
    let copied = false;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(els.shareLink.value);
      copied = true;
    } catch (_) {
      els.shareLink.focus();
      els.shareLink.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    showStatus(els.shareStatus, copied ? 'success' : 'error', t(copied ? 'share.copied' : 'share.copyFailed'));
  }

  async function handleDocumentUpload() {
    if (!requireAdmin() || !state.selectedOrderId) return;
    const files = Array.from(els.documentFiles.files || []);
    if (!files.length || files.some((file) => !isPdf(file) && !isImage(file))) {
      showStatus(els.documentStatus, 'error', t('documents.invalid'));
      return;
    }
    const kind = els.documentKind.value;
    els.documentUpload.disabled = true;
    try {
      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        showStatus(els.documentStatus, 'loading', t('documents.uploading', {
          current: index + 1,
          total: files.length
        }));
        const filename = safeFileName(file.name);
        const path = state.selectedOrderId + '/' + crypto.randomUUID() + '-' + filename;
        const uploaded = await state.client.storage.from(BUCKET).upload(path, file, {
          contentType: file.type || undefined,
          upsert: false
        });
        if (uploaded.error) throw uploaded.error;
        const record = await state.client.from('order_files').insert({
          order_id: state.selectedOrderId,
          progress_update_id: null,
          kind,
          storage_path: path,
          original_name: file.name,
          mime_type: file.type || null,
          size_bytes: file.size
        });
        if (record.error) throw record.error;
      }
      els.documentFiles.value = '';
      showStatus(els.documentStatus, 'success', t('documents.success'));
    } catch (error) {
      showStatus(els.documentStatus, 'error', errorWith(t('documents.failed'), error));
    } finally {
      els.documentUpload.disabled = false;
    }
  }

  async function handleClaim(event) {
    event.preventDefault();
    if (!requireAdmin()) return;
    const claimId = trimmed(els.claimForm, 'claim_id');
    if (!claimId) return;
    const payload = {
      status: trimmed(els.claimForm, 'status'),
      note_en: nullable(trimmed(els.claimForm, 'note_en')),
      note_ar: nullable(trimmed(els.claimForm, 'note_ar')),
      note_ru: nullable(trimmed(els.claimForm, 'note_ru'))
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

  async function handleAddPayment() {
    if (!requireAdmin() || !state.selectedOrderId) return;
    const order = state.orders.find((entry) => entry.id === state.selectedOrderId);
    const amount = Number(els.paymentAmount.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      showStatus(els.paymentStatus, 'error', t('payment.invalid'));
      els.paymentAmount.focus();
      return;
    }
    const slipFile = els.paymentSlip.files[0];
    if (slipFile && !isPdf(slipFile) && !isImage(slipFile)) {
      showStatus(els.paymentStatus, 'error', t('documents.invalid'));
      return;
    }

    els.paymentAdd.disabled = true;
    showStatus(els.paymentStatus, 'loading', t('payment.saving'));
    try {
      let slipFileId = null;
      if (slipFile) {
        const path = state.selectedOrderId + '/' + crypto.randomUUID() + '-' + safeFileName(slipFile.name);
        const uploaded = await state.client.storage.from(BUCKET).upload(path, slipFile, {
          contentType: slipFile.type || undefined,
          upsert: false
        });
        if (uploaded.error) throw uploaded.error;
        const fileRecord = await state.client.from('order_files').insert({
          order_id: state.selectedOrderId,
          progress_update_id: null,
          kind: 'payment',
          storage_path: path,
          original_name: slipFile.name,
          mime_type: slipFile.type || null,
          size_bytes: slipFile.size
        }).select('id').single();
        if (fileRecord.error) throw fileRecord.error;
        slipFileId = fileRecord.data.id;
      }

      const note = els.paymentNote.value.trim() || null;
      const currency = (els.paymentCurrency.value.trim() || order.currency || 'USD').toUpperCase();
      const inserted = await state.client.from('order_payments').insert({
        order_id: state.selectedOrderId,
        kind: els.paymentKind.value,
        amount,
        currency,
        paid_on: els.paymentDate.value || null,
        method: els.paymentMethod.value.trim() || null,
        reference: els.paymentReference.value.trim() || null,
        note_en: note,
        slip_file_id: slipFileId
      });
      if (inserted.error) throw inserted.error;

      showStatus(els.paymentStatus, 'success', t('payment.success'));
      await loadDashboard();
    } catch (error) {
      showStatus(els.paymentStatus, 'error', errorWith(t('payment.failed'), error));
    } finally {
      els.paymentAdd.disabled = false;
    }
  }

  async function handlePaymentAction(event) {
    const button = event.target.closest('button[data-payment-delete]');
    if (!button || !requireAdmin()) return;
    if (!window.confirm(t('payment.confirmDelete'))) return;
    button.disabled = true;
    const result = await state.client.from('order_payments').delete().eq('id', button.dataset.paymentDelete);
    if (result.error) {
      showStatus(els.paymentStatus, 'error', errorWith(t('payment.deleteFailed'), result.error));
      button.disabled = false;
      return;
    }
    await loadDashboard();
    showStatus(els.paymentStatus, 'success', t('payment.deleted'));
  }

  function bindEvents() {
    els.authForm.addEventListener('submit', handleLogin);
    els.headerSignout.addEventListener('click', signOut);
    els.authSignout.addEventListener('click', signOut);
    els.customerForm.addEventListener('submit', handleCustomer);
    els.logoForm.addEventListener('submit', handleLogo);
    els.orderForm.addEventListener('submit', handleOrder);
    els.orderForm.elements.confirmed_on.addEventListener('change', () => {
      const inspection = addDays(els.orderForm.elements.confirmed_on.value, 35);
      if (inspection) els.orderForm.elements.planned_inspection_on.value = inspection;
      const loading = addDays(inspection, 4);
      if (loading) els.orderForm.elements.planned_loading_on.value = loading;
    });
    els.orderForm.elements.planned_inspection_on.addEventListener('change', () => {
      const loading = addDays(els.orderForm.elements.planned_inspection_on.value, 4);
      if (loading) els.orderForm.elements.planned_loading_on.value = loading;
    });
    els.importForm.addEventListener('submit', handleImport);
    els.templateDownload.addEventListener('click', downloadTemplate);
    els.manageForm.addEventListener('submit', handleManage);
    els.managePiButton.addEventListener('click', handleManagePi);
    els.copyShareLink.addEventListener('click', handleShareCopy);
    els.documentUpload.addEventListener('click', handleDocumentUpload);
    els.claimForm.addEventListener('submit', handleClaim);
    els.claimId.addEventListener('change', fillClaimForm);
    els.paymentAdd.addEventListener('click', handleAddPayment);
    els.paymentList.addEventListener('click', handlePaymentAction);
    els.progressForm.addEventListener('submit', handleProgress);
    els.shipmentForm.addEventListener('submit', handleShipment);

    els.orderList.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-order-id]');
      if (!button || !requireAdmin()) return;
      state.selectedOrderId = button.dataset.orderId;
      renderOrderList();
      renderManageOrder();
    });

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

  function handleLanguageChange() {
    if (i18n) i18n.apply(document);
    document.title = t('page.title') + ' — AOFANDISI';
    if (!state.isAdmin) return;
    renderOrderChoices();
    renderOrderList();
    if (state.selectedOrderId) renderPayments(state.selectedOrderId);
    els.manageItems.querySelectorAll('.admin-item-status').forEach((select) => {
      const value = select.value;
      populateItemStatus(select, value);
    });
  }

  function init() {
    bindEvents();
    els.progressDate.value = today();
    if (i18n) {
      i18n.apply(document);
      i18n.onChange(handleLanguageChange);
    }
    document.title = t('page.title') + ' — AOFANDISI';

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
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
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
    refreshAccess();
  }

  init();
})();
