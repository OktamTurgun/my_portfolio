# 🧑‍💻 Uktam Turgunov

Personal portfolio website built with modern web technologies, focusing on clean UI/UX, interactive features, and dynamic data rendering.

🔗 **Live Demo:** [oktamturgun.github.io/my_portfolio](https://oktamturgun.github.io/my_portfolio/)

---

## ✨ Key Features

- **🌓 Dynamic Theme Switching:** Dark and Light modes with persistent user preference (Local Storage) and smooth CSS transitions.
- **🌐 Multilingual (EN / UZ / RU):** Full i18n support via `assets/js/i18n.js` with language preference saved in Local Storage.
- **📊 Dynamic Content:** Projects are dynamically rendered from `projects.json` using the `fetch` API with category filter tabs (All, Full-Stack, Backend API, CLI / Python).
- **🏗️ Architecture Modals:** Every project card has a details modal showing metrics, system architecture flow, challenge/solution, and an interactive API endpoint preview with **Copy cURL** support.
- **⌨️ Command Palette (`Ctrl + K`):** Quick keyboard-driven navigation — search projects, jump to sections, toggle theme, or download CV.
- **📡 Live GitHub Stats:** Public repo count fetched via the GitHub REST API with 1-hour `localStorage` caching.
- **🟢 Service Health Indicators:** Live backend deployments (Render, Railway) checked on page load with Online / Cold badge.
- **📱 Responsive Design:** Optimised for all devices with custom mobile sidebar drawer.
- **📈 Scroll Progress Bar:** Top-of-page progress indicator.
- **🔢 Animated Stat Counters:** Smooth number animation triggered on scroll.
- **✉️ Contact Integration:** EmailJS contact form with client-side validation (regex), loading state, and duplicate-send protection.
- **🚀 Performance:** FOUC-free theme loading, `IntersectionObserver` for scroll events, deferred EmailJS script.

---

## 🛠 Tech Stack

- **Frontend:** HTML5, CSS3 (Custom Properties), JavaScript (ES6+)
- **CSS Framework:** Bootstrap 5 (layout only — no Bootstrap JS)
- **Icons:** Font Awesome 6
- **Fonts:** Plus Jakarta Sans, JetBrains Mono (Google Fonts)
- **Email:** EmailJS
- **Data:** JSON (External data fetching)
- **i18n:** Vanilla JS translation module

---

## 📁 Project Structure

```
my_portfolio/
├── index.html              # Main entry point
├── projects.json           # Structured data for all projects (with architecture details)
├── assets/
│   ├── css/
│   │   └── style.css       # Custom styles — dark/light, components, i18n, modal, cmd palette
│   ├── js/
│   │   ├── main.js         # Core logic: projects, filters, modal, cmd palette, GitHub API
│   │   └── i18n.js         # Translation dictionaries (EN, UZ, RU) + applyLanguage()
│   ├── images/             # Visual assets (avatar.webp)
│   ├── icons/              # Favicons (multiple sizes)
│   └── docs/
│       └── resume_uktam_turgunov.pdf
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🚀 Development & Local Run

1. Clone the repository:
   ```bash
   git clone https://github.com/OktamTurgun/my_portfolio.git
   cd my_portfolio
   ```

2. Start a local server (required for `fetch()` to load `projects.json`):
   ```bash
   # Python 3
   python -m http.server 8000
   ```
   Or use the **Live Server** extension in VS Code.

3. Open **`http://localhost:8000`** in your browser.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` / `Cmd + K` | Open Command Palette |
| `Escape` | Close modal / palette |

---

## 📈 Roadmap & Completed Milestones

- [x] Dark/Light Mode with FOUC prevention
- [x] Dynamic JSON data loading with category filters
- [x] Architecture & Details modals with API endpoint preview
- [x] Command Palette (`Ctrl + K`)
- [x] GitHub live stats integration with caching
- [x] Live service health indicators
- [x] Multilingual support (EN / UZ / RU)
- [x] Scroll progress bar & animated counters
- [x] JSON-LD schema & full SEO metadata
- [ ] Technical Blog Section
- [ ] System Architecture Diagrams (interactive SVG)

---

## 📬 Connect with Me

- **GitHub:** [@OktamTurgun](https://github.com/OktamTurgun)
- **LinkedIn:** [Uktam Turgunov](https://linkedin.com/in/uktam-turgunov)
- **Telegram:** [@uktamturgunov](https://t.me/uktamturgunov)
- **Email:** uktamturgunov30@gmail.com

---

## 📄 License

MIT © 2026 Uktam Turgunov — All rights reserved. See [LICENSE](LICENSE) for details.
