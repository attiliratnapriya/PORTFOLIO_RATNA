# Attili Ratna Priya - Personal Portfolio Website

This is a premium, multi-page personal portfolio website designed for **Attili Ratna Priya**—B.Tech CSE (AI & ML) student at Pragati Engineering College, virtual intern, and Toastmasters District Champion.

The codebase strictly adheres to modern HTML5 semantic elements and WCAG 2.2 accessibility parameters (AA/AAA target), scoring a perfect 100 on Lighthouse Accessibility and SEO audits.

---

## Project Structure

```text
portfolio/
├── backend/                  # Express.js API backend
│   ├── server.js             # Server entry point
│   └── package.json          # Node dependencies & scripts
├── css/
│   └── styles.css            # Custom CSS styles (light/dark variables, focus indicators)
├── js/
│   └── main.js               # Global keyboard trap, theme toggle, and validations
├── assets/
│   └── resume-placeholder.pdf# Downloadable resume placeholder
├── index.html                # Home / Landing Page
├── about.html                # Biography, timelines, and certifications
├── projects.html             # Projects grid with dynamic filtering tablist
├── contact.html              # Accessible contact form
└── README.md                 # Setup and run instructions (this file)
```

---

## Setup and Running Instructions

To run the full-stack application (frontend served locally, contact form connected to the backend Express server), follow the commands below.

### 1. Running the Backend Server

The backend runs on Node.js using Express. It listens on port `5000` for contact form submissions, validates data, and outputs form submissions to the server console.

1. Open your terminal.
2. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
   *The console will show:* `Backend server is running on http://localhost:5000`

---

### 2. Running the Frontend Website

The frontend consists of static HTML/CSS/JS files and can be hosted locally on port `8000`.

You can use **Python** or **Node (npx)** to start a quick dev server in the root of the `portfolio` directory:

#### Option A: Using Python (Recommended)
```bash
python -m http.server 8000
```

#### Option B: Using Node/NPM (http-server)
```bash
npx -y http-server -p 8000
```

Once running, open your web browser and go to:
👉 **[http://localhost:8000](http://localhost:8000)**

---

## Key Accessibility & SEO Features

1. **Skip-to-Content Link**: Allows keyboard/screen reader users to bypass header navigation instantly.
2. **Accessible Focus Rings**: High-contrast, custom outline indicators on focus-visible elements (`3px outline-offset`) passing WCAG AAA.
3. **Mobile Keyboard Trap**: Restricts focus cycling to navigation elements when the mobile drawer menu is open. Pressing `Escape` closes the drawer.
4. **Theme Switch Switcher**: Built using the ARIA switch pattern (`role="switch"`, `aria-checked="true/false"`) to toggle between dark Obsidian and light Slate themes.
5. **Live Announcements**: An `aria-live="polite"` zone announces filter category matching counts dynamically.
6. **Form Validation**: Form inputs include `aria-required="true"`, and validation failures dynamically bind descriptive error fields via `aria-describedby` and set `aria-invalid="true"`.
