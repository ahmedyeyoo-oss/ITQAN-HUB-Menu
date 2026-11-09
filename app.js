/**
 * ITQAN HUB Training F&B Menu Application
 * Interactive Instructor & Attendee QR Ordering System with Admin Dashboard & Excel Export
 */

// Global Config & Storage Keys
const APP_CONFIG = {
  adminUser: "admin",
  adminPass: "ITqanDMenu1",
  ordersStorageKey: "itqan_fb_orders_db",
  attendeesStorageKey: "itqan_live_attendee_orders",
  customRestaurantsKey: "itqan_custom_restaurants",
  sessionAuthKey: "itqan_admin_authenticated",
  timerStorageKey: "itqan_order_timer_state",
  channelName: "itqan_orders_sync_channel"
};

// Application State
const state = {
  currentLang: 'ar', // 'ar' or 'en'
  isProjectorMode: false,
  isAdminLoggedIn: false,
  isAttendeeMode: false,
  selectedRestaurant: null,
  cart: {}, // { [mealId]: quantity }
  notes: {}, // { [mealId]: string }
  attendeesList: [], // [ { id, name, mealId, mealNameAr, mealNameEn, notes, timestamp } ]
  timer: {
    isRunning: false,
    durationMinutes: 15,
    remainingSeconds: 15 * 60,
    endTime: null,
    intervalId: null,
    isExpired: false
  },
  session: {
    courseName: "Cybersecurity & Cloud Systems",
    instructorName: "Eng. Instructor",
    room: "Lab 101",
    batch: "Batch #24",
    totalDays: 3,
    trainingDay: 1,
    deliveryNotes: "Delivery to ITQAN HUB Front Reception at 2:30 PM",
    timestamp: new Date()
  },
  currentViewingOrder: null,
  selectedBatchFilter: 'all',
  adminFilters: {
    search: '',
    restaurant: 'all',
    status: 'all'
  }
};

/**
 * Retrieve Custom Restaurants from Local Storage
 */
function getCustomRestaurants() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.customRestaurantsKey);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Save Custom Restaurants to Local Storage
 */
function saveCustomRestaurants(list) {
  try {
    localStorage.setItem(APP_CONFIG.customRestaurantsKey, JSON.stringify(list));
  } catch (e) {
    console.error("Error saving custom restaurants", e);
  }
}

/**
 * Get All Restaurants (Built-in + Custom Menus)
 */
function getAllRestaurants() {
  const custom = getCustomRestaurants();
  return [...RESTAURANTS_DATA, ...custom];
}

// Realtime Cross-Tab Sync Channel
let syncChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    syncChannel = new BroadcastChannel(APP_CONFIG.channelName);
    syncChannel.onmessage = (event) => {
      handleIncomingRealtimeEvent(event.data);
    };
  }
} catch (e) {
  console.log("BroadcastChannel initialized with fallback storage listeners.");
}

// Translations Dictionary
const I18N = {
  ar: {
    appTitle: "ITQAN HUB Training F&B Menu",
    appNavSubtitle: "نظام طلب وجبات المتدربين",
    sessionLabel: "بيانات التدريب",
    adminLabel: "لوحة الإدارة",
    qrLabel: "كود الـ QR للمتدربين",
    projectorMode: "شاشة العرض",
    langSwitch: "English",
    courseLabel: "الدورة التدريبية",
    instructorLabel: "اسم المحاضر",
    roomLabel: "القاعة / المعمل",
    dateLabel: "التاريخ والوقت",
    editSessionBtn: "تعديل البيانات",
    heroTagline: "قائمة وجبات المتدربين اليومية",
    heroMainTitle: "اختر المطعم للطلب اليوم",
    heroSubtitle: "يتم اختيار مطعم واحد فقط للمجموعة التدريبية، ثم يقوم المتدربون باختيار وجباتهم إما عبر مسح كود الـ QR بهواتفهم أو من خلال العدادات على الشاشة.",
    heroRule: "مسموح بالاختيار من مطعم واحد فقط لكل طلبية تدريب",
    chooseBtn: "اختيار المطعم وعرض الوجبات",
    changeRestaurantBtn: "تغيير المطعم",
    floatingTitle: "إجمالي الوجبات المحددة",
    floatingRestaurantPrefix: "مطعم:",
    btnClear: "تصفير العدادات",
    btnReview: "عرض تقرير الطلب وحفظه",
    modalReviewTitle: "تقرير طلبية طعام المتدربين - ITQAN HUB",
    btnBackEdit: "تعديل الوجبات",
    btnWhatsapp: "نسخ للواتساب",
    btnPrint: "طباعة مباشرة",
    btnSingleExcel: "تصدير إكسيل",
    btnDownloadPdf: "تنزيل PDF وحفظ الطلب",
    modalSessionTitle: "بيانات الورشة التدريبية والمحاضر",
    formCourse: "اسم الكورس / البرنامج التدريبي:",
    formInstructor: "اسم المحاضر / المشرف:",
    formRoom: "رقم القاعة / المعمل:",
    formBatch: "كود المجموعة / Batch:",
    formNotes: "ملاحظات إضافية للتوصيل:",
    btnCancel: "إلغاء",
    btnSave: "حفظ البيانات",
    mealsCount: "وجبات",
    attendeeNotePlaceholder: "أسماء المتدربين أو ملاحظات خاصة (اختياري)...",
    hotlinePrefix: "الخط الساخن:",
    noItemsSelected: "لم تقم باختيار أي وجبات بعد!",
    confirmChangeRestaurant: "لديك وجبات محددة بالفعل لهذا المطعم. تغيير المطعم سيقوم بتصفير الطلب الحالي. هل ترغب في المتابعة؟",
    orderClearedMsg: "تم تصفير الوجبات بنجاح.",
    copiedWhatsappMsg: "تم نسخ رسالة الواتساب بنجاح إلى الحافظة!",
    generatingPdfMsg: "جارٍ إنشاء ملف الـ PDF وتنزيله...",
    pdfDownloadedMsg: "تم حفظ الطلب وتنزيل تقرير الـ PDF بنجاح!",
    excelDownloadedMsg: "تم تصدير ملف الإكسيل بنجاح!",
    orderSavedMsg: "تم حفظ الطلبية في قاعدة البيانات وشيت الإكسيل بنجاح!",
    linkCopiedMsg: "تم نسخ رابط المتدربين بنجاح إلى الحافظة!",
    tableMealCol: "الوجبة",
    tableQtyCol: "العدد",
    tableNotesCol: "ملاحظات المتدربين",
    tableTotalRow: "الإجمالي الكلي",
    instructorSignature: "توقيع المحاضر / المشرف:",
    receiptStamp: "اعتماد إدارة ITQAN HUB",
    btnThermal: "بون استلام (80mm)"
  },
  en: {
    appTitle: "ITQAN HUB Training F&B Menu",
    appNavSubtitle: "Training F&B Ordering System",
    sessionLabel: "Training Info",
    adminLabel: "Admin Portal",
    qrLabel: "Attendee QR Code",
    projectorMode: "Projector Mode",
    langSwitch: "العربية",
    courseLabel: "Course Name",
    instructorLabel: "Instructor Name",
    roomLabel: "Room / Lab",
    dateLabel: "Date & Time",
    editSessionBtn: "Edit Info",
    heroTagline: "Daily Training Catering Menu",
    heroMainTitle: "Choose Restaurant for Today's Order",
    heroSubtitle: "Please select one single restaurant for the training session. Attendees can order directly by scanning the QR code on their mobile devices or via the screen counters.",
    heroRule: "Notice: Only one restaurant can be chosen per training batch order.",
    chooseBtn: "Select Restaurant & View Menu",
    changeRestaurantBtn: "Change Restaurant",
    floatingTitle: "Total Meals Selected",
    floatingRestaurantPrefix: "Restaurant:",
    btnClear: "Reset Quantities",
    btnReview: "Review Order & Save",
    modalReviewTitle: "Training F&B Order Report - ITQAN HUB",
    btnBackEdit: "Edit Quantities",
    btnWhatsapp: "Copy for WhatsApp",
    btnPrint: "Direct Print",
    btnSingleExcel: "Export Excel",
    btnDownloadPdf: "Download PDF & Save",
    modalSessionTitle: "Training Session & Instructor Details",
    formCourse: "Course / Training Program Name:",
    formInstructor: "Instructor / Supervisor Name:",
    formRoom: "Room / Training Lab:",
    formBatch: "Batch Code:",
    formNotes: "Delivery / Special Instructions:",
    btnCancel: "Cancel",
    btnSave: "Save Details",
    mealsCount: "Meals",
    attendeeNotePlaceholder: "Attendee names or special requests (optional)...",
    hotlinePrefix: "Hotline:",
    noItemsSelected: "You have not selected any meals yet!",
    confirmChangeRestaurant: "You already have items selected for this restaurant. Changing restaurant will reset your current order. Continue?",
    orderClearedMsg: "Current order has been reset.",
    copiedWhatsappMsg: "WhatsApp order message copied to clipboard!",
    generatingPdfMsg: "Generating branded PDF document...",
    pdfDownloadedMsg: "Order saved and PDF downloaded successfully!",
    excelDownloadedMsg: "Excel spreadsheet exported successfully!",
    orderSavedMsg: "Order saved to database & Excel successfully!",
    linkCopiedMsg: "Attendee order link copied to clipboard!",
    tableMealCol: "Meal Item",
    tableQtyCol: "Qty",
    tableNotesCol: "Attendee Notes",
    tableTotalRow: "Grand Total",
    instructorSignature: "Instructor / Supervisor Signature:",
    receiptStamp: "ITQAN HUB Management Approval",
    btnThermal: "Thermal Slip (80mm)"
  }
};

// DOM Elements
const elements = {
  // Views
  viewChooseRestaurant: document.getElementById('view-choose-restaurant'),
  viewMealSelection: document.getElementById('view-meal-selection'),
  viewAttendeeSelfOrder: document.getElementById('view-attendee-self-order'),
  viewAdminDashboard: document.getElementById('view-admin-dashboard'),
  sessionSummaryBar: document.getElementById('session-summary-bar'),

  // Containers
  restaurantsGrid: document.getElementById('restaurants-grid-container'),
  mealsGrid: document.getElementById('meals-grid-container'),
  floatingBar: document.getElementById('floating-summary-bar'),
  floatingTotalCount: document.getElementById('floating-total-count'),
  floatingRestaurantName: document.getElementById('floating-selected-restaurant-name'),
  attendeeChipsList: document.getElementById('attendee-chips-list'),
  liveAttendeeCount: document.getElementById('live-attendee-count'),
  
  // Active Restaurant Header
  activeRestaurantLogo: document.getElementById('active-restaurant-logo'),
  activeRestaurantBadge: document.getElementById('active-restaurant-badge'),
  activeRestaurantName: document.getElementById('active-restaurant-name'),
  activeRestaurantDesc: document.getElementById('active-restaurant-desc'),
  activeRestaurantHotline: document.getElementById('active-restaurant-hotline'),
  
  // Modals
  modalOrderReview: document.getElementById('modal-order-review'),
  modalSessionEdit: document.getElementById('modal-session-edit'),
  modalAdminLogin: document.getElementById('modal-admin-login'),
  modalAdminOrderDetails: document.getElementById('modal-admin-order-details'),
  modalQrProjector: document.getElementById('modal-qr-projector'),
  orderReviewBody: document.getElementById('order-review-body'),
  pdfPrintArea: document.getElementById('pdf-content-wrapper'),
  toastContainer: document.getElementById('toast-container'),

  // QR Modal Elements
  projectorQrcodeContainer: document.getElementById('projector-qrcode'),
  qrShareableUrl: document.getElementById('qr-shareable-url'),
  btnCopyQrLink: document.getElementById('btn-copy-qr-link'),
  btnOpenAttendeeTab: document.getElementById('btn-open-attendee-tab'),
  btnCloseQrModal: document.getElementById('btn-close-qr-modal'),
  btnOpenQrModal: document.getElementById('btn-open-qr-modal'),
  btnSessionShowQr: document.getElementById('btn-session-show-qr'),
  btnHeroLaunchQr: document.getElementById('btn-hero-launch-qr'),
  btnMealsOpenQr: document.getElementById('btn-meals-open-qr'),
  btnClearAttendeesList: document.getElementById('btn-clear-attendees-list'),
  qrModalSessionTag: document.getElementById('qr-modal-session-tag'),

  // Attendee Order View Elements
  attendeeInputName: document.getElementById('attendee-input-name'),
  attendeeInputNotes: document.getElementById('attendee-input-notes'),
  attendeeBoxRestLogo: document.getElementById('attendee-box-rest-logo'),
  attendeeBoxRestName: document.getElementById('attendee-box-rest-name'),
  attendeeHeaderSessionInfo: document.getElementById('attendee-header-session-info'),
  attendeeMealsPickerContainer: document.getElementById('attendee-meals-picker-container'),
  btnSubmitAttendeeOrder: document.getElementById('btn-submit-attendee-order'),
  attendeeSuccessBox: document.getElementById('attendee-success-box'),
  attendeeSuccessTitle: document.getElementById('attendee-success-title'),
  attendeeSuccessDesc: document.getElementById('attendee-success-desc'),
  attendeeTimerBanner: document.getElementById('attendee-timer-banner'),
  attendeeTimerClock: document.getElementById('attendee-timer-clock'),
  attendeeExpiredAlert: document.getElementById('attendee-expired-alert'),

  // Countdown Timer Elements
  orderTimerContainer: document.getElementById('order-timer-container'),
  timerClockBadge: document.getElementById('timer-clock-badge'),
  timerDigits: document.getElementById('timer-digits'),
  timerStatusTitle: document.getElementById('timer-status-title'),
  timerStatusDesc: document.getElementById('timer-status-desc'),
  timerStatusIcon: document.getElementById('timer-status-icon'),
  btnTimerToggle: document.getElementById('btn-timer-toggle'),
  lblTimerToggle: document.getElementById('lbl-timer-toggle'),
  iconTimerToggle: document.getElementById('icon-timer-toggle'),
  btnTimerReset: document.getElementById('btn-timer-reset'),
  qrModalTimerBox: document.getElementById('qr-modal-timer-box'),
  qrTimerDigits: document.getElementById('qr-timer-digits'),

  // Thermal Slip Print Elements
  btnPrintThermal: document.getElementById('btn-print-thermal'),
  btnDetailPrintThermal: document.getElementById('btn-detail-print-thermal'),
  thermalPrintArea: document.getElementById('thermal-print-area'),
  thermalContentWrapper: document.getElementById('thermal-content-wrapper'),

  // Admin Dashboard Elements
  statTotalOrders: document.getElementById('stat-total-orders'),
  statTotalMeals: document.getElementById('stat-total-meals'),
  statTodayMeals: document.getElementById('stat-today-meals'),
  statTopRestaurant: document.getElementById('stat-top-restaurant'),
  adminOrdersTbody: document.getElementById('admin-orders-tbody'),
  adminEmptyState: document.getElementById('admin-empty-state'),
  adminSearchInput: document.getElementById('admin-search-input'),
  adminFilterRestaurant: document.getElementById('admin-filter-restaurant'),
  adminFilterStatus: document.getElementById('admin-filter-status'),
  adminOrderDetailContent: document.getElementById('admin-order-detail-content'),
  adminLoginError: document.getElementById('admin-login-error'),
  adminUserInput: document.getElementById('admin-user-input'),
  adminPassInput: document.getElementById('admin-pass-input'),
  adminLiveAttendeesTbody: document.getElementById('admin-live-attendees-tbody'),
  adminLiveSessionSubtitle: document.getElementById('admin-live-session-subtitle'),

  // Admin Live Action Buttons
  btnAdminLiveExcel: document.getElementById('btn-admin-live-excel'),
  btnAdminLivePdf: document.getElementById('btn-admin-live-pdf'),
  btnAdminLiveFinalize: document.getElementById('btn-admin-live-finalize'),

  // UI Icons
  backArrowIcon: document.getElementById('back-arrow-icon'),

  // Buttons & Controls
  btnOpenAdmin: document.getElementById('btn-open-admin'),
  btnToggleLang: document.getElementById('btn-toggle-lang'),
  btnToggleProjector: document.getElementById('btn-toggle-projector'),
  btnOpenSessionModal: document.getElementById('btn-open-session-modal'),
  btnQuickEditSession: document.getElementById('btn-quick-edit-session'),
  btnCloseSessionModal: document.getElementById('btn-close-session-modal'),
  btnCancelSession: document.getElementById('btn-cancel-session'),
  btnSaveSession: document.getElementById('btn-save-session'),
  btnBrandHome: document.getElementById('btn-brand-home'),
  btnChangeRestaurant: document.getElementById('btn-change-restaurant'),
  btnClearCurrentOrder: document.getElementById('btn-clear-current-order'),
  btnOpenReviewModal: document.getElementById('btn-open-review-modal'),
  btnCloseReviewModal: document.getElementById('btn-close-review-modal'),
  btnBackToEdit: document.getElementById('btn-back-to-edit'),
  btnCopyWhatsapp: document.getElementById('btn-copy-whatsapp'),
  btnPrintOrder: document.getElementById('btn-print-order'),
  btnExportSingleExcel: document.getElementById('btn-export-single-excel'),
  btnDownloadPdf: document.getElementById('btn-download-pdf'),
  
  // Admin Action Buttons
  btnAdminExportAllExcel: document.getElementById('btn-admin-export-all-excel'),
  btnAdminExit: document.getElementById('btn-admin-exit'),
  btnAdminClearAll: document.getElementById('btn-admin-clear-all'),
  btnCloseAdminLogin: document.getElementById('btn-close-admin-login'),
  btnCloseAdminDetail: document.getElementById('btn-close-admin-detail'),
  btnCloseAdminDetailFooter: document.getElementById('btn-close-admin-detail-footer'),
  btnDetailExportExcel: document.getElementById('btn-detail-export-excel'),
  btnDetailDownloadPdf: document.getElementById('btn-detail-download-pdf'),

  // Multi-Day & Cost Elements
  dispTrainingDay: document.getElementById('disp-training-day'),
  chipTrainingDay: document.getElementById('chip-training-day'),
  inputTotalDays: document.getElementById('input-total-days'),
  inputTrainingDay: document.getElementById('input-training-day'),
  floatingTotalCost: document.getElementById('floating-total-cost'),

  // Admin Tab Switcher
  tabBtnOrders: document.getElementById('tab-btn-orders'),
  tabBtnMenus: document.getElementById('tab-btn-menus'),
  adminTabOrdersContent: document.getElementById('admin-tab-orders-content'),
  adminTabMenusContent: document.getElementById('admin-tab-menus-content'),

  // Multi-day Batch Summary Card
  statTotalCosts: document.getElementById('stat-total-costs'),
  selectMultidayBatch: document.getElementById('select-multiday-batch'),
  btnExportBatchExcel: document.getElementById('btn-export-batch-excel'),
  btnPrintBatchInvoice: document.getElementById('btn-print-batch-invoice'),
  multidayMetricsContainer: document.getElementById('multiday-metrics-container'),
  multidayOrdersTbody: document.getElementById('multiday-orders-tbody'),
  multidayOrdersTfoot: document.getElementById('multiday-orders-tfoot'),

  // Menu Manager (Admin Tab 2)
  btnAdminAddRestaurant: document.getElementById('btn-admin-add-restaurant'),
  adminMenuManagerGrid: document.getElementById('admin-menu-manager-grid'),

  // Manage Menu Modal
  modalManageMenu: document.getElementById('modal-manage-menu'),
  modalManageMenuTitle: document.getElementById('modal-manage-menu-title'),
  btnCloseManageMenuModal: document.getElementById('btn-close-manage-menu-modal'),
  btnCancelManageMenu: document.getElementById('btn-cancel-manage-menu'),
  btnSaveManageMenu: document.getElementById('btn-save-manage-menu'),
  btnBuilderAddMeal: document.getElementById('btn-builder-add-meal'),
  menuBuilderMealsContainer: document.getElementById('menu-builder-meals-container'),
  inputRestId: document.getElementById('input-rest-id'),
  inputRestNameAr: document.getElementById('input-rest-name-ar'),
  inputRestNameEn: document.getElementById('input-rest-name-en'),
  inputRestCatAr: document.getElementById('input-rest-cat-ar'),
  inputRestCatEn: document.getElementById('input-rest-cat-en'),
  inputRestHotline: document.getElementById('input-rest-hotline'),
  inputRestColor: document.getElementById('input-rest-color'),
  inputRestBadgeAr: document.getElementById('input-rest-badge-ar'),
  inputRestBadgeEn: document.getElementById('input-rest-badge-en'),
  inputRestIcon: document.getElementById('input-rest-icon'),

  // Session Inputs & Displays
  dispCourseName: document.getElementById('disp-course-name'),
  dispInstructorName: document.getElementById('disp-instructor-name'),
  dispRoomName: document.getElementById('disp-room-name'),
  dispOrderDate: document.getElementById('disp-order-date'),
  inputCourseName: document.getElementById('input-course-name'),
  inputInstructorName: document.getElementById('input-instructor-name'),
  inputRoomName: document.getElementById('input-room-name'),
  inputBatchCode: document.getElementById('input-batch-code'),
  inputSessionNotes: document.getElementById('input-session-notes')
};

/**
 * Initialize Application
 */
function initApp() {
  updateDateTimeDisplay();
  updateSessionDisplay();
  loadLiveAttendeeOrders();
  renderRestaurants();
  applyLanguage(state.currentLang);
  initTimerState();
  setupEventListeners();
  setInterval(updateDateTimeDisplay, 60000);

  // Check URL parameters for Attendee Self-Service Mode
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('mode') === 'attendee') {
    const targetRestId = urlParams.get('restaurant') || 'awlad-tata';
    const allRests = getAllRestaurants();
    const rest = allRests.find(r => r.id === targetRestId) || allRests[0];
    state.selectedRestaurant = rest;
    openAttendeeSelfServiceView();
  }

  // Check Admin Login State
  if (sessionStorage.getItem(APP_CONFIG.sessionAuthKey) === 'true') {
    state.isAdminLoggedIn = true;
  }

  // Cross-Tab storage listener
  window.addEventListener('storage', (e) => {
    if (e.key === APP_CONFIG.attendeesStorageKey) {
      loadLiveAttendeeOrders();
    } else if (e.key === APP_CONFIG.timerStorageKey) {
      loadTimerState();
    }
  });
}

/**
 * Update Date and Time Display
 */
function updateDateTimeDisplay() {
  const now = new Date();
  state.session.timestamp = now;
  const options = { 
    weekday: 'short', 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  };
  const locale = state.currentLang === 'ar' ? 'ar-EG' : 'en-US';
  if (elements.dispOrderDate) {
    elements.dispOrderDate.textContent = now.toLocaleDateString(locale, options);
  }
}

/**
 * Apply Language & Direction
 */
function applyLanguage(lang) {
  state.currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const t = I18N[lang];

  // Navigation Labels
  document.getElementById('app-nav-subtitle').textContent = t.appNavSubtitle;
  document.getElementById('nav-session-label').textContent = t.sessionLabel;
  document.getElementById('nav-admin-label').textContent = t.adminLabel;
  document.getElementById('nav-qr-label').textContent = t.qrLabel;
  document.getElementById('label-projector-mode').textContent = t.projectorMode;
  document.getElementById('label-lang-switch').textContent = t.langSwitch;

  // Session Bar
  document.getElementById('lbl-course').textContent = t.courseLabel;
  document.getElementById('lbl-instructor').textContent = t.instructorLabel;
  document.getElementById('lbl-room').textContent = t.roomLabel;
  document.getElementById('lbl-date').textContent = t.dateLabel;
  document.getElementById('lbl-edit-session-btn').textContent = t.editSessionBtn;

  // Hero Section
  document.getElementById('hero-tagline').textContent = t.heroTagline;
  document.getElementById('hero-main-title').textContent = t.heroMainTitle;
  document.getElementById('hero-subtitle').textContent = t.heroSubtitle;
  document.getElementById('hero-rule-text').textContent = t.heroRule;

  // Floating Bar & Buttons
  document.getElementById('lbl-floating-title').textContent = t.floatingTitle;
  document.getElementById('lbl-btn-clear').textContent = t.btnClear;
  document.getElementById('lbl-btn-review').textContent = t.btnReview;
  document.getElementById('lbl-change-restaurant-btn').textContent = t.changeRestaurantBtn;

  // Modal Review Labels
  document.getElementById('modal-review-title').textContent = t.modalReviewTitle;
  document.getElementById('lbl-btn-back-edit').textContent = t.btnBackEdit;
  document.getElementById('lbl-btn-whatsapp').textContent = t.btnWhatsapp;
  document.getElementById('lbl-btn-print').textContent = t.btnPrint;
  const lblThermal = document.getElementById('lbl-btn-thermal');
  if (lblThermal) lblThermal.textContent = t.btnThermal;
  document.getElementById('lbl-btn-single-excel').textContent = t.btnSingleExcel;
  document.getElementById('lbl-btn-download-pdf').textContent = t.btnDownloadPdf;

  // Modal Session Edit Labels
  document.getElementById('modal-session-title').textContent = t.modalSessionTitle;
  document.getElementById('lbl-form-course').textContent = t.formCourse;
  document.getElementById('lbl-form-instructor').textContent = t.formInstructor;
  document.getElementById('lbl-form-room').textContent = t.formRoom;
  document.getElementById('lbl-form-batch').textContent = t.formBatch;
  document.getElementById('lbl-form-notes').textContent = t.formNotes;
  document.getElementById('btn-cancel-session').textContent = t.btnCancel;
  document.getElementById('btn-save-session').textContent = t.btnSave;

  // Toggle back arrow direction for RTL vs LTR
  if (elements.backArrowIcon) {
    elements.backArrowIcon.className = lang === 'ar' ? 'fa-solid fa-arrow-right-from-bracket' : 'fa-solid fa-arrow-left-from-bracket';
  }

  // Re-render
  renderRestaurants();
  if (state.selectedRestaurant) {
    renderMealsView(state.selectedRestaurant);
  }
  if (elements.viewAdminDashboard && elements.viewAdminDashboard.style.display !== 'none') {
    renderAdminDashboard();
  }
  updateDateTimeDisplay();
  updateFloatingBar();
  updateTimerUI();
}

/**
 * Render Home Screen Restaurants Grid
 */
function renderRestaurants() {
  const isAr = state.currentLang === 'ar';
  const t = I18N[state.currentLang];
  const allRestaurants = getAllRestaurants();

  elements.restaurantsGrid.innerHTML = allRestaurants.map(rest => {
    const isSelected = state.selectedRestaurant && state.selectedRestaurant.id === rest.id;
    const isCustom = rest.isCustom;
    return `
      <div class="restaurant-card ${isSelected ? 'active-selected' : ''}" data-restaurant-id="${rest.id}">
        <div class="restaurant-logo-container">
          ${rest.logoSvg}
        </div>
        <div style="display: flex; gap: 0.35rem; align-items: center; justify-content: center; flex-wrap: wrap;">
          <div class="restaurant-badge-tag">${isAr ? rest.badgeTextAr : rest.badgeText}</div>
          ${isCustom ? `<span style="font-size: 0.72rem; background: var(--itqan-green-500); color: #0c1836; font-weight: 800; padding: 2px 6px; border-radius: 4px;">${isAr ? 'مخصص' : 'Custom'}</span>` : ''}
        </div>
        <h3 class="restaurant-name">${isAr ? rest.nameAr : rest.nameEn}</h3>
        <p class="restaurant-category">${isAr ? rest.categoryAr : rest.categoryEn}</p>
        
        <div class="restaurant-footer-meta">
          <div class="hotline-chip">
            <i class="fa-solid fa-phone"></i>
            <span>${rest.hotline}</span>
          </div>
          <div>
            <strong>${rest.meals.length}</strong> ${t.mealsCount}
          </div>
        </div>

        <button class="btn-select-restaurant">
          <span>${t.chooseBtn}</span>
          <i class="fa-solid ${isAr ? 'fa-arrow-left' : 'fa-arrow-right'}"></i>
        </button>
      </div>
    `;
  }).join('');

  // Add Click Listeners
  document.querySelectorAll('.restaurant-card').forEach(card => {
    card.addEventListener('click', () => {
      const restId = card.getAttribute('data-restaurant-id');
      selectRestaurant(restId);
    });
  });
}

/**
 * Select Restaurant and switch to Meal Ordering Board
 */
function selectRestaurant(restId) {
  const restaurant = getAllRestaurants().find(r => r.id === restId);
  if (!restaurant) return;

  const currentTotal = getTotalMealCount();
  if (state.selectedRestaurant && state.selectedRestaurant.id !== restId && currentTotal > 0) {
    const confirmSwitch = confirm(I18N[state.currentLang].confirmChangeRestaurant);
    if (!confirmSwitch) return;
    state.cart = {};
    state.notes = {};
    state.attendeesList = [];
    saveLiveAttendeeOrders();
  }

  state.selectedRestaurant = restaurant;
  renderMealsView(restaurant);

  elements.viewChooseRestaurant.style.display = 'none';
  elements.viewAdminDashboard.style.display = 'none';
  elements.viewAttendeeSelfOrder.style.display = 'none';
  elements.sessionSummaryBar.style.display = 'flex';
  elements.viewMealSelection.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  updateFloatingBar();
  renderLiveAttendeeChips();
}

/**
 * Render Meal Selection Screen for the Chosen Restaurant
 */
function renderMealsView(restaurant) {
  const isAr = state.currentLang === 'ar';
  const t = I18N[state.currentLang];

  elements.activeRestaurantLogo.innerHTML = restaurant.logoSvg;
  elements.activeRestaurantBadge.textContent = isAr ? restaurant.badgeTextAr : restaurant.badgeText;
  elements.activeRestaurantName.textContent = isAr ? restaurant.nameAr : restaurant.nameEn;
  elements.activeRestaurantDesc.textContent = isAr ? restaurant.categoryAr : restaurant.categoryEn;
  elements.activeRestaurantHotline.innerHTML = `<i class="fa-solid fa-phone"></i> <span>${t.hotlinePrefix} ${restaurant.hotline}</span>`;

  elements.mealsGrid.innerHTML = restaurant.meals.map(meal => {
    const qty = state.cart[meal.id] || 0;
    const note = state.notes[meal.id] || '';
    const hasItems = qty > 0;
    const mealPrice = Number(meal.price) || 150;

    return `
      <div class="meal-card ${hasItems ? 'has-items' : ''}" id="meal-card-${meal.id}">
        
        <div>
          <div class="meal-card-top">
            <div class="meal-icon-badge">
              <i class="fa-solid ${meal.icon || 'fa-utensils'}"></i>
            </div>
            <div style="display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap;">
              <span class="meal-price-tag"><i class="fa-solid fa-coins"></i> ${mealPrice} ${isAr ? 'ج.م' : 'EGP'}</span>
              <span class="meal-tag">${isAr ? (meal.tagAr || meal.tag) : (meal.tag || meal.tagAr)}</span>
            </div>
          </div>

          <h3 class="meal-title-ar">${isAr ? meal.nameAr : meal.nameEn}</h3>
          <div class="meal-title-en">${isAr ? meal.nameEn : meal.nameAr}</div>
          <p class="meal-desc">${isAr ? (meal.descAr || meal.descEn) : (meal.descEn || meal.descAr)}</p>
        </div>

        <div>
          <div class="meal-counter-bar">
            <button class="counter-btn btn-minus" data-meal-id="${meal.id}" ${qty === 0 ? 'disabled' : ''}>
              <i class="fa-solid fa-minus"></i>
            </button>
            
            <div class="counter-value-display">
              <span class="counter-number" id="qty-num-${meal.id}">${qty}</span>
              <span class="counter-label">${t.mealsCount}</span>
            </div>

            <button class="counter-btn btn-plus" data-meal-id="${meal.id}">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>

          <div class="meal-attendee-note">
            <input 
              type="text" 
              class="note-input" 
              data-meal-id="${meal.id}"
              placeholder="${t.attendeeNotePlaceholder}"
              value="${escapeHtml(note)}"
            />
          </div>
        </div>

      </div>
    `;
  }).join('');

  document.querySelectorAll('.btn-plus').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mealId = btn.getAttribute('data-meal-id');
      changeMealQuantity(mealId, 1);
    });
  });

  document.querySelectorAll('.btn-minus').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mealId = btn.getAttribute('data-meal-id');
      changeMealQuantity(mealId, -1);
    });
  });

  document.querySelectorAll('.note-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const mealId = input.getAttribute('data-meal-id');
      state.notes[mealId] = e.target.value.trim();
    });
  });
}

/**
 * Increment / Decrement Meal Quantity
 */
function changeMealQuantity(mealId, delta) {
  const currentQty = state.cart[mealId] || 0;
  const newQty = Math.max(0, currentQty + delta);

  if (newQty === 0) {
    delete state.cart[mealId];
  } else {
    state.cart[mealId] = newQty;
  }

  const qtyEl = document.getElementById(`qty-num-${mealId}`);
  const cardEl = document.getElementById(`meal-card-${mealId}`);
  const minusBtn = cardEl ? cardEl.querySelector('.btn-minus') : null;

  if (qtyEl) {
    qtyEl.textContent = newQty;
    qtyEl.style.transform = 'scale(1.3)';
    setTimeout(() => { qtyEl.style.transform = 'scale(1)'; }, 150);
  }

  if (cardEl) {
    if (newQty > 0) cardEl.classList.add('has-items');
    else cardEl.classList.remove('has-items');
  }

  if (minusBtn) {
    minusBtn.disabled = (newQty === 0);
  }

  updateFloatingBar();
}

/**
 * Calculate Total Selected Meals
 */
function getTotalMealCount() {
  return Object.values(state.cart).reduce((sum, count) => sum + count, 0);
}

/**
 * Calculate Total Order Cost in EGP
 */
function getTotalCost() {
  if (!state.selectedRestaurant) return 0;
  return state.selectedRestaurant.meals.reduce((sum, meal) => {
    const qty = state.cart[meal.id] || 0;
    const price = Number(meal.price) || 150;
    return sum + (qty * price);
  }, 0);
}

/**
 * Update the Bottom Sticky Summary Bar
 */
function updateFloatingBar() {
  const total = getTotalMealCount();
  const totalCost = getTotalCost();
  const isAr = state.currentLang === 'ar';
  const t = I18N[state.currentLang];

  if (elements.floatingTotalCount) {
    elements.floatingTotalCount.textContent = total;
  }

  if (elements.floatingTotalCost) {
    elements.floatingTotalCost.textContent = `${totalCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}`;
  }

  if (state.selectedRestaurant && elements.floatingRestaurantName) {
    elements.floatingRestaurantName.textContent = `${t.floatingRestaurantPrefix} ${isAr ? state.selectedRestaurant.nameAr : state.selectedRestaurant.nameEn}`;
  }

  const isMealViewVisible = elements.viewMealSelection && elements.viewMealSelection.style.display !== 'none';
  if (total > 0 && state.selectedRestaurant && isMealViewVisible) {
    elements.floatingBar.classList.remove('hidden');
  } else {
    elements.floatingBar.classList.add('hidden');
  }
}

/**
 * Return to Home View
 */
function returnToHomeView() {
  elements.viewMealSelection.style.display = 'none';
  elements.viewAdminDashboard.style.display = 'none';
  elements.viewAttendeeSelfOrder.style.display = 'none';
  elements.sessionSummaryBar.style.display = 'flex';
  elements.viewChooseRestaurant.style.display = 'block';
  updateFloatingBar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * ==========================================================================
 * LIVE QR CODE GENERATOR & ATTENDEE ORDERING SYSTEM
 * ==========================================================================
 */

/**
 * Generate and Show the Projector QR Code Modal
 */
function showProjectorQrModal() {
  const allRests = getAllRestaurants();
  const restaurant = state.selectedRestaurant || allRests[0];
  
  // Construct attendee shareable URL
  const baseUrl = window.location.origin + window.location.pathname;
  const attendeeUrl = `${baseUrl}?mode=attendee&restaurant=${restaurant.id}&room=${encodeURIComponent(state.session.room)}&batch=${encodeURIComponent(state.session.batch)}`;

  elements.qrShareableUrl.value = attendeeUrl;
  elements.qrModalSessionTag.innerHTML = `<span>${escapeHtml(state.session.courseName)} • ${escapeHtml(state.session.room)}</span> - <strong>${escapeHtml(state.session.batch)} (اليوم ${state.session.trainingDay} من ${state.session.totalDays})</strong>`;

  // Generate QR Code using QRCode.js
  elements.projectorQrcodeContainer.innerHTML = '';
  if (typeof QRCode !== 'undefined') {
    new QRCode(elements.projectorQrcodeContainer, {
      text: attendeeUrl,
      width: 220,
      height: 220,
      colorDark: "#0c1836",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });
  } else {
    elements.projectorQrcodeContainer.innerHTML = `<p style="color: #ef4444;">QRCode library loading...</p>`;
  }

  elements.modalQrProjector.classList.add('active');
}

/**
 * Open Attendee Self-Service Ordering Screen
 */
function openAttendeeSelfServiceView() {
  state.isAttendeeMode = true;
  const allRests = getAllRestaurants();
  const restaurant = state.selectedRestaurant || allRests[0];
  const isAr = state.currentLang === 'ar';

  elements.viewChooseRestaurant.style.display = 'none';
  elements.viewMealSelection.style.display = 'none';
  elements.viewAdminDashboard.style.display = 'none';
  elements.sessionSummaryBar.style.display = 'none';
  elements.floatingBar.classList.add('hidden');
  elements.viewAttendeeSelfOrder.style.display = 'block';

  elements.attendeeHeaderSessionInfo.textContent = `${state.session.courseName} • ${state.session.room} (${state.session.batch} - ${isAr ? `اليوم ${state.session.trainingDay} من ${state.session.totalDays}` : `Day ${state.session.trainingDay} of ${state.session.totalDays}`})`;
  elements.attendeeBoxRestLogo.innerHTML = restaurant.logoSvg;
  elements.attendeeBoxRestName.textContent = isAr ? restaurant.nameAr : restaurant.nameEn;

  // Render Meal Radio List
  elements.attendeeMealsPickerContainer.innerHTML = restaurant.meals.map((meal, index) => {
    const mealPrice = Number(meal.price) || 150;
    return `
      <div class="attendee-meal-item ${index === 0 ? 'selected' : ''}" data-meal-id="${meal.id}">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <input type="radio" name="attendee_chosen_meal" value="${meal.id}" class="attendee-meal-radio" ${index === 0 ? 'checked' : ''}>
          <div>
            <strong style="font-size: 1rem; color: var(--text-main);">${isAr ? meal.nameAr : meal.nameEn}</strong>
            <div style="font-size: 0.8rem; color: var(--text-muted);">${isAr ? meal.nameEn : meal.nameAr}</div>
          </div>
        </div>
        <div style="display: flex; gap: 0.4rem; align-items: center;">
          <span class="meal-price-tag" style="font-size: 0.82rem; padding: 0.2rem 0.5rem;"><i class="fa-solid fa-coins"></i> ${mealPrice} ${isAr ? 'ج.م' : 'EGP'}</span>
          <span class="meal-tag">${isAr ? (meal.tagAr || meal.tag) : (meal.tag || meal.tagAr)}</span>
        </div>
      </div>
    `;
  }).join('');

  // Radio selection listeners
  document.querySelectorAll('.attendee-meal-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.attendee-meal-item').forEach(i => i.classList.remove('selected'));
      item.classList.add('selected');
      const radio = item.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Process and Submit Individual Attendee Order
 */
function submitAttendeeOrder() {
  if (state.timer.isExpired) {
    showToast(
      state.currentLang === 'ar'
        ? "عذراً، تم إغلاق باب تسجيل الطلبات لانتهاء المهلة الزمنية!"
        : "Sorry, order cut-off time has passed for this session!",
      "error"
    );
    return;
  }

  const name = elements.attendeeInputName.value.trim();
  if (!name) {
    showToast(state.currentLang === 'ar' ? "يرجى كتابة اسمك أولاً!" : "Please enter your full name!", "warning");
    elements.attendeeInputName.focus();
    return;
  }

  const selectedRadio = document.querySelector('input[name="attendee_chosen_meal"]:checked');
  if (!selectedRadio) {
    showToast(state.currentLang === 'ar' ? "يرجى اختيار وجبة!" : "Please select a meal!", "warning");
    return;
  }

  const mealId = selectedRadio.value;
  const restaurant = state.selectedRestaurant || RESTAURANTS_DATA[0];
  const meal = restaurant.meals.find(m => m.id === mealId);
  const notes = elements.attendeeInputNotes.value.trim();

  // Check if attendee has already submitted an order
  const existingIdx = state.attendeesList.findIndex(a => a.name.toLowerCase() === name.toLowerCase());
  if (existingIdx !== -1) {
    const isAr = state.currentLang === 'ar';
    const confirmUpdate = confirm(isAr
      ? `يوجد طلب سابق مسجل باسم "${name}". هل ترغب في تحديث وجبتك إلى "${meal ? meal.nameAr : ''}"؟`
      : `An order already exists under "${name}". Do you want to update your choice to "${meal ? meal.nameEn : ''}"?`
    );
    if (!confirmUpdate) return;

    state.attendeesList[existingIdx].mealId = mealId;
    state.attendeesList[existingIdx].mealNameAr = meal ? meal.nameAr : '';
    state.attendeesList[existingIdx].mealNameEn = meal ? meal.nameEn : '';
    state.attendeesList[existingIdx].restaurantId = restaurant.id;
    state.attendeesList[existingIdx].notes = notes;
    state.attendeesList[existingIdx].timestamp = new Date().toISOString();
    state.attendeesList[existingIdx].formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else {
    const attendeeRecord = {
      id: `ATT-${Date.now().toString().slice(-4)}`,
      name: name,
      mealId: mealId,
      mealNameAr: meal ? meal.nameAr : '',
      mealNameEn: meal ? meal.nameEn : '',
      restaurantId: restaurant.id,
      notes: notes,
      timestamp: new Date().toISOString(),
      formattedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    state.attendeesList.push(attendeeRecord);
  }

  // Save to persistent storage and synchronize
  saveLiveAttendeeOrders();

  // Broadcast realtime event to Instructor and Admin tabs
  if (syncChannel) {
    syncChannel.postMessage({
      type: "NEW_ATTENDEE_ORDER",
      payload: {
        name: name,
        mealNameAr: meal ? meal.nameAr : '',
        mealNameEn: meal ? meal.nameEn : ''
      }
    });
  }

  // Show Success Box
  elements.btnSubmitAttendeeOrder.style.display = 'none';
  if (elements.attendeeSuccessBox) {
    elements.attendeeSuccessBox.style.display = 'block';
  }
  if (elements.attendeeSuccessTitle) {
    elements.attendeeSuccessTitle.textContent = state.currentLang === 'ar'
      ? `تم تسجيل وجبتك بنجاح يا ${name}!`
      : `Your order has been registered, ${name}!`;
  }
  if (elements.attendeeSuccessDesc) {
    elements.attendeeSuccessDesc.textContent = state.currentLang === 'ar'
      ? `وجبتك المختارة: ${meal ? meal.nameAr : ''} - سيتم التجهيز للاستراحة.`
      : `Your selected meal: ${meal ? meal.nameEn : ''} - Scheduled for the training break.`;
  }
  showToast(state.currentLang === 'ar' ? "تم إرسال وجبتك بنجاح!" : "Order submitted successfully!", "success");
}

/**
 * Sync Cart and Counter Display from Live Attendee Orders
 */
function syncCartFromAttendees() {
  if (!state.selectedRestaurant) return;

  const newCart = {};
  const newNotes = {};

  state.attendeesList.forEach(a => {
    if (a.restaurantId === state.selectedRestaurant.id) {
      newCart[a.mealId] = (newCart[a.mealId] || 0) + 1;
      const noteEntry = a.notes ? `${a.name}: ${a.notes}` : a.name;
      newNotes[a.mealId] = newNotes[a.mealId] ? `${newNotes[a.mealId]}, ${noteEntry}` : noteEntry;
    }
  });

  state.cart = newCart;
  state.notes = newNotes;

  // Refresh counters on active meals view if visible
  if (elements.viewMealSelection && elements.viewMealSelection.style.display !== 'none') {
    state.selectedRestaurant.meals.forEach(meal => {
      const qty = state.cart[meal.id] || 0;
      const note = state.notes[meal.id] || '';
      const qtyEl = document.getElementById(`qty-num-${meal.id}`);
      const cardEl = document.getElementById(`meal-card-${meal.id}`);
      const noteInput = cardEl ? cardEl.querySelector('.note-input') : null;
      const minusBtn = cardEl ? cardEl.querySelector('.btn-minus') : null;

      if (qtyEl) qtyEl.textContent = qty;
      if (cardEl) {
        if (qty > 0) cardEl.classList.add('has-items');
        else cardEl.classList.remove('has-items');
      }
      if (minusBtn) minusBtn.disabled = (qty === 0);
      if (noteInput && !noteInput.matches(':focus')) {
        noteInput.value = note;
      }
    });
  }

  updateFloatingBar();
}

/**
 * Handle incoming Realtime Event from BroadcastChannel
 */
function handleIncomingRealtimeEvent(eventData) {
  if (eventData.type === "NEW_ATTENDEE_ORDER") {
    const record = eventData.payload;
    const isAr = state.currentLang === 'ar';
    const mealLabel = isAr ? (record.mealNameAr || '') : (record.mealNameEn || record.mealNameAr || '');
    showToast(`📢 ${record.name} (${mealLabel})`, "info");
    loadLiveAttendeeOrders();
  } else if (eventData.type === "CLEAR_ATTENDEE_ORDERS") {
    loadLiveAttendeeOrders();
  } else if (eventData.type === "TIMER_SYNC") {
    loadTimerState();
  }
}

/**
 * Save Live Attendees to Storage
 */
function saveLiveAttendeeOrders() {
  localStorage.setItem(APP_CONFIG.attendeesStorageKey, JSON.stringify(state.attendeesList));
  renderLiveAttendeeChips();
  syncCartFromAttendees();
  if (elements.viewAdminDashboard && elements.viewAdminDashboard.style.display !== 'none') {
    renderAdminLiveAttendeesTable();
  }
}

/**
 * Load Live Attendees from Storage
 */
function loadLiveAttendeeOrders() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.attendeesStorageKey);
    state.attendeesList = raw ? JSON.parse(raw) : [];
    renderLiveAttendeeChips();
    syncCartFromAttendees();
    if (elements.viewAdminDashboard && elements.viewAdminDashboard.style.display !== 'none') {
      renderAdminLiveAttendeesTable();
    }
  } catch (e) {
    state.attendeesList = [];
  }
}

/**
 * Render Live Attendee Chips on the Instructor Screen
 */
function renderLiveAttendeeChips() {
  if (!elements.attendeeChipsList) return;
  const count = state.attendeesList.length;
  if (elements.liveAttendeeCount) {
    elements.liveAttendeeCount.textContent = count;
  }

  if (count === 0) {
    elements.attendeeChipsList.innerHTML = `<span style="font-size: 0.85rem; color: var(--text-muted);">بانتظار مسح المتدربين للـ QR لتسجيل وجباتهم تلقائياً...</span>`;
    return;
  }

  elements.attendeeChipsList.innerHTML = state.attendeesList.map(a => `
    <div class="attendee-live-chip">
      <i class="fa-solid fa-user-check" style="color: var(--itqan-green-500);"></i>
      <strong>${escapeHtml(a.name)}</strong>
      <span class="chip-meal">${escapeHtml(state.currentLang === 'ar' ? a.mealNameAr : (a.mealNameEn || a.mealNameAr))}</span>
      <span style="font-size: 0.7rem; color: var(--text-muted);">${a.formattedTime || ''}</span>
    </div>
  `).join('');
}

/**
 * Open Review Order Modal & Build Content
 */
function openOrderReviewModal() {
  const total = getTotalMealCount();
  const totalCost = getTotalCost();
  const t = I18N[state.currentLang];
  const isAr = state.currentLang === 'ar';

  if (total === 0) {
    showToast(t.noItemsSelected, 'warning');
    return;
  }

  const restaurant = state.selectedRestaurant;
  const activeMeals = restaurant.meals.filter(m => (state.cart[m.id] || 0) > 0);

  let tableRowsHtml = activeMeals.map(meal => {
    const qty = state.cart[meal.id];
    const price = Number(meal.price) || 150;
    const subtotal = qty * price;
    const note = state.notes[meal.id] || '';
    return `
      <tr>
        <td>
          <div class="order-meal-name">${isAr ? meal.nameAr : meal.nameEn}</div>
          <div class="order-meal-sub">${isAr ? meal.nameEn : meal.nameAr}</div>
        </td>
        <td style="text-align: center; font-weight: 700; color: #107c41;">
          ${price} ${isAr ? 'ج.م' : 'EGP'}
        </td>
        <td style="text-align: center;">
          <span class="order-qty-badge">${qty}</span>
        </td>
        <td style="text-align: center; font-weight: 800; color: var(--itqan-blue-500);">
          ${subtotal.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}
        </td>
        <td>
          <span style="color: ${note ? 'var(--text-main)' : 'var(--text-muted)'}; font-size: 0.85rem;">
            ${note ? escapeHtml(note) : '—'}
          </span>
        </td>
      </tr>
    `;
  }).join('');

  elements.orderReviewBody.innerHTML = `
    <!-- Restaurant Summary Banner -->
    <div style="background: var(--bg-main); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-light); margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
      <div style="display: flex; align-items: center; gap: 1rem;">
        <div style="width: 50px; height: 50px;">${restaurant.logoSvg}</div>
        <div>
          <h4 style="font-size: 1.2rem; font-weight: 800; color: var(--text-main);">${isAr ? restaurant.nameAr : restaurant.nameEn}</h4>
          <p style="font-size: 0.85rem; color: var(--text-muted);"><i class="fa-solid fa-phone"></i> ${restaurant.hotline}</p>
        </div>
      </div>
      <div style="display: flex; gap: 1.5rem; align-items: center;">
        <div style="text-align: ${isAr ? 'left' : 'right'};">
          <span style="font-size: 0.8rem; color: var(--text-muted); display: block;">${t.tableTotalRow}</span>
          <strong style="font-size: 1.4rem; color: var(--itqan-navy-900);">${total} ${t.mealsCount}</strong>
        </div>
        <div style="text-align: ${isAr ? 'left' : 'right'}; background: rgba(16, 124, 65, 0.1); padding: 0.4rem 0.8rem; border-radius: var(--radius-sm); border: 1px solid rgba(16, 124, 65, 0.2);">
          <span style="font-size: 0.78rem; color: #107c41; display: block; font-weight: 800;">إجمالي التكلفة / Total Cost</span>
          <strong style="font-size: 1.4rem; color: #107c41;">${totalCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</strong>
        </div>
      </div>
    </div>

    <!-- Session Details Box -->
    <div style="background: var(--bg-card); border: 1px dashed var(--border-light); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.25rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; font-size: 0.85rem;">
      <div><strong>${t.courseLabel}:</strong> ${escapeHtml(state.session.courseName)}</div>
      <div><strong>${t.instructorLabel}:</strong> ${escapeHtml(state.session.instructorName)}</div>
      <div><strong>${t.roomLabel}:</strong> ${escapeHtml(state.session.room)} (${escapeHtml(state.session.batch)})</div>
      <div><strong>اليوم التدريبي:</strong> <span class="day-badge-chip">اليوم ${state.session.trainingDay} من ${state.session.totalDays}</span></div>
      <div><strong>${t.dateLabel}:</strong> ${elements.dispOrderDate.textContent}</div>
    </div>

    ${state.session.deliveryNotes ? `
      <div style="background: rgba(0, 91, 148, 0.08); border-left: 3px solid var(--itqan-blue-500); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.85rem; margin-bottom: 1.25rem;">
        <strong><i class="fa-solid fa-truck-ramp-box"></i> ${t.formNotes}:</strong> ${escapeHtml(state.session.deliveryNotes)}
      </div>
    ` : ''}

    <!-- Itemized Meals Table -->
    <table class="order-summary-table">
      <thead>
        <tr>
          <th>${t.tableMealCol}</th>
          <th style="text-align: center; width: 90px;">السعر (Price)</th>
          <th style="text-align: center; width: 70px;">${t.tableQtyCol}</th>
          <th style="text-align: center; width: 110px;">الإجمالي الفرعي</th>
          <th>${t.tableNotesCol}</th>
        </tr>
      </thead>
      <tbody>
        ${tableRowsHtml}
      </tbody>
      <tfoot>
        <tr style="font-weight: 800; background: var(--bg-main);">
          <td colspan="2">${t.tableTotalRow}</td>
          <td style="text-align: center; font-size: 1.2rem; color: var(--itqan-blue-500);">${total}</td>
          <td style="text-align: center; font-size: 1.2rem; color: #107c41;">${totalCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  `;

  preparePdfLayout();
  elements.modalOrderReview.classList.add('active');
}

/**
 * Prepare printable & exportable PDF template with ITQAN HUB Letterhead
 */
function preparePdfLayout() {
  const isAr = state.currentLang === 'ar';
  const t = I18N[state.currentLang];
  const allRests = getAllRestaurants();
  const restaurant = state.selectedRestaurant || allRests[0];
  const total = getTotalMealCount();
  const totalCost = getTotalCost();
  const activeMeals = restaurant.meals.filter(m => (state.cart[m.id] || 0) > 0);

  elements.pdfPrintArea.innerHTML = `
    <div class="pdf-document" dir="${isAr ? 'rtl' : 'ltr'}">
      
      <!-- ITQAN Letterhead Header with Official Logo -->
      <div class="pdf-header">
        <div style="display: flex; align-items: center; gap: 14px;">
          <svg viewBox="0 0 100 100" width="48" height="48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 6H52C60 6 66 12 66 20V36C66 45 58 52 48 58C36 65 24 74 14 84V14C14 9.57715 17.5772 6 22 6H14Z" fill="#84CC16"/>
            <path d="M4 100C4 84 14 68 28 54C42 41 60 36 84 36V66C68 66 54 70 44 78C35 85 28 92 24 100H4Z" fill="#005B94"/>
          </svg>
          <div class="pdf-brand-title">
            <h2>iTQAN <span>HUB</span></h2>
            <div style="font-size: 11px; font-weight: bold; color: #64748b; letter-spacing: 1px;">TRAINING F&B MEAL ORDER REQUEST & COST INVOICE</div>
            <div style="font-size: 11px; color: #005b94; margin-top: 2px;">www.itqanhub.com</div>
          </div>
        </div>
        <div style="text-align: ${isAr ? 'left' : 'right'}; font-size: 12px; color: #475569;">
          <div style="font-size: 14px; font-weight: bold; color: #0c1836;">${isAr ? restaurant.nameAr : restaurant.nameEn}</div>
          <div>${t.hotlinePrefix} ${restaurant.hotline}</div>
          <div>${elements.dispOrderDate.textContent}</div>
        </div>
      </div>

      <!-- Training Session Metadata -->
      <div class="pdf-meta-box">
        <div class="pdf-meta-item"><strong>${t.courseLabel}:</strong> ${escapeHtml(state.session.courseName)}</div>
        <div class="pdf-meta-item"><strong>${t.instructorLabel}:</strong> ${escapeHtml(state.session.instructorName)}</div>
        <div class="pdf-meta-item"><strong>${t.roomLabel}:</strong> ${escapeHtml(state.session.room)} - ${escapeHtml(state.session.batch)}</div>
        <div class="pdf-meta-item"><strong>اليوم التدريبي:</strong> اليوم ${state.session.trainingDay} من ${state.session.totalDays} (Day ${state.session.trainingDay} of ${state.session.totalDays})</div>
        <div class="pdf-meta-item"><strong>${t.dateLabel}:</strong> ${elements.dispOrderDate.textContent}</div>
        ${state.session.deliveryNotes ? `
          <div class="pdf-meta-item" style="grid-column: 1 / -1;">
            <strong>${t.formNotes}:</strong> ${escapeHtml(state.session.deliveryNotes)}
          </div>
        ` : ''}
      </div>

      <!-- Order Table -->
      <table class="pdf-table">
        <thead>
          <tr>
            <th style="width: 40%;">${t.tableMealCol}</th>
            <th style="width: 15%; text-align: center;">سعر الوجبة</th>
            <th style="width: 10%; text-align: center;">${t.tableQtyCol}</th>
            <th style="width: 15%; text-align: center;">الإجمالي الفرعي</th>
            <th style="width: 20%;">${t.tableNotesCol}</th>
          </tr>
        </thead>
        <tbody>
          ${activeMeals.map(m => {
            const price = Number(m.price) || 150;
            const qty = state.cart[m.id];
            const subtotal = qty * price;
            return `
              <tr>
                <td>
                  <strong>${m.nameAr}</strong><br/>
                  <span style="font-size: 11px; color: #64748b;">${m.nameEn}</span>
                </td>
                <td style="text-align: center; font-size: 12px; color: #475569;">${price} EGP</td>
                <td style="text-align: center; font-weight: bold; font-size: 14px; color: #005b94;">${qty}</td>
                <td style="text-align: center; font-weight: bold; font-size: 13px; color: #107c41;">${subtotal.toLocaleString()} EGP</td>
                <td style="font-size: 11px;">${state.notes[m.id] ? escapeHtml(state.notes[m.id]) : '—'}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>

      <!-- Total Summary Card -->
      <div class="pdf-total-card" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 18px;">
        <div>
          <span>${t.tableTotalRow} (${t.mealsCount}):</span>
          <span style="font-size: 18px; font-weight: bold; color: #005b94; margin-right: 8px;">${total} ${t.mealsCount}</span>
        </div>
        <div>
          <span>إجمالي تكلفة الوجبات (Total Cost):</span>
          <strong style="font-size: 20px; color: #107c41; margin-right: 8px;">${totalCost.toLocaleString()} جنيه مصري (EGP)</strong>
        </div>
      </div>

      <!-- Signatures Footer -->
      <div class="pdf-footer-sign">
        <div class="pdf-sign-box">
          ${t.instructorSignature}<br/><br/>
          <span>${escapeHtml(state.session.instructorName)}</span>
        </div>
        <div class="pdf-sign-box">
          ${t.receiptStamp}<br/><br/>
          <span>ITQAN HUB Operations</span>
        </div>
      </div>

    </div>
  `;
}

/**
 * Save Current Order to Database
 */
function saveCurrentOrderToDatabase() {
  const total = getTotalMealCount();
  if (total === 0 || !state.selectedRestaurant) return null;

  const totalCost = getTotalCost();
  const orders = getSavedOrders();
  const orderId = `ITQAN-${new Date().getFullYear()}-${String(orders.length + 1).padStart(3, '0')}`;
  
  const activeMeals = state.selectedRestaurant.meals
    .filter(m => (state.cart[m.id] || 0) > 0)
    .map(m => {
      const price = Number(m.price) || 150;
      const qty = state.cart[m.id];
      return {
        id: m.id,
        nameAr: m.nameAr,
        nameEn: m.nameEn,
        price: price,
        quantity: qty,
        subtotal: qty * price,
        note: state.notes[m.id] || ''
      };
    });

  const orderRecord = {
    id: orderId,
    createdAt: new Date().toISOString(),
    formattedDate: elements.dispOrderDate ? elements.dispOrderDate.textContent : new Date().toLocaleDateString(),
    courseName: state.session.courseName,
    instructorName: state.session.instructorName,
    room: state.session.room,
    batch: state.session.batch,
    trainingDay: state.session.trainingDay || 1,
    totalDays: state.session.totalDays || 3,
    deliveryNotes: state.session.deliveryNotes,
    restaurantId: state.selectedRestaurant.id,
    restaurantNameAr: state.selectedRestaurant.nameAr,
    restaurantNameEn: state.selectedRestaurant.nameEn,
    restaurantHotline: state.selectedRestaurant.hotline,
    meals: activeMeals,
    totalMeals: total,
    totalCost: totalCost,
    attendees: [...state.attendeesList],
    status: 'pending'
  };

  orders.unshift(orderRecord);
  localStorage.setItem(APP_CONFIG.ordersStorageKey, JSON.stringify(orders));
  return orderRecord;
}

/**
 * Retrieve Stored Orders
 */
function getSavedOrders() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.ordersStorageKey);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Download Order as Branded PDF and Save to Database
 */
function downloadPdfReport() {
  const t = I18N[state.currentLang];
  preparePdfLayout();
  showToast(t.generatingPdfMsg, 'info');

  const savedRecord = saveCurrentOrderToDatabase();

  const element = document.getElementById('pdf-content-wrapper');
  const restaurantName = (state.selectedRestaurant ? state.selectedRestaurant.nameEn : 'ITQAN').replace(/\s+/g, '_');
  const dateStr = new Date().toISOString().slice(0, 10);
  const filename = `ITQAN_HUB_Order_${savedRecord ? savedRecord.id : restaurantName}_${dateStr}.pdf`;

  const opt = {
    margin: [10, 10, 10, 10],
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  if (typeof html2pdf !== 'undefined') {
    html2pdf().set(opt).from(element).save().then(() => {
      showToast(t.pdfDownloadedMsg, 'success');
      showToast(t.orderSavedMsg, 'success');
    }).catch(err => {
      console.error(err);
      window.print();
    });
  } else {
    window.print();
  }
}

/**
 * Export Orders to Formatted Excel Spreadsheet (.xlsx) using SheetJS
 */
function exportOrdersToExcel(ordersList, filename = 'ITQAN_HUB_Orders_Report.xlsx') {
  if (typeof XLSX === 'undefined') {
    showToast("Excel generator library loading...", "warning");
    return;
  }

  if (!ordersList || ordersList.length === 0) {
    showToast(state.currentLang === 'ar' ? "لا توجد طلبيات لتصديرها!" : "No orders available to export!", "warning");
    return;
  }

  const excelRows = [];

  ordersList.forEach(order => {
    const totalOrderCost = order.totalCost || order.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);
    order.meals.forEach((meal, idx) => {
      const price = Number(meal.price) || 150;
      const subtotal = meal.subtotal || (meal.quantity * price);

      excelRows.push({
        "رقم الطلب (Order ID)": order.id,
        "اليوم التدريبي (Day)": order.trainingDay ? `Day ${order.trainingDay} of ${order.totalDays || 3}` : "Day 1",
        "التاريخ والوقت (Date & Time)": order.formattedDate || new Date(order.createdAt).toLocaleString(),
        "الدورة التدريبية (Course)": order.courseName,
        "المجموعة (Batch)": order.batch,
        "اسم المحاضر (Instructor)": order.instructorName,
        "القاعة / المعمل (Room)": order.room,
        "المطعم (Restaurant)": `${order.restaurantNameAr} - ${order.restaurantNameEn}`,
        "الخط الساخن (Hotline)": order.restaurantHotline,
        "الوجبة (Meal AR)": meal.nameAr,
        "Meal (EN)": meal.nameEn,
        "سعر الوجبة (Price EGP)": price,
        "الكمية (Qty)": meal.quantity,
        "الإجمالي الفرعي (Subtotal EGP)": subtotal,
        "ملاحظات المتدربين (Notes)": meal.note || "—",
        "إجمالي الوجبات (Total Meals)": idx === 0 ? order.totalMeals : "",
        "إجمالي تكلفة الطلب (Order Cost EGP)": idx === 0 ? totalOrderCost : "",
        "حالة الطلب (Status)": order.status.toUpperCase(),
        "تعليمات التوصيل (Delivery Notes)": order.deliveryNotes || "—"
      });
    });
  });

  const ws = XLSX.utils.json_to_sheet(excelRows);

  ws['!cols'] = [
    { wch: 16 }, { wch: 16 }, { wch: 22 }, { wch: 28 }, { wch: 14 },
    { wch: 20 }, { wch: 14 }, { wch: 28 }, { wch: 16 }, { wch: 32 },
    { wch: 30 }, { wch: 14 }, { wch: 10 }, { wch: 16 }, { wch: 28 },
    { wch: 16 }, { wch: 18 }, { wch: 14 }, { wch: 35 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "ITQAN Orders");
  XLSX.writeFile(wb, filename);
  showToast(I18N[state.currentLang].excelDownloadedMsg, 'success');
}

/**
 * Export Single Order from review modal
 */
function exportCurrentOrderToExcel() {
  const savedRecord = saveCurrentOrderToDatabase();
  if (savedRecord) {
    exportOrdersToExcel([savedRecord], `ITQAN_Order_${savedRecord.id}.xlsx`);
  }
}

/**
 * Copy Formatted WhatsApp Text to Clipboard
 */
function copyWhatsAppOrder() {
  const isAr = state.currentLang === 'ar';
  const t = I18N[state.currentLang];
  const restaurant = state.selectedRestaurant;
  const total = getTotalMealCount();
  const totalCost = getTotalCost();
  const activeMeals = restaurant.meals.filter(m => (state.cart[m.id] || 0) > 0);

  saveCurrentOrderToDatabase();

  let msg = `🍽️ *طلب وجبات متدربي إتقان هاب | ITQAN HUB*\n`;
  msg += `📍 *المطعم:* ${restaurant.nameAr} (${restaurant.nameEn})\n`;
  msg += `📞 *الخط الساخن:* ${restaurant.hotline}\n`;
  msg += `-----------------------------\n`;
  msg += `📚 *الدورة:* ${state.session.courseName}\n`;
  msg += `👨‍🏫 *المحاضر:* ${state.session.instructorName}\n`;
  msg += `🏢 *القاعة:* ${state.session.room} (${state.session.batch})\n`;
  msg += `🗓️ *اليوم التدريبي:* اليوم ${state.session.trainingDay} من ${state.session.totalDays}\n`;
  msg += `🕒 *الوقت:* ${elements.dispOrderDate.textContent}\n`;
  if (state.session.deliveryNotes) {
    msg += `📝 *ملاحظات:* ${state.session.deliveryNotes}\n`;
  }
  msg += `-----------------------------\n`;
  msg += `*تفاصيل الطلب والأسعار:*\n`;

  activeMeals.forEach((meal, idx) => {
    const qty = state.cart[meal.id];
    const price = Number(meal.price) || 150;
    const subtotal = qty * price;
    const note = state.notes[meal.id] ? ` (${state.notes[meal.id]})` : '';
    msg += `${idx + 1}. *${qty}x* ${meal.nameAr} - [${price} ج.م] = *${subtotal} ج.م*${note}\n`;
  });

  msg += `-----------------------------\n`;
  msg += `📊 *إجمالي الوجبات:* ${total} وجبة\n`;
  msg += `💰 *إجمالي التكلفة:* ${totalCost.toLocaleString()} ج.م\n`;
  msg += `✨ _مرسل من نظام طلبات ITQAN HUB_`;

  navigator.clipboard.writeText(msg).then(() => {
    showToast(t.copiedWhatsappMsg, 'success');
  }).catch(() => {
    showToast("Error copying message", "error");
  });
}

/**
 * ==========================================================================
 * ADMIN DASHBOARD FUNCTIONS
 * ==========================================================================
 */
function handleAdminTrigger() {
  if (state.isAdminLoggedIn) {
    openAdminDashboard();
  } else {
    elements.adminLoginError.style.display = 'none';
    elements.adminUserInput.value = '';
    elements.adminPassInput.value = '';
    elements.modalAdminLogin.classList.add('active');
  }
}

function processAdminLogin(e) {
  e.preventDefault();
  const user = elements.adminUserInput.value.trim();
  const pass = elements.adminPassInput.value.trim();

  if (user === APP_CONFIG.adminUser && pass === APP_CONFIG.adminPass) {
    state.isAdminLoggedIn = true;
    sessionStorage.setItem(APP_CONFIG.sessionAuthKey, 'true');
    elements.modalAdminLogin.classList.remove('active');
    showToast("مرحباً بك في لوحة تحكم الإدارة", "success");
    openAdminDashboard();
  } else {
    elements.adminLoginError.style.display = 'block';
  }
}

function openAdminDashboard() {
  elements.viewChooseRestaurant.style.display = 'none';
  elements.viewMealSelection.style.display = 'none';
  elements.viewAttendeeSelfOrder.style.display = 'none';
  elements.sessionSummaryBar.style.display = 'none';
  elements.floatingBar.classList.add('hidden');
  elements.viewAdminDashboard.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  renderAdminDashboard();
}

function renderAdminDashboard() {
  const orders = getSavedOrders();
  const isAr = state.currentLang === 'ar';

  const totalOrders = orders.length;
  const totalMeals = orders.reduce((sum, o) => sum + (o.totalMeals || 0), 0);
  const totalCosts = orders.reduce((sum, o) => {
    if (typeof o.totalCost === 'number') return sum + o.totalCost;
    return sum + (o.meals ? o.meals.reduce((mSum, m) => mSum + (m.subtotal || m.quantity * (m.price || 150)), 0) : 0);
  }, 0);
  
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayMeals = orders
    .filter(o => o.createdAt && o.createdAt.slice(0, 10) === todayStr)
    .reduce((sum, o) => sum + (o.totalMeals || 0), 0);

  const restaurantCounts = {};
  orders.forEach(o => {
    const name = isAr ? o.restaurantNameAr : o.restaurantNameEn;
    restaurantCounts[name] = (restaurantCounts[name] || 0) + (o.totalMeals || 0);
  });

  let topRestaurant = '—';
  let maxMeals = 0;
  for (const [name, count] of Object.entries(restaurantCounts)) {
    if (count > maxMeals) {
      maxMeals = count;
      topRestaurant = name;
    }
  }

  if (elements.statTotalOrders) elements.statTotalOrders.textContent = totalOrders;
  if (elements.statTotalMeals) elements.statTotalMeals.textContent = totalMeals;
  if (elements.statTotalCosts) elements.statTotalCosts.textContent = `${totalCosts.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}`;
  if (elements.statTodayMeals) elements.statTodayMeals.textContent = todayMeals;
  if (elements.statTopRestaurant) elements.statTopRestaurant.textContent = topRestaurant;

  // Render Live Active Session Table
  renderAdminLiveAttendeesTable();

  // Render Multi-Day Session Grouping & Cost Summary
  renderAdminMultiDaySummary();

  // Populate Restaurant Filter Dropdown
  const allRests = getAllRestaurants();
  if (elements.adminFilterRestaurant) {
    const currentFilter = state.adminFilters.restaurant;
    elements.adminFilterRestaurant.innerHTML = `
      <option value="all">${isAr ? 'جميع المطاعم' : 'All Restaurants'}</option>
      ${allRests.map(r => `<option value="${r.id}" ${currentFilter === r.id ? 'selected' : ''}>${isAr ? r.nameAr : r.nameEn}</option>`).join('')}
    `;
  }

  const searchQ = state.adminFilters.search.toLowerCase();
  const filterRest = state.adminFilters.restaurant;
  const filterStatus = state.adminFilters.status;

  const filteredOrders = orders.filter(o => {
    const matchSearch = !searchQ || 
      o.id.toLowerCase().includes(searchQ) ||
      (o.courseName && o.courseName.toLowerCase().includes(searchQ)) ||
      (o.batch && o.batch.toLowerCase().includes(searchQ)) ||
      (o.instructorName && o.instructorName.toLowerCase().includes(searchQ)) ||
      (o.restaurantNameAr && o.restaurantNameAr.toLowerCase().includes(searchQ)) ||
      (o.restaurantNameEn && o.restaurantNameEn.toLowerCase().includes(searchQ)) ||
      (o.meals && o.meals.some(m => m.nameAr.toLowerCase().includes(searchQ) || m.nameEn.toLowerCase().includes(searchQ)));

    const matchRest = (filterRest === 'all') || (o.restaurantId === filterRest);
    const matchStatus = (filterStatus === 'all') || (o.status === filterStatus);

    return matchSearch && matchRest && matchStatus;
  });

  if (filteredOrders.length === 0) {
    elements.adminOrdersTbody.innerHTML = '';
    elements.adminEmptyState.style.display = 'block';
  } else {
    elements.adminEmptyState.style.display = 'none';
    elements.adminOrdersTbody.innerHTML = filteredOrders.map(order => {
      const mealsSummary = order.meals.map(m => `<strong>${m.quantity}x</strong> ${isAr ? m.nameAr : m.nameEn} (${m.price || 150} ج.م)`).join('<br/>');
      const orderCost = order.totalCost || order.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);
      const dayLabel = order.trainingDay ? (isAr ? `اليوم ${order.trainingDay} من ${order.totalDays || 3}` : `Day ${order.trainingDay} of ${order.totalDays || 3}`) : (isAr ? 'اليوم 1' : 'Day 1');

      return `
        <tr>
          <td><strong style="color: var(--itqan-blue-500); font-size: 0.95rem;">${order.id}</strong></td>
          <td style="font-size: 0.8rem; color: var(--text-muted); white-space: nowrap;">
            ${order.formattedDate || new Date(order.createdAt).toLocaleDateString()}<br/>
            <span class="day-badge-chip" style="margin-top: 3px;">${dayLabel}</span>
          </td>
          <td>
            <strong>${escapeHtml(order.courseName)}</strong><br/>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${escapeHtml(order.instructorName)} • ${escapeHtml(order.room)} (${escapeHtml(order.batch || 'Batch')})</span>
          </td>
          <td>
            <strong>${isAr ? order.restaurantNameAr : order.restaurantNameEn}</strong><br/>
            <span style="font-size: 0.75rem; color: var(--itqan-blue-500);"><i class="fa-solid fa-phone"></i> ${order.restaurantHotline}</span>
          </td>
          <td style="max-width: 250px; font-size: 0.85rem; line-height: 1.4;">${mealsSummary}</td>
          <td style="text-align: center;"><span class="order-qty-badge">${order.totalMeals}</span></td>
          <td style="text-align: center;"><strong style="color: #107c41;">${orderCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</strong></td>
          <td>
            <select class="admin-select status-select" data-order-id="${order.id}" style="font-size: 0.8rem; padding: 0.3rem 0.6rem;">
              <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>قيد التجهيز</option>
              <option value="ordered" ${order.status === 'ordered' ? 'selected' : ''}>تم الإرسال للمطعم</option>
              <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>تم الاستلام</option>
              <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>ملغي</option>
            </select>
          </td>
          <td>
            <div class="admin-row-actions">
              <button class="btn-action-icon view-btn" data-order-id="${order.id}" title="عرض تفاصيل الطلب"><i class="fa-solid fa-eye"></i></button>
              <button class="btn-action-icon excel-btn" data-order-id="${order.id}" title="تصدير هذا الطلب لإكسيل" style="color: #107c41;"><i class="fa-solid fa-file-excel"></i></button>
              <button class="btn-action-icon delete-btn" data-order-id="${order.id}" title="حذف الطلب"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.querySelectorAll('.status-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        updateOrderStatus(sel.getAttribute('data-order-id'), e.target.value);
      });
    });

    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openAdminOrderDetails(btn.getAttribute('data-order-id'));
      });
    });

    document.querySelectorAll('.excel-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        const order = orders.find(o => o.id === orderId);
        if (order) exportOrdersToExcel([order], `ITQAN_Order_${order.id}.xlsx`);
      });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        deleteOrder(btn.getAttribute('data-order-id'));
      });
    });
  }
}

/**
 * Group Orders by Batch Code / Training Program for Multi-Day Aggregation
 */
function groupOrdersByBatch() {
  const orders = getSavedOrders();
  const groups = {};

  orders.forEach(order => {
    const batchCode = (order.batch || 'Batch #Default').trim();
    const course = order.courseName || 'Training Course';
    const key = `${course}___${batchCode}`;

    if (!groups[key]) {
      groups[key] = {
        key: key,
        batchCode: batchCode,
        courseName: course,
        instructorName: order.instructorName || 'Instructor',
        room: order.room || 'Lab',
        totalDays: order.totalDays || 3,
        orders: [],
        daysSet: new Set(),
        totalMeals: 0,
        totalCost: 0
      };
    }

    const g = groups[key];
    g.orders.push(order);
    g.daysSet.add(order.trainingDay || 1);
    g.totalMeals += (order.totalMeals || 0);
    g.totalCost += (order.totalCost || order.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0));
  });

  // Sort orders within each group by trainingDay ascending
  Object.values(groups).forEach(g => {
    g.orders.sort((a, b) => (a.trainingDay || 1) - (b.trainingDay || 1));
  });

  return Object.values(groups);
}

/**
 * Render Multi-Day Training Session Grouping & Cost Summary Card
 */
function renderAdminMultiDaySummary() {
  if (!elements.selectMultidayBatch) return;
  const isAr = state.currentLang === 'ar';
  const batchGroups = groupOrdersByBatch();

  if (batchGroups.length === 0) {
    elements.selectMultidayBatch.innerHTML = `<option value="">${isAr ? 'لا توجد دورات تدريبية مسجلة' : 'No training batches recorded'}</option>`;
    if (elements.multidayMetricsContainer) {
      elements.multidayMetricsContainer.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          ${isAr ? 'عند تسجيل وتأكيد وجبات لأيام التدريب (اليوم 1 إلى 5)، سيتم تجميعها هنا تلقائياً لعمل تقرير التكلفة والفاتورة الرسمية.' : 'When meals are ordered across training days (Day 1 to 5), they will be automatically aggregated here for full cost analysis & reporting.'}
        </div>
      `;
    }
    if (elements.multidayOrdersTbody) {
      elements.multidayOrdersTbody.innerHTML = `
        <tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">${isAr ? 'لا توجد بيانات دورات تدريبية بعد' : 'No batch data available yet'}</td></tr>
      `;
    }
    if (elements.multidayOrdersTfoot) elements.multidayOrdersTfoot.innerHTML = '';
    return;
  }

  // Populate Dropdown
  const prevSelected = state.selectedBatchFilter || elements.selectMultidayBatch.value;
  elements.selectMultidayBatch.innerHTML = batchGroups.map(g => {
    const isSelected = (prevSelected === g.key) || (!prevSelected && g.batchCode === state.session.batch);
    return `<option value="${g.key}" ${isSelected ? 'selected' : ''}>${escapeHtml(g.courseName)} - ${escapeHtml(g.batchCode)} (${g.orders.length} ${isAr ? 'طلبيات' : 'orders'})</option>`;
  }).join('');

  const activeKey = elements.selectMultidayBatch.value || batchGroups[0].key;
  state.selectedBatchFilter = activeKey;
  const activeGroup = batchGroups.find(g => g.key === activeKey) || batchGroups[0];

  // Render Metrics
  if (elements.multidayMetricsContainer && activeGroup) {
    const daysRecordedList = Array.from(activeGroup.daysSet).sort((a,b) => a-b).map(d => isAr ? `اليوم ${d}` : `Day ${d}`).join('، ');
    elements.multidayMetricsContainer.innerHTML = `
      <div class="multiday-metric-item">
        <span class="multiday-metric-label">${isAr ? 'البرنامج والمجموعة' : 'Course & Batch'}</span>
        <strong class="multiday-metric-val" style="font-size: 1rem; color: var(--itqan-blue-500);">${escapeHtml(activeGroup.courseName)} (${escapeHtml(activeGroup.batchCode)})</strong>
      </div>
      <div class="multiday-metric-item">
        <span class="multiday-metric-label">${isAr ? 'مدة التدريب المحددة' : 'Program Duration'}</span>
        <strong class="multiday-metric-val">${activeGroup.totalDays} ${isAr ? 'أيام تدريبية' : 'Training Days'}</strong>
      </div>
      <div class="multiday-metric-item">
        <span class="multiday-metric-label">${isAr ? 'الأيام المسجلة بالطلبات' : 'Days Recorded'}</span>
        <strong class="multiday-metric-val" style="color: var(--itqan-navy-900); font-size: 1.05rem;">${daysRecordedList || '—'} (${activeGroup.orders.length} ${isAr ? 'طلبيات' : 'orders'})</strong>
      </div>
      <div class="multiday-metric-item">
        <span class="multiday-metric-label">${isAr ? 'إجمالي الوجبات الموزعة' : 'Total Meals Served'}</span>
        <strong class="multiday-metric-val" style="color: var(--itqan-blue-500);">${activeGroup.totalMeals} ${isAr ? 'وجبة' : 'meals'}</strong>
      </div>
      <div class="multiday-metric-item">
        <span class="multiday-metric-label">${isAr ? 'إجمالي تكلفة إطعام الدورة' : 'Total Catering Budget'}</span>
        <strong class="multiday-metric-val" style="color: #107c41; font-size: 1.35rem;">${activeGroup.totalCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</strong>
      </div>
    `;
  }

  // Render Day-by-Day Table
  if (elements.multidayOrdersTbody && activeGroup) {
    elements.multidayOrdersTbody.innerHTML = activeGroup.orders.map(order => {
      const orderCost = order.totalCost || order.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);
      const mealsSummary = order.meals.map(m => `<strong>${m.quantity}x</strong> ${isAr ? m.nameAr : m.nameEn} (${m.price || 150} ج.م)`).join('<br/>');

      return `
        <tr>
          <td><span class="day-badge-chip" style="font-size: 0.9rem;">${isAr ? `اليوم ${order.trainingDay || 1} من ${order.totalDays || activeGroup.totalDays}` : `Day ${order.trainingDay || 1} of ${order.totalDays || activeGroup.totalDays}`}</span></td>
          <td style="font-size: 0.82rem; color: var(--text-muted);">${order.formattedDate || new Date(order.createdAt).toLocaleDateString()}</td>
          <td>
            <strong>${isAr ? order.restaurantNameAr : order.restaurantNameEn}</strong><br/>
            <span style="font-size: 0.75rem; color: var(--text-muted);"><i class="fa-solid fa-phone"></i> ${order.restaurantHotline}</span>
          </td>
          <td style="font-size: 0.85rem; line-height: 1.4;">${mealsSummary}</td>
          <td style="text-align: center;"><span class="order-qty-badge">${order.totalMeals}</span></td>
          <td style="text-align: center;"><strong style="color: #107c41; font-size: 1.05rem;">${orderCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</strong></td>
          <td><span class="status-badge status-${order.status}">${order.status}</span></td>
          <td style="text-align: center;">
            <div class="admin-row-actions" style="justify-content: center;">
              <button class="btn-action-icon multiday-view-btn" data-order-id="${order.id}" title="عرض تفاصيل الطلب"><i class="fa-solid fa-eye"></i></button>
              <button class="btn-action-icon multiday-print-btn" data-order-id="${order.id}" title="طباعة بون حراري"><i class="fa-solid fa-receipt"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (elements.multidayOrdersTfoot) {
      elements.multidayOrdersTfoot.innerHTML = `
        <tr style="background: var(--bg-main); font-weight: 900; font-size: 1.05rem;">
          <td colspan="4">${isAr ? 'الإجمالي الكلي للدورة التدريبية (Grand Total)' : 'Grand Total for Training Batch'}</td>
          <td style="text-align: center; color: var(--itqan-blue-500); font-size: 1.25rem;">${activeGroup.totalMeals}</td>
          <td style="text-align: center; color: #107c41; font-size: 1.25rem;">${activeGroup.totalCost.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</td>
          <td colspan="2"></td>
        </tr>
      `;
    }

    document.querySelectorAll('.multiday-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openAdminOrderDetails(btn.getAttribute('data-order-id'));
      });
    });

    document.querySelectorAll('.multiday-print-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.getAttribute('data-order-id');
        const orders = getSavedOrders();
        const ord = orders.find(o => o.id === orderId);
        if (ord) printThermalReceipt(ord);
      });
    });
  }
}

/**
 * Export Multi-Day Training Batch Report to Excel (.xlsx)
 */
function exportBatchMultiDayExcel() {
  if (typeof XLSX === 'undefined') {
    showToast("Excel generator library loading...", "warning");
    return;
  }

  const batchGroups = groupOrdersByBatch();
  const activeKey = (elements.selectMultidayBatch && elements.selectMultidayBatch.value) || (batchGroups[0] ? batchGroups[0].key : null);
  const activeGroup = batchGroups.find(g => g.key === activeKey);

  if (!activeGroup || activeGroup.orders.length === 0) {
    showToast(state.currentLang === 'ar' ? "لا توجد بيانات لهذه الدورة لتصديرها!" : "No data available for this batch!", "warning");
    return;
  }

  const isAr = state.currentLang === 'ar';
  const wb = XLSX.utils.book_new();

  // Sheet 1: Batch Summary & Daily Breakdown
  const summaryRows = [];
  summaryRows.push({
    "معلومة الدورة (Field)": "اسم الدورة التدريبية (Course)",
    "القيمة (Value)": activeGroup.courseName
  });
  summaryRows.push({
    "معلومة الدورة (Field)": "كود المجموعة (Batch Code)",
    "القيمة (Value)": activeGroup.batchCode
  });
  summaryRows.push({
    "معلومة الدورة (Field)": "المحاضر المسؤول (Instructor)",
    "القيمة (Value)": activeGroup.instructorName
  });
  summaryRows.push({
    "معلومة الدورة (Field)": "القاعة / المعمل (Room)",
    "القيمة (Value)": activeGroup.room
  });
  summaryRows.push({
    "معلومة الدورة (Field)": "إجمالي مدة التدريب (Duration)",
    "القيمة (Value)": `${activeGroup.totalDays} Days`
  });
  summaryRows.push({
    "معلومة الدورة (Field)": "إجمالي الوجبات المنفذة (Total Meals)",
    "القيمة (Value)": activeGroup.totalMeals
  });
  summaryRows.push({
    "معلومة الدورة (Field)": "إجمالي التكلفة الكلية (Grand Budget EGP)",
    "القيمة (Value)": activeGroup.totalCost
  });
  summaryRows.push({ "معلومة الدورة (Field)": "", "القيمة (Value)": "" }); // spacer

  activeGroup.orders.forEach((o, i) => {
    const oCost = o.totalCost || o.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);
    summaryRows.push({
      "معلومة الدورة (Field)": `اليوم التدريبي [Day ${o.trainingDay || (i + 1)}]`,
      "القيمة (Value)": `${o.formattedDate || new Date(o.createdAt).toLocaleDateString()} | ${o.restaurantNameAr} | ${o.totalMeals} وجبة | التكلفة: ${oCost} ج.م`
    });
  });

  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 32 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "ملخص تكلفة الدورة");

  // Sheet 2: Itemized Meals
  const itemRows = [];
  activeGroup.orders.forEach(order => {
    const orderCost = order.totalCost || order.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);
    order.meals.forEach((meal, idx) => {
      const price = Number(meal.price) || 150;
      const subtotal = meal.subtotal || (meal.quantity * price);

      itemRows.push({
        "اليوم التدريبي (Day)": `Day ${order.trainingDay || 1} of ${order.totalDays || activeGroup.totalDays}`,
        "رقم الطلب (Order ID)": order.id,
        "التاريخ (Date)": order.formattedDate || new Date(order.createdAt).toLocaleDateString(),
        "المطعم (Restaurant)": order.restaurantNameAr,
        "اسم الوجبة (Meal AR)": meal.nameAr,
        "Meal (EN)": meal.nameEn,
        "سعر الوجبة (Price EGP)": price,
        "الكمية (Qty)": meal.quantity,
        "الإجمالي الفرعي (Subtotal EGP)": subtotal,
        "ملاحظات (Notes)": meal.note || "—",
        "تكلفة اليوم الإجمالية (Daily Cost)": idx === 0 ? orderCost : ""
      });
    });
  });

  const wsItems = XLSX.utils.json_to_sheet(itemRows);
  wsItems['!cols'] = [
    { wch: 18 }, { wch: 16 }, { wch: 22 }, { wch: 22 }, { wch: 30 },
    { wch: 28 }, { wch: 14 }, { wch: 10 }, { wch: 16 }, { wch: 28 }, { wch: 18 }
  ];
  XLSX.utils.book_append_sheet(wb, wsItems, "تفاصيل الوجبات والأسعار");

  const cleanBatchName = activeGroup.batchCode.replace(/[^a-zA-Z0-9_-]/g, '_');
  XLSX.writeFile(wb, `ITQAN_${cleanBatchName}_MultiDay_Catering_Report.xlsx`);
  showToast(I18N[state.currentLang].excelDownloadedMsg, 'success');
}

/**
 * Print Official Multi-Day Training Catering Invoice (A4 Letterhead)
 */
function printBatchMultiDayInvoice() {
  const batchGroups = groupOrdersByBatch();
  const activeKey = (elements.selectMultidayBatch && elements.selectMultidayBatch.value) || (batchGroups[0] ? batchGroups[0].key : null);
  const activeGroup = batchGroups.find(g => g.key === activeKey);

  if (!activeGroup || activeGroup.orders.length === 0) {
    showToast(state.currentLang === 'ar' ? "لا توجد بيانات لطباعة الفاتورة!" : "No data to print invoice!", "warning");
    return;
  }

  const isAr = state.currentLang === 'ar';

  const daysRowsHtml = activeGroup.orders.map((o, idx) => {
    const oCost = o.totalCost || o.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);
    const mealsSummary = o.meals.map(m => `${m.quantity}x ${m.nameAr}`).join(' • ');

    return `
      <tr>
        <td style="text-align: center; font-weight: bold; color: var(--itqan-blue-500);">اليوم ${o.trainingDay || (idx + 1)}</td>
        <td>${o.formattedDate || new Date(o.createdAt).toLocaleDateString()}</td>
        <td><strong>${o.restaurantNameAr}</strong></td>
        <td style="font-size: 11px; line-height: 1.4;">${mealsSummary}</td>
        <td style="text-align: center; font-weight: bold;">${o.totalMeals}</td>
        <td style="text-align: center; font-weight: bold; color: #107c41;">${oCost.toLocaleString()} ج.م</td>
        <td style="text-align: center;"><span style="font-size: 10px; font-weight: bold; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${o.status.toUpperCase()}</span></td>
      </tr>
    `;
  }).join('');

  elements.pdfPrintArea.innerHTML = `
    <div class="pdf-document" dir="rtl">
      
      <!-- ITQAN Letterhead -->
      <div class="pdf-header">
        <div style="display: flex; align-items: center; gap: 14px;">
          <svg viewBox="0 0 100 100" width="48" height="48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 6H52C60 6 66 12 66 20V36C66 45 58 52 48 58C36 65 24 74 14 84V14C14 9.57715 17.5772 6 22 6H14Z" fill="#84CC16"/>
            <path d="M4 100C4 84 14 68 28 54C42 41 60 36 84 36V66C68 66 54 70 44 78C35 85 28 92 24 100H4Z" fill="#005B94"/>
          </svg>
          <div class="pdf-brand-title">
            <h2>iTQAN <span>HUB</span></h2>
            <div style="font-size: 11px; font-weight: bold; color: #64748b; letter-spacing: 1px;">TRAINING CATERING INVOICE & MULTI-DAY SETTLEMENT</div>
            <div style="font-size: 11px; color: #005b94;">فاتورة إطعام المتدربين المجمعة للدورة التدريبية</div>
          </div>
        </div>
        <div style="text-align: left; font-size: 12px; color: #475569;">
          <div style="font-size: 14px; font-weight: bold; color: #0c1836;">ITQAN HUB OPERATIONS</div>
          <div>تاريخ الفاتورة: ${new Date().toLocaleDateString('ar-EG')}</div>
          <div>رقم الحصر: BATCH-${activeGroup.batchCode.replace(/[^a-zA-Z0-9]/g, '')}</div>
        </div>
      </div>

      <!-- Training Batch Metadata Box -->
      <div class="pdf-meta-box">
        <div class="pdf-meta-item"><strong>اسم الدورة التدريبية:</strong> ${escapeHtml(activeGroup.courseName)}</div>
        <div class="pdf-meta-item"><strong>المجموعة / الكود:</strong> ${escapeHtml(activeGroup.batchCode)}</div>
        <div class="pdf-meta-item"><strong>المحاضر المسؤول:</strong> ${escapeHtml(activeGroup.instructorName)}</div>
        <div class="pdf-meta-item"><strong>المعمل / القاعة:</strong> ${escapeHtml(activeGroup.room)}</div>
        <div class="pdf-meta-item"><strong>مدة التدريب:</strong> ${activeGroup.totalDays} أيام تدريبية</div>
        <div class="pdf-meta-item"><strong>الأيام المسجلة:</strong> ${activeGroup.orders.length} أيام منفذة</div>
      </div>

      <!-- Financial Days Table -->
      <table class="pdf-table" style="margin-top: 15px;">
        <thead>
          <tr>
            <th style="width: 12%; text-align: center;">اليوم التدريبي</th>
            <th style="width: 15%;">التاريخ</th>
            <th style="width: 18%;">المطعم المعتمد</th>
            <th style="width: 25%;">بيان الوجبات</th>
            <th style="width: 10%; text-align: center;">العدد</th>
            <th style="width: 12%; text-align: center;">تكلفة اليوم</th>
            <th style="width: 8%; text-align: center;">الحالة</th>
          </tr>
        </thead>
        <tbody>
          ${daysRowsHtml}
        </tbody>
      </table>

      <!-- Total Summary Card -->
      <div class="pdf-total-card" style="display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; margin-top: 15px;">
        <div>
          <span>إجمالي الوجبات المنفذة للدورة:</span>
          <strong style="font-size: 20px; color: #005b94; margin-right: 8px;">${activeGroup.totalMeals} وجبة</strong>
        </div>
        <div>
          <span>إجمالي الفاتورة المعتمدة (Grand Budget):</span>
          <strong style="font-size: 22px; color: #107c41; margin-right: 8px;">${activeGroup.totalCost.toLocaleString()} جنيه مصري (EGP)</strong>
        </div>
      </div>

      <!-- Official Approval Signatures -->
      <div class="pdf-footer-sign" style="margin-top: 30px;">
        <div class="pdf-sign-box">
          توقيع المحاضر / منسق الدورة:<br/><br/>
          <span>Eng. ${escapeHtml(activeGroup.instructorName)}</span>
        </div>
        <div class="pdf-sign-box">
          اعتماد الحسابات والإدارة المالية:<br/><br/>
          <span>ITQAN HUB Finance Controller</span>
        </div>
        <div class="pdf-sign-box">
          ختم اعتماد إدارة العمليات والتشغيل:<br/><br/>
          <span>Operations Director Stamp</span>
        </div>
      </div>

    </div>
  `;

  window.print();
}

/**
 * Render Menu & Restaurant Manager Grid (Admin Tab 2)
 */
function renderAdminMenuManager() {
  if (!elements.adminMenuManagerGrid) return;
  const isAr = state.currentLang === 'ar';
  const allRestaurants = getAllRestaurants();

  elements.adminMenuManagerGrid.innerHTML = allRestaurants.map(rest => {
    const isCustom = rest.isCustom;
    return `
      <div class="menu-manager-card" data-rest-id="${rest.id}">
        <div class="menu-manager-card-header">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div style="width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
              ${rest.logoSvg}
            </div>
            <div>
              <h4 style="margin: 0; font-size: 1.1rem; font-weight: 800; color: var(--text-main);">${isAr ? rest.nameAr : rest.nameEn}</h4>
              <span style="font-size: 0.8rem; color: var(--text-muted);">${isAr ? rest.nameEn : rest.nameAr}</span>
            </div>
          </div>
          <div>
            ${isCustom 
              ? `<span style="font-size: 0.75rem; background: var(--itqan-green-500); color: #0c1836; font-weight: 800; padding: 3px 8px; border-radius: 4px;">مخصص (Custom)</span>` 
              : `<span style="font-size: 0.75rem; background: #e2e8f0; color: #475569; font-weight: 800; padding: 3px 8px; border-radius: 4px;">نظام أساسي</span>`
            }
          </div>
        </div>

        <div class="menu-manager-card-body">
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.75rem;">${isAr ? rest.categoryAr : rest.categoryEn}</p>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem; font-size: 0.82rem;">
            <span class="hotline-chip"><i class="fa-solid fa-phone"></i> ${rest.hotline}</span>
            <span class="restaurant-badge-tag">${isAr ? rest.badgeTextAr : rest.badgeText}</span>
          </div>

          <div style="background: var(--bg-main); padding: 0.65rem 0.85rem; border-radius: var(--radius-sm); border: 1px solid var(--border-light); font-size: 0.85rem;">
            <strong>قائمة الوجبات (${rest.meals.length} وجبات):</strong>
            <ul style="margin: 0.35rem 0 0 1.2rem; padding: 0; color: var(--text-muted); font-size: 0.8rem; line-height: 1.5;">
              ${rest.meals.slice(0, 3).map(m => `<li>${isAr ? m.nameAr : m.nameEn} - <strong style="color: #107c41;">${m.price || 150} ج.م</strong></li>`).join('')}
              ${rest.meals.length > 3 ? `<li><em>+ ${rest.meals.length - 3} وجبات أخرى...</em></li>` : ''}
            </ul>
          </div>
        </div>

        <div class="menu-manager-card-footer">
          <div style="font-size: 0.8rem; color: var(--text-muted);">
            <i class="fa-solid fa-utensils"></i> ${rest.meals.length} وجبة
          </div>
          <div style="display: flex; gap: 0.4rem;">
            ${isCustom ? `
              <button class="btn-pill btn-edit-custom-rest" data-rest-id="${rest.id}" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; background: var(--itqan-blue-500); color: #ffffff; border: none;">
                <i class="fa-solid fa-pen"></i> تعديل
              </button>
              <button class="btn-pill btn-delete-custom-rest" data-rest-id="${rest.id}" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3);">
                <i class="fa-solid fa-trash"></i> حذف
              </button>
            ` : `
              <button class="btn-pill btn-duplicate-rest" data-rest-id="${rest.id}" style="padding: 0.35rem 0.75rem; font-size: 0.8rem; background: var(--bg-card); color: var(--itqan-blue-500); border: 1px solid var(--itqan-blue-500);">
                <i class="fa-solid fa-copy"></i> تخصيص كنسخة
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.btn-edit-custom-rest').forEach(btn => {
    btn.addEventListener('click', () => {
      openAddMenuModal(btn.getAttribute('data-rest-id'));
    });
  });

  document.querySelectorAll('.btn-duplicate-rest').forEach(btn => {
    btn.addEventListener('click', () => {
      openAddMenuModal(btn.getAttribute('data-rest-id'), true);
    });
  });

  document.querySelectorAll('.btn-delete-custom-rest').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteCustomRestaurant(btn.getAttribute('data-rest-id'));
    });
  });
}

/**
 * Open Modal to Add or Edit Restaurant & Menu
 */
function openAddMenuModal(restaurantId = null, isDuplicate = false) {
  if (!elements.modalManageMenu) return;

  const isAr = state.currentLang === 'ar';
  elements.menuBuilderMealsContainer.innerHTML = '';

  if (restaurantId) {
    const allRests = getAllRestaurants();
    const rest = allRests.find(r => r.id === restaurantId);
    if (rest) {
      elements.modalManageMenuTitle.textContent = isDuplicate 
        ? (isAr ? `تخصيص نسخة من قائمة ${rest.nameAr}` : `Duplicate & Customize ${rest.nameEn}`)
        : (isAr ? `تعديل مطعم وقائمة ${rest.nameAr}` : `Edit ${rest.nameEn} Menu`);
      
      elements.inputRestId.value = isDuplicate ? '' : rest.id;
      elements.inputRestNameAr.value = isDuplicate ? `${rest.nameAr} (نسخة)` : rest.nameAr;
      elements.inputRestNameEn.value = isDuplicate ? `${rest.nameEn} (Copy)` : rest.nameEn;
      elements.inputRestCatAr.value = rest.categoryAr || '';
      elements.inputRestCatEn.value = rest.categoryEn || '';
      elements.inputRestHotline.value = rest.hotline || '';
      elements.inputRestColor.value = rest.themeColor || '#005b94';
      elements.inputRestBadgeAr.value = rest.badgeTextAr || '';
      elements.inputRestBadgeEn.value = rest.badgeText || '';
      elements.inputRestIcon.value = rest.icon || 'fa-utensils';

      // Populate meals
      rest.meals.forEach(meal => {
        addMealRowToBuilder(meal);
      });
      elements.modalManageMenu.classList.add('active');
      return;
    }
  }

  // New restaurant
  elements.modalManageMenuTitle.textContent = isAr ? "إضافة مطعم وقائمة طعام جديدة" : "Add New Restaurant & Menu";
  elements.inputRestId.value = '';
  elements.inputRestNameAr.value = '';
  elements.inputRestNameEn.value = '';
  elements.inputRestCatAr.value = '';
  elements.inputRestCatEn.value = '';
  elements.inputRestHotline.value = '';
  elements.inputRestColor.value = '#005b94';
  elements.inputRestBadgeAr.value = 'وجبات مميزة';
  elements.inputRestBadgeEn.value = 'Special Menu';
  elements.inputRestIcon.value = 'fa-utensils';

  // Add 2 initial blank meals
  addMealRowToBuilder({ nameAr: '', nameEn: '', descAr: '', descEn: '', tagAr: 'وجبة رئيسية', tagEn: 'Main Meal', price: 175, icon: 'fa-utensils' });
  addMealRowToBuilder({ nameAr: '', nameEn: '', descAr: '', descEn: '', tagAr: 'وجبة مميزة', tagEn: 'Special Meal', price: 190, icon: 'fa-utensils' });

  elements.modalManageMenu.classList.add('active');
}

/**
 * Add a Meal Row inside the Restaurant Builder Modal
 */
function addMealRowToBuilder(meal = null) {
  if (!elements.menuBuilderMealsContainer) return;
  const isAr = state.currentLang === 'ar';
  const rowCount = elements.menuBuilderMealsContainer.querySelectorAll('.builder-meal-row').length + 1;

  const m = meal || {
    nameAr: '',
    nameEn: '',
    descAr: '',
    descEn: '',
    tagAr: 'وجبة رئيسية',
    tagEn: 'Main Meal',
    price: 175,
    icon: 'fa-utensils'
  };

  const row = document.createElement('div');
  row.className = 'builder-meal-row';
  row.innerHTML = `
    <div class="builder-row-header">
      <span class="builder-row-num"><i class="fa-solid fa-bowl-food"></i> ${isAr ? `الوجبة #${rowCount}` : `Meal #${rowCount}`}</span>
      <button type="button" class="btn-builder-delete-meal"><i class="fa-solid fa-trash"></i> ${isAr ? 'حذف الوجبة' : 'Remove'}</button>
    </div>

    <div class="form-grid">
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">اسم الوجبة بالعربي *</label>
        <input type="text" class="form-control meal-input-name-ar" value="${escapeHtml(m.nameAr)}" placeholder="مثال: ربع فرخة مشوي + أرز" required>
      </div>
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">Meal Name (EN) *</label>
        <input type="text" class="form-control meal-input-name-en" value="${escapeHtml(m.nameEn)}" placeholder="e.g. 1/4 Grilled Chicken + Rice" required>
      </div>
    </div>

    <div class="form-grid">
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">وصف الوجبة بالعربي</label>
        <input type="text" class="form-control meal-input-desc-ar" value="${escapeHtml(m.descAr || '')}" placeholder="مثال: يقدم مع سلطة وطحينة وخبز">
      </div>
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">Meal Description (EN)</label>
        <input type="text" class="form-control meal-input-desc-en" value="${escapeHtml(m.descEn || '')}" placeholder="e.g. Served with salad and bread">
      </div>
    </div>

    <div class="form-grid" style="grid-template-columns: 1fr 1fr 1fr 1fr;">
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">السعر بالجنيه (EGP) *</label>
        <input type="number" min="1" class="form-control meal-input-price" value="${m.price || 175}" required style="font-weight: 800; color: #107c41;">
      </div>
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">التصنيف (Tag AR)</label>
        <input type="text" class="form-control meal-input-tag-ar" value="${escapeHtml(m.tagAr || 'وجبة')}" placeholder="مشويات / بيتزا">
      </div>
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">Tag (EN)</label>
        <input type="text" class="form-control meal-input-tag-en" value="${escapeHtml(m.tagEn || 'Meal')}" placeholder="Grills / Pizza">
      </div>
      <div class="form-group" style="margin-bottom: 0.5rem;">
        <label style="font-size: 0.78rem;">أيقونة الوجبة</label>
        <select class="form-control meal-input-icon">
          <option value="fa-utensils" ${m.icon === 'fa-utensils' ? 'selected' : ''}>أدوات طعام</option>
          <option value="fa-drumstick-bite" ${m.icon === 'fa-drumstick-bite' ? 'selected' : ''}>دجاج</option>
          <option value="fa-burger" ${m.icon === 'fa-burger' ? 'selected' : ''}>برجر</option>
          <option value="fa-pizza-slice" ${m.icon === 'fa-pizza-slice' ? 'selected' : ''}>بيتزا</option>
          <option value="fa-bowl-food" ${m.icon === 'fa-bowl-food' ? 'selected' : ''}>طاجن / أرز</option>
          <option value="fa-fire" ${m.icon === 'fa-fire' ? 'selected' : ''}>مشوي فحم</option>
          <option value="fa-fish" ${m.icon === 'fa-fish' ? 'selected' : ''}>أسماك</option>
        </select>
      </div>
    </div>
  `;

  row.querySelector('.btn-builder-delete-meal').addEventListener('click', () => {
    const totalRows = elements.menuBuilderMealsContainer.querySelectorAll('.builder-meal-row').length;
    if (totalRows <= 1) {
      showToast(state.currentLang === 'ar' ? "يجب أن تحتوي قائمة الطعام على وجبة واحدة على الأقل!" : "Menu must have at least one meal!", "warning");
      return;
    }
    row.remove();
  });

  elements.menuBuilderMealsContainer.appendChild(row);
}

/**
 * Save Restaurant & Custom Meals from Builder Modal
 */
function saveRestaurantFromBuilder() {
  const isAr = state.currentLang === 'ar';
  const nameAr = elements.inputRestNameAr.value.trim();
  const nameEn = elements.inputRestNameEn.value.trim();
  const hotline = elements.inputRestHotline.value.trim();

  if (!nameAr || !nameEn || !hotline) {
    showToast(isAr ? "يرجى ملء جميع الحقول الإلزامية للمطعم (الاسم بالعربي والإنجليزي ورقم الهاتف)" : "Please fill in all required restaurant fields", "warning");
    return;
  }

  const mealRows = elements.menuBuilderMealsContainer.querySelectorAll('.builder-meal-row');
  if (mealRows.length === 0) {
    showToast(isAr ? "يرجى إضافة وجبة واحدة على الأقل لقائمة الطعام!" : "Please add at least one meal to the menu!", "warning");
    return;
  }

  const meals = [];
  let hasInvalidMeal = false;

  mealRows.forEach((row, idx) => {
    const mNameAr = row.querySelector('.meal-input-name-ar').value.trim();
    const mNameEn = row.querySelector('.meal-input-name-en').value.trim();
    const price = parseFloat(row.querySelector('.meal-input-price').value) || 0;

    if (!mNameAr || !mNameEn || price <= 0) {
      hasInvalidMeal = true;
      return;
    }

    meals.push({
      id: `custom-meal-${Date.now()}-${idx + 1}`,
      nameAr: mNameAr,
      nameEn: mNameEn,
      descAr: row.querySelector('.meal-input-desc-ar').value.trim(),
      descEn: row.querySelector('.meal-input-desc-en').value.trim(),
      tagAr: row.querySelector('.meal-input-tag-ar').value.trim() || 'وجبة',
      tagEn: row.querySelector('.meal-input-tag-en').value.trim() || 'Meal',
      price: price,
      icon: row.querySelector('.meal-input-icon').value || 'fa-utensils'
    });
  });

  if (hasInvalidMeal || meals.length === 0) {
    showToast(isAr ? "يرجى التأكد من كتابة اسم الوجبة بالعربي والإنجليزي والسعر بشكل صحيح لكل وجبة" : "Please ensure all meals have names and prices", "warning");
    return;
  }

  const themeColor = elements.inputRestColor.value || '#005b94';
  const iconClass = elements.inputRestIcon.value || 'fa-utensils';
  const existingId = elements.inputRestId.value.trim();
  const restId = existingId || `custom-rest-${Date.now()}`;

  // Build clean SVG logo
  const logoSvg = `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="140" height="140" rx="16" fill="${themeColor}"/>
    <circle cx="70" cy="70" r="50" fill="rgba(255,255,255,0.15)" stroke="#ffffff" stroke-width="2"/>
    <text x="70" y="65" font-family="'Cairo', sans-serif" font-size="16" font-weight="bold" fill="#ffffff" text-anchor="middle">${escapeHtml(nameAr.slice(0, 10))}</text>
    <text x="70" y="88" font-family="'Cairo', sans-serif" font-size="10" font-weight="900" fill="#facc15" text-anchor="middle" letter-spacing="1">HOTLINE: ${escapeHtml(hotline)}</text>
  </svg>`;

  const restaurantRecord = {
    id: restId,
    nameAr: nameAr,
    nameEn: nameEn,
    categoryAr: elements.inputRestCatAr.value.trim() || 'وجبات ومأكولات متنوعة',
    categoryEn: elements.inputRestCatEn.value.trim() || 'Special Catering Menu',
    themeColor: themeColor,
    bgColor: '#f8fafc',
    borderColor: themeColor,
    hotline: hotline,
    phone: hotline,
    badgeText: elements.inputRestBadgeEn.value.trim() || 'Special Menu',
    badgeTextAr: elements.inputRestBadgeAr.value.trim() || 'قائمة معتمدة',
    icon: iconClass,
    logoSvg: logoSvg,
    isCustom: true,
    meals: meals
  };

  const customList = getCustomRestaurants();
  const existingIndex = customList.findIndex(r => r.id === restId);
  if (existingIndex >= 0) {
    customList[existingIndex] = restaurantRecord;
  } else {
    customList.push(restaurantRecord);
  }

  saveCustomRestaurants(customList);
  elements.modalManageMenu.classList.remove('active');
  renderRestaurants();
  renderAdminMenuManager();
  renderAdminDashboard();

  showToast(isAr 
    ? `تم حفظ مطعم وقائمة (${nameAr}) بنجاح وإضافته إلى خيارات الطلب!` 
    : `Restaurant (${nameEn}) and its menu successfully saved!`, 
    "success"
  );
}

/**
 * Delete a Custom Restaurant from System
 */
function deleteCustomRestaurant(restaurantId) {
  const isAr = state.currentLang === 'ar';
  const customList = getCustomRestaurants();
  const rest = customList.find(r => r.id === restaurantId);
  if (!rest) return;

  const confirmDelete = confirm(isAr
    ? `هل أنت متأكد من رغبتك في حذف مطعم (${rest.nameAr}) نهائياً من النظام؟`
    : `Are you sure you want to permanently delete restaurant (${rest.nameEn})?`
  );

  if (!confirmDelete) return;

  const updated = customList.filter(r => r.id !== restaurantId);
  saveCustomRestaurants(updated);

  if (state.selectedRestaurant && state.selectedRestaurant.id === restaurantId) {
    state.selectedRestaurant = RESTAURANTS_DATA[0];
  }

  renderRestaurants();
  renderAdminMenuManager();
  renderAdminDashboard();
  showToast(isAr ? `تم حذف مطعم (${rest.nameAr}) بنجاح` : `Restaurant (${rest.nameEn}) deleted`, "info");
}

/**
 * Render Live Active Attendee Orders Table in Admin Dashboard
 */
function renderAdminLiveAttendeesTable() {
  if (!elements.adminLiveAttendeesTbody) return;
  const isAr = state.currentLang === 'ar';

  if (elements.adminLiveSessionSubtitle) {
    elements.adminLiveSessionSubtitle.textContent = `${state.session.courseName} • ${state.session.room} (${state.session.batch})`;
  }

  if (state.attendeesList.length === 0) {
    elements.adminLiveAttendeesTbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 1.75rem;">
          ${isAr ? 'لا توجد طلبات متدربين مسجلة حتى الآن للجلسة الحالية.' : 'No active attendee orders registered yet for this session.'}
        </td>
      </tr>
    `;
    return;
  }

  elements.adminLiveAttendeesTbody.innerHTML = state.attendeesList.map((a, idx) => {
    const rest = RESTAURANTS_DATA.find(r => r.id === a.restaurantId);
    const restName = rest ? (isAr ? rest.nameAr : rest.nameEn) : (a.restaurantId || '—');
    const mealName = isAr ? a.mealNameAr : (a.mealNameEn || a.mealNameAr);

    return `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td>
          <strong style="color: var(--text-main); font-size: 0.95rem;">${escapeHtml(a.name)}</strong>
        </td>
        <td>
          <span style="font-weight: 700; color: var(--itqan-blue-500);">${escapeHtml(mealName)}</span>
        </td>
        <td>${escapeHtml(restName)}</td>
        <td style="font-size: 0.85rem; color: ${a.notes ? 'var(--text-main)' : 'var(--text-muted)'};">
          ${a.notes ? escapeHtml(a.notes) : '—'}
        </td>
        <td style="font-size: 0.8rem; color: var(--text-muted); white-space: nowrap;">
          ${a.formattedTime || '—'}
        </td>
        <td style="text-align: center;">
          <button class="btn-action-icon delete-btn btn-delete-live-attendee" data-attendee-id="${a.id}" title="${isAr ? 'حذف طلب المتدرب' : 'Delete attendee order'}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  document.querySelectorAll('.btn-delete-live-attendee').forEach(btn => {
    btn.addEventListener('click', () => {
      const attId = btn.getAttribute('data-attendee-id');
      deleteLiveAttendee(attId);
    });
  });
}

/**
 * Remove an Individual Attendee's Order from the Live Session
 */
function deleteLiveAttendee(attendeeId) {
  const attendee = state.attendeesList.find(a => a.id === attendeeId);
  const name = attendee ? attendee.name : attendeeId;
  const isAr = state.currentLang === 'ar';
  const confirmMsg = isAr
    ? `هل أنت متأكد من حذف طلب المتدرب "${name}"؟`
    : `Are you sure you want to remove ${name}'s order?`;

  if (confirm(confirmMsg)) {
    state.attendeesList = state.attendeesList.filter(a => a.id !== attendeeId);
    saveLiveAttendeeOrders();
    if (syncChannel) {
      syncChannel.postMessage({ type: "CLEAR_ATTENDEE_ORDERS" });
    }
    showToast(isAr ? `تم حذف طلب ${name}` : `Removed ${name}'s order`, "info");
  }
}

/**
 * Export Live Session Attendee Orders Directly to Excel (.xlsx)
 */
function exportLiveAttendeesToExcel() {
  if (typeof XLSX === 'undefined') {
    showToast("Excel generator library loading...", "warning");
    return;
  }

  if (!state.attendeesList || state.attendeesList.length === 0) {
    showToast(state.currentLang === 'ar' ? "لا توجد طلبات متدربين لتصديرها!" : "No attendee orders to export!", "warning");
    return;
  }

  const rows = state.attendeesList.map((a, idx) => {
    const rest = RESTAURANTS_DATA.find(r => r.id === a.restaurantId);
    return {
      "#": idx + 1,
      "رقم المتدرب (Attendee ID)": a.id,
      "اسم المتدرب (Attendee Name)": a.name,
      "الوجبة (Meal AR)": a.mealNameAr,
      "Meal (EN)": a.mealNameEn || a.mealNameAr,
      "المطعم (Restaurant)": rest ? `${rest.nameAr} - ${rest.nameEn}` : (a.restaurantId || "—"),
      "ملاحظات خاصة (Notes)": a.notes || "—",
      "وقت التسجيل (Time)": a.formattedTime || a.timestamp,
      "الدورة التدريبية (Course)": state.session.courseName,
      "المحاضر (Instructor)": state.session.instructorName,
      "القاعة والمعمل (Room/Batch)": `${state.session.room} (${state.session.batch})`
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 }, { wch: 16 }, { wch: 28 }, { wch: 30 }, { wch: 30 },
    { wch: 26 }, { wch: 26 }, { wch: 18 }, { wch: 28 }, { wch: 20 }, { wch: 20 }
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Live Attendees Orders");
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `ITQAN_Live_Attendees_${state.session.batch || 'Batch'}_${dateStr}.xlsx`);
  showToast(I18N[state.currentLang].excelDownloadedMsg, 'success');
}

/**
 * Generate PDF for Current Live Session
 */
function generateLiveOrdersPdf() {
  if (getTotalMealCount() === 0 && state.attendeesList.length === 0) {
    showToast(state.currentLang === 'ar' ? "لا توجد وجبات مسجلة في الجلسة!" : "No meals selected in current session!", "warning");
    return;
  }
  if (!state.selectedRestaurant) {
    state.selectedRestaurant = RESTAURANTS_DATA[0];
  }
  syncCartFromAttendees();
  downloadPdfReport();
}

/**
 * Finalize Active Live Session: Commit to Database & Reset Live Attendees
 */
function finalizeLiveSessionOrder() {
  syncCartFromAttendees();
  const total = getTotalMealCount();
  if (total === 0) {
    showToast(state.currentLang === 'ar' ? "لا توجد طلبات متدربين لاعتمادها!" : "No attendee orders to finalize!", "warning");
    return;
  }

  const isAr = state.currentLang === 'ar';
  const confirmFinalize = confirm(isAr
    ? `هل ترغب في اعتماد وترحيل طلب اليوم بإجمالي ${total} وجبة إلى سجل الطلبات الرسمي وتصفير الجلسة الحالية؟`
    : `Do you want to finalize and archive today's order of ${total} meals into the official record and reset the live session?`
  );

  if (!confirmFinalize) return;

  const savedRecord = saveCurrentOrderToDatabase();
  if (savedRecord) {
    state.attendeesList = [];
    state.cart = {};
    state.notes = {};
    saveLiveAttendeeOrders();
    if (syncChannel) {
      syncChannel.postMessage({ type: "CLEAR_ATTENDEE_ORDERS" });
    }
    renderAdminDashboard();
    showToast(isAr
      ? `تم اعتماد وترحيل الطلب بنجاح برقم (${savedRecord.id})!`
      : `Order (${savedRecord.id}) successfully archived to records!`,
      "success"
    );
  }
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getSavedOrders();
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    localStorage.setItem(APP_CONFIG.ordersStorageKey, JSON.stringify(orders));
    showToast(`تم تحديث حالة الطلب ${orderId}`, "success");
    renderAdminDashboard();
  }
}

function deleteOrder(orderId) {
  if (confirm(state.currentLang === 'ar' ? `هل أنت متأكد من رغبتك في حذف الطلب ${orderId}؟` : `Are you sure you want to delete order ${orderId}?`)) {
    let orders = getSavedOrders();
    orders = orders.filter(o => o.id !== orderId);
    localStorage.setItem(APP_CONFIG.ordersStorageKey, JSON.stringify(orders));
    showToast(state.currentLang === 'ar' ? `تم حذف الطلب ${orderId}` : `Order ${orderId} deleted`, "info");
    renderAdminDashboard();
  }
}

function clearAllOrders() {
  if (confirm(state.currentLang === 'ar' ? "تحذير: سيتم مسح جميع الطلبيات المسجلة في النظام نهائياً. هل أنت متأكد؟" : "Warning: This will delete all order records permanently. Proceed?")) {
    localStorage.removeItem(APP_CONFIG.ordersStorageKey);
    showToast(state.currentLang === 'ar' ? "تم مسح سجل الطلبات بالكامل" : "All orders cleared", "info");
    renderAdminDashboard();
  }
}

function openAdminOrderDetails(orderId) {
  const orders = getSavedOrders();
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  state.currentViewingOrder = order;
  const isAr = state.currentLang === 'ar';
  const t = I18N[state.currentLang];

  elements.adminOrderDetailContent.innerHTML = `
    <div style="background: var(--bg-main); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-light); margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
      <div>
        <span style="font-size: 0.8rem; color: var(--text-muted);">رقم الطلب</span>
        <h4 style="font-size: 1.4rem; font-weight: 900; color: var(--itqan-blue-500);">${order.id}</h4>
        <span style="font-size: 0.85rem; color: var(--text-muted);">${order.formattedDate}</span>
      </div>
      <div style="text-align: ${isAr ? 'left' : 'right'};">
        <span style="font-size: 0.8rem; color: var(--text-muted); display: block;">المطعم المطلوب</span>
        <strong style="font-size: 1.2rem; color: var(--text-main);">${isAr ? order.restaurantNameAr : order.restaurantNameEn}</strong>
        <div style="font-size: 0.85rem; color: var(--itqan-blue-500);">${t.hotlinePrefix} ${order.restaurantHotline}</div>
      </div>
    </div>

    <div style="background: var(--bg-card); border: 1px dashed var(--border-light); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.25rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; font-size: 0.85rem;">
      <div><strong>${t.courseLabel}:</strong> ${escapeHtml(order.courseName)}</div>
      <div><strong>${t.instructorLabel}:</strong> ${escapeHtml(order.instructorName)}</div>
      <div><strong>${t.roomLabel}:</strong> ${escapeHtml(order.room)} (${escapeHtml(order.batch)})</div>
      <div><strong>اليوم التدريبي:</strong> <span class="day-badge-chip">اليوم ${order.trainingDay || 1} من ${order.totalDays || 3}</span></div>
      <div><strong>حالة الطلب:</strong> <span class="status-badge status-${order.status}">${order.status}</span></div>
    </div>

    ${order.deliveryNotes ? `
      <div style="background: rgba(0, 91, 148, 0.08); border-left: 3px solid var(--itqan-blue-500); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.85rem; margin-bottom: 1.25rem;">
        <strong><i class="fa-solid fa-truck-ramp-box"></i> ${t.formNotes}:</strong> ${escapeHtml(order.deliveryNotes)}
      </div>
    ` : ''}

    <table class="order-summary-table">
      <thead>
        <tr>
          <th>${t.tableMealCol}</th>
          <th style="text-align: center; width: 90px;">السعر (Price)</th>
          <th style="text-align: center; width: 70px;">${t.tableQtyCol}</th>
          <th style="text-align: center; width: 100px;">الإجمالي الفرعي</th>
          <th>${t.tableNotesCol}</th>
        </tr>
      </thead>
      <tbody>
        ${order.meals.map(m => {
          const price = Number(m.price) || 150;
          const subtotal = m.subtotal || (m.quantity * price);
          return `
          <tr>
            <td>
              <div class="order-meal-name">${isAr ? m.nameAr : m.nameEn}</div>
              <div class="order-meal-sub">${isAr ? m.nameEn : m.nameAr}</div>
            </td>
            <td style="text-align: center; font-weight: 700; color: #107c41;">
              ${price} ${isAr ? 'ج.م' : 'EGP'}
            </td>
            <td style="text-align: center;">
              <span class="order-qty-badge">${m.quantity}</span>
            </td>
            <td style="text-align: center; font-weight: 800; color: var(--itqan-blue-500);">
              ${subtotal.toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}
            </td>
            <td>
              <span style="color: ${m.note ? 'var(--text-main)' : 'var(--text-muted)'}; font-size: 0.85rem;">
                ${m.note ? escapeHtml(m.note) : '—'}
              </span>
            </td>
          </tr>
        `;
        }).join('')}
      </tbody>
      <tfoot>
        <tr style="font-weight: 800; background: var(--bg-main);">
          <td colspan="2">${t.tableTotalRow}</td>
          <td style="text-align: center; font-size: 1.2rem; color: var(--itqan-blue-500);">${order.totalMeals}</td>
          <td style="text-align: center; font-size: 1.2rem; color: #107c41;">${(order.totalCost || order.meals.reduce((s, m) => s + (m.subtotal || m.quantity * (m.price || 150)), 0)).toLocaleString()} ${isAr ? 'ج.م' : 'EGP'}</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  `;

  elements.modalAdminOrderDetails.classList.add('active');
}

/**
 * Show Toast Notification
 */
function showToast(message, type = 'info') {
  if (!elements.toastContainer) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  
  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-circle-check';
  if (type === 'warning') icon = 'fa-triangle-exclamation';
  if (type === 'error') icon = 'fa-circle-exclamation';

  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${escapeHtml(message)}</span>`;
  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-20px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/**
 * Escape HTML
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;')
             .replace(/</g, '&lt;')
             .replace(/>/g, '&gt;')
             .replace(/"/g, '&quot;')
             .replace(/'/g, '&#039;');
}

/**
 * ==========================================================================
 * ORDER CUT-OFF COUNTDOWN TIMER FUNCTIONS
 * ==========================================================================
 */

function initTimerState() {
  loadTimerState();
  setupTimerControls();
}

function loadTimerState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.timerStorageKey);
    if (raw) {
      const saved = JSON.parse(raw);
      state.timer.durationMinutes = saved.durationMinutes || 15;
      state.timer.isRunning = !!saved.isRunning;
      state.timer.endTime = saved.endTime || null;

      if (state.timer.isRunning && state.timer.endTime) {
        const remaining = Math.max(0, Math.floor((state.timer.endTime - Date.now()) / 1000));
        state.timer.remainingSeconds = remaining;
        if (remaining <= 0) {
          state.timer.isRunning = false;
          state.timer.isExpired = true;
          if (state.timer.intervalId) clearInterval(state.timer.intervalId);
          state.timer.intervalId = null;
        } else {
          state.timer.isExpired = false;
          startTimerInterval();
        }
      } else {
        state.timer.remainingSeconds = saved.remainingSeconds !== undefined ? saved.remainingSeconds : state.timer.durationMinutes * 60;
        state.timer.isExpired = state.timer.remainingSeconds <= 0;
      }
    } else {
      state.timer.remainingSeconds = state.timer.durationMinutes * 60;
      state.timer.isExpired = false;
    }
  } catch (e) {
    state.timer.remainingSeconds = 15 * 60;
  }
  updateTimerUI();
}

function saveTimerState() {
  const data = {
    isRunning: state.timer.isRunning,
    durationMinutes: state.timer.durationMinutes,
    remainingSeconds: state.timer.remainingSeconds,
    endTime: state.timer.endTime,
    isExpired: state.timer.isExpired
  };
  localStorage.setItem(APP_CONFIG.timerStorageKey, JSON.stringify(data));
  if (syncChannel) {
    syncChannel.postMessage({ type: "TIMER_SYNC", payload: data });
  }
}

function startTimer() {
  if (state.timer.remainingSeconds <= 0) {
    state.timer.remainingSeconds = state.timer.durationMinutes * 60;
    state.timer.isExpired = false;
  }
  state.timer.isRunning = true;
  state.timer.isExpired = false;
  state.timer.endTime = Date.now() + (state.timer.remainingSeconds * 1000);
  startTimerInterval();
  saveTimerState();
  updateTimerUI();
  showToast(state.currentLang === 'ar' ? "تم بدء العد التنازلي لإغلاق الطلبات" : "Order cut-off timer started", "info");
}

function pauseTimer() {
  state.timer.isRunning = false;
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  state.timer.endTime = null;
  saveTimerState();
  updateTimerUI();
  showToast(state.currentLang === 'ar' ? "تم إيقاف العداد مؤقتاً" : "Timer paused", "info");
}

function resetTimer(mins) {
  if (state.timer.intervalId) {
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
  }
  const minutes = mins || state.timer.durationMinutes || 15;
  state.timer.durationMinutes = minutes;
  state.timer.remainingSeconds = minutes * 60;
  state.timer.isRunning = false;
  state.timer.isExpired = false;
  state.timer.endTime = null;
  saveTimerState();
  updateTimerUI();
}

function startTimerInterval() {
  if (state.timer.intervalId) clearInterval(state.timer.intervalId);
  state.timer.intervalId = setInterval(() => {
    if (state.timer.endTime) {
      const remaining = Math.max(0, Math.floor((state.timer.endTime - Date.now()) / 1000));
      state.timer.remainingSeconds = remaining;
      if (remaining <= 0) {
        clearInterval(state.timer.intervalId);
        state.timer.intervalId = null;
        state.timer.isRunning = false;
        state.timer.isExpired = true;
        saveTimerState();
        updateTimerUI();
        onTimerCutoffReached();
        return;
      }
    } else {
      state.timer.remainingSeconds = Math.max(0, state.timer.remainingSeconds - 1);
      if (state.timer.remainingSeconds <= 0) {
        clearInterval(state.timer.intervalId);
        state.timer.intervalId = null;
        state.timer.isRunning = false;
        state.timer.isExpired = true;
        saveTimerState();
        updateTimerUI();
        onTimerCutoffReached();
        return;
      }
    }
    updateTimerUI();
  }, 1000);
}

function onTimerCutoffReached() {
  showToast(
    state.currentLang === 'ar'
      ? "⏱️ انتهى وقت استقبال الطلبات لهذه الجلسة التدريبية!"
      : "⏱️ Order reception deadline reached for this session!",
    "warning"
  );
}

function updateTimerUI() {
  const mins = Math.floor(state.timer.remainingSeconds / 60);
  const secs = state.timer.remainingSeconds % 60;
  const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const isWarning = state.timer.remainingSeconds > 0 && state.timer.remainingSeconds <= 180;
  const isExpired = state.timer.isExpired || state.timer.remainingSeconds === 0;

  // Master Timer Bar
  if (elements.timerDigits) elements.timerDigits.textContent = timeFormatted;
  if (elements.qrTimerDigits) elements.qrTimerDigits.textContent = timeFormatted;
  if (elements.attendeeTimerClock) elements.attendeeTimerClock.textContent = timeFormatted;

  if (elements.orderTimerContainer) {
    elements.orderTimerContainer.classList.toggle('timer-warning', isWarning);
    elements.orderTimerContainer.classList.toggle('timer-expired', isExpired);
  }
  if (elements.qrModalTimerBox) {
    elements.qrModalTimerBox.classList.toggle('timer-warning', isWarning);
    elements.qrModalTimerBox.classList.toggle('timer-expired', isExpired);
  }
  if (elements.attendeeTimerBanner) {
    elements.attendeeTimerBanner.classList.toggle('timer-warning', isWarning);
    elements.attendeeTimerBanner.classList.toggle('timer-expired', isExpired);
  }

  // Toggle button state
  if (elements.lblTimerToggle && elements.iconTimerToggle) {
    if (state.timer.isRunning) {
      elements.lblTimerToggle.textContent = state.currentLang === 'ar' ? "إيقاف مؤقت" : "Pause Timer";
      elements.iconTimerToggle.className = "fa-solid fa-pause";
      elements.btnTimerToggle.className = "btn-timer-action btn-timer-pause";
    } else {
      elements.lblTimerToggle.textContent = state.currentLang === 'ar' ? "بدء العد التنازلي" : "Start Countdown";
      elements.iconTimerToggle.className = "fa-solid fa-play";
      elements.btnTimerToggle.className = "btn-timer-action btn-timer-start";
    }
  }

  // Timer Status texts
  if (elements.timerStatusTitle && elements.timerStatusDesc) {
    if (isExpired) {
      elements.timerStatusTitle.textContent = state.currentLang === 'ar' ? "تم إغلاق باب الطلبات" : "Orders Closed";
      elements.timerStatusDesc.textContent = state.currentLang === 'ar' ? "انتهت مهلة طلب وجبات اليوم" : "Order cut-off deadline reached";
      if (elements.timerStatusIcon) elements.timerStatusIcon.className = "fa-solid fa-lock";
    } else if (state.timer.isRunning) {
      elements.timerStatusTitle.textContent = state.currentLang === 'ar' ? "العد التنازلي جارٍ" : "Countdown In Progress";
      elements.timerStatusDesc.textContent = state.currentLang === 'ar' ? "الطلبات مفتوحة حالياً لجميع المتدربين" : "Live orders currently accepted";
      if (elements.timerStatusIcon) elements.timerStatusIcon.className = "fa-solid fa-stopwatch fa-spin-pulse";
    } else {
      elements.timerStatusTitle.textContent = state.currentLang === 'ar' ? "الوقت المتبقي لغلق باب الطلبات" : "Order Cut-off Countdown";
      elements.timerStatusDesc.textContent = state.currentLang === 'ar' ? "اضغط بدء لتفعيل مهلة الطلبات" : "Press Start to begin countdown";
      if (elements.timerStatusIcon) elements.timerStatusIcon.className = "fa-solid fa-stopwatch";
    }
  }

  // Attendee Screen Expired state handling
  if (elements.attendeeExpiredAlert && elements.btnSubmitAttendeeOrder) {
    if (isExpired) {
      elements.attendeeExpiredAlert.style.display = 'flex';
      elements.btnSubmitAttendeeOrder.disabled = true;
      elements.btnSubmitAttendeeOrder.style.opacity = '0.5';
      elements.btnSubmitAttendeeOrder.style.cursor = 'not-allowed';
    } else {
      elements.attendeeExpiredAlert.style.display = 'none';
      elements.btnSubmitAttendeeOrder.disabled = false;
      elements.btnSubmitAttendeeOrder.style.opacity = '1';
      elements.btnSubmitAttendeeOrder.style.cursor = 'pointer';
    }
  }
}

function setupTimerControls() {
  if (elements.btnTimerToggle) {
    elements.btnTimerToggle.addEventListener('click', () => {
      if (state.timer.isRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    });
  }

  if (elements.btnTimerReset) {
    elements.btnTimerReset.addEventListener('click', () => {
      resetTimer(state.timer.durationMinutes);
      showToast(state.currentLang === 'ar' ? "تمت إعادة ضبط العداد" : "Timer reset", "info");
    });
  }

  document.querySelectorAll('.btn-timer-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.btn-timer-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const mins = parseInt(chip.getAttribute('data-mins'), 10) || 15;
      resetTimer(mins);
      showToast(state.currentLang === 'ar' ? `تم تحديد مدة ${mins} دقيقة` : `Timer set to ${mins} mins`, "info");
    });
  });
}

/**
 * ==========================================================================
 * 80MM POS THERMAL RECEIPT PRINTING
 * ==========================================================================
 */

/**
 * Prepare 80mm POS Thermal Receipt Layout
 */
function prepareThermalReceiptLayout(orderData) {
  const isAr = state.currentLang === 'ar';
  const order = orderData || {
    id: `ITQAN-${new Date().getFullYear()}-TEMP`,
    formattedDate: elements.dispOrderDate ? elements.dispOrderDate.textContent : new Date().toLocaleString(),
    courseName: state.session.courseName,
    instructorName: state.session.instructorName,
    room: state.session.room,
    batch: state.session.batch,
    trainingDay: state.session.trainingDay || 1,
    totalDays: state.session.totalDays || 3,
    deliveryNotes: state.session.deliveryNotes,
    restaurantNameAr: state.selectedRestaurant ? state.selectedRestaurant.nameAr : "المطعم",
    restaurantNameEn: state.selectedRestaurant ? state.selectedRestaurant.nameEn : "Restaurant",
    restaurantHotline: state.selectedRestaurant ? state.selectedRestaurant.hotline : "—",
    meals: state.selectedRestaurant ? state.selectedRestaurant.meals
      .filter(m => (state.cart[m.id] || 0) > 0)
      .map(m => {
        const price = Number(m.price) || 150;
        const qty = state.cart[m.id];
        return {
          id: m.id,
          nameAr: m.nameAr,
          nameEn: m.nameEn,
          price: price,
          quantity: qty,
          subtotal: qty * price,
          note: state.notes[m.id] || ''
        };
      }) : [],
    totalMeals: getTotalMealCount(),
    totalCost: getTotalCost()
  };

  const total = order.totalMeals || order.meals.reduce((sum, m) => sum + m.quantity, 0);
  const totalCost = order.totalCost || order.meals.reduce((sum, m) => sum + (m.subtotal || m.quantity * (m.price || 150)), 0);

  const itemsHtml = order.meals.map(m => {
    const price = Number(m.price) || 150;
    const subtotal = m.subtotal || (m.quantity * price);
    return `
    <div class="thermal-item">
      <div class="thermal-item-header">
        <div>
          <span class="thermal-item-check">[  ]</span>
          <strong>${escapeHtml(m.nameAr)}</strong>
        </div>
        <strong>x${m.quantity}</strong>
      </div>
      <div style="font-size: 10px; color: #555555; padding-left: 14px; display: flex; justify-content: space-between;">
        <span>${escapeHtml(m.nameEn)}</span>
        <span>${price} x ${m.quantity} = ${subtotal} EGP</span>
      </div>
      ${m.note ? `<div class="thermal-item-notes">► ${escapeHtml(m.note)}</div>` : ''}
    </div>
  `;
  }).join('');

  elements.thermalContentWrapper.innerHTML = `
    <div class="thermal-header">
      <h2>iTQAN HUB</h2>
      <p>Training Catering Order / بون استلام الوجبات</p>
      <div style="font-size: 10px; margin-top: 3px;">Hotline: ${escapeHtml(order.restaurantHotline)}</div>
    </div>

    <div class="thermal-meta">
      <div class="thermal-meta-row">
        <span>ORDER / الطلب:</span>
        <strong>${escapeHtml(order.id)}</strong>
      </div>
      <div class="thermal-meta-row">
        <span>TRAINING DAY / اليوم:</span>
        <strong>Day ${order.trainingDay || 1} of ${order.totalDays || 3}</strong>
      </div>
      <div class="thermal-meta-row">
        <span>DATE / التاريخ:</span>
        <span>${escapeHtml(order.formattedDate)}</span>
      </div>
      <div class="thermal-meta-row">
        <span>RESTAURANT / المطعم:</span>
        <strong>${escapeHtml(order.restaurantNameAr)}</strong>
      </div>
      <div class="thermal-meta-row">
        <span>COURSE / الدورة:</span>
        <span>${escapeHtml(order.courseName)}</span>
      </div>
      <div class="thermal-meta-row">
        <span>LAB & BATCH / القاعة:</span>
        <span>${escapeHtml(order.room)} (${escapeHtml(order.batch)})</span>
      </div>
      <div class="thermal-meta-row">
        <span>INSTRUCTOR / المحاضر:</span>
        <span>${escapeHtml(order.instructorName)}</span>
      </div>
    </div>

    <div class="thermal-section-title">
      --- ITEM CHECKLIST / قائمة الوجبات ---
    </div>

    <div class="thermal-items-list">
      ${itemsHtml}
    </div>

    <div class="thermal-total-box">
      <span>TOTAL MEALS / الوجبات:</span>
      <span>${total} PCS</span>
    </div>

    <div class="thermal-total-box" style="border-top: none; margin-top: -6px; color: #000000;">
      <span>TOTAL COST / التكلفة:</span>
      <span>${totalCost.toLocaleString()} EGP</span>
    </div>

    ${order.deliveryNotes ? `
      <div class="thermal-notes-box">
        <strong>DELIVERY / توصيل:</strong><br/>
        ${escapeHtml(order.deliveryNotes)}
      </div>
    ` : ''}

    <div class="thermal-footer-check">
      <div>Checked By: [____________________]</div>
      <div style="margin-top: 4px;">Delivered By: [__________________]</div>
      <div style="margin-top: 4px;">Received At: [___________________]</div>
    </div>

    <div class="thermal-thankyou">
      ================================<br/>
      iTQAN HUB OPERATIONS<br/>
      Thank You & Bon Appetit!
    </div>
  `;
}

/**
 * Print 80mm Thermal Receipt
 */
function printThermalReceipt(orderData) {
  prepareThermalReceiptLayout(orderData);
  document.body.classList.add('print-thermal-mode');
  window.print();
  setTimeout(() => {
    document.body.classList.remove('print-thermal-mode');
  }, 1000);
}

/**
 * Update Training Session Bar & Badges Display
 */
function updateSessionDisplay() {
  const isAr = state.currentLang === 'ar';
  if (elements.dispCourseName) elements.dispCourseName.textContent = state.session.courseName;
  if (elements.dispInstructorName) elements.dispInstructorName.textContent = state.session.instructorName;
  if (elements.dispRoomName) elements.dispRoomName.textContent = `${state.session.room} (${state.session.batch})`;
  if (elements.chipTrainingDay) {
    elements.chipTrainingDay.textContent = isAr 
      ? `اليوم ${state.session.trainingDay || 1} من ${state.session.totalDays || 3}` 
      : `Day ${state.session.trainingDay || 1} of ${state.session.totalDays || 3}`;
  }
}

/**
 * Setup All Event Listeners
 */
function setupEventListeners() {
  elements.btnBrandHome.addEventListener('click', returnToHomeView);
  elements.btnChangeRestaurant.addEventListener('click', returnToHomeView);

  // QR Modal Triggers
  elements.btnOpenQrModal.addEventListener('click', showProjectorQrModal);
  elements.btnSessionShowQr.addEventListener('click', showProjectorQrModal);
  elements.btnHeroLaunchQr.addEventListener('click', showProjectorQrModal);
  elements.btnMealsOpenQr.addEventListener('click', showProjectorQrModal);

  elements.btnCloseQrModal.addEventListener('click', () => {
    elements.modalQrProjector.classList.remove('active');
  });

  elements.btnCopyQrLink.addEventListener('click', () => {
    navigator.clipboard.writeText(elements.qrShareableUrl.value).then(() => {
      showToast(I18N[state.currentLang].linkCopiedMsg, "success");
    });
  });

  elements.btnOpenAttendeeTab.addEventListener('click', () => {
    window.open(elements.qrShareableUrl.value, '_blank');
  });

  // Attendee Order Submission Trigger
  elements.btnSubmitAttendeeOrder.addEventListener('click', submitAttendeeOrder);

  // Clear live attendees list
  elements.btnClearAttendeesList.addEventListener('click', () => {
    loadLiveAttendeeOrders();
    showToast(state.currentLang === 'ar' ? "تم تحديث قائمة المتدربين" : "Attendee list refreshed", "info");
  });

  // Admin Portal Triggers
  elements.btnOpenAdmin.addEventListener('click', handleAdminTrigger);
  document.getElementById('form-admin-login').addEventListener('submit', processAdminLogin);
  elements.btnCloseAdminLogin.addEventListener('click', () => {
    elements.modalAdminLogin.classList.remove('active');
  });

  elements.btnAdminExit.addEventListener('click', returnToHomeView);
  elements.btnAdminClearAll.addEventListener('click', clearAllOrders);

  elements.btnAdminExportAllExcel.addEventListener('click', () => {
    const orders = getSavedOrders();
    exportOrdersToExcel(orders, `ITQAN_HUB_All_Orders_${new Date().toISOString().slice(0, 10)}.xlsx`);
  });

  // Admin Sub-Navigation Tabs Switcher
  if (elements.tabBtnOrders && elements.tabBtnMenus) {
    elements.tabBtnOrders.addEventListener('click', () => {
      elements.tabBtnOrders.classList.add('active');
      elements.tabBtnMenus.classList.remove('active');
      if (elements.adminTabOrdersContent) elements.adminTabOrdersContent.style.display = 'block';
      if (elements.adminTabMenusContent) elements.adminTabMenusContent.style.display = 'none';
      renderAdminDashboard();
    });

    elements.tabBtnMenus.addEventListener('click', () => {
      elements.tabBtnMenus.classList.add('active');
      elements.tabBtnOrders.classList.remove('active');
      if (elements.adminTabMenusContent) elements.adminTabMenusContent.style.display = 'block';
      if (elements.adminTabOrdersContent) elements.adminTabOrdersContent.style.display = 'none';
      renderAdminMenuManager();
    });
  }

  // Multi-Day Batch Report Triggers
  if (elements.selectMultidayBatch) {
    elements.selectMultidayBatch.addEventListener('change', (e) => {
      state.selectedBatchFilter = e.target.value;
      renderAdminMultiDaySummary();
    });
  }
  if (elements.btnExportBatchExcel) {
    elements.btnExportBatchExcel.addEventListener('click', exportBatchMultiDayExcel);
  }
  if (elements.btnPrintBatchInvoice) {
    elements.btnPrintBatchInvoice.addEventListener('click', printBatchMultiDayInvoice);
  }

  // Admin Menu Manager & Dynamic Builder Triggers
  if (elements.btnAdminAddRestaurant) {
    elements.btnAdminAddRestaurant.addEventListener('click', () => {
      openAddMenuModal();
    });
  }
  if (elements.btnBuilderAddMeal) {
    elements.btnBuilderAddMeal.addEventListener('click', () => {
      addMealRowToBuilder();
    });
  }
  if (elements.btnSaveManageMenu) {
    elements.btnSaveManageMenu.addEventListener('click', (e) => {
      e.preventDefault();
      saveRestaurantFromBuilder();
    });
  }
  if (elements.btnCancelManageMenu) {
    elements.btnCancelManageMenu.addEventListener('click', () => {
      if (elements.modalManageMenu) elements.modalManageMenu.classList.remove('active');
    });
  }
  if (elements.btnCloseManageMenuModal) {
    elements.btnCloseManageMenuModal.addEventListener('click', () => {
      if (elements.modalManageMenu) elements.modalManageMenu.classList.remove('active');
    });
  }

  // Admin Live Session Action Triggers
  if (elements.btnAdminLiveExcel) {
    elements.btnAdminLiveExcel.addEventListener('click', exportLiveAttendeesToExcel);
  }
  if (elements.btnAdminLivePdf) {
    elements.btnAdminLivePdf.addEventListener('click', generateLiveOrdersPdf);
  }
  if (elements.btnAdminLiveFinalize) {
    elements.btnAdminLiveFinalize.addEventListener('click', finalizeLiveSessionOrder);
  }

  elements.adminSearchInput.addEventListener('input', (e) => {
    state.adminFilters.search = e.target.value.trim();
    renderAdminDashboard();
  });

  elements.adminFilterRestaurant.addEventListener('change', (e) => {
    state.adminFilters.restaurant = e.target.value;
    renderAdminDashboard();
  });

  elements.adminFilterStatus.addEventListener('change', (e) => {
    state.adminFilters.status = e.target.value;
    renderAdminDashboard();
  });

  elements.btnCloseAdminDetail.addEventListener('click', () => {
    elements.modalAdminOrderDetails.classList.remove('active');
  });
  elements.btnCloseAdminDetailFooter.addEventListener('click', () => {
    elements.modalAdminOrderDetails.classList.remove('active');
  });

  elements.btnDetailExportExcel.addEventListener('click', () => {
    if (state.currentViewingOrder) {
      exportOrdersToExcel([state.currentViewingOrder], `ITQAN_Order_${state.currentViewingOrder.id}.xlsx`);
    }
  });

  elements.btnDetailDownloadPdf.addEventListener('click', () => {
    if (state.currentViewingOrder) {
      const allRests = getAllRestaurants();
      state.selectedRestaurant = allRests.find(r => r.id === state.currentViewingOrder.restaurantId) || allRests[0];
      state.cart = {};
      state.notes = {};
      state.currentViewingOrder.meals.forEach(m => {
        state.cart[m.id] = m.quantity;
        state.notes[m.id] = m.note;
      });
      preparePdfLayout();
      downloadPdfReport();
    }
  });

  // Toggle Language
  elements.btnToggleLang.addEventListener('click', () => {
    const nextLang = state.currentLang === 'ar' ? 'en' : 'ar';
    applyLanguage(nextLang);
    updateSessionDisplay();
  });

  // Toggle Projector / Dark Mode
  elements.btnToggleProjector.addEventListener('click', () => {
    state.isProjectorMode = !state.isProjectorMode;
    document.body.classList.toggle('projector-mode', state.isProjectorMode);
  });

  // Session Edit Modal
  const openSessionModal = () => {
    elements.inputCourseName.value = state.session.courseName;
    elements.inputInstructorName.value = state.session.instructorName;
    elements.inputRoomName.value = state.session.room;
    elements.inputBatchCode.value = state.session.batch;
    if (elements.inputTotalDays) elements.inputTotalDays.value = state.session.totalDays || 3;
    if (elements.inputTrainingDay) elements.inputTrainingDay.value = state.session.trainingDay || 1;
    elements.inputSessionNotes.value = state.session.deliveryNotes;
    elements.modalSessionEdit.classList.add('active');
  };

  elements.btnOpenSessionModal.addEventListener('click', openSessionModal);
  elements.btnQuickEditSession.addEventListener('click', openSessionModal);

  elements.btnCloseSessionModal.addEventListener('click', () => {
    elements.modalSessionEdit.classList.remove('active');
  });

  elements.btnCancelSession.addEventListener('click', () => {
    elements.modalSessionEdit.classList.remove('active');
  });

  elements.btnSaveSession.addEventListener('click', (e) => {
    e.preventDefault();
    state.session.courseName = elements.inputCourseName.value.trim() || "ITQAN Professional Training";
    state.session.instructorName = elements.inputInstructorName.value.trim() || "Instructor";
    state.session.room = elements.inputRoomName.value.trim() || "Lab";
    state.session.batch = elements.inputBatchCode.value.trim() || "Batch";
    state.session.totalDays = parseInt(elements.inputTotalDays ? elements.inputTotalDays.value : 3) || 3;
    state.session.trainingDay = parseInt(elements.inputTrainingDay ? elements.inputTrainingDay.value : 1) || 1;
    state.session.deliveryNotes = elements.inputSessionNotes.value.trim();

    updateSessionDisplay();

    elements.modalSessionEdit.classList.remove('active');
    showToast(state.currentLang === 'ar' ? "تم حفظ بيانات التدريب واليوم التدريبي بنجاح" : "Training details updated", "success");
  });

  elements.btnClearCurrentOrder.addEventListener('click', () => {
    if (confirm(state.currentLang === 'ar' ? "هل أنت متأكد من رغبتك في تصفير جميع الوجبات المحددة؟" : "Are you sure you want to reset all meal counts?")) {
      state.cart = {};
      state.notes = {};
      state.attendeesList = [];
      saveLiveAttendeeOrders();
      if (syncChannel) {
        syncChannel.postMessage({ type: "CLEAR_ATTENDEE_ORDERS" });
      }
      if (state.selectedRestaurant) {
        renderMealsView(state.selectedRestaurant);
      }
      updateFloatingBar();
      showToast(I18N[state.currentLang].orderClearedMsg, 'info');
    }
  });

  elements.btnOpenReviewModal.addEventListener('click', openOrderReviewModal);
  elements.btnCloseReviewModal.addEventListener('click', () => {
    elements.modalOrderReview.classList.remove('active');
  });
  elements.btnBackToEdit.addEventListener('click', () => {
    elements.modalOrderReview.classList.remove('active');
  });

  // Export Actions
  elements.btnCopyWhatsapp.addEventListener('click', copyWhatsAppOrder);
  elements.btnPrintOrder.addEventListener('click', () => {
    preparePdfLayout();
    window.print();
  });
  if (elements.btnPrintThermal) {
    elements.btnPrintThermal.addEventListener('click', () => {
      printThermalReceipt();
    });
  }
  if (elements.btnDetailPrintThermal) {
    elements.btnDetailPrintThermal.addEventListener('click', () => {
      if (state.currentViewingOrder) {
        printThermalReceipt(state.currentViewingOrder);
      }
    });
  }
  elements.btnExportSingleExcel.addEventListener('click', exportCurrentOrderToExcel);
  elements.btnDownloadPdf.addEventListener('click', downloadPdfReport);

  window.addEventListener('click', (e) => {
    if (e.target === elements.modalOrderReview) elements.modalOrderReview.classList.remove('active');
    if (e.target === elements.modalSessionEdit) elements.modalSessionEdit.classList.remove('active');
    if (e.target === elements.modalAdminLogin) elements.modalAdminLogin.classList.remove('active');
    if (e.target === elements.modalAdminOrderDetails) elements.modalAdminOrderDetails.classList.remove('active');
    if (e.target === elements.modalQrProjector) elements.modalQrProjector.classList.remove('active');
    if (e.target === elements.modalManageMenu) elements.modalManageMenu.classList.remove('active');
  });
}

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);
