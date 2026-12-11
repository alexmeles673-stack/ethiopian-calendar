/**
 * holidays.js
 * Provides fixed-date, movable religious, and international holidays for an Ethiopian year.
 *
 * Notes on accuracy:
 * - Fixed-date holidays follow their standard Ethiopian month/day (with Meskel on Meskerem 18
 *   during Ethiopian leap years).
 * - Fasika (Ethiopian Easter) is computed via the Julian calendar Easter algorithm and converted
 *   to the Ethiopian calendar via Julian Day Number (JDN), which matches Ethiopian church/public
 *   calendars far more accurately than Western Easter.
 */

import {
  ethiopianToJDN,
  gregorianToEthiopian,
  gregorianToJDN,
  jdnToEthiopian,
  jdnToGregorian
} from "./converter.js";

/**
 * Computes Julian Easter Sunday { year, month, day } for a given Julian year,
 * then returns its Julian Day Number (JDN).
 */
function getJulianEasterJDN(julianYear) {
  const a = julianYear % 4;
  const b = julianYear % 7;
  const c = julianYear % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31); // 3 = March, 4 = April
  const day = ((d + e + 114) % 31) + 1;

  // Convert proleptic Julian date to JDN
  const y = julianYear + 4800 - Math.floor((14 - month) / 12);
  const m = month + 12 * Math.floor((14 - month) / 12) - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    32083
  );
}

/**
 * Finds Fasika (Ethiopian Easter) in the given Ethiopian year.
 */
function getFasikaEthiopianDate(ethYear) {
  const candidateJulianYears = [ethYear + 7, ethYear + 8];
  for (const jYear of candidateJulianYears) {
    const easterJDN = getJulianEasterJDN(jYear);
    const ethDate = jdnToEthiopian(easterJDN);
    if (ethDate.year === ethYear) {
      return ethDate;
    }
  }
  const fallbackJDN = getJulianEasterJDN(ethYear + 8);
  return jdnToEthiopian(fallbackJDN);
}

/**
 * Returns all tracked Ethiopian holidays for a given Ethiopian year.
 * type values: "fixed" | "movable" | "international"
 */
export function getHolidaysForEthiopianYear(ethYear) {
  const meskelDay = (ethYear + 1) % 4 === 0 ? 18 : 17;
  const fasika = getFasikaEthiopianDate(ethYear);

  const holidays = [
    {
      id: "enkutatash",
      en: "Enkutatash (Ethiopian New Year)",
      am: "እንቁጣጣሽ (የኢትዮጵያ አዲስ ዓመት)",
      type: "fixed",
      month: 1,
      day: 1,
      year: ethYear
    },
    {
      id: "meskel",
      en: "Meskel",
      am: "መስቀል",
      type: "fixed",
      month: 1,
      day: meskelDay,
      year: ethYear
    },
    {
      id: "genna",
      en: "Genna (Ethiopian Christmas)",
      am: "ገና (የኢትዮጵያ ገና)",
      type: "fixed",
      month: 4,
      day: 29,
      year: ethYear
    },
    {
      id: "timket",
      en: "Timket (Epiphany)",
      am: "ጥምቀት",
      type: "fixed",
      month: 5,
      day: 11,
      year: ethYear
    },
    {
      id: "adwa",
      en: "Adwa Victory Day",
      am: "የዓድዋ ድል በዓል",
      type: "fixed",
      month: 6,
      day: 23,
      year: ethYear
    },
    {
      id: "patriots",
      en: "Ethiopian Patriots' Victory Day",
      am: "የአርበኞች ድል በዓል",
      type: "fixed",
      month: 8,
      day: 27,
      year: ethYear
    },
    {
      id: "workers",
      en: "International Workers' Day",
      am: "ዓለም አቀፍ የሠራተኞች ቀን",
      type: "international",
      month: 8,
      day: 23,
      year: ethYear
    },
    {
      id: "fasika",
      en: "Fasika (Ethiopian Easter)",
      am: "ፋሲካ (ትንሣኤ)",
      type: "movable",
      month: fasika.month,
      day: fasika.day,
      year: ethYear
    }
  ];

  return holidays.sort((a, b) => {
    if (a.month !== b.month) return a.month - b.month;
    return a.day - b.day;
  });
}

/**
 * Returns holidays occurring on a specific Ethiopian date (year, month, day).
 */
export function getHolidaysOnDate(ethYear, ethMonth, ethDay) {
  return getHolidaysForEthiopianYear(ethYear).filter(
    (h) => h.month === ethMonth && h.day === ethDay
  );
}

/**
 * Returns upcoming holidays starting from today's Gregorian date.
 */
export function getUpcomingHolidays(todayGreg, limit = 5) {
  const todayJDN = gregorianToJDN(todayGreg.year, todayGreg.month, todayGreg.day);
  const currentEth = jdnToEthiopian(todayJDN);

  const pool = [
    ...getHolidaysForEthiopianYear(currentEth.year),
    ...getHolidaysForEthiopianYear(currentEth.year + 1)
  ];

  return pool
    .map((h) => {
      const jdn = ethiopianToJDN(h.year, h.month, h.day);
      return { ...h, jdn, daysAway: jdn - todayJDN };
    })
    .filter((h) => h.daysAway >= 0)
    .sort((a, b) => a.jdn - b.jdn)
    .slice(0, limit);
}

/**
 * Helper to convert a holiday's Ethiopian date to Gregorian.
 */
export function getHolidayGregorianDate(holiday) {
  const jdn = ethiopianToJDN(holiday.year, holiday.month, holiday.day);
  return jdnToGregorian(jdn) || gregorianToEthiopian(2026, 12, 8);
}
