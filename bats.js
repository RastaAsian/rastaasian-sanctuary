/* ============================================================
   RASTAASIAN SANCTUARY - MUSIC + VISUALIZER (mobile-friendly)
- Floating music orb (play / pause) on every page
- Starts on the first tap/click (phones block silent autoplay)
- Remembers play state + position between pages
- Visualizer is optional (only runs if the page has the canvas)
- Subtle New Year sparkles, 4-point glints & rising champagne shimmer
   ============================================================ */

(function () {
    "use strict";

    const audio = document.getElementById("audio-player");
    if (!audio) return;

    const STATE_KEY = "sanctuaryMusic";
    const canvas = document.getElementById("visualizer-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;

    const titleEl = document.getElementById("track-title");
    if (titleEl) titleEl.textContent = "$UICIDEBOY$ & Night Lovell - Carried Away";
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

    /* ---------- Music orb + New Year Sparkle Layer ---------- */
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
        #sanctuary-sparkle-layer {
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 1;
            overflow: hidden;
        }
        .sanctuary-twinkle {
            position: fixed;
            border-radius: 50%;
            background: radial-gradient(circle, var(--sparkle-core, #fffaf0) 0%, var(--sparkle-glow, #d5b978) 55%, rgba(213, 185, 120, 0) 100%);
            box-shadow: 0 0 8px var(--sparkle-glow, rgba(213, 185, 120, 0.8)), 0 0 16px rgba(244, 239, 232, 0.45);
            pointer-events: none;
            z-index: 1;
            animation: sanctuaryTwinklePulse var(--twinkle-dur, 3.2s) ease-in-out var(--twinkle-delay, 0s) infinite;
        }
        @keyframes sanctuaryTwinklePulse {
            0%, 100% {
                opacity: 0.12;
                transform: scale(0.65);
            }
            50% {
                opacity: var(--twinkle-peak, 0.95);
                transform: scale(1.25);
            }
        }
        .sanctuary-sparkle-star {
            position: fixed;
            background: var(--star-color, #f4efe8);
            clip-path: polygon(
                50% 0%, 61% 39%, 100% 50%, 61% 61%,
                50% 100%, 39% 61%, 0% 50%, 39% 39%
            );
            filter: drop-shadow(0 0 6px var(--star-glow, rgba(213, 185, 120, 0.9)));
            pointer-events: none;
            z-index: 1;
            will-change: transform, opacity;
            animation: sanctuaryStarGlint var(--star-dur, 3.8s) ease-in-out var(--star-delay, 0s) infinite;
        }
        @keyframes sanctuaryStarGlint {
            0%, 100% {
                opacity: 0;
                transform: scale(0.35) rotate(0deg);
            }
            40% {
                opacity: var(--star-peak, 0.92);
                transform: scale(1.15) rotate(18deg);
            }
            65% {
                opacity: 0.35;
                transform: scale(0.8) rotate(32deg);
            }
        }
        .sanctuary-sparkle-mote {
            position: fixed;
            bottom: -12px;
            border-radius: 50%;
            background: radial-gradient(circle, #fffdf8 20%, var(--mote-color, rgba(213, 185, 120, 0.85)) 70%, rgba(213, 185, 120, 0) 100%);
            box-shadow: 0 0 8px var(--mote-color, rgba(213, 185, 120, 0.65));
            pointer-events: none;
            z-index: 1;
            will-change: transform, opacity;
            animation: sanctuarySparkleRise var(--rise-dur, 11s) ease-in-out var(--rise-delay, 0s) infinite;
        }
        @keyframes sanctuarySparkleRise {
            0% {
                transform: translate3d(0, 12px, 0) scale(0.5);
                opacity: 0;
            }
            18% {
                opacity: var(--mote-opacity, 0.8);
                transform: translate3d(calc(var(--drift-x, 18px) * 0.3), -18vh, 0) scale(1.1);
            }
            50% {
                opacity: 0.3;
                transform: translate3d(calc(var(--drift-x, 18px) * -0.2), -52vh, 0) scale(0.85);
            }
            75% {
                opacity: var(--mote-opacity, 0.85);
                transform: translate3d(calc(var(--drift-x, 18px) * 0.55), -78vh, 0) scale(1.15);
            }
            100% {
                transform: translate3d(var(--drift-x, 18px), -106vh, 0) scale(0.4);
                opacity: 0;
            }
        }
        @media (prefers-reduced-motion: reduce) {
            #sanctuary-sparkle-layer {
                display: none !important;
            }
            #music-orb.playing {
                animation: none !important;
            }
        }`;
    document.head.appendChild(style);

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion && document.body) {
        const sparkleLayer = document.createElement("div");
        sparkleLayer.id = "sanctuary-sparkle-layer";
        sparkleLayer.setAttribute("aria-hidden", "true");

        const isMobile = window.innerWidth < 768;
        const twinkleCount = isMobile ? 16 : 26;
        const starCount = isMobile ? 10 : 18;
        const moteCount = isMobile ? 16 : 28;

        const palettes = [
            { core: "#fffdf8", glow: "rgba(213, 185, 120, 0.85)" }, // antique champagne gold
            { core: "#ffffff", glow: "rgba(244, 239, 232, 0.8)" },  // warm ivory white
            { core: "#fff8fc", glow: "rgba(214, 174, 200, 0.72)" }  // soft plum-rose glint
        ];

        for (let i = 0; i < twinkleCount; i++) {
            const dot = document.createElement("span");
            dot.className = "sanctuary-twinkle";
            const p = palettes[i % palettes.length];
            const size = 3 + ((i * 7) % 4);
            const left = ((i * 37 + 9) % 96) + 2;
            const top = ((i * 29 + 7) % 90) + 3;
            const dur = (2.1 + ((i * 11) % 26) / 10).toFixed(1) + "s";
            const delay = (((i * 13) % 25) / 10).toFixed(1) + "s";
            const peak = (0.7 + ((i * 5) % 28) / 100).toFixed(2);

            dot.style.width = size + "px";
            dot.style.height = size + "px";
            dot.style.left = left + "vw";
            dot.style.top = top + "vh";
            dot.style.setProperty("--sparkle-core", p.core);
            dot.style.setProperty("--sparkle-glow", p.glow);
            dot.style.setProperty("--twinkle-dur", dur);
            dot.style.setProperty("--twinkle-delay", "-" + delay);
            dot.style.setProperty("--twinkle-peak", peak);
            sparkleLayer.appendChild(dot);
        }

        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("span");
            star.className = "sanctuary-sparkle-star";
            const p = palettes[(i + 1) % palettes.length];
            const size = 8 + ((i * 5) % 10);
            const left = ((i * 43 + 11) % 94) + 3;
            const top = ((i * 31 + 5) % 88) + 4;
            const dur = (2.8 + ((i * 9) % 28) / 10).toFixed(1) + "s";
            const delay = (((i * 17) % 35) / 10).toFixed(1) + "s";
            const peak = (0.72 + ((i * 7) % 26) / 100).toFixed(2);

            star.style.width = size + "px";
            star.style.height = size + "px";
            star.style.left = left + "vw";
            star.style.top = top + "vh";
            star.style.setProperty("--star-color", p.core);
            star.style.setProperty("--star-glow", p.glow);
            star.style.setProperty("--star-dur", dur);
            star.style.setProperty("--star-delay", "-" + delay);
            star.style.setProperty("--star-peak", peak);
            sparkleLayer.appendChild(star);
        }

        for (let i = 0; i < moteCount; i++) {
            const mote = document.createElement("span");
            mote.className = "sanctuary-sparkle-mote";
            const p = palettes[i % palettes.length];
            const size = 2.5 + ((i * 3) % 4);
            const left = ((i * 19 + 5) % 98) + 1;
            const dur = (9 + ((i * 7) % 8)) + "s";
            const delay = (((i * 17) % 110) / 10).toFixed(1) + "s";
            const drift = ((i % 2 === 0 ? 1 : -1) * (12 + ((i * 11) % 24))) + "px";
            const opacity = (0.55 + ((i * 7) % 35) / 100).toFixed(2);

            mote.style.width = size + "px";
            mote.style.height = size + "px";
            mote.style.left = left + "vw";
            mote.style.setProperty("--mote-color", p.glow);
            mote.style.setProperty("--rise-dur", dur);
            mote.style.setProperty("--rise-delay", "-" + delay);
            mote.style.setProperty("--drift-x", drift);
            mote.style.setProperty("--mote-opacity", opacity);
            sparkleLayer.appendChild(mote);
        }

        document.body.appendChild(sparkleLayer);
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