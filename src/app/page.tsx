"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Keyboard } from "swiper/modules";

// ─── Add to your global CSS / layout.js ───────────────────────
// import "swiper/css";
// import "swiper/css/navigation";
// import "swiper/css/pagination";
// ──────────────────────────────────────────────────────────────

const GAMES = [
  {
    title: "ESCAPE THE LAVA",
    genre: "Survival · Adventure",
    image: "/images/escape_the_lava.jpg",
    c1: "#ff6a00",
    c2: "#ff2d00",
    accent: "#ff8c42",
    tag: "HOT",
    howToPlay: [
      "Jump across platforms to survive",
      "Collect diamonds for bonus points",
      "Avoid the rising lava at all costs!",
    ],
    animType: "lava",
  },
  {
    title: "FIND THE COLOR",
    genre: "Puzzle · Casual",
    image: "/images/find_the_color.jpg",
    c1: "#ffe600",
    c2: "#ff2d78",
    accent: "#ff2d78",
    tag: "FUN",
    howToPlay: [
      "Match the color shown on screen",
      "Tap the correct color tile fast",
      "Speed bonus for quick answers!",
    ],
    animType: "color",
  },
  {
    title: "RED LIGHT GREEN LIGHT",
    genre: "Action · Multiplayer",
    image: "/images/red_light_green_light.jpg",
    c1: "#00ff44",
    c2: "#ff1a1a",
    accent: "#00ff44",
    tag: "LIVE",
    howToPlay: [
      "Move on GREEN, freeze on RED",
      "Get caught moving = eliminated",
      "First to the finish line wins!",
    ],
    animType: "redgreen",
  },
  {
    title: "SHARP SHOOTER",
    genre: "Shooter · Sci-Fi",
    image: "/images/shooter.jpg",
    c1: "#00aaff",
    c2: "#ff2d78",
    accent: "#00aaff",
    tag: "PVP",
    howToPlay: [
      "Aim and fire at enemy targets",
      "Headshots deal double damage",
      "Last team standing wins the match!",
    ],
    animType: "shooter",
  },
];

/* ══════════════════════════════════════════
   CANVAS ANIMATIONS — per game type
══════════════════════════════════════════ */
function ha(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}

const ANIMS = {
  lava(ctx, W, H, t, c1) {
    ctx.fillStyle = "#080210";
    ctx.fillRect(0, 0, W, H);
    const rise = Math.min(t * 0.28, H * 0.54);
    const lavaY = H - rise;
    const lg = ctx.createRadialGradient(W / 2, lavaY, 0, W / 2, lavaY, W * 0.8);
    lg.addColorStop(0, ha(c1, 0.3)); lg.addColorStop(1, "transparent");
    ctx.fillStyle = lg; ctx.fillRect(0, lavaY - 70, W, H);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 4) {
      const y = lavaY + Math.sin(x * 0.04 + t * 0.08) * 10 + Math.sin(x * 0.02 + t * 0.05) * 6;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    const lavGrad = ctx.createLinearGradient(0, lavaY, 0, H);
    lavGrad.addColorStop(0, "#ff6a00"); lavGrad.addColorStop(0.3, "#ff2200"); lavGrad.addColorStop(1, "#8b0000");
    ctx.fillStyle = lavGrad; ctx.fill();
    [[W * 0.15, H * 0.72], [W * 0.5, H * 0.58], [W * 0.82, H * 0.45]].forEach(([px, py], i) => {
      const floatY = py - rise + Math.sin(t * 0.05 + i) * 4;
      if (floatY > 20 && floatY < H - 10) {
        ctx.fillStyle = "#2a1a0a";
        ctx.beginPath(); ctx.roundRect(px - 44, floatY, 88, 14, 4); ctx.fill();
        ctx.strokeStyle = ha(c1, 0.6); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(px - 44, floatY, 88, 14, 4); ctx.stroke();
      }
    });
    const px = W * 0.5 + Math.sin(t * 0.03) * (W * 0.08);
    const py = H * 0.58 - rise - 32;
    if (py > 10 && py < H * 0.85) {
      ctx.save(); ctx.translate(px, py);
      ctx.fillStyle = "#e8c090"; ctx.beginPath(); ctx.arc(0, -16, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1a3a6a"; ctx.fillRect(-10, -6, 20, 22); ctx.restore();
    }
    [W * 0.28, W * 0.72].forEach((dx, i) => {
      const dy = H * 0.28 + Math.sin(t * 0.06 + i * 2) * 12;
      ctx.save(); ctx.translate(dx, dy);
      ctx.shadowBlur = 14; ctx.shadowColor = "#00e5ff"; ctx.fillStyle = ha("#00e5ff", 0.9);
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, 0); ctx.lineTo(0, 14); ctx.lineTo(-10, 0);
      ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.restore();
    });
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(10, 10, 165, 26);
    ctx.fillStyle = c1; ctx.font = "bold 10px 'Orbitron',monospace";
    ctx.fillText(`ALTITUDE  ${(rise * 2).toFixed(0)}m`, 18, 27);
  },

  color(ctx, W, H, t, c1) {
    ctx.fillStyle = "#06080f"; ctx.fillRect(0, 0, W, H);
    const colors = ["#ff2d78", "#ffe600", "#00ff88", "#00e5ff", "#ff6a00", "#9b59ff"];
    const cols = 3, pad = 18, gap = 10;
    const cw = (W - pad * 2 - gap * (cols - 1)) / cols;
    const ch = 54;
    const target = colors[Math.floor(t / 90) % colors.length];
    colors.slice(0, 6).forEach((col, i) => {
      const cx = pad + (i % cols) * (cw + gap);
      const cy = H * 0.36 + Math.floor(i / cols) * (ch + gap);
      const pulse = col === target ? 0.85 + Math.sin(t * 0.15) * 0.15 : 0.38;
      ctx.fillStyle = ha(col, pulse); ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 8); ctx.fill();
      if (col === target) {
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 8); ctx.stroke();
      }
    });
    ctx.fillStyle = "rgba(0,0,0,0.72)"; ctx.fillRect(0, 0, W, H * 0.32);
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px 'Orbitron',monospace";
    ctx.textAlign = "center"; ctx.fillText("FIND THIS COLOR", W / 2, H * 0.11);
    ctx.fillStyle = target; ctx.shadowBlur = 20; ctx.shadowColor = target;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.22, 20, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.textAlign = "left";
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(10, H - 36, 150, 26);
    ctx.fillStyle = c1; ctx.font = "bold 10px 'Orbitron',monospace";
    ctx.fillText(`SCORE  ${(t * 7) % 9999 | 0}`, 18, H - 17);
  },

  redgreen(ctx, W, H, t, c1) {
    const phase = Math.floor(t / 80) % 2;
    const phaseColor = phase === 0 ? "#00ff44" : "#ff1a1a";
    ctx.fillStyle = "#040a04"; ctx.fillRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, ha(phaseColor, 0.07)); bg.addColorStop(1, "transparent");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = ha("#fff", 0.05); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, H * 0.22 + i * (H * 0.16)); ctx.lineTo(W, H * 0.22 + i * (H * 0.16)); ctx.stroke();
    }
    ctx.fillStyle = "rgba(0,0,0,0.72)"; ctx.fillRect(W / 2 - 32, 14, 64, 66);
    ctx.strokeStyle = "#333"; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 32, 14, 64, 66);
    ctx.beginPath(); ctx.arc(W / 2, 37, 13, 0, Math.PI * 2);
    ctx.fillStyle = phase === 1 ? "#ff1a1a" : "#330000";
    ctx.shadowBlur = phase === 1 ? 22 : 0; ctx.shadowColor = "#ff1a1a"; ctx.fill(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(W / 2, 65, 13, 0, Math.PI * 2);
    ctx.fillStyle = phase === 0 ? "#00ff44" : "#003300";
    ctx.shadowBlur = phase === 0 ? 22 : 0; ctx.shadowColor = "#00ff44"; ctx.fill(); ctx.shadowBlur = 0;
    for (let i = 0; i < 5; i++) {
      const baseX = W * 0.06 + i * (W * 0.21);
      const progress = phase === 0 ? ((t % 80) / 80) * 22 : 0;
      const px = (baseX + (t * 0.38 * (phase === 0 ? 1 : 0))) % (W * 0.94);
      const py = H * 0.58 + i * 20 - 44;
      ctx.fillStyle = i === 2 ? c1 : ha("#fff", 0.7);
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = phaseColor; ctx.shadowBlur = 14; ctx.shadowColor = phaseColor;
    ctx.font = "bold 22px 'Orbitron',monospace"; ctx.textAlign = "center";
    ctx.fillText(phase === 0 ? "GO!" : "STOP!", W / 2, H * 0.9);
    ctx.shadowBlur = 0; ctx.textAlign = "left";
  },

  shooter(ctx, W, H, t, c1, c2) {
    ctx.fillStyle = "#03040e"; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 80; i++) {
      const br = 0.3 + 0.5 * Math.sin(t * 0.05 + i);
      ctx.fillStyle = `rgba(255,255,255,${br})`; ctx.fillRect((i * 137) % W, (i * 97) % H, 1.5, 1.5);
    }
    const tx = W * 0.3 + Math.sin(t * 0.04) * W * 0.28;
    const ty = H * 0.32 + Math.cos(t * 0.03) * H * 0.2;
    ctx.strokeStyle = c1; ctx.lineWidth = 1.5;
    const cr = 22;
    ctx.beginPath(); ctx.arc(tx, ty, cr, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - cr - 8, ty); ctx.lineTo(tx + cr + 8, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, ty - cr - 8); ctx.lineTo(tx, ty + cr + 8); ctx.stroke();
    const bAge = t % 40;
    if (bAge < 28) {
      const bx = W / 2 + (tx - W / 2) * (bAge / 28);
      const by = H * 0.76 + (ty - H * 0.76) * (bAge / 28);
      ctx.shadowBlur = 9; ctx.shadowColor = c1; ctx.fillStyle = c1;
      ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    }
    for (let i = 0; i < 4; i++) {
      const ex = W * 0.08 + i * (W * 0.26) + Math.sin(t * 0.03 + i) * 18;
      const ey = H * 0.18 + Math.sin(t * 0.04 + i * 1.2) * 28;
      ctx.strokeStyle = c2; ctx.fillStyle = ha(c2, 0.14); ctx.lineWidth = 2;
      ctx.shadowBlur = 10; ctx.shadowColor = c2;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2, r = 17; ctx[j ? "lineTo" : "moveTo"](ex + Math.cos(a) * r, ey + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    }
    ctx.save(); ctx.translate(W / 2, H * 0.76);
    ctx.strokeStyle = c1; ctx.fillStyle = ha(c1, 0.2); ctx.lineWidth = 2; ctx.shadowBlur = 16; ctx.shadowColor = c1;
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(20, 18); ctx.lineTo(0, 8); ctx.lineTo(-20, 18); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.restore();
    ctx.fillStyle = "rgba(0,0,0,0.65)"; ctx.fillRect(10, H - 38, 160, 26);
    ctx.fillStyle = ha(c1, 0.9); ctx.fillRect(14, H - 32, Math.min(90 + (t * 0.3) % 50, 152), 16);
    ctx.fillStyle = "#fff"; ctx.font = "8px 'Orbitron',monospace"; ctx.fillText("ENERGY", 16, H - 20);
    ctx.fillStyle = c2; ctx.font = "bold 11px 'Orbitron',monospace";
    ctx.textAlign = "right"; ctx.fillText(`×${(t * 2) % 99 | 0}`, W - 14, H - 20); ctx.textAlign = "left";
  },
};

/* ══════════════════════
   HOW TO PLAY CANVAS
══════════════════════ */
function HowToPlayCanvas({ game, isActive }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const tRef = useRef(0);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    if (!isActive) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    tRef.current = 0;

    function frame() {
      ANIMS[game.animType](ctx, W, H, tRef.current, game.c1, game.c2);
      // HOW TO PLAY top bar
      ctx.fillStyle = "rgba(0,0,0,0.68)";
      ctx.fillRect(0, 0, W, 36);
      ctx.fillStyle = game.accent;
      ctx.font = "bold 9px 'Orbitron',monospace";
      ctx.textAlign = "center";
      ctx.fillText("◈  HOW TO PLAY  ◈", W / 2, 23);
      ctx.textAlign = "left";
      tRef.current++;
      rafRef.current = requestAnimationFrame(frame);
    }
    frame();
    return () => cancelAnimationFrame(rafRef.current);
  }, [isActive, game]);

  return (
    <canvas
      ref={canvasRef}
      width={420}
      height={256}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        opacity: isActive ? 1 : 0,
        transition: "opacity 0.5s ease",
        zIndex: 2,
      }}
    />
  );
}

/* ══════════════════════
   MAIN COMPONENT
══════════════════════ */
export default function GameSelect() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const swiperRef = useRef(null);
  const activeGame = GAMES[activeIndex];

  useEffect(() => {
    const t = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(t);
  }, []);

  const handleSlideChange = useCallback((swiper) => {
    setActiveIndex(swiper.realIndex);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600;700&display=swap');

        .fog-root {
          --accent: ${activeGame.c1};
          --accent2: ${activeGame.c2};
          --dim: #3a4060;
          background: #05070f;
          font-family: 'Rajdhani', sans-serif;
          color: #e8eaf6;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
          user-select: none;
        }

        .fog-grid {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image:
            linear-gradient(rgba(0,229,255,.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,.02) 1px, transparent 1px);
          background-size: 50px 50px;
          animation: bgScroll 18s linear infinite;
        }
        .fog-vignette {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background: radial-gradient(ellipse at 50% 50%, transparent 18%, rgba(3,4,10,.93) 100%);
        }
        .fog-glow {
          position: fixed; bottom: -140px; left: 50%; transform: translateX(-50%);
          width: 800px; height: 320px; border-radius: 50%;
          filter: blur(90px); opacity: 0.16; pointer-events: none; z-index: 0;
          transition: background 0.8s ease;
        }
        @keyframes bgScroll { to { background-position: 0 50px; } }

        /* ── Header ── */
        .fog-header {
          position: relative; z-index: 10; text-align: center; margin-bottom: 22px;
        }
        .fog-header .sub {
          font-family: 'Orbitron', monospace; font-size: 10px;
          letter-spacing: 8px; color: var(--dim); text-transform: uppercase; margin-bottom: 6px;
        }
        .fog-header h1 {
          font-family: 'Orbitron', monospace; font-weight: 900;
          font-size: clamp(18px, 3vw, 26px); letter-spacing: 4px;
        }
        .fog-header h1 span {
          color: var(--accent);
          text-shadow: 0 0 24px color-mix(in srgb, var(--accent) 60%, transparent);
          transition: color 0.6s, text-shadow 0.6s;
        }

        /* ── Swiper ── */
        .fog-swiper-wrap {
          position: relative; z-index: 10;
          width: 100%; max-width: 1280px;
          padding: 12px 0 34px;
        }
        .fog-swiper {
          width: 100%;
          padding: 30px 0 !important;
        }

        /* Slides are fixed width, centered */
        .fog-swiper .swiper-slide {
          width: 420px !important;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── Card ── */
        .game-card {
          width: 420px;
          height: 256px;
          border-radius: 8px;
          overflow: hidden;
          position: relative;
          border: 1px solid rgba(255,255,255,.07);
          background: #06080f;
          transition: border-color 0.45s, box-shadow 0.45s, transform 0.45s, opacity 0.45s, filter 0.45s;
          cursor: pointer;
        }

        /* Non-active cards: shrink + dim */
        .fog-swiper .swiper-slide:not(.swiper-slide-active) .game-card {
          transform: scale(0.82);
          opacity: 0.52;
          filter: brightness(0.5) saturate(0.55);
        }
        /* Active card: full */
        .fog-swiper .swiper-slide-active .game-card {
          transform: scale(1);
          opacity: 1;
          filter: none;
          border-color: color-mix(in srgb, var(--accent) 60%, transparent);
          box-shadow:
            0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent),
            0 0 48px color-mix(in srgb, var(--accent) 24%, transparent),
            0 0 100px color-mix(in srgb, var(--accent) 10%, transparent);
        }

        /* Thumbnail */
        .card-img {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover;
          display: block; z-index: 1;
          transition: opacity 0.5s ease;
        }
        .fog-swiper .swiper-slide-active .card-img { opacity: 0; pointer-events: none; }
        .fog-swiper .swiper-slide:not(.swiper-slide-active) .card-img { opacity: 1; }

        /* Overlay (only on non-active) */
        .card-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.88) 100%);
          pointer-events: none; z-index: 3;
          transition: opacity 0.4s;
        }
        .fog-swiper .swiper-slide-active .card-overlay { opacity: 0; }

        /* ── Live badge ── */
        .live-badge {
          position: absolute; top: 12px; right: 12px;
          display: flex; align-items: center; gap: 6px;
          background: rgba(0,0,0,0.55); backdrop-filter: blur(4px);
          padding: 4px 10px; border-radius: 2px;
          font-family: 'Orbitron', monospace; font-size: 8px; letter-spacing: 2px;
          z-index: 6; opacity: 0; transform: translateY(-4px);
          transition: opacity 0.4s, transform 0.4s;
        }
        .fog-swiper .swiper-slide-active .live-badge { opacity: 1; transform: translateY(0); }
        .blink { width: 5px; height: 5px; border-radius: 50%; animation: blk 1s ease-in-out infinite; }
        @keyframes blk { 0%,100%{opacity:1} 50%{opacity:.2} }

        /* ── Corners ── */
        .corner {
          position: absolute; width: 16px; height: 16px;
          pointer-events: none; z-index: 7; opacity: 0; transition: opacity 0.4s;
        }
        .fog-swiper .swiper-slide-active .corner { opacity: 1; }
        .corner.tl { top: 0; left: 0; border-top: 2px solid; border-left: 2px solid; }
        .corner.br { bottom: 0; right: 0; border-bottom: 2px solid; border-right: 2px solid; }

        /* ── Card label (non-active only) ── */
        .card-label {
          position: absolute; bottom: 0; left: 0; right: 0;
          padding: 38px 16px 13px; pointer-events: none; z-index: 4;
          transition: opacity 0.4s;
        }
        .fog-swiper .swiper-slide-active .card-label { opacity: 0; }
        .card-label h3 {
          font-family: 'Orbitron', monospace; font-size: 11px;
          letter-spacing: 2px; color: #fff; text-transform: uppercase;
        }
        .card-label p { font-size: 10px; color: rgba(255,255,255,.4); letter-spacing: 2px; margin-top: 3px; }

        /* ── How-to-play steps (active only, over canvas) ── */
        .htp-steps {
          position: absolute; bottom: 0; left: 0; right: 0;
          padding: 0 14px 11px; z-index: 8; pointer-events: none;
          opacity: 0; transform: translateY(6px);
          transition: opacity 0.5s 0.18s, transform 0.5s 0.18s;
        }
        .fog-swiper .swiper-slide-active .htp-steps { opacity: 1; transform: translateY(0); }
        .htp-step {
          display: flex; align-items: flex-start; gap: 8px;
          margin-bottom: 5px; font-size: 11px; letter-spacing: 0.4px;
          color: rgba(255,255,255,0.9); line-height: 1.3;
          text-shadow: 0 1px 8px rgba(0,0,0,0.9);
        }
        .htp-num {
          font-family: 'Orbitron', monospace; font-size: 9px;
          font-weight: 700; flex-shrink: 0; margin-top: 1px;
        }

        /* ── Info bar ── */
        .info-bar {
          position: relative; z-index: 10; margin-top: 2px;
          display: flex; flex-direction: column; align-items: center; gap: 10px;
        }
        .game-title {
          font-family: 'Orbitron', monospace; font-weight: 700;
          font-size: clamp(15px, 2.2vw, 21px); letter-spacing: 4px;
          text-transform: uppercase; text-align: center;
          color: var(--accent); transition: color 0.6s;
          text-shadow: 0 0 20px color-mix(in srgb, var(--accent) 45%, transparent);
        }
        .game-genre {
          font-size: 11px; letter-spacing: 5px;
          color: rgba(255,255,255,0.42); text-transform: uppercase; text-align: center;
        }

        /* ── Pagination ── */
        .fog-swiper .swiper-pagination { bottom: 2px !important; }
        .fog-swiper .swiper-pagination-bullet {
          width: 18px; height: 3px; border-radius: 2px;
          background: var(--dim); opacity: 1; transition: width 0.3s, background 0.3s;
        }
        .fog-swiper .swiper-pagination-bullet-active {
          width: 32px; background: var(--accent);
          box-shadow: 0 0 8px color-mix(in srgb, var(--accent) 70%, transparent);
        }
        .fog-swiper .swiper-button-next,
        .fog-swiper .swiper-button-prev { display: none; }

        /* ── Nav row ── */
        .nav-row { display: flex; gap: 14px; align-items: center; margin-top: 2px; }
        .nav-btn {
          width: 44px; height: 44px;
          border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
          background: color-mix(in srgb, var(--accent) 7%, transparent);
          color: var(--accent); font-size: 22px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          clip-path: polygon(16% 0%, 100% 0%, 84% 100%, 0% 100%);
          transition: background 0.2s, box-shadow 0.2s, border-color 0.6s, color 0.6s;
        }
        .nav-btn:hover {
          background: color-mix(in srgb, var(--accent) 20%, transparent);
          box-shadow: 0 0 18px color-mix(in srgb, var(--accent) 40%, transparent);
        }
        .play-btn {
          padding: 12px 38px;
          background: linear-gradient(135deg,
            color-mix(in srgb, var(--accent) 20%, transparent),
            color-mix(in srgb, var(--accent) 6%, transparent));
          border: 1px solid var(--accent); color: var(--accent);
          font-family: 'Orbitron', monospace; font-size: 10px;
          letter-spacing: 4px; text-transform: uppercase; cursor: pointer;
          clip-path: polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%);
          transition: background 0.2s, transform 0.15s, box-shadow 0.2s, border-color 0.6s, color 0.6s;
          box-shadow: 0 0 20px color-mix(in srgb, var(--accent) 25%, transparent);
        }
        .play-btn:hover {
          background: color-mix(in srgb, var(--accent) 28%, transparent);
          transform: scale(1.04);
          box-shadow: 0 0 36px color-mix(in srgb, var(--accent) 45%, transparent);
        }

        /* ── Fade-in ── */
        .fog-root.ready .fog-header,
        .fog-root.ready .fog-swiper-wrap,
        .fog-root.ready .info-bar { animation: fadeUp 0.6s ease forwards; }
        .fog-root.ready .fog-swiper-wrap { animation-delay: 0.1s; }
        .fog-root.ready .info-bar { animation-delay: 0.2s; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fog-header, .fog-swiper-wrap, .info-bar { opacity: 0; }
      `}</style>

      <div className={`fog-root${isReady ? " ready" : ""}`}>
        <div className="fog-grid" />
        <div className="fog-vignette" />
        <div className="fog-glow" style={{ background: activeGame.c1 }} />

        {/* Header */}
        <div className="fog-header">
          <div className="sub">FOG Technologies</div>
          <h1>SELECT YOUR <span>GAME</span></h1>
        </div>

        {/* Swiper — 3 visible slides, center is active */}
        <div className="fog-swiper-wrap">
          <Swiper
            className="fog-swiper"
            modules={[Navigation, Pagination, Keyboard]}
            grabCursor
            centeredSlides
            slidesPerView={3}
            spaceBetween={28}
            loop
            keyboard={{ enabled: true }}
            pagination={{ clickable: true }}
            onSwiper={(s) => { swiperRef.current = s; }}
            onSlideChange={handleSlideChange}
            onRealIndexChange={handleSlideChange}
          >
            {GAMES.map((game, i) => {
              const isActive = i === activeIndex;
              return (
                <SwiperSlide key={i}>
                  <div className="game-card">

                    <img
                      className="card-img"
                      src={game.image}
                      alt={game.title}
                      draggable={false}
                    />

                    {/* Animated canvas "how to play" — active only */}
                    <HowToPlayCanvas game={game} isActive={isActive} />

                    <div className="card-overlay" />

                    {/* Badge */}
                    <div className="live-badge" style={{ color: game.accent, borderColor: game.accent }}>
                      <span className="blink" style={{ background: game.accent }} />
                      {game.tag}
                    </div>

                    {/* Corners */}
                    <div className="corner tl" style={{ borderColor: game.accent }} />
                    <div className="corner br" style={{ borderColor: game.accent }} />

                    {/* Thumbnail label */}
                    <div className="card-label">
                      <h3>{game.title}</h3>
                      <p>{game.genre}</p>
                    </div>

                    {/* How-to-play steps over canvas */}
                    <div className="htp-steps">
                      {game.howToPlay.map((step, si) => (
                        <div key={si} className="htp-step">
                          <span className="htp-num" style={{ color: game.accent }}>{si + 1}.</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* Info Bar */}
        <div className="info-bar">
          <div className="game-title">{activeGame.title}</div>
          <div className="game-genre">{activeGame.genre}</div>
          <div className="nav-row">
            <button className="nav-btn" onClick={() => swiperRef.current?.slidePrev()} aria-label="Previous">‹</button>
            <button className="play-btn">▶ &nbsp;PLAY NOW</button>
            <button className="nav-btn" onClick={() => swiperRef.current?.slideNext()} aria-label="Next">›</button>
          </div>
        </div>
      </div>
    </>
  );
}