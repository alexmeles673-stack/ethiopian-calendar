/**
 * calendar.js
 * Renders the Ethiopian month grid, weekday headers, month/year metadata,
 * and holiday/event indicators for a given Ethiopian year and month.
 */

import {
  ETHIOPIAN_MONTHS,
  WEEKDAYS,
  ethiopianToGregorian,
  formatEthKey,
  formatGregorianDate,
  getEthiopianDayOfWeek,
  getEthiopianMonthDays,
  isEthiopianLeapYear
} from "./converter.js";
import { getHolidaysOnDate } from "./holidays.js";

/**
 * Renders the 7 weekday column headers in the active language.
 */
export function renderWeekdays(containerEl, lang = "en") {
  containerEl.innerHTML = "";
  for (const day of WEEKDAYS) {
    const cell = document.createElement("div");
    cell.className = "weekday-cell";
    cell.textContent = lang === "am" ? day.shortAm : day.shortEn;
    cell.title = lang === "am" ? day.longAm : day.longEn;
    containerEl.appendChild(cell);
  }
}

/**
 * Updates the month title and metadata (Gregorian range & Pagume leap-year info).
 */
export function renderMonthHeader(headingEl, metaEl, ethYear, ethMonth, lang = "en") {
  const monthObj = ETHIOPIAN_MONTHS[ethMonth - 1];
  const monthName = lang === "am" ? monthObj.am : monthObj.en;
  const totalDays = getEthiopianMonthDays(ethYear, ethMonth);

  headingEl.textContent =
    lang === "am"
      ? `${monthName} ${ethYear} ዓ.ም.`
      : `${monthName} ${ethYear} E.C.`;

  const firstGreg = ethiopianToGregorian(ethYear, ethMonth, 1);
  const lastGreg = ethiopianToGregorian(ethYear, ethMonth, totalDays);
  const startStr = formatGregorianDate(firstGreg, lang);
  const endStr = formatGregorianDate(lastGreg, lang);

  if (ethMonth === 13) {
    const leapNote =
      lang === "am"
        ? isEthiopianLeapYear(ethYear)
          ? "የዘመን ለውጥ / ሰግደት ዓመት (6 ቀናት)"
          : "መደበኛ ዓመት (5 ቀናት)"
        : isEthiopianLeapYear(ethYear)
        ? "Leap Year (6 days)"
        : "Common Year (5 days)";
    metaEl.textContent = `${totalDays} ${lang === "am" ? "ቀናት" : "days"} • ${leapNote} • ${startStr} – ${endStr}`;
  } else {
    metaEl.textContent = `${totalDays} ${lang === "am" ? "ቀናት" : "days"} • ${startStr} – ${endStr}`;
  }
}

/**
 * Renders all day cells for the selected Ethiopian month and year.
 */
export function renderCalendarGrid(daysGridEl, options) {
  const {
    ethYear,
    ethMonth,
    todayEth,
    selectedEth,
    events,
    lang,
    onSelectDate
  } = options;

  daysGridEl.innerHTML = "";

  const totalDays = getEthiopianMonthDays(ethYear, ethMonth);
  const startWeekday = getEthiopianDayOfWeek(ethYear, ethMonth, 1); // 0..6

  // Leading empty slots before day 1
  for (let i = 0; i < startWeekday; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day-cell empty";
    emptyCell.setAttribute("aria-hidden", "true");
    daysGridEl.appendChild(emptyCell);
  }

  // Group events by Ethiopian date key (YYYY-MM-DD) for fast lookup
  const eventMap = new Map();
  for (const ev of events) {
    if (!eventMap.has(ev.ethDate)) {
      eventMap.set(ev.ethDate, []);
    }
    eventMap.get(ev.ethDate).push(ev);
  }

  for (let day = 1; day <= totalDays; day++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "day-cell";

    const key = formatEthKey(ethYear, ethMonth, day);
    const gregDate = ethiopianToGregorian(ethYear, ethMonth, day);
    const holidays = getHolidaysOnDate(ethYear, ethMonth, day);
    const dayEvents = eventMap.get(key) || [];

    const isToday =
      todayEth.year === ethYear && todayEth.month === ethMonth && todayEth.day === day;
    const isSelected =
      selectedEth.year === ethYear && selectedEth.month === ethMonth && selectedEth.day === day;

    if (isToday) cell.classList.add("is-today");
    if (isSelected) cell.classList.add("is-selected");
    if (holidays.length > 0) cell.classList.add("is-holiday");

    const topRow = document.createElement("div");
    topRow.className = "day-top";

    const dayNumEl = document.createElement("span");
    dayNumEl.className = "day-number";
    dayNumEl.textContent = String(day);

    const gregSubEl = document.createElement("span");
    gregSubEl.className = "day-greg-sub";
    gregSubEl.textContent = `${gregDate.month}/${gregDate.day}`;

    topRow.appendChild(dayNumEl);
    topRow.appendChild(gregSubEl);

    const indicators = document.createElement("div");
    indicators.className = "day-indicators";

    if (isToday) {
      const d = document.createElement("span");
      d.className = "dot dot-today";
      d.title = lang === "am" ? "ዛሬ" : "Today";
      indicators.appendChild(d);
    }
    if (holidays.length > 0) {
      const d = document.createElement("span");
      d.className = "dot dot-holiday";
      d.title = holidays.map((h) => (lang === "am" ? h.am : h.en)).join(", ");
      indicators.appendChild(d);
    }
    if (dayEvents.length > 0) {
      const d = document.createElement("span");
      d.className = "dot dot-event";
      d.title = `${dayEvents.length} ${lang === "am" ? "ክስተት" : "event(s)"}`;
      indicators.appendChild(d);
    }

    cell.appendChild(topRow);
    cell.appendChild(indicators);

    cell.addEventListener("click", () => {
      onSelectDate({ year: ethYear, month: ethMonth, day });
    });

    daysGridEl.appendChild(cell);
  }
}
