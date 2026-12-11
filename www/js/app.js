/**
 * app.js
 * Main controller connecting UI navigation, live clock, language & theme toggles,
 * calendar rendering, 13-month overview, countdown, date conversion, holidays,
 * JSON backup/restore, LocalStorage events, and PWA Service Worker registration.
 */

import {
  ETHIOPIAN_MONTHS,
  ethiopianToGregorian,
  ethiopianToJDN,
  formatEthKey,
  formatEthiopianDate,
  formatGregorianDate,
  getEthiopianMonthDays,
  gregorianToEthiopian,
  gregorianToJDN,
  isValidEthiopianDate,
  parseEthKey,
  toGregorianInputValue
} from "./converter.js";
import { renderCalendarGrid, renderMonthHeader, renderWeekdays } from "./calendar.js";
import { getHolidaysForEthiopianYear, getHolidaysOnDate, getUpcomingHolidays } from "./holidays.js";
import {
  loadEvents,
  loadLanguage,
  loadTheme,
  saveEvents,
  saveLanguage,
  saveTheme
} from "./storage.js";

const EVENT_CATEGORIES = [
  { id: "study", en: "Study / School", am: "ጥናት / ትምህርት", badgeClass: "cat-study" },
  { id: "meeting", en: "Meeting", am: "ስብሰባ", badgeClass: "cat-meeting" },
  { id: "personal", en: "Personal", am: "የግል", badgeClass: "cat-personal" },
  { id: "holiday", en: "Holiday", am: "በዓል", badgeClass: "cat-holiday" }
];

const I18N = {
  en: {
    appName: "Ethiopian Calendar",
    appSubtitle: "13 Months • Ge'ez & Gregorian",
    navCalendar: "Calendar",
    navConverter: "Date Converter",
    navHolidays: "Holidays",
    navEvents: "My Events",
    todayEthLabel: "Today (Ethiopian)",
    nextCountdownLabel: "Next Countdown",
    printBtn: "🖨️ Print",
    todayBtn: "Today",
    prevMonth: "← Prev Month",
    nextMonth: "Next Month →",
    yearOverviewBtn: "🗓️ 13-Month Overview",
    closeOverviewBtn: "✕ Back to Month",
    selectMonth: "Month",
    selectYear: "Ethiopian Year",
    goBtn: "Go",
    searchDateLabel: "Search Ethiopian Date",
    searchDatePlaceholder: "YYYY-MM-DD (e.g. 2019-01-01)",
    searchBtn: "Search",
    legendToday: "Today",
    legendHoliday: "Holiday",
    legendEvent: "Event",
    selectedDateDetails: "Selected Date",
    addEventHeading: "Add Personal Event",
    eventTitleLabel: "Event Title",
    eventTitlePlaceholder: "e.g. Study group / Meeting",
    categoryLabel: "Category",
    eventNoteLabel: "Notes (Optional)",
    eventNotePlaceholder: "Details, location, or reminder...",
    saveEventBtn: "Save Event",
    dayEventsHeading: "Events on This Day",
    upcomingHolidaysHeading: "Upcoming Holidays",
    converterTitle: "Ethiopian & Gregorian Date Converter",
    converterDesc: "Accurate bidirectional conversion including leap years and Pagume (5 or 6 days).",
    ethToGregTitle: "Ethiopian → Gregorian",
    gregToEthTitle: "Gregorian → Ethiopian",
    yearLabel: "Year (E.C.)",
    monthLabel: "Month (1–13)",
    dayLabel: "Day",
    convertBtn: "Convert Date",
    convertedResultPlaceholder: "Converted date will appear here.",
    gregDateLabel: "Gregorian Date",
    holidaysTitle: "Ethiopian Holidays",
    holidaysDesc: "Fixed-date celebrations and movable religious holidays.",
    fixedHolidaysTitle: "Fixed-Date Holidays",
    movableHolidaysTitle: "Movable Religious Holidays",
    eventsTitle: "My Events",
    eventsDesc: "Create, edit, and manage personal events stored locally in your browser.",
    createEditEventTitle: "Create / Edit Event",
    ethDateInputLabel: "Ethiopian Date (YYYY-MM-DD)",
    ethDateInputPlaceholder: "e.g. 2019-04-04",
    cancelBtn: "Cancel",
    savedEventsHeading: "Saved Events",
    filterCategoryLabel: "Filter by Category",
    filterSearchLabel: "Search Events",
    filterSearchPlaceholder: "Filter events...",
    allCategoriesOption: "All Categories",
    backupHeading: "Backup & Restore (JSON)",
    exportJsonBtn: "⬇ Export JSON",
    importJsonBtn: "⬆ Import JSON"
  },
  am: {
    appName: "የኢትዮጵያ የቀን መቁጠሪያ",
    appSubtitle: "13 ወራት • የኢትዮጵያ እና የጎርጎርዮስ",
    navCalendar: "የቀን መቁጠሪያ",
    navConverter: "ቀን መቀየሪያ",
    navHolidays: "በዓላት",
    navEvents: "የእኔ ክስተቶች",
    todayEthLabel: "ዛሬ (የኢትዮጵያ)",
    nextCountdownLabel: "ቀጣይ የቀን ቆጣሪ",
    printBtn: "🖨️ አትም",
    todayBtn: "ዛሬ",
    prevMonth: "← የቀደመ ወር",
    nextMonth: "ቀጣይ ወር →",
    yearOverviewBtn: "🗓️ 13-ወር ዕይታ",
    closeOverviewBtn: "✕ ወደ ወሩ ተመለስ",
    selectMonth: "ወር",
    selectYear: "ዓመተ ምሕረት",
    goBtn: "ሂድ",
    searchDateLabel: "የኢትዮጵያ ቀን ፈልግ",
    searchDatePlaceholder: "ዓዓዓዓ-ወወ-ቀቀ (ለምሳሌ 2019-01-01)",
    searchBtn: "ፈልግ",
    legendToday: "ዛሬ",
    legendHoliday: "በዓል",
    legendEvent: "ክስተት",
    selectedDateDetails: "የተመረጠው ቀን",
    addEventHeading: "የግል ክስተት ጨምር",
    eventTitleLabel: "የክስተቱ ርዕስ",
    eventTitlePlaceholder: "ለምሳሌ ስብሰባ / ጥናት",
    categoryLabel: "ምድብ",
    eventNoteLabel: "ማስታወሻ (አማራጭ)",
    eventNotePlaceholder: "ዝርዝር መረጃ ወይም ማሳሰቢያ...",
    saveEventBtn: "ክስተት አስቀምጥ",
    dayEventsHeading: "በዚህ ቀን ያሉ ክስተቶች",
    upcomingHolidaysHeading: "መጪ በዓላት",
    converterTitle: "የኢትዮጵያ እና የጎርጎርዮስ ቀን መቀየሪያ",
    converterDesc: "ሰግደት ዓመትን እና የጳጉሜን ቀናት (5 ወይም 6) ጨምሮ ትክክለኛ የቀን ልወጣ።",
    ethToGregTitle: "ከኢትዮጵያ → ወደ ጎርጎርዮስ",
    gregToEthTitle: "ከጎርጎርዮስ → ወደ ኢትዮጵያ",
    yearLabel: "ዓመት (ዓ.ም.)",
    monthLabel: "ወር (1–13)",
    dayLabel: "ቀን",
    convertBtn: "ቀን ቀይር",
    convertedResultPlaceholder: "የተቀየረው ቀን እዚህ ይታያል።",
    gregDateLabel: "የጎርጎርዮስ ቀን",
    holidaysTitle: "የኢትዮጵያ በዓላት",
    holidaysDesc: "ቋሚ በዓላት እና ተንቀሳቃሽ ሃይማኖታዊ በዓላት።",
    fixedHolidaysTitle: "ቋሚ በዓላት",
    movableHolidaysTitle: "ተንቀሳቃሽ ሃይማኖታዊ በዓላት",
    eventsTitle: "የእኔ ክስተቶች",
    eventsDesc: "የግል ክስተቶችዎን በአሳሽዎ ውስጥ ያስቀምጡ፣ ያርሙ እና ይሰርዙ።",
    createEditEventTitle: "ክስተት ፍጠር / አርም",
    ethDateInputLabel: "የኢትዮጵያ ቀን (ዓዓዓዓ-ወወ-ቀቀ)",
    ethDateInputPlaceholder: "ለምሳሌ 2019-04-04",
    cancelBtn: "ሰርዝ",
    savedEventsHeading: "የተቀመጡ ክስተቶች",
    filterCategoryLabel: "በምድብ አጣራ",
    filterSearchLabel: "ክስተቶችን ፈልግ",
    filterSearchPlaceholder: "ክስተት ፈልግ...",
    allCategoriesOption: "ሁሉም ምድቦች",
    backupHeading: "መጠባበቂያ እና መመለሻ (JSON)",
    exportJsonBtn: "⬇ JSON አውርድ",
    importJsonBtn: "⬆ JSON አስገባ"
  }
};

function getSystemTodayGregorian() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  };
}

const todayGreg = getSystemTodayGregorian();
const todayEth = gregorianToEthiopian(todayGreg.year, todayGreg.month, todayGreg.day);
const todayJDN = gregorianToJDN(todayGreg.year, todayGreg.month, todayGreg.day);

const state = {
  lang: loadLanguage(),
  theme: loadTheme(),
  activeView: "calendar",
  yearOverviewOpen: false,
  viewYear: todayEth.year,
  viewMonth: todayEth.month,
  selectedEth: { ...todayEth },
  events: loadEvents().map((ev) => ({
    ...ev,
    category: ev.category || "personal"
  })),
  filterCategory: "all",
  filterQuery: ""
};

// Cached DOM references
const dom = {
  sidebar: document.getElementById("sidebar"),
  sidebarBackdrop: document.getElementById("sidebar-backdrop"),
  openSidebarBtn: document.getElementById("open-sidebar-btn"),
  closeSidebarBtn: document.getElementById("close-sidebar-btn"),
  navItems: Array.from(document.querySelectorAll(".nav-item")),
  viewSections: Array.from(document.querySelectorAll(".view-section")),
  pageTitle: document.getElementById("page-title"),
  headerEthDate: document.getElementById("header-eth-date"),
  headerGregDate: document.getElementById("header-greg-date"),
  sidebarEthToday: document.getElementById("sidebar-eth-today"),
  sidebarGregToday: document.getElementById("sidebar-greg-today"),
  countdownDaysValue: document.getElementById("countdown-days-value"),
  countdownTargetTitle: document.getElementById("countdown-target-title"),
  countdownTargetDate: document.getElementById("countdown-target-date"),
  digitalClock: document.getElementById("digital-clock"),
  ethiopianClock: document.getElementById("ethiopian-clock"),
  langToggleBtn: document.getElementById("lang-toggle-btn"),
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  printBtn: document.getElementById("print-btn"),

  // Calendar controls & year overview
  todayBtn: document.getElementById("today-btn"),
  prevMonthBtn: document.getElementById("prev-month-btn"),
  nextMonthBtn: document.getElementById("next-month-btn"),
  yearOverviewToggleBtn: document.getElementById("year-overview-toggle-btn"),
  closeYearOverviewBtn: document.getElementById("close-year-overview-btn"),
  yearOverviewPanel: document.getElementById("year-overview-panel"),
  yearOverviewHeading: document.getElementById("year-overview-heading"),
  yearOverviewSubtitle: document.getElementById("year-overview-subtitle"),
  yearMonthsGrid: document.getElementById("year-months-grid"),
  singleMonthLayout: document.getElementById("single-month-layout"),
  monthSelect: document.getElementById("month-select"),
  yearInput: document.getElementById("year-input"),
  goYearBtn: document.getElementById("go-year-btn"),
  dateSearchForm: document.getElementById("date-search-form"),
  searchEthDate: document.getElementById("search-eth-date"),
  calendarFeedback: document.getElementById("calendar-feedback"),
  calendarMonthHeading: document.getElementById("calendar-month-heading"),
  calendarMonthMeta: document.getElementById("calendar-month-meta"),
  weekdaysGrid: document.getElementById("weekdays-grid"),
  daysGrid: document.getElementById("days-grid"),

  // Selected day & quick event
  selectedDateTitle: document.getElementById("selected-date-title"),
  selectedDateGregorian: document.getElementById("selected-date-gregorian"),
  selectedDateHolidays: document.getElementById("selected-date-holidays"),
  quickEventForm: document.getElementById("quick-event-form"),
  quickEventEthDate: document.getElementById("quick-event-eth-date"),
  quickEventTitle: document.getElementById("quick-event-title"),
  quickEventCategory: document.getElementById("quick-event-category"),
  quickEventNote: document.getElementById("quick-event-note"),
  selectedDayEvents: document.getElementById("selected-day-events"),
  upcomingHolidaysList: document.getElementById("upcoming-holidays-list"),

  // Converter
  ethToGregForm: document.getElementById("eth-to-greg-form"),
  ethYearInput: document.getElementById("eth-year-input"),
  ethMonthInput: document.getElementById("eth-month-input"),
  ethDayInput: document.getElementById("eth-day-input"),
  ethToGregError: document.getElementById("eth-to-greg-error"),
  ethToGregResult: document.getElementById("eth-to-greg-result"),

  gregToEthForm: document.getElementById("greg-to-eth-form"),
  gregDateInput: document.getElementById("greg-date-input"),
  gregToEthError: document.getElementById("greg-to-eth-error"),
  gregToEthResult: document.getElementById("greg-to-eth-result"),

  // Holidays
  holidaysYearSubtitle: document.getElementById("holidays-year-subtitle"),
  fixedHolidaysList: document.getElementById("fixed-holidays-list"),
  movableHolidaysList: document.getElementById("movable-holidays-list"),

  // Event Manager & Backup
  eventManagerForm: document.getElementById("event-manager-form"),
  eventFormHeading: document.getElementById("event-form-heading"),
  eventEditId: document.getElementById("event-edit-id"),
  eventEthDateInput: document.getElementById("event-eth-date-input"),
  eventTitleInput: document.getElementById("event-title-input"),
  eventCategoryInput: document.getElementById("event-category-input"),
  eventNoteInput: document.getElementById("event-note-input"),
  eventSubmitBtn: document.getElementById("event-submit-btn"),
  eventCancelEditBtn: document.getElementById("event-cancel-edit-btn"),
  eventFormError: document.getElementById("event-form-error"),
  exportJsonBtn: document.getElementById("export-json-btn"),
  importJsonInput: document.getElementById("import-json-input"),
  backupFeedback: document.getElementById("backup-feedback"),
  eventFilterCategory: document.getElementById("event-filter-category"),
  eventFilterSearch: document.getElementById("event-filter-search"),
  allEventsList: document.getElementById("all-events-list")
};

function t(key) {
  return I18N[state.lang][key] || I18N.en[key] || key;
}

function getCategoryMeta(catId) {
  return EVENT_CATEGORIES.find((c) => c.id === catId) || EVENT_CATEGORIES[2];
}

function populateCategorySelects() {
  const prevQuick = dom.quickEventCategory.value || "personal";
  const prevForm = dom.eventCategoryInput.value || "personal";
  const prevFilter = state.filterCategory || "all";

  dom.quickEventCategory.innerHTML = "";
  dom.eventCategoryInput.innerHTML = "";
  dom.eventFilterCategory.innerHTML = "";

  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = t("allCategoriesOption");
  dom.eventFilterCategory.appendChild(allOpt);

  for (const cat of EVENT_CATEGORIES) {
    const label = state.lang === "am" ? cat.am : cat.en;

    const optQuick = document.createElement("option");
    optQuick.value = cat.id;
    optQuick.textContent = label;
    dom.quickEventCategory.appendChild(optQuick);

    const optForm = document.createElement("option");
    optForm.value = cat.id;
    optForm.textContent = label;
    dom.eventCategoryInput.appendChild(optForm);

    const optFilter = document.createElement("option");
    optFilter.value = cat.id;
    optFilter.textContent = label;
    dom.eventFilterCategory.appendChild(optFilter);
  }

  dom.quickEventCategory.value = prevQuick;
  dom.eventCategoryInput.value = prevForm;
  dom.eventFilterCategory.value = prevFilter;
}

function applyTranslations() {
  document.documentElement.lang = state.lang === "am" ? "am" : "en";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.placeholder = t(key);
  });

  populateMonthSelects();
  populateCategorySelects();
  updateTodayDisplays();
  renderCountdownWidget();
  updatePageTitle();
}

function populateMonthSelects() {
  const prevCalendarMonth = state.viewMonth;
  const prevConverterMonth = Number(dom.ethMonthInput.value) || 1;

  dom.monthSelect.innerHTML = "";
  dom.ethMonthInput.innerHTML = "";

  for (const m of ETHIOPIAN_MONTHS) {
    const label = state.lang === "am" ? `${m.num}. ${m.am}` : `${m.num}. ${m.en}`;

    const opt1 = document.createElement("option");
    opt1.value = String(m.num);
    opt1.textContent = label;
    dom.monthSelect.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = String(m.num);
    opt2.textContent = label;
    dom.ethMonthInput.appendChild(opt2);
  }

  dom.monthSelect.value = String(prevCalendarMonth);
  dom.ethMonthInput.value = String(prevConverterMonth);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  dom.themeToggleBtn.textContent =
    state.theme === "dark"
      ? state.lang === "am"
        ? "☀️ ብርሃን"
        : "☀️ Light"
      : state.lang === "am"
      ? "🌙 ጨለማ"
      : "🌙 Dark";
  saveTheme(state.theme);
}

function updatePageTitle() {
  const viewTitleMap = {
    calendar: "navCalendar",
    converter: "navConverter",
    holidays: "navHolidays",
    events: "navEvents"
  };
  dom.pageTitle.textContent = t(viewTitleMap[state.activeView]);
}

function switchView(viewName) {
  state.activeView = viewName;

  dom.navItems.forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
  });

  dom.viewSections.forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  updatePageTitle();
  closeMobileSidebar();

  if (viewName === "holidays") {
    renderHolidaysView();
  } else if (viewName === "events") {
    renderAllEvents();
  }
}

function openMobileSidebar() {
  dom.sidebar.classList.add("open");
  dom.sidebarBackdrop.classList.add("open");
}

function closeMobileSidebar() {
  dom.sidebar.classList.remove("open");
  dom.sidebarBackdrop.classList.remove("open");
}

function updateTodayDisplays() {
  const ethStr = formatEthiopianDate(todayEth, state.lang);
  const gregStr = formatGregorianDate(todayGreg, state.lang);

  dom.headerEthDate.textContent = ethStr;
  dom.headerGregDate.textContent = gregStr;
  dom.sidebarEthToday.textContent = ethStr;
  dom.sidebarGregToday.textContent = gregStr;
}

function renderCountdownWidget() {
  const candidates = [];

  const upcomingHolidays = getUpcomingHolidays(todayGreg, 3);
  for (const h of upcomingHolidays) {
    candidates.push({
      title: state.lang === "am" ? h.am : h.en,
      dateLabel: formatEthiopianDate({ year: h.year, month: h.month, day: h.day }, state.lang),
      daysAway: h.daysAway
    });
  }

  for (const ev of state.events) {
    const parsed = parseEthKey(ev.ethDate);
    if (!parsed) continue;
    const evJDN = ethiopianToJDN(parsed.year, parsed.month, parsed.day);
    const diff = evJDN - todayJDN;
    if (diff >= 0) {
      candidates.push({
        title: ev.title,
        dateLabel: formatEthiopianDate(parsed, state.lang),
        daysAway: diff
      });
    }
  }

  candidates.sort((a, b) => a.daysAway - b.daysAway);
  const next = candidates[0];

  if (!next) {
    dom.countdownDaysValue.textContent = "--";
    dom.countdownTargetTitle.textContent = state.lang === "am" ? "ምንም መጪ ክስተት የለም" : "No upcoming item";
    dom.countdownTargetDate.textContent = "";
    return;
  }

  if (next.daysAway === 0) {
    dom.countdownDaysValue.textContent = state.lang === "am" ? "ዛሬ!" : "TODAY!";
  } else {
    dom.countdownDaysValue.textContent =
      state.lang === "am" ? `${next.daysAway} ቀናት ቀሩ` : `${next.daysAway}d left`;
  }
  dom.countdownTargetTitle.textContent = next.title;
  dom.countdownTargetDate.textContent = next.dateLabel;
}

function formatEthiopianTime(dateObj, lang = "en") {
  const h24 = dateObj.getHours();
  const mins = String(dateObj.getMinutes()).padStart(2, "0");
  const ethHour12 = ((h24 + 6) % 12) || 12;

  let period;
  if (h24 >= 6 && h24 < 12) {
    period = lang === "am" ? "ጠዋት" : "Morning";
  } else if (h24 >= 12 && h24 < 18) {
    period = lang === "am" ? "ቀን" : "Daytime";
  } else if (h24 >= 18 && h24 < 24) {
    period = lang === "am" ? "ምሽት" : "Evening";
  } else {
    period = lang === "am" ? "ሌሊት" : "Night";
  }

  return lang === "am"
    ? `የኢትዮጵያ ሰዓት፡ ${ethHour12}:${mins} ${period}`
    : `Eth. Time: ${ethHour12}:${mins} ${period}`;
}

function startDigitalClock() {
  const tick = () => {
    const now = new Date();
    dom.digitalClock.textContent = now.toLocaleTimeString(
      state.lang === "am" ? "am-ET" : "en-US",
      { hour12: false }
    );
    if (dom.ethiopianClock) {
      dom.ethiopianClock.textContent = formatEthiopianTime(now, state.lang);
    }
  };
  tick();
  setInterval(tick, 1000);
}

function setYearOverviewVisibility(open) {
  state.yearOverviewOpen = open;
  dom.yearOverviewPanel.hidden = !open;
  dom.singleMonthLayout.hidden = open;
  if (open) {
    renderYearOverview();
  }
}

function renderYearOverview() {
  const yr = state.viewYear;
  const yearHolidays = getHolidaysForEthiopianYear(yr);

  dom.yearOverviewHeading.textContent =
    state.lang === "am" ? `${yr} ዓ.ም. — የ13 ወራት ሙሉ ዕይታ` : `${yr} E.C. — 13-Month Year Overview`;
  dom.yearOverviewSubtitle.textContent =
    state.lang === "am"
      ? "ማንኛውንም ወር ተጭነው ወደ ዝርዝር የወር ቀን መቁጠሪያ ይግቡ።"
      : "Click any month card to open its full day-by-day calendar.";

  dom.yearMonthsGrid.innerHTML = "";

  for (const m of ETHIOPIAN_MONTHS) {
    const daysCount = getEthiopianMonthDays(yr, m.num);
    const startGreg = ethiopianToGregorian(yr, m.num, 1);
    const endGreg = ethiopianToGregorian(yr, m.num, daysCount);

    const monthHolidayCount = yearHolidays.filter((h) => h.month === m.num).length;
    const monthPrefix = `${yr}-${String(m.num).padStart(2, "0")}-`;
    const monthEventCount = state.events.filter((ev) => ev.ethDate.startsWith(monthPrefix)).length;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "mini-month-card";
    if (yr === todayEth.year && m.num === todayEth.month) {
      card.classList.add("is-current-month");
    }

    const title = document.createElement("div");
    title.className = "mini-month-title";
    title.textContent = state.lang === "am" ? `${m.num}. ${m.am}` : `${m.num}. ${m.en}`;

    const daysInfo = document.createElement("div");
    daysInfo.className = "mini-month-days";
    daysInfo.textContent =
      state.lang === "am" ? `${daysCount} ቀናት` : `${daysCount} days`;

    const gregRange = document.createElement("div");
    gregRange.className = "mini-month-greg";
    gregRange.textContent = `${startGreg.month}/${startGreg.day}/${startGreg.year} – ${endGreg.month}/${endGreg.day}/${endGreg.year}`;

    const badges = document.createElement("div");
    badges.className = "mini-month-badges";

    if (monthHolidayCount > 0) {
      const hBadge = document.createElement("span");
      hBadge.className = "badge cat-holiday";
      hBadge.textContent =
        state.lang === "am" ? `${monthHolidayCount} በዓል` : `${monthHolidayCount} Holiday`;
      badges.appendChild(hBadge);
    }

    if (monthEventCount > 0) {
      const eBadge = document.createElement("span");
      eBadge.className = "badge cat-meeting";
      eBadge.textContent =
        state.lang === "am" ? `${monthEventCount} ክስተት` : `${monthEventCount} Event`;
      badges.appendChild(eBadge);
    }

    card.appendChild(title);
    card.appendChild(daysInfo);
    card.appendChild(gregRange);
    card.appendChild(badges);

    card.addEventListener("click", () => {
      state.viewMonth = m.num;
      setYearOverviewVisibility(false);
      renderCalendarAll();
    });

    dom.yearMonthsGrid.appendChild(card);
  }
}

function renderCalendarAll() {
  dom.monthSelect.value = String(state.viewMonth);
  dom.yearInput.value = String(state.viewYear);

  renderWeekdays(dom.weekdaysGrid, state.lang);
  renderMonthHeader(
    dom.calendarMonthHeading,
    dom.calendarMonthMeta,
    state.viewYear,
    state.viewMonth,
    state.lang
  );

  renderCalendarGrid(dom.daysGrid, {
    ethYear: state.viewYear,
    ethMonth: state.viewMonth,
    todayEth,
    selectedEth: state.selectedEth,
    events: state.events,
    lang: state.lang,
    onSelectDate: (dateObj) => {
      state.selectedEth = dateObj;
      dom.calendarFeedback.textContent = "";
      renderCalendarAll();
      renderSelectedDayPanel();
    }
  });

  if (state.yearOverviewOpen) {
    renderYearOverview();
  }

  renderSelectedDayPanel();
  renderUpcomingHolidays();
  renderCountdownWidget();
}

function renderSelectedDayPanel() {
  const sel = state.selectedEth;
  const selKey = formatEthKey(sel.year, sel.month, sel.day);
  const greg = ethiopianToGregorian(sel.year, sel.month, sel.day);
  const holidays = getHolidaysOnDate(sel.year, sel.month, sel.day);
  const dayEvents = state.events.filter((ev) => ev.ethDate === selKey);

  dom.selectedDateTitle.textContent = formatEthiopianDate(sel, state.lang);
  dom.selectedDateGregorian.textContent = formatGregorianDate(greg, state.lang);
  dom.quickEventEthDate.value = selKey;

  dom.selectedDateHolidays.innerHTML = "";
  if (holidays.length > 0) {
    for (const h of holidays) {
      const chip = document.createElement("span");
      chip.className = "holiday-chip";
      chip.textContent = state.lang === "am" ? h.am : h.en;
      dom.selectedDateHolidays.appendChild(chip);
    }
  }

  dom.selectedDayEvents.innerHTML = "";
  if (dayEvents.length === 0) {
    const empty = document.createElement("li");
    empty.className = "event-meta";
    empty.textContent =
      state.lang === "am" ? "በዚህ ቀን የተመዘገበ ክስተት የለም።" : "No events for this date.";
    dom.selectedDayEvents.appendChild(empty);
  } else {
    for (const ev of dayEvents) {
      const li = document.createElement("li");
      li.className = "event-item";

      const info = document.createElement("div");
      const titleRow = document.createElement("div");
      titleRow.className = "event-title-row";

      const title = document.createElement("span");
      title.className = "event-title";
      title.textContent = ev.title;

      const catMeta = getCategoryMeta(ev.category);
      const catBadge = document.createElement("span");
      catBadge.className = `badge ${catMeta.badgeClass}`;
      catBadge.textContent = state.lang === "am" ? catMeta.am : catMeta.en;

      titleRow.appendChild(title);
      titleRow.appendChild(catBadge);
      info.appendChild(titleRow);

      if (ev.note) {
        const note = document.createElement("div");
        note.className = "event-meta";
        note.textContent = ev.note;
        info.appendChild(note);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = state.lang === "am" ? "ሰርዝ" : "Delete";
      delBtn.addEventListener("click", () => deleteEvent(ev.id));

      li.appendChild(info);
      li.appendChild(delBtn);
      dom.selectedDayEvents.appendChild(li);
    }
  }
}

function renderUpcomingHolidays() {
  const upcoming = getUpcomingHolidays(todayGreg, 5);
  dom.upcomingHolidaysList.innerHTML = "";

  for (const h of upcoming) {
    const li = document.createElement("li");
    li.className = "holiday-item";

    const left = document.createElement("div");
    const name = document.createElement("div");
    name.className = "holiday-name";
    name.textContent = state.lang === "am" ? h.am : h.en;

    const dateStr = formatEthiopianDate(
      { year: h.year, month: h.month, day: h.day },
      state.lang
    );
    const meta = document.createElement("div");
    meta.className = "holiday-meta";
    meta.textContent =
      h.daysAway === 0
        ? state.lang === "am"
          ? `${dateStr} • ዛሬ`
          : `${dateStr} • Today`
        : state.lang === "am"
        ? `${dateStr} • በ ${h.daysAway} ቀናት`
        : `${dateStr} • in ${h.daysAway} day(s)`;

    left.appendChild(name);
    left.appendChild(meta);

    const badge = document.createElement("span");
    badge.className = `badge ${h.type === "fixed" ? "badge-fixed" : "badge-movable"}`;
    badge.textContent =
      h.type === "fixed"
        ? state.lang === "am"
          ? "ቋሚ"
          : "Fixed"
        : state.lang === "am"
        ? "ተንቀሳቃሽ"
        : "Movable";

    li.appendChild(left);
    li.appendChild(badge);
    dom.upcomingHolidaysList.appendChild(li);
  }
}

function renderHolidaysView() {
  const year = state.viewYear;
  dom.holidaysYearSubtitle.textContent =
    state.lang === "am"
      ? `${year} ዓ.ም. — ቋሚ በዓላት እና ተንቀሳቃሽ ሃይማኖታዊ በዓላት።`
      : `${year} E.C. — Fixed-date celebrations and movable religious holidays.`;

  const all = getHolidaysForEthiopianYear(year);
  const fixed = all.filter((h) => h.type === "fixed" || h.type === "international");
  const movable = all.filter((h) => h.type === "movable");

  const renderList = (ulEl, items) => {
    ulEl.innerHTML = "";
    for (const h of items) {
      const li = document.createElement("li");
      li.className = "holiday-item";

      const greg = ethiopianToGregorian(h.year, h.month, h.day);
      const ethFormatted = formatEthiopianDate(
        { year: h.year, month: h.month, day: h.day },
        state.lang
      );
      const gregFormatted = formatGregorianDate(greg, state.lang);

      const left = document.createElement("div");
      const name = document.createElement("div");
      name.className = "holiday-name";
      name.textContent = state.lang === "am" ? h.am : h.en;

      const meta = document.createElement("div");
      meta.className = "holiday-meta";
      meta.textContent = `${ethFormatted} (${gregFormatted})`;

      left.appendChild(name);
      left.appendChild(meta);

      const badge = document.createElement("span");
      badge.className = `badge ${h.type === "movable" ? "badge-movable" : "badge-fixed"}`;
      badge.textContent =
        h.type === "movable"
          ? state.lang === "am"
            ? "ተንቀሳቃሽ"
            : "Movable"
          : state.lang === "am"
          ? "ቋሚ"
          : "Fixed";

      li.appendChild(left);
      li.appendChild(badge);
      ulEl.appendChild(li);
    }
  };

  renderList(dom.fixedHolidaysList, fixed);
  renderList(dom.movableHolidaysList, movable);
}

// Event CRUD & LocalStorage
function addOrUpdateEvent({ id, ethDate, title, category, note }) {
  const parsed = parseEthKey(ethDate);
  if (!parsed) {
    return {
      ok: false,
      message:
        state.lang === "am"
          ? "ትክክለኛ የኢትዮጵያ ቀን ያስገቡ (ለምሳሌ 2019-01-01፣ ጳጉሜ 5 ወይም 6)።"
          : "Enter a valid Ethiopian date (YYYY-MM-DD, respecting Pagume 5 or 6 days)."
    };
  }

  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    return {
      ok: false,
      message: state.lang === "am" ? "እባክዎ የክስተቱን ርዕስ ያስገቡ።" : "Please enter an event title."
    };
  }

  const normalizedKey = formatEthKey(parsed.year, parsed.month, parsed.day);
  const trimmedNote = (note || "").trim();
  const safeCategory = EVENT_CATEGORIES.some((c) => c.id === category) ? category : "personal";

  if (id) {
    state.events = state.events.map((ev) =>
      ev.id === id
        ? { ...ev, ethDate: normalizedKey, title: trimmedTitle, category: safeCategory, note: trimmedNote }
        : ev
    );
  } else {
    state.events.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ethDate: normalizedKey,
      title: trimmedTitle,
      category: safeCategory,
      note: trimmedNote
    });
  }

  state.events.sort((a, b) => a.ethDate.localeCompare(b.ethDate));
  saveEvents(state.events);
  renderCalendarAll();
  renderAllEvents();

  return { ok: true };
}

function deleteEvent(id) {
  state.events = state.events.filter((ev) => ev.id !== id);
  if (dom.eventEditId.value === id) {
    resetEventManagerForm();
  }
  saveEvents(state.events);
  renderCalendarAll();
  renderAllEvents();
}

function startEditingEvent(ev) {
  dom.eventEditId.value = ev.id;
  dom.eventEthDateInput.value = ev.ethDate;
  dom.eventTitleInput.value = ev.title;
  dom.eventCategoryInput.value = ev.category || "personal";
  dom.eventNoteInput.value = ev.note || "";
  dom.eventFormError.textContent = "";
  dom.eventCancelEditBtn.hidden = false;
  dom.eventSubmitBtn.textContent = state.lang === "am" ? "ለውጥ አስቀምጥ" : "Update Event";
  dom.eventTitleInput.focus();
}

function resetEventManagerForm() {
  dom.eventEditId.value = "";
  dom.eventManagerForm.reset();
  dom.eventEthDateInput.value = formatEthKey(
    state.selectedEth.year,
    state.selectedEth.month,
    state.selectedEth.day
  );
  dom.eventCategoryInput.value = "personal";
  dom.eventFormError.textContent = "";
  dom.eventCancelEditBtn.hidden = true;
  dom.eventSubmitBtn.textContent = t("saveEventBtn");
}

function getFilteredEvents() {
  const q = state.filterQuery.trim().toLowerCase();
  return state.events.filter((ev) => {
    const matchesCat =
      state.filterCategory === "all" || (ev.category || "personal") === state.filterCategory;
    if (!matchesCat) return false;
    if (!q) return true;
    const catMeta = getCategoryMeta(ev.category);
    const haystack = `${ev.title} ${ev.note || ""} ${ev.ethDate} ${catMeta.en} ${catMeta.am}`.toLowerCase();
    return haystack.includes(q);
  });
}

function renderAllEvents() {
  dom.allEventsList.innerHTML = "";
  const visibleEvents = getFilteredEvents();

  if (visibleEvents.length === 0) {
    const li = document.createElement("li");
    li.className = "event-meta";
    li.textContent =
      state.events.length === 0
        ? state.lang === "am"
          ? "እስካሁን የተቀመጡ ክስተቶች የሉም።"
          : "No saved events yet."
        : state.lang === "am"
        ? "ከማጣሪያው ጋር የሚዛመድ ክስተት አልተገኘም።"
        : "No events match your filter.";
    dom.allEventsList.appendChild(li);
    return;
  }

  for (const ev of visibleEvents) {
    const li = document.createElement("li");
    li.className = "event-item";

    const parsed = parseEthKey(ev.ethDate);
    const catMeta = getCategoryMeta(ev.category);
    const left = document.createElement("div");

    const titleRow = document.createElement("div");
    titleRow.className = "event-title-row";

    const title = document.createElement("span");
    title.className = "event-title";
    title.textContent = ev.title;

    const catBadge = document.createElement("span");
    catBadge.className = `badge ${catMeta.badgeClass}`;
    catBadge.textContent = state.lang === "am" ? catMeta.am : catMeta.en;

    titleRow.appendChild(title);
    titleRow.appendChild(catBadge);

    const meta = document.createElement("div");
    meta.className = "event-meta";
    meta.textContent = parsed
      ? `${formatEthiopianDate(parsed, state.lang)} (${ev.ethDate})`
      : ev.ethDate;

    left.appendChild(titleRow);
    left.appendChild(meta);

    if (ev.note) {
      const note = document.createElement("div");
      note.className = "event-meta";
      note.textContent = ev.note;
      left.appendChild(note);
    }

    const actions = document.createElement("div");
    actions.className = "event-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-secondary btn-sm";
    editBtn.textContent = state.lang === "am" ? "አርም" : "Edit";
    editBtn.addEventListener("click", () => startEditingEvent(ev));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger btn-sm";
    delBtn.textContent = state.lang === "am" ? "ሰርዝ" : "Delete";
    delBtn.addEventListener("click", () => deleteEvent(ev.id));

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(actions);
    dom.allEventsList.appendChild(li);
  }
}

// JSON Export & Import
function exportEventsToJson() {
  const payload = {
    app: "Ethiopian Calendar",
    exportedAt: new Date().toISOString(),
    events: state.events
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ethiopian-calendar-events-${todayEth.year}-${todayEth.month}-${todayEth.day}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  dom.backupFeedback.textContent =
    state.lang === "am"
      ? `${state.events.length} ክስተቶች ወደ JSON ተወርደዋል።`
      : `Exported ${state.events.length} event(s) to JSON.`;
}

function importEventsFromJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      const rawList = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.events) ? parsed.events : null;
      if (!rawList) {
        dom.backupFeedback.textContent =
          state.lang === "am" ? "የJSON ቅርጸት ትክክል አይደለም።" : "Invalid JSON structure.";
        return;
      }

      const existingIds = new Set(state.events.map((e) => e.id));
      let addedCount = 0;

      for (const item of rawList) {
        const validDate = parseEthKey(item?.ethDate);
        const title = typeof item?.title === "string" ? item.title.trim() : "";
        if (!validDate || !title) continue;

        const cleanId =
          typeof item.id === "string" && item.id.trim() && !existingIds.has(item.id)
            ? item.id.trim()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

        existingIds.add(cleanId);
        const cat = EVENT_CATEGORIES.some((c) => c.id === item.category) ? item.category : "personal";
        state.events.push({
          id: cleanId,
          ethDate: formatEthKey(validDate.year, validDate.month, validDate.day),
          title,
          category: cat,
          note: typeof item.note === "string" ? item.note.trim() : ""
        });
        addedCount += 1;
      }

      state.events.sort((a, b) => a.ethDate.localeCompare(b.ethDate));
      saveEvents(state.events);
      renderCalendarAll();
      renderAllEvents();

      dom.backupFeedback.textContent =
        state.lang === "am"
          ? `${addedCount} ክስተቶች በተሳካ ሁኔታ ገብተዋል።`
          : `Imported ${addedCount} event(s) successfully.`;
    } catch {
      dom.backupFeedback.textContent =
        state.lang === "am" ? "JSON ፋይሉን ማንበብ አልተቻለም።" : "Could not parse JSON file.";
    } finally {
      dom.importJsonInput.value = "";
    }
  };
  reader.readAsText(file);
}

// Attach Listeners
function attachEventListeners() {
  dom.openSidebarBtn.addEventListener("click", openMobileSidebar);
  dom.closeSidebarBtn.addEventListener("click", closeMobileSidebar);
  dom.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  dom.navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.getAttribute("data-view"));
    });
  });

  dom.langToggleBtn.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "am" : "en";
    saveLanguage(state.lang);
    applyTranslations();
    applyTheme();
    renderCalendarAll();
    if (state.activeView === "holidays") renderHolidaysView();
    if (state.activeView === "events") renderAllEvents();
  });

  dom.themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    applyTheme();
  });

  dom.printBtn.addEventListener("click", () => {
    window.print();
  });

  // Month, Year & 13-Month Overview Navigation
  dom.todayBtn.addEventListener("click", () => {
    state.viewYear = todayEth.year;
    state.viewMonth = todayEth.month;
    state.selectedEth = { ...todayEth };
    dom.calendarFeedback.textContent = "";
    renderCalendarAll();
  });

  dom.prevMonthBtn.addEventListener("click", () => {
    state.viewMonth -= 1;
    if (state.viewMonth < 1) {
      state.viewMonth = 13;
      state.viewYear -= 1;
    }
    dom.calendarFeedback.textContent = "";
    renderCalendarAll();
  });

  dom.nextMonthBtn.addEventListener("click", () => {
    state.viewMonth += 1;
    if (state.viewMonth > 13) {
      state.viewMonth = 1;
      state.viewYear += 1;
    }
    dom.calendarFeedback.textContent = "";
    renderCalendarAll();
  });

  dom.yearOverviewToggleBtn.addEventListener("click", () => {
    setYearOverviewVisibility(!state.yearOverviewOpen);
  });

  dom.closeYearOverviewBtn.addEventListener("click", () => {
    setYearOverviewVisibility(false);
  });

  dom.monthSelect.addEventListener("change", () => {
    state.viewMonth = Number(dom.monthSelect.value);
    dom.calendarFeedback.textContent = "";
    renderCalendarAll();
  });

  dom.goYearBtn.addEventListener("click", () => {
    const yr = Number(dom.yearInput.value);
    if (!Number.isInteger(yr) || yr < 1 || yr > 9999) {
      dom.calendarFeedback.textContent =
        state.lang === "am" ? "ትክክለኛ ዓመት ያስገቡ።" : "Enter a valid Ethiopian year.";
      return;
    }
    state.viewYear = yr;
    dom.calendarFeedback.textContent = "";
    renderCalendarAll();
  });

  // Search Ethiopian Date
  dom.dateSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const parsed = parseEthKey(dom.searchEthDate.value);
    if (!parsed) {
      dom.calendarFeedback.textContent =
        state.lang === "am"
          ? "ቀን በ YYYY-MM-DD መልክ ያስገቡ (ለምሳሌ 2019-01-01)።"
          : "Enter a valid date as YYYY-MM-DD (e.g. 2019-01-01).";
      return;
    }
    state.viewYear = parsed.year;
    state.viewMonth = parsed.month;
    state.selectedEth = parsed;
    setYearOverviewVisibility(false);
    dom.calendarFeedback.textContent =
      state.lang === "am"
        ? `ወደ ${formatEthiopianDate(parsed, "am")} ተወስዷል።`
        : `Jumped to ${formatEthiopianDate(parsed, "en")}.`;
    renderCalendarAll();
  });

  // Quick Event Form in Side Panel
  dom.quickEventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = addOrUpdateEvent({
      id: "",
      ethDate: dom.quickEventEthDate.value,
      title: dom.quickEventTitle.value,
      category: dom.quickEventCategory.value,
      note: dom.quickEventNote.value
    });
    if (!res.ok) {
      dom.calendarFeedback.textContent = res.message;
      return;
    }
    dom.quickEventTitle.value = "";
    dom.quickEventNote.value = "";
    dom.calendarFeedback.textContent =
      state.lang === "am" ? "ክስተቱ ተቀምጧል።" : "Event saved.";
  });

  // Ethiopian -> Gregorian Converter
  dom.ethToGregForm.addEventListener("submit", (e) => {
    e.preventDefault();
    dom.ethToGregError.textContent = "";

    const yr = Number(dom.ethYearInput.value);
    const mo = Number(dom.ethMonthInput.value);
    const dy = Number(dom.ethDayInput.value);

    if (!isValidEthiopianDate(yr, mo, dy)) {
      const maxForMonth = getEthiopianMonthDays(yr, mo);
      dom.ethToGregError.textContent =
        state.lang === "am"
          ? `የተሳሳተ የኢትዮጵያ ቀን። ለዚህ ወር ከፍተኛው ቀን ${maxForMonth || 30} ነው።`
          : `Invalid Ethiopian date. Maximum day for this month is ${maxForMonth || 30}.`;
      return;
    }

    const greg = ethiopianToGregorian(yr, mo, dy);
    dom.ethToGregResult.innerHTML = `
      <div class="result-main">${formatGregorianDate(greg, state.lang)}</div>
      <div class="result-sub">${toGregorianInputValue(greg)} • ${formatEthiopianDate({ year: yr, month: mo, day: dy }, state.lang)}</div>
    `;
  });

  // Gregorian -> Ethiopian Converter
  dom.gregToEthForm.addEventListener("submit", (e) => {
    e.preventDefault();
    dom.gregToEthError.textContent = "";

    const rawVal = dom.gregDateInput.value;
    const match = rawVal && rawVal.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      dom.gregToEthError.textContent =
        state.lang === "am" ? "እባክዎ ትክክለኛ የጎርጎርዮስ ቀን ይምረጡ።" : "Please choose a valid Gregorian date.";
      return;
    }

    const gYear = Number(match[1]);
    const gMonth = Number(match[2]);
    const gDay = Number(match[3]);

    try {
      const eth = gregorianToEthiopian(gYear, gMonth, gDay);
      dom.gregToEthResult.innerHTML = `
        <div class="result-main">${formatEthiopianDate(eth, state.lang)}</div>
        <div class="result-sub">${formatEthKey(eth.year, eth.month, eth.day)} • ${formatGregorianDate({ year: gYear, month: gMonth, day: gDay }, state.lang)}</div>
      `;
    } catch (err) {
      dom.gregToEthError.textContent = err.message;
    }
  });

  // Event Manager Form (Create / Edit)
  dom.eventManagerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    dom.eventFormError.textContent = "";

    const res = addOrUpdateEvent({
      id: dom.eventEditId.value,
      ethDate: dom.eventEthDateInput.value,
      title: dom.eventTitleInput.value,
      category: dom.eventCategoryInput.value,
      note: dom.eventNoteInput.value
    });

    if (!res.ok) {
      dom.eventFormError.textContent = res.message;
      return;
    }

    resetEventManagerForm();
  });

  dom.eventCancelEditBtn.addEventListener("click", resetEventManagerForm);

  // Event Filter Controls
  dom.eventFilterCategory.addEventListener("change", () => {
    state.filterCategory = dom.eventFilterCategory.value;
    renderAllEvents();
  });

  dom.eventFilterSearch.addEventListener("input", () => {
    state.filterQuery = dom.eventFilterSearch.value;
    renderAllEvents();
  });

  // JSON Export & Import
  dom.exportJsonBtn.addEventListener("click", exportEventsToJson);
  dom.importJsonInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    importEventsFromJsonFile(file);
  });
}

function initConverterDefaults() {
  dom.ethYearInput.value = String(todayEth.year);
  dom.ethMonthInput.value = String(todayEth.month);
  dom.ethDayInput.value = String(todayEth.day);
  dom.gregDateInput.value = toGregorianInputValue(todayGreg);
  dom.eventEthDateInput.value = formatEthKey(todayEth.year, todayEth.month, todayEth.day);
}

// Initialize Application
applyTranslations();
applyTheme();
initConverterDefaults();
attachEventListeners();
startDigitalClock();
renderCalendarAll();
renderHolidaysView();
renderAllEvents();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
