// ============================================================================
// Left-Side Thruster / Hover Descent Engine (Centered Stage + DOM-Synced Shaft)
// Left ~24% of centered 1400px stage = Interactive Thruster Shaft
// Right ~72% of centered 1400px stage = Natural-flow Editorial Portfolio
// ============================================================================

window.PlatformerEngine = (function () {
    const LEVEL = window.PORTFOLIO_DATA.platformer;
    const reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

    function prefersReducedMotion() {
        return !!reducedMotionQuery.matches;
    }

    const runtimeZones = LEVEL.zones.map((z, idx) => ({
        ...z,
        startY: idx * 500,
        endY: (idx + 1) * 500,
        checkpointY: idx * 500 + 180,
        scrollToY: Math.max(0, idx * 500 - 40)
    }));

    const runtimePlatforms = LEVEL.platforms.map((p, idx) => ({
        ...p,
        baseXPct: p.xPct,
        baseY: 220 + idx * 180,
        curXPct: p.xPct,
        curY: 220 + idx * 180,
        prevXPct: p.xPct,
        prevY: 220 + idx * 180
    }));

    let runtimeFuelRings = [];

    const state = {
        active: true,
        tabVisible: !document.hidden,
        simTime: 0,
        viewW: window.innerWidth || 1440,
        viewH: window.innerHeight || 900,
        worldHeight: 3600,
        startY: 220,
        floorY: 3420,
        shaft: { left: 32, width: 320, right: 352 },
        camY: 0,
        controlMode: "scroll", // "scroll" (native browser scroll) | "manual" (direct thruster physics)
        prevScrollFocalY: 220,
        lastScrollPlat: runtimePlatforms[0] || null,
        currentZoneId: "about",
        accent: runtimeZones[0] ? runtimeZones[0].accent : "#39ff14",
        keys: {},
        touch: { left: false, right: false, down: false, thrust: false },
        pointerThrust: false,
        // Subtle in-shaft backend visuals
        traceSpans: new Set(),
        traceResolved: false,
        cicdCompressed: 0,
        cicdTriggered: false,
        idempotentEchoes: [],
        activeConnector: null,
        player: {
            xPct: 0.5,
            x: 192,
            y: 220,
            vx: 0,
            vy: 0,
            facing: 1,
            grounded: true,
            standingPlatform: runtimePlatforms[0] || null,
            fuel: 1.0,
            thrusting: false,
            dropTimer: 0,
            dashTimer: 0,
            dashCooldown: 0,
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
        state.player.scarf.push({ x: state.player.x, y: state.player.y - 30 - i * 4 });
    }
    for (let i = 0; i < 45; i++) {
        state.stars.push({
            xPct: Math.random(),
            y: Math.random() * 2400,
            size: Math.random() < 0.2 ? 1.8 : 1.1,
            phase: Math.random() * Math.PI * 2
        });
    }

    let canvas = null;
    let ctx = null;
    let worldLayer = null;
    let worldSections = [];
    let resizeObserver = null;
    let lastTime = 0;
    let geometrySyncedOnce = false;

    function hexToRgba(hex, alpha) {
        const h = hex.replace("#", "");
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        return `rgba(${r},${g},${b},${alpha})`;
    }

    function getZoneAtY(y) {
        for (const z of runtimeZones) {
            if (y >= z.startY && y < z.endY) return z;
        }
        return runtimeZones[runtimeZones.length - 1];
    }

    function getMaxScrollY() {
        return Math.max(1, state.worldHeight - state.viewH);
    }

    function getScrollFocalY(scrollY = window.scrollY) {
        const maxS = getMaxScrollY();
        const sy = Math.max(0, Math.min(maxS, scrollY));
        const p = sy / maxS;
        const viewAnchor = Math.min(320, Math.max(200, state.viewH * 0.34));
        const baseY = sy + viewAnchor;

        if (p <= 0.06) {
            const t = p / 0.06;
            const s = t * t * (3 - 2 * t);
            return state.startY + (baseY - state.startY) * s;
        }
        if (p >= 0.94) {
            const t = (p - 0.94) / 0.06;
            const s = t * t * (3 - 2 * t);
            return baseY + (state.floorY - baseY) * s;
        }
        return Math.max(state.startY, Math.min(state.floorY, baseY));
    }

    function platRect(plat) {
        const s = state.shaft;
        return {
            x: s.left + plat.curXPct * s.width,
            w: plat.wPct * s.width,
            y: plat.curY
        };
    }

    function clearHeldInputs() {
        state.keys = {};
        state.touch.left = false;
        state.touch.right = false;
        state.touch.down = false;
        state.touch.thrust = false;
        state.pointerThrust = false;
    }

    function enterManualMode() {
        if (state.controlMode !== "manual") {
            state.controlMode = "manual";
            state.camY = window.scrollY;
        }
    }

    function enterScrollMode() {
        if (state.controlMode !== "scroll") {
            state.controlMode = "scroll";
            state.prevScrollFocalY = getScrollFocalY(window.scrollY);
            state.player.vx = 0;
            state.player.vy = 0;
            state.player.thrusting = false;
        }
    }

    function spawnRing(x, y, color, maxR = 36) {
        if (prefersReducedMotion()) return;
        state.rings.push({ x, y, r: 4, maxR, color, life: 0.4, maxLife: 0.4 });
    }

    function spawnSparks(x, y, color, count = 8) {
        if (prefersReducedMotion()) return;
        for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
            const sp = 50 + Math.random() * 105;
            state.sparks.push({
                x, y,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                color,
                life: 0.38 + Math.random() * 0.2,
                maxLife: 0.58
            });
        }
    }

    function triggerPlatformEffects(plat) {
        const r = platRect(plat);
        state.platformFlash.set(plat, 1.0);
        if (plat.linkId) {
            state.activeConnector = { y: r.y, x: r.x + r.w, accent: getZoneAtY(r.y).accent };
            if (window.PortfolioUI) window.PortfolioUI.pulseCard(plat.linkId);
        }
        if (plat.cicdTurbo && !state.cicdTriggered) {
            state.cicdTriggered = true;
            window.SoundFX.turbo();
            spawnSparks(r.x + r.w * 0.5, r.y, "#8be9a8", 12);
        }
        if (typeof plat.traceSpan === "number") {
            const had = state.traceSpans.has(plat.traceSpan);
            state.traceSpans.add(plat.traceSpan);
            if (!had && state.traceSpans.size === 3 && !state.traceResolved) {
                state.traceResolved = true;
                window.SoundFX.trace();
                spawnRing(r.x + r.w / 2, r.y - 14, "#78dce8", 46);
            }
        }
    }

    function triggerJump() {
        enterManualMode();
        const p = state.player;
        if (p.fuel > 0.04) {
            p.vy = Math.min(p.vy, -155);
            p.grounded = false;
            p.standingPlatform = null;
            p.squash = 1.18;
            window.SoundFX.jump();
            spawnSparks(p.x, p.y + 2, state.accent, 5);
        }
    }

    function triggerDrop() {
        enterManualMode();
        const p = state.player;
        if (p.standingPlatform && p.standingPlatform.solid) return;
        p.dropTimer = 0.28;
        p.grounded = false;
        p.standingPlatform = null;
        p.vy = Math.max(p.vy, 230);
    }

    function triggerDash() {
        enterManualMode();
        const p = state.player;
        if (p.dashCooldown > 0) return;
        p.dashTimer = 0.16;
        p.dashCooldown = 0.44;
        p.vx = p.facing * 520;
        p.vy = Math.min(p.vy, -60);
        window.SoundFX.dash();
        spawnRing(p.x, p.y - 22, state.accent, 28);

        // Idempotent retry echo in Experience zone
        const workZone = runtimeZones.find((z) => z.id === "work");
        if (workZone && p.y >= workZone.startY && p.y <= workZone.endY) {
            const s = state.shaft;
            const targetX = p.facing > 0 ? s.right - 22 : s.left + 22;
            state.idempotentEchoes.push({
                startX: p.x,
                startY: p.y - 26,
                targetX,
                targetY: p.y - 26,
                progress: 0,
                resolved: false,
                fade: 1.0
            });
        }
    }

    function startFreshRun() {
        enterManualMode();
        const p = state.player;
        p.dropTimer = 0.34;
        p.grounded = false;
        p.standingPlatform = null;
        p.vy = 260;
        window.SoundFX.dash();
        if (canvas) canvas.focus({ preventScroll: true });
    }

    function warpToZone(zoneId, instant = false) {
        const z = runtimeZones.find((item) => item.id === zoneId);
        if (!z) return;
        enterScrollMode();

        const targetScroll = Math.max(0, Math.min(getMaxScrollY(), z.scrollToY));
        window.scrollTo({
            top: targetScroll,
            behavior: instant || prefersReducedMotion() ? "instant" : "smooth"
        });

        if (instant) {
            const landingPlat = runtimePlatforms.reduce((best, cur) =>
                Math.abs(cur.baseY - z.checkpointY) < Math.abs(best.baseY - z.checkpointY) ? cur : best
            , runtimePlatforms[0]);
            const rect = platRect(landingPlat);
            state.camY = targetScroll;
            state.prevScrollFocalY = getScrollFocalY(targetScroll);
            state.player.x = rect.x + rect.w * 0.5;
            state.player.xPct = (state.player.x - state.shaft.left) / state.shaft.width;
            state.player.y = landingPlat.curY;
            state.player.vx = 0;
            state.player.vy = 0;
            state.player.grounded = true;
            state.player.standingPlatform = landingPlat;
            state.player.fuel = 1.0;
            state.player.thrusting = false;
            state.lastScrollPlat = landingPlat;
            for (let i = 0; i < state.player.scarf.length; i++) {
                state.player.scarf[i].x = state.player.x - i * 4;
                state.player.scarf[i].y = state.player.y - 30;
            }
            syncWorldLayer();
            if (ctx) render();
        } else {
            spawnRing(state.player.x, state.player.y - 20, z.accent, 34);
        }
    }

    function focusCameraOnY(worldY) {
        enterScrollMode();
        const targetScroll = Math.max(0, Math.min(getMaxScrollY(), worldY - 120));
        window.scrollTo({ top: targetScroll, behavior: prefersReducedMotion() ? "instant" : "smooth" });
    }

    // ========================================================================
    // DYNAMIC DOM-SYNCED SHAFT GEOMETRY (Zero overlap on any viewport!)
    // ========================================================================
    function getOffsetTopInWorld(el) {
        if (!el || !worldLayer) return 0;
        const elRect = el.getBoundingClientRect();
        const worldRect = worldLayer.getBoundingClientRect();
        return Math.round(elRect.top - worldRect.top);
    }

    function syncGeometryFromDOM() {
        if (!worldLayer || !state.active) return;
        const totalH = Math.max(window.innerHeight + 120, Math.round(worldLayer.scrollHeight));
        state.worldHeight = totalH;
        state.floorY = Math.max(600, totalH - 130);

        // 1. Measure real section spans for zones
        for (let i = 0; i < runtimeZones.length; i++) {
            const z = runtimeZones[i];
            const sec = worldLayer.querySelector(`.world-section[data-zone-id="${z.id}"]`);
            if (!sec) continue;
            const top = getOffsetTopInWorld(sec);
            z.startY = i === 0 ? 0 : Math.max(0, top - 28);
            z.scrollToY = i === 0 ? 0 : Math.max(0, top - 88);
            z.checkpointY = top + Math.min(180, Math.round(sec.offsetHeight * 0.35));
        }
        for (let i = 0; i < runtimeZones.length; i++) {
            runtimeZones[i].endY = i < runtimeZones.length - 1 ? runtimeZones[i + 1].startY : totalH;
        }

        // 2. Measure every linked card/section so each shaft platform aligns 1:1 with its card
        let prevY = 120;
        for (let i = 0; i < runtimePlatforms.length; i++) {
            const plat = runtimePlatforms[i];
            let targetY = prevY + 140;

            if (plat.anchorType === "floor") {
                targetY = state.floorY;
            } else if (plat.anchorType === "section" && plat.anchorId) {
                const sec = worldLayer.querySelector(`.world-section[data-zone-id="${plat.anchorId}"]`);
                if (sec) targetY = getOffsetTopInWorld(sec) + (plat.offsetY || 150);
            } else if (plat.linkId) {
                const card = worldLayer.querySelector(`[data-card-id="${plat.linkId}"]`);
                if (card) {
                    const top = getOffsetTopInWorld(card);
                    targetY = top + (plat.offsetY || Math.min(90, Math.round(card.offsetHeight * 0.36)));
                }
            }

            if (plat.anchorType !== "floor") {
                targetY = Math.max(prevY + 96, Math.min(state.floorY - 96, targetY));
            }
            plat.baseY = Math.round(targetY);
            plat.curY = plat.baseY;
            plat.prevY = plat.baseY;
            prevY = plat.baseY;
        }

        runtimePlatforms.sort((a, b) => a.baseY - b.baseY);
        state.startY = runtimePlatforms[0] ? runtimePlatforms[0].baseY : 220;

        // 3. Auto-place Fuel Refill Rings cleanly in any tall vertical gap between platforms
        const newRings = [];
        for (let i = 0; i < runtimePlatforms.length - 1; i++) {
            const a = runtimePlatforms[i];
            const b = runtimePlatforms[i + 1];
            const gap = b.baseY - a.baseY;
            if (gap >= 175) {
                const midX = ((a.baseXPct + a.wPct * 0.5) + (b.baseXPct + b.wPct * 0.5)) * 0.5;
                newRings.push({
                    xPct: Math.max(0.24, Math.min(0.76, midX)),
                    y: Math.round((a.baseY + b.baseY) * 0.5),
                    cooldown: 0
                });
            }
        }
        runtimeFuelRings = newRings;

        // Place runner on start platform on first sync
        if (!geometrySyncedOnce) {
            geometrySyncedOnce = true;
            const startPlat = runtimePlatforms[0];
            if (startPlat) {
                const r = platRect(startPlat);
                state.player.x = r.x + r.w * 0.5;
                state.player.y = startPlat.baseY;
                state.player.standingPlatform = startPlat;
                state.lastScrollPlat = startPlat;
                state.prevScrollFocalY = state.startY;
                for (let i = 0; i < state.player.scarf.length; i++) {
                    state.player.scarf[i].x = state.player.x;
                    state.player.scarf[i].y = state.player.y - 30 - i * 4;
                }
            }
        } else {
            state.player.y = Math.max(state.startY, Math.min(state.floorY, state.player.y));
        }
    }

    function refreshWorldBlocks() {
        worldLayer = document.getElementById("world-layer");
        worldSections = worldLayer ? Array.from(worldLayer.querySelectorAll(".world-section")) : [];
        if (resizeObserver) resizeObserver.disconnect();
        const content = worldLayer ? worldLayer.querySelector(".stage-content") : null;
        if (content && window.ResizeObserver) {
            resizeObserver = new ResizeObserver(() => {
                syncGeometryFromDOM();
                syncWorldLayer();
            });
            resizeObserver.observe(content);
        }
        syncGeometryFromDOM();
        syncWorldLayer();
    }

    function syncWorldLayer() {
        if (!worldLayer || !worldSections.length) return;
        const focusY = state.controlMode === "scroll" ? getScrollFocalY(window.scrollY) : state.player.y;
        let closestEl = null;
        let closestDist = Infinity;

        for (const el of worldSections) {
            const by = getOffsetTopInWorld(el);
            const bh = el.offsetHeight || 320;
            const dist = focusY < by ? by - focusY : focusY > by + bh ? focusY - (by + bh) : 0;
            if (dist < closestDist) {
                closestDist = dist;
                closestEl = el;
            }
        }

        for (const el of worldSections) {
            if (el === closestEl) {
                el.style.opacity = "1";
                continue;
            }
            const by = getOffsetTopInWorld(el);
            const bh = el.offsetHeight || 320;
            const dist = focusY < by ? by - focusY : focusY > by + bh ? focusY - (by + bh) : 0;
            const fade = Math.max(0.62, Math.min(1, 1 - (dist - 140) / 520));
            el.style.opacity = fade.toFixed(3);
        }
    }

    // ========================================================================
    // HYBRID UPDATE: NATIVE SCROLL FOLLOWER + THRUSTER DESCENT PHYSICS
    // ========================================================================
    function updateScrollFollower(dt) {
        const p = state.player;
        state.camY = window.scrollY;

        const focalY = getScrollFocalY(state.camY);
        const prevFocal = state.prevScrollFocalY;
        const lowY = Math.min(prevFocal, focalY);
        const highY = Math.max(prevFocal, focalY);

        let idxA = 0;
        for (let i = 0; i < runtimePlatforms.length; i++) {
            if (runtimePlatforms[i].curY <= focalY) idxA = i;
            else break;
        }
        const platA = runtimePlatforms[idxA];
        const platB = runtimePlatforms[Math.min(runtimePlatforms.length - 1, idxA + 1)];
        const rectA = platRect(platA);
        const rectB = platRect(platB);
        const cxA = rectA.x + rectA.w * 0.5;
        const cxB = rectB.x + rectB.w * 0.5;

        let desiredX = cxA;
        let desiredY = platA.curY;
        let restingPlat = platA;

        if (platB !== platA && platB.curY > platA.curY) {
            const span = platB.curY - platA.curY;
            const t = Math.max(0, Math.min(1, (focalY - platA.curY) / span));
            if (t <= 0.16) {
                desiredX = cxA;
                desiredY = platA.curY;
                restingPlat = platA;
            } else if (t >= 0.84) {
                desiredX = cxB;
                desiredY = platB.curY;
                restingPlat = platB;
            } else {
                const u = (t - 0.16) / 0.68;
                const arcLift = prefersReducedMotion() ? 0 : Math.sin(u * Math.PI) * Math.min(36, span * 0.2);
                desiredX = cxA + (cxB - cxA) * u;
                desiredY = platA.curY + span * u - arcLift;
                restingPlat = null;
            }
        }

        const prevX = p.x;
        const prevY = p.y;
        const followRate = prefersReducedMotion() ? 1 : 1 - Math.exp(-20 * dt);
        p.x += (desiredX - p.x) * followRate;
        p.y += (desiredY - p.y) * followRate;

        p.vx = (p.x - prevX) / Math.max(0.008, dt);
        p.vy = (p.y - prevY) / Math.max(0.008, dt);
        if (Math.abs(desiredX - p.x) > 3) p.facing = Math.sign(desiredX - p.x);

        p.grounded = Boolean(restingPlat && Math.abs(p.y - restingPlat.curY) < 8);
        p.standingPlatform = p.grounded ? restingPlat : null;
        p.fuel = 1.0;
        p.thrusting = false;

        if (restingPlat && restingPlat !== state.lastScrollPlat) {
            state.lastScrollPlat = restingPlat;
            p.squash = 0.84;
            triggerPlatformEffects(restingPlat);
        }

        if (highY - lowY > 8) {
            for (const plat of runtimePlatforms) {
                if (plat.curY >= lowY && plat.curY <= highY && plat !== state.lastScrollPlat) {
                    triggerPlatformEffects(plat);
                }
            }
        }

        state.prevScrollFocalY = focalY;
    }

    function updateManualPhysics(dt) {
        const p = state.player;
        const s = state.shaft;
        const runnerCol = state.accent;
        const manualX = (state.keys["ArrowRight"] || state.keys["KeyD"] || state.touch.right ? 1 : 0) -
                        (state.keys["ArrowLeft"] || state.keys["KeyA"] || state.touch.left ? 1 : 0);
        const holdThrust = Boolean(
            state.keys["Space"] || state.keys["ArrowUp"] || state.keys["KeyW"] ||
            state.touch.thrust || state.pointerThrust
        );
        const holdDown = Boolean(state.keys["ArrowDown"] || state.keys["KeyS"] || state.touch.down);

        if (manualX !== 0) p.facing = manualX;
        if (p.dashCooldown > 0) p.dashCooldown -= dt;
        if (p.dropTimer > 0) p.dropTimer -= dt;

        // Horizontal steering
        if (p.dashTimer > 0) {
            p.dashTimer -= dt;
            if (!prefersReducedMotion()) {
                state.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.2, maxLife: 0.2 });
            }
        } else {
            const maxSpeedX = 325;
            const accel = p.grounded ? 2250 : 1600;
            const friction = p.grounded ? 1950 : 480;
            if (manualX !== 0) {
                p.vx += manualX * accel * dt;
                if (Math.abs(p.vx) > maxSpeedX) p.vx = Math.sign(p.vx) * maxSpeedX;
            } else {
                if (Math.abs(p.vx) <= friction * dt) p.vx = 0;
                else p.vx -= Math.sign(p.vx) * friction * dt;
            }
        }

        // Thruster / Hover Descent
        p.thrusting = false;
        if (holdThrust && p.fuel > 0 && p.dashTimer <= 0) {
            p.thrusting = true;
            p.grounded = false;
            p.standingPlatform = null;
            p.fuel = Math.max(0, p.fuel - dt * 0.48);
            p.vy -= 1460 * dt;
            p.vy = Math.max(-390, p.vy);

            if (!prefersReducedMotion() && Math.random() < 0.78) {
                state.sparks.push({
                    x: p.x + (Math.random() - 0.5) * 10,
                    y: p.y + 2,
                    vx: (Math.random() - 0.5) * 44,
                    vy: 145 + Math.random() * 140,
                    color: Math.random() < 0.55 ? runnerCol : "#ffffff",
                    life: 0.22,
                    maxLife: 0.22
                });
            }
        } else {
            const gravity = p.dashTimer > 0 ? 180 : holdDown ? 1340 : 680;
            const maxFall = holdDown ? 580 : 310;
            p.vy = Math.min(maxFall, p.vy + gravity * dt);
        }

        const prevY = p.y;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // Shaft walls (touching wall gently recharges thruster fuel)
        const minX = s.left + 14;
        const maxX = s.right - 14;
        if (p.x <= minX) {
            p.x = minX;
            if (p.vx < 0) p.vx = 0;
            p.fuel = Math.min(1, p.fuel + dt * 1.4);
        } else if (p.x >= maxX) {
            p.x = maxX;
            if (p.vx > 0) p.vx = 0;
            p.fuel = Math.min(1, p.fuel + dt * 1.4);
        }

        if (p.y < 100) { p.y = 100; if (p.vy < 0) p.vy = 0; }

        // Clean one-way platform landing (hold S to glide cleanly past ledges)
        let landedPlat = null;
        if (p.vy >= 0 && !holdDown && p.dropTimer <= 0) {
            for (const plat of runtimePlatforms) {
                const r = platRect(plat);
                const withinX = p.x + 10 >= r.x && p.x - 10 <= r.x + r.w;
                if (withinX && prevY <= r.y + 8 && p.y >= r.y) {
                    const wasNew = !p.grounded || p.standingPlatform !== plat;
                    p.y = r.y;
                    p.vy = 0;
                    p.grounded = true;
                    p.fuel = 1.0;
                    p.standingPlatform = plat;
                    landedPlat = plat;

                    if (wasNew) {
                        p.squash = 0.8;
                        triggerPlatformEffects(plat);
                    }
                    break;
                }
            }
        }
        if (p.y >= state.floorY) {
            const finishPlat = runtimePlatforms[runtimePlatforms.length - 1] || null;
            p.y = state.floorY;
            p.vy = 0;
            p.grounded = true;
            p.fuel = 1.0;
            p.standingPlatform = finishPlat;
            landedPlat = finishPlat;
        }
        if (!landedPlat) {
            p.standingPlatform = null;
            p.grounded = false;
        }

        // Fuel Refill Rings (restore 100% fuel, never bounce upward)
        for (const ring of runtimeFuelRings) {
            const rx = s.left + ring.xPct * s.width;
            if (ring.cooldown <= 0 && Math.hypot(p.x - rx, (p.y - 22) - ring.y) < 32) {
                ring.cooldown = 0.55;
                p.fuel = 1.0;
                window.SoundFX.bounce();
                spawnRing(rx, ring.y, "#78dce8", 40);
                spawnSparks(rx, ring.y, "#78dce8", 7);
            }
        }

        // Smooth camera follow (never snaps back into scroll mode)
        const targetCamY = Math.max(0, Math.min(getMaxScrollY(), p.y - state.viewH * 0.42));
        state.camY += (targetCamY - state.camY) * Math.min(1, dt * 8.5);
        if (Math.abs(window.scrollY - state.camY) > 0.6) {
            window.scrollTo({ top: state.camY, behavior: "instant" });
        }
    }

    function update(dt) {
        state.simTime += dt;
        const p = state.player;
        const s = state.shaft;

        // Moving platforms
        for (const plat of runtimePlatforms) {
            plat.prevXPct = plat.curXPct;
            plat.prevY = plat.curY;
            if (!prefersReducedMotion()) {
                if (plat.moveY) plat.curY = plat.baseY + Math.sin(state.simTime * (plat.speed || 1.4)) * plat.moveY;
                if (plat.moveX) plat.curXPct = plat.baseXPct + Math.sin(state.simTime * (plat.speed || 1.3)) * plat.moveX;
            }
        }
        if (state.controlMode === "manual" && p.grounded && p.standingPlatform) {
            p.x += (p.standingPlatform.curXPct - p.standingPlatform.prevXPct) * s.width;
            p.y += (p.standingPlatform.curY - p.standingPlatform.prevY);
        }

        for (const b of runtimeFuelRings) { if (b.cooldown > 0) b.cooldown -= dt; }
        if (state.cicdTriggered && state.cicdCompressed < 1) {
            state.cicdCompressed = Math.min(1, state.cicdCompressed + dt * 2.2);
        }

        for (let i = state.idempotentEchoes.length - 1; i >= 0; i--) {
            const echo = state.idempotentEchoes[i];
            if (!echo.resolved) {
                echo.progress += dt * 2.8;
                if (echo.progress >= 1) {
                    echo.progress = 1;
                    echo.resolved = true;
                    window.SoundFX.trace();
                    spawnRing(echo.targetX, echo.targetY, "#8be9a8", 36);
                }
            } else {
                echo.fade -= dt * 0.65;
                if (echo.fade <= 0) state.idempotentEchoes.splice(i, 1);
            }
        }

        if (state.controlMode === "scroll") {
            updateScrollFollower(dt);
        } else {
            updateManualPhysics(dt);
        }

        p.xPct = Math.max(0.04, Math.min(0.96, (p.x - s.left) / Math.max(1, s.width)));

        // Zone tracking
        const zoneY = state.controlMode === "scroll" ? getScrollFocalY(window.scrollY) : p.y;
        const zone = getZoneAtY(zoneY);
        if (zone.id !== state.currentZoneId) {
            state.currentZoneId = zone.id;
            state.accent = zone.accent;
            window.SoundFX.zone();
            if (window.PortfolioUI) window.PortfolioUI.updateHUD();
        }

        // Animations & flowing scarf
        if (p.grounded && Math.abs(p.vx) > 15) p.runPhase += dt * (Math.abs(p.vx) * 0.05);
        p.squash += (1 - p.squash) * Math.min(1, dt * 14);

        p.scarf[0].x = p.x - p.facing * 4;
        p.scarf[0].y = p.y - 30;
        for (let i = 1; i < p.scarf.length; i++) {
            const prev = p.scarf[i - 1];
            const cur = p.scarf[i];
            const tx = prev.x - p.facing * 5;
            const ty = prev.y - Math.max(-6, Math.min(6, p.vy * 0.012)) + (prefersReducedMotion() ? 0 : Math.sin(state.simTime * 11 + i * 0.7) * 1.1);
            cur.x += (tx - cur.x) * Math.min(1, dt * 22);
            cur.y += (ty - cur.y) * Math.min(1, dt * 20);
        }

        // Particles cleanup
        for (let i = state.rings.length - 1; i >= 0; i--) {
            const r = state.rings[i];
            r.life -= dt;
            r.r += (r.maxR - r.r) * dt * 9;
            if (r.life <= 0) state.rings.splice(i, 1);
        }
        for (let i = state.sparks.length - 1; i >= 0; i--) {
            const sp = state.sparks[i];
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            sp.vy += 240 * dt;
            sp.life -= dt;
            if (sp.life <= 0) state.sparks.splice(i, 1);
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

        syncWorldLayer();
    }

    // ========================================================================
    // CENTERED LEFT-SHAFT LINE-ART RENDERER
    // ========================================================================
    function drawRunner(ctx, x, y, p, color, alpha = 1) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.scale(2 - p.squash, p.squash);

        const speedRatio = Math.min(1, Math.abs(p.vx) / 310);
        ctx.rotate(p.facing * speedRatio * 0.14);

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const swing = p.grounded ? Math.sin(p.runPhase) * 10 * speedRatio : 5;
        const kneeLift = p.grounded ? Math.max(0, Math.cos(p.runPhase)) * 5 * speedRatio : 6;

        ctx.strokeStyle = "rgba(255,255,255,0.48)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(-swing * 0.5, -8 - kneeLift * 0.3);
        ctx.lineTo(-swing, 0);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(swing * 0.55, -8 - kneeLift);
        ctx.lineTo(swing, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(p.facing * 5.2, -24);
        ctx.lineTo(0, -15);
        ctx.lineTo(-p.facing * 4.2, -24);
        ctx.closePath();
        ctx.fillStyle = "#080a0f";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.lineTo(-swing * 0.7, -20);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -41, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = "#080a0f";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.facing * 3.2, -41.5, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (alpha === 1) {
            if (p.thrusting) {
                const fl = prefersReducedMotion() ? 15 : 13 + Math.random() * 14;
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(-6, 1);
                ctx.lineTo(-2.5, 1 + fl);
                ctx.lineTo(0.5, 1);
                ctx.moveTo(1.5, 1);
                ctx.lineTo(4.5, 1 + fl * 0.92);
                ctx.lineTo(7.5, 1);
                ctx.fill();
            }
            if (p.fuel < 0.99) {
                ctx.strokeStyle = "rgba(255,255,255,0.16)";
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.arc(0, -24, 27, -Math.PI * 0.82, -Math.PI * 0.18);
                ctx.stroke();

                ctx.strokeStyle = p.fuel > 0.25 ? color : "#f87171";
                ctx.beginPath();
                ctx.arc(0, -24, 27, -Math.PI * 0.82, -Math.PI * 0.82 + Math.PI * 0.64 * p.fuel);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    function render() {
        const time = state.simTime;
        const w = state.viewW;
        const h = state.viewH;
        const s = state.shaft;
        const camY = state.camY;
        const runnerCol = state.accent;

        // 1. Clean Obsidian Canvas
        ctx.fillStyle = "#080a0f";
        ctx.fillRect(0, 0, w, h);

        // Subtle ambient accent glow centered around the runner inside the shaft
        const glowY = Math.max(80, Math.min(h - 80, state.player.y - camY));
        const glow = ctx.createRadialGradient(s.left + s.width * 0.5, glowY, 16, s.left + s.width * 0.5, glowY, Math.min(540, w * 0.42));
        glow.addColorStop(0, hexToRgba(state.accent, 0.08));
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        // Subtle stars (low contrast)
        for (const st of state.stars) {
            const sx = st.xPct * w;
            const sy = ((st.y - camY * 0.08) % (h + 80) + (h + 80)) % (h + 80) - 40;
            const alpha = prefersReducedMotion() ? 0.14 : 0.08 + 0.18 * (0.5 + 0.5 * Math.sin(time * 1.5 + st.phase));
            ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
            ctx.fillRect(sx, sy, st.size, st.size);
        }

        // Recessed shaft interior (aligned inside centered stage)
        ctx.fillStyle = "rgba(12, 16, 24, 0.72)";
        ctx.fillRect(s.left, 0, s.width, h);

        // Subtle shaft internal grid
        const step = 64;
        const gyOff = -(camY * 0.25) % step;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.025)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = s.left + step; x < s.right; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        for (let y = gyOff; y < h; y += step) { ctx.moveTo(s.left, y); ctx.lineTo(s.right, y); }
        ctx.stroke();

        ctx.save();
        ctx.translate(0, -camY);

        // 2. Shaft Side Rails + Active Zone Highlight
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.left, 0);
        ctx.lineTo(s.left, state.worldHeight);
        ctx.moveTo(s.right, 0);
        ctx.lineTo(s.right, state.worldHeight);
        ctx.stroke();

        const curZ = getZoneAtY(state.player.y);
        ctx.strokeStyle = hexToRgba(curZ.accent, 0.85);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.left, curZ.startY);
        ctx.lineTo(s.left, curZ.endY);
        ctx.moveTo(s.right, curZ.startY);
        ctx.lineTo(s.right, curZ.endY);
        ctx.stroke();

        // Depth ticks
        const firstTick = Math.floor(camY / 60) * 60;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let ty = firstTick; ty < camY + h + 60; ty += 60) {
            if (ty < 0 || ty > state.worldHeight) continue;
            const len = ty % 300 === 0 ? 8 : 4;
            ctx.moveTo(s.left - len, ty);
            ctx.lineTo(s.left, ty);
            ctx.moveTo(s.right, ty);
            ctx.lineTo(s.right + len, ty);
        }
        ctx.stroke();

        // Zone horizontal hairlines inside shaft
        for (const z of runtimeZones) {
            if (z.startY < camY - 120 || z.startY > camY + h + 120) continue;
            if (z.startY > 10) {
                const isActive = z.id === state.currentZoneId;
                ctx.strokeStyle = isActive ? hexToRgba(z.accent, 0.35) : "rgba(255,255,255,0.06)";
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 6]);
                ctx.beginPath();
                ctx.moveTo(s.left, z.startY);
                ctx.lineTo(s.right, z.startY);
                ctx.stroke();
                ctx.setLineDash([]);

                ctx.font = "500 9.5px 'JetBrains Mono', monospace";
                ctx.fillStyle = isActive ? z.accent : "rgba(255,255,255,0.32)";
                ctx.textAlign = "left";
                ctx.fillText(z.label.toUpperCase(), s.left + 10, z.startY + 15);
            }
        }

        // 3. Active Rightward Connector Line (Left Shaft -> Right Portfolio Content)
        if (state.activeConnector && state.activeConnector.y > camY - 100 && state.activeConnector.y < camY + h + 100) {
            const ac = state.activeConnector;
            ctx.save();
            ctx.strokeStyle = hexToRgba(ac.accent, 0.45);
            ctx.lineWidth = 1.2;
            ctx.setLineDash([3, 5]);
            ctx.beginPath();
            ctx.moveTo(ac.x, ac.y + 5);
            ctx.lineTo(s.right + 28, ac.y + 5);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = ac.accent;
            ctx.beginPath();
            ctx.arc(s.right + 28, ac.y + 5, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 4. Vertical Distributed Request Trace (Stack zone)
        const spanPlats = runtimePlatforms
            .filter((pl) => typeof pl.traceSpan === "number")
            .sort((a, b) => a.traceSpan - b.traceSpan);
        if (spanPlats.length === 3 && spanPlats[2].curY + 120 > camY && spanPlats[0].curY - 120 < camY + h) {
            for (let i = 0; i < 2; i++) {
                const ra = platRect(spanPlats[i]);
                const rb = platRect(spanPlats[i + 1]);
                const ax = ra.x + ra.w * 0.5, ay = ra.y + 6;
                const bx = rb.x + rb.w * 0.5, by = rb.y + 6;
                const lit = state.traceSpans.has(i) && state.traceSpans.has(i + 1);
                ctx.strokeStyle = lit ? "#78dce8" : "rgba(120, 220, 232, 0.18)";
                ctx.lineWidth = lit ? 1.8 : 1;
                if (!lit) ctx.setLineDash([4, 6]);
                ctx.beginPath();
                ctx.moveTo(ax, ay);
                ctx.bezierCurveTo(ax, (ay + by) * 0.5, bx, (ay + by) * 0.5, bx, by);
                ctx.stroke();
                ctx.setLineDash([]);
                if (lit && !prefersReducedMotion()) {
                    const t = (time * 0.9 + i * 0.4) % 1;
                    ctx.fillStyle = "#ffffff";
                    ctx.beginPath();
                    ctx.arc(ax + (bx - ax) * t, ay + (by - ay) * t, 2.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            if (state.traceResolved) {
                const rl = platRect(spanPlats[2]);
                ctx.font = "500 8.5px 'JetBrains Mono', monospace";
                ctx.fillStyle = "#78dce8";
                ctx.textAlign = "center";
                ctx.fillText("200 OK · TRACE 3/3", rl.x + rl.w * 0.5, rl.y - 10);
            }
        }

        // 5. CI/CD Time Compression Bar (Circles.Life ledge)
        const cicdPlat = runtimePlatforms.find((pl) => pl.cicdTurbo);
        if (cicdPlat && cicdPlat.curY > camY - 120 && cicdPlat.curY < camY + h + 120) {
            const cr = platRect(cicdPlat);
            const fullW = cr.w;
            const shortW = fullW * 0.38;
            const curW = fullW - (fullW - shortW) * state.cicdCompressed;
            const by = cr.y - 22;
            ctx.strokeStyle = "rgba(251, 146, 60, 0.24)";
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(cr.x, by, fullW, 6);
            ctx.setLineDash([]);
            ctx.fillStyle = state.cicdTriggered ? "rgba(139, 233, 168, 0.28)" : "rgba(251, 146, 60, 0.24)";
            ctx.strokeStyle = state.cicdTriggered ? "#8be9a8" : "#fb923c";
            ctx.fillRect(cr.x, by, curW, 6);
            ctx.strokeRect(cr.x, by, curW, 6);
            ctx.font = "500 8.5px 'JetBrains Mono', monospace";
            ctx.fillStyle = state.cicdTriggered ? "#8be9a8" : "#fb923c";
            ctx.textAlign = "left";
            ctx.fillText(state.cicdTriggered ? "NODE v18 · -10m CI/CD" : "NODE v8 -> v18", cr.x, by - 4);
        }

        // 6. Idempotent Retry Echoes
        for (const echo of state.idempotentEchoes) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, echo.fade);
            const curX = echo.startX + (echo.targetX - echo.startX) * echo.progress;
            const spread = 12 * (1 - echo.progress);
            ctx.strokeStyle = "#fb923c";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(echo.startX, echo.startY - 8);
            ctx.lineTo(curX, echo.targetY - spread);
            ctx.moveTo(echo.startX, echo.startY + 8);
            ctx.lineTo(curX, echo.targetY + spread);
            ctx.stroke();
            ctx.strokeStyle = echo.resolved ? "#8be9a8" : "#fb923c";
            ctx.beginPath();
            ctx.arc(echo.targetX, echo.targetY, echo.resolved ? 7 : 4.5, 0, Math.PI * 2);
            ctx.stroke();
            if (echo.resolved) {
                ctx.font = "500 8.5px 'JetBrains Mono', monospace";
                ctx.fillStyle = "#8be9a8";
                ctx.textAlign = "center";
                ctx.fillText("200 OK · DEDUPED", echo.targetX, echo.targetY - 12);
            }
            ctx.restore();
        }

        // 7. Platforms inside Vertical Shaft
        for (const plat of runtimePlatforms) {
            const r = platRect(plat);
            if (r.y < camY - 60 || r.y > camY + h + 60) continue;
            const flash = state.platformFlash.get(plat) || 0;
            const zColor = getZoneAtY(r.y).accent;
            const traceLit = typeof plat.traceSpan === "number" && state.traceSpans.has(plat.traceSpan);

            if (plat.moveY) {
                ctx.strokeStyle = hexToRgba(zColor, 0.14);
                ctx.lineWidth = 1;
                ctx.setLineDash([3, 4]);
                ctx.beginPath();
                ctx.moveTo(r.x + r.w / 2, plat.baseY - plat.moveY);
                ctx.lineTo(r.x + r.w / 2, plat.baseY + plat.moveY);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            ctx.fillStyle = flash > 0 ? hexToRgba(zColor, 0.22 * flash) : traceLit ? hexToRgba(zColor, 0.1) : "rgba(14, 19, 29, 0.92)";
            ctx.strokeStyle = flash > 0 || traceLit ? zColor : "rgba(255, 255, 255, 0.26)";
            ctx.lineWidth = flash > 0 || traceLit ? 1.8 : 1.2;
            ctx.beginPath();
            ctx.roundRect(r.x, r.y, r.w, 10, 5);
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = hexToRgba(zColor, 0.8);
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(r.x + 7, r.y + 1);
            ctx.lineTo(r.x + r.w - 7, r.y + 1);
            ctx.stroke();

            if (plat.label) {
                ctx.font = "500 9px 'JetBrains Mono', monospace";
                ctx.fillStyle = flash > 0 || traceLit ? "#ffffff" : "rgba(255, 255, 255, 0.5)";
                ctx.textAlign = "center";
                ctx.fillText(plat.label, r.x + r.w / 2, r.y + 22);
            }
        }

        // 8. Aerial Thruster Fuel Refill Rings
        for (const ring of runtimeFuelRings) {
            if (ring.y < camY - 50 || ring.y > camY + h + 50) continue;
            const rx = s.left + ring.xPct * s.width;
            const ry = ring.y + (prefersReducedMotion() ? 0 : Math.sin(time * 3 + ring.y) * 3);
            const active = ring.cooldown <= 0;
            ctx.save();
            ctx.strokeStyle = active ? "rgba(120, 220, 232, 0.65)" : "rgba(255,255,255,0.16)";
            ctx.lineWidth = active ? 1.5 : 1;
            ctx.setLineDash([4, 3]);
            ctx.beginPath();
            ctx.ellipse(rx, ry, active ? 20 : 15, active ? 7 : 5, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            if (active) {
                ctx.fillStyle = "rgba(120, 220, 232, 0.1)";
                ctx.fill();
            }
            ctx.restore();
        }

        // 9. Flowing Scarf, Afterimages & Runner
        const sc = state.player.scarf;
        ctx.strokeStyle = runnerCol;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sc[0].x, sc[0].y);
        for (let i = 1; i < sc.length; i++) ctx.lineTo(sc[i].x, sc[i].y);
        ctx.stroke();

        for (const img of state.afterimages) {
            drawRunner(ctx, img.x, img.y, { ...state.player, facing: img.facing, squash: 1 }, runnerCol, (img.life / img.maxLife) * 0.32);
        }
        drawRunner(ctx, state.player.x, state.player.y, state.player, runnerCol, 1);

        // 10. Rings & Sparks
        for (const r of state.rings) {
            ctx.strokeStyle = hexToRgba(r.color, Math.max(0, r.life / r.maxLife));
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (const sp of state.sparks) {
            ctx.fillStyle = sp.color;
            ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
            ctx.fillRect(sp.x - 1.5, sp.y - 1.5, 3, 3);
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

        const isCompact = rect.width < 820;
        const stageMax = 1400;
        const pad = isCompact ? 12 : Math.round(Math.max(16, Math.min(32, rect.width * 0.025)));
        const stageW = Math.min(stageMax, rect.width - pad * 2);
        const stageLeft = isCompact ? 12 : Math.round((rect.width - stageW) / 2);
        const shaftW = isCompact
            ? Math.max(116, Math.round(rect.width * 0.26))
            : Math.round(Math.min(340, Math.max(250, stageW * 0.24)));
        const gap = isCompact ? 14 : Math.round(Math.max(28, Math.min(56, stageW * 0.036)));
        const contentLeft = stageLeft + shaftW + gap;
        const contentW = Math.max(220, stageLeft + stageW - contentLeft);

        // Lock CSS custom properties directly to the exact canvas stage metrics
        const root = document.documentElement.style;
        root.setProperty("--stage-pad", `${pad}px`);
        root.setProperty("--stage-left", `${stageLeft}px`);
        root.setProperty("--shaft-w", `${shaftW}px`);
        root.setProperty("--stage-gap", `${gap}px`);
        root.setProperty("--content-left", `${contentLeft}px`);
        root.setProperty("--content-w", `${contentW}px`);

        state.shaft = {
            left: stageLeft,
            width: shaftW,
            right: stageLeft + shaftW
        };
        state.player.x = state.shaft.left + state.player.xPct * state.shaft.width;

        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        syncGeometryFromDOM();
        if (state.controlMode === "scroll") state.camY = window.scrollY;
        syncWorldLayer();
        if (state.active) render();
    }

    function loop(ts) {
        const dt = Math.max(0, Math.min(0.05, (ts - lastTime) / 1000 || 0.016));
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
            if (e.altKey && e.code === "KeyP") {
                e.preventDefault();
                if (window.PortfolioUI) window.PortfolioUI.toggleMode();
                return;
            }
            if (!state.active) return;
            if (isInteractiveTarget(e.target)) return;

            const isMoveKey = ["ArrowLeft", "ArrowRight", "KeyA", "KeyD"].includes(e.code);
            const isActionKey = ["Space", "ArrowUp", "KeyW", "ArrowDown", "KeyS", "ShiftLeft", "ShiftRight"].includes(e.code);

            if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) {
                e.preventDefault();
            }
            if (isMoveKey) enterManualMode();
            if (!state.keys[e.code]) {
                if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") triggerJump();
                else if (e.code === "ArrowDown" || e.code === "KeyS") triggerDrop();
                else if (e.code === "ShiftLeft" || e.code === "ShiftRight") triggerDash();
            }
            if (isMoveKey || isActionKey) state.keys[e.code] = true;
        });

        window.addEventListener("keyup", (e) => {
            state.keys[e.code] = false;
        });

        // Native scroll handoff (passive, never fights manual thruster play)
        window.addEventListener("wheel", () => {
            if (!state.active) return;
            enterScrollMode();
        }, { passive: true });

        window.addEventListener("touchmove", (e) => {
            if (!state.active) return;
            if (e.target && e.target.closest && e.target.closest("#touch-controls")) return;
            enterScrollMode();
        }, { passive: true });

        // Clicking or holding inside the left shaft hovers or drops cleanly
        canvas.addEventListener("pointerdown", (e) => {
            if (!state.active) return;
            const rect = canvas.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;
            if (cx >= state.shaft.left - 16 && cx <= state.shaft.right + 16) {
                canvas.focus({ preventScroll: true });
                const worldY = cy + state.camY;
                if (worldY < state.player.y - 20) {
                    triggerJump();
                    state.pointerThrust = true;
                } else {
                    triggerDrop();
                }
            }
        });
        window.addEventListener("pointerup", () => { state.pointerThrust = false; });
        window.addEventListener("pointercancel", () => { state.pointerThrust = false; });

        document.querySelectorAll("[data-ctrl]").forEach((btn) => {
            const c = btn.dataset.ctrl;
            btn.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                enterManualMode();
                if (c === "jump") { triggerJump(); state.touch.thrust = true; }
                else if (c === "dash") triggerDash();
                else if (c === "down") { triggerDrop(); state.touch.down = true; }
                else state.touch[c] = true;
            });
            const release = () => {
                if (c === "jump") state.touch.thrust = false;
                else if (c === "left" || c === "right" || c === "down") state.touch[c] = false;
            };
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
        focusCameraOnY,
        triggerJump,
        triggerDrop,
        triggerDash,
        refreshWorldBlocks,
        setActive(val) {
            state.active = val;
            if (!val) clearHeldInputs();
            else {
                state.camY = window.scrollY;
                state.prevScrollFocalY = getScrollFocalY(window.scrollY);
                lastTime = performance.now();
                setTimeout(resize, 20);
            }
        }
    };
})();
