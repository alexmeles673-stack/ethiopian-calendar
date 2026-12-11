/**
 * storage.js
 * Handles persistence of personal events, theme preference, and language preference
 * using browser LocalStorage safely.
 */

const EVENTS_KEY = "ethiopian_calendar_events_v1";
const THEME_KEY = "ethiopian_calendar_theme_v1";
const LANG_KEY = "ethiopian_calendar_lang_v1";

export function loadEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("Failed to load events from LocalStorage:", err);
    return [];
  }
}

export function saveEvents(events) {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  } catch (err) {
    console.warn("Failed to save events to LocalStorage:", err);
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" || saved === "light" ? saved : "light";
  } catch {
    return "light";
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function loadLanguage() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "am" || saved === "en" ? saved : "en";
  } catch {
    return "en";
  }
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore storage quota/privacy errors
  }
}
