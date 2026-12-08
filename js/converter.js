/**
 * converter.js
 * Exact bidirectional Ethiopian <-> Gregorian calendar conversion using Julian Day Numbers (JDN).
 *
 * Ethiopian calendar rules:
 * - 12 months of 30 days + Pagume (13th month) with 5 days (common year) or 6 days (leap year).
 * - Leap year when (ethYear + 1) % 4 === 0 (e.g., 2015, 2019, 2023 E.C. have 6 Pagume days).
 * - Standard Ethiopian epoch JDN = 1724221.
 */

export const ETHIOPIAN_MONTHS = [
  { num: 1, en: "Meskerem", am: "መስከረም" },
  { num: 2, en: "Tikimt", am: "ጥቅምት" },
  { num: 3, en: "Hidar", am: "ኅዳር" },
  { num: 4, en: "Tahsas", am: "ታኅሣሥ" },
  { num: 5, en: "Tir", am: "ጥር" },
  { num: 6, en: "Yekatit", am: "የካቲት" },
  { num: 7, en: "Megabit", am: "መጋቢት" },
  { num: 8, en: "Miyazya", am: "ሚያዝያ" },
  { num: 9, en: "Ginbot", am: "ግንቦት" },
  { num: 10, en: "Sene", am: "ሰኔ" },
  { num: 11, en: "Hamle", am: "ሐምሌ" },
  { num: 12, en: "Nehase", am: "ነሐሴ" },
  { num: 13, en: "Pagume", am: "ጳጉሜ" }
];

export const WEEKDAYS = [
  { shortEn: "Sun", longEn: "Sunday", shortAm: "እሑድ", longAm: "እሑድ" },
  { shortEn: "Mon", longEn: "Monday", shortAm: "ሰኞ", longAm: "ሰኞ" },
  { shortEn: "Tue", longEn: "Tuesday", shortAm: "ማክሰኞ", longAm: "ማክሰኞ" },
  { shortEn: "Wed", longEn: "Wednesday", shortAm: "ረቡዕ", longAm: "ረቡዕ" },
  { shortEn: "Thu", longEn: "Thursday", shortAm: "ሐሙስ", longAm: "ሐሙስ" },
  { shortEn: "Fri", longEn: "Friday", shortAm: "ዓርብ", longAm: "ዓርብ" },
  { shortEn: "Sat", longEn: "Saturday", shortAm: "ቅዳሜ", longAm: "ቅዳሜ" }
];

const ETHIOPIAN_EPOCH_JDN = 1724221;

export function isEthiopianLeapYear(ethYear) {
  return (ethYear + 1) % 4 === 0;
}

export function getEthiopianMonthDays(ethYear, ethMonth) {
  if (ethMonth >= 1 && ethMonth <= 12) {
    return 30;
  }
  if (ethMonth === 13) {
    return isEthiopianLeapYear(ethYear) ? 6 : 5;
  }
  return 0;
}

export function isGregorianLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function isValidGregorianDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (month < 1 || month > 12) return false;
  const daysInMonth = [
    31,
    isGregorianLeapYear(year) ? 29 : 28,
    31, 30, 31, 30, 31, 31, 30, 31, 30, 31
  ];
  return day >= 1 && day <= daysInMonth[month - 1];
}

export function isValidEthiopianDate(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1 || month < 1 || month > 13) return false;
  const maxDays = getEthiopianMonthDays(year, month);
  return day >= 1 && day <= maxDays;
}

export function gregorianToJDN(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function jdnToGregorian(jdn) {
  const f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
  const e = 4 * f + 3;
  const g = Math.floor((e % 1461) / 4);
  const h = 5 * g + 2;
  const day = Math.floor((h % 153) / 5) + 1;
  const month = ((Math.floor(h / 153) + 2) % 12) + 1;
  const year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
  return { year, month, day };
}

/**
 * Converts an Ethiopian date { year, month, day } into Julian Day Number (JDN).
 */
export function ethiopianToJDN(year, month, day) {
  return (
    ETHIOPIAN_EPOCH_JDN +
    365 * (year - 1) +
    Math.floor(year / 4) +
    30 * (month - 1) +
    (day - 1)
  );
}

/**
 * Converts a Julian Day Number (JDN) into { year, month, day } in the Ethiopian calendar.
 */
export function jdnToEthiopian(jdn) {
  const r = (jdn - ETHIOPIAN_EPOCH_JDN) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - ETHIOPIAN_EPOCH_JDN) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460) +
    1;
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

export function ethiopianToGregorian(ethYear, ethMonth, ethDay) {
  if (!isValidEthiopianDate(ethYear, ethMonth, ethDay)) {
    throw new Error("Invalid Ethiopian date.");
  }
  const jdn = ethiopianToJDN(ethYear, ethMonth, ethDay);
  return jdnToGregorian(jdn);
}

export function gregorianToEthiopian(gregYear, gregMonth, gregDay) {
  if (!isValidGregorianDate(gregYear, gregMonth, gregDay)) {
    throw new Error("Invalid Gregorian date.");
  }
  const jdn = gregorianToJDN(gregYear, gregMonth, gregDay);
  return jdnToEthiopian(jdn);
}

export function getEthiopianDayOfWeek(ethYear, ethMonth, ethDay) {
  const jdn = ethiopianToJDN(ethYear, ethMonth, ethDay);
  return (jdn + 1) % 7;
}

export function pad2(num) {
  return String(num).padStart(2, "0");
}

export function formatEthKey(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function parseEthKey(str) {
  if (typeof str !== "string") return null;
  const match = str.trim().match(/^(\d{1,4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidEthiopianDate(year, month, day)) return null;
  return { year, month, day };
}

export function formatEthiopianDate({ year, month, day }, lang = "en") {
  const monthObj = ETHIOPIAN_MONTHS[month - 1];
  const monthName = lang === "am" ? monthObj.am : monthObj.en;
  return lang === "am"
    ? `${monthName} ${day} ቀን ${year} ዓ.ም.`
    : `${monthName} ${day}, ${year} E.C.`;
}

export function formatGregorianDate({ year, month, day }, lang = "en") {
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  const locale = lang === "am" ? "am-ET" : "en-US";
  return dateObj.toLocaleDateString(locale, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
}

export function toGregorianInputValue({ year, month, day }) {
  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
}
