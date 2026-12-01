# Career Guidance — Engineering & Education Roadmaps

An interactive student guidance web application focused on **India-wide engineering and higher-education pathways** with **Karnataka-specific admissions, counselling, fees, and scholarship details**.

---

## Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Dependencies & Prerequisites](#dependencies--prerequisites)
- [How to Run the Project](#how-to-run-the-project)
- [Running Automated Tests](#running-automated-tests)
- [Official Portals Referenced](#official-portals-referenced)
- [Disclaimer](#disclaimer)

---

## Features

1. **Home & Quick Navigation**
   - Overview of engineering pathways, entrance exams, and 4-year degree roadmaps.
   - Quick-start cards for post-10th/12th planning, branch selection, colleges, fees, scholarships, and post-graduation options.
   - URL hash routing (`#home`, `#branches`, `#exams`, `#colleges`, `#fees`, `#scholarships`, `#careers`).
2. **Engineering Branches Explorer (`Branches`)**
   - Searchable and category-filterable directory of **20 engineering branches** (`data/branches.json`).
   - Interactive detail modal covering **what you study**, **career directions**, and **useful skills to build**.
   - **Side-by-side branch comparison** (select up to 3 branches to compare subjects, careers, and skills in one table).
3. **Entrance & Competitive Exams (`Entrance exams`)**
   - Searchable and level-filterable directory of **10 major exams and counselling routes** (`data/exams.json`): KCET/UGCET, COMEDK UGET, JEE Main, JEE Advanced, JoSAA, BITSAT, VITEEE, SRMJEEE, GATE, and CUET (UG).
4. **College Explorer (`Colleges`)**
   - Filterable directory of **87 institutions** (`data/colleges.json`, including **82 Karnataka colleges** from national and state government institutes to top autonomous, mid-tier, and regional colleges—featuring **Coorg Institute of Technology (CIT), Coorg** as preferred) by search query, institution type (`IIT`, `NIT`, `IIIT`, `Government`, `Private`), and location (`Karnataka`, `Outside Karnataka`).
   - **Local shortlisting (`★ Save`)** persisted in `localStorage` with a **Saved only** filter toggle.
5. **Fee Structure Planner (`Fees`)**
   - Comparison table across major admission routes (`data/fees.json`).
   - **Quick Budget Calculator** to estimate total tuition over 3, 4, or 5 years in Indian Rupees (`₹`), with inputs persisted in `localStorage`.
6. **Scholarships & Financial Aid (`Scholarships`)**
   - Guidance and direct links for **NSP**, **SSP**, institute fee remission, **SNQ / KEA**, and IIT/NIT financial support, plus a document checklist.
7. **Career Roadmaps (`Career roadmaps`)**
   - Interactive 4-step roadmap generator (`data/roadmaps.json`) based on current stage and target goal, plus a summary of government and public-sector career exams.
8. **Accessibility & Responsive Design**
   - Keyboard-accessible navigation, skip-to-content link, `:focus-visible` focus rings, `Escape`-to-close modal, and responsive breakpoints (`850px`, `560px`).

---

## Project Structure

```text
abhi/
├── index.html              # Modular application entry point (semantic HTML5 + ARIA)
├── career_guidance.html    # Original single-file standalone prototype (works over file://)
├── assets/
│   └── favicon.svg         # Brand vector favicon
├── css/
│   ├── tokens.css          # Design tokens (colors, radii, shadows, typography)
│   └── styles.css          # Layout, components, modal, and responsive styles
├── data/
│   ├── branches.json       # 20 engineering branches dataset
│   ├── exams.json          # 10 entrance & competitive exams dataset
│   ├── colleges.json       # 87 institutions dataset (82 Karnataka top-to-bottom + 5 national)
│   ├── fees.json           # Admission fee routes & scholarships dataset
│   └── roadmaps.json       # Stage/goal roadmaps & government exams dataset
├── js/
│   ├── api.js              # Parallel JSON data loader
│   ├── logic.js            # Pure filtering, calculation, and roadmap helpers
│   ├── main.js             # App bootstrap, event wiring, and hash routing
│   ├── storage.js          # Safe localStorage persistence wrapper
│   └── ui.js               # DOM rendering and modal content builders
├── tests/
│   └── app.test.mjs        # Built-in Node.js test suite (data + logic validation)
└── README.md               # Documentation, dependencies, and setup guide
```

---

## Dependencies & Prerequisites

- **Runtime / Third-Party Packages:** **None** (`0` npm dependencies). Built with pure HTML5, CSS3, ES6+ modules, and JSON.
- **Browser Requirement:** Any modern web browser (Chrome, Edge, Firefox, Safari) with JavaScript enabled.
- **Local HTTP Server (Required for `index.html`):** Because `index.html` loads ES modules (`<script type="module">`) and fetches `./data/*.json`, serve the folder over HTTP (`http://localhost`) using any one of:
  - **Python 3.x** (`python -m http.server`) — recommended, no installs needed
  - **Node.js v18+** (`npx serve .` — tested on Node v24.20.0)
  - **VS Code Live Server** extension (`ritwickdey.LiveServer`)
- **Standalone Offline Fallback:** If you prefer opening directly via `file://` without a server, open `career_guidance.html`.

---

## How to Run the Project

### Option 1: Python Local Server (Recommended)

From `c:\Users\Mani\OneDrive\Desktop\abhi`:

```powershell
python -m http.server 8000
```

Then open in your browser:

```text
http://localhost:8000/
```

### Option 2: Node.js (`serve`)

```powershell
npx serve .
```

Open the local URL printed in the terminal (for example `http://localhost:3000/`).

### Option 3: VS Code Live Server

1. Open the project folder in **Visual Studio Code**.
2. Right-click `index.html` and select **Open with Live Server**.

---

## Running Automated Tests

The test suite uses Node.js's built-in `node:test` runner (no `npm install` required). Requires Node.js v18+.

```powershell
node --test
```

This validates all JSON datasets under `data/` and tests filtering, fee calculation, roadmap resolution, comparison caps, and HTML escaping in `js/logic.js`.

---

## Official Portals Referenced

Always verify cutoffs, seat matrices, fee orders, eligibility criteria, and deadlines on official portals:

- **KEA (Karnataka Examinations Authority):** https://cetonline.karnataka.gov.in/kea/
- **COMEDK:** https://www.comedk.org/
- **NTA (National Testing Agency):** https://nta.ac.in/
- **JEE Main:** https://jeemain.nta.nic.in/
- **JEE Advanced:** https://jeeadv.ac.in/
- **JoSAA:** https://josaa.nic.in/
- **GATE:** https://gate2026.iisc.ac.in/
- **CUET (UG):** https://cuet.nta.nic.in/
- **NIRF:** https://www.nirfindia.org/
- **National Scholarship Portal (NSP):** https://scholarships.gov.in/
- **Karnataka State Scholarship Portal (SSP):** https://ssp.postmatric.karnataka.gov.in/

---

## Disclaimer

This is an independent student information guide and is **not affiliated with KEA, NTA, JoSAA, COMEDK, or any educational institution**. Tuition ranges, exam routes, and eligibility rules change every academic year—always confirm current-year notifications from official authorities before applying or making payments.
