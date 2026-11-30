// ── SCROLL REVEAL (Intersection Observer) ──
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

function observeRevealElements(root = document) {
    root.querySelectorAll('.fade-in, .experience-item, .project-card').forEach(el => {
        revealObserver.observe(el);
    });
}
observeRevealElements();

// ── ACTIVE NAV LINK (Intersection Observer - layout thrashing yo'q) ──
const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
        }
    });
}, { rootMargin: '-35% 0px -55% 0px' });

['start', 'about', 'experience', 'projects', 'contact'].forEach(id => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
});

// ── SCROLL PROGRESS BAR & BACK TO TOP ──
const scrollProgress = document.getElementById('scrollProgress');
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgress && scrollHeight > 0) {
        scrollProgress.style.width = `${(scrollTop / scrollHeight) * 100}%`;
    }
    if (backToTopBtn) {
        backToTopBtn.style.display = scrollTop > 300 ? 'block' : 'none';
    }
}, { passive: true });

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ── ANIMATED STAT COUNTERS ──
const statsObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.stat-number[data-target]').forEach(el => {
            const target = parseInt(el.dataset.target, 10);
            const suffix = el.dataset.suffix || '';
            const duration = 900;
            const startTime = performance.now();

            function tick(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (progress < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
        obs.unobserve(entry.target);
    });
}, { threshold: 0.4 });

const statsContainer = document.querySelector('.stats');
if (statsContainer) statsObserver.observe(statsContainer);

// ── MOBILE MENU (Custom Sidebar Drawer) ──
const menuToggler = document.getElementById('menuToggler');
const sidebar = document.getElementById('navbarNav');
const sidebarClose = document.getElementById('sidebarClose');
const sidebarOverlay = document.getElementById('sidebarOverlay');

function openSidebarMenu() {
    if (sidebar) sidebar.classList.add('show');
    if (sidebarOverlay) sidebarOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeSidebarMenu() {
    if (sidebar) sidebar.classList.remove('show');
    if (sidebarOverlay) sidebarOverlay.classList.remove('show');
    document.body.style.overflow = '';
}

if (menuToggler) menuToggler.addEventListener('click', openSidebarMenu);
if (sidebarClose) sidebarClose.addEventListener('click', closeSidebarMenu);
if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebarMenu);

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth < 992) closeSidebarMenu();
    });
});

// ── GITHUB LIVE STATS & SERVICE HEALTH ──
const GH_USERNAME = 'OktamTurgun';
const GH_CACHE_KEY = 'gh_stats_cache_v2';
const GH_CACHE_TTL = 60 * 60 * 1000; // 1 hour
const serviceStatusCache = new Map();

async function loadGitHubStats() {
    const summaryEl = document.getElementById('githubSummary');
    if (!summaryEl) return;
    try {
        let data = null;
        const cachedRaw = localStorage.getItem(GH_CACHE_KEY);
        if (cachedRaw) {
            const cached = JSON.parse(cachedRaw);
            if (Date.now() - cached.ts < GH_CACHE_TTL) {
                data = cached.data;
            }
        }

        if (!data) {
            const userRes = await fetch(`https://api.github.com/users/${GH_USERNAME}`);
            if (!userRes.ok) return;
            const user = await userRes.json();

            data = {
                publicRepos: user.public_repos
            };
            localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
        }

        const liveCount = allProjects.filter(p => p.links && (p.links.demo || p.links.docs)).length;
        summaryEl.innerHTML = `
            <span class="github-stat-pill"><i class="fab fa-github"></i> ${data.publicRepos} Public Repos</span>
            <span class="github-stat-pill"><i class="fas fa-server"></i> ${liveCount} Live Deployed Services</span>
        `;
        summaryEl.style.display = 'flex';
    } catch {
        // Silently ignore if offline or GitHub API rate-limited
    }
}

async function checkServiceHealth(url, pillEl) {
    if (!url || !pillEl) return;
    if (serviceStatusCache.has(url)) {
        applyStatusPill(pillEl, serviceStatusCache.get(url));
        return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
        await fetch(url, { mode: 'no-cors', signal: controller.signal });
        serviceStatusCache.set(url, 'online');
        applyStatusPill(pillEl, 'online');
    } catch {
        serviceStatusCache.set(url, 'sleeping');
        applyStatusPill(pillEl, 'sleeping');
    } finally {
        clearTimeout(timer);
    }
}

function applyStatusPill(pillEl, state) {
    pillEl.classList.remove('online', 'sleeping');
    if (state === 'online') {
        pillEl.classList.add('online');
        pillEl.innerHTML = '<i class="fas fa-circle" style="font-size:0.45rem;"></i> Online';
        pillEl.title = 'Service responded';
    } else {
        pillEl.classList.add('sleeping');
        pillEl.innerHTML = '<i class="fas fa-moon" style="font-size:0.55rem;"></i> Cold / Timeout';
        pillEl.title = 'Free-tier instance may be waking up';
    }
}

// ── PROJECTS LOADING & FILTERING ──
let allProjects = [];
const projectsGrid = document.getElementById('projectsGrid');
const filterButtons = document.querySelectorAll('.filter-btn');

async function loadProjects() {
    if (!projectsGrid) return;
    try {
        const res = await fetch('projects.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        allProjects = await res.json();
        const countAll = document.getElementById('count-all');
        if (countAll) countAll.textContent = allProjects.length;
        renderProjects('all');
        loadGitHubStats();
    } catch (err) {
        projectsGrid.innerHTML = `<p style="color:var(--text-secondary);text-align:center;grid-column:1/-1;">Unable to load projects dynamically. Please open via a local server or GitHub Pages.</p>`;
    }
}

function createProjectCard(project, index) {
    const card = document.createElement('div');
    card.className = `project-card fade-in ${project.color}-card`;
    card.style.transitionDelay = `${Math.min(index, 5) * 0.08}s`;

    const tagsHtml = project.tags.map(t => `<span class="tech-tag">${t}</span>`).join('');
    const links = project.links || {};

    const healthUrl = links.demo || links.docs;
    const statusHtml = healthUrl
        ? `<span class="status-pill" data-health-url="${healthUrl}"><i class="fas fa-circle-notch fa-spin" style="font-size:0.55rem;"></i> Check</span>`
        : '';

    let linksHtml = '';
    if (links.github) {
        linksHtml += `<a href="${links.github}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding:0.4rem 1rem;font-size:0.8rem;"><i class="fab fa-github"></i> GitHub</a>`;
    }
    if (links.demo) {
        linksHtml += `<a href="${links.demo}" target="_blank" rel="noopener noreferrer" class="btn-live-demo"><i class="fas fa-external-link-alt"></i> Live Demo</a>`;
    }
    if (links.docs) {
        linksHtml += `<a href="${links.docs}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="padding:0.4rem 1rem;font-size:0.8rem;"><i class="fas fa-book"></i> API Docs</a>`;
    }
    linksHtml += `<button type="button" class="btn-details" data-project-id="${project.id}"><i class="fas fa-diagram-project"></i> Architecture</button>`;

    card.innerHTML = `
        <div class="project-header">
            <div class="project-header-left">
                <div class="project-icon ${project.color}"></div>
                <h4 class="project-title">${project.title}</h4>
            </div>
            <div class="project-badges">
                ${statusHtml}
            </div>
        </div>
        <p class="project-description">${project.description}</p>
        <div class="tech-tags">${tagsHtml}</div>
        <div class="project-links" style="margin-top:1rem;display:flex;gap:0.65rem;flex-wrap:wrap;">
            ${linksHtml}
        </div>
    `;

    card.querySelector('.btn-details').addEventListener('click', () => openProjectModal(project));
    const pillEl = card.querySelector('.status-pill');
    if (pillEl && healthUrl) {
        checkServiceHealth(healthUrl, pillEl);
    }
    return card;
}

function renderProjects(filter) {
    if (!projectsGrid) return;
    const filtered = filter === 'all' ? allProjects : allProjects.filter(p => p.category === filter);
    projectsGrid.innerHTML = '';
    filtered.forEach((project, idx) => {
        const card = createProjectCard(project, idx);
        projectsGrid.appendChild(card);
        revealObserver.observe(card);
    });
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        renderProjects(btn.dataset.filter);
    });
});

// ── ARCHITECTURE & DETAILS MODAL ──
const projectModal = document.getElementById('projectModal');
const closeProjectModalBtn = document.getElementById('closeProjectModal');

function openProjectModal(project) {
    if (!projectModal) return;
    const categoryNames = { fullstack: 'Full-Stack Web', backend: 'Backend API', cli: 'CLI / Python' };
    document.getElementById('modalCategory').textContent = categoryNames[project.category] || project.category;
    document.getElementById('modalTitle').textContent = project.title;

    const details = project.details || {};
    const metricsHtml = (details.metrics || []).map(m => `<span class="metric-pill"><i class="fas fa-check-circle me-1"></i>${m}</span>`).join('');
    const archHtml = (details.architecture || []).map((node, i, arr) =>
        `<span class="arch-node">${node}</span>${i < arr.length - 1 ? '<i class="fas fa-arrow-right arch-arrow"></i>' : ''}`
    ).join('');

    const sampleApi = details.sampleApi;
    const apiHtml = sampleApi ? `
        <div class="modal-section-label" style="margin-top:1.25rem;">Sample API Endpoint</div>
        <div class="api-preview-box">
            <div class="api-preview-header">
                <div class="api-endpoint-wrap">
                    <span class="api-method-badge">${sampleApi.method}</span>
                    <span class="api-url-text" title="${sampleApi.endpoint}">${sampleApi.endpoint}</span>
                </div>
                <button type="button" class="btn-copy-curl" id="copyCurlBtn"><i class="fas fa-copy me-1"></i>Copy cURL</button>
            </div>
            <pre class="api-json-pre">${JSON.stringify(sampleApi.response, null, 2)}</pre>
        </div>
    ` : '';

    document.getElementById('modalBody').innerHTML = `
        <div class="modal-metrics">${metricsHtml}</div>
        <div class="modal-section-label">System Architecture Flow</div>
        <div class="arch-flow">${archHtml}</div>
        <div class="modal-section-label">Challenge</div>
        <p class="modal-text">${details.challenge || project.description}</p>
        <div class="modal-section-label">Engineering Solution</div>
        <p class="modal-text" style="margin-bottom:0;">${details.solution || ''}</p>
        ${apiHtml}
    `;

    const copyBtn = document.getElementById('copyCurlBtn');
    if (copyBtn && sampleApi) {
        copyBtn.addEventListener('click', () => {
            const curlCmd = `curl -X ${sampleApi.method} "${sampleApi.endpoint}"`;
            navigator.clipboard?.writeText(curlCmd).then(() => {
                copyBtn.innerHTML = '<i class="fas fa-check me-1"></i>Copied!';
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="fas fa-copy me-1"></i>Copy cURL';
                }, 1800);
            });
        });
    }

    projectModal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('open');
    document.body.style.overflow = '';
}

if (closeProjectModalBtn) closeProjectModalBtn.addEventListener('click', closeProjectModal);
if (projectModal) {
    projectModal.addEventListener('click', (e) => {
        if (e.target === projectModal) closeProjectModal();
    });
}

// ── COMMAND PALETTE (Ctrl + K) ──
const cmdModal = document.getElementById('cmdModal');
const cmdInput = document.getElementById('cmdInput');
const cmdResults = document.getElementById('cmdResults');
const cmdPaletteBtn = document.getElementById('cmdPaletteBtn');

function openCmdPalette() {
    if (!cmdModal) return;
    cmdModal.classList.add('open');
    cmdInput.value = '';
    renderCmdResults('');
    setTimeout(() => cmdInput.focus(), 30);
}

function closeCmdPalette() {
    if (!cmdModal) return;
    cmdModal.classList.remove('open');
}

function getCmdActions() {
    const baseActions = [
        { label: 'Go to Start', sub: 'Section', action: () => { location.hash = '#start'; } },
        { label: 'Go to About', sub: 'Section', action: () => { location.hash = '#about'; } },
        { label: 'Go to Experience', sub: 'Section', action: () => { location.hash = '#experience'; } },
        { label: 'Go to Projects', sub: 'Section', action: () => { location.hash = '#projects'; } },
        { label: 'Go to Contact', sub: 'Section', action: () => { location.hash = '#contact'; } },
        { label: 'Toggle Dark / Light Theme', sub: 'Action', action: () => themeToggle?.click() },
        { label: 'Download CV (PDF)', sub: 'Resume', action: () => downloadCV() }
    ];
    const projectActions = allProjects.map(p => ({
        label: p.title,
        sub: `Project • ${p.tags.slice(0, 3).join(', ')}`,
        action: () => openProjectModal(p)
    }));
    return [...projectActions, ...baseActions];
}

function renderCmdResults(query) {
    if (!cmdResults) return;
    const q = query.trim().toLowerCase();
    const matches = getCmdActions().filter(item =>
        item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
    ).slice(0, 8);

    if (matches.length === 0) {
        cmdResults.innerHTML = '<div class="cmd-empty">No matching projects or commands found.</div>';
        return;
    }

    cmdResults.innerHTML = '';
    matches.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cmd-item';
        div.innerHTML = `<span>${item.label}</span><span class="cmd-item-sub">${item.sub}</span>`;
        div.addEventListener('click', () => {
            closeCmdPalette();
            item.action();
        });
        cmdResults.appendChild(div);
    });
}

if (cmdPaletteBtn) cmdPaletteBtn.addEventListener('click', openCmdPalette);
if (cmdInput) cmdInput.addEventListener('input', (e) => renderCmdResults(e.target.value));
if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
        if (e.target === cmdModal) closeCmdPalette();
    });
}

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        cmdModal?.classList.contains('open') ? closeCmdPalette() : openCmdPalette();
    } else if (e.key === 'Escape') {
        closeCmdPalette();
        closeProjectModal();
    }
});

// ── CONTACT FORM ──
function sendMessage() {
    const name    = document.getElementById('fname').value.trim();
    const email   = document.getElementById('femail').value.trim();
    const subject = document.getElementById('fsubject').value.trim();
    const message = document.getElementById('fmessage').value.trim();
    const status  = document.getElementById('formStatus');
    const sendBtn = document.getElementById('sendBtn');

    const showStatus = (text, isError = false) => {
        status.textContent = text;
        status.style.display = 'block';
        status.style.background = isError ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)';
        status.style.border = `1px solid ${isError ? '#ef4444' : '#10b981'}`;
        status.style.color = isError ? '#ef4444' : '#10b981';
    };

    if (!name || !email || !message) {
        showStatus('⚠ Please fill in all required fields.', true);
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showStatus('⚠ Please enter a valid email address.', true);
        return;
    }

    if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Sending...';
    }

    emailjs.send("service_18ih6u8", "template_upkjxdk", {
        name,
        email,
        subject,
        message,
    })
    .then(() => {
        showStatus('✓ Message sent! I will reply soon.');
        document.getElementById('fname').value = '';
        document.getElementById('femail').value = '';
        document.getElementById('fsubject').value = '';
        document.getElementById('fmessage').value = '';
    })
    .catch(() => {
        showStatus('✗ Something went wrong. Try emailing directly.', true);
    })
    .finally(() => {
        if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane me-2"></i> Send Message';
        }
    });
}

// ── CV DOWNLOAD ──
function downloadCV(e) {
    if (e) e.preventDefault();
    const a = document.createElement('a');
    a.href = 'assets/docs/resume_uktam_turgunov.pdf';
    a.download = 'Uktam_Turgunov_CV.pdf';
    a.click();
}

// ── THEME TOGGLE ──
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

if (document.documentElement.getAttribute('data-theme') === 'light' && themeIcon) {
    themeIcon.classList.replace('fa-moon', 'fa-sun');
}

if (themeToggle && themeIcon) {
    themeToggle.addEventListener('click', () => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        if (isLight) {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            themeIcon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('theme', 'light');
        }
    });
}

// Initialize dynamic projects
loadProjects();

// ── LANGUAGE SWITCHER (i18n) ──
const savedLang = localStorage.getItem('lang') || 'en';
if (typeof applyLanguage === 'function') {
    applyLanguage(savedLang);
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });
}
