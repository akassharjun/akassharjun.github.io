// ============================================================================
// Full-Viewport Vector Line-Art Side-Scrolling Platformer Engine
// Includes: Distributed Request Trace, Idempotent Retry Echo, CI/CD Time
// Compression, Moving Platforms, Aerial Bounce Nodes & Fair Speedrun Timer
// ============================================================================

window.PlatformerEngine = (function () {
    const LEVEL = window.PORTFOLIO_DATA.platformer;
    const STORAGE_KEY = "akassh_platformer_v3";
    const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

    function prefersReducedMotion() {
        return !!reducedMotionQuery.matches;
    }

    function defaultProgress() {
        return {
            collectedOrbs: [],
            visitedZones: ["about"],
            finished: false,
            bestTimeMs: null,
            goldTrail: false
        };
    }

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultProgress();
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return defaultProgress();
            return {
                collectedOrbs: Array.isArray(parsed.collectedOrbs) ? parsed.collectedOrbs.filter((x) => typeof x === "string") : [],
                visitedZones: Array.isArray(parsed.visitedZones) && parsed.visitedZones.length ? parsed.visitedZones.filter((x) => typeof x === "string") : ["about"],
                finished: Boolean(parsed.finished),
                bestTimeMs: typeof parsed.bestTimeMs === "number" && Number.isFinite(parsed.bestTimeMs) && parsed.bestTimeMs > 0 ? parsed.bestTimeMs : null,
                goldTrail: Boolean(parsed.goldTrail)
            };
        } catch {
            return defaultProgress();
        }
    }

    function saveProgress(prog) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prog)); } catch {}
    }

    const runtimePlatforms = LEVEL.platforms.map((p) => ({
        ...p,
        baseX: p.x,
        curX: p.x,
        prevX: p.x
    }));

    const runtimeBounces = (LEVEL.bounceNodes || []).map((b) => ({
        ...b,
        cooldown: 0
    }));

    const runtimeBoosts = (LEVEL.boostPads || []).map((bp) => ({
        ...bp,
        cooldown: 0
    }));

    const state = {
        active: true,
        tabVisible: !document.hidden,
        simTime: 0,
        viewW: 1280,
        viewH: 800,
        groundY: 714,
        camX: 0,
        currentZoneId: "about",
        accent: "#39ff14",
        keys: {},
        touch: { left: false, right: false },
        wheelImpulse: 0,
        autoTargetX: null,
        runStarted: false,
        timedRunValid: true,
        runElapsedMs: 0,
        runFinishedThisSession: false,
        progress: loadProgress(),
        // Novel Backend Mechanics State
        traceSpans: new Set(),
        traceResolved: false,
        traceResolveFlash: 0,
        cicdCompressed: 0,       // 0 -> 1 animation progress when crossing -10m CI/CD strip
        cicdTriggered: false,
        idempotentEchoes: [],    // Dual parallel request strokes converging into 1 response
        player: {
            x: 200,
            y: 0,
            vx: 0,
            vy: 0,
            facing: 1,
            grounded: true,
            standingPlatform: null,
            coyote: 0,
            jumpBuffer: 0,
            jumpsLeft: 2,
            dashTimer: 0,
            dashCooldown: 0,
            turboTimer: 0,
            runPhase: 0,
            squash: 1,
            scarf: []
        },
        stars: [],
        rings: [],
        sparks: [],
        afterimages: [],
        platformFlash: new Map()
    };

    for (let i = 0; i < 9; i++) {
        state.player.scarf.push({ x: state.player.x - i * 5, y: 32 });
    }
    for (let i = 0; i < 65; i++) {
        state.stars.push({
            x: Math.random() * 2800,
            y: Math.random() * 0.68,
            size: Math.random() < 0.25 ? 2 : 1.2,
            phase: Math.random() * Math.PI * 2
        });
    }

    let canvas = null;
    let ctx = null;
    let worldLayer = null;
    let worldBlocks = [];
    let lastTime = 0;

    function hexToRgba(hex, alpha) {
        const h = hex.replace("#", "");
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        return `rgba(${r},${g},${b},${alpha})`;
    }

    function getRunnerColor() {
        return state.progress.goldTrail && state.progress.collectedOrbs.length >= LEVEL.orbs.length
            ? "#facc15"
            : state.accent;
    }

    function getZoneAtX(x) {
        for (const z of LEVEL.zones) {
            if (x >= z.startX && x < z.endX) return z;
        }
        return LEVEL.zones[LEVEL.zones.length - 1];
    }

    function clearHeldInputs() {
        state.keys = {};
        state.touch.left = false;
        state.touch.right = false;
        state.wheelImpulse = 0;
    }

    function spawnRing(x, y, color, maxR = 40) {
        if (prefersReducedMotion()) return;
        state.rings.push({ x, y, r: 4, maxR, color, life: 0.44, maxLife: 0.44 });
    }

    function spawnSparks(x, y, color, count = 12) {
        if (prefersReducedMotion()) return;
        for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
            const sp = 60 + Math.random() * 125;
            state.sparks.push({
                x, y,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                color,
                life: 0.45 + Math.random() * 0.25,
                maxLife: 0.7
            });
        }
    }

    function fireConfetti(opts) {
        if (prefersReducedMotion() || !window.confetti) return;
        window.confetti(opts);
    }

    function markRunStarted() {
        if (!state.runStarted && !state.runFinishedThisSession) {
            state.runStarted = true;
            if (state.player.x > 360) state.timedRunValid = false;
        }
    }

    function triggerJump() {
        markRunStarted();
        state.player.jumpBuffer = 0.12;
    }

    function triggerDash() {
        markRunStarted();
        const p = state.player;
        if (p.dashCooldown > 0) return;
        const isGold = state.progress.goldTrail && state.progress.collectedOrbs.length >= LEVEL.orbs.length;
        p.dashTimer = 0.17;
        p.dashCooldown = isGold ? 0.32 : 0.48;
        p.vx = p.facing * (isGold ? 840 : 740);
        p.vy = Math.max(p.vy, 48);
        window.SoundFX.dash();
        spawnRing(p.x, p.y + 22, getRunnerColor(), 30);

        // Novel Mechanic #2: Idempotent Retry Echo in Circles.Life / Prior Work zone!
        if (p.x >= 3650 && p.x <= 4780) {
            const targetX = p.x + p.facing * 230;
            const targetY = Math.max(54, p.y + 32);
            state.idempotentEchoes.push({
                startX: p.x,
                startY: p.y + 28,
                targetX,
                targetY,
                progress: 0,
                resolved: false,
                fade: 1.0
            });
        }
    }

    function executeJump(p) {
        if (p.coyote > 0) {
            p.vy = 565;
            p.grounded = false;
            p.standingPlatform = null;
            p.coyote = 0;
            p.jumpsLeft = 1;
            p.squash = 1.24;
            window.SoundFX.jump();
            spawnSparks(p.x, p.y, "#ffffff", 6);
            return true;
        }
        if (p.jumpsLeft > 0) {
            p.vy = 515;
            p.jumpsLeft--;
            p.squash = 1.2;
            window.SoundFX.doubleJump();
            spawnRing(p.x, p.y + 4, getRunnerColor(), 30);
            return true;
        }
        return false;
    }

    // Launches a fair, uninterrupted run right from Start toward the first GO platform & orb
    function startFreshRun() {
        state.player.x = 200;
        state.player.y = 0;
        state.player.vx = 0;
        state.player.vy = 0;
        state.runStarted = true;
        state.timedRunValid = true;
        state.runElapsedMs = 0;
        state.runFinishedThisSession = false;
        state.autoTargetX = 640;
        if (canvas) canvas.focus({ preventScroll: true });
    }

    function warpToZone(zoneId, instant = false) {
        const z = LEVEL.zones.find((item) => item.id === zoneId);
        if (!z) return;
        // Any route-bar warp invalidates a timed speedrun so best times stay authentic!
        if (zoneId !== "about") {
            state.timedRunValid = false;
        }
        if (instant) {
            state.player.x = z.checkpointX;
            state.player.y = 0;
            state.player.vx = 0;
            state.player.vy = 0;
            state.player.standingPlatform = null;
            state.autoTargetX = null;
            state.camX = Math.max(0, Math.min(LEVEL.worldWidth - state.viewW, z.checkpointX - state.viewW * 0.22));
            return;
        }
        if (Math.abs(state.player.x - z.checkpointX) > 2000) {
            const dir = Math.sign(z.checkpointX - state.player.x);
            state.player.x = Math.max(60, Math.min(LEVEL.worldWidth - 80, z.checkpointX - dir * 320));
            state.player.y = 40;
            state.player.vy = 0;
            state.player.standingPlatform = null;
            spawnRing(state.player.x, 40, z.accent, 48);
        }
        state.autoTargetX = z.checkpointX;
    }

    // Bring a keyboard-focused link inside the sky world cleanly into view
    function focusCameraOnX(worldX) {
        const target = Math.max(0, Math.min(LEVEL.worldWidth - state.viewW, worldX - state.viewW * 0.25));
        state.camX = target;
        syncWorldLayer();
    }

    function toggleGoldTrail() {
        if (state.progress.collectedOrbs.length < LEVEL.orbs.length) return false;
        state.progress.goldTrail = !state.progress.goldTrail;
        saveProgress(state.progress);
        spawnRing(state.player.x, state.player.y + 22, "#facc15", 50);
        if (window.PortfolioUI) window.PortfolioUI.updateHUD();
        return state.progress.goldTrail;
    }

    function resetRun() {
        try { localStorage.removeItem(STORAGE_KEY); } catch {}
        clearHeldInputs();
        state.progress = defaultProgress();
        state.player.x = 200;
        state.player.y = 0;
        state.player.vx = 0;
        state.player.vy = 0;
        state.player.facing = 1;
        state.player.grounded = true;
        state.player.standingPlatform = null;
        state.player.coyote = 0;
        state.player.jumpBuffer = 0;
        state.player.jumpsLeft = 2;
        state.player.dashTimer = 0;
        state.player.dashCooldown = 0;
        state.player.turboTimer = 0;
        state.player.squash = 1;
        for (let i = 0; i < state.player.scarf.length; i++) {
            state.player.scarf[i].x = 200 - i * 5;
            state.player.scarf[i].y = 32;
        }
        state.autoTargetX = null;
        state.runStarted = false;
        state.timedRunValid = true;
        state.runElapsedMs = 0;
        state.runFinishedThisSession = false;
        state.currentZoneId = "about";
        state.accent = LEVEL.zones[0].accent;
        state.camX = 0;
        state.rings = [];
        state.sparks = [];
        state.afterimages = [];
        state.platformFlash.clear();
        state.traceSpans.clear();
        state.traceResolved = false;
        state.traceResolveFlash = 0;
        state.cicdCompressed = 0;
        state.cicdTriggered = false;
        state.idempotentEchoes = [];
        for (const b of runtimeBounces) b.cooldown = 0;
        for (const bp of runtimeBoosts) bp.cooldown = 0;
        for (const plat of runtimePlatforms) {
            plat.curX = plat.baseX;
            plat.prevX = plat.baseX;
        }
        const timerEl = document.getElementById("hud-run-timer");
        if (timerEl) timerEl.textContent = "0.0s";
        if (window.PortfolioUI) window.PortfolioUI.updateHUD();
    }

    function refreshWorldBlocks() {
        worldLayer = document.getElementById("world-layer");
        worldBlocks = worldLayer ? Array.from(worldLayer.querySelectorAll("[data-world-x]")) : [];
    }

    function syncWorldLayer() {
        if (!worldLayer) return;
        worldLayer.style.transform = `translate3d(${-state.camX.toFixed(1)}px, 0, 0)`;

        // Spotlight based on player.x and ACTUAL rendered block widths (responsive-proof!)
        const px = state.player.x;
        let closestEl = null;
        let closestDist = Infinity;

        for (const el of worldBlocks) {
            const bx = parseFloat(el.dataset.worldX) || 0;
            const bw = el.offsetWidth || parseFloat(el.dataset.worldW) || 680;
            const distToSpan = px < bx ? bx - px : px > bx + bw ? px - (bx + bw) : 0;
            if (distToSpan < closestDist) {
                closestDist = distToSpan;
                closestEl = el;
            }
        }

        for (const el of worldBlocks) {
            if (el === closestEl) {
                el.style.opacity = "1";
                el.classList.add("is-spotlight");
                continue;
            }
            const bx = parseFloat(el.dataset.worldX) || 0;
            const bw = el.offsetWidth || parseFloat(el.dataset.worldW) || 680;
            const distToSpan = px < bx ? bx - px : px > bx + bw ? px - (bx + bw) : 0;
            const fade = Math.max(0.22, Math.min(1, 1 - (distToSpan - 120) / 520));
            el.style.opacity = fade.toFixed(3);
            el.classList.toggle("is-spotlight", fade > 0.85);
        }
    }

    // ========================================================================
    // PHYSICS LOOP (Uses paused-safe simulation clock)
    // ========================================================================
    function update(dt) {
        state.simTime += dt;
        const p = state.player;
        const runnerCol = getRunnerColor();

        // Update moving platforms using simTime (zero teleport jumps after pausing!)
        for (const plat of runtimePlatforms) {
            plat.prevX = plat.curX;
            if (plat.moveX && !prefersReducedMotion()) {
                plat.curX = plat.baseX + Math.sin(state.simTime * (plat.speed || 1.4)) * plat.moveX;
            }
        }
        if (p.grounded && p.standingPlatform && p.standingPlatform.moveX) {
            p.x += (p.standingPlatform.curX - p.standingPlatform.prevX);
        }

        for (const b of runtimeBounces) { if (b.cooldown > 0) b.cooldown -= dt; }
        for (const bp of runtimeBoosts) { if (bp.cooldown > 0) bp.cooldown -= dt; }

        // Smooth CI/CD compression animation
        if (state.cicdTriggered && state.cicdCompressed < 1) {
            state.cicdCompressed = Math.min(1, state.cicdCompressed + dt * 2.2);
        }
        if (state.traceResolveFlash > 0) {
            state.traceResolveFlash = Math.max(0, state.traceResolveFlash - dt * 0.6);
        }

        // Update Idempotent Retry Echoes
        for (let i = state.idempotentEchoes.length - 1; i >= 0; i--) {
            const echo = state.idempotentEchoes[i];
            if (!echo.resolved) {
                echo.progress += dt * 2.6;
                if (echo.progress >= 1) {
                    echo.progress = 1;
                    echo.resolved = true;
                    window.SoundFX.trace();
                    spawnRing(echo.targetX, echo.targetY, "#fb923c", 42);
                    if (window.PortfolioUI) {
                        window.PortfolioUI.showOrbPill("200 OK · IDEMPOTENT (DUPLICATE DEDUPED)", true);
                    }
                }
            } else {
                echo.fade -= dt * 0.65;
                if (echo.fade <= 0) state.idempotentEchoes.splice(i, 1);
            }
        }

        let moveDir = 0;
        if (state.keys["ArrowRight"] || state.keys["KeyD"] || state.touch.right) moveDir += 1;
        if (state.keys["ArrowLeft"] || state.keys["KeyA"] || state.touch.left) moveDir -= 1;

        if (moveDir !== 0) {
            markRunStarted();
            state.autoTargetX = null;
        } else if (Math.abs(state.wheelImpulse) > 4) {
            markRunStarted();
            state.autoTargetX = null;
            moveDir = Math.sign(state.wheelImpulse);
        } else if (state.autoTargetX !== null) {
            const diff = state.autoTargetX - p.x;
            if (Math.abs(diff) < 18) {
                state.autoTargetX = null;
                p.vx *= 0.45;
            } else {
                moveDir = Math.sign(diff);
            }
        }

        if (moveDir !== 0) p.facing = moveDir;

        if (p.dashCooldown > 0) p.dashCooldown -= dt;
        if (p.turboTimer > 0) p.turboTimer -= dt;

        if (p.dashTimer > 0) {
            p.dashTimer -= dt;
            if (!prefersReducedMotion()) state.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.24, maxLife: 0.24 });
        } else if (p.turboTimer > 0) {
            if (!prefersReducedMotion()) state.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.22, maxLife: 0.22 });
        } else {
            const isGold = state.progress.goldTrail && state.progress.collectedOrbs.length >= LEVEL.orbs.length;
            const baseMax = isGold ? 490 : 430;
            const maxSpeed = Math.abs(state.wheelImpulse) > 4 ? Math.min(580, Math.abs(state.wheelImpulse) * 4.0) : baseMax;
            const accel = p.grounded ? 2600 : 1800;
            const friction = p.grounded ? 2200 : 650;

            if (moveDir !== 0) {
                p.vx += moveDir * accel * dt;
                if (Math.abs(p.vx) > maxSpeed) p.vx = Math.sign(p.vx) * maxSpeed;
            } else {
                if (Math.abs(p.vx) <= friction * dt) p.vx = 0;
                else p.vx -= Math.sign(p.vx) * friction * dt;
            }
        }

        if (!prefersReducedMotion() && state.progress.goldTrail && state.progress.collectedOrbs.length >= LEVEL.orbs.length && Math.abs(p.vx) > 60 && Math.random() < 0.35) {
            state.sparks.push({
                x: p.x - p.facing * 8,
                y: p.y + 18 + (Math.random() - 0.5) * 16,
                vx: -p.facing * 30,
                vy: 15 + Math.random() * 25,
                color: "#facc15",
                life: 0.35,
                maxLife: 0.35
            });
        }

        state.wheelImpulse *= Math.pow(0.035, dt);
        if (Math.abs(state.wheelImpulse) < 1) state.wheelImpulse = 0;

        if (p.grounded) p.coyote = 0.1;
        else p.coyote = Math.max(0, p.coyote - dt);

        if (p.jumpBuffer > 0) {
            p.jumpBuffer -= dt;
            if (executeJump(p)) p.jumpBuffer = 0;
        }

        const prevY = p.y;
        const gravity = p.dashTimer > 0 ? 260 : 1400;
        p.vy -= gravity * dt;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.x = Math.max(40, Math.min(LEVEL.worldWidth - 60, p.x));

        // Platform landing + resonance + Novel Mechanic #1: Distributed Request Trace!
        let landedPlat = null;
        if (p.vy <= 0) {
            for (const plat of runtimePlatforms) {
                const withinX = p.x + 9 >= plat.curX && p.x - 9 <= plat.curX + plat.w;
                if (withinX && prevY >= plat.y - 3 && p.y <= plat.y) {
                    const wasInAir = !p.grounded || p.standingPlatform !== plat;
                    p.y = plat.y;
                    p.vy = 0;
                    p.grounded = true;
                    p.jumpsLeft = 2;
                    p.standingPlatform = plat;
                    landedPlat = plat;
                    if (wasInAir) {
                        p.squash = 0.78;
                        state.platformFlash.set(plat, 1.0);
                        if (plat.linkId && window.PortfolioUI) {
                            window.PortfolioUI.pulseCard(plat.linkId);
                        }
                        // Distributed Request Trace spans on 02 // Stack platforms
                        if (typeof plat.traceSpan === "number") {
                            const had = state.traceSpans.has(plat.traceSpan);
                            state.traceSpans.add(plat.traceSpan);
                            if (!had && state.traceSpans.size === 3 && !state.traceResolved) {
                                state.traceResolved = true;
                                state.traceResolveFlash = 1.0;
                                window.SoundFX.trace();
                                spawnRing(plat.curX + plat.w / 2, plat.y + 20, "#38bdf8", 56);
                                if (window.PortfolioUI) {
                                    window.PortfolioUI.showOrbPill("200 OK · TRACE RESOLVED (3/3 SPANS · 18ms)", true);
                                }
                            } else if (!had && window.PortfolioUI) {
                                window.PortfolioUI.showOrbPill(`TRACE SPAN ${state.traceSpans.size}/3 · ${plat.label}`);
                            }
                        }
                    }
                    break;
                }
            }
        }

        if (!landedPlat) {
            p.standingPlatform = null;
            if (p.y <= 0) {
                if (!p.grounded && p.vy < -180) {
                    p.squash = 0.76;
                    spawnSparks(p.x, 2, "rgba(255,255,255,0.65)", 5);
                }
                p.y = 0;
                p.vy = 0;
                p.grounded = true;
                p.jumpsLeft = 2;
            } else {
                p.grounded = false;
            }
        }

        // Spring jump pads
        for (const pad of LEVEL.jumpPads) {
            if (Math.abs(p.x - pad.x) < 26 && p.y < 14 && p.vy <= 80) {
                p.vy = 745;
                p.grounded = false;
                p.standingPlatform = null;
                p.jumpsLeft = 1;
                p.squash = 1.32;
                window.SoundFX.spring();
                spawnRing(pad.x, 8, runnerCol, 44);
                spawnSparks(pad.x, 10, runnerCol, 12);
            }
        }

        // Turbo boost strips + Novel Mechanic #3: CI/CD Time Compression!
        for (const bp of runtimeBoosts) {
            if (bp.cooldown <= 0 && p.y < 16 && p.x >= bp.x && p.x <= bp.x + bp.w) {
                bp.cooldown = 0.75;
                p.vx = bp.boostVx || 840;
                p.facing = 1;
                p.turboTimer = 0.28;
                p.squash = 0.85;
                if (bp.label && bp.label.includes("CI/CD")) {
                    state.cicdTriggered = true;
                }
                window.SoundFX.turbo();
                spawnSparks(p.x, 12, state.accent, 14);
                if (window.PortfolioUI && bp.toast) {
                    window.PortfolioUI.showOrbPill(bp.toast, true);
                }
            }
        }

        // Mid-air Aerial Bounce Nodes
        for (const bn of runtimeBounces) {
            if (bn.cooldown <= 0 && Math.hypot(p.x - bn.x, (p.y + 22) - bn.y) < 30) {
                bn.cooldown = 0.45;
                p.vy = 600;
                p.jumpsLeft = 1;
                p.squash = 1.26;
                window.SoundFX.bounce();
                spawnRing(bn.x, bn.y, "#38bdf8", 48);
                spawnSparks(bn.x, bn.y, "#38bdf8", 12);
            }
        }

        // Collectible Orbs
        for (const orb of LEVEL.orbs) {
            if (state.progress.collectedOrbs.includes(orb.id)) continue;
            const d = Math.hypot(p.x - orb.x, (p.y + 22) - orb.y);
            if (d < 34) {
                state.progress.collectedOrbs.push(orb.id);
                if (state.progress.collectedOrbs.length === LEVEL.orbs.length) {
                    state.progress.goldTrail = true;
                }
                saveProgress(state.progress);
                window.SoundFX.orb();
                spawnRing(orb.x, orb.y, runnerCol, 46);
                spawnSparks(orb.x, orb.y, runnerCol, 14);
                if (window.PortfolioUI) {
                    const isAll = state.progress.collectedOrbs.length === LEVEL.orbs.length;
                    window.PortfolioUI.showOrbPill(isAll ? "14/14 ALL NODES · GOLD TRAIL UNLOCKED!" : `+${orb.tag}`, isAll);
                    window.PortfolioUI.updateHUD();
                }
                if (state.progress.collectedOrbs.length === LEVEL.orbs.length) {
                    fireConfetti({ particleCount: 90, spread: 80, origin: { y: 0.65 }, colors: ["#facc15", "#39ff14", "#ffffff"] });
                }
            }
        }

        // Active-time-only Speedrun Timer & Finish Line
        const finishX = LEVEL.finishX || 11880;
        if (state.runStarted && !state.runFinishedThisSession) {
            state.runElapsedMs += dt * 1000;
            if (p.x >= finishX - 50) {
                state.runFinishedThisSession = true;
                if (state.timedRunValid) {
                    const isNewBest = !state.progress.bestTimeMs || state.runElapsedMs < state.progress.bestTimeMs;
                    if (isNewBest) state.progress.bestTimeMs = Math.round(state.runElapsedMs);
                }
                state.progress.finished = true;
                saveProgress(state.progress);
                window.SoundFX.finish();
                fireConfetti({
                    particleCount: 100,
                    spread: 85,
                    origin: { y: 0.65 },
                    colors: ["#39ff14", "#38bdf8", "#f472b6", "#facc15", "#ffffff"]
                });
                if (window.PortfolioUI) {
                    const suffix = state.timedRunValid ? `${(state.runElapsedMs / 1000).toFixed(1)}s` : "complete (warped)";
                    window.PortfolioUI.showOrbPill(`FINISH · ${suffix}`, true);
                    window.PortfolioUI.updateHUD();
                }
            }
        }

        // Zone tracking
        const zone = getZoneAtX(p.x);
        if (zone.id !== state.currentZoneId) {
            state.currentZoneId = zone.id;
            state.accent = zone.accent;
            if (!state.progress.visitedZones.includes(zone.id)) {
                state.progress.visitedZones.push(zone.id);
                saveProgress(state.progress);
            }
            window.SoundFX.zone();
            if (window.PortfolioUI) window.PortfolioUI.updateHUD();
        }

        if (p.grounded && Math.abs(p.vx) > 15) p.runPhase += dt * (Math.abs(p.vx) * 0.048);
        p.squash += (1 - p.squash) * Math.min(1, dt * 14);

        p.scarf[0].x = p.x - p.facing * 4;
        p.scarf[0].y = p.y + 30;
        for (let i = 1; i < p.scarf.length; i++) {
            const prev = p.scarf[i - 1];
            const cur = p.scarf[i];
            const tx = prev.x - p.facing * 6;
            const ty = prev.y + (prefersReducedMotion() ? 0 : Math.sin(state.simTime * 12 + i * 0.7) * 1.4);
            cur.x += (tx - cur.x) * Math.min(1, dt * 20);
            cur.y += (ty - cur.y) * Math.min(1, dt * 18);
        }

        const targetCam = p.x - state.viewW * 0.24 + p.facing * 40;
        const clampedCam = Math.max(0, Math.min(Math.max(0, LEVEL.worldWidth - state.viewW), targetCam));
        state.camX += (clampedCam - state.camX) * Math.min(1, dt * 6.5);

        for (let i = state.rings.length - 1; i >= 0; i--) {
            const r = state.rings[i];
            r.life -= dt;
            r.r += (r.maxR - r.r) * dt * 9;
            if (r.life <= 0) state.rings.splice(i, 1);
        }
        for (let i = state.sparks.length - 1; i >= 0; i--) {
            const s = state.sparks[i];
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy -= 260 * dt;
            s.life -= dt;
            if (s.life <= 0) state.sparks.splice(i, 1);
        }
        for (let i = state.afterimages.length - 1; i >= 0; i--) {
            state.afterimages[i].life -= dt;
            if (state.afterimages[i].life <= 0) state.afterimages.splice(i, 1);
        }
        for (const [plat, val] of state.platformFlash.entries()) {
            const next = val - dt * 2.2;
            if (next <= 0) state.platformFlash.delete(plat);
            else state.platformFlash.set(plat, next);
        }

        const timerEl = document.getElementById("hud-run-timer");
        if (timerEl && state.runStarted) {
            timerEl.textContent = `${(state.runElapsedMs / 1000).toFixed(1)}s`;
        }

        syncWorldLayer();
    }

    // ========================================================================
    // RENDERER
    // ========================================================================
    function drawBackdrop(ctx, w, h, groundY, camX, time) {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, "#05070b");
        bgGrad.addColorStop(0.65, "#080c13");
        bgGrad.addColorStop(1, "#0d131d");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        const horizonGlow = ctx.createRadialGradient(w * 0.45, groundY, 20, w * 0.45, groundY, w * 0.72);
        horizonGlow.addColorStop(0, hexToRgba(state.accent, 0.1));
        horizonGlow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = horizonGlow;
        ctx.fillRect(0, 0, w, h);

        for (const st of state.stars) {
            const sx = ((st.x - camX * 0.06) % (w + 100) + (w + 100)) % (w + 100) - 50;
            const sy = st.y * groundY;
            const alpha = prefersReducedMotion() ? 0.25 : 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(time * 1.8 + st.phase));
            ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
            ctx.fillRect(sx, sy, st.size, st.size);
        }

        const step = 72;
        const gxOff = -(camX * 0.12) % step;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.026)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = gxOff; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, groundY); }
        for (let y = groundY - step; y > 0; y -= step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke();

        // Melbourne Vector Skyline (0.22x)
        const segW = 960;
        const skyOff = -(camX * 0.22) % segW;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = 1.2;
        for (let s = skyOff - segW; s < w + segW; s += segW) {
            ctx.beginPath();
            ctx.moveTo(s, groundY);
            ctx.lineTo(s + 70, groundY - 48);
            ctx.lineTo(s + 130, groundY - 48);
            ctx.lineTo(s + 130, groundY - 92);
            ctx.lineTo(s + 185, groundY - 92);
            ctx.lineTo(s + 185, groundY - 36);
            ctx.lineTo(s + 260, groundY - 36);
            ctx.lineTo(s + 286, groundY - 88);
            ctx.lineTo(s + 294, groundY - 178);
            ctx.lineTo(s + 302, groundY - 88);
            ctx.lineTo(s + 328, groundY - 36);
            ctx.lineTo(s + 400, groundY - 36);
            ctx.lineTo(s + 400, groundY - 72);
            ctx.arc(s + 432, groundY - 72, 32, Math.PI, 0);
            ctx.lineTo(s + 464, groundY - 36);
            ctx.lineTo(s + 550, groundY - 36);
            ctx.lineTo(s + 550, groundY - 196);
            ctx.lineTo(s + 596, groundY - 196);
            ctx.lineTo(s + 596, groundY - 216);
            ctx.lineTo(s + 601, groundY - 216);
            ctx.lineTo(s + 601, groundY - 196);
            ctx.lineTo(s + 610, groundY - 196);
            ctx.lineTo(s + 610, groundY - 56);
            ctx.lineTo(s + 740, groundY - 56);
            ctx.lineTo(s + 740, groundY - 142);
            ctx.lineTo(s + 756, groundY - 142);
            ctx.lineTo(s + 756, groundY - 56);
            ctx.lineTo(s + 818, groundY - 56);
            ctx.lineTo(s + 818, groundY - 142);
            ctx.lineTo(s + 834, groundY - 142);
            ctx.lineTo(s + 834, groundY - 56);
            ctx.lineTo(s + segW, groundY);
            ctx.stroke();

            ctx.strokeStyle = hexToRgba(state.accent, 0.25);
            ctx.beginPath();
            ctx.moveTo(s + 550, groundY - 168);
            ctx.lineTo(s + 610, groundY - 168);
            ctx.stroke();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        }
        ctx.restore();
    }

    function drawRequestTrace(ctx, groundY, camX, w, time) {
        // Connects POSTGRES (span 0) -> ASYNC QUEUE (span 1) -> AWS · DOCKER (span 2)
        const spanPlats = runtimePlatforms
            .filter((p) => typeof p.traceSpan === "number")
            .sort((a, b) => a.traceSpan - b.traceSpan);
        if (spanPlats.length < 3) return;
        if (spanPlats[2].curX + 200 < camX || spanPlats[0].curX - 200 > camX + w) return;

        for (let i = 0; i < spanPlats.length - 1; i++) {
            const a = spanPlats[i];
            const b = spanPlats[i + 1];
            const ax = a.curX + a.w / 2;
            const ay = groundY - a.y + 6;
            const bx = b.curX + b.w / 2;
            const by = groundY - b.y + 6;
            const active = state.traceSpans.has(i) && state.traceSpans.has(i + 1);

            ctx.save();
            ctx.strokeStyle = active ? "#38bdf8" : "rgba(56, 189, 248, 0.16)";
            ctx.lineWidth = active ? 2 : 1;
            if (!active) ctx.setLineDash([4, 6]);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo((ax + bx) / 2, Math.min(ay, by) - 28, bx, by);
            ctx.stroke();
            ctx.setLineDash([]);

            // Traveling request pulse packet along active trace span
            if (active && !prefersReducedMotion()) {
                const t = (time * 0.9 + i * 0.4) % 1;
                const inv = 1 - t;
                const cx = (ax + bx) / 2;
                const cy = Math.min(ay, by) - 28;
                const px = inv * inv * ax + 2 * inv * t * cx + t * t * bx;
                const py = inv * inv * ay + 2 * inv * t * cy + t * t * by;
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.arc(px, py, 3, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        if (state.traceResolved) {
            const last = spanPlats[2];
            ctx.font = "600 9.5px 'JetBrains Mono', monospace";
            ctx.fillStyle = "#38bdf8";
            ctx.textAlign = "center";
            ctx.fillText("200 OK · TRACE 3/3 (18ms)", last.curX + last.w / 2, groundY - last.y - 14);
        }
    }

    function drawCicdCompression(ctx, groundY, camX, w) {
        const bp = runtimeBoosts.find((b) => b.label && b.label.includes("CI/CD"));
        if (!bp || bp.x + 260 < camX || bp.x - 100 > camX + w) return;

        // Faint legacy pipeline bar (16m) collapsing down by 10 marked units to 6m!
        const fullW = 190;
        const shortW = 72;
        const curW = fullW - (fullW - shortW) * state.cicdCompressed;
        const bx = bp.x;
        const by = groundY - 36;

        ctx.save();
        // Ghost outline of original 16m pipeline
        ctx.strokeStyle = "rgba(251, 146, 60, 0.2)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.strokeRect(bx, by, fullW, 8);
        ctx.setLineDash([]);

        // Active collapsing bar
        ctx.fillStyle = state.cicdTriggered ? "rgba(139, 233, 168, 0.25)" : "rgba(251, 146, 60, 0.22)";
        ctx.strokeStyle = state.cicdTriggered ? "#8be9a8" : "#fb923c";
        ctx.lineWidth = 1.4;
        ctx.fillRect(bx, by, curW, 8);
        ctx.strokeRect(bx, by, curW, 8);

        // 10-unit tick marks along original span
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        for (let i = 1; i < 10; i++) {
            const tx = bx + (fullW / 10) * i;
            ctx.beginPath();
            ctx.moveTo(tx, by);
            ctx.lineTo(tx, by + 8);
            ctx.stroke();
        }

        ctx.font = "600 9px 'JetBrains Mono', monospace";
        ctx.fillStyle = state.cicdTriggered ? "#8be9a8" : "rgba(251, 146, 60, 0.8)";
        ctx.textAlign = "left";
        ctx.fillText(state.cicdTriggered ? "NODE v18 · 6m (-10m SAVED)" : "NODE v8 · 16m CI/CD", bx, by - 5);
        ctx.restore();
    }

    function drawIdempotentEchoes(ctx, groundY) {
        for (const echo of state.idempotentEchoes) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, echo.fade);
            const sx = echo.startX;
            const sy = groundY - echo.startY;
            const tx = echo.targetX;
            const ty = groundY - echo.targetY;
            const curX = sx + (tx - sx) * echo.progress;
            const curY = sy + (ty - sy) * echo.progress;
            const spread = 14 * (1 - echo.progress);

            // Two parallel request strokes converging cleanly into one service node!
            ctx.strokeStyle = "#fb923c";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(sx, sy - 10);
            ctx.lineTo(curX, curY - spread);
            ctx.moveTo(sx, sy + 10);
            ctx.lineTo(curX, curY + spread);
            ctx.stroke();

            // Service node diamond
            ctx.strokeStyle = echo.resolved ? "#8be9a8" : "#fb923c";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(tx, ty, echo.resolved ? 9 : 6, 0, Math.PI * 2);
            ctx.stroke();

            if (echo.resolved) {
                ctx.font = "600 9px 'JetBrains Mono', monospace";
                ctx.fillStyle = "#8be9a8";
                ctx.textAlign = "center";
                ctx.fillText("200 OK · DEDUPED", tx, ty - 16);
            }
            ctx.restore();
        }
    }

    function drawRunner(ctx, x, groundY, yAlt, p, color, alpha = 1) {
        const baseY = groundY - yAlt;
        const scaleY = p.squash;
        const scaleX = 2 - p.squash;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, baseY);
        ctx.scale(scaleX, scaleY);

        const speedRatio = Math.min(1, Math.abs(p.vx) / 380);
        ctx.rotate(p.facing * speedRatio * 0.16);

        if (yAlt < 130 && alpha === 1) {
            ctx.fillStyle = hexToRgba(color, 0.22 * (1 - yAlt / 130));
            ctx.beginPath();
            ctx.ellipse(0, yAlt + 1, 15 * (1 - yAlt / 170), 3.2, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const swing = p.grounded ? Math.sin(p.runPhase) * 11 * speedRatio : 6;
        const kneeLift = p.grounded ? Math.max(0, Math.cos(p.runPhase)) * 5 * speedRatio : 7;

        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(-swing * 0.5, -8 - kneeLift * 0.3);
        ctx.lineTo(-swing, 0);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(swing * 0.55, -8 - kneeLift);
        ctx.lineTo(swing, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -35);
        ctx.lineTo(p.facing * 5.5, -25);
        ctx.lineTo(0, -16);
        ctx.lineTo(-p.facing * 4.5, -25);
        ctx.closePath();
        ctx.fillStyle = "#080b10";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -31);
        ctx.lineTo(-swing * 0.7, -21);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -42, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#06090e";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.1;
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.facing * 3.4, -42.5, 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    function render() {
        const time = state.simTime;
        const w = state.viewW;
        const h = state.viewH;
        const groundY = state.groundY;
        const camX = state.camX;
        const runnerCol = getRunnerColor();

        drawBackdrop(ctx, w, h, groundY, camX, time);

        ctx.save();
        ctx.translate(-camX, 0);

        // 1. Zone Checkpoints
        for (const z of LEVEL.zones) {
            const gx = z.checkpointX;
            if (gx < camX - 240 || gx > camX + w + 240) continue;
            const isActive = z.id === state.currentZoneId;

            ctx.strokeStyle = isActive ? hexToRgba(z.accent, 0.5) : "rgba(255,255,255,0.1)";
            ctx.lineWidth = isActive ? 1.5 : 1;
            ctx.setLineDash([4, 6]);
            ctx.beginPath();
            ctx.moveTo(gx, groundY);
            ctx.lineTo(gx, groundY - 210);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.font = "600 10px 'JetBrains Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillStyle = isActive ? z.accent : "rgba(255,255,255,0.34)";
            ctx.fillText(`${z.index} // ${z.label.toUpperCase()}`, gx, groundY + 22);
        }

        // 2. Finish Flag
        const fx = LEVEL.finishX || 11880;
        if (fx > camX - 120 && fx < camX + w + 120) {
            ctx.strokeStyle = "#f472b6";
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(fx, groundY);
            ctx.lineTo(fx, groundY - 140);
            ctx.stroke();

            const wave = prefersReducedMotion() ? 0 : Math.sin(time * 5) * 4;
            ctx.beginPath();
            ctx.moveTo(fx, groundY - 140);
            ctx.lineTo(fx + 48, groundY - 126 + wave);
            ctx.lineTo(fx, groundY - 110);
            ctx.closePath();
            ctx.fillStyle = "rgba(244, 114, 182, 0.22)";
            ctx.fill();
            ctx.strokeStyle = "#f472b6";
            ctx.lineWidth = 1.6;
            ctx.stroke();

            ctx.font = "600 9.5px 'JetBrains Mono', monospace";
            ctx.fillStyle = "#f472b6";
            ctx.textAlign = "center";
            ctx.fillText("FINISH", fx, groundY - 150);
        }

        // 3. Ground Track + Ruler Ticks
        ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(Math.max(0, camX - 50), groundY);
        ctx.lineTo(Math.min(LEVEL.worldWidth, camX + w + 50), groundY);
        ctx.stroke();

        const curZ = getZoneAtX(state.player.x);
        ctx.strokeStyle = curZ.accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(curZ.startX, groundY);
        ctx.lineTo(curZ.endX, groundY);
        ctx.stroke();

        const firstTick = Math.floor(camX / 60) * 60;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let tx = firstTick; tx < camX + w + 60; tx += 60) {
            if (tx < 0 || tx > LEVEL.worldWidth) continue;
            const len = tx % 300 === 0 ? 10 : 5;
            ctx.moveTo(tx, groundY);
            ctx.lineTo(tx, groundY + len);
        }
        ctx.stroke();

        // Novel Visuals: Distributed Request Trace + CI/CD Compression + Idempotent Echoes
        drawRequestTrace(ctx, groundY, camX, w, time);
        drawCicdCompression(ctx, groundY, camX, w);
        drawIdempotentEchoes(ctx, groundY);

        // 4. Turbo Boost Strips
        for (const bp of runtimeBoosts) {
            if (bp.x + bp.w < camX - 40 || bp.x > camX + w + 40) continue;
            const zColor = getZoneAtX(bp.x).accent;
            ctx.fillStyle = hexToRgba(zColor, 0.14);
            ctx.fillRect(bp.x, groundY - 6, bp.w, 6);

            const shift = prefersReducedMotion() ? 0 : (time * 55) % 18;
            ctx.strokeStyle = zColor;
            ctx.lineWidth = 1.6;
            for (let cx = bp.x + 10 + shift; cx < bp.x + bp.w - 8; cx += 18) {
                ctx.beginPath();
                ctx.moveTo(cx - 4, groundY - 12);
                ctx.lineTo(cx + 2, groundY - 8);
                ctx.lineTo(cx - 4, groundY - 4);
                ctx.stroke();
            }
            ctx.font = "600 9px 'JetBrains Mono', monospace";
            ctx.fillStyle = zColor;
            ctx.textAlign = "center";
            ctx.fillText(bp.label, bp.x + bp.w / 2, groundY + 18);
        }

        // 5. Static & Moving Platforms
        for (const plat of runtimePlatforms) {
            if (plat.curX + plat.w < camX - 60 || plat.curX > camX + w + 60) continue;
            const py = groundY - plat.y;
            const flash = state.platformFlash.get(plat) || 0;
            const zColor = getZoneAtX(plat.curX).accent;

            if (plat.moveX) {
                ctx.strokeStyle = hexToRgba(zColor, 0.16);
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(plat.baseX - plat.moveX, py + 6);
                ctx.lineTo(plat.baseX + plat.moveX + plat.w, py + 6);
                ctx.stroke();
                ctx.setLineDash([]);
            } else {
                ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
                ctx.lineWidth = 1;
                ctx.setLineDash([3, 5]);
                ctx.beginPath();
                ctx.moveTo(plat.curX + 14, py + 12);
                ctx.lineTo(plat.curX + 14, groundY);
                ctx.moveTo(plat.curX + plat.w - 14, py + 12);
                ctx.lineTo(plat.curX + plat.w - 14, groundY);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            const traceLit = typeof plat.traceSpan === "number" && state.traceSpans.has(plat.traceSpan);
            ctx.fillStyle = flash > 0 ? hexToRgba(zColor, 0.25 * flash) : traceLit ? hexToRgba(zColor, 0.12) : "rgba(12, 18, 28, 0.85)";
            ctx.strokeStyle = flash > 0 || traceLit ? zColor : "rgba(255, 255, 255, 0.34)";
            ctx.lineWidth = flash > 0 || traceLit ? 2 : 1.4;
            ctx.beginPath();
            ctx.roundRect(plat.curX, py, plat.w, 12, 6);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = hexToRgba(zColor, 0.88);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(plat.curX + 8, py + 1);
            ctx.lineTo(plat.curX + plat.w - 8, py + 1);
            ctx.stroke();

            if (plat.label) {
                ctx.font = "500 9.5px 'JetBrains Mono', monospace";
                ctx.fillStyle = flash > 0 || traceLit ? "#ffffff" : "rgba(255, 255, 255, 0.52)";
                ctx.textAlign = "center";
                ctx.fillText(plat.label, plat.curX + plat.w / 2, py + 24);
            }
        }

        // 6. Spring Jump Pads
        for (const pad of LEVEL.jumpPads) {
            if (pad.x < camX - 40 || pad.x > camX + w + 40) continue;
            const pulse = prefersReducedMotion() ? 0 : Math.sin(time * 5) * 3;
            const zColor = getZoneAtX(pad.x).accent;
            ctx.strokeStyle = zColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(pad.x - 16, groundY - 2);
            ctx.lineTo(pad.x + 16, groundY - 2);
            ctx.stroke();

            for (let c = 0; c < 2; c++) {
                const cy = groundY - 9 - c * 7 - pulse * 0.6;
                ctx.strokeStyle = hexToRgba(zColor, 0.85 - c * 0.3);
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(pad.x - 8, cy + 4);
                ctx.lineTo(pad.x, cy);
                ctx.lineTo(pad.x + 8, cy + 4);
                ctx.stroke();
            }
        }

        // 7. Aerial Bounce Nodes
        for (const bn of runtimeBounces) {
            if (bn.x < camX - 50 || bn.x > camX + w + 50) continue;
            const by = groundY - bn.y + (prefersReducedMotion() ? 0 : Math.sin(time * 3 + bn.x) * 4);
            const active = bn.cooldown <= 0;
            ctx.strokeStyle = active ? "rgba(56, 189, 248, 0.9)" : "rgba(255,255,255,0.2)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(bn.x, by, active ? 13 : 9, 0, Math.PI * 2);
            ctx.stroke();
            if (active) {
                ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(bn.x - 4, by + 2);
                ctx.lineTo(bn.x, by - 3);
                ctx.lineTo(bn.x + 4, by + 2);
                ctx.stroke();
            }
        }

        // 8. Collectible Diamond Orbs
        for (const orb of LEVEL.orbs) {
            if (state.progress.collectedOrbs.includes(orb.id)) continue;
            if (orb.x < camX - 50 || orb.x > camX + w + 50) continue;
            const oy = groundY - orb.y + (prefersReducedMotion() ? 0 : Math.sin(time * 3.5 + orb.x * 0.02) * 5);
            const zColor = getZoneAtX(orb.x).accent;

            const pr = 13 + (prefersReducedMotion() ? 0 : Math.sin(time * 4 + orb.x) * 3);
            ctx.strokeStyle = hexToRgba(zColor, 0.34);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(orb.x, oy, pr, 0, Math.PI * 2);
            ctx.stroke();

            ctx.save();
            ctx.translate(orb.x, oy);
            ctx.rotate(prefersReducedMotion() ? Math.PI / 4 : time * 1.4 + orb.x * 0.01);
            ctx.fillStyle = hexToRgba(zColor, 0.24);
            ctx.strokeStyle = zColor;
            ctx.lineWidth = 1.8;
            ctx.fillRect(-6, -6, 12, 12);
            ctx.strokeRect(-6, -6, 12, 12);
            ctx.restore();
        }

        // 9. Flowing Scarf Trail
        const sc = state.player.scarf;
        ctx.strokeStyle = runnerCol;
        ctx.lineWidth = state.progress.goldTrail && state.progress.collectedOrbs.length >= LEVEL.orbs.length ? 3 : 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sc[0].x, groundY - sc[0].y);
        for (let i = 1; i < sc.length; i++) ctx.lineTo(sc[i].x, groundY - sc[i].y);
        ctx.stroke();

        // 10. Dash/Turbo Afterimages
        for (const img of state.afterimages) {
            const a = (img.life / img.maxLife) * 0.35;
            drawRunner(ctx, img.x, groundY, img.y, { ...state.player, facing: img.facing, squash: 1 }, runnerCol, a);
        }

        // 11. Vector Runner
        drawRunner(ctx, state.player.x, groundY, state.player.y, state.player, runnerCol, 1);

        // 12. Shockwaves & Sparks
        for (const r of state.rings) {
            ctx.strokeStyle = hexToRgba(r.color, Math.max(0, r.life / r.maxLife));
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(r.x, groundY - r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (const s of state.sparks) {
            ctx.fillStyle = s.color;
            ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
            ctx.fillRect(s.x - 1.5, groundY - s.y - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;

        ctx.restore();
    }

    function resize() {
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        state.viewW = rect.width;
        state.viewH = rect.height;
        state.groundY = Math.round(rect.height - Math.min(86, Math.max(54, rect.height * 0.14)));
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        syncWorldLayer();
    }

    function loop(ts) {
        const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
        lastTime = ts;
        if (state.active && state.tabVisible && canvas) {
            update(dt);
            render();
        }
        requestAnimationFrame(loop);
    }

    function isInteractiveTarget(target) {
        if (!target || !target.tagName) return false;
        const tag = target.tagName;
        if (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(tag)) return true;
        return Boolean(target.closest && target.closest("button, a, input, textarea, select, [role='dialog']"));
    }

    function init() {
        canvas = document.getElementById("platformer-canvas");
        if (!canvas) return;
        ctx = canvas.getContext("2d");
        resize();
        window.addEventListener("resize", resize);

        window.addEventListener("blur", clearHeldInputs);
        document.addEventListener("visibilitychange", () => {
            state.tabVisible = !document.hidden;
            if (!state.tabVisible) clearHeldInputs();
            else lastTime = performance.now();
        });

        window.addEventListener("keydown", (e) => {
            // Safe Alt+P shortcut instead of hijacking Tab!
            if (e.altKey && e.code === "KeyP") {
                e.preventDefault();
                if (window.PortfolioUI) window.PortfolioUI.toggleMode();
                return;
            }
            if (!state.active) return;
            // Don't hijack Space/Arrows when a button, link, or dialog has keyboard focus!
            if (isInteractiveTarget(e.target)) return;

            if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
                e.preventDefault();
            }
            if (!state.keys[e.code]) {
                if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") triggerJump();
                else if (e.code === "ShiftLeft" || e.code === "ShiftRight") triggerDash();
            }
            state.keys[e.code] = true;
        });

        window.addEventListener("keyup", (e) => {
            state.keys[e.code] = false;
        });

        // Wheel glides runner EXCEPT over scrollable UI (#route-bar, #run-popover, scrollable .world-block)
        const viewEl = document.getElementById("platformer-view");
        if (viewEl) {
            viewEl.addEventListener("wheel", (e) => {
                if (!state.active) return;
                if (e.target && e.target.closest("#route-bar, #run-popover")) return;
                const block = e.target && e.target.closest(".world-block");
                if (block && block.scrollHeight > block.clientHeight + 2) return;

                e.preventDefault();
                let rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
                if (e.deltaMode === 1) rawDelta *= 24;
                else if (e.deltaMode === 2) rawDelta *= 240;
                state.wheelImpulse = Math.max(-160, Math.min(160, state.wheelImpulse + rawDelta * 0.95));
            }, { passive: false });
        }

        canvas.addEventListener("pointerdown", (e) => {
            if (!state.active) return;
            canvas.focus({ preventScroll: true });
            markRunStarted();
            const rect = canvas.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;
            if (cy < state.groundY - 140) triggerJump();
            state.autoTargetX = Math.max(40, Math.min(LEVEL.worldWidth - 60, cx + state.camX));
        });

        document.querySelectorAll("[data-ctrl]").forEach((btn) => {
            const c = btn.dataset.ctrl;
            btn.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                if (c === "jump") triggerJump();
                else if (c === "dash") triggerDash();
                else {
                    markRunStarted();
                    state.touch[c] = true;
                }
            });
            const release = () => { if (c === "left" || c === "right") state.touch[c] = false; };
            btn.addEventListener("pointerup", release);
            btn.addEventListener("pointerleave", release);
            btn.addEventListener("pointercancel", release);
        });

        lastTime = performance.now();
        requestAnimationFrame(loop);
    }

    return {
        init,
        state,
        startFreshRun,
        warpToZone,
        focusCameraOnX,
        triggerJump,
        triggerDash,
        toggleGoldTrail,
        resetRun,
        refreshWorldBlocks,
        setActive(val) {
            state.active = val;
            if (!val) clearHeldInputs();
            else {
                lastTime = performance.now();
                setTimeout(resize, 20);
            }
        }
    };
})();
