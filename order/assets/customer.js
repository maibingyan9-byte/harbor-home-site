(() => {
  'use strict';

  const FILE_BUCKET = 'order-files';
  const SIGNED_URL_SECONDS = 3600;
  const ORDER_SELECT = 'id,customer_id,order_number,client_order_number,pi_number,status,confirmed_on,created_at,currency,incoterm,deposit_percent,total_amount,planned_inspection_on,planned_loading_on,notes_en,notes_ar,customers(company_name,code,logo_url)';
  const PENDING_ACCESS_KEY = 'aofandisi-order-password-setup';

  const dictionary = {
    en: {
      customerAccount: 'Customer account',
      unnamedOrder: 'Order',
      confirmedOn: 'Confirmed',
      awaitingConfirmation: 'Awaiting confirmation',
      notAvailable: 'Not available',
      enterEmail: 'Enter your email address.',
      validEmail: 'Enter a valid email address.',
      sending: 'Signing in…',
      signingOut: 'Signing out…',
      magicSent: 'Check your inbox. We sent a secure sign-in link to {email}. The link can only be used for a limited time.',
      authSendError: 'We could not send the sign-in link. Check the email address and your connection, then try again.',
      sessionRestoreError: 'We could not restore your session. Please request a new sign-in link.',
      logoutError: 'We could not sign you out. Please try again.',
      validCode: 'Enter your customer code (at least 6 characters).',
      invalidAccess: 'The email and customer code do not match. Use the exact code sent by your sales representative.',
      authFailed: 'We could not complete sign-in. Check your details and connection, then try again.',
      firstLoginSent: 'First-time setup: check {email} and open our confirmation link once. After that, your email and customer code are enough.',
      passwordSetupError: 'Your orders are available, but customer-code sign-in is not saved yet. Please sign out and use the email confirmation once more, or contact sales.',
      documentsTitle: 'Document centre',
      documentsDescription: 'Download the latest PI, packing list, B/L, inspection and QC documents for this order.',
      noDocuments: 'Documents will appear here as they are uploaded.',
      kind_pi: 'Final PI',
      kind_packing_list: 'Packing list',
      kind_bl: 'Bill of lading',
      kind_qc: 'QC report',
      kind_inspection: 'Inspection report',
      kind_production: 'Production file',
      kind_loading: 'Loading file',
      kind_other: 'Order document',
      paymentsTitle: 'Payment records',
      paymentsDescription: 'Deposit, balance and other payments recorded for this order, with the bank slips you sent.',
      paymentsPaid: 'Recorded payments',
      paymentsRemaining: 'Balance still due',
      paymentsComplete: 'Fully paid as recorded',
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
      orderDetailsRegion: 'Order details',
      orderOverview: 'Order overview',
      clientOrder: 'Client order',
      viewPi: 'View PI',
      piNotUploaded: 'PI has not been uploaded yet.',
      piUnavailable: 'The private PI link is temporarily unavailable. Please reload the order.',
      confirmedDate: 'Confirmed on',
      clientPo: 'Client PO / reference',
      piNumber: 'PI number',
      orderNumber: 'Order number',
      paymentTerms: 'Payment terms',
      paymentTermsValue: '{deposit}% deposit · {balance}% balance',
      orderTotal: 'Order total',
      plannedInspection: 'Planned inspection',
      plannedLoading: 'Planned loading',
      orderNotes: 'Order notes',
      factoryItems: 'Factory quantities & completion',
      factoryItemsDescription: 'Models are grouped by the factory-specific order number, and completed quantities update as production progresses.',
      unassignedFactory: 'Unassigned batch',
      batchTotals: '{completed} completed of {quantity}',
      model: 'Model',
      description: 'Description',
      orderedQuantity: 'Ordered quantity',
      completedQuantity: 'Completed',
      itemStatus: 'Status',
      noItems: 'No models or quantities have been added to this order yet.',
      completionFor: 'Completion for {model}',
      timelineTitle: 'Production, inspection & loading',
      timelineDescription: 'Updates follow the production sequence, from PI confirmation through inspection and loading, with their photos and documents.',
      noUpdates: 'No production, inspection or loading updates have been published yet.',
      relatedItems: 'Related models',
      updateFallback: 'Order progress update',
      photo: 'Progress photo',
      openPhoto: 'Open photo in a new window: {name}',
      attachment: 'Attachment',
      openAttachment: 'Open attachment in a new window: {name}',
      fileUnavailable: 'This private file link could not be prepared. Reload the order to try again.',
      file: 'FILE',
      shipmentsTitle: 'Shipment details',
      shipmentsDescription: 'Latest carrier schedule and container information for this order.',
      noShipments: 'Shipment details will appear here after booking is confirmed.',
      shipment: 'Shipment',
      vessel: 'Vessel',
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
      customerAccount: 'حساب العميل',
      unnamedOrder: 'طلب',
      confirmedOn: 'تاريخ التأكيد',
      awaitingConfirmation: 'بانتظار التأكيد',
      notAvailable: 'غير متاح',
      enterEmail: 'أدخل عنوان بريدك الإلكتروني.',
      validEmail: 'أدخل عنوان بريد إلكتروني صحيحاً.',
      sending: 'جارٍ تسجيل الدخول…',
      signingOut: 'جارٍ تسجيل الخروج…',
      magicSent: 'تحقق من بريدك الوارد. أرسلنا رابط تسجيل دخول آمن إلى {email}. يمكن استخدام الرابط لفترة محدودة فقط.',
      authSendError: 'تعذر إرسال رابط تسجيل الدخول. تحقق من البريد الإلكتروني والاتصال ثم حاول مرة أخرى.',
      sessionRestoreError: 'تعذر استعادة جلستك. يرجى طلب رابط تسجيل دخول جديد.',
      logoutError: 'تعذر تسجيل خروجك. يرجى المحاولة مرة أخرى.',
      validCode: 'أدخل رمز العميل (6 أحرف على الأقل).',
      invalidAccess: 'البريد الإلكتروني ورمز العميل غير متطابقين. استخدم الرمز الذي أرسله ممثل المبيعات كما هو.',
      authFailed: 'تعذر إكمال تسجيل الدخول. تحقق من بياناتك والاتصال ثم حاول مرة أخرى.',
      firstLoginSent: 'الإعداد لأول مرة: تحقق من {email} وافتح رابط التأكيد مرة واحدة. بعد ذلك يكفي بريدك الإلكتروني ورمز العميل.',
      passwordSetupError: 'طلباتك متاحة، لكن لم يُحفظ الدخول برمز العميل بعد. سجّل الخروج واستخدم تأكيد البريد مرة أخرى، أو تواصل مع المبيعات.',
      documentsTitle: 'مركز المستندات',
      documentsDescription: 'نزّل أحدث فاتورة مبدئية وقائمة تعبئة وبوليصة شحن وتقارير فحص وجودة لهذا الطلب.',
      noDocuments: 'ستظهر المستندات هنا فور رفعها.',
      kind_pi: 'الفاتورة المبدئية النهائية',
      kind_packing_list: 'قائمة التعبئة',
      kind_bl: 'بوليصة الشحن',
      kind_qc: 'تقرير مراقبة الجودة',
      kind_inspection: 'تقرير الفحص',
      kind_production: 'ملف الإنتاج',
      kind_loading: 'ملف التحميل',
      kind_other: 'مستند الطلب',
      paymentsTitle: 'سجلات الدفع',
      paymentsDescription: 'الدفعة المقدمة والرصيد والمدفوعات الأخرى المسجلة لهذا الطلب، مع الإيصالات البنكية التي أرسلتها.',
      paymentsPaid: 'المدفوعات المسجلة',
      paymentsRemaining: 'الرصيد المتبقي',
      paymentsComplete: 'مدفوع بالكامل حسب السجلات',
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
      orderDetailsRegion: 'تفاصيل الطلب',
      orderOverview: 'نظرة عامة على الطلب',
      clientOrder: 'طلب العميل',
      viewPi: 'عرض الفاتورة المبدئية',
      piNotUploaded: 'لم يتم رفع الفاتورة المبدئية بعد.',
      piUnavailable: 'رابط الفاتورة المبدئية الخاص غير متاح مؤقتاً. يرجى إعادة تحميل الطلب.',
      confirmedDate: 'تاريخ التأكيد',
      clientPo: 'أمر شراء العميل / المرجع',
      piNumber: 'رقم الفاتورة المبدئية',
      orderNumber: 'رقم الطلب',
      paymentTerms: 'شروط الدفع',
      paymentTermsValue: 'دفعة مقدمة {deposit}% · رصيد {balance}%',
      orderTotal: 'إجمالي الطلب',
      plannedInspection: 'الفحص المخطط',
      plannedLoading: 'التحميل المخطط',
      orderNotes: 'ملاحظات الطلب',
      factoryItems: 'كميات المصنع والإنجاز',
      factoryItemsDescription: 'الموديلات مجمعة حسب رقم الطلب الخاص بكل مصنع، وتتحدث الكميات المنجزة مع تقدم الإنتاج.',
      unassignedFactory: 'دفعة غير محددة',
      batchTotals: 'تم إنجاز {completed} من {quantity}',
      model: 'الموديل',
      description: 'الوصف',
      orderedQuantity: 'الكمية المطلوبة',
      completedQuantity: 'المنجز',
      itemStatus: 'الحالة',
      noItems: 'لم تتم إضافة موديلات أو كميات إلى هذا الطلب بعد.',
      completionFor: 'نسبة إنجاز {model}',
      timelineTitle: 'الإنتاج والفحص والتحميل',
      timelineDescription: 'تظهر التحديثات بترتيب مراحل الإنتاج، من تأكيد الفاتورة المبدئية حتى الفحص والتحميل، مع صورها ومستنداتها.',
      noUpdates: 'لم يتم نشر تحديثات الإنتاج أو الفحص أو التحميل بعد.',
      relatedItems: 'الموديلات المرتبطة',
      updateFallback: 'تحديث تقدم الطلب',
      photo: 'صورة التقدم',
      openPhoto: 'فتح الصورة في نافذة جديدة: {name}',
      attachment: 'مرفق',
      openAttachment: 'فتح المرفق في نافذة جديدة: {name}',
      fileUnavailable: 'تعذر تجهيز رابط الملف الخاص. أعد تحميل الطلب للمحاولة مرة أخرى.',
      file: 'ملف',
      shipmentsTitle: 'تفاصيل الشحنة',
      shipmentsDescription: 'أحدث جدول لشركة الشحن ومعلومات الحاوية لهذا الطلب.',
      noShipments: 'ستظهر تفاصيل الشحنة هنا بعد تأكيد الحجز.',
      shipment: 'الشحنة',
      vessel: 'السفينة',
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
            "customerAccount": "Аккаунт клиента",
            "unnamedOrder": "Заказ",
            "confirmedOn": "Подтверждён",
            "awaitingConfirmation": "Ожидает подтверждения",
            "notAvailable": "Недоступно",
            "enterEmail": "Введите адрес электронной почты.",
            "validEmail": "Введите корректный адрес электронной почты.",
            "sending": "Вход…",
            "signingOut": "Выход…",
            "magicSent": "Проверьте почту. Мы отправили защищённую ссылку для входа на {email}. Ссылка действует ограниченное время.",
            "authSendError": "Не удалось отправить ссылку для входа. Проверьте адрес почты и подключение и повторите попытку.",
            "sessionRestoreError": "Не удалось восстановить сеанс. Запросите новую ссылку для входа.",
            "logoutError": "Не удалось выйти. Повторите попытку.",
            "validCode": "Введите код клиента (не менее 6 символов).",
            "invalidAccess": "Почта и код клиента не совпадают. Используйте точный код, присланный вашим менеджером.",
            "authFailed": "Не удалось войти. Проверьте данные и подключение, затем повторите попытку.",
            "firstLoginSent": "Первичная настройка: проверьте {email} и один раз откройте ссылку подтверждения. После этого достаточно почты и кода клиента.",
            "passwordSetupError": "Заказы доступны, но вход по коду клиента ещё не сохранён. Выйдите и повторите подтверждение почты или свяжитесь с менеджером.",
            "documentsTitle": "Центр документов",
            "documentsDescription": "Скачайте актуальные PI, упаковочный лист, B/L, инспекционные и QC-документы по этому заказу.",
            "noDocuments": "Документы появятся здесь после загрузки.",
            "kind_pi": "Финальный PI",
            "kind_packing_list": "Упаковочный лист",
            "kind_bl": "Коносамент B/L",
            "kind_qc": "Отчёт QC",
            "kind_inspection": "Отчёт инспекции",
            "kind_production": "Производственный файл",
            "kind_loading": "Файл погрузки",
            "kind_other": "Документ заказа",
            "paymentsTitle": "Платежи",
            "paymentsDescription": "Предоплата, остаток и другие платежи по заказу вместе с присланными банковскими квитанциями.",
            "paymentsPaid": "Учтённые платежи",
            "paymentsRemaining": "Остаток к оплате",
            "paymentsComplete": "Оплачено полностью по записям",
            "noPayments": "Платежи пока не добавлены.",
            "paymentDate": "Дата",
            "paymentType": "Тип",
            "paymentAmount": "Сумма",
            "paymentReference": "Референс",
            "paymentSlip": "Квитанция",
            "paymentOpenSlip": "Открыть квитанцию",
            "paymentDeposit": "Предоплата",
            "paymentBalance": "Остаток",
            "paymentOther": "Другой платёж",
            "billTitle": "Платежи по фабрикам",
            "billDescription": "Согласованная с клиентом сумма и платежи (предоплата/остаток) по каждой фабрике. Часть платежей может быть перечислена напрямую фабрике.",
            "billFactory": "Фабрика",
            "billAmount": "Сумма для клиента",
            "billPaid": "Оплачено",
            "billOutstanding": "Остаток",
            "billProgress": "Готовность производства",
            "billProgressValue": "Выполнено {completed} из {quantity} · {percent}%",
            "billNoPayments": "По этой фабрике платежи пока не записаны.",
            "billMethod": "Способ",
            "billTotalAmount": "Общая сумма для клиента",
            "orderDetailsRegion": "Детали заказа",
            "orderOverview": "Обзор заказа",
            "clientOrder": "Заказ клиента",
            "viewPi": "Открыть PI",
            "piNotUploaded": "PI ещё не загружен.",
            "piUnavailable": "Закрытая ссылка на PI временно недоступна. Обновите заказ.",
            "confirmedDate": "Дата подтверждения",
            "clientPo": "PO клиента / ссылка",
            "piNumber": "Номер PI",
            "orderNumber": "Номер заказа",
            "paymentTerms": "Условия оплаты",
            "paymentTermsValue": "{deposit}% предоплата · {balance}% остаток",
            "orderTotal": "Сумма заказа",
            "plannedInspection": "Планируемая инспекция",
            "plannedLoading": "Планируемая погрузка",
            "orderNotes": "Примечания к заказу",
            "factoryItems": "Количество по фабрикам и готовность",
            "factoryItemsDescription": "Модели сгруппированы по номеру заказа фабрики, а готовое количество обновляется по мере производства.",
            "unassignedFactory": "Незакреплённая партия",
            "batchTotals": "Готово {completed} из {quantity}",
            "model": "Модель",
            "description": "Описание",
            "orderedQuantity": "Заказанное количество",
            "completedQuantity": "Завершено",
            "itemStatus": "Статус",
            "noItems": "В этот заказ пока не добавлены модели и количества.",
            "completionFor": "Готовность {model}",
            "timelineTitle": "Производство, инспекция и погрузка",
            "timelineDescription": "Обновления идут по этапам производства — от подтверждения PI до инспекции и погрузки — вместе с фотографиями и документами.",
            "noUpdates": "Обновлений по производству, инспекции и погрузке пока нет.",
            "relatedItems": "Связанные модели",
            "updateFallback": "Обновление по заказу",
            "photo": "Фото хода работ",
            "openPhoto": "Открыть фото в новом окне: {name}",
            "attachment": "Вложение",
            "openAttachment": "Открыть вложение в новом окне: {name}",
            "fileUnavailable": "Не удалось подготовить закрытую ссылку на файл. Обновите заказ и повторите попытку.",
            "file": "ФАЙЛ",
            "shipmentsTitle": "Данные об отгрузке",
            "shipmentsDescription": "Актуальное расписание перевозчика и данные контейнеров по этому заказу.",
            "noShipments": "Данные об отгрузке появятся здесь после подтверждения букинга.",
            "shipment": "Отгрузка",
            "vessel": "Судно",
            "voyage": "Рейс",
            "containerNo": "№ контейнера",
            "blNo": "№ B/L",
            "etd": "ETD",
            "eta": "ETA",
            "currentLocation": "Текущее положение",
            "lastUpdated": "Обновлено {date}",
            "trackShipment": "Отследить у перевозчика",
            "stage_pi_confirmed": "PI подтверждён",
            "stage_day15": "День 15 · Проверка материалов",
            "stage_inspection": "Финальная инспекция",
            "stage_loading": "Загрузка контейнера",
            "stage_shipment": "Отгрузка",
            "stage_quality_control": "Контроль качества",
            "stage_other": "Обновление заказа",
            "status_pending": "Ожидает",
            "status_confirmed": "Подтверждён",
            "status_in_production": "В производстве",
            "status_production": "Производство",
            "status_inspection": "Инспекция",
            "status_inspection_pending": "Ожидает инспекции",
            "status_inspected": "Проверено",
            "status_materials_ready": "Материалы готовы",
            "status_assembly": "Сборка",
            "status_testing": "Тестирование",
            "status_packing": "Упаковка",
            "status_delayed": "Задержка",
            "status_ready": "Готов",
            "status_loading": "Погрузка",
            "status_loaded": "Погружено",
            "status_shipping": "Отгрузка",
            "status_booked": "Забронировано",
            "status_arrived": "Прибыло",
            "status_shipped": "Отгружено",
            "status_in_transit": "В пути",
            "status_delivered": "Доставлено",
            "status_completed": "Завершено",
            "status_cancelled": "Отменён",
            "status_on_hold": "Приостановлен",
            "status_draft": "Черновик"
      }
  };

  const ui = {
    title: document.querySelector('title'),
    authLoading: document.getElementById('authLoadingView'),
    config: document.getElementById('configView'),
    fatal: document.getElementById('fatalView'),
    login: document.getElementById('loginView'),
    portal: document.getElementById('portalView'),
    loginForm: document.getElementById('loginForm'),
    loginEmail: document.getElementById('loginEmail'),
    loginCode: document.getElementById('loginCode'),
    loginSubmit: document.getElementById('loginSubmit'),
    emailLogin: document.getElementById('emailLogin'),
    codeSetup: document.getElementById('codeSetupView'),
    codeSetupForm: document.getElementById('codeSetupForm'),
    setupCode: document.getElementById('setupCode'),
    codeSetupSubmit: document.getElementById('codeSetupSubmit'),
    authMessage: document.getElementById('authMessage'),
    logout: document.getElementById('logoutButton'),
    accountName: document.getElementById('accountName'),
    accountEmail: document.getElementById('accountEmail'),
    portalNotice: document.getElementById('portalNotice'),
    ordersLoading: document.getElementById('ordersLoadingView'),
    ordersError: document.getElementById('ordersErrorView'),
    noOrders: document.getElementById('noOrdersView'),
    workspace: document.getElementById('orderWorkspace'),
    orderList: document.getElementById('orderList'),
    orderCount: document.getElementById('orderCount'),
    detailRegion: document.getElementById('detailRegion'),
    backToOrders: document.getElementById('backToOrdersButton'),
    detailEmpty: document.getElementById('detailEmptyView'),
    detailLoading: document.getElementById('detailLoadingView'),
    detailError: document.getElementById('detailErrorView'),
    detail: document.getElementById('orderDetail')
  };

  const state = {
    client: null,
    session: null,
    orders: [],
    ordersStatus: 'idle',
    selectedId: null,
    detail: null,
    detailStatus: 'idle',
    authMessage: null,
    portalMessage: null,
    authBusy: false,
    codeSetupBusy: false,
    logoutBusy: false,
    ordersRequest: 0,
    detailRequest: 0
  };

  function fallbackI18n() {
    let lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const listeners = new Set();
    const api = {
      getLang: () => lang,
      setLang(next) {
        lang = next === 'ar' ? 'ar' : 'en';
        api.apply(document);
        listeners.forEach((listener) => listener(lang));
      },
      t: (key) => key,
      apply(root) {
        (root || document).querySelectorAll('[data-en][data-ar]').forEach((element) => {
          element.textContent = element.getAttribute(`data-${lang}`) || '';
        });
      },
      onChange(callback) {
        listeners.add(callback);
        return () => listeners.delete(callback);
      }
    };
    return api;
  }

  const sharedI18n = window.OrderI18n;
  const i18n = sharedI18n || fallbackI18n();

  function lang() {
    const current = i18n.getLang();
    return current === 'ar' ? 'ar' : current === 'ru' ? 'ru' : 'en';
  }

  function hasTranslation(key) {
    return Object.prototype.hasOwnProperty.call(dictionary[lang()], key);
  }

  function t(key) {
    if (hasTranslation(key)) return dictionary[lang()][key];
    if (dictionary.en[key]) return dictionary.en[key];
    const shared = i18n.t(key);
    return shared && shared !== key ? shared : key;
  }

  function fill(template, values = {}) {
    return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(String(value)), template);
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

  function showMessage(element, message) {
    element.className = 'customer-message';
    if (!message) {
      element.hidden = true;
      element.replaceChildren();
      return;
    }
    if (message.type === 'error') element.classList.add('customer-message--error');
    if (message.type === 'neutral') element.classList.add('customer-message--neutral');
    element.textContent = fill(t(message.key), message.values);
    element.hidden = false;
  }

  function showPrimaryView(name) {
    const views = {
      loading: ui.authLoading,
      config: ui.config,
      fatal: ui.fatal,
      login: ui.login,
      portal: ui.portal
    };
    Object.entries(views).forEach(([key, element]) => {
      element.hidden = key !== name;
    });
  }

  function staticText(element) {
    const current = lang();
    if (current === 'ru') {
      const direct = element.getAttribute('data-ru');
      const en = element.getAttribute('data-en');
      const shared = window.SITE_RU || {};
      return direct || shared[en] || en || '';
    }
    return element.getAttribute(`data-${current}`) || '';
  }

  function updateAuthControls() {
    ui.loginSubmit.disabled = state.authBusy;
    ui.loginSubmit.textContent = state.authBusy ? t('sending') : staticText(ui.loginSubmit);
    ui.emailLogin.disabled = state.authBusy;
    ui.codeSetupSubmit.disabled = state.codeSetupBusy;
    ui.codeSetupSubmit.textContent = state.codeSetupBusy ? t('sending') : staticText(ui.codeSetupSubmit);
    ui.logout.disabled = state.logoutBusy;
    ui.logout.textContent = state.logoutBusy ? t('signingOut') : staticText(ui.logout);
  }

  function applyLanguage() {
    const current = lang();
    document.documentElement.lang = current;
    document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
    i18n.apply(document);
    const titleRu = current === 'ru' ? ((window.SITE_RU || {})[ui.title.getAttribute('data-en')] || ui.title.getAttribute('data-en')) : null;
    document.title = titleRu || ui.title.getAttribute(`data-${current}`) || document.title;
    document.querySelectorAll('[data-lang-btn]').forEach((button) => {
      const active = button.getAttribute('data-lang-btn') === current;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-placeholder-en][data-placeholder-ar]').forEach((input) => {
      input.placeholder = input.getAttribute(`data-placeholder-${current}`) || '';
    });
    ui.detailRegion.setAttribute('aria-label', t('orderDetailsRegion'));
    updateAuthControls();
    showMessage(ui.authMessage, state.authMessage);
    showMessage(ui.portalNotice, state.portalMessage);
    if (state.session) {
      renderAccount();
      if (state.ordersStatus === 'ready') renderOrderList();
      renderDetailState();
    }
  }

  function customerFor(order) {
    if (!order || !order.customers) return null;
    return Array.isArray(order.customers) ? order.customers[0] || null : order.customers;
  }

  function renderAccount() {
    const detailCustomer = customerFor(state.detail && state.detail.order);
    const listCustomer = customerFor(state.orders[0]);
    const customer = detailCustomer || listCustomer;
    ui.accountName.textContent = customer && customer.company_name ? customer.company_name : t('customerAccount');
    ui.accountEmail.textContent = state.session && state.session.user ? state.session.user.email || '' : '';
  }

  function orderName(order) {
    // 客户认自己的客户编码，标题优先显示它；缺失时才退回订单号。
    const customer = customerFor(order);
    return (customer && customer.code) || order.order_number || order.client_order_number || order.pi_number || t('unnamedOrder');
  }

  // 计划检查时间固定为确认日 +35 天，装柜时间为检查日 +4 天；数据库有值时以数据库为准。
  function addDays(dateString, days) {
    if (!dateString) return '';
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function plannedInspection(order) {
    return order.planned_inspection_on || addDays(order.confirmed_on, 35);
  }

  function plannedLoading(order) {
    const inspection = plannedInspection(order);
    return order.planned_loading_on || (inspection ? addDays(inspection, 4) : '');
  }

  function paymentTerms(order) {
    const deposit = Number(order.deposit_percent);
    if (!Number.isFinite(deposit) || deposit < 0 || deposit > 100) return order.incoterm;
    return fill(t('paymentTermsValue'), {
      deposit: formatNumber(deposit),
      balance: formatNumber(100 - deposit)
    });
  }

  function normalise(value) {
    return String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  }

  function translatedStatus(value) {
    const key = `status_${normalise(value)}`;
    return value && hasTranslation(key) ? t(key) : value || t('notAvailable');
  }

  function statusPill(value) {
    const safeClass = normalise(value).replace(/[^a-z0-9_]/g, '');
    return node('span', `status-pill${safeClass ? ` status-pill--${safeClass}` : ''}`, translatedStatus(value));
  }

  function translatedStage(value) {
    const key = `stage_${normalise(value)}`;
    return value && hasTranslation(key) ? t(key) : value || t('updateFallback');
  }

  function stageTag(value) {
    const safeClass = normalise(value).replace(/[^a-z0-9_]/g, '');
    return node('span', `stage-tag${safeClass ? ` stage-tag--${safeClass}` : ''}`, translatedStage(value));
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
    const options = includeTime
      ? { dateStyle: 'medium', timeStyle: 'short' }
      : { dateStyle: 'medium' };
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
    if (!Number.isFinite(number)) return `${String(value)}${currency ? ` ${currency}` : ''}`;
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

  function localised(record, field) {
    if (!record) return '';
    const preferred = record[`${field}_${lang()}`];
    const fallback = record[`${field}_${lang() === 'en' ? 'ar' : 'en'}`];
    return preferred || fallback || '';
  }

  function renderOrderList() {
    ui.orderList.replaceChildren();
    ui.orderCount.textContent = new Intl.NumberFormat(locale()).format(state.orders.length);
    state.orders.forEach((order) => {
      const active = String(order.id) === String(state.selectedId);
      const button = node('button', `order-list__item${active ? ' is-active' : ''}`);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(active));
      button.addEventListener('click', () => selectOrder(order.id));

      const top = node('span', 'order-list__top');
      const names = node('span');
      append(names,
        node('span', 'order-list__number', orderName(order))
      );
      append(top, names, statusPill(order.status));

      const meta = node('span', 'order-list__meta');
      append(meta,
        node('span', '', t('orderTotal')),
        node('span', '', formatAmount(order.total_amount, order.currency))
      );
      append(button, top, meta);
      ui.orderList.appendChild(button);
    });
  }

  function showOrdersState() {
    const loading = state.ordersStatus === 'loading';
    const error = state.ordersStatus === 'error';
    const ready = state.ordersStatus === 'ready';
    ui.ordersLoading.hidden = !loading;
    ui.ordersError.hidden = !error;
    ui.noOrders.hidden = !(ready && state.orders.length === 0);
    ui.workspace.hidden = !(ready && state.orders.length > 0);
  }

  function renderDetailState() {
    const selected = Boolean(state.selectedId);
    ui.workspace.classList.toggle('has-selection', selected);
    ui.backToOrders.hidden = !selected;
    ui.detailEmpty.hidden = selected || state.detailStatus !== 'idle';
    ui.detailLoading.hidden = state.detailStatus !== 'loading';
    ui.detailError.hidden = state.detailStatus !== 'error';
    ui.detail.hidden = state.detailStatus !== 'ready';
    if (state.detailStatus === 'ready' && state.detail) renderOrderDetail();
    else ui.detail.replaceChildren();
  }

  function resetSession() {
    state.ordersRequest += 1;
    state.detailRequest += 1;
    state.session = null;
    state.orders = [];
    state.ordersStatus = 'idle';
    state.selectedId = null;
    state.detail = null;
    state.detailStatus = 'idle';
    state.portalMessage = null;
    state.authMessage = null;
    state.logoutBusy = false;
    state.codeSetupBusy = false;
    ui.codeSetup.hidden = true;
    ui.codeSetupForm.reset();
    ui.loginForm.reset();
    ui.loginEmail.removeAttribute('aria-invalid');
    ui.loginCode.removeAttribute('aria-invalid');
    showMessage(ui.portalNotice, null);
    showMessage(ui.authMessage, null);
    showPrimaryView('login');
    updateAuthControls();
  }

  function activateSession(session) {
    const previousUser = state.session && state.session.user ? state.session.user.id : null;
    const nextUser = session && session.user ? session.user.id : null;
    state.session = session;
    if (previousUser !== nextUser) {
      state.selectedId = null;
      state.detail = null;
      state.detailStatus = 'idle';
    }
    state.authMessage = null;
    state.portalMessage = null;
    showMessage(ui.authMessage, null);
    showMessage(ui.portalNotice, null);
    showPrimaryView('portal');
    renderAccount();
    loadOrders();
    completePasswordSetup(session);
    if (session && session.user) logAccess('sign_in', {});
  }

  // 访问记录只供管理员查看；写入失败不能影响客户正常使用。
  function logAccess(action, options) {
    if (!state.client || !state.session || !state.session.user) return;
    const payload = {
      user_id: state.session.user.id,
      action,
      customer_id: (options && options.customerId) || null,
      order_id: (options && options.orderId) || null,
      detail: (options && options.detail) || null
    };
    state.client
      .from('access_logs')
      .insert(payload)
      .then(({ error }) => {
        if (error) console.warn('access log skipped', error.message);
      });
  }

  function rememberPendingCode(email, code) {
    try {
      localStorage.setItem(PENDING_ACCESS_KEY, JSON.stringify({ email, code }));
    } catch (_) { /* 无本地存储时，邮件回来后可在页面重新输入编号。 */ }
  }

  function setupRequested() {
    return new URL(window.location.href).searchParams.get('setup') === '1';
  }

  function clearSetupRequest() {
    const url = new URL(window.location.href);
    url.searchParams.delete('setup');
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  async function completePasswordSetup(session, enteredCode) {
    let pending = null;
    try {
      pending = JSON.parse(localStorage.getItem(PENDING_ACCESS_KEY) || 'null');
    } catch (_) { pending = null; }
    if (enteredCode && session && session.user) {
      pending = { email: session.user.email, code: enteredCode };
    }
    if (!session || !session.user) return;
    if (!pending || String(session.user.email || '').toLowerCase() !== String(pending.email || '').toLowerCase()) {
      ui.codeSetup.hidden = !setupRequested();
      return;
    }

    state.codeSetupBusy = true;
    updateAuthControls();
    try {
      const linked = await state.client.rpc('link_customer_with_code', { p_code: pending.code });
      if (linked.error) throw linked.error;
      if (!linked.data) {
        state.portalMessage = { type: 'error', key: 'invalidAccess' };
        ui.codeSetup.hidden = false;
        showMessage(ui.portalNotice, state.portalMessage);
        return;
      }
      const updated = await state.client.auth.updateUser({ password: pending.code });
      if (updated.error) {
        state.portalMessage = { type: 'error', key: 'passwordSetupError' };
        ui.codeSetup.hidden = false;
        showMessage(ui.portalNotice, state.portalMessage);
        return;
      }
      try { localStorage.removeItem(PENDING_ACCESS_KEY); } catch (_) { /* no-op */ }
      state.portalMessage = null;
      showMessage(ui.portalNotice, null);
      ui.codeSetup.hidden = true;
      ui.codeSetupForm.reset();
      clearSetupRequest();
      loadOrders();
    } catch (_) {
      state.portalMessage = { type: 'error', key: 'passwordSetupError' };
      ui.codeSetup.hidden = false;
      showMessage(ui.portalNotice, state.portalMessage);
    } finally {
      state.codeSetupBusy = false;
      updateAuthControls();
    }
  }

  function handleCodeSetup(event) {
    event.preventDefault();
    const code = ui.setupCode.value.trim();
    if (code.length < 6) {
      state.portalMessage = { type: 'error', key: 'validCode' };
      showMessage(ui.portalNotice, state.portalMessage);
      ui.setupCode.focus();
      return;
    }
    completePasswordSetup(state.session, code);
  }

  async function handleEmailLogin() {
    if (state.authBusy || !state.client) return;
    const email = ui.loginEmail.value.trim().toLowerCase();
    if (!email || !ui.loginEmail.validity.valid) {
      state.authMessage = { type: 'error', key: email ? 'validEmail' : 'enterEmail' };
      showMessage(ui.authMessage, state.authMessage);
      ui.loginEmail.focus();
      return;
    }
    state.authBusy = true;
    state.authMessage = null;
    showMessage(ui.authMessage, null);
    updateAuthControls();
    try {
      const redirect = new URL(window.location.href);
      redirect.hash = '';
      redirect.search = '';
      try { localStorage.removeItem(PENDING_ACCESS_KEY); } catch (_) { /* no-op */ }
      const { error } = await state.client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirect.href }
      });
      if (error) throw error;
      state.authMessage = { type: 'success', key: 'magicSent', values: { email } };
    } catch (_) {
      state.authMessage = { type: 'error', key: 'authSendError' };
    } finally {
      state.authBusy = false;
      showMessage(ui.authMessage, state.authMessage);
      updateAuthControls();
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    if (state.authBusy || !state.client) return;
    const email = ui.loginEmail.value.trim().toLowerCase();
    const code = ui.loginCode.value.trim();
    ui.loginEmail.value = email;
    if (!email) {
      ui.loginEmail.setAttribute('aria-invalid', 'true');
      state.authMessage = { type: 'error', key: 'enterEmail' };
      showMessage(ui.authMessage, state.authMessage);
      ui.loginEmail.focus();
      return;
    }
    if (!ui.loginEmail.validity.valid) {
      ui.loginEmail.setAttribute('aria-invalid', 'true');
      state.authMessage = { type: 'error', key: 'validEmail' };
      showMessage(ui.authMessage, state.authMessage);
      ui.loginEmail.focus();
      return;
    }
    if (code.length < 6) {
      ui.loginCode.setAttribute('aria-invalid', 'true');
      state.authMessage = { type: 'error', key: 'validCode' };
      showMessage(ui.authMessage, state.authMessage);
      ui.loginCode.focus();
      return;
    }

    ui.loginEmail.removeAttribute('aria-invalid');
    ui.loginCode.removeAttribute('aria-invalid');
    state.authBusy = true;
    state.authMessage = null;
    showMessage(ui.authMessage, null);
    updateAuthControls();

    try {
      try { localStorage.removeItem(PENDING_ACCESS_KEY); } catch (_) { /* no-op */ }
      const passwordLogin = await state.client.auth.signInWithPassword({ email, password: code });
      if (!passwordLogin.error) return;

      // 老客户或第一次使用者可能没有密码账号。先尝试直接创建；若项目要求
      // 邮箱确认或账号已存在，再用一次性邮件完成一次绑定，之后始终用编号登录。
      const redirect = new URL(window.location.href);
      redirect.hash = '';
      redirect.searchParams.set('setup', '1');
      rememberPendingCode(email, code);
      const registered = await state.client.auth.signUp({
        email,
        password: code,
        options: {
          emailRedirectTo: redirect.href,
          data: { customer_code: code }
        }
      });
      if (!registered.error) {
        if (registered.data && registered.data.session) return;
        const identities = registered.data && registered.data.user && registered.data.user.identities;
        if (Array.isArray(identities) && identities.length > 0) {
          state.authMessage = { type: 'success', key: 'firstLoginSent', values: { email } };
          return;
        }
      }

      const magic = await state.client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirect.href,
          data: { customer_code: code }
        }
      });
      if (magic.error) throw magic.error;
      state.authMessage = { type: 'success', key: 'firstLoginSent', values: { email } };
    } catch (_) {
      state.authMessage = { type: 'error', key: 'authFailed' };
    } finally {
      state.authBusy = false;
      ui.loginCode.value = '';
      showMessage(ui.authMessage, state.authMessage);
      updateAuthControls();
    }
  }

  async function handleLogout() {
    if (!state.client || state.logoutBusy) return;
    state.logoutBusy = true;
    state.portalMessage = null;
    showMessage(ui.portalNotice, null);
    updateAuthControls();
    const { error } = await state.client.auth.signOut();
    if (error) {
      state.logoutBusy = false;
      state.portalMessage = { type: 'error', key: 'logoutError' };
      showMessage(ui.portalNotice, state.portalMessage);
      updateAuthControls();
      return;
    }
    resetSession();
  }

  async function loadOrders() {
    if (!state.client || !state.session) return;
    const request = ++state.ordersRequest;
    state.ordersStatus = 'loading';
    state.portalMessage = null;
    showMessage(ui.portalNotice, null);
    showOrdersState();

    try {
      const { data, error } = await state.client
        .from('orders')
        .select(ORDER_SELECT)
        .order('confirmed_on', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      if (request !== state.ordersRequest) return;
      state.orders = Array.isArray(data) ? data : [];
      state.ordersStatus = 'ready';
      if (state.selectedId && !state.orders.some((order) => String(order.id) === String(state.selectedId))) {
        state.detailRequest += 1;
        state.selectedId = null;
        state.detail = null;
        state.detailStatus = 'idle';
      }
      renderAccount();
      renderOrderList();
      showOrdersState();
      renderDetailState();
    } catch (error) {
      if (request !== state.ordersRequest) return;
      state.ordersStatus = 'error';
      // 排查期显示原始错误，便于定位权限或字段问题；正常运行不影响客户。
      state.ordersErrorMessage = (error && (error.message || error.details || error.hint)) || String(error);
      showOrdersState();
      const box = ui.ordersError;
      if (box) {
        let debugLine = box.querySelector('[data-error-detail]');
        if (!debugLine) {
          debugLine = document.createElement('p');
          debugLine.setAttribute('data-error-detail', '');
          debugLine.style.cssText = 'margin-top:14px;font-size:12px;line-height:1.5;opacity:.7;word-break:break-all;';
          box.appendChild(debugLine);
        }
        debugLine.textContent = state.ordersErrorMessage;
      }
    }
  }

  function unwrap(result) {
    if (result.error) throw result.error;
    return Array.isArray(result.data) ? result.data : result.data || [];
  }

  async function signPrivateFile(file) {
    if (!file.storage_path) return { ...file, signedUrl: null, signError: true };
    try {
      const { data, error } = await state.client.storage
        .from(FILE_BUCKET)
        .createSignedUrl(file.storage_path, SIGNED_URL_SECONDS);
      if (error || !data || !data.signedUrl) throw error || new Error('Missing signed URL');
      return { ...file, signedUrl: data.signedUrl, signError: false };
    } catch (_) {
      return { ...file, signedUrl: null, signError: true };
    }
  }

  async function fetchOrderDetail(orderId) {
    const [orderResult, batchResult, itemResult, updateResult, fileResult, shipmentResult, paymentResult, billResult, billPaymentResult] = await Promise.all([
      state.client.from('orders').select(ORDER_SELECT).eq('id', orderId).single(),
      state.client.from('factory_batches').select('id,order_id,factory_code').eq('order_id', orderId).order('factory_code', { ascending: true }),
      state.client.from('order_items').select('id,order_id,factory_batch_id,model,description_en,description_ar,color,wattage,size_info,quantity,completed_quantity,unit,status').eq('order_id', orderId).order('model', { ascending: true }),
      state.client.from('progress_updates').select('id,order_id,factory_batch_id,stage,title_en,title_ar,note_en,note_ar,occurred_on,published_at').eq('order_id', orderId).not('published_at', 'is', null).order('occurred_on', { ascending: true }).order('created_at', { ascending: true }),
      state.client.from('order_files').select('id,order_id,progress_update_id,kind,storage_path,original_name,mime_type,size_bytes,created_at').eq('order_id', orderId).order('created_at', { ascending: true }),
      state.client.from('shipments').select('id,order_id,vessel_name,voyage,container_no,bl_no,etd,eta,current_location,carrier_tracking_url,status,last_updated').eq('order_id', orderId).order('last_updated', { ascending: false }),
      state.client.from('order_payments').select('id,order_id,kind,amount,currency,paid_on,method,reference,note_en,note_ar,note_ru,slip_file_id,created_at').eq('order_id', orderId).order('paid_on', { ascending: true }),
      state.client.from('factory_bills').select('id,order_id,factory_batch_id,amount,currency,note,created_at').eq('order_id', orderId),
      state.client.from('factory_bill_payments').select('id,bill_id,order_id,kind,amount,paid_on,method,note,created_at').eq('order_id', orderId).order('paid_on', { ascending: true })
    ]);

    if (orderResult.error) throw orderResult.error;
    if (!orderResult.data) throw new Error('Order not found');
    const batches = unwrap(batchResult);
    const items = unwrap(itemResult);
    const updates = unwrap(updateResult);
    // 只保留已发布进度下的文件；PI 等未绑定进度的文件照常显示。
    const publishedIds = new Set(updates.map((update) => update.id));
    const files = unwrap(fileResult).filter(
      (file) => !file.progress_update_id || publishedIds.has(file.progress_update_id)
    );
    const shipments = unwrap(shipmentResult);
    // 付款记录属于新升级表；尚未执行升级脚本时不影响其余订单内容。
    const payments = paymentResult.error ? [] : unwrap(paymentResult);
    // 客户账单同理：表不存在时按空数组处理。
    const factoryBills = billResult.error ? [] : unwrap(billResult);
    const factoryBillPayments = billPaymentResult.error ? [] : unwrap(billPaymentResult);
    const updateIds = updates.map((update) => update.id);
    let links = [];
    if (updateIds.length) {
      const linkResult = await state.client
        .from('progress_update_items')
        .select('progress_update_id,order_item_id')
        .in('progress_update_id', updateIds);
      links = unwrap(linkResult);
    }
    const signedFiles = await Promise.all(files.map(signPrivateFile));
    return { order: orderResult.data, batches, items, updates, files: signedFiles, shipments, links, payments, factoryBills, factoryBillPayments };
  }

  async function selectOrder(orderId) {
    if (!state.client || !state.session) return;
    const id = String(orderId);
    if (state.selectedId === id && state.detailStatus === 'loading') return;
    state.selectedId = id;
    state.detail = null;
    state.detailStatus = 'loading';
    const request = ++state.detailRequest;
    renderOrderList();
    renderDetailState();

    if (window.matchMedia('(max-width: 1019px)').matches) {
      window.requestAnimationFrame(() => {
        ui.detailRegion.scrollIntoView({ behavior: 'smooth', block: 'start' });
        ui.detailRegion.focus({ preventScroll: true });
      });
    }

    try {
      const detail = await fetchOrderDetail(orderId);
      if (request !== state.detailRequest || state.selectedId !== id) return;
      state.detail = detail;
      state.detailStatus = 'ready';
      renderAccount();
      renderDetailState();
      logAccess('order_view', {
        orderId: detail.order.id,
        customerId: detail.order.customer_id,
        detail: detail.order.order_number
      });
    } catch (_) {
      if (request !== state.detailRequest || state.selectedId !== id) return;
      state.detail = null;
      state.detailStatus = 'error';
      renderDetailState();
    }
  }

  function backToOrders() {
    state.detailRequest += 1;
    state.selectedId = null;
    state.detail = null;
    state.detailStatus = 'idle';
    renderOrderList();
    renderDetailState();
    const firstOrder = ui.orderList.querySelector('button');
    if (firstOrder) firstOrder.focus();
  }

  function fact(label, value, wide = false) {
    const wrapper = node('div', `detail-fact${wide ? ' detail-fact--wide' : ''}`);
    append(wrapper, node('dt', '', label), node('dd', '', value || t('notAvailable')));
    return wrapper;
  }

  function piControl(files) {
    const wrapper = node('div', 'detail-actions');
    const pi = files.filter((file) => normalise(file.kind) === 'pi').sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    })[0];
    let control;
    let note;
    if (pi && pi.signedUrl) {
      control = node('a', 'btn btn--dark', t('viewPi'));
      control.href = pi.signedUrl;
      control.target = '_blank';
      control.rel = 'noopener noreferrer';
      control.setAttribute('aria-label', `${t('viewPi')} — ${pi.original_name || t('viewPi')}`);
    } else {
      control = node('button', 'btn btn--dark', t('viewPi'));
      control.type = 'button';
      control.disabled = true;
      note = node('span', 'detail-pi-note', pi ? t('piUnavailable') : t('piNotUploaded'));
    }
    append(wrapper, control, note);
    return wrapper;
  }

  function renderOverview(detail) {
    const order = detail.order;
    const customer = customerFor(order);
    const section = node('section', 'detail-overview');
    const head = node('header', 'detail-overview__head');
    const heading = node('div');
    const titleRow = node('div', 'detail-title-row');
    append(titleRow, node('h2', '', orderName(order)), statusPill(order.status));
    const logo = customer && customer.logo_url ? node('img', 'detail-logo') : null;
    if (logo) {
      logo.src = customer.logo_url;
      logo.alt = customer.company_name || '';
      logo.loading = 'lazy';
    }
    append(heading,
      node('p', 'detail-kicker', t('orderOverview')),
      logo,
      titleRow,
      customer && customer.company_name ? node('p', 'detail-client', customer.company_name) : null
    );
    append(head, heading, piControl(detail.files));

    const inspection = plannedInspection(order);
    const loading = plannedLoading(order);
    const facts = node('dl', 'detail-facts');
    // 客户只看商务条件：订单号 / 客户 PO / PI 号不再展示，避免与工厂专属编号混淆。
    append(facts,
      fact(t('confirmedDate'), order.confirmed_on ? formatDate(order.confirmed_on) : t('awaitingConfirmation')),
      fact(t('paymentTerms'), paymentTerms(order)),
      fact(t('orderTotal'), formatAmount(order.total_amount, order.currency)),
      fact(t('plannedInspection'), inspection ? formatDate(inspection) : ''),
      fact(t('plannedLoading'), loading ? formatDate(loading) : '')
    );
    append(section, head, facts);

    const notes = localised(order, 'notes');
    if (notes) {
      const note = node('div', 'detail-note');
      append(note, node('strong', '', t('orderNotes')), node('p', '', notes));
      section.appendChild(note);
    }
    return section;
  }

  function factoryLabel(batch) {
    if (!batch || !batch.factory_code) return t('unassignedFactory');
    // 每个工厂有专属订单编号，直接显示该编号，不再加 Factory 前缀。
    return String(batch.factory_code);
  }

  function quantityWithUnit(quantity, unit) {
    const value = node('span', 'quantity-value');
    value.appendChild(document.createTextNode(formatNumber(quantity)));
    if (unit) append(value, document.createTextNode(' '), node('small', '', unit));
    return value;
  }

  function completionCell(item) {
    const cell = node('td', 'completion-cell');
    append(cell, node('span', 'completion-value', formatNumber(item.completed_quantity)));
    const quantity = Number(item.quantity);
    const completed = Number(item.completed_quantity || 0);
    if (Number.isFinite(quantity) && quantity > 0 && Number.isFinite(completed)) {
      const percentage = Math.max(0, Math.min(100, (completed / quantity) * 100));
      const track = node('div', 'completion-track');
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', fill(t('completionFor'), { model: item.model || t('model') }));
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
    append(row,
      node('td', 'item-model', item.model || t('notAvailable')),
      description
    );
    const ordered = node('td');
    ordered.appendChild(quantityWithUnit(item.quantity, item.unit));
    append(row, ordered, completionCell(item));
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
      node('span', 'factory-totals', fill(t('batchTotals'), {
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
      groups.appendChild(factoryGroup(batch, items));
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
    if (size < 1024 * 1024) return `${formatNumber((size / 1024).toFixed(1))} KB`;
    return `${formatNumber((size / (1024 * 1024)).toFixed(1))} MB`;
  }

  function isImage(file) {
    const mime = String(file.mime_type || '').toLowerCase();
    const name = String(file.original_name || '').toLowerCase();
    return mime.startsWith('image/') || (normalise(file.kind) === 'photo' && /\.(jpe?g|png|gif|webp|avif)$/.test(name));
  }

  function fileType(file) {
    const name = String(file.original_name || '');
    const extension = name.includes('.') ? name.split('.').pop() : '';
    if (extension && extension.length <= 6) return extension;
    const mimePart = String(file.mime_type || '').split('/').pop();
    return mimePart && mimePart.length <= 8 ? mimePart : t('file');
  }

  function logFileOpen(file) {
    const order = state.detail && state.detail.order;
    logAccess('file_open', {
      orderId: order ? order.id : null,
      customerId: order ? order.customer_id : null,
      detail: file.original_name || file.kind || null
    });
  }

  function photoCard(file) {
    const figure = node('figure', 'file-photo');
    const name = file.original_name || t('photo');
    if (file.signedUrl) {
      const link = node('a');
      link.href = file.signedUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', fill(t('openPhoto'), { name }));
      link.addEventListener('click', () => logFileOpen(file));
      const image = node('img');
      image.src = file.signedUrl;
      image.alt = name;
      image.loading = 'lazy';
      link.appendChild(image);
      figure.appendChild(link);
    } else {
      figure.appendChild(node('p', 'file-error', t('fileUnavailable')));
    }
    figure.appendChild(node('figcaption', '', name));
    return figure;
  }

  function documentKind(file) {
    const key = `kind_${normalise(file.kind)}`;
    return hasTranslation(key) ? t(key) : file.kind || t('attachment');
  }

  function attachmentLink(file) {
    if (!file.signedUrl) return node('p', 'file-error', `${file.original_name || t('attachment')}: ${t('fileUnavailable')}`);
    const name = file.original_name || t('attachment');
    const link = node('a', 'file-link');
    link.href = file.signedUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', fill(t('openAttachment'), { name }));
    link.addEventListener('click', () => logFileOpen(file));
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
    return update.occurred_on || update.published_at;
  }

  function latestFirst(a, b, primary, secondary) {
    const aDate = parseDate(a[primary] || a[secondary]);
    const bDate = parseDate(b[primary] || b[secondary]);
    const aTime = aDate ? aDate.getTime() : 0;
    const bTime = bDate ? bDate.getTime() : 0;
    if (bTime !== aTime) return bTime - aTime;
    const aSecondary = parseDate(a[secondary]);
    const bSecondary = parseDate(b[secondary]);
    return (bSecondary ? bSecondary.getTime() : 0) - (aSecondary ? aSecondary.getTime() : 0);
  }

  // 时间线按生产顺序从早到晚排列，PI 确认在最前，装柜、船期在最后。
  function earliestFirst(a, b, primary, secondary) {
    const aTime = (parseDate(a[primary] || a[secondary]) || new Date(0)).getTime();
    const bTime = (parseDate(b[primary] || b[secondary]) || new Date(0)).getTime();
    if (aTime !== bTime) return aTime - bTime;
    const aSecondary = (parseDate(a[secondary]) || new Date(0)).getTime();
    const bSecondary = (parseDate(b[secondary]) || new Date(0)).getTime();
    return aSecondary - bSecondary;
  }

  function timelineEntry(update, detail) {
    const entry = node('article', 'timeline-entry');
    const rail = node('div', 'timeline-entry__rail');
    rail.appendChild(node('span', 'timeline-entry__dot'));
    const body = node('div', 'timeline-entry__body');
    const meta = node('div', 'timeline-entry__meta');
    const batch = detail.batches.find((candidate) => String(candidate.id) === String(update.factory_batch_id));
    append(meta,
      stageTag(update.stage),
      node('time', 'timeline-entry__date', formatDate(updateDate(update))),
      batch ? node('span', 'timeline-entry__factory', factoryLabel(batch)) : null
    );
    const dateElement = meta.querySelector('time');
    if (updateDate(update)) dateElement.dateTime = String(updateDate(update));
    append(body,
      meta,
      node('h3', 'timeline-entry__title', localised(update, 'title') || translatedStage(update.stage))
    );

    const itemIds = detail.links
      .filter((link) => String(link.progress_update_id) === String(update.id))
      .map((link) => String(link.order_item_id));
    if (itemIds.length) {
      // 每个型号带上所属工厂的专属订单编号，客户才知道是哪个工厂做的。
      const models = detail.items
        .filter((item) => itemIds.includes(String(item.id)))
        .filter((item) => item.model)
        .map((item) => {
          const batch = detail.batches.find((candidate) => String(candidate.id) === String(item.factory_batch_id));
          const code = batch ? factoryLabel(batch) : '';
          return code ? `${code} · ${item.model}` : item.model;
        });
      if (models.length) {
        const related = node('p', 'timeline-entry__items');
        append(related, node('strong', '', `${t('relatedItems')}: `), document.createTextNode(models.join(', ')));
        body.appendChild(related);
      }
    }
    append(body, updateFiles(update, detail.files));
    append(entry, rail, body);
    return entry;
  }

  function renderDocuments(detail) {
    const section = node('section', 'detail-section detail-documents');
    section.appendChild(sectionHeading(t('documentsTitle'), t('documentsDescription')));
    const kinds = new Set(['pi', 'packing_list', 'bl', 'qc', 'inspection', 'other']);
    const documents = detail.files.filter((file) => kinds.has(normalise(file.kind)));
    if (!documents.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noDocuments')));
      return section;
    }
    const list = node('div', 'file-list document-centre-list');
    documents.slice().sort((a, b) => {
      const kindOrder = ['pi', 'packing_list', 'bl', 'qc', 'inspection', 'other'];
      const difference = kindOrder.indexOf(normalise(a.kind)) - kindOrder.indexOf(normalise(b.kind));
      return difference || (parseDate(b.created_at) || new Date(0)) - (parseDate(a.created_at) || new Date(0));
    }).forEach((file) => list.appendChild(attachmentLink(file)));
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
      Number.isFinite(total) && total > 0
        ? fact(t('paymentsRemaining'), formatAmount(Math.max(0, total - paid), currency))
        : fact(t('paymentsRemaining'), t('notAvailable'))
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
      const slip = detail.files.find((file) => String(file.id) === String(payment.slip_file_id));
      if (slip && slip.signedUrl) {
        const link = node('a', 'btn btn--ghost btn--sm', t('paymentOpenSlip'));
        link.href = slip.signedUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        slipCell.appendChild(link);
      } else {
        slipCell.textContent = slip ? t('fileUnavailable') : t('notAvailable');
      }
      row.appendChild(slipCell);
      tbody.appendChild(row);
    });
    append(table, head, tbody);
    tableWrap.appendChild(table);
    section.appendChild(tableWrap);
    return section;
  }

  // 客户可见的工厂账单：只有对客金额、定金/尾款记录与生产进度，不含工厂成本与提点。
  function renderFactoryBills(detail) {
    const codeOf = (bill) => {
      const batch = detail.batches.find((entry) => String(entry.id) === String(bill.factory_batch_id));
      return bill.factory_code || (batch && batch.factory_code) || t('billFactory');
    };
    const bills = (detail.factoryBills || []).slice().sort((a, b) => codeOf(a).localeCompare(codeOf(b)));
    if (!bills.length) return null;

    const section = node('section', 'detail-section detail-factory-bills');
    section.appendChild(sectionHeading(t('billTitle'), t('billDescription')));
    const paymentsOf = (bill) => (detail.factoryBillPayments || [])
      .filter((payment) => String(payment.bill_id) === String(bill.id));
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
      const payments = (detail.factoryBillPayments || [])
        .filter((payment) => String(payment.bill_id) === String(bill.id))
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
        head.appendChild(node('span', 'factory-totals', fill(t('billProgressValue'), {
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

  function renderTimeline(detail) {
    const section = node('section', 'detail-section');
    section.appendChild(sectionHeading(t('timelineTitle'), t('timelineDescription')));
    if (!detail.updates.length) {
      section.appendChild(node('p', 'detail-inline-empty', t('noUpdates')));
      return section;
    }
    const list = node('div', 'timeline-list');
    detail.updates.slice()
      .sort((a, b) => earliestFirst(a, b, 'occurred_on', 'published_at'))
      .forEach((update) => list.appendChild(timelineEntry(update, detail)));
    section.appendChild(list);
    return section;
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

  // 柜号对客户只显示前 7 位，其余打码；完整柜号只在后台可见。
  function maskContainer(value) {
    const text = String(value || '').trim();
    if (text.length <= 7) return text;
    return text.slice(0, 7) + '***';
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
      ? fill(t('lastUpdated'), { date: formatDate(shipment.last_updated, true) })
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
      .sort((a, b) => latestFirst(a, b, 'last_updated', 'etd'))
      .forEach((shipment) => grid.appendChild(shipmentCard(shipment)));
    section.appendChild(grid);
    return section;
  }

  function renderOrderDetail() {
    const detail = state.detail;
    ui.detail.replaceChildren();
    if (!detail) return;
    append(ui.detail,
      renderOverview(detail),
      renderItems(detail),
      renderDocuments(detail),
      renderPayments(detail),
      renderFactoryBills(detail),
      renderTimeline(detail),
      renderShipments(detail)
    );
  }

  function bindEvents() {
    if (!sharedI18n) {
      document.querySelectorAll('[data-lang-btn]').forEach((button) => {
        button.addEventListener('click', () => i18n.setLang(button.getAttribute('data-lang-btn')));
      });
    }
    ui.loginForm.addEventListener('submit', handleLogin);
    ui.loginEmail.addEventListener('input', () => ui.loginEmail.removeAttribute('aria-invalid'));
    ui.loginCode.addEventListener('input', () => ui.loginCode.removeAttribute('aria-invalid'));
    ui.emailLogin.addEventListener('click', handleEmailLogin);
    ui.codeSetupForm.addEventListener('submit', handleCodeSetup);
    ui.logout.addEventListener('click', handleLogout);
    ui.backToOrders.addEventListener('click', backToOrders);
    document.getElementById('retryOrdersButton').addEventListener('click', loadOrders);
    document.getElementById('retryDetailButton').addEventListener('click', () => {
      if (state.selectedId) selectOrder(state.selectedId);
    });
    document.getElementById('reloadPageButton').addEventListener('click', () => window.location.reload());
    i18n.onChange(applyLanguage);
  }

  async function initialise() {
    bindEvents();
    applyLanguage();
    document.querySelectorAll('[data-year]').forEach((element) => {
      element.textContent = String(new Date().getFullYear());
    });

    const config = window.AOFANDISI_ORDER_CONFIG || {};
    if (!String(config.supabaseUrl || '').trim() || !String(config.supabaseAnonKey || '').trim()) {
      showPrimaryView('config');
      return;
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      showPrimaryView('fatal');
      return;
    }

    try {
      state.client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    } catch (_) {
      showPrimaryView('fatal');
      return;
    }

    showPrimaryView('loading');
    const { data, error } = await state.client.auth.getSession();
    if (error) {
      state.authMessage = { type: 'error', key: 'sessionRestoreError' };
      showPrimaryView('login');
      showMessage(ui.authMessage, state.authMessage);
    } else if (data && data.session) {
      activateSession(data.session);
    } else {
      showPrimaryView('login');
    }

    state.client.auth.onAuthStateChange((event, session) => {
      window.setTimeout(() => {
        if (event === 'SIGNED_OUT') {
          resetSession();
          return;
        }
        if (!session) return;
        if (event === 'SIGNED_IN') {
          const currentUser = state.session && state.session.user ? state.session.user.id : null;
          const nextUser = session.user ? session.user.id : null;
          if (!state.session || currentUser !== nextUser || state.ordersStatus === 'idle') activateSession(session);
          else state.session = session;
        } else if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          state.session = session;
          renderAccount();
        }
      }, 0);
    });
  }

  initialise().catch(() => showPrimaryView('fatal'));
})();
