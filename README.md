# Bhaskar Karmakar — Portfolio

Personal portfolio website for **Bhaskar Karmakar** (**Electrical Engineering** & **AI App Builder**), featuring a **real-time interactive Solar System** calculated from live J2000 Keplerian orbital elements.

## Features

- **Real-Time Interactive Solar System** (`src/components/SolarSystem.jsx`)
  - Accurate current heliocentric planetary longitudes and Earth's Moon phase from UTC time
  - Switch between **Live** (real-life alignment) and **Fast Orbit** (adjustable speed & pause/play)
  - Toggle orbit lines and labels, click any planet to inspect telemetry and jump to portfolio sections
- **About & Hobby Section** — Electrical Engineering focus alongside the hobby of building apps with AI
- **Filterable Demo Projects** — Category tabs (`All`, `Electrical`, `AI Apps`, `Renewables`) with full case-study modals
- **Dark / Light Theme Toggle** — Cosmic Obsidian (default) and Daylight Observatory modes
- **Responsive Design** — Works smoothly on desktop, tablet, and mobile

## Run Locally

```bash
npm install
npm run build
npm start
```

Then open `http://localhost:8080` in your browser.

## Customize Content & Links

All profile details, social links, bio copy, demo projects, skills, timeline milestones, and planet descriptions are centralized in:

- `src/data/portfolioData.js`
