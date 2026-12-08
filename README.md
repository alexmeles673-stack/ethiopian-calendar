# Ethiopian Calendar Web Application

An interactive, responsive **Ethiopian Calendar** web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript** (ES Modules) with **LocalStorage** persistence.

## Features
- **13 Ethiopian Months**: Displays days `1–30` for months 1–12 and `5` or `6` days for **Pagume** depending on whether the Ethiopian year is a leap year.
- **Bidirectional Date Conversion**: Accurate Ethiopian ↔ Gregorian conversion using Julian Day Numbers (JDN), including leap-year and Ethiopian New Year adjustments.
- **Ethiopian Holidays**: Displays fixed-date holidays (Enkutatash, Meskel, Genna, Timket, Adwa Victory Day, Ethiopian Patriots' Victory Day, International Workers' Day) and movable religious holidays (Fasika), plus upcoming holidays.
- **Personal Events (`localStorage`)**: Add, edit, and delete events tied to Ethiopian dates (`YYYY-MM-DD`).
- **UI & Accessibility**: Light and dark mode toggle, English and Amharic (`አማርኛ / EN`) switching, live digital clock, date search, responsive layout, and print view.

## Project Structure
```text
ethiopian-calendar/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── calendar.js
│   ├── converter.js
│   ├── holidays.js
│   └── storage.js
└── README.md