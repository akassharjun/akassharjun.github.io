// ============================================================================
// Portfolio UI Controller — Centered Left-Shaft Editorial Content & Classic View
// ============================================================================

window.PortfolioUI = (function () {
    const D = window.PORTFOLIO_DATA;
    const LEVEL = D.platformer;
    let currentMode = "platformer";
    let platformerScrollY = 0;
    let classicScrollY = 0;
    const resonanceTimers = new Map();
    const CLASSIC_HASHES = new Set(["#classic", "#home", "#skills", "#work", "#education", "#projects", "#community", "#contact"]);

    function esc(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function refreshIcons() {
        if (window.lucide && typeof window.lucide.createIcons === "function") {
            window.lucide.createIcons();
        }
    }

    function wireCopyButtons(root) {
        root.querySelectorAll("[data-copy-email]").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const span = btn.querySelector("span");
                const prev = span ? span.textContent : "";
                try {
                    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
                        throw new Error("Clipboard unavailable");
                    }
                    await navigator.clipboard.writeText(D.profile.links.email);
                    if (span) {
                        span.textContent = "Copied";
                        setTimeout(() => { span.textContent = prev; }, 1600);
                    }
                } catch {
                    if (span) {
                        span.textContent = D.profile.links.email;
                        setTimeout(() => { span.textContent = prev; }, 2600);
                    }
                }
            });
        });
    }

    function pulseCard(cardId) {
        const el = document.querySelector(`[data-card-id="${cardId}"]`);
        if (!el) return;
        el.classList.add("card-resonating");
        if (resonanceTimers.has(cardId)) clearTimeout(resonanceTimers.get(cardId));
        resonanceTimers.set(cardId, setTimeout(() => {
            el.classList.remove("card-resonating");
            resonanceTimers.delete(cardId);
        }, 900));
    }

    function renderRoleCard(job, accentClass = "border-t-orange-400/70") {
        return `
            <article class="world-card p-5 border-t-2 ${accentClass} flex flex-col justify-between h-full" data-card-id="${esc(job.id)}">
                <div>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span class="font-mono text-[11px] text-orange-300">${esc(job.period)}</span>
                        ${job.badge ? `<span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-orange-400/10 text-orange-300 border border-orange-400/30">${esc(job.badge)}</span>` : ""}
                    </div>
                    <h3 class="font-display text-base sm:text-[17px] font-semibold text-white leading-snug">${esc(job.role)}</h3>
                    <p class="font-mono text-xs text-gray-400 mt-1 mb-3">${esc(job.company)} <span class="text-gray-600">(${esc(job.location)})</span></p>
                    <p class="text-[13.5px] sm:text-sm text-gray-300 leading-relaxed mb-4">${job.pitchHtml}</p>
                </div>
                <div class="flex flex-wrap gap-1.5 pt-3 border-t border-white/[0.06]">
                    ${job.tags.map((t) => `<span class="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] font-mono text-[10.5px] text-gray-300">${esc(t)}</span>`).join("")}
                </div>
            </article>
        `;
    }

    function renderProjectCard(p) {
        const badgeColor = p.badgeColor || "#f59e0b";
        return `
            <article class="world-card p-5 flex flex-col justify-between h-full" data-card-id="${esc(p.id)}">
                <div>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        ${p.badge ? `<span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold border" style="color:${badgeColor}; border-color:${badgeColor}55; background:${badgeColor}14">${esc(p.badge)}</span>` : `<span></span>`}
                        ${p.period ? `<span class="font-mono text-[11px] text-gray-500">${esc(p.period)}</span>` : ""}
                    </div>
                    <h3 class="font-display text-base sm:text-[17px] font-semibold text-white leading-snug mb-2">${esc(p.name)}</h3>
                    <p class="text-[13.5px] text-gray-300 leading-relaxed mb-4">${p.pitchHtml}</p>
                </div>
                <div class="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap gap-1.5">
                        ${p.tags.map((t) => `<span class="px-2 py-0.5 rounded bg-white/[0.04] font-mono text-[10.5px] text-gray-400">${esc(t)}</span>`).join("")}
                    </div>
                    ${p.links && p.links.length ? `
                        <div class="flex items-center gap-3">
                            ${p.links.map((l) => `
                                <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="font-mono text-xs text-amber-300 hover:text-white transition-colors">
                                    ${esc(l.label)}
                                </a>
                            `).join("")}
                        </div>
                    ` : ""}
                </div>
            </article>
        `;
    }

    // ========================================================================
    // NATURAL DOCUMENT-FLOW EDITORIAL CONTENT (Right of Centered Left Shaft)
    // ========================================================================
    function buildWorldSkyLayer() {
        const layer = document.getElementById("world-layer");
        if (!layer) return;

        const H = D.hero;
        const SK = D.skillsSection;
        const EX = D.experienceSection;
        const ED = D.educationSection;
        const PR = D.projectsSection;
        const CM = D.communitySection;
        const CT = D.contactSection;

        const currentRoles = EX.roles.filter((r) => r.group === "current");
        const priorRoles = EX.roles.filter((r) => r.group === "prior");

        layer.innerHTML = `
            <div class="stage-content">
                <!-- Start -->
                <section class="world-section" data-zone-id="about" style="--zone-accent:#39ff14">
                    <p class="world-kicker text-[#39ff14]">${esc(H.kicker)}</p>
                    <h1 class="world-hero-title">${esc(H.headline)}</h1>
                    <p class="world-lead">${H.leadHtml}</p>
                    <p class="world-meta">${esc(H.metaLine)}</p>
                    <div class="flex flex-wrap items-center gap-3">
                        <a href="${D.profile.links.cv}" target="_blank" rel="noopener noreferrer" class="primary-cta bg-[#39ff14] text-black">
                            <i data-lucide="download" class="w-3.5 h-3.5"></i>
                            <span>Download CV</span>
                        </a>
                        <a href="${D.profile.links.github}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2">
                            <i data-lucide="github" class="w-3.5 h-3.5"></i>
                            <span>GitHub</span>
                        </a>
                        <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2 hover:border-sky-400/60">
                            <i data-lucide="linkedin" class="w-3.5 h-3.5 text-sky-400"></i>
                            <span>LinkedIn</span>
                        </a>
                        <button type="button" id="start-run-btn" class="nav-pill nav-pill-primary py-2">
                            <span>Descend shaft</span>
                            <i data-lucide="arrow-down" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                </section>

                <!-- Stack -->
                <section class="world-section" data-zone-id="skills" style="--zone-accent:#38bdf8">
                    <p class="world-kicker text-sky-400">${esc(SK.kicker)}</p>
                    <h2 class="world-section-title">${esc(SK.headline)}</h2>
                    <p class="world-lead">${SK.leadHtml}</p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        ${D.skills.map((cat) => `
                            <div class="world-card px-4 py-4" data-card-id="${esc(cat.id)}">
                                <div class="flex items-center gap-2 font-mono text-[11px] font-semibold mb-3" style="color:${cat.color}">
                                    <i data-lucide="${esc(cat.icon)}" class="w-3.5 h-3.5"></i>
                                    <span>${esc(cat.category)}</span>
                                </div>
                                <div class="flex flex-wrap gap-1.5">
                                    ${cat.items.map((i) => `
                                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.07] font-mono text-xs text-gray-200">
                                            ${i.lucide
                                                ? `<i data-lucide="${esc(i.lucide)}" class="w-3.5 h-3.5" ${i.color ? `style="color:${i.color}"` : ""}></i>`
                                                : `<i class="${esc(i.devicon)} text-sm" ${i.color ? `style="color:${i.color}"` : ""}></i>`}
                                            ${esc(i.name)}
                                        </span>
                                    `).join("")}
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </section>

                <!-- Experience -->
                <section class="world-section" data-zone-id="work" style="--zone-accent:#fb923c">
                    <p class="world-kicker text-orange-400">${esc(EX.currentKicker)}</p>
                    <h2 class="world-section-title">${esc(EX.currentHeadline)}</h2>
                    <p class="world-lead">${EX.currentLeadHtml}</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                        ${currentRoles.map((r, idx) => renderRoleCard(r, idx === 0 ? "border-t-orange-400" : "border-t-amber-300")).join("")}
                    </div>

                    <h3 class="world-sub-title text-orange-300/80">${esc(EX.priorKicker)}</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                        ${priorRoles.map((r, idx) => renderRoleCard(r, idx === 0 ? "border-t-orange-400/80" : "border-t-amber-300/80")).join("")}
                    </div>
                </section>

                <!-- Education -->
                <section class="world-section" data-zone-id="education" style="--zone-accent:#a78bfa">
                    <p class="world-kicker text-violet-400">${esc(ED.kicker)}</p>
                    <h2 class="world-section-title">${esc(ED.headline)}</h2>
                    <p class="world-lead">${ED.leadHtml}</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        ${ED.degrees.map((deg, idx) => `
                            <article class="world-card p-5 border-t-2 ${idx === 0 ? "border-t-violet-400" : "border-t-indigo-400/75"}" data-card-id="${esc(deg.id)}">
                                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                                    <span class="font-mono text-[11px] text-violet-300">${esc(deg.period)}</span>
                                    <span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-violet-400/10 text-violet-200 border border-violet-400/30">${esc(deg.badge)}</span>
                                </div>
                                <h3 class="font-display text-base sm:text-[17px] font-semibold text-white leading-snug">${esc(deg.degree)}</h3>
                                <p class="font-mono text-xs text-gray-400 mt-1 mb-3">${esc(deg.institution)} <span class="text-gray-600">(${esc(deg.location)})</span></p>
                                <p class="text-[13.5px] text-gray-300 leading-relaxed">${deg.pitchHtml}</p>
                            </article>
                        `).join("")}
                    </div>
                    <article class="world-card px-5 py-4 border-l-2 border-l-cyan-400 flex flex-wrap items-center justify-between gap-4" data-card-id="${esc(ED.publication.id)}">
                        <div class="min-w-0 flex-1">
                            <div class="inline-flex items-center gap-2 font-mono text-[11px] text-cyan-300 mb-1">
                                <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                                <span>${esc(ED.publication.badge)}</span>
                            </div>
                            <p class="text-sm text-white font-semibold">${esc(ED.publication.title)}</p>
                            <p class="text-xs text-gray-400 mt-1">${ED.publication.pitchHtml}</p>
                        </div>
                        <a href="${ED.publication.url}" target="_blank" rel="noopener noreferrer"
                            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/40 font-mono text-xs text-cyan-300 hover:bg-cyan-400 hover:text-black transition-colors flex-shrink-0">
                            <span>Read paper</span>
                            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                        </a>
                    </article>
                </section>

                <!-- Projects -->
                <section class="world-section" data-zone-id="projects" style="--zone-accent:#f59e0b">
                    <p class="world-kicker text-amber-400">${esc(PR.kicker)}</p>
                    <h2 class="world-section-title">${esc(PR.headline)}</h2>
                    <p class="world-lead">${PR.leadHtml}</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch mb-4">
                        ${PR.featured.map((p) => renderProjectCard(p)).join("")}
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch mb-4">
                        ${PR.research.map((p) => renderProjectCard(p)).join("")}
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                        ${PR.more.map((p) => renderProjectCard(p)).join("")}
                    </div>
                </section>

                <!-- Community -->
                <section class="world-section" data-zone-id="community" style="--zone-accent:#2dd4bf">
                    <p class="world-kicker text-teal-400">${esc(CM.kicker)}</p>
                    <h2 class="world-section-title">${esc(CM.headline)}</h2>
                    <p class="world-lead">${CM.leadHtml}</p>
                    <div class="world-card divide-y divide-white/[0.06] overflow-hidden">
                        ${CM.items.map((item) => `
                            <div class="px-5 py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4" data-card-id="${esc(item.id)}">
                                <div class="min-w-0">
                                    <span class="font-display text-sm font-semibold text-white">${esc(item.role)}</span>
                                    <span class="font-mono text-xs text-teal-300"> · ${esc(item.org)}</span>
                                    <p class="text-xs text-gray-400 mt-1">${item.pitchHtml}</p>
                                </div>
                                <span class="font-mono text-[11px] text-gray-500 flex-shrink-0">${esc(item.period)}</span>
                            </div>
                        `).join("")}
                    </div>
                </section>

                <!-- Contact -->
                <section class="world-section" data-zone-id="contact" data-card-id="contact-card" style="--zone-accent:#f472b6">
                    <p class="world-kicker text-pink-400">${esc(CT.kicker)}</p>
                    <h2 class="world-section-title">${esc(CT.headline)}</h2>
                    <p class="world-lead">${CT.leadHtml}</p>
                    <p class="world-meta">${esc(CT.metaLine)}</p>
                    <div class="flex flex-wrap items-center gap-3">
                        <a href="mailto:${D.profile.links.email}" class="primary-cta bg-pink-400 text-black">
                            <i data-lucide="mail" class="w-3.5 h-3.5"></i>
                            <span>Email me</span>
                        </a>
                        <button type="button" data-copy-email class="nav-pill py-2">
                            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                            <span>Copy email</span>
                        </button>
                        <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2 hover:border-sky-400/60">
                            <i data-lucide="linkedin" class="w-3.5 h-3.5 text-sky-400"></i>
                            <span>LinkedIn</span>
                        </a>
                        <a href="${D.profile.links.github}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2">
                            <i data-lucide="github" class="w-3.5 h-3.5"></i>
                            <span>GitHub</span>
                        </a>
                        <a href="${D.profile.links.cv}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2 border-pink-400/40 text-pink-300 hover:bg-pink-400/15">
                            <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                            <span>Download CV</span>
                        </a>
                    </div>
                </section>
            </div>
        `;

        wireCopyButtons(layer);
        layer.querySelector("#start-run-btn")?.addEventListener("click", () => {
            window.PlatformerEngine.startFreshRun();
        });
        layer.addEventListener("focusin", (e) => {
            const sec = e.target && e.target.closest ? e.target.closest(".world-section") : null;
            if (sec) {
                window.PlatformerEngine.focusCameraOnY(sec.offsetTop || 0);
            }
        });
        refreshIcons();
        window.PlatformerEngine.refreshWorldBlocks();
    }

    function buildRouteBar() {
        const bar = document.getElementById("route-bar");
        if (!bar) return;
        bar.innerHTML = LEVEL.zones.map((z) => `
            <button type="button" class="route-stop" data-route-id="${z.id}" style="--stop-accent:${z.accent}">
                <span class="route-dot"></span>
                <span>${esc(z.label)}</span>
            </button>
        `).join("");

        bar.querySelectorAll("[data-route-id]").forEach((btn) => {
            btn.addEventListener("click", () => window.PlatformerEngine.warpToZone(btn.dataset.routeId));
        });
    }

    function updateHUD() {
        const eng = window.PlatformerEngine;
        if (!eng) return;
        const curId = eng.state.currentZoneId;

        document.querySelectorAll("[data-route-id]").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.routeId === curId);
        });
    }

    // ========================================================================
    // EDITORIAL CLASSIC VIEW
    // ========================================================================
    function mountTerminal(containerEl) {
        if (!containerEl) return;
        containerEl.innerHTML = `
            <div class="terminal-shell h-[260px]">
                <div class="terminal-topbar">
                    <span class="font-mono text-[11px] text-gray-400">akassharjun@melbourne: ~</span>
                    <button type="button" id="close-classic-term" class="ml-auto font-mono text-[11px] text-gray-500 hover:text-white cursor-pointer">close</button>
                </div>
                <div class="terminal-output" data-term-out></div>
                <div class="terminal-input-row">
                    <span class="font-mono text-xs text-[#8be9a8] font-semibold">~$</span>
                    <input type="text" class="terminal-input" data-term-in autocomplete="off" spellcheck="false" placeholder="help, work, projects, ntewiz, zara, cv, play..." aria-label="Portfolio terminal input">
                </div>
            </div>
        `;

        const out = containerEl.querySelector("[data-term-out]");
        const input = containerEl.querySelector("[data-term-in]");
        const history = [];
        let hIdx = -1;
        const allProjects = [...D.projectsSection.featured, ...D.projectsSection.research, ...D.projectsSection.more];
        const cmds = ["help", "about", "skills", "work", "projects", "ntewiz", "zara", "education", "publications", "community", "contact", "cv", "play", "clear"];

        function printLine(html) {
            const div = document.createElement("div");
            div.className = "mb-1.5 whitespace-pre-wrap break-words";
            div.innerHTML = html;
            out.appendChild(div);
            out.scrollTop = out.scrollHeight;
        }

        function welcome() {
            printLine(`<span class="text-white">akassharjun.com</span>: type <span class="text-white">help</span>, <span class="text-white">cv</span>, or <span class="text-white">play</span>.`);
        }

        function run(raw) {
            const trimmed = raw.trim();
            if (!trimmed) return;
            history.push(trimmed);
            hIdx = history.length;
            printLine(`<span class="text-gray-500">~$</span> <span class="text-white">${esc(trimmed)}</span>`);
            const cmd = trimmed.toLowerCase().split(/\s+/)[0];
            switch (cmd) {
                case "help": printLine(`Commands: ${cmds.join(", ")}`); break;
                case "about": printLine(`${esc(D.profile.name)} (${esc(D.hero.metaLine)})`); break;
                case "skills": printLine(D.skills.map((g) => `<span class="text-white">${esc(g.category)}:</span> ${esc(g.plainText)}`).join("\n")); break;
                case "work": printLine(D.experienceSection.roles.map((e) => `[${esc(e.period)}] <span class="text-white">${esc(e.role)}</span>, ${esc(e.company)}`).join("\n")); break;
                case "projects": printLine(allProjects.map((p) => `- <span class="text-white">${esc(p.name)}</span>${p.badge ? ` (${esc(p.badge)})` : ""}`).join("\n")); break;
                case "ntewiz": printLine(`I built and maintain ntewiz so players can track their progress and import game history from screenshots or recordings. It gets 5,700 monthly visitors and 22,000 page views.`); break;
                case "zara": printLine(`ZARA was my master's capstone at UniMelb. Our team of 11 built a tool that drafts news articles from research papers for Dr. James Quach and Dr. Kieran Hymes, both at CSIRO. I led the backend work.`); break;
                case "education": printLine(D.educationSection.degrees.map((ed) => `<span class="text-white">${esc(ed.degree)}</span>, ${esc(ed.institution)} (${esc(ed.badge)})`).join("\n")); break;
                case "publications": printLine(`${esc(D.educationSection.publication.title)} (<a href="${D.educationSection.publication.url}" target="_blank" rel="noopener">IEEE Xplore</a>)`); break;
                case "community": printLine(D.communitySection.items.map((c) => `- <span class="text-white">${esc(c.role)}</span>, ${esc(c.org)} (${esc(c.period)})`).join("\n")); break;
                case "contact": printLine(`Email: <a href="mailto:${D.profile.links.email}">${D.profile.links.email}</a>\nLinkedIn: <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener">linkedin.com/in/akassharjun</a>\nGitHub: <a href="${D.profile.links.github}" target="_blank" rel="noopener">github.com/akassharjun</a>`); break;
                case "cv": window.open(D.profile.links.cv, "_blank", "noopener"); printLine("Opened CV PDF."); break;
                case "play": setMode("platformer"); break;
                case "clear": out.innerHTML = ""; welcome(); break;
                default: printLine(`<span class="text-red-400">command not found: ${esc(cmd)}</span>`);
            }
        }

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") { e.preventDefault(); run(input.value); input.value = ""; }
            else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) { hIdx--; input.value = history[hIdx]; } }
            else if (e.key === "ArrowDown") { e.preventDefault(); if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; } else { hIdx = history.length; input.value = ""; } }
        });
        out.addEventListener("click", () => input.focus());
        containerEl.querySelector("#close-classic-term")?.addEventListener("click", () => {
            containerEl.classList.add("is-hidden");
        });
        welcome();
    }

    function hydrateClassicView() {
        const el = (id) => document.getElementById(id);
        const H = D.hero;
        const EX = D.experienceSection;
        const ED = D.educationSection;
        const PR = D.projectsSection;
        const CM = D.communitySection;
        const CT = D.contactSection;

        if (el("classic-hero-lead")) el("classic-hero-lead").innerHTML = H.leadHtml;
        if (el("classic-hero-meta")) el("classic-hero-meta").textContent = H.metaLine;

        if (el("classic-skills-container")) {
            el("classic-skills-container").innerHTML = D.skills.map((cat) => `
                <div class="cv-matrix-row">
                    <div class="font-mono text-xs text-gray-400 pt-0.5">${esc(cat.category)}</div>
                    <div class="text-sm text-gray-200 leading-relaxed">${esc(cat.plainText)}</div>
                </div>
            `).join("");
        }

        const renderTimeline = (roles) => roles.map((r) => `
            <div class="cv-timeline-row">
                <div class="font-mono text-xs text-gray-500 pt-1">
                    <div>${esc(r.period)}</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">${esc(r.location)}</div>
                </div>
                <div>
                    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <h3 class="font-display text-base font-semibold text-[#f3f4f6]">${esc(r.role)}</h3>
                        <span class="text-sm text-gray-400">${esc(r.company)}</span>
                    </div>
                    <p class="text-sm text-gray-300 leading-relaxed mt-2">${r.pitchHtml}</p>
                    <p class="font-mono text-[11px] text-gray-500 mt-2.5">${r.tags.map(esc).join(", ")}</p>
                </div>
            </div>
        `).join("");

        if (el("classic-work-container")) {
            const curr = EX.roles.filter((r) => r.group === "current");
            const prior = EX.roles.filter((r) => r.group === "prior");
            el("classic-work-container").innerHTML = `
                <div class="mb-10">
                    <h3 class="font-mono text-xs text-[#8be9a8] mb-3">Current roles</h3>
                    <div class="border-t border-white/[0.06]">${renderTimeline(curr)}</div>
                </div>
                <div>
                    <h3 class="font-mono text-xs text-gray-400 mb-3">Previous roles</h3>
                    <div class="border-t border-white/[0.06]">${renderTimeline(prior)}</div>
                </div>
            `;
        }

        if (el("classic-education-container")) {
            const pub = ED.publication;
            el("classic-education-container").innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    ${ED.degrees.map((deg) => `
                        <div class="cv-subtle-card">
                            <div class="font-mono text-[11px] text-gray-500">${esc(deg.period)} · ${esc(deg.badge)}</div>
                            <h3 class="font-display text-base font-semibold text-[#f3f4f6] mt-1">${esc(deg.degree)}</h3>
                            <p class="text-xs text-gray-400 mt-0.5">${esc(deg.institution)}, ${esc(deg.location)}</p>
                            <p class="text-sm text-gray-300 leading-relaxed mt-2.5">${deg.pitchHtml}</p>
                        </div>
                    `).join("")}
                </div>
                <div class="cv-subtle-card flex flex-wrap items-center justify-between gap-4">
                    <div class="max-w-2xl">
                        <div class="font-mono text-[11px] text-gray-500">${esc(pub.badge)}</div>
                        <h3 class="font-display text-sm sm:text-base font-medium text-[#f3f4f6] mt-1">${esc(pub.title)}</h3>
                        <p class="text-xs text-gray-400 mt-1">${pub.pitchHtml}</p>
                    </div>
                    <a href="${pub.url}" target="_blank" rel="noopener noreferrer" class="cv-link font-mono text-xs flex-shrink-0">Read IEEE paper</a>
                </div>
            `;
        }

        if (el("classic-projects-container")) {
            const allProjects = [...PR.featured, ...PR.research, ...PR.more];
            el("classic-projects-container").innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${allProjects.map((p) => `
                        <div class="cv-subtle-card flex flex-col justify-between">
                            <div>
                                <div class="flex items-baseline justify-between gap-2 mb-1.5">
                                    ${p.badge ? `<span class="font-mono text-[11px]" style="color:${p.badgeColor || "#94a3b8"}">${esc(p.badge)}</span>` : `<span></span>`}
                                    <span class="font-mono text-[11px] text-gray-500">${esc(p.period)}</span>
                                </div>
                                <h3 class="font-display text-base font-semibold text-[#f3f4f6] mb-2">${esc(p.name)}</h3>
                                <p class="text-sm text-gray-300 leading-relaxed mb-4">${p.pitchHtml}</p>
                            </div>
                            <div class="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                                <span class="font-mono text-[11px] text-gray-500">${p.tags.map(esc).join(", ")}</span>
                                ${p.links && p.links.length ? `
                                    <div class="flex items-center gap-3">
                                        ${p.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="cv-link font-mono text-xs">${esc(l.label)}</a>`).join("")}
                                    </div>
                                ` : ""}
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        }

        if (el("classic-community-container")) {
            el("classic-community-container").innerHTML = `
                <div class="border-t border-white/[0.06]">
                    ${CM.items.map((item) => `
                        <div class="cv-timeline-row py-3.5">
                            <div class="font-mono text-xs text-gray-500 pt-0.5">${esc(item.period)}</div>
                            <div>
                                <span class="font-display text-sm font-semibold text-[#f3f4f6]">${esc(item.role)}</span>
                                <span class="text-sm text-gray-400"> · ${esc(item.org)}</span>
                                <p class="text-sm text-gray-300 mt-1">${item.pitchHtml}</p>
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        }

        if (el("classic-contact-container")) {
            el("classic-contact-container").innerHTML = `
                <p class="text-base text-gray-300 leading-relaxed max-w-2xl mb-4">${CT.leadHtml}</p>
                <p class="font-mono text-xs text-gray-500 mb-6">${esc(CT.metaLine)}</p>
                <div class="flex flex-wrap items-center gap-5 font-mono text-xs">
                    <a href="mailto:${D.profile.links.email}" class="cv-link font-semibold">${esc(D.profile.links.email)}</a>
                    <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener noreferrer" class="cv-link">LinkedIn</a>
                    <a href="${D.profile.links.github}" target="_blank" rel="noopener noreferrer" class="cv-link">GitHub</a>
                    <a href="${D.profile.links.cv}" target="_blank" rel="noopener noreferrer" class="cv-link">Download CV (PDF)</a>
                </div>
            `;
        }

        mountTerminal(el("classic-terminal-drawer"));

        const yr = el("visual-year");
        if (yr) yr.textContent = new Date().getFullYear();
        refreshIcons();
    }

    // ========================================================================
    // MODE SWITCHING
    // ========================================================================
    function setMode(mode, { updateHash = false, scrollTargetId = null } = {}) {
        const prevMode = currentMode;
        if (prevMode === "classic" && mode === "platformer") {
            classicScrollY = window.scrollY;
        } else if (prevMode === "platformer" && mode === "classic") {
            platformerScrollY = window.scrollY;
        }
        currentMode = mode;

        const platEl = document.getElementById("platformer-view");
        const classicEl = document.getElementById("classic-view");
        const classicNav = document.getElementById("classic-nav-links");
        const toggleBtn = document.getElementById("mode-toggle-btn");

        if (mode === "platformer") {
            platEl.classList.remove("is-hidden");
            classicEl.classList.add("is-hidden");
            if (classicNav) classicNav.classList.add("is-hidden");
            document.body.classList.add("platformer-active");
            document.body.classList.remove("classic-active");
            if (toggleBtn) toggleBtn.innerHTML = `<i data-lucide="file-text" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Classic View</span><span class="sm:hidden">Classic</span>`;
            window.scrollTo({ top: platformerScrollY, behavior: "instant" });
            window.PlatformerEngine.setActive(true);
            if (updateHash && window.location.hash) {
                history.replaceState(null, "", window.location.pathname + window.location.search);
            }
            document.getElementById("platformer-canvas")?.focus({ preventScroll: true });
        } else {
            platEl.classList.add("is-hidden");
            classicEl.classList.remove("is-hidden");
            if (classicNav) classicNav.classList.remove("is-hidden");
            document.body.classList.remove("platformer-active");
            document.body.classList.add("classic-active");
            if (toggleBtn) toggleBtn.innerHTML = `<i data-lucide="gamepad-2" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Interactive</span><span class="sm:hidden">Interactive</span>`;
            window.PlatformerEngine.setActive(false);
            if (updateHash && !CLASSIC_HASHES.has(window.location.hash)) {
                history.replaceState(null, "", "#classic");
            }
            if (scrollTargetId) {
                requestAnimationFrame(() => {
                    const target = document.getElementById(scrollTargetId);
                    if (target) target.scrollIntoView({ behavior: "instant" });
                });
            } else {
                window.scrollTo({ top: classicScrollY, behavior: "instant" });
            }
            document.getElementById("classic-main")?.focus({ preventScroll: true });
        }
        refreshIcons();
    }

    function toggleMode() {
        setMode(currentMode === "platformer" ? "classic" : "platformer", { updateHash: true });
    }

    function applyHashRoute() {
        const hash = window.location.hash;
        if (CLASSIC_HASHES.has(hash)) {
            const targetId = hash === "#classic" ? null : hash.slice(1);
            setMode("classic", { scrollTargetId: targetId });
        } else {
            setMode("platformer");
            if (hash.startsWith("#zone=")) {
                window.PlatformerEngine.warpToZone(hash.replace("#zone=", ""), true);
            }
        }
    }

    function syncSoundButton() {
        const btn = document.getElementById("sound-toggle-btn");
        if (!btn) return;
        const on = window.SoundFX.isEnabled();
        btn.setAttribute("aria-pressed", String(on));
        btn.innerHTML = on
            ? `<i data-lucide="volume-2" class="w-3.5 h-3.5"></i><span class="hidden md:inline">SFX</span>`
            : `<i data-lucide="volume-x" class="w-3.5 h-3.5 text-gray-500"></i><span class="hidden md:inline text-gray-500">Muted</span>`;
        refreshIcons();
    }

    function init() {
        buildWorldSkyLayer();
        buildRouteBar();
        hydrateClassicView();

        document.getElementById("brand-home-link")?.addEventListener("click", (e) => {
            e.preventDefault();
            if (currentMode === "platformer") {
                window.PlatformerEngine.warpToZone("about", false);
            } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        });

        document.getElementById("mode-toggle-btn")?.addEventListener("click", toggleMode);
        document.getElementById("launch-plat-from-classic")?.addEventListener("click", () => setMode("platformer", { updateHash: true }));

        document.getElementById("toggle-classic-term")?.addEventListener("click", () => {
            const drawer = document.getElementById("classic-terminal-drawer");
            if (!drawer) return;
            drawer.classList.toggle("is-hidden");
            if (!drawer.classList.contains("is-hidden")) {
                drawer.querySelector("input")?.focus();
            }
        });

        document.getElementById("sound-toggle-btn")?.addEventListener("click", () => {
            window.SoundFX.toggle();
            syncSoundButton();
        });
        syncSoundButton();

        window.addEventListener("hashchange", applyHashRoute);
        applyHashRoute();
        updateHUD();
    }

    return {
        init,
        setMode,
        toggleMode,
        pulseCard,
        updateHUD
    };
})();

document.addEventListener("DOMContentLoaded", () => {
    window.PlatformerEngine.init();
    window.PortfolioUI.init();
});
