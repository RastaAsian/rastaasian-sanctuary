/* ============================================================
   RASTAASIAN SANCTUARY — MUSIC + VISUALIZER (mobile-friendly)
- Floating music orb (play / pause) on every page
- Starts on the first tap/click (phones block silent autoplay)
- Remembers play state + position between pages
- Visualizer is optional (only runs if the page has the canvas)
- Subtle December snow + warm/icy white Christmas twinkle lights
   ============================================================ */

(function () {
    "use strict";

    const audio = document.getElementById("audio-player");
    if (!audio) return;

    const STATE_KEY = "sanctuaryMusic";
    const canvas = document.getElementById("visualizer-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;

    const titleEl = document.getElementById("track-title");
    if (titleEl) titleEl.textContent = "$UICIDEBOY$ & Night Lovell – Carried Away";
    const spotifyEl = document.getElementById("spotify-link");
    if (spotifyEl) spotifyEl.href =
        "https://open.spotify.com/track/1IWDzlzjmhKZQp3dqXfv6W?si=921149ec79a14fd8";

    audio.loop = true;
    audio.preload = "auto";
    audio.setAttribute("playsinline", "");

    /* ---------- Saved state (resume across pages) ---------- */
    function readState() {
        try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {}; }
        catch (e) { return {}; }
    }
    function saveState(extra) {
        try {
            const s = Object.assign(readState(), {
                time: audio.currentTime || 0
            }, extra || {});
            localStorage.setItem(STATE_KEY, JSON.stringify(s));
        } catch (e) { /* storage blocked: ignore */ }
    }

    const saved = readState();
    audio.addEventListener("loadedmetadata", () => {
        if (saved.time && saved.time < (audio.duration || Infinity)) {
            try { audio.currentTime = saved.time; } catch (e) {}
        }
    });

    /* ---------- Visualizer (created only after a tap) ---------- */
    let audioContext = null, analyser = null, dataArray = null, drawing = false;

    function setupAnalyser() {
        if (audioContext || !ctx) return;
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            audioContext = new AC();
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            const source = audioContext.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(audioContext.destination);
            dataArray = new Uint8Array(analyser.frequencyBinCount);
        } catch (e) {
            audioContext = null; analyser = null;
        }
    }

    function sizeCanvas() {
        if (!canvas) return;
        canvas.width = canvas.clientWidth || 600;
        canvas.height = canvas.clientHeight || 260;
    }
    window.addEventListener("resize", sizeCanvas);
    sizeCanvas();

    function draw() {
        if (!analyser || audio.paused) { drawing = false; return; }
        requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const n = dataArray.length;
        const barWidth = (canvas.width / n) * 1.5;
        let x = 0;
        for (let i = 0; i < n; i++) {
            const barHeight = dataArray[i] * 1.4;
            const g = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
            g.addColorStop(0, "#541b3d");
            g.addColorStop(0.55, "#b08d57");
            g.addColorStop(1, "#f4efe8");
            ctx.fillStyle = g;
            ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
            x += barWidth + 2;
        }
    }

    function startDrawing() {
        if (ctx && analyser && !drawing) { drawing = true; draw(); }
    }

    /* ---------- Music orb + White Christmas Twinkle & Snow ---------- */
    const style = document.createElement("style");
    style.textContent = `
        #music-orb {
            position: fixed; right: 16px; bottom: 16px; z-index: 10000;
            width: 52px; height: 52px; border-radius: 50%;
            border: 1px solid rgba(213, 185, 120, 0.72);
            background: radial-gradient(circle at top, rgba(84, 27, 61, 0.9), rgba(16, 8, 23, 0.94));
            color: #f4efe8;
            font-size: 22px; line-height: 1; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 0 18px rgba(213, 185, 120, 0.42), 0 0 26px rgba(84, 27, 61, 0.45);
            -webkit-tap-highlight-color: transparent;
        }
        #music-orb.playing { animation: orbPulse 2.4s ease-in-out infinite; }
        @keyframes orbPulse {
            0%,100% { box-shadow: 0 0 14px rgba(213, 185, 120, 0.35), 0 0 20px rgba(115, 31, 69, 0.35); }
            50%     { box-shadow: 0 0 26px rgba(244, 239, 232, 0.65), 0 0 32px rgba(213, 185, 120, 0.55); }
        }
        #music-orb-hint {
            position: fixed; right: 76px; bottom: 28px; z-index: 10000;
            background: rgba(16, 8, 23, 0.92); color: #f4efe8;
            border: 1px solid rgba(213, 185, 120, 0.55); border-radius: 10px;
            padding: 6px 10px; font-size: 13px;
            box-shadow: 0 6px 18px rgba(5, 3, 8, 0.75);
        }
        #sanctuary-winter-layer {
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 1;
            overflow: hidden;
        }
        .sanctuary-twinkle {
            position: fixed;
            border-radius: 50%;
            background: radial-gradient(circle, #ffffff 0%, #f4efe8 52%, rgba(228, 217, 239, 0) 100%);
            box-shadow: 0 0 8px rgba(255, 255, 255, 0.85), 0 0 16px rgba(244, 239, 232, 0.5);
            pointer-events: none;
            z-index: 1;
            animation: sanctuaryTwinklePulse var(--twinkle-dur, 3.6s) ease-in-out var(--twinkle-delay, 0s) infinite;
        }
        @keyframes sanctuaryTwinklePulse {
            0%, 100% {
                opacity: 0.22;
                transform: scale(0.8);
            }
            50% {
                opacity: var(--twinkle-peak, 0.92);
                transform: scale(1.22);
            }
        }
        .sanctuary-snowflake {
            position: fixed;
            top: -12px;
            border-radius: 50%;
            background: radial-gradient(circle, #ffffff 30%, rgba(228, 217, 239, 0.75) 100%);
            box-shadow: 0 0 6px rgba(255, 255, 255, 0.55);
            pointer-events: none;
            z-index: 1;
            will-change: transform;
            animation: sanctuarySnowFall var(--fall-dur, 12s) linear var(--fall-delay, 0s) infinite;
        }
        @keyframes sanctuarySnowFall {
            0% {
                transform: translate3d(0, -14px, 0);
                opacity: 0;
            }
            12% {
                opacity: var(--flake-opacity, 0.75);
            }
            88% {
                opacity: var(--flake-opacity, 0.75);
            }
            100% {
                transform: translate3d(var(--drift-x, 24px), 104vh, 0);
                opacity: 0;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            #sanctuary-winter-layer {
                display: none !important;
            }
            #music-orb.playing {
                animation: none !important;
            }
        }`;
    document.head.appendChild(style);

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion && document.body) {
        const winterLayer = document.createElement("div");
        winterLayer.id = "sanctuary-winter-layer";
        winterLayer.setAttribute("aria-hidden", "true");

        const isMobile = window.innerWidth < 768;
        const flakeCount = isMobile ? 22 : 38;
        const twinkleCount = isMobile ? 14 : 24;

        for (let i = 0; i < twinkleCount; i++) {
            const light = document.createElement("span");
            light.className = "sanctuary-twinkle";
            const size = 3 + ((i * 7) % 5);
            const left = ((i * 37 + 9) % 96) + 2;
            const top = ((i * 29 + 7) % 88) + 4;
            const dur = (2.6 + ((i * 11) % 30) / 10).toFixed(1) + "s";
            const delay = (((i * 13) % 25) / 10).toFixed(1) + "s";
            const peak = (0.65 + ((i * 5) % 30) / 100).toFixed(2);

            light.style.width = size + "px";
            light.style.height = size + "px";
            light.style.left = left + "vw";
            light.style.top = top + "vh";
            light.style.setProperty("--twinkle-dur", dur);
            light.style.setProperty("--twinkle-delay", "-" + delay);
            light.style.setProperty("--twinkle-peak", peak);
            winterLayer.appendChild(light);
        }

        for (let i = 0; i < flakeCount; i++) {
            const flake = document.createElement("span");
            flake.className = "sanctuary-snowflake";
            const size = 2.5 + ((i * 3) % 4);
            const left = ((i * 19 + 5) % 98) + 1;
            const dur = (9 + ((i * 7) % 9)) + "s";
            const delay = (((i * 17) % 120) / 10).toFixed(1) + "s";
            const drift = ((i % 2 === 0 ? 1 : -1) * (14 + ((i * 11) % 26))) + "px";
            const opacity = (0.45 + ((i * 7) % 40) / 100).toFixed(2);

            flake.style.width = size + "px";
            flake.style.height = size + "px";
            flake.style.left = left + "vw";
            flake.style.setProperty("--fall-dur", dur);
            flake.style.setProperty("--fall-delay", "-" + delay);
            flake.style.setProperty("--drift-x", drift);
            flake.style.setProperty("--flake-opacity", opacity);
            winterLayer.appendChild(flake);
        }

        document.body.appendChild(winterLayer);
    }

    const orb = document.createElement("button");
    orb.id = "music-orb";
    orb.type = "button";
    orb.setAttribute("aria-label", "Play or pause Sanctuary music");
    document.body.appendChild(orb);

    const hint = document.createElement("div");
    hint.id = "music-orb-hint";
    hint.textContent = "Tap for music 🎵";

    function updateOrb() {
        const playing = !audio.paused;
        orb.textContent = playing ? "⏸" : "▶";
        orb.classList.toggle("playing", playing);
    }

    function removeHint() { if (hint.parentNode) hint.remove(); }

    function start() {
        setupAnalyser();
        if (audioContext && audioContext.state === "suspended") {
            audioContext.resume().catch(() => {});
        }
        return audio.play().then(() => {
            saveState({ playing: true });
            removeHint();
            startDrawing();
        }).catch(() => { /* still blocked: wait for next tap */ });
    }

    function stop() {
        audio.pause();
        saveState({ playing: false });
    }

    orb.addEventListener("click", (e) => {
        e.stopPropagation();
        if (audio.paused) start(); else stop();
    });

    audio.addEventListener("play", () => { updateOrb(); startDrawing(); });
    audio.addEventListener("pause", updateOrb);
    window.addEventListener("pagehide", () => saveState());
    setInterval(() => { if (!audio.paused) saveState(); }, 2000);
    updateOrb();

    /* ---------- Starting rules ----------
       Browsers (especially phones) block sound until the visitor taps.
       1) Try to start right away (works on some desktops).
       2) If blocked, start on the very first tap / click / key press,
          unless the visitor paused the music on an earlier page. */
    const userPaused = saved.playing === false;

    audio.play().then(() => {
        setupAnalyser();
        startDrawing();
    }).catch(() => {
        if (userPaused) return;
        document.body.appendChild(hint);
        const unlock = () => {
            document.removeEventListener("pointerdown", unlock, true);
            document.removeEventListener("touchend", unlock, true);
            document.removeEventListener("keydown", unlock, true);
            if (audio.paused && !userPaused) start();
        };
        document.addEventListener("pointerdown", unlock, true);
        document.addEventListener("touchend", unlock, true);
        document.addEventListener("keydown", unlock, true);
    });
})();