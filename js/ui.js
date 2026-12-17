// ============================================================================
// Portfolio UI Controller — Blended World-Space Storytelling,
// Interactive 14/14 Collectibles Drawer, Platform-to-Card Resonance &
// Codex-Designed Editorial Classic View
// ============================================================================

window.PortfolioUI = (function () {
    const D = window.PORTFOLIO_DATA;
    const LEVEL = D.platformer;
    let currentMode = "platformer";
    let classicScrollY = 0;
    let resonanceTimers = new Map();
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
                        span.textContent = "Copied!";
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

    // Pulse the matching sky card when player lands on a linked platform!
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

    function renderRoleCard(job, accentClass = "border-t-orange-400/60", compact = false) {
        return `
            <div class="world-glass ${compact ? "p-4" : "p-5"} border-t-2 ${accentClass} flex flex-col justify-between h-full" data-card-id="${esc(job.id)}">
                <div>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span class="font-mono text-[11px] text-orange-300 tracking-wide">${esc(job.period)}</span>
                        ${job.badge ? `<span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-orange-400/10 text-orange-300 border border-orange-400/30">${esc(job.badge)}</span>` : ""}
                    </div>
                    <h3 class="font-display ${compact ? "text-base" : "text-lg"} font-bold text-white leading-snug">${esc(job.role)}</h3>
                    <p class="font-mono text-xs text-gray-400 mt-1 mb-2.5">${esc(job.company)} <span class="text-gray-600">&middot; ${esc(job.location)}</span></p>
                    <p class="${compact ? "text-[13px]" : "text-[13.5px] sm:text-sm"} text-gray-300 leading-relaxed mb-3.5">${job.pitchHtml}</p>
                </div>
                <div class="flex flex-wrap gap-1.5 pt-2.5 border-t border-white/[0.06]">
                    ${job.tags.map((t) => `<span class="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] font-mono text-[10.5px] text-gray-300">${esc(t)}</span>`).join("")}
                </div>
            </div>
        `;
    }

    function renderProjectCard(p) {
        return `
            <div class="world-glass p-4 sm:p-5 flex flex-col justify-between h-full" data-card-id="${esc(p.id)}">
                <div>
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold border" style="color:${p.badgeColor}; border-color:${p.badgeColor}55; background:${p.badgeColor}14">${esc(p.badge)}</span>
                        ${p.period ? `<span class="font-mono text-[10.5px] text-gray-500">${esc(p.period)}</span>` : ""}
                    </div>
                    <h3 class="font-display text-base sm:text-lg font-bold text-white leading-snug mb-2">${esc(p.name)}</h3>
                    <p class="text-[13px] text-gray-300 leading-relaxed mb-3.5">${p.pitchHtml}</p>
                </div>
                <div class="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap gap-1.5">
                        ${p.tags.map((t) => `<span class="px-2 py-0.5 rounded bg-white/[0.04] font-mono text-[10.5px] text-gray-400">${esc(t)}</span>`).join("")}
                    </div>
                    ${p.links && p.links.length ? `
                        <div class="flex items-center gap-3">
                            ${p.links.map((l) => `
                                <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="font-mono text-xs text-amber-300 hover:text-white transition-colors">
                                    ${esc(l.label)} ↗
                                </a>
                            `).join("")}
                        </div>
                    ` : ""}
                </div>
            </div>
        `;
    }

    // ========================================================================
    // WORLD-SPACE SKY LAYER (7 Stops, No Start/End Chips, Grouped Prior Work,
    // UniMelb & UoW Crests, Dedicated Community Section, Honest 7 Projects)
    // ========================================================================
    function buildWorldSkyLayer() {
        const layer = document.getElementById("world-layer");
        if (!layer) return;
        layer.style.width = `${LEVEL.worldWidth}px`;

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
            <!-- ==================== 01 // START (CLEAN, NO CHIPS!) ==================== -->
            <div class="world-block" data-world-x="140" data-world-w="820" style="left:140px; width:min(820px, 88vw);">
                <p class="font-mono text-[11px] text-[#39ff14] tracking-widest uppercase mb-3">${esc(H.kicker)}</p>
                <h1 class="world-hero-title mb-3">
                    ${esc(H.headlinePrefix)} <span class="shine-green">${esc(H.headlineShine)}</span>
                </h1>
                <p class="world-lead max-w-2xl mb-4">${H.leadHtml}</p>
                <p class="font-mono text-xs text-gray-400 mb-6">${esc(H.metaLine)}</p>
                <div class="flex flex-wrap items-center gap-3">
                    <a href="${D.profile.links.cv}" target="_blank" rel="noopener noreferrer"
                        class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#39ff14] text-black font-mono text-xs font-bold hover:bg-white transition-colors">
                        <i data-lucide="download" class="w-3.5 h-3.5"></i> Download CV
                    </a>
                    <a href="${D.profile.links.github}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2">
                        <i data-lucide="github" class="w-3.5 h-3.5"></i> GitHub
                    </a>
                    <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2 hover:border-sky-400/60">
                        <i data-lucide="linkedin" class="w-3.5 h-3.5 text-sky-400"></i> LinkedIn
                    </a>
                    <button type="button" id="start-run-btn" class="nav-pill nav-pill-primary py-2">
                        <span>Start Run</span> <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </div>

            <!-- ==================== 02 // STACK ==================== -->
            <div class="world-block" data-world-x="1260" data-world-w="940" style="left:1260px; width:min(940px, 90vw);">
                <p class="font-mono text-[11px] text-sky-400 tracking-widest uppercase mb-2">${esc(SK.kicker)}</p>
                <h2 class="world-section-title mb-2">
                    ${esc(SK.headlinePrefix)} <span class="shine-cyan">${esc(SK.headlineShine)}</span>
                </h2>
                <p class="world-lead max-w-2xl mb-5">${SK.leadHtml}</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    ${D.skills.map((cat) => `
                        <div class="world-glass px-4 py-3.5" data-card-id="${esc(cat.id)}">
                            <div class="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider mb-2.5" style="color:${cat.color}">
                                <i data-lucide="${esc(cat.icon)}" class="w-3.5 h-3.5"></i>
                                <span>${esc(cat.category)}</span>
                            </div>
                            <div class="flex flex-wrap gap-1.5">
                                ${cat.items.map((i) => `
                                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.07] font-mono text-xs text-gray-200">
                                        <i class="${esc(i.devicon)} text-sm" ${i.color ? `style="color:${i.color}"` : ""}></i>
                                        ${esc(i.name)}
                                    </span>
                                `).join("")}
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>

            <!-- ==================== 03A // EXPERIENCE: MELBOURNE ==================== -->
            <div class="world-block" data-world-x="2560" data-world-w="960" style="left:2560px; width:min(960px, 90vw);">
                <p class="font-mono text-[11px] text-orange-400 tracking-widest uppercase mb-2">${esc(EX.currentKicker)}</p>
                <h2 class="world-section-title mb-2">
                    ${esc(EX.currentHeadlinePrefix)} <span class="shine-orange">${esc(EX.currentHeadlineShine)}</span>
                </h2>
                <p class="world-lead max-w-2xl mb-5">${EX.currentLeadHtml}</p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    ${currentRoles.map((r, idx) => renderRoleCard(r, idx === 0 ? "border-t-orange-400" : "border-t-amber-300")).join("")}
                </div>
            </div>

            <!-- ==================== 03B // PRIOR WORK EXPERIENCE (CIRCLES + THINKSMART, 2-COL) ==================== -->
            <div class="world-block" data-world-x="3840" data-world-w="960" style="left:3840px; width:min(960px, 90vw);">
                <p class="font-mono text-[11px] text-orange-400/90 tracking-widest uppercase mb-2">${esc(EX.priorKicker)}</p>
                <h2 class="world-section-title mb-2">
                    ${esc(EX.priorHeadlinePrefix)} <span class="shine-orange">${esc(EX.priorHeadlineShine)}</span>
                </h2>
                <p class="world-lead max-w-2xl mb-5">${EX.priorLeadHtml}</p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    ${priorRoles.map((r, idx) => renderRoleCard(r, idx === 0 ? "border-t-orange-400/80" : "border-t-amber-300/80")).join("")}
                </div>
            </div>

            <!-- ==================== 04 // EDUCATION & RESEARCH (CLEAN, NO LOGOS) ==================== -->
            <div class="world-block" data-world-x="5140" data-world-w="980" style="left:5140px; width:min(980px, 90vw);">
                <p class="font-mono text-[11px] text-violet-400 tracking-widest uppercase mb-2">${esc(ED.kicker)}</p>
                <h2 class="world-section-title mb-2">
                    ${esc(ED.headlinePrefix)} <span class="shine-violet">${esc(ED.headlineShine)}</span>
                </h2>
                <p class="world-lead max-w-2xl mb-4">${ED.leadHtml}</p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3.5">
                    ${ED.degrees.map((deg, idx) => `
                        <div class="world-glass p-5 border-t-2 ${idx === 0 ? "border-t-violet-400" : "border-t-indigo-400/70"}" data-card-id="${esc(deg.id)}">
                            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                                <span class="font-mono text-[11px] text-violet-300">${esc(deg.period)}</span>
                                <span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-violet-400/10 text-violet-200 border border-violet-400/30">${esc(deg.badge)}</span>
                            </div>
                            <h3 class="font-display text-base sm:text-lg font-bold text-white leading-snug">${esc(deg.degree)}</h3>
                            <p class="font-mono text-xs text-gray-400 mt-1 mb-2.5">${esc(deg.institution)} <span class="text-gray-600">&middot; ${esc(deg.location)}</span></p>
                            <p class="text-[13.5px] text-gray-300 leading-relaxed">${deg.pitchHtml}</p>
                        </div>
                    `).join("")}
                </div>
                <div class="world-glass px-5 py-3.5 border-l-2 border-l-cyan-400 flex flex-wrap items-center justify-between gap-3" data-card-id="${esc(ED.publication.id)}">
                    <div class="min-w-0 flex-1">
                        <div class="inline-flex items-center gap-2 font-mono text-[10.5px] text-cyan-300 uppercase tracking-wider mb-0.5">
                            <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                            <span>${esc(ED.publication.badge)}</span>
                        </div>
                        <p class="text-sm text-white font-semibold truncate">${esc(ED.publication.title)}</p>
                        <p class="text-xs text-gray-400 mt-0.5">${ED.publication.pitchHtml}</p>
                    </div>
                    <a href="${ED.publication.url}" target="_blank" rel="noopener noreferrer"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/40 font-mono text-xs text-cyan-300 hover:bg-cyan-400 hover:text-black transition-colors flex-shrink-0">
                        <span>Read Paper</span> <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                    </a>
                </div>
            </div>

            <!-- ==================== 05A // PROJECTS: 2 FEATURED CARDS ==================== -->
            <div class="world-block" data-world-x="6460" data-world-w="960" style="left:6460px; width:min(960px, 90vw);">
                <p class="font-mono text-[11px] text-amber-400 tracking-widest uppercase mb-2">${esc(PR.kicker)} &middot; RECENT</p>
                <h2 class="world-section-title mb-2">
                    ${esc(PR.headlinePrefix)} <span class="shine-gold">${esc(PR.headlineShine)}</span>
                </h2>
                <p class="world-lead max-w-2xl mb-5">${PR.leadHtml}</p>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    ${PR.featured.map((p) => renderProjectCard(p)).join("")}
                </div>
            </div>

            <!-- ==================== 05B // PROJECTS: 2 RESEARCH & OPEN SOURCE CARDS ==================== -->
            <div class="world-block" data-world-x="7740" data-world-w="940" style="left:7740px; width:min(940px, 90vw);">
                <p class="font-mono text-[11px] text-amber-400/90 tracking-widest uppercase mb-2">${esc(PR.group2Kicker)}</p>
                <h2 class="world-section-title mb-5">
                    ${esc(PR.group2HeadlinePrefix)} <span class="shine-gold">${esc(PR.group2HeadlineShine)}</span>
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    ${PR.research.map((p) => renderProjectCard(p)).join("")}
                </div>
            </div>

            <!-- ==================== 05C // PROJECTS: OPEN SOURCE & MORE ==================== -->
            <div class="world-block" data-world-x="9000" data-world-w="980" style="left:9000px; width:min(980px, 90vw);">
                <p class="font-mono text-[11px] text-amber-400/90 tracking-widest uppercase mb-2">${esc(PR.group3Kicker)}</p>
                <h2 class="world-section-title mb-5">
                    ${esc(PR.group3HeadlinePrefix)} <span class="shine-gold">${esc(PR.group3HeadlineShine)}</span>
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
                    ${PR.more.map((p) => renderProjectCard(p)).join("")}
                </div>
            </div>

            <!-- ==================== 06 // COMMUNITY ==================== -->
            <div class="world-block" data-world-x="10300" data-world-w="880" style="left:10300px; width:min(880px, 90vw);">
                <p class="font-mono text-[11px] text-teal-400 tracking-widest uppercase mb-2">${esc(CM.kicker)}</p>
                <h2 class="world-section-title mb-2">
                    ${esc(CM.headlinePrefix)} <span class="shine-teal">${esc(CM.headlineShine)}</span>
                </h2>
                <p class="world-lead max-w-2xl mb-4">${CM.leadHtml}</p>
                <div class="world-glass divide-y divide-white/[0.06] overflow-hidden">
                    ${CM.items.map((item) => `
                        <div class="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4" data-card-id="${esc(item.id)}">
                            <div class="min-w-0">
                                <span class="font-display text-sm font-semibold text-white">${esc(item.role)}</span>
                                <span class="font-mono text-xs text-teal-300"> &middot; ${esc(item.org)}</span>
                                <p class="text-xs text-gray-400 mt-0.5">${item.pitchHtml}</p>
                            </div>
                            <span class="font-mono text-[11px] text-gray-500 flex-shrink-0">${esc(item.period)}</span>
                        </div>
                    `).join("")}
                </div>
            </div>

            <!-- ==================== 07 // CONTACT / FINISH ==================== -->
            <div class="world-block" data-world-x="11480" data-world-w="780" style="left:11480px; width:min(780px, 88vw);">
                <p class="font-mono text-[11px] text-pink-400 tracking-widest uppercase mb-3">${esc(CT.kicker)}</p>
                <h2 class="world-hero-title mb-3">
                    ${esc(CT.headlinePrefix)} <span class="shine-pink">${esc(CT.headlineShine)}</span>
                </h2>
                <p class="world-lead max-w-xl mb-4">${CT.leadHtml}</p>
                <p class="font-mono text-xs text-gray-400 mb-6">${esc(CT.metaLine)}</p>
                <div class="flex flex-wrap items-center gap-3">
                    <a href="mailto:${D.profile.links.email}" class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-pink-400 text-black font-mono text-xs font-bold hover:bg-white transition-colors">
                        <i data-lucide="mail" class="w-3.5 h-3.5"></i> Email Me
                    </a>
                    <button type="button" data-copy-email class="nav-pill py-2">
                        <i data-lucide="copy" class="w-3.5 h-3.5"></i> <span>Copy Email</span>
                    </button>
                    <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2 hover:border-sky-400/60">
                        <i data-lucide="linkedin" class="w-3.5 h-3.5 text-sky-400"></i> LinkedIn
                    </a>
                    <a href="${D.profile.links.github}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2">
                        <i data-lucide="github" class="w-3.5 h-3.5"></i> GitHub
                    </a>
                    <a href="${D.profile.links.cv}" target="_blank" rel="noopener noreferrer" class="nav-pill py-2 border-pink-400/40 text-pink-300 hover:bg-pink-400/15">
                        <i data-lucide="file-text" class="w-3.5 h-3.5"></i> Download CV
                    </a>
                </div>
            </div>
        `;

        wireCopyButtons(layer);
        layer.querySelector("#start-run-btn")?.addEventListener("click", () => {
            window.PlatformerEngine.startFreshRun();
        });
        layer.querySelectorAll("[data-go-zone]").forEach((btn) => {
            btn.addEventListener("click", () => window.PlatformerEngine.warpToZone(btn.dataset.goZone));
        });
        // Pan camera to bring keyboard-focused world links cleanly into view
        layer.addEventListener("focusin", (e) => {
            const blk = e.target && e.target.closest ? e.target.closest("[data-world-x]") : null;
            if (blk) {
                window.PlatformerEngine.focusCameraOnX(parseFloat(blk.dataset.worldX) || 0);
            }
        });
        refreshIcons();
        window.PlatformerEngine.refreshWorldBlocks();
    }

    function showOrbPill(text, highlight = false) {
        const pill = document.getElementById("orb-toast");
        if (!pill) return;
        pill.innerHTML = `<span class="w-2 h-2 rounded-full ${highlight ? "bg-yellow-400" : "bg-[#8be9a8]"}"></span><span>${esc(text)}</span>`;
        if (window.gsap) {
            window.gsap.killTweensOf(pill);
            window.gsap.fromTo(pill, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" });
            window.gsap.to(pill, { opacity: 0, y: -6, delay: highlight ? 2.4 : 1.5, duration: 0.3 });
        } else {
            pill.style.opacity = "1";
            setTimeout(() => { pill.style.opacity = "0"; }, 1800);
        }
    }

    function buildRouteBar() {
        const bar = document.getElementById("route-bar");
        if (!bar) return;
        bar.innerHTML = LEVEL.zones.map((z) => `
            <button type="button" class="route-stop" data-route-id="${z.id}" style="--stop-accent:${z.accent}">
                <span class="route-dot"></span>
                <span class="hidden sm:inline text-gray-500">${z.index}</span>
                <span>${esc(z.label)}</span>
            </button>
        `).join("");

        bar.querySelectorAll("[data-route-id]").forEach((btn) => {
            btn.addEventListener("click", () => window.PlatformerEngine.warpToZone(btn.dataset.routeId));
        });
    }

    // ========================================================================
    // INTERACTIVE 14/14 RUN & COLLECTIBLES POPOVER
    // ========================================================================
    function renderRunPopover(preserveFocus = false) {
        const pop = document.getElementById("run-popover");
        if (!pop || pop.classList.contains("is-hidden")) return;
        const focusedId = preserveFocus && document.activeElement && pop.contains(document.activeElement) ? document.activeElement.id : null;
        const eng = window.PlatformerEngine;
        const prog = eng.state.progress;
        const allCollected = prog.collectedOrbs.length >= LEVEL.orbs.length;
        const bestStr = prog.bestTimeMs ? `${(prog.bestTimeMs / 1000).toFixed(1)}s` : "—";

        pop.innerHTML = `
            <div class="flex items-center justify-between mb-3">
                <div>
                    <p class="font-mono text-xs font-bold text-white">Platformer Run Nodes</p>
                    <p class="font-mono text-[10.5px] text-gray-400">Jump onto platforms to gather all ${LEVEL.orbs.length} nodes</p>
                </div>
                <span class="font-mono text-xs font-bold ${allCollected ? "text-yellow-300" : "text-[#8be9a8]"}">${prog.collectedOrbs.length}/${LEVEL.orbs.length}</span>
            </div>

            <div class="grid grid-cols-2 gap-1.5 mb-3 max-h-[175px] overflow-y-auto pr-1">
                ${LEVEL.orbs.map((o) => {
                    const got = prog.collectedOrbs.includes(o.id);
                    return `
                        <div class="flex items-center gap-1.5 px-2 py-1 rounded-md border font-mono text-[10.5px] ${got ? "bg-[#8be9a8]/10 border-[#8be9a8]/35 text-white" : "bg-white/[0.02] border-white/[0.06] text-gray-400"}">
                            <span class="w-1.5 h-1.5 rounded-full ${got ? "bg-[#8be9a8]" : "bg-gray-600"}"></span>
                            <span class="truncate">${esc(o.tag)}</span>
                        </div>
                    `;
                }).join("")}
            </div>

            <div class="flex items-center justify-between text-[11px] font-mono text-gray-400 py-2 border-t border-white/[0.07]">
                <span>Best Unwarped Run</span>
                <span class="text-white font-semibold">${bestStr}</span>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/[0.07]">
                ${allCollected ? `
                    <button type="button" id="toggle-gold-btn" class="px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${prog.goldTrail ? "bg-yellow-400/20 border-yellow-400 text-yellow-300" : "bg-white/[0.04] border-white/15 text-gray-300"}">
                        ${prog.goldTrail ? "★ Gold Trail: ON" : "★ Gold Trail: OFF"}
                    </button>
                ` : `<span class="font-mono text-[10.5px] text-gray-400">Collect 14/14 to unlock Gold Trail</span>`}
                <button type="button" id="reset-run-btn" class="px-2.5 py-1.5 rounded-lg border border-white/10 font-mono text-[10.5px] text-gray-300 hover:text-white hover:border-white/30 cursor-pointer">
                    Reset Run
                </button>
            </div>
        `;

        pop.querySelector("#toggle-gold-btn")?.addEventListener("click", () => {
            window.PlatformerEngine.toggleGoldTrail();
            renderRunPopover(true);
        });
        pop.querySelector("#reset-run-btn")?.addEventListener("click", () => {
            window.PlatformerEngine.resetRun();
            renderRunPopover(true);
        });
        if (focusedId) {
            pop.querySelector(`#${focusedId}`)?.focus({ preventScroll: true });
        }
    }

    function updateHUD() {
        const eng = window.PlatformerEngine;
        if (!eng) return;
        const prog = eng.state.progress;
        const curId = eng.state.currentZoneId;
        const allCollected = prog.collectedOrbs.length >= LEVEL.orbs.length;

        const orbCountEl = document.getElementById("hud-orb-count");
        if (orbCountEl) orbCountEl.textContent = `${prog.collectedOrbs.length}/${LEVEL.orbs.length}`;

        const badgeBtn = document.getElementById("nav-orb-badge");
        if (badgeBtn) badgeBtn.classList.toggle("nav-pill-gold", allCollected && prog.goldTrail);

        document.querySelectorAll("[data-route-id]").forEach((btn) => {
            const id = btn.dataset.routeId;
            btn.classList.toggle("active", id === curId);
            btn.classList.toggle("visited", prog.visitedZones.includes(id));
        });

        renderRunPopover(true);
    }

    // ========================================================================
    // CODEX-DESIGNED EDITORIAL CLASSIC VIEW (Clean, Restrained, Linear-Grade)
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
                    <input type="text" class="terminal-input" data-term-in autocomplete="off" spellcheck="false" placeholder="help, work, projects, zara, ntewiz, cv, play..." aria-label="Portfolio terminal input">
                </div>
            </div>
        `;

        const out = containerEl.querySelector("[data-term-out]");
        const input = containerEl.querySelector("[data-term-in]");
        const history = [];
        let hIdx = -1;
        const allProjects = [...D.projectsSection.featured, ...D.projectsSection.research, ...D.projectsSection.more];
        const cmds = ["help", "about", "skills", "work", "projects", "zara", "ntewiz", "education", "publications", "community", "contact", "cv", "play", "clear"];

        function printLine(html) {
            const div = document.createElement("div");
            div.className = "mb-1.5 whitespace-pre-wrap break-words";
            div.innerHTML = html;
            out.appendChild(div);
            out.scrollTop = out.scrollHeight;
        }

        function welcome() {
            printLine(`<span class="text-white">akassharjun.github.io</span> — type <span class="text-white">help</span>, <span class="text-white">cv</span>, or <span class="text-white">play</span>.`);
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
                case "about": printLine(`${esc(D.profile.name)} — ${esc(D.hero.metaLine)}`); break;
                case "skills": printLine(D.skills.map((g) => `<span class="text-white">${esc(g.category)}:</span> ${esc(g.plainText)}`).join("\n")); break;
                case "work": printLine(D.experienceSection.roles.map((e) => `[${esc(e.period)}] <span class="text-white">${esc(e.role)}</span> — ${esc(e.company)}`).join("\n")); break;
                case "projects": printLine(allProjects.map((p) => `• <span class="text-white">${esc(p.name)}</span> (${esc(p.badge)})`).join("\n")); break;
                case "zara": printLine(`ZARA — UniMelb MSE industry capstone for client Dr. James Quach (who works at CSIRO), with Dr. Kieran Hymes. FastAPI, PostgreSQL, Redis, RBAC.`); break;
                case "ntewiz": printLine(`ntewiz (2026 · Retired) — Solo companion app reaching 5,700 monthly visitors & 22,000 page views before retirement.`); break;
                case "education": printLine(D.educationSection.degrees.map((ed) => `<span class="text-white">${esc(ed.degree)}</span> — ${esc(ed.institution)} (${esc(ed.badge)})`).join("\n")); break;
                case "publications": printLine(`${esc(D.educationSection.publication.title)} — <a href="${D.educationSection.publication.url}" target="_blank" rel="noopener">IEEE Xplore ↗</a>`); break;
                case "community": printLine(D.communitySection.items.map((c) => `• <span class="text-white">${esc(c.role)}</span>, ${esc(c.org)} (${esc(c.period)})`).join("\n")); break;
                case "contact": printLine(`Email: <a href="mailto:${D.profile.links.email}">${D.profile.links.email}</a>\nLinkedIn: <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener">linkedin.com/in/akassharjun</a>\nGitHub: <a href="${D.profile.links.github}" target="_blank" rel="noopener">github.com/akassharjun</a>`); break;
                case "cv": window.open(D.profile.links.cv, "_blank", "noopener"); printLine(`Opened CV PDF.`); break;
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

        // 01 Hero (Clean editorial, zero chips/highlight boxes!)
        if (el("classic-hero-lead")) el("classic-hero-lead").innerHTML = H.leadHtml;
        if (el("classic-hero-meta")) el("classic-hero-meta").textContent = H.metaLine;

        // 02 Skills (Compact 4-row plain-text matrix per Codex!)
        if (el("classic-skills-container")) {
            el("classic-skills-container").innerHTML = D.skills.map((cat) => `
                <div class="cv-matrix-row">
                    <div class="font-mono text-xs text-gray-400 uppercase tracking-wider pt-0.5">${esc(cat.category)}</div>
                    <div class="text-sm text-gray-200 leading-relaxed">${esc(cat.plainText)}</div>
                </div>
            `).join("");
        }

        // 03 Experience (Two clean blocks: Melbourne + Prior Work Experience, left date rail!)
        const renderTimeline = (roles) => roles.map((r) => `
            <div class="cv-timeline-row">
                <div class="font-mono text-xs text-gray-500 pt-1">
                    <div>${esc(r.period)}</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">${esc(r.location)}</div>
                </div>
                <div>
                    <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <h3 class="font-display text-base font-semibold text-[#f3f4f6]">${esc(r.role)}</h3>
                        <span class="text-sm text-gray-400">· ${esc(r.company)}</span>
                    </div>
                    <p class="text-sm text-gray-300 leading-relaxed mt-2">${r.pitchHtml}</p>
                    <p class="font-mono text-[11px] text-gray-500 mt-2.5">${r.tags.map(esc).join(" · ")}</p>
                </div>
            </div>
        `).join("");

        if (el("classic-work-container")) {
            const curr = EX.roles.filter((r) => r.group === "current");
            const prior = EX.roles.filter((r) => r.group === "prior");
            el("classic-work-container").innerHTML = `
                <div class="mb-10">
                    <h3 class="font-mono text-xs text-[#8be9a8] uppercase tracking-wider mb-3">Working in Melbourne</h3>
                    <div class="border-t border-white/[0.06]">${renderTimeline(curr)}</div>
                </div>
                <div>
                    <h3 class="font-mono text-xs text-gray-400 uppercase tracking-wider mb-3">Prior Work Experience</h3>
                    <div class="border-t border-white/[0.06]">${renderTimeline(prior)}</div>
                </div>
            `;
        }

        // 04 Education (Two matching degree cards without logos + full-width IEEE row)
        if (el("classic-education-container")) {
            const pub = ED.publication;
            el("classic-education-container").innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    ${ED.degrees.map((deg) => `
                        <div class="cv-subtle-card">
                            <div class="font-mono text-[11px] text-gray-500">${esc(deg.period)} · ${esc(deg.badge)}</div>
                            <h3 class="font-display text-base font-semibold text-[#f3f4f6] mt-1">${esc(deg.degree)}</h3>
                            <p class="text-xs text-gray-400 mt-0.5">${esc(deg.institution)} · ${esc(deg.location)}</p>
                            <p class="text-sm text-gray-300 leading-relaxed mt-2.5">${deg.pitchHtml}</p>
                        </div>
                    `).join("")}
                </div>
                <div class="cv-subtle-card flex flex-wrap items-center justify-between gap-4">
                    <div class="max-w-2xl">
                        <div class="font-mono text-[11px] text-gray-500 uppercase tracking-wider">${esc(pub.badge)}</div>
                        <h3 class="font-display text-sm sm:text-base font-medium text-[#f3f4f6] mt-1">${esc(pub.title)}</h3>
                        <p class="text-xs text-gray-400 mt-1">${pub.pitchHtml}</p>
                    </div>
                    <a href="${pub.url}" target="_blank" rel="noopener noreferrer" class="cv-link font-mono text-xs flex-shrink-0">Read IEEE Paper ↗</a>
                </div>
            `;
        }

        // 05 Projects (Clean 2-column grid of all 7 distinct, honest project cards)
        if (el("classic-projects-container")) {
            const allProjects = [...PR.featured, ...PR.research, ...PR.more];
            el("classic-projects-container").innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${allProjects.map((p) => `
                        <div class="cv-subtle-card flex flex-col justify-between">
                            <div>
                                <div class="flex items-baseline justify-between gap-2 mb-1.5">
                                    <span class="font-mono text-[10.5px] uppercase tracking-wider" style="color:${p.badgeColor}">${esc(p.badge)}</span>
                                    <span class="font-mono text-[11px] text-gray-500">${esc(p.period)}</span>
                                </div>
                                <h3 class="font-display text-base font-semibold text-[#f3f4f6] mb-2">${esc(p.name)}</h3>
                                <p class="text-sm text-gray-300 leading-relaxed mb-4">${p.pitchHtml}</p>
                            </div>
                            <div class="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
                                <span class="font-mono text-[11px] text-gray-500">${p.tags.map(esc).join(" · ")}</span>
                                ${p.links && p.links.length ? `
                                    <div class="flex items-center gap-3">
                                        ${p.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="cv-link font-mono text-xs">${esc(l.label)} ↗</a>`).join("")}
                                    </div>
                                ` : ""}
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        }

        // 06 Community (Dedicated restrained text rows!)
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

        // 07 Contact (Warm invitation, NO volunteering chips!)
        if (el("classic-contact-container")) {
            el("classic-contact-container").innerHTML = `
                <p class="text-base text-gray-300 leading-relaxed max-w-2xl mb-4">${CT.leadHtml}</p>
                <p class="font-mono text-xs text-gray-500 mb-6">${esc(CT.metaLine)}</p>
                <div class="flex flex-wrap items-center gap-5 font-mono text-xs">
                    <a href="mailto:${D.profile.links.email}" class="cv-link font-semibold">Email (${esc(D.profile.links.email)})</a>
                    <a href="${D.profile.links.linkedin}" target="_blank" rel="noopener noreferrer" class="cv-link">LinkedIn ↗</a>
                    <a href="${D.profile.links.github}" target="_blank" rel="noopener noreferrer" class="cv-link">GitHub ↗</a>
                    <a href="${D.profile.links.cv}" target="_blank" rel="noopener noreferrer" class="cv-link">Download CV (PDF) ↗</a>
                </div>
            `;
        }

        mountTerminal(el("classic-terminal-drawer"));

        const yr = el("visual-year");
        if (yr) yr.textContent = new Date().getFullYear();
        refreshIcons();
    }

    // ========================================================================
    // MODE SWITCHING (Preserves scroll, manages focus, syncs URL hash)
    // ========================================================================
    function setMode(mode, { updateHash = false, scrollTargetId = null } = {}) {
        const prevMode = currentMode;
        if (prevMode === "classic" && mode === "platformer") {
            classicScrollY = window.scrollY;
        }
        currentMode = mode;

        const platEl = document.getElementById("platformer-view");
        const classicEl = document.getElementById("classic-view");
        const classicNav = document.getElementById("classic-nav-links");
        const orbBadge = document.getElementById("nav-orb-badge");
        const timerBadge = document.getElementById("nav-timer-badge");
        const pop = document.getElementById("run-popover");
        const toggleBtn = document.getElementById("mode-toggle-btn");

        if (pop) pop.classList.add("is-hidden");

        if (mode === "platformer") {
            platEl.classList.remove("is-hidden");
            classicEl.classList.add("is-hidden");
            if (classicNav) classicNav.classList.add("is-hidden");
            if (orbBadge) orbBadge.classList.remove("is-hidden");
            if (timerBadge) timerBadge.classList.remove("is-hidden");
            document.body.classList.add("platformer-active");
            document.body.classList.remove("classic-active");
            if (toggleBtn) toggleBtn.innerHTML = `<i data-lucide="file-text" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Classic View</span><span class="sm:hidden">Classic</span>`;
            window.PlatformerEngine.setActive(true);
            if (updateHash && window.location.hash) {
                history.replaceState(null, "", window.location.pathname + window.location.search);
            }
            document.getElementById("platformer-canvas")?.focus({ preventScroll: true });
        } else {
            platEl.classList.add("is-hidden");
            classicEl.classList.remove("is-hidden");
            if (classicNav) classicNav.classList.remove("is-hidden");
            if (orbBadge) orbBadge.classList.add("is-hidden");
            if (timerBadge) timerBadge.classList.add("is-hidden");
            document.body.classList.remove("platformer-active");
            document.body.classList.add("classic-active");
            if (toggleBtn) toggleBtn.innerHTML = `<i data-lucide="gamepad-2" class="w-3.5 h-3.5"></i><span class="hidden sm:inline">Play Mode</span><span class="sm:hidden">Play</span>`;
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

        // Interactive 14/14 collectibles popover with proper Escape + focus restoration
        const orbBtn = document.getElementById("nav-orb-badge");
        const pop = document.getElementById("run-popover");
        function closePopover(restoreFocus = false) {
            if (pop && !pop.classList.contains("is-hidden")) {
                pop.classList.add("is-hidden");
                orbBtn?.setAttribute("aria-expanded", "false");
                if (restoreFocus) orbBtn?.focus({ preventScroll: true });
            }
        }
        orbBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!pop) return;
            const opening = pop.classList.contains("is-hidden");
            pop.classList.toggle("is-hidden");
            orbBtn.setAttribute("aria-expanded", String(opening));
            if (opening) {
                renderRunPopover(false);
                pop.querySelector("button")?.focus({ preventScroll: true });
            }
        });
        document.addEventListener("click", (e) => {
            if (pop && !pop.classList.contains("is-hidden") && !pop.contains(e.target) && !orbBtn?.contains(e.target)) {
                closePopover(false);
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && pop && !pop.classList.contains("is-hidden")) {
                closePopover(true);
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
        showOrbPill,
        updateHUD
    };
})();

document.addEventListener("DOMContentLoaded", () => {
    window.PlatformerEngine.init();
    window.PortfolioUI.init();
});
