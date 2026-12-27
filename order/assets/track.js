(() => {
  'use strict';

  const FILE_BUCKET = 'order-files';
  const REFRESH_INTERVAL = 60000;
  const i18n = window.OrderI18n;

  const dictionary = {
    en: {
      loadingLatest: 'Loading latest order data…',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      refreshingLatest: 'Refreshing the latest published data…',
      lastRefreshed: 'Last refreshed {date}',
      loadFailedStatus: 'The latest data could not be loaded.',
      refreshFailed: 'We could not refresh the order. The last successfully loaded information is still shown; please try again.',
      copied: 'Sharing link copied.',
      copyFailed: 'The link could not be copied automatically. Please copy the URL from your browser address bar.',
      notAvailable: 'Not available',
      sharedOrder: 'Shared order',
      orderOverview: 'Order overview',
      companyName: 'Customer company',
      clientReference: 'Client PO / reference',
      orderNumber: 'Order number',
      piNumber: 'PI number',
      confirmedDate: 'Confirmed on',
      awaitingConfirmation: 'Awaiting confirmation',
      paymentRatio: 'Payment ratio',
      paymentRatioValue: '{deposit}% deposit · {balance}% balance',
      orderTotal: 'Order total',
      incoterm: 'Incoterm',
      plannedInspection: 'Planned inspection',
      plannedLoading: 'Planned loading',
      factoryItems: 'Factory quantities & completion',
      factoryItemsDescription: 'Models are grouped by factory order number. Completed quantities reflect the latest published production data.',
      unassignedBatch: 'Unassigned batch',
      batchTotals: '{completed} completed of {quantity}',
      model: 'Model',
      description: 'Description',
      orderedQuantity: 'Ordered quantity',
      completedQuantity: 'Completed',
      itemStatus: 'Status',
      noItems: 'No models or quantities have been added to this order yet.',
      completionFor: 'Completion for {model}',
      timelineTitle: 'Latest order progress',
      timelineDescription: 'Newest published updates appear first, with related models, photos and attachments.',
      noUpdates: 'No production, inspection or loading updates have been published yet.',
      relatedModels: 'Related models',
      updateFallback: 'Order progress update',
      photo: 'Progress photo',
      openPhoto: 'Open photo in a new window: {name}',
      attachment: 'Attachment',
      openAttachment: 'Open attachment in a new window: {name}',
      fileUnavailable: 'This file is temporarily unavailable. Refresh the page to try again.',
      file: 'FILE',
      documentsTitle: 'Document centre',
      documentsDescription: 'PI, packing list (PL), B/L, QC, inspection and other order documents are collected here.',
      noDocuments: 'Documents will appear here as they are uploaded.',
      kind_pi: 'PI',
      kind_packing_list: 'PL · Packing list',
      kind_bl: 'B/L · Bill of lading',
      kind_qc: 'QC report',
      kind_inspection: 'Inspection report',
      kind_other: 'Other order document',
      paymentsTitle: 'Payment records',
      paymentsDescription: 'Deposit, balance and other payments recorded for this order, with the bank slips.',
      paymentsPaid: 'Recorded payments',
      paymentsRemaining: 'Balance still due',
      noPayments: 'No payment records have been added yet.',
      paymentDate: 'Date',
      paymentType: 'Type',
      paymentAmount: 'Amount',
      paymentReference: 'Reference',
      paymentSlip: 'Bank slip',
      paymentOpenSlip: 'Open slip',
      paymentDeposit: 'Deposit',
      paymentBalance: 'Balance',
      paymentOther: 'Other payment',
      billTitle: 'Factory payment breakdown',
      billDescription: 'Customer-facing amount and deposit / balance payments per factory. Some payments may be made directly to the factory.',
      billFactory: 'Factory',
      billAmount: 'Customer amount',
      billPaid: 'Paid',
      billOutstanding: 'Remaining',
      billProgress: 'Production completed',
      billProgressValue: '{completed} / {quantity} completed · {percent}%',
      billNoPayments: 'No payments recorded for this factory yet.',
      billMethod: 'Method',
      billTotalAmount: 'Total customer amount',
      shipmentsTitle: 'Shipment details',
      shipmentsDescription: 'Latest carrier schedule, container and tracking information for this order.',
      noShipments: 'Shipment details will appear here after booking is confirmed.',
      shipment: 'Shipment',
      voyage: 'Voyage',
      containerNo: 'Container no.',
      blNo: 'B/L no.',
      etd: 'ETD',
      eta: 'ETA',
      currentLocation: 'Current location',
      lastUpdated: 'Last updated {date}',
      trackShipment: 'Track with carrier',
      stage_pi_confirmed: 'PI confirmed',
      stage_day15: 'Day 15 · Material check',
      stage_inspection: 'Final inspection',
      stage_loading: 'Container loading',
      stage_shipment: 'Shipment',
      stage_quality_control: 'Quality control',
      stage_production: 'Production',
      stage_other: 'Order update',
      status_pending: 'Pending',
      status_confirmed: 'Confirmed',
      status_in_production: 'In production',
      status_production: 'Production',
      status_inspection: 'Inspection',
      status_inspection_pending: 'Inspection pending',
      status_inspected: 'Inspected',
      status_materials_ready: 'Materials ready',
      status_assembly: 'Assembly',
      status_testing: 'Testing',
      status_packing: 'Packing',
      status_delayed: 'Delayed',
      status_ready: 'Ready',
      status_loading: 'Loading',
      status_loaded: 'Loaded',
      status_shipping: 'Shipping',
      status_booked: 'Booked',
      status_arrived: 'Arrived',
      status_shipped: 'Shipped',
      status_in_transit: 'In transit',
      status_delivered: 'Delivered',
      status_completed: 'Completed',
      status_cancelled: 'Cancelled',
      status_on_hold: 'On hold',
      status_draft: 'Draft'
    },
    ar: {
      loadingLatest: 'جارٍ تحميل أحدث بيانات الطلب…',
      refresh: 'تحديث',
      refreshing: 'جارٍ التحديث…',
      refreshingLatest: 'جارٍ تحديث أحدث البيانات المنشورة…',
      lastRefreshed: 'آخر تحديث {date}',
      loadFailedStatus: 'تعذر تحميل أحدث البيانات.',
      refreshFailed: 'تعذر تحديث الطلب. لا تزال آخر معلومات تم تحميلها بنجاح ظاهرة؛ يرجى المحاولة مرة أخرى.',
      copied: 'تم نسخ رابط المشاركة.',
      copyFailed: 'تعذر نسخ الرابط تلقائياً. يرجى نسخ العنوان من شريط عنوان المتصفح.',
      notAvailable: 'غير متاح',
      sharedOrder: 'طلب مشترك',
      orderOverview: 'نظرة عامة على الطلب',
      companyName: 'شركة العميل',
      clientReference: 'أمر شراء العميل / المرجع',
      orderNumber: 'رقم الطلب',
      piNumber: 'رقم الفاتورة المبدئية',
      confirmedDate: 'تاريخ التأكيد',
      awaitingConfirmation: 'بانتظار التأكيد',
      paymentRatio: 'نسبة الدفع',
      paymentRatioValue: 'دفعة مقدمة {deposit}% · رصيد {balance}%',
      orderTotal: 'إجمالي الطلب',
      incoterm: 'شرط التسليم',
      plannedInspection: 'الفحص المخطط',
      plannedLoading: 'التحميل المخطط',
      factoryItems: 'كميات المصنع والإنجاز',
      factoryItemsDescription: 'الموديلات مجمعة حسب رقم طلب المصنع، وتعكس الكميات المنجزة أحدث بيانات الإنتاج المنشورة.',
      unassignedBatch: 'دفعة غير محددة',
      batchTotals: 'تم إنجاز {completed} من {quantity}',
      model: 'الموديل',
      description: 'الوصف',
      orderedQuantity: 'الكمية المطلوبة',
      completedQuantity: 'المنجز',
      itemStatus: 'الحالة',
      noItems: 'لم تتم إضافة موديلات أو كميات إلى هذا الطلب بعد.',
      completionFor: 'نسبة إنجاز {model}',
      timelineTitle: 'أحدث تقدم للطلب',
      timelineDescription: 'تظهر أحدث التحديثات المنشورة أولاً، مع الموديلات المرتبطة والصور والمرفقات.',
      noUpdates: 'لم يتم نشر تحديثات الإنتاج أو الفحص أو التحميل بعد.',
      relatedModels: 'الموديلات المرتبطة',
      updateFallback: 'تحديث تقدم الطلب',
      photo: 'صورة التقدم',
      openPhoto: 'فتح الصورة في نافذة جديدة: {name}',
      attachment: 'مرفق',
      openAttachment: 'فتح المرفق في نافذة جديدة: {name}',
      fileUnavailable: 'هذا الملف غير متاح مؤقتاً. حدّث الصفحة للمحاولة مرة أخرى.',
      file: 'ملف',
      documentsTitle: 'مركز المستندات',
      documentsDescription: 'تجمع هنا الفاتورة المبدئية وقائمة التعبئة وبوليصة الشحن وتقارير الجودة والفحص ومستندات الطلب الأخرى.',
      noDocuments: 'ستظهر المستندات هنا فور رفعها.',
      kind_pi: 'الفاتورة المبدئية PI',
      kind_packing_list: 'PL · قائمة التعبئة',
      kind_bl: 'B/L · بوليصة الشحن',
      kind_qc: 'تقرير مراقبة الجودة',
      kind_inspection: 'تقرير الفحص',
      kind_other: 'مستند آخر للطلب',
      paymentsTitle: 'سجلات الدفع',
      paymentsDescription: 'الدفعة المقدمة والرصيد والمدفوعات الأخرى المسجلة لهذا الطلب، مع الإيصالات البنكية.',
      paymentsPaid: 'المدفوعات المسجلة',
      paymentsRemaining: 'الرصيد المتبقي',
      noPayments: 'لم تتم إضافة سجلات دفع بعد.',
      paymentDate: 'التاريخ',
      paymentType: 'النوع',
      paymentAmount: 'المبلغ',
      paymentReference: 'المرجع',
      paymentSlip: 'الإيصال البنكي',
      paymentOpenSlip: 'فتح الإيصال',
      paymentDeposit: 'دفعة مقدمة',
      paymentBalance: 'الرصيد',
      paymentOther: 'دفعة أخرى',
      billTitle: 'تفاصيل مدفوعات المصانع',
      billDescription: 'المبلغ المتفق عليه مع العميل ومدفوعات الدفعة المقدمة والرصيد لكل مصنع. قد تُدفع بعض المبالغ مباشرة إلى المصنع.',
      billFactory: 'المصنع',
      billAmount: 'مبلغ العميل',
      billPaid: 'المدفوع',
      billOutstanding: 'المتبقي',
      billProgress: 'إنجاز الإنتاج',
      billProgressValue: 'تم إنجاز {completed} من {quantity} · {percent}%',
      billNoPayments: 'لا توجد مدفوعات مسجلة لهذا المصنع بعد.',
      billMethod: 'طريقة الدفع',
      billTotalAmount: 'إجمالي مبلغ العميل',
      shipmentsTitle: 'تفاصيل الشحنة',
      shipmentsDescription: 'أحدث جدول لشركة الشحن ومعلومات الحاوية والتتبع لهذا الطلب.',
      noShipments: 'ستظهر تفاصيل الشحنة هنا بعد تأكيد الحجز.',
      shipment: 'الشحنة',
      voyage: 'الرحلة',
      containerNo: 'رقم الحاوية',
      blNo: 'رقم بوليصة الشحن',
      etd: 'تاريخ المغادرة المتوقع',
      eta: 'تاريخ الوصول المتوقع',
      currentLocation: 'الموقع الحالي',
      lastUpdated: 'آخر تحديث {date}',
      trackShipment: 'التتبع عبر شركة الشحن',
      stage_pi_confirmed: 'تأكيد الفاتورة المبدئية',
      stage_day15: 'اليوم 15 · فحص المواد',
      stage_inspection: 'الفحص النهائي',
      stage_loading: 'التحميل في الحاوية',
      stage_shipment: 'الشحن',
      stage_quality_control: 'مراقبة الجودة',
      stage_production: 'الإنتاج',
      stage_other: 'تحديث الطلب',
      status_pending: 'قيد الانتظار',
      status_confirmed: 'مؤكد',
      status_in_production: 'قيد الإنتاج',
      status_production: 'الإنتاج',
      status_inspection: 'الفحص',
      status_inspection_pending: 'بانتظار الفحص',
      status_inspected: 'تم الفحص',
      status_materials_ready: 'المواد جاهزة',
      status_assembly: 'التجميع',
      status_testing: 'الاختبار',
      status_packing: 'التغليف',
      status_delayed: 'متأخر',
      status_ready: 'جاهز',
      status_loading: 'التحميل',
      status_loaded: 'تم التحميل',
      status_shipping: 'قيد الشحن',
      status_booked: 'تم الحجز',
      status_arrived: 'وصلت',
      status_shipped: 'تم الشحن',
      status_in_transit: 'في الطريق',
      status_delivered: 'تم التسليم',
      status_completed: 'مكتمل',
      status_cancelled: 'ملغي',
      status_on_hold: 'معلق',
      status_draft: 'مسودة'
    },
    ru: {
      loadingLatest: 'Загрузка актуальных данных заказа…',
      refresh: 'Обновить',
      refreshing: 'Обновление…',
      refreshingLatest: 'Обновляем последние опубликованные данные…',
      lastRefreshed: 'Последнее обновление: {date}',
      loadFailedStatus: 'Не удалось загрузить актуальные данные.',
      refreshFailed: 'Не удалось обновить заказ. Показаны последние успешно загруженные данные; повторите попытку.',
      copied: 'Ссылка на заказ скопирована.',
      copyFailed: 'Не удалось автоматически скопировать ссылку. Скопируйте URL из адресной строки браузера.',
      notAvailable: 'Недоступно',
      sharedOrder: 'Заказ',
      orderOverview: 'Обзор заказа',
      companyName: 'Компания клиента',
      clientReference: 'PO клиента / ссылка',
      orderNumber: 'Номер заказа',
      piNumber: 'Номер PI',
      confirmedDate: 'Дата подтверждения',
      awaitingConfirmation: 'Ожидает подтверждения',
      paymentRatio: 'Условия оплаты',
      paymentRatioValue: '{deposit}% предоплата · {balance}% остаток',
      orderTotal: 'Сумма заказа',
      incoterm: 'Инкотермс',
      plannedInspection: 'Планируемая инспекция',
      plannedLoading: 'Планируемая погрузка',
      factoryItems: 'Количество по фабрикам и готовность',
      factoryItemsDescription: 'Модели сгруппированы по номеру заказа фабрики. Готовое количество соответствует последним опубликованным данным.',
      unassignedBatch: 'Незакреплённая партия',
      batchTotals: 'Готово {completed} из {quantity}',
      model: 'Модель',
      description: 'Описание',
      orderedQuantity: 'Заказанное количество',
      completedQuantity: 'Завершено',
      itemStatus: 'Статус',
      noItems: 'В этот заказ пока не добавлены модели и количества.',
      completionFor: 'Готовность {model}',
      timelineTitle: 'Последний прогресс заказа',
      timelineDescription: 'Сначала показаны новые опубликованные обновления, связанные модели, фотографии и вложения.',
      noUpdates: 'Обновлений по производству, инспекции и погрузке пока нет.',
      relatedModels: 'Связанные модели',
      updateFallback: 'Обновление по заказу',
      photo: 'Фото хода работ',
      openPhoto: 'Открыть фото в новом окне: {name}',
      attachment: 'Вложение',
      openAttachment: 'Открыть вложение в новом окне: {name}',
      fileUnavailable: 'Файл временно недоступен. Обновите страницу и повторите попытку.',
      file: 'ФАЙЛ',
      documentsTitle: 'Центр документов',
      documentsDescription: 'Здесь собраны PI, упаковочный лист (PL), B/L, QC, инспекционные и другие документы заказа.',
      noDocuments: 'Документы появятся здесь после загрузки.',
      kind_pi: 'PI',
      kind_packing_list: 'PL · Упаковочный лист',
      kind_bl: 'B/L · Коносамент',
      kind_qc: 'Отчёт QC',
      kind_inspection: 'Отчёт инспекции',
      kind_other: 'Другой документ заказа',
      paymentsTitle: 'Платежи',
      paymentsDescription: 'Предоплата, остаток и другие платежи по заказу с банковскими квитанциями.',
      paymentsPaid: 'Учтённые платежи',
      paymentsRemaining: 'Остаток к оплате',
      noPayments: 'Платежи пока не добавлены.',
      paymentDate: 'Дата',
      paymentType: 'Тип',
      paymentAmount: 'Сумма',
      paymentReference: 'Референс',
      paymentSlip: 'Квитанция',
      paymentOpenSlip: 'Открыть квитанцию',
      paymentDeposit: 'Предоплата',
      paymentBalance: 'Остаток',
      paymentOther: 'Другой платёж',
      billTitle: 'Платежи по фабрикам',
      billDescription: 'Согласованная с клиентом сумма и платежи (предоплата/остаток) по каждой фабрике. Часть платежей может быть перечислена напрямую фабрике.',
      billFactory: 'Фабрика',
      billAmount: 'Сумма для клиента',
      billPaid: 'Оплачено',
      billOutstanding: 'Остаток',
      billProgress: 'Готовность производства',
      billProgressValue: 'Выполнено {completed} из {quantity} · {percent}%',
      billNoPayments: 'По этой фабрике платежи пока не записаны.',
      billMethod: 'Способ',
      billTotalAmount: 'Общая сумма для клиента',
      shipmentsTitle: 'Данные об отгрузке',
      shipmentsDescription: 'Актуальное расписание перевозчика, данные контейнеров и отслеживание по этому заказу.',
      noShipments: 'Данные об отгрузке появятся здесь после подтверждения букинга.',
      shipment: 'Отгрузка',
      voyage: 'Рейс',
      containerNo: '№ контейнера',
      blNo: '№ B/L',
      etd: 'ETD',
      eta: 'ETA',
      currentLocation: 'Текущее положение',
      lastUpdated: 'Обновлено: {date}',
      trackShipment: 'Отследить у перевозчика',
      stage_pi_confirmed: 'PI подтверждён',
      stage_day15: 'День 15 · Проверка материалов',
      stage_inspection: 'Финальная инспекция',
      stage_loading: 'Загрузка контейнера',
      stage_shipment: 'Отгрузка',
      stage_quality_control: 'Контроль качества',
      stage_production: 'Производство',
      stage_other: 'Обновление заказа',
      status_pending: 'Ожидает',
      status_confirmed: 'Подтверждён',
      status_in_production: 'В производстве',
      status_production: 'Производство',
      status_inspection: 'Инспекция',
      status_inspection_pending: 'Ожидает инспекции',
      status_inspected: 'Проверено',
      status_materials_ready: 'Материалы готовы',
      status_assembly: 'Сборка',
      status_testing: 'Тестирование',
      status_packing: 'Упаковка',
      status_delayed: 'Задержка',
      status_ready: 'Готово',
      status_loading: 'Погрузка',
      status_loaded: 'Погружено',
      status_shipping: 'Отгрузка',
      status_booked: 'Забронировано',
      status_arrived: 'Прибыло',
      status_shipped: 'Отгружено',
      status_in_transit: 'В пути',
      status_delivered: 'Доставлено',
      status_completed: 'Завершено',
      status_cancelled: 'Отменён',
      status_on_hold: 'Приостановлен',
      status_draft: 'Черновик'
    }
  };

  Object.keys(dictionary).forEach((language) => i18n.register(language, dictionary[language]));

  const ui = {
    loading: document.getElementById('loadingView'),
    invalid: document.getElementById('invalidView'),
    error: document.getElementById('errorView'),
    detail: document.getElementById('orderDetail'),
    notice: document.getElementById('trackNotice'),
    refreshStatus: document.getElementById('refreshStatus'),
    copy: document.getElementById('copyLinkButton'),
    print: document.getElementById('printButton'),
    refresh: document.getElementById('refreshButton'),
    retry: document.getElementById('retryButton')
  };

  const state = {
    client: null,
    token: '',
    detail: null,
    view: 'loading',
    loading: false,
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

  function formatDate(value, includeTime = false) {
    const date = parseDate(value);
    if (!date) return value ? String(value) : t('notAvailable');
    const options = includeTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' };
    try {
      return new Intl.DateTimeFormat(locale(), options).format(date);
    } catch (_) {
      return String(value);
    }
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === '') return t('notAvailable');
    const number = Number(value);
    if (!Number.isFinite(number)) return String(value);
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: 3 }).format(number);
  }

  function formatAmount(value, currency) {
    if (value === null || value === undefined || value === '') return t('notAvailable');
    const number = Number(value);
    if (!Number.isFinite(number)) return `${String(value)}${currency ? ` ${String(currency)}` : ''}`;
    if (currency) {
      try {
        return new Intl.NumberFormat(locale(), {
          style: 'currency',
          currency: String(currency).toUpperCase(),
          currencyDisplay: 'code',
          maximumFractionDigits: 2
        }).format(number);
      } catch (_) {
        return `${formatNumber(number)} ${String(currency)}`;
      }
    }
    return formatNumber(number);
  }

  function normalise(value) {
    return String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  }

  function translatedStatus(value) {
    const key = `status_${normalise(value)}`;
    return value && dictionary.en[key] ? t(key) : value || t('notAvailable');
  }

  function statusPill(value) {
    const safeClass = normalise(value).replace(/[^a-z0-9_]/g, '');
    return node('span', `status-pill${safeClass ? ` status-pill--${safeClass}` : ''}`, translatedStatus(value));
  }

  function translatedStage(value) {
    const key = `stage_${normalise(value)}`;
    return value && dictionary.en[key] ? t(key) : value || t('updateFallback');
  }

  function stageTag(value) {
    const safeClass = normalise(value).replace(/[^a-z0-9_]/g, '');
    return node('span', `stage-tag${safeClass ? ` stage-tag--${safeClass}` : ''}`, translatedStage(value));
  }

  function localised(record, field) {
    if (!record) return '';
    const current = lang();
    return record[`${field}_${current}`] || record[`${field}_en`] || record[`${field}_ar`] || '';
  }

  function safeExternalUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(String(value));
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch (_) {
      return null;
    }
  }

  function publicFileUrl(file) {
    if (!state.client || !file || !file.storage_path) return null;
    try {
      const result = state.client.storage.from(FILE_BUCKET).getPublicUrl(file.storage_path);
      return safeExternalUrl(result.data && result.data.publicUrl);
    } catch (_) {
      return null;
    }
  }

  function addDays(dateString, days) {
    const date = parseDate(dateString);
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateString || ''))) return '';
    date.setDate(date.getDate() + days);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function plannedInspection(order) {
    return order.planned_inspection_on || addDays(order.confirmed_on, 35);
  }

  function plannedLoading(order) {
    const inspection = plannedInspection(order);
    return order.planned_loading_on || (inspection ? addDays(inspection, 4) : '');
  }

  function paymentRatio(order) {
    if (order.deposit_percent === null || order.deposit_percent === undefined || order.deposit_percent === '') {
      return t('notAvailable');
    }
    const deposit = Number(order.deposit_percent);
    if (!Number.isFinite(deposit) || deposit < 0 || deposit > 100) return t('notAvailable');
    return t('paymentRatioValue', {
      deposit: formatNumber(deposit),
      balance: formatNumber(100 - deposit)
    });
  }

  function fact(label, value) {
    const wrapper = node('div', 'detail-fact');
    append(wrapper, node('dt', '', label), node('dd', '', value || t('notAvailable')));
    return wrapper;
  }

  function renderOverview(detail) {
    const order = detail.order;
    const section = node('section', 'detail-overview');
    const head = node('header', 'detail-overview__head');
    const heading = node('div');
    const titleRow = node('div', 'detail-title-row');
    const title = order.order_number || order.client_order_number || t('sharedOrder');
    append(titleRow, node('h2', '', title), statusPill(order.status));

    const logoUrl = safeExternalUrl(order.logo_url);
    const logo = logoUrl ? node('img', 'detail-logo') : null;
    if (logo) {
      logo.src = logoUrl;
      logo.alt = order.company_name || '';
      logo.loading = 'lazy';
      logo.decoding = 'async';
    }

    append(heading,
      node('p', 'detail-kicker', t('orderOverview')),
      logo,
      titleRow,
      order.company_name ? node('p', 'detail-client', order.company_name) : null
    );
    head.appendChild(heading);

    const inspection = plannedInspection(order);
    const loading = plannedLoading(order);
    const facts = node('dl', 'detail-facts');
    append(facts,
      fact(t('companyName'), order.company_name),
      fact(t('clientReference'), order.client_order_number),
      fact(t('orderNumber'), order.order_number),
      fact(t('piNumber'), order.pi_number),
      fact(t('confirmedDate'), order.confirmed_on ? formatDate(order.confirmed_on) : t('awaitingConfirmation')),
      fact(t('paymentRatio'), paymentRatio(order)),
      fact(t('orderTotal'), formatAmount(order.total_amount, order.currency)),
      fact(t('incoterm'), order.incoterm),
      fact(t('plannedInspection'), inspection ? formatDate(inspection) : ''),
      fact(t('plannedLoading'), loading ? formatDate(loading) : '')
    );
    append(section, head, facts);
    return section;
  }

  function factoryLabel(batch) {
    return batch && batch.factory_code ? String(batch.factory_code) : t('unassignedBatch');
  }

  function quantityWithUnit(quantity, unit) {
    const value = node('span', 'quantity-value');
    value.appendChild(document.createTextNode(formatNumber(quantity)));
    if (unit) append(value, document.createTextNode(' '), node('small', '', unit));
    return value;
  }

  function completionCell(item) {
    const cell = node('td', 'completion-cell');
    const completedValue = item.completed_quantity === null || item.completed_quantity === undefined ? 0 : item.completed_quantity;
    cell.appendChild(node('span', 'completion-value', formatNumber(completedValue)));
    const quantity = Number(item.quantity);
    const completed = Number(completedValue);
    if (Number.isFinite(quantity) && quantity > 0 && Number.isFinite(completed)) {
      const percentage = Math.max(0, Math.min(100, (completed / quantity) * 100));
      const track = node('div', 'completion-track');
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', t('completionFor', { model: item.model || t('model') }));
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');
      track.setAttribute('aria-valuenow', String(Math.round(percentage)));
      const bar = node('span');
      bar.style.width = `${percentage}%`;
      track.appendChild(bar);
      cell.appendChild(track);
    }
    return cell;
  }

  function itemSpecs(item) {
    const values = [item.color, item.wattage, item.size_info].filter((value) => value && String(value).trim());
    if (!values.length) return null;
    const list = node('span', 'item-specs');
    values.forEach((value) => list.appendChild(node('span', 'item-spec', String(value))));
    return list;
  }

  function itemRow(item) {
    const row = node('tr');
    const description = node('td', 'item-description');
    append(description,
      node('span', '', localised(item, 'description') || t('notAvailable')),
      itemSpecs(item)
    );
    append(row, node('td', 'item-model', item.model || t('notAvailable')), description);
    const ordered = node('td');
    ordered.appendChild(quantityWithUnit(item.quantity, item.unit));
    row.appendChild(ordered);
    row.appendChild(completionCell(item));
    const status = node('td');
    status.appendChild(statusPill(item.status));
    row.appendChild(status);
    return row;
  }

  function factoryGroup(batch, items) {
    const section = node('section', 'factory-group');
    const head = node('header', 'factory-group__head');
    const total = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const completed = items.reduce((sum, item) => sum + (Number(item.completed_quantity) || 0), 0);
    append(head,
      node('h3', 'factory-code', factoryLabel(batch)),
      node('span', 'factory-totals', t('batchTotals', {
        completed: formatNumber(completed),
        quantity: formatNumber(total)
      }))
    );

    const tableWrap = node('div', 'items-table-wrap');
    const table = node('table', 'items-table');
    const caption = node('caption', 'customer-sr-only', factoryLabel(batch));
    const thead = node('thead');
    const headerRow = node('tr');
    [t('model'), t('description'), t('orderedQuantity'), t('completedQuantity'), t('itemStatus')]
      .forEach((label) => headerRow.appendChild(node('th', '', label)));
    thead.appendChild(headerRow);
    const tbody = node('tbody');
    items.forEach((item) => tbody.appendChild(itemRow(item)));
    append(table, caption, thead, tbody);
    tableWrap.appendChild(table);
    append(section, head, tableWrap);
    return section;
  }

  function sectionHeading(title, description) {
    const header = node('header', 'detail-section__head');
    append(header, node('h2', '', title), description ? node('p', '', description) : null);
    return header;
  }

  function renderItems(detail) {
    const section = node('section', 'detail-section');
    section.appendChild(sectionHeading(t('factoryItems'), t('factoryItemsDescription')));
    if (!detail.items.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noItems')));
      return section;
    }

    const groups = node('div', 'factory-groups');
    const knownBatchIds = new Set(detail.batches.map((batch) => String(batch.id)));
    detail.batches.forEach((batch) => {
      const items = detail.items.filter((item) => String(item.factory_batch_id) === String(batch.id));
      if (items.length) groups.appendChild(factoryGroup(batch, items));
    });
    const unassigned = detail.items.filter((item) => !item.factory_batch_id || !knownBatchIds.has(String(item.factory_batch_id)));
    if (unassigned.length) groups.appendChild(factoryGroup(null, unassigned));
    section.appendChild(groups);
    return section;
  }

  function fileSize(bytes) {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size < 0) return '';
    if (size < 1024) return `${formatNumber(size)} B`;
    if (size < 1024 * 1024) return `${formatNumber(Number((size / 1024).toFixed(1)))} KB`;
    return `${formatNumber(Number((size / (1024 * 1024)).toFixed(1)))} MB`;
  }

  function isImage(file) {
    const mime = String(file.mime_type || '').toLowerCase();
    const name = String(file.original_name || '').toLowerCase();
    return /^image\/(jpeg|png|gif|webp|avif)$/.test(mime) || /\.(jpe?g|png|gif|webp|avif)$/.test(name);
  }

  function fileType(file) {
    const name = String(file.original_name || '');
    const extension = name.includes('.') ? name.split('.').pop() : '';
    if (extension && extension.length <= 6) return extension;
    const mimePart = String(file.mime_type || '').split('/').pop();
    return mimePart && mimePart.length <= 8 ? mimePart : t('file');
  }

  function documentKind(file) {
    const key = `kind_${normalise(file.kind)}`;
    return dictionary.en[key] ? t(key) : file.kind || t('attachment');
  }

  function photoCard(file) {
    const figure = node('figure', 'file-photo');
    const name = file.original_name || t('photo');
    const url = publicFileUrl(file);
    if (url) {
      const link = node('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', t('openPhoto', { name }));
      const image = node('img');
      image.src = url;
      image.alt = name;
      image.loading = 'lazy';
      image.decoding = 'async';
      link.appendChild(image);
      figure.appendChild(link);
    } else {
      figure.appendChild(node('p', 'file-error', t('fileUnavailable')));
    }
    figure.appendChild(node('figcaption', '', name));
    return figure;
  }

  function attachmentLink(file) {
    const name = file.original_name || t('attachment');
    const url = publicFileUrl(file);
    if (!url) return node('p', 'file-error', `${name}: ${t('fileUnavailable')}`);
    const link = node('a', 'file-link');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', t('openAttachment', { name }));
    const body = node('span', 'file-link__body');
    append(body,
      node('span', 'file-link__name', name),
      node('span', 'file-link__meta', [documentKind(file), fileSize(file.size_bytes)].filter(Boolean).join(' · '))
    );
    append(link, node('span', 'file-link__type', fileType(file)), body);
    return link;
  }

  function updateFiles(update, files) {
    const related = files.filter((file) => String(file.progress_update_id) === String(update.id));
    if (!related.length) return null;
    const wrapper = node('div', 'timeline-entry__files');
    const photos = related.filter(isImage);
    const attachments = related.filter((file) => !isImage(file));
    if (photos.length) {
      const gallery = node('div', 'file-gallery');
      photos.forEach((file) => gallery.appendChild(photoCard(file)));
      wrapper.appendChild(gallery);
    }
    if (attachments.length) {
      const list = node('div', 'file-list');
      attachments.forEach((file) => list.appendChild(attachmentLink(file)));
      wrapper.appendChild(list);
    }
    return wrapper;
  }

  function updateDate(update) {
    return update.occurred_on || update.published_at || update.created_at;
  }

  function dateTime(value) {
    const date = parseDate(value);
    return date ? date.getTime() : 0;
  }

  function latestFirst(a, b) {
    const difference = dateTime(updateDate(b)) - dateTime(updateDate(a));
    if (difference) return difference;
    const published = dateTime(b.published_at) - dateTime(a.published_at);
    return published || dateTime(b.created_at) - dateTime(a.created_at);
  }

  function timelineEntry(update, detail) {
    const entry = node('article', 'timeline-entry');
    const rail = node('div', 'timeline-entry__rail');
    const dot = node('span', 'timeline-entry__dot');
    dot.setAttribute('aria-hidden', 'true');
    rail.appendChild(dot);
    const body = node('div', 'timeline-entry__body');
    const meta = node('div', 'timeline-entry__meta');
    const batch = detail.batches.find((candidate) => String(candidate.id) === String(update.factory_batch_id));
    const time = node('time', 'timeline-entry__date', formatDate(updateDate(update)));
    if (updateDate(update)) time.dateTime = String(updateDate(update));
    append(meta, stageTag(update.stage), time, batch ? node('span', 'timeline-entry__factory', factoryLabel(batch)) : null);
    append(body,
      meta,
      node('h3', 'timeline-entry__title', localised(update, 'title') || translatedStage(update.stage))
    );

    const note = localised(update, 'note');
    if (note) body.appendChild(node('p', 'timeline-entry__note', note));

    const itemIds = detail.links
      .filter((link) => String(link.progress_update_id) === String(update.id))
      .map((link) => String(link.order_item_id));
    if (itemIds.length) {
      const models = detail.items
        .filter((item) => itemIds.includes(String(item.id)) && item.model)
        .map((item) => {
          const itemBatch = detail.batches.find((candidate) => String(candidate.id) === String(item.factory_batch_id));
          const code = itemBatch ? factoryLabel(itemBatch) : '';
          return code ? `${code} · ${item.model}` : String(item.model);
        });
      if (models.length) {
        const related = node('p', 'timeline-entry__items');
        append(related, node('strong', '', `${t('relatedModels')}: `), document.createTextNode(models.join(', ')));
        body.appendChild(related);
      }
    }
    append(body, updateFiles(update, detail.files));
    append(entry, rail, body);
    return entry;
  }

  function renderTimeline(detail) {
    const section = node('section', 'detail-section');
    section.appendChild(sectionHeading(t('timelineTitle'), t('timelineDescription')));
    if (!detail.updates.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noUpdates')));
      return section;
    }
    const list = node('div', 'timeline-list');
    detail.updates.slice().sort(latestFirst).forEach((update) => list.appendChild(timelineEntry(update, detail)));
    section.appendChild(list);
    return section;
  }

  function paymentKindLabel(kind) {
    const map = { deposit: 'paymentDeposit', balance: 'paymentBalance', other: 'paymentOther' };
    return t(map[normalise(kind)] || 'paymentOther');
  }

  function renderPayments(detail) {
    const section = node('section', 'detail-section detail-payments');
    section.appendChild(sectionHeading(t('paymentsTitle'), t('paymentsDescription')));
    if (!detail.payments.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noPayments')));
      return section;
    }

    const currency = String(detail.order.currency || '').toUpperCase();
    const paid = detail.payments
      .filter((payment) => !currency || String(payment.currency || '').toUpperCase() === currency)
      .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    const total = Number(detail.order.total_amount);
    const facts = node('dl', 'detail-facts');
    append(facts,
      fact(t('paymentsPaid'), formatAmount(paid, currency)),
      fact(t('paymentsRemaining'), Number.isFinite(total) && total > 0
        ? formatAmount(Math.max(0, total - paid), currency)
        : t('notAvailable'))
    );
    section.appendChild(facts);

    const tableWrap = node('div', 'items-table-wrap');
    const table = node('table', 'items-table payment-table');
    const head = node('thead');
    const headRow = node('tr');
    [t('paymentDate'), t('paymentType'), t('paymentAmount'), t('paymentReference'), t('paymentSlip')]
      .forEach((label) => headRow.appendChild(node('th', '', label)));
    head.appendChild(headRow);
    const tbody = node('tbody');
    detail.payments.forEach((payment) => {
      const row = node('tr');
      row.appendChild(node('td', '', payment.paid_on ? formatDate(payment.paid_on) : t('notAvailable')));
      row.appendChild(node('td', '', paymentKindLabel(payment.kind)));
      row.appendChild(node('td', '', formatAmount(payment.amount, payment.currency || currency)));
      const reference = [payment.method, payment.reference].filter(Boolean).join(' · ');
      const referenceCell = node('td', '');
      append(referenceCell, node('span', '', reference || t('notAvailable')));
      const note = localised(payment, 'note');
      if (note) referenceCell.appendChild(node('small', 'item-specs', note));
      row.appendChild(referenceCell);

      const slipCell = node('td');
      const url = payment.slip_path ? publicFileUrl({ storage_path: payment.slip_path }) : null;
      if (url) {
        const link = node('a', 'btn btn--ghost btn--sm', t('paymentOpenSlip'));
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        slipCell.appendChild(link);
      } else {
        slipCell.textContent = t('notAvailable');
      }
      row.appendChild(slipCell);
      tbody.appendChild(row);
    });
    append(table, head, tbody);
    tableWrap.appendChild(table);
    section.appendChild(tableWrap);
    return section;
  }

  // 客户可见的工厂账单：只有对客金额、定金/尾款记录与生产进度。
  function renderFactoryBills(detail) {
    const codeOf = (bill) => {
      const batch = detail.batches.find((entry) => String(entry.id) === String(bill.factory_batch_id));
      return bill.factory_code || (batch && batch.factory_code) || t('billFactory');
    };
    const bills = (detail.factoryBills || []).slice().sort((a, b) => codeOf(a).localeCompare(codeOf(b)));
    if (!bills.length) return null;

    const section = node('section', 'detail-section detail-factory-bills');
    section.appendChild(sectionHeading(t('billTitle'), t('billDescription')));
    const paymentsOf = (bill) => (Array.isArray(bill.payments) ? bill.payments : []);
    const currencies = Array.from(new Set(bills.map((bill) => String(bill.currency || detail.order.currency || '').toUpperCase())));
    if (currencies.length === 1) {
      const currency = currencies[0];
      const totalAmount = bills.reduce((sum, bill) => sum + (bill.amount === null || bill.amount === undefined ? 0 : Number(bill.amount) || 0), 0);
      const totalPaid = bills.reduce((sum, bill) => sum + paymentsOf(bill)
        .reduce((inner, payment) => inner + (Number(payment.amount) || 0), 0), 0);
      const totals = node('dl', 'detail-facts factory-bill-facts');
      append(totals,
        fact(t('billTotalAmount'), formatAmount(totalAmount, currency)),
        fact(t('billPaid'), formatAmount(totalPaid, currency)),
        fact(t('billOutstanding'), formatAmount(Math.max(0, totalAmount - totalPaid), currency))
      );
      section.appendChild(totals);
    }
    const groups = node('div', 'factory-groups');

    bills.forEach((bill) => {
      const payments = (Array.isArray(bill.payments) ? bill.payments : [])
        .slice()
        .sort((a, b) => String(a.paid_on || '').localeCompare(String(b.paid_on || '')));
      const currency = String(bill.currency || detail.order.currency || '').toUpperCase();
      const amount = bill.amount === null || bill.amount === undefined ? null : Number(bill.amount);
      const paid = payments.reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
      const items = detail.items.filter((item) => String(item.factory_batch_id) === String(bill.factory_batch_id));
      const quantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
      const completed = items.reduce((sum, item) => sum + (Number(item.completed_quantity) || 0), 0);

      const group = node('section', 'factory-group');
      const head = node('div', 'factory-group__head');
      head.appendChild(node('div', 'factory-code', codeOf(bill)));
      if (quantity > 0) {
        const percent = Math.max(0, Math.min(100, Math.round((completed / quantity) * 100)));
        head.appendChild(node('span', 'factory-totals', t('billProgressValue', {
          completed: completed.toLocaleString(locale()),
          quantity: quantity.toLocaleString(locale()),
          percent: percent
        })));
      }
      group.appendChild(head);

      const facts = node('dl', 'detail-facts factory-bill-facts');
      append(facts,
        fact(t('billAmount'), amount === null ? t('notAvailable') : formatAmount(amount, currency)),
        fact(t('billPaid'), formatAmount(paid, currency)),
        fact(t('billOutstanding'), amount === null ? t('notAvailable') : formatAmount(Math.max(0, amount - paid), currency))
      );
      group.appendChild(facts);
      if (bill.note) group.appendChild(node('p', 'detail-bill-note', bill.note));

      if (!payments.length) {
        group.appendChild(node('p', 'detail-inline-empty', t('billNoPayments')));
      } else {
        const tableWrap = node('div', 'items-table-wrap');
        const table = node('table', 'items-table payment-table');
        const thead = node('thead');
        const headRow = node('tr');
        [t('paymentDate'), t('paymentType'), t('paymentAmount'), t('billMethod')]
          .forEach((label) => headRow.appendChild(node('th', '', label)));
        thead.appendChild(headRow);
        const tbody = node('tbody');
        payments.forEach((payment) => {
          const row = node('tr');
          row.appendChild(node('td', '', payment.paid_on ? formatDate(payment.paid_on) : t('notAvailable')));
          row.appendChild(node('td', '', paymentKindLabel(payment.kind)));
          row.appendChild(node('td', '', formatAmount(payment.amount, bill.currency || currency)));
          row.appendChild(node('td', 'item-description', [payment.method, payment.note].filter(Boolean).join(' · ') || t('notAvailable')));
          tbody.appendChild(row);
        });
        append(table, thead, tbody);
        tableWrap.appendChild(table);
        group.appendChild(tableWrap);
      }

      groups.appendChild(group);
    });

    section.appendChild(groups);
    return section;
  }

  function renderDocuments(detail) {
    const section = node('section', 'detail-section detail-documents');
    section.appendChild(sectionHeading(t('documentsTitle'), t('documentsDescription')));
    const kindOrder = ['pi', 'packing_list', 'bl', 'qc', 'inspection', 'other'];
    const kinds = new Set(kindOrder);
    const documents = detail.files.filter((file) => kinds.has(normalise(file.kind)));
    if (!documents.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noDocuments')));
      return section;
    }
    const list = node('div', 'file-list document-centre-list');
    documents.slice().sort((a, b) => {
      const difference = kindOrder.indexOf(normalise(a.kind)) - kindOrder.indexOf(normalise(b.kind));
      return difference || dateTime(b.created_at) - dateTime(a.created_at);
    }).forEach((file) => list.appendChild(attachmentLink(file)));
    section.appendChild(list);
    return section;
  }

  function maskContainer(value) {
    const text = String(value || '').trim();
    return text.length > 7 ? `${text.slice(0, 7)}***` : text;
  }

  function shipmentFact(label, value) {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const wrapper = node('div');
    append(wrapper, node('dt', '', label), node('dd', '', value));
    return wrapper;
  }

  function shipmentCard(shipment) {
    const card = node('article', 'shipment-card');
    const head = node('header', 'shipment-card__head');
    const vessel = node('div');
    append(vessel,
      node('h3', 'shipment-vessel', shipment.vessel_name || t('shipment')),
      shipment.voyage ? node('span', 'shipment-voyage', `${t('voyage')}: ${shipment.voyage}`) : null
    );
    append(head, vessel, statusPill(shipment.status));

    const facts = node('dl', 'shipment-facts');
    append(facts,
      shipmentFact(t('containerNo'), maskContainer(shipment.container_no)),
      shipmentFact(t('blNo'), shipment.bl_no),
      shipmentFact(t('etd'), shipment.etd ? formatDate(shipment.etd) : ''),
      shipmentFact(t('eta'), shipment.eta ? formatDate(shipment.eta) : ''),
      shipmentFact(t('currentLocation'), shipment.current_location)
    );

    const foot = node('footer', 'shipment-card__foot');
    const updated = shipment.last_updated
      ? t('lastUpdated', { date: formatDate(shipment.last_updated, true) })
      : t('notAvailable');
    foot.appendChild(node('span', 'shipment-updated', updated));
    const trackingUrl = safeExternalUrl(shipment.carrier_tracking_url);
    if (trackingUrl) {
      const link = node('a', 'tracking-link', t('trackShipment'));
      link.href = trackingUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      foot.appendChild(link);
    }
    append(card, head, facts, foot);
    return card;
  }

  function renderShipments(detail) {
    const section = node('section', 'detail-section');
    section.appendChild(sectionHeading(t('shipmentsTitle'), t('shipmentsDescription')));
    if (!detail.shipments.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noShipments')));
      return section;
    }
    const grid = node('div', 'shipment-grid');
    detail.shipments.slice()
      .sort((a, b) => dateTime(b.last_updated || b.etd) - dateTime(a.last_updated || a.etd))
      .forEach((shipment) => grid.appendChild(shipmentCard(shipment)));
    section.appendChild(grid);
    return section;
  }

  function renderDetail() {
    ui.detail.replaceChildren();
    if (!state.detail) return;
    append(ui.detail,
      renderOverview(state.detail),
      renderItems(state.detail),
      renderTimeline(state.detail),
      renderPayments(state.detail),
      renderFactoryBills(state.detail),
      renderDocuments(state.detail),
      renderShipments(state.detail)
    );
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
    ui.refresh.textContent = state.loading ? t('refreshing') : t('refresh');
    ui.print.disabled = !state.detail || state.view !== 'ready';
    if (state.loading) {
      ui.refreshStatus.textContent = state.detail ? t('refreshingLatest') : t('loadingLatest');
    } else if (state.lastRefreshed && state.detail) {
      ui.refreshStatus.textContent = t('lastRefreshed', { date: formatDate(state.lastRefreshed, true) });
    } else if (state.view === 'error') {
      ui.refreshStatus.textContent = t('loadFailedStatus');
    } else {
      ui.refreshStatus.textContent = '';
    }
  }

  function showView() {
    ui.loading.hidden = state.view !== 'loading';
    ui.invalid.hidden = state.view !== 'invalid';
    ui.error.hidden = state.view !== 'error';
    ui.detail.hidden = state.view !== 'ready' || !state.detail;
    updateControls();
    renderNotice();
  }

  function applyLanguage() {
    document.documentElement.lang = lang();
    document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    if (state.detail) renderDetail();
    updateControls();
    renderNotice();
  }

  function normalisePayload(data) {
    const payload = Array.isArray(data) ? data[0] : data;
    if (!payload || typeof payload !== 'object' || !payload.order || typeof payload.order !== 'object') return null;
    return {
      order: payload.order,
      batches: Array.isArray(payload.batches) ? payload.batches : [],
      items: Array.isArray(payload.items) ? payload.items : [],
      updates: Array.isArray(payload.updates) ? payload.updates : [],
      links: Array.isArray(payload.links) ? payload.links : [],
      files: Array.isArray(payload.files) ? payload.files : [],
      shipments: Array.isArray(payload.shipments) ? payload.shipments : [],
      payments: Array.isArray(payload.payments) ? payload.payments : [],
      factoryBills: Array.isArray(payload.factory_bills) ? payload.factory_bills : []
    };
  }

  async function loadOrder() {
    if (!state.client || !state.token || state.loading || state.view === 'invalid') return;
    state.loading = true;
    state.notice = null;
    if (!state.detail) state.view = 'loading';
    showView();

    try {
      const [orderResult, billsResult] = await Promise.all([
        state.client.rpc('get_shared_order', { p_token: state.token }),
        state.client.rpc('get_shared_factory_bills', { p_token: state.token })
      ]);
      const { data, error } = orderResult;
      if (error) throw error;
      const detail = normalisePayload(data);
      if (!detail) {
        state.detail = null;
        state.lastRefreshed = null;
        state.view = 'invalid';
        ui.detail.replaceChildren();
        return;
      }
      // 工厂账单是独立接口；未执行最新升级脚本时按空数组处理。
      detail.factoryBills = !billsResult.error && Array.isArray(billsResult.data) ? billsResult.data : [];
      state.detail = detail;
      state.lastRefreshed = new Date();
      state.view = 'ready';
      renderDetail();
    } catch (_) {
      if (state.detail) {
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

  function sharingUrl() {
    const url = new URL(window.location.href);
    url.hash = '';
    return url.href;
  }

  function fallbackCopy(value) {
    const textarea = node('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;inset-inline-start:-9999px;opacity:0;';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_) {
      copied = false;
    }
    textarea.remove();
    return copied;
  }

  async function copyLink() {
    const value = sharingUrl();
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }
    if (!copied) copied = fallbackCopy(value);
    state.notice = { type: copied ? 'success' : 'error', key: copied ? 'copied' : 'copyFailed' };
    renderNotice();
  }

  function validToken(value) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  function bindEvents() {
    ui.copy.addEventListener('click', copyLink);
    ui.print.addEventListener('click', () => window.print());
    ui.refresh.addEventListener('click', loadOrder);
    ui.retry.addEventListener('click', () => {
      if (state.client) loadOrder();
      else window.location.reload();
    });
    i18n.onChange(applyLanguage);
    window.setInterval(() => {
      if (state.detail && !state.loading && state.view === 'ready') loadOrder();
    }, REFRESH_INTERVAL);
  }

  function initialise() {
    bindEvents();
    i18n.apply(document);
    applyLanguage();
    document.querySelectorAll('[data-year]').forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });

    const token = (new URLSearchParams(window.location.search).get('token') || '').trim();
    if (!validToken(token)) {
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

    loadOrder();
  }

  initialise();
})();
