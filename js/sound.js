// ============================================================================
// Minimalist Synth Audio Engine with Master Gain Mute & Persistence
// ============================================================================

window.SoundFX = (function () {
    const STORAGE_KEY = "akassh_sfx_enabled";
    let ctx = null;
    let masterGain = null;
    let enabled = true;

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === "false") enabled = false;
    } catch {}

    function ensure() {
        if (!enabled) return null;
        if (!ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            ctx = new AC();
            masterGain = ctx.createGain();
            masterGain.gain.value = enabled ? 1 : 0;
            masterGain.connect(ctx.destination);
        }
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        return ctx;
    }

    function tone(freq, dur, type = "sine", peak = 0.045, delay = 0, slideTo = null) {
        const audio = ensure();
        if (!audio || !masterGain) return;
        const t = audio.currentTime + delay;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(t);
        osc.stop(t + dur + 0.02);
    }

    return {
        isEnabled: () => enabled,
        toggle() {
            enabled = !enabled;
            try { localStorage.setItem(STORAGE_KEY, String(enabled)); } catch {}
            if (masterGain && ctx) {
                masterGain.gain.cancelScheduledValues(ctx.currentTime);
                masterGain.gain.setValueAtTime(enabled ? 1 : 0, ctx.currentTime);
            }
            if (enabled) this.zone();
            return enabled;
        },
        jump() { tone(280, 0.14, "sine", 0.04, 0, 520); },
        doubleJump() { tone(420, 0.15, "triangle", 0.04, 0, 760); },
        spring() { tone(220, 0.24, "sine", 0.055, 0, 880); },
        dash() { tone(520, 0.1, "triangle", 0.03, 0, 190); },
        turbo() {
            tone(320, 0.14, "triangle", 0.05, 0, 880);
            tone(540, 0.18, "sine", 0.04, 0.06, 1180);
        },
        bounce() { tone(480, 0.12, "sine", 0.05, 0, 920); },
        trace() {
            tone(523.25, 0.1, "sine", 0.04, 0);
            tone(659.25, 0.12, "sine", 0.04, 0.05);
            tone(783.99, 0.18, "sine", 0.045, 0.1);
        },
        orb() {
            tone(660, 0.09, "sine", 0.045, 0);
            tone(990, 0.13, "sine", 0.04, 0.05);
        },
        zone() {
            tone(440, 0.12, "sine", 0.035, 0);
            tone(554.37, 0.16, "sine", 0.035, 0.06);
        },
        finish() {
            [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
                tone(n, 0.22, "sine", 0.05, i * 0.08);
            });
        }
    };
})();
