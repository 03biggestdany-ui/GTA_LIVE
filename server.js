<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <title>GTAV — Franklin • Trevor • Michael</title>
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #142233;
      touch-action: none;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
      color: #f4f8fc;
    }

    canvas#c {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }

    /* Smooth Loading Overlay */
    #loader {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle at 50% 42%, #1d324a 0%, #0d1624 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      z-index: 100;
      transition: opacity 0.45s ease, visibility 0.45s ease;
    }
    #loader.hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }
    .spinner {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: 3.5px solid rgba(255, 255, 255, 0.14);
      border-top-color: #38bdf8;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    #loaderTitle {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: #f8fafc;
    }
    #barWrap {
      width: 220px;
      height: 6px;
      background: rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      overflow: hidden;
    }
    #barFill {
      width: 8%;
      height: 100%;
      background: linear-gradient(90deg, #38bdf8, #4ade80);
      border-radius: 999px;
      transition: width 0.25s ease;
    }
    #loaderSub {
      font-size: 12px;
      color: rgba(220, 232, 245, 0.82);
      font-weight: 600;
      text-align: center;
      padding: 0 24px;
    }

    /* Read-only Automatic World Status Pill (no manual panel needed!) */
    .status-pill {
      position: fixed;
      top: max(14px, env(safe-area-inset-top));
      left: max(14px, env(safe-area-inset-left));
      z-index: 26;
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
      padding: 6px 13px;
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 999px;
      background: rgba(14, 24, 38, 0.42);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #f4f8fc;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.01em;
      pointer-events: none;
      max-width: calc(100vw - 28px);
    }
    .status-time {
      font-variant-numeric: tabular-nums;
      font-weight: 700;
    }
    .status-sep {
      opacity: 0.42;
      font-size: 9px;
    }

    /* Left Multi-Touch Analog Joystick */
    #joyZone {
      position: fixed;
      bottom: max(26px, env(safe-area-inset-bottom));
      left: max(26px, env(safe-area-inset-left));
      width: 132px;
      height: 132px;
      border-radius: 50%;
      background: rgba(14, 24, 38, 0.36);
      border: 2px solid rgba(255, 255, 255, 0.32);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 20;
      touch-action: none;
    }
    #joyRing {
      position: absolute;
      inset: 14px;
      border-radius: 50%;
      border: 1px dashed rgba(255, 255, 255, 0.18);
      pointer-events: none;
    }
    #joyKnob {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #ffffff, #cbd5e1);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
      pointer-events: none;
      transform: translate3d(0px, 0px, 0);
      will-change: transform;
    }

    /* Right Multi-Touch Rounded Action Buttons */
    #actions {
      position: fixed;
      bottom: max(26px, env(safe-area-inset-bottom));
      right: max(24px, env(safe-area-inset-right));
      display: grid;
      grid-template-columns: repeat(2, 74px);
      gap: 12px;
      z-index: 20;
      touch-action: none;
    }
    .actBtn {
      width: 74px;
      height: 74px;
      border-radius: 50%;
      border: 2px solid rgba(255, 255, 255, 0.38);
      background: rgba(14, 24, 38, 0.48);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #ffffff;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
      cursor: pointer;
      touch-action: none;
      transition: transform 0.08s ease, filter 0.12s ease;
    }
    .actBtn .sub {
      font-size: 9px;
      font-weight: 600;
      opacity: 0.72;
    }
    .actBtn.run {
      border-color: rgba(74, 222, 128, 0.85);
      background: rgba(21, 128, 61, 0.46);
      grid-column: span 2;
      width: 100%;
      height: 48px;
      border-radius: 999px;
      flex-direction: row;
      gap: 6px;
    }
    .actBtn.jump  { border-color: rgba(56, 189, 248, 0.88); background: rgba(2, 132, 199, 0.46); }
    .actBtn.punch { border-color: rgba(249, 115, 22, 0.88); background: rgba(194, 65, 12, 0.46); }
    .actBtn.active {
      transform: scale(0.93);
      filter: brightness(1.3);
      box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.36);
    }

    @media (pointer: fine) {
      #hint {
        position: fixed;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 11px;
        color: rgba(244, 248, 252, 0.68);
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
        pointer-events: none;
        white-space: nowrap;
        z-index: 15;
      }
    }
    @media (pointer: coarse) { #hint { display: none; } }
    .sound-btn {
      position: fixed;
      top: 14px;
      right: 14px;
      z-index: 25;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.36);
      background: rgba(14, 24, 38, 0.48);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #f4f8fc;
      font-size: 17px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.24);
      transition: transform 0.12s ease, background 0.2s ease, border-color 0.2s ease;
    }
    .sound-btn:active { transform: scale(0.92); }
    .sound-btn.active { border-color: rgba(110, 231, 183, 0.90); background: rgba(16, 48, 42, 0.62); }
    .sound-btn.muted { opacity: 0.72; }
    .char-btn {
      position: fixed;
      top: 14px;
      right: 62px;
      z-index: 25;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1px solid rgba(110, 231, 183, 0.72);
      background: rgba(14, 24, 38, 0.52);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #f4f8fc;
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.02em;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.24);
      transition: transform 0.12s ease, background 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
    }
    .char-btn:active { transform: scale(0.92); }
    .char-btn.trevor { border-color: rgba(251, 146, 60, 0.90); background: rgba(68, 30, 12, 0.64); color: #ffedd5; }
    .char-btn.michael { border-color: rgba(56, 189, 248, 0.90); background: rgba(12, 42, 68, 0.64); color: #e0f2fe; }
    .char-btn.loading { opacity: 0.55; pointer-events: none; animation: charPulse 0.8s ease-in-out infinite alternate; }
    @keyframes charPulse { from { transform: scale(0.94); } to { transform: scale(1.04); } }
    .swim-hud {
      position: fixed;
      top: 56px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 22;
      width: min(260px, 68vw);
      padding: 7px 12px 9px;
      border-radius: 14px;
      border: 1px solid rgba(125, 211, 252, 0.38);
      background: rgba(8, 22, 38, 0.56);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #e0f2fe;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.25s ease;
    }
    .swim-hud.visible { opacity: 1; }
    .swim-hud-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .swim-hud-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.16);
      overflow: hidden;
    }
    .swim-hud-fill {
      height: 100%;
      width: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #0284c7, #38bdf8, #7dd3fc);
      transition: width 0.08s linear, background 0.2s ease;
    }
    .swim-hud.low .swim-hud-fill {
      background: linear-gradient(90deg, #b91c1c, #ef4444, #f97316);
    }
    .swim-hud.low {
      border-color: rgba(248, 113, 113, 0.8);
      animation: o2pulse 0.85s ease-in-out infinite;
    }
    @keyframes o2pulse {
      0%, 100% { transform: translateX(-50%) scale(1); }
      50% { transform: translateX(-50%) scale(1.03); }
    }
    .drown-vignette {
      position: fixed;
      inset: 0;
      z-index: 18;
      pointer-events: none;
      opacity: 0;
      background: radial-gradient(circle, rgba(2, 24, 48, 0.12) 35%, rgba(120, 12, 28, 0.65) 100%);
      transition: opacity 0.2s ease;
    }
    canvas.wasted-fx {
      filter: grayscale(100%) contrast(1.12) brightness(0.82);
      transition: filter 1.6s ease-out;
    }
    .drown-overlay {
      position: fixed;
      inset: 0;
      z-index: 40;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      background: radial-gradient(circle, rgba(0, 0, 0, 0.0) 40%, rgba(0, 0, 0, 0.55) 100%);
    }
    .drown-overlay.visible { display: flex; pointer-events: auto; }
    .wasted-band {
      width: 100%;
      padding: 20px 16px 18px;
      background: rgba(0, 0, 0, 0.58);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      text-align: center;
      opacity: 0;
      transform: scale(1.18);
      transition: opacity 0.16s ease-out, transform 0.24s cubic-bezier(0.2, 0.9, 0.25, 1.0);
    }
    .drown-overlay.slam .wasted-band {
      opacity: 1;
      transform: scale(1.0);
    }
    .drown-title {
      font-family: "Impact", "Arial Black", -apple-system, sans-serif;
      font-size: clamp(46px, 12vw, 72px);
      font-weight: 900;
      letter-spacing: 0.08em;
      color: #dc2626;
      text-shadow: 0 3px 18px rgba(0, 0, 0, 0.92), 0 0 2px #000;
      text-transform: uppercase;
      line-height: 1;
    }
    .drown-sub {
      margin-top: 8px;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: #e2e8f0;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.85);
    }
    .respawn-btn {
      margin-top: 22px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.45s ease;
    }
    .drown-overlay.can-respawn .respawn-btn {
      opacity: 1;
      pointer-events: auto;
    }
    .respawn-btn {
      padding: 12px 26px;
      border-radius: 999px;
      border: 1px solid rgba(125, 211, 252, 0.65);
      background: rgba(2, 132, 199, 0.85);
      color: #ffffff;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.05em;
      cursor: pointer;
      touch-action: manipulation;
    }
    .respawn-btn:active { transform: scale(0.95); }
    .actBtn.disabled { opacity: 0.34; pointer-events: none; }
    body.driving #actions { display: none !important; }
    .veh-btn {
      position: fixed;
      left: 50%;
      bottom: 28px;
      transform: translateX(-50%);
      z-index: 26;
      padding: 9px 20px;
      border-radius: 999px;
      border: 1px solid rgba(125, 211, 252, 0.72);
      background: rgba(14, 30, 52, 0.78);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #f8fafc;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
      cursor: pointer;
      display: none;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    .veh-btn.visible { display: inline-flex; align-items: center; gap: 6px; }
    .veh-btn:active { transform: translateX(-50%) scale(0.94); }
    .veh-btn.in-veh {
      top: 62px;
      bottom: auto;
      padding: 8px 18px;
      border-color: rgba(248, 113, 113, 0.85);
      background: rgba(127, 29, 29, 0.82);
    }
    .veh-hud {
      position: fixed;
      right: 16px;
      bottom: 22px;
      z-index: 24;
      display: none;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      pointer-events: none;
    }
    .veh-hud.visible { display: flex; }
    .brake-btn {
      pointer-events: auto;
      padding: 12px 22px;
      border-radius: 999px;
      border: 1.5px solid rgba(251, 146, 60, 0.8);
      background: rgba(120, 32, 16, 0.72);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: #fff7ed;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    .brake-btn:active, .brake-btn.active {
      background: rgba(220, 38, 38, 0.88);
      transform: scale(0.95);
    }
    .speed-pill {
      padding: 8px 14px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(10, 18, 30, 0.68);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #e0f2fe;
      font-size: 13px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      min-width: 108px;
    }
    .speed-main { font-size: 16px; line-height: 1.1; color: #f8fafc; }
    .speed-status { font-size: 10px; font-weight: 700; letter-spacing: 0.09em; color: #7dd3fc; text-transform: uppercase; }
    .speed-status.warn { color: #fbbf24; }
    .speed-status.danger { color: #f87171; }
    .veh-dmg-track {
      width: 100%;
      height: 4px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.16);
      overflow: hidden;
      margin-top: 2px;
      display: none;
    }
    .veh-dmg-track.visible { display: block; }
    .veh-dmg-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #38bdf8, #f59e0b, #ef4444);
      transition: width 0.12s linear;
    }

    /* === GTA V / VI COASTAL MINIMAP (Top-Left, clear of left joystick) === */
    #minimapWrap {
      position: fixed;
      top: max(50px, calc(env(safe-area-inset-top) + 42px));
      left: max(14px, env(safe-area-inset-left));
      z-index: 26;
      width: 138px;
      border-radius: 14px;
      overflow: hidden;
      border: 1.5px solid rgba(255, 255, 255, 0.34);
      background: rgba(10, 18, 30, 0.78);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
      pointer-events: auto;
      touch-action: manipulation;
    }
    #minimap { display: block; width: 138px; height: 102px; }
    #mapDistBadge {
      position: absolute;
      top: 6px;
      left: 7px;
      font-size: 10px;
      font-weight: 800;
      color: #fff;
      text-shadow: 0 1px 4px rgba(0,0,0,0.95);
      font-variant-numeric: tabular-nums;
      display: none;
    }
    #mapDistBadge.visible { display: block; }
    #mapCashBadge {
      position: absolute;
      top: 6px;
      right: 7px;
      font-size: 10px;
      font-weight: 800;
      color: #4ade80;
      text-shadow: 0 1px 4px rgba(0,0,0,0.95);
      font-variant-numeric: tabular-nums;
    }
    .mm-bars {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 3px;
      padding: 4px 5px 5px;
      background: rgba(6, 12, 20, 0.92);
    }
    /* === HELICOPTER COLLECTIVE BUTTONS (iPhone XR friendly) === */
    #heliCtrls {
      position: fixed;
      right: max(16px, env(safe-area-inset-right));
      bottom: max(126px, calc(env(safe-area-inset-bottom) + 114px));
      z-index: 28;
      display: none;
      flex-direction: column;
      gap: 10px;
    }
    body.flying #heliCtrls { display: flex; }
    body.flying #brakeBtn { display: none; }
    .heli-btn {
      width: 60px; height: 54px; border-radius: 16px;
      border: 1.5px solid rgba(56, 189, 248, 0.78);
      background: rgba(12, 34, 58, 0.78);
      backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
      color: #e0f2fe; font-size: 13px; font-weight: 900;
      letter-spacing: 0.04em; touch-action: none;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.42);
    }
    .heli-btn.active { background: rgba(14, 165, 233, 0.85); color: #082f49; transform: scale(0.96); }
    .mm-bar { height: 5px; border-radius: 99px; background: rgba(255,255,255,0.16); overflow: hidden; }
    .mm-bar > i { display: block; height: 100%; border-radius: 99px; width: 100%; transition: width 0.15s linear; }
    #mmHpBar > i { background: #22c55e; }
    #mmArBar > i { background: #3b82f6; }
    #mmO2Bar > i { background: #38bdf8; }
    #mmStBar > i { background: #f59e0b; }
    .mm-bar.low > i { animation: rhPulse 0.45s ease-in-out infinite alternate; background: #ef4444 !important; }
    #minimapWrap { cursor: pointer; }
    /* === FULL-SCREEN INTERACTIVE GPS MAP === */
    #fullMapModal {
      position: fixed; inset: 0; z-index: 60;
      display: none; flex-direction: column; align-items: center; justify-content: center;
      background: rgba(2, 6, 23, 0.88);
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom));
      gap: 10px;
    }
    #fullMapModal.visible { display: flex; }
    .fm-header {
      width: min(94vw, 680px); display: flex; align-items: center; justify-content: space-between;
      color: #f8fafc; font-size: 13px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
    }
    .fm-hint { font-size: 11px; font-weight: 600; color: #94a3b8; text-transform: none; letter-spacing: 0; }
    #fullMapCanvas {
      width: min(94vw, 680px); height: min(68vh, 520px);
      border-radius: 18px; border: 1.5px solid rgba(148, 163, 184, 0.4);
      background: #0c233a; touch-action: none;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
    }
    .fm-actions {
      width: min(94vw, 680px); display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
    }
    .fm-dist {
      color: #fde68a; font-size: 12px; font-weight: 800; font-variant-numeric: tabular-nums;
      padding: 0 10px;
    }
    .fm-btns { display: flex; gap: 8px; }
    .fm-btn {
      height: 36px; padding: 0 14px; border-radius: 999px;
      border: 1px solid rgba(148, 163, 184, 0.45);
      background: rgba(15, 23, 42, 0.85); color: #f8fafc;
      font-size: 11.5px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase;
      cursor: pointer;
    }
    .fm-btn.primary { border-color: rgba(192, 132, 252, 0.85); background: rgba(88, 28, 135, 0.72); color: #faf5ff; }
    .fm-btn.close { border-color: rgba(248, 113, 113, 0.65); background: rgba(127, 29, 29, 0.68); }

    /* === RACE BUTTON & PICKER === */
    .race-btn {
      position: fixed;
      top: 14px;
      right: 110px;
      z-index: 25;
      height: 40px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid rgba(244, 114, 182, 0.85);
      background: rgba(74, 14, 48, 0.62);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #fdf2f8;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      touch-action: manipulation;
      box-shadow: 0 4px 12px rgba(0,0,0,0.28);
    }
    .race-btn:active { transform: scale(0.94); }
    .race-btn.end-mode {
      border-color: rgba(248, 113, 113, 0.92);
      background: rgba(127, 29, 29, 0.82);
    }

    .race-btn.visible {
      display: inline-flex;
    }
    .race-btn.water-mode {
      border-color: rgba(56, 189, 248, 0.88);
      background: rgba(12, 74, 110, 0.68);
    }
    .race-btn.foot-mode {
      border-color: rgba(251, 191, 36, 0.85);
      background: rgba(113, 63, 18, 0.65);
    }
    .race-btn.hidden-btn {
      display: none;
    }
    .rh-lap {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fde68a;
      text-transform: uppercase;
    }
    #rhTime.urgent {
      color: #fb7185;
      animation: rhPulse 0.55s ease-in-out infinite alternate;
    }
    @keyframes rhPulse {
      from { opacity: 1; }
      to { opacity: 0.55; }
    }

    #raceMenu {
      position: fixed;
      top: 62px;
      right: 14px;
      z-index: 32;
      width: 224px;
      padding: 12px;
      border-radius: 16px;
      border: 1px solid rgba(244, 114, 182, 0.45);
      background: rgba(10, 18, 32, 0.90);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      box-shadow: 0 14px 36px rgba(0,0,0,0.55);
      display: none;
      flex-direction: column;
      gap: 8px;
    }
    #raceMenu.visible { display: flex; }
    .rm-title { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #f472b6; }
    .rm-opt {
      width: 100%;
      padding: 9px 11px;
      border-radius: 11px;
      border: 1px solid rgba(255,255,255,0.18);
      background: rgba(255,255,255,0.06);
      color: #f8fafc;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 2px;
      touch-action: manipulation;
    }
    .rm-opt:active { transform: scale(0.97); background: rgba(244, 114, 182, 0.22); }
    .rm-opt strong { font-size: 12.5px; }
    .rm-opt span { font-size: 10px; color: #cbd5e1; }

    /* === ACTIVE RACE HUD (Top Center) === */
    #raceHud {
      position: fixed;
      top: max(14px, env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%);
      z-index: 24;
      display: none;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      pointer-events: none;
    }
    #raceHud.visible { display: flex; }
    .rh-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid rgba(244, 114, 182, 0.72);
      background: rgba(12, 20, 36, 0.78);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      font-size: 12px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: #f8fafc;
      box-shadow: 0 6px 18px rgba(0,0,0,0.35);
      pointer-events: auto;
    }
    .rh-cp { color: #f472b6; }
    .rh-end-btn {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid rgba(248, 113, 113, 0.85);
      background: rgba(153, 27, 27, 0.85);
      color: #fff;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
    }
    #leaveVehWarn {
      display: none;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(251, 191, 36, 0.9);
      background: rgba(120, 53, 15, 0.88);
      color: #fef3c7;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.05em;
      font-variant-numeric: tabular-nums;
    }
    #leaveVehWarn.visible { display: inline-block; animation: o2pulse 0.7s ease-in-out infinite; }

    /* === PROJECTED 3D CHECKPOINT DISTANCE TAG === */
    #cpTag {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 16;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(244, 114, 182, 0.92);
      background: rgba(20, 10, 26, 0.78);
      color: #fdf2f8;
      font-size: 11px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
      display: none;
      transform: translate3d(-999px, -999px, 0);
      will-change: transform;
      text-shadow: 0 1px 3px rgba(0,0,0,0.8);
    }
    #cpTag.visible { display: block; }

    /* === TOAST BANNER (Race Complete / Cancelled / Perk) === */
    #toastBanner {
      position: fixed;
      top: 118px;
      left: 50%;
      transform: translateX(-50%) scale(0.92);
      z-index: 35;
      padding: 10px 20px;
      border-radius: 14px;
      border: 1px solid rgba(255,255,255,0.28);
      background: rgba(10, 18, 32, 0.88);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      color: #f8fafc;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-align: center;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.22s ease, transform 0.22s ease;
    }
    #toastBanner.visible { opacity: 1; transform: translateX(-50%) scale(1.0); }
    #toastBanner.gold { border-color: rgba(250, 204, 21, 0.85); color: #fef08a; }
    #toastBanner.red  { border-color: rgba(248, 113, 113, 0.85); color: #fecaca; }

    /* === GTA RADIAL CHARACTER SWITCH WHEEL === */
    #charWheelOverlay {
      position: fixed;
      inset: 0;
      z-index: 45;
      background: rgba(6, 12, 22, 0.56);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
    }
    #charWheelOverlay.visible { display: flex; }
    .cw-wrap {
      position: relative;
      width: 248px;
      height: 248px;
      border-radius: 50%;
      box-shadow: 0 18px 48px rgba(0,0,0,0.65);
    }
    .cw-slice {
      position: absolute;
      width: 112px;
      height: 112px;
      border-radius: 22px;
      border: 2px solid rgba(255,255,255,0.28);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      color: #f8fafc;
      cursor: pointer;
      touch-action: manipulation;
      transition: transform 0.14s ease, border-color 0.14s ease;
    }
    .cw-slice:active { transform: scale(0.93); }
    .cw-slice.active { border-color: #ffffff; box-shadow: 0 0 22px rgba(255,255,255,0.38); }
    .cw-slice strong { font-size: 26px; font-weight: 900; line-height: 1; }
    .cw-slice span { font-size: 11px; font-weight: 800; letter-spacing: 0.03em; }
    .cw-slice small { font-size: 9px; opacity: 0.85; font-weight: 600; text-align: center; padding: 0 4px; }
    #cwFranklin { top: 4px; left: 68px; background: linear-gradient(145deg, rgba(22, 163, 74, 0.90), rgba(15, 76, 40, 0.92)); }
    #cwMichael  { top: 68px; left: 0px; background: linear-gradient(145deg, rgba(14, 165, 233, 0.90), rgba(12, 62, 98, 0.92)); }
    #cwTrevor   { top: 68px; right: 0px; background: linear-gradient(145deg, rgba(234, 88, 12, 0.90), rgba(124, 45, 18, 0.92)); }
    #cwLocked   { bottom: 4px; left: 68px; background: rgba(30, 41, 59, 0.78); color: rgba(148,163,184,0.8); cursor: default; pointer-events: none; }
    .cw-close-hint {
      position: absolute;
      bottom: -34px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 11px;
      color: #e2e8f0;
      font-weight: 700;
      white-space: nowrap;
    }


    /* === FREE MODE / ONLINE MULTIPLAYER OVERLAY (iPhone XR friendly) === */
    .char-btn.locked { opacity: 0.45; cursor: not-allowed; filter: grayscale(40%); }
    .mp-btn {
      position: fixed;
      top: 14px;
      right: 196px;
      z-index: 25;
      height: 40px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid rgba(56, 189, 248, 0.72);
      background: rgba(14, 24, 38, 0.58);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      color: #e0f2fe;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      touch-action: manipulation;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.26);
    }
    .mp-btn.online {
      border-color: rgba(74, 222, 128, 0.88);
      background: rgba(20, 83, 45, 0.68);
      color: #dcfce7;
    }
    .mp-btn:active { transform: scale(0.94); }
    .mp-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #94a3b8; display: inline-block;
    }
    .mp-btn.online .mp-dot { background: #4ade80; box-shadow: 0 0 6px #4ade80; }

    @media (max-width: 440px) {
      .mp-btn { right: 184px; padding: 0 10px; font-size: 10.5px; }
      .race-btn { padding: 0 10px; font-size: 10.5px; right: 108px; }
    }

    #modeOverlay {
      position: fixed;
      inset: 0;
      z-index: 80;
      display: none;
      align-items: center;
      justify-content: center;
      padding: max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom));
      background: radial-gradient(circle at 50% 35%, rgba(16, 32, 52, 0.84) 0%, rgba(6, 12, 22, 0.94) 100%);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    #modeOverlay.visible { display: flex; }
    .mode-card {
      width: min(370px, 100%);
      border-radius: 22px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(12, 22, 36, 0.92);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      padding: 20px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      color: #f8fafc;
    }
    .mode-title {
      font-size: 19px;
      font-weight: 900;
      letter-spacing: 0.02em;
      text-align: center;
    }
    .mode-sub {
      font-size: 12px;
      color: #94a3b8;
      text-align: center;
      margin-top: -6px;
    }
    .mode-btn {
      width: 100%;
      padding: 13px 16px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.08);
      color: #f8fafc;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 0.03em;
      cursor: pointer;
      touch-action: manipulation;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .mode-btn.free {
      background: linear-gradient(135deg, rgba(22, 163, 74, 0.88), rgba(15, 118, 110, 0.88));
      border-color: rgba(74, 222, 128, 0.65);
    }
    .mode-btn.online {
      background: linear-gradient(135deg, rgba(2, 132, 199, 0.92), rgba(37, 99, 235, 0.92));
      border-color: rgba(56, 189, 248, 0.72);
    }
    .mode-btn.subtle {
      padding: 9px 12px;
      font-size: 12px;
      background: rgba(255, 255, 255, 0.06);
    }
    .mode-btn:active { transform: scale(0.97); }
    #onlineSetup {
      display: none;
      flex-direction: column;
      gap: 10px;
      padding-top: 6px;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
    }
    #onlineSetup.visible { display: flex; }
    .mp-field {
      width: 100%;
      height: 42px;
      padding: 0 12px;
      border-radius: 12px;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(6, 12, 22, 0.85);
      color: #f8fafc;
      font-size: 16px; /* Prevents iOS Safari auto-zoom! */
      outline: none;
      user-select: text;
      -webkit-user-select: text;
    }
    .mp-field:focus { border-color: #38bdf8; }
    .mp-char-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .mp-char-pick {
      padding: 9px 6px;
      border-radius: 12px;
      border: 1.5px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.05);
      color: #e2e8f0;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      touch-action: manipulation;
    }
    .mp-char-pick.selected {
      border-color: #38bdf8;
      background: rgba(14, 165, 233, 0.25);
      color: #ffffff;
    }
    .mp-row {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
    }
    .mp-err {
      min-height: 16px;
      font-size: 11.5px;
      color: #fca5a5;
      font-weight: 700;
      text-align: center;
    }
    .mp-hint {
      font-size: 10.5px;
      color: #94a3b8;
      text-align: center;
      line-height: 1.35;
    }

    #mpPanel {
      position: fixed;
      top: 62px;
      right: 14px;
      z-index: 36;
      width: min(250px, calc(100vw - 28px));
      padding: 12px;
      border-radius: 16px;
      border: 1px solid rgba(56, 189, 248, 0.45);
      background: rgba(10, 18, 32, 0.94);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.58);
      display: none;
      flex-direction: column;
      gap: 8px;
      color: #f8fafc;
    }
    #mpPanel.visible { display: flex; }
    .mpp-title { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #7dd3fc; }
    .mpp-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 8px 10px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.14);
      text-align: center;
      user-select: text;
      -webkit-user-select: text;
    }
    .mpp-stat { font-size: 11.5px; color: #cbd5e1; text-align: center; }

    /* Secondary vehicle action button (Request Ride / Pull Out) */
    .veh-btn-alt {
      position: fixed;
      left: 50%;
      bottom: 72px;
      transform: translateX(-50%);
      z-index: 26;
      padding: 8px 18px;
      border-radius: 999px;
      border: 1px solid rgba(250, 204, 21, 0.8);
      background: rgba(66, 32, 6, 0.86);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: #fef08a;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      display: none;
      cursor: pointer;
      touch-action: manipulation;
    }
    .veh-btn-alt.visible { display: inline-flex; align-items: center; }
    .veh-btn-alt:active { transform: translateX(-50%) scale(0.95); }

    /* Incoming Ride Request Prompt for Drivers */
    #ridePrompt {
      position: fixed;
      top: 110px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 42;
      width: min(290px, calc(100vw - 28px));
      padding: 12px 14px;
      border-radius: 16px;
      border: 1px solid rgba(74, 222, 128, 0.65);
      background: rgba(8, 20, 32, 0.94);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
      display: none;
      flex-direction: column;
      gap: 8px;
      text-align: center;
      color: #f8fafc;
    }
    #ridePrompt.visible { display: flex; }
    #ridePromptMsg { font-size: 12.5px; font-weight: 700; }
    .rp-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .rp-btn {
      padding: 8px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      font-size: 12px;
      font-weight: 800;
      color: #fff;
      cursor: pointer;
      touch-action: manipulation;
    }
    .rp-btn.yes { background: rgba(22, 163, 74, 0.9); border-color: rgba(74, 222, 128, 0.8); }
    .rp-btn.no { background: rgba(153, 27, 27, 0.85); border-color: rgba(248, 113, 113, 0.8); }


    /* Android Chrome performance: disable expensive backdrop-filter blur over live WebGL canvas */
    @media (hover: none) and (pointer: coarse) {
      .status-pill, #joyZone, .actBtn, .sound-btn, .char-btn, .swim-hud,
      .veh-btn, .veh-btn-alt, .brake-btn, .speed-pill, .race-btn, #raceMenu,
      .rh-pill, #toastBanner, .heli-btn, #mpBtn, #mpPanel, #ridePrompt, #modeOverlay {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      .status-pill, #joyZone, .actBtn, .sound-btn, .char-btn, .race-btn, #mpBtn {
        background: rgba(10, 18, 30, 0.72);
      }
    }


    .mpp-players {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 150px;
      overflow-y: auto;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      padding-top: 6px;
    }
    .mpp-prow {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11.5px;
      background: rgba(255, 255, 255, 0.06);
      padding: 5px 8px;
      border-radius: 10px;
    }
    .mpp-prow button {
      border: 1px solid rgba(244, 114, 182, 0.78);
      background: rgba(131, 24, 67, 0.85);
      color: #fdf2f8;
      border-radius: 999px;
      padding: 3px 9px;
      font-size: 10px;
      font-weight: 800;
      cursor: pointer;
      touch-action: manipulation;
    }
    #playerActionMenu {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 44;
      width: min(250px, calc(100vw - 32px));
      padding: 14px;
      border-radius: 18px;
      border: 1px solid rgba(244, 114, 182, 0.6);
      background: rgba(10, 18, 32, 0.96);
      box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
      display: none;
      flex-direction: column;
      gap: 8px;
      text-align: center;
      color: #f8fafc;
    }
    #playerActionMenu.visible { display: flex; }
    #pamName { font-size: 14px; font-weight: 800; }
    #pamHp { font-size: 11px; color: #94a3b8; margin-top: -4px; }
    #pvpRacePrompt {
      position: fixed;
      top: 168px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 43;
      width: min(295px, calc(100vw - 28px));
      padding: 12px 14px;
      border-radius: 16px;
      border: 1px solid rgba(244, 114, 182, 0.78);
      background: rgba(20, 10, 26, 0.96);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.58);
      display: none;
      flex-direction: column;
      gap: 8px;
      text-align: center;
      color: #fdf2f8;
    }
    #pvpRacePrompt.visible { display: flex; }
    #pvpRacePromptMsg { font-size: 12.5px; font-weight: 700; }


    #idleWarnBanner {
      position: fixed;
      top: 66px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 48;
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid rgba(251, 191, 36, 0.9);
      background: rgba(120, 53, 15, 0.94);
      color: #fef3c7;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.03em;
      text-align: center;
      display: none;
      pointer-events: none;
      max-width: calc(100vw - 28px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.48);
    }
    #idleWarnBanner.visible { display: block; }

  </style>

  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <canvas id="c"></canvas>

  <!-- Loading Overlay -->
  <div id="loader">
    <div class="spinner"></div>
    <div id="loaderTitle">Entering Coastal World…</div>
    <div id="barWrap"><div id="barFill"></div></div>
    <div id="loaderSub">Preparing terrain, weather & characters (0%)</div>
  </div>

  <!-- Live Automatic World Status -->
  <div class="status-pill" aria-live="polite">
    <span class="status-time" id="st-time">--:--</span>
    <span class="status-sep">&bull;</span>
    <span id="st-season">--</span>
    <span class="status-sep">&bull;</span>
    <span id="st-weather">--</span>
    <span class="status-sep">&bull;</span>
    <span id="st-temp">--°C</span>
    <span class="status-sep">&bull;</span>
    <span id="st-tide">--</span>
  </div>
  <button id="charBtn" class="char-btn" type="button" aria-label="Swap Character" title="Swap Character (C)">F</button>
  <button id="soundBtn" class="sound-btn" type="button" aria-label="Toggle Sound">🔇</button>
  <!-- Coastal Minimap (GTA V/VI Style) -->
  <div id="minimapWrap" aria-label="Coastal Minimap">
    <canvas id="minimap" width="276" height="204"></canvas>
    <div id="mapDistBadge">0 m</div>
    <div id="mapCashBadge">$0</div>
    <div class="mm-bars">
      <div id="mmHpBar" class="mm-bar" title="Health"><i></i></div>
      <div id="mmArBar" class="mm-bar" title="Armor"><i></i></div>
      <div id="mmO2Bar" class="mm-bar" title="Oxygen"><i></i></div>
      <div id="mmStBar" class="mm-bar" title="Stamina"><i></i></div>
    </div>
  </div>

  <!-- Race Start/End Button & Picker -->
  <button id="raceBtn" class="race-btn" type="button">🏁 Race</button>

  <!-- Active Race HUD -->
  <div id="raceHud">
    <div class="rh-pill">
      <span id="rhCp" class="rh-cp">CP 1/6</span>
      <span id="rhLap" class="rh-lap">LAP 1/2</span>
      <span id="rhTime">00:00.0</span>
      <button id="rhEndBtn" class="rh-end-btn" type="button">End</button>
    </div>
    <div id="leaveVehWarn">Return to vehicle: 10s</div>
  </div>

  <div id="cpTag">0 m</div>
  <div id="toastBanner"></div>
  <div id="idleWarnBanner"></div>

  <!-- GTA Radial Character Switch Wheel -->
  <div id="charWheelOverlay" role="dialog" aria-label="Character Switch Wheel">
    <div class="cw-wrap">
      <button id="cwFranklin" class="cw-slice" data-char="franklin" type="button">
        <strong>F</strong><span>Franklin</span><small>+Grip &amp; Speed</small>
      </button>
      <button id="cwMichael" class="cw-slice" data-char="michael" type="button">
        <strong>M</strong><span>Michael</span><small>+Underwater O₂</small>
      </button>
      <button id="cwTrevor" class="cw-slice" data-char="trevor" type="button">
        <strong>T</strong><span>Trevor</span><small>+Push &amp; Dry</small>
      </button>
      <div id="cwLocked" class="cw-slice">
        <strong>?</strong><span>Locked</span><small>Slot 4</small>
      </div>
      <div class="cw-close-hint">Tap character to switch • Tap outside to close</div>
    </div>
  </div>

  <div id="swimHud" class="swim-hud" aria-live="polite">
    <div class="swim-hud-row">
      <span id="swimLabel">OXYGEN</span>
      <span id="swimMeta">100%</span>
    </div>
    <div class="swim-hud-track">
      <div id="swimFill" class="swim-hud-fill"></div>
    </div>
  </div>
  <div id="heliCtrls" aria-label="Helicopter altitude controls">
    <button id="heliUpBtn" class="heli-btn" type="button">▲ UP</button>
    <button id="heliDnBtn" class="heli-btn" type="button">▼ DN</button>
  </div>
  <button id="vehBtn" class="veh-btn" type="button">Ride</button>
  <div id="vehHud" class="veh-hud" aria-live="polite">
    <button id="brakeBtn" class="brake-btn" type="button">Brake</button>
    <div id="speedPill" class="speed-pill">
      <div id="speedMain" class="speed-main">0 km/h</div>
      <div id="speedStatus" class="speed-status">READY</div>
      <div id="vehDmgTrack" class="veh-dmg-track"><div id="vehDmgFill" class="veh-dmg-fill"></div></div>
    </div>
  </div>
  <div id="drownVignette" class="drown-vignette"></div>
  <div id="drownOverlay" class="drown-overlay" role="dialog" aria-label="Wasted">
    <div class="wasted-band">
      <div class="drown-title">Wasted</div>
      <div class="drown-sub" id="drownDepthText">Drowned in deep water.</div>
    </div>
    <button id="respawnBtn" class="respawn-btn" type="button">Respawn on Beach</button>
  </div>

  <!-- Left Multi-Touch Analog Joystick -->
  <div id="joyZone" aria-label="Movement Joystick">
    <div id="joyRing"></div>
    <div id="joyKnob"></div>
  </div>

  <!-- Right Multi-Touch Rounded Action Buttons -->
  <div id="actions">
    <button id="btnRun"   class="actBtn run">Run<span class="sub">Shift</span></button>
    <button id="btnJump"  class="actBtn jump">Jump<span class="sub">Space</span></button>
    <button id="btnPunch" class="actBtn punch">Punch<span class="sub">F</span></button>
  </div>

  <div id="hint">Move: WASD / Joystick • Run: Shift • Jump: Space • Punch: F • Orbit: Drag • Zoom: Scroll</div>


  <!-- Interactive Full-Screen Coastal GPS Map -->
  <div id="fullMapModal" aria-label="Full Coastal Map">
    <div class="fm-header">
      <span>Coastal Map</span>
      <span class="fm-hint">Tap anywhere to drop 1 GPS guide pin</span>
    </div>
    <canvas id="fullMapCanvas" width="760" height="580"></canvas>
    <div class="fm-actions">
      <span id="fmDist" class="fm-dist">No active pin</span>
      <div class="fm-btns">
        <button id="fmNearestVehBtn" class="fm-btn primary" type="button">Nearest Vehicle</button>
        <button id="fmClearPinBtn" class="fm-btn" type="button">Clear Pin</button>
        <button id="fmCloseBtn" class="fm-btn close" type="button">Close</button>
      </div>
    </div>
  </div>

  <button id="mpBtn" class="mp-btn" type="button" aria-label="Multiplayer Menu"><span class="mp-dot"></span><span id="mpBtnTxt">MP</span></button>
  <button id="vehBtnAlt" class="veh-btn-alt" type="button">Request Ride</button>

  <div id="mpPanel" role="dialog" aria-label="Room Status">
    <div class="mpp-title">Online Room</div>
    <div id="mppCode" class="mpp-code">--------</div>
    <div id="mppStat" class="mpp-stat">1/5 players</div>
    <div id="mppPlayers" class="mpp-players"></div>
    <button id="mppCopyBtn" class="mode-btn subtle" type="button">Copy Room Code</button>
    <button id="mppLeaveBtn" class="mode-btn subtle" type="button">Switch to Free Mode</button>
  </div>

  <div id="ridePrompt" role="dialog" aria-label="Ride Request">
    <div id="ridePromptMsg">Player wants a ride</div>
    <div class="rp-btns">
      <button id="rpYesBtn" class="rp-btn yes" type="button">Accept</button>
      <button id="rpNoBtn" class="rp-btn no" type="button">Decline</button>
    </div>
  </div>

  <div id="modeOverlay" role="dialog" aria-label="Choose Game Mode">
    <div class="mode-card">
      <div class="mode-title">Coastal World</div>
      <div class="mode-sub">Choose your mode before entering</div>
      <button id="btnFreeMode" class="mode-btn free" type="button">Free Mode (Solo)</button>
      <button id="btnShowOnline" class="mode-btn online" type="button">Online Multiplayer</button>

      <div id="onlineSetup">
        <div class="mp-hint">Pick your character (locked for the whole room):</div>
        <div class="mp-char-row">
          <button type="button" class="mp-char-pick selected" data-mp-char="franklin">Franklin</button>
          <button type="button" class="mp-char-pick" data-mp-char="trevor">Trevor</button>
          <button type="button" class="mp-char-pick" data-mp-char="michael">Michael</button>
        </div>
        <input id="mpNameInput" class="mp-field" maxlength="16" placeholder="Your name (optional)" autocomplete="off" />
        <input id="mpServerInput" class="mp-field" placeholder="wss://your-server.onrender.com" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" />
        <button id="btnMpAutoJoin" class="mode-btn online" type="button">Join Any Room</button>
        <div class="mp-row">
          <input id="mpRoomInput" class="mp-field" maxlength="24" placeholder="Room code (e.g. bruhsgng23)" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" />
          <button id="btnMpSearchJoin" class="mode-btn subtle" type="button" style="height:42px;padding:0 14px;">Search</button>
        </div>
        <button id="btnMpCreateRoom" class="mode-btn subtle" type="button">Create Private Room</button>
        <div id="mpErrText" class="mp-err"></div>
      </div>
    </div>
  </div>


  <div id="playerActionMenu" role="dialog" aria-label="Player Actions">
    <div id="pamName">Player</div>
    <div id="pamHp">HP 100/100</div>
    <button id="pamRaceBtn" class="mode-btn online" type="button" style="padding:10px;font-size:12.5px;">Challenge to Race ($200)</button>
    <button id="pamCloseBtn" class="mode-btn subtle" type="button">Close</button>
  </div>

  <div id="pvpRacePrompt" role="dialog" aria-label="PvP Race Request">
    <div id="pvpRacePromptMsg">Player challenged you to a $200 race</div>
    <div class="rp-btns">
      <button id="pvpYesBtn" class="rp-btn yes" type="button">Accept</button>
      <button id="pvpNoBtn" class="rp-btn no" type="button">Decline</button>
    </div>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
    import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
    import { TDSLoader } from 'three/addons/loaders/TDSLoader.js';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

    const loaderEl    = document.getElementById('loader');
    const loaderTitle = document.getElementById('loaderTitle');
    const loaderSub   = document.getElementById('loaderSub');
    const barFill     = document.getElementById('barFill');
    const btnRun      = document.getElementById('btnRun');
    const btnJump     = document.getElementById('btnJump');
    const btnPunch    = document.getElementById('btnPunch');

    function setProgress(pct, msg) {
      barFill.style.width = `${Math.max(5, Math.min(100, pct))}%`;
      loaderSub.textContent = msg;
    }

    // =========================================================================
    // 1. RENDERER & SCENE (Optimized for Mobile — DPR <= 1.5, 1024 shadows)
    // =========================================================================
    const canvas = document.getElementById('c');
    const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const isAndroid = /Android/i.test(navigator.userAgent || '');
    const isHighDpi = (window.devicePixelRatio || 1) >= 2;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobileDevice && !isHighDpi,
      powerPreference: isAndroid ? 'low-power' : 'default',
      stencil: false,
      preserveDrawingBuffer: false
    });
    // Cap pixel ratio for silky FPS on Android & iPhone XR
    renderer.setPixelRatio(isAndroid ? 1.0 : Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.25 : 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isAndroid ? THREE.BasicShadowMap : THREE.PCFShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    let contextLost = false;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      contextLost = true;
    }, false);
    canvas.addEventListener('webglcontextrestored', () => {
      contextLost = false;
      clock.getDelta();
    }, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.2, 2600);

    // Dynamic lights synchronized automatically with the real Sun, Moon & Lightning!
    const hemiLight = new THREE.HemisphereLight(0xdceeff, 0x3b483f, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e0, 2.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isAndroid ? 512 : 1024, isAndroid ? 512 : 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 42;
    const sd = 12;
    keyLight.shadow.camera.left = -sd;
    keyLight.shadow.camera.right = sd;
    keyLight.shadow.camera.top = sd;
    keyLight.shadow.camera.bottom = -sd;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    // =========================================================================
    // 2. SHARED SHORELINE, NOISE, TERRAIN & TIDE/SWASH MATH (1 unit = 1 meter!)
    // =========================================================================
    const SHARED_SHORE_GLSL = /* glsl */ `
      float getShoreX(float z) {
        float gentleArc = -0.00018 * z * z;
        float coving = sin(z * 0.011 + 0.6) * 2.6 + sin(z * 0.029) * 0.85;
        return 12.0 + z * 0.04 + gentleArc + coving;
      }

      float getInlandDist(float x, float z) {
        return getShoreX(z) - x;
      }

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.53);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 5; i++) {
          v += a * vnoise(p);
          p = m * p * 2.02 + vec2(13.7, 7.3);
          a *= 0.5;
        }
        return v;
      }

      float getSandHeight(vec2 xz) {
        float d = getInlandDist(xz.x, xz.y);
        float h = 0.0;
        if (d >= 0.0) {
          float nearSlope = min(d, 26.0) * 0.048;
          float backTerrace = max(0.0, d - 26.0) * 0.014;
          float subtleRoll = smoothstep(5.0, 35.0, d) * (fbm(xz * 0.032) - 0.48) * 0.34;
          h = nearSlope + backTerrace + subtleRoll;
          h = min(h, 4.2 + subtleRoll * 0.5);
        } else {
          h = d * 0.095 - 0.0012 * min(-d, 70.0) * min(-d, 70.0);
          h = max(h, -18.0);
        }
        return h;
      }

      float getSwashOffset(float z, float time, float waveEnergy, float swashSpeed, float tideShiftInland) {
        float s = time * swashSpeed;
        float p1 = s * 0.95 + z * 0.038;
        float p2 = s * 0.64 - z * 0.022 + 1.4;
        float p3 = s * 1.48 + z * 0.072 + 2.9;
        float w1 = pow(max(0.0, sin(p1) * 0.5 + 0.5), 1.65);
        float w2 = sin(p2) * 0.36 + 0.36;
        float w3 = sin(p3) * 0.16;
        float waveRun = (w1 * 2.5 + w2 * 1.3 + w3 - 0.42) * (0.55 + 0.50 * waveEnergy);
        return tideShiftInland + waveRun;
      }
    `;

    // Exact JS mirror of GLSL terrain height for real-world grounding & wading physics!
    function getShoreXJS(z) {
      return 12.0 + z * 0.04 - 0.00018 * z * z + Math.sin(z * 0.011 + 0.6) * 2.6 + Math.sin(z * 0.029) * 0.85;
    }
    function hash21JS(px, py) {
      let x = (px * 127.1) % 1; if (x < 0) x += 1;
      let y = (py * 311.7) % 1; if (y < 0) y += 1;
      const d = x * (x + 34.53) + y * (y + 34.53);
      let r = ((x + d) * (y + d)) % 1;
      return r < 0 ? r + 1 : r;
    }
    function vnoiseJS(px, py) {
      const ix = Math.floor(px), iy = Math.floor(py);
      const fx = px - ix, fy = py - iy;
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      const a = hash21JS(ix, iy);
      const b = hash21JS(ix + 1, iy);
      const c = hash21JS(ix, iy + 1);
      const d = hash21JS(ix + 1, iy + 1);
      return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
    }
    function fbmJS(px, py) {
      let v = 0, a = 0.5, x = px, y = py;
      for (let i = 0; i < 5; i++) {
        v += a * vnoiseJS(x, y);
        const nx = (0.80 * x - 0.60 * y) * 2.02 + 13.7;
        const ny = (0.60 * x + 0.80 * y) * 2.02 + 7.3;
        x = nx; y = ny; a *= 0.5;
      }
      return v;
    }
    function smoothstepJS(e0, e1, x) {
      const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    }
    function getSandHeightJS(x, z) {
      const d = getShoreXJS(z) - x;
      if (d >= 0) {
        const nearSlope = Math.min(d, 26.0) * 0.048;
        const backTerrace = Math.max(0.0, d - 26.0) * 0.014;
        const roll = smoothstepJS(5.0, 35.0, d) * (fbmJS(x * 0.032, z * 0.032) - 0.48) * 0.34;
        return Math.min(nearSlope + backTerrace + roll, 4.2 + roll * 0.5);
      }
      const nd = Math.min(-d, 70.0);
      return Math.max(d * 0.095 - 0.0012 * nd * nd, -18.0);
    }

    // =========================================================================
    // 3. 100% AUTOMATIC REAL-WORLD CLOCK, SEASONS, WEATHER & TIDES
    // =========================================================================
    const now0 = new Date();
    const soy0 = new Date(now0.getFullYear(), 0, 1);

    const sim = {
      hourOfDay: now0.getHours() + now0.getMinutes() / 60 + now0.getSeconds() / 3600,
      dayOfYear: Math.floor((now0 - soy0) / 86400000) + 1,
      weatherTimer: 0,
      nextWeatherSwitch: 42 + Math.random() * 28,
      currentAutoWeather: 'clear',
      autoPoolIdx: 0,
      lightningTimer: 4.5,
      lightningFlash: 0.0,
      rainbowTarget: 0.0
    };

    const WEATHER_PARAMS = {
      clear:    { cloudCover: 0.0,  overcast: 0.0,  rain: 0.0,  snow: 0.0, fog: 0.0,  waveBoost: 0.0,   windKt: 8  },
      cloudy:   { cloudCover: 0.56, overcast: 0.18, rain: 0.0,  snow: 0.0, fog: 0.06, waveBoost: 0.15,  windKt: 12 },
      overcast: { cloudCover: 0.88, overcast: 0.80, rain: 0.0,  snow: 0.0, fog: 0.24, waveBoost: 0.35,  windKt: 18 },
      rain:     { cloudCover: 0.96, overcast: 0.90, rain: 1.0,  snow: 0.0, fog: 0.42, waveBoost: 0.72,  windKt: 24 },
      storm:    { cloudCover: 1.0,  overcast: 1.0,  rain: 1.35, snow: 0.0, fog: 0.55, waveBoost: 1.25,  windKt: 38 },
      snow:     { cloudCover: 0.92, overcast: 0.82, rain: 0.0,  snow: 1.0, fog: 0.46, waveBoost: 0.45,  windKt: 20 },
      fog:      { cloudCover: 0.52, overcast: 0.48, rain: 0.0,  snow: 0.0, fog: 0.94, waveBoost: -0.22, windKt: 5  }
    };

    const SEASON_WEATHER_POOLS = {
      spring: ['clear', 'cloudy', 'rain', 'clear', 'cloudy', 'rain', 'fog', 'clear'],
      summer: ['clear', 'clear', 'clear', 'cloudy', 'storm', 'clear', 'cloudy', 'rain'],
      autumn: ['cloudy', 'overcast', 'rain', 'clear', 'fog', 'storm', 'overcast', 'cloudy'],
      winter: ['overcast', 'snow', 'fog', 'clear', 'snow', 'rain', 'overcast', 'cloudy']
    };

    const SEASON_PALETTES = {
      spring: { noonElev: 52, tempBaseC: 16, sandTint: new THREE.Color(1.00, 0.98, 0.94), oceanTint: new THREE.Color(0.92, 1.08, 1.08), skyShift: new THREE.Color(0.98, 1.02, 1.04), baseWave: 0.95, fogExtra: 0.06, snowPersist: 0.0 },
      summer: { noonElev: 68, tempBaseC: 28, sandTint: new THREE.Color(1.08, 1.02, 0.90), oceanTint: new THREE.Color(0.84, 1.18, 1.16), skyShift: new THREE.Color(0.94, 1.00, 1.08), baseWave: 0.78, fogExtra: 0.02, snowPersist: 0.0 },
      autumn: { noonElev: 44, tempBaseC: 12, sandTint: new THREE.Color(1.02, 0.92, 0.80), oceanTint: new THREE.Color(0.88, 0.93, 0.98), skyShift: new THREE.Color(1.06, 0.96, 0.90), baseWave: 1.22, fogExtra: 0.14, snowPersist: 0.0 },
      winter: { noonElev: 34, tempBaseC: 2,  sandTint: new THREE.Color(0.90, 0.92, 0.96), oceanTint: new THREE.Color(0.84, 0.90, 1.04), skyShift: new THREE.Color(0.94, 0.97, 1.05), baseWave: 1.38, fogExtra: 0.18, snowPersist: 0.22 }
    };

    function getSeasonKeyFromDay(day) {
      if (day >= 80 && day < 172) return 'spring';
      if (day >= 172 && day < 264) return 'summer';
      if (day >= 264 && day < 355) return 'autumn';
      return 'winter';
    }

    // Start immediately on a natural seasonal weather state
    sim.currentAutoWeather = SEASON_WEATHER_POOLS[getSeasonKeyFromDay(sim.dayOfYear)][0];

    const env = {
      cloudCover: 0.0, overcast: 0.0, rain: 0.0, snow: 0.0, snowCover: 0.0,
      fog: 0.0, rainbow: 0.0, lightning: 0.0,
      waveEnergy: 1.0, swashSpeed: 1.0, windKt: 10, tempC: 12,
      tideMeters: 0.0, tideShiftInland: 0.0,
      seasonName: 'Winter', weatherName: 'Clear',
      moonPhase: 0.35, moonIllum: 0.72
    };

    const seasonSandTint  = new THREE.Color(1, 1, 1);
    const seasonOceanTint = new THREE.Color(1, 1, 1);
    const seasonSkyShift  = new THREE.Color(1, 1, 1);
    const sunDir          = new THREE.Vector3(0.4, 0.7, 0.5).normalize();
    const moonDir         = new THREE.Vector3(-0.3, 0.5, -0.7).normalize();
    const horizonColor    = new THREE.Color(0xc5dcf0);
    const skyZenith       = new THREE.Color(0x2878e6);
    const skyMid          = new THREE.Color(0x55a1f2);
    const fogColor        = new THREE.Color(0xc5dcf0);

    // Scratch colors (zero GC allocation per frame!)
    const _dayZ = new THREE.Color(), _dayM = new THREE.Color(), _dayH = new THREE.Color();
    const _twiZ = new THREE.Color(0x2a3b6e), _twiM = new THREE.Color(0x885c74), _twiH = new THREE.Color(0xf29f66);
    const _ngtZ = new THREE.Color(0x040914), _ngtM = new THREE.Color(0x0b1628), _ngtH = new THREE.Color(0x16263a);
    const _ovZ  = new THREE.Color(), _ovM = new THREE.Color(), _ovH = new THREE.Color();
    const _tmpC = new THREE.Color();
    const _flashC = new THREE.Color(0xbcd8ff);
    const _sunLightC = new THREE.Color();
    const _moonLightC = new THREE.Color(0x7aa2f7);

    const uniforms = {
      uTime: { value: 0 },
      uSunDir: { value: sunDir },
      uMoonDir: { value: moonDir },
      uMoonPhase: { value: 0.35 },
      uMoonIllum: { value: 0.72 },
      uWaveEnergy: { value: 1.0 },
      uSwashSpeed: { value: 1.0 },
      uTideShift: { value: 0.0 },
      uCloudCover: { value: 0.0 },
      uOvercast: { value: 0.0 },
      uRain: { value: 0.0 },
      uSnow: { value: 0.0 },
      uSnowCover: { value: 0.0 },
      uFog: { value: 0.0 },
      uRainbow: { value: 0.0 },
      uLightning: { value: 0.0 },
      uDayFactor: { value: 1.0 },
      uTwilightFactor: { value: 0.0 },
      uNightFactor: { value: 0.0 },
      uHorizonColor: { value: horizonColor },
      uSkyZenith: { value: skyZenith },
      uSkyMid: { value: skyMid },
      uFogColor: { value: fogColor },
      uSandTint: { value: seasonSandTint },
      uOceanTint: { value: seasonOceanTint }
    };

    const stTime    = document.getElementById('st-time');
    const stSeason  = document.getElementById('st-season');
    const stWeather = document.getElementById('st-weather');
    const stTemp    = document.getElementById('st-temp');
    const stTide    = document.getElementById('st-tide');
    let lastStatusUpdate = -1;

    function formatHour(h) {
      const totalMin = Math.floor(((h % 24) + 24) % 24 * 60);
      const hh = Math.floor(totalMin / 60);
      const mm = totalMin % 60;
      const ampm = hh >= 12 ? 'PM' : 'AM';
      return `${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, '0')} ${ampm}`;
    }

    function updateWorldEnvironment(dt) {
      // Live device clock & real calendar date!
      const d = new Date();
      sim.hourOfDay = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
      const soy = new Date(d.getFullYear(), 0, 1);
      sim.dayOfYear = Math.floor((d - soy) / 86400000) + 1;

      const activeSeasonKey = getSeasonKeyFromDay(sim.dayOfYear);
      const season = SEASON_PALETTES[activeSeasonKey];
      env.seasonName = activeSeasonKey.charAt(0).toUpperCase() + activeSeasonKey.slice(1);

      // Automatic seasonal weather cycling (snow only in winter, rain/storm/fog/sun naturally!)
      sim.weatherTimer += dt;
      if (sim.weatherTimer >= sim.nextWeatherSwitch) {
        sim.weatherTimer = 0;
        sim.nextWeatherSwitch = 38 + Math.random() * 34;
        const pool = SEASON_WEATHER_POOLS[activeSeasonKey];
        sim.autoPoolIdx = (sim.autoPoolIdx + 1) % pool.length;
        sim.currentAutoWeather = pool[sim.autoPoolIdx];
      }

      let activeWeatherKey = sim.currentAutoWeather;
      if (activeWeatherKey === 'snow' && activeSeasonKey !== 'winter') activeWeatherKey = 'rain';
      const targetWeather = WEATHER_PARAMS[activeWeatherKey];
      env.weatherName = activeWeatherKey.charAt(0).toUpperCase() + activeWeatherKey.slice(1);

      const wLerp = 1 - Math.exp(-dt * 0.35);
      env.cloudCover += (targetWeather.cloudCover - env.cloudCover) * wLerp;
      env.overcast   += (targetWeather.overcast   - env.overcast)   * wLerp;
      env.rain       += (targetWeather.rain       - env.rain)       * wLerp;
      env.snow       += (targetWeather.snow       - env.snow)       * wLerp;
      env.fog        += (targetWeather.fog        - env.fog)        * wLerp;
      env.windKt     += (targetWeather.windKt     - env.windKt)     * wLerp;

      const targetSnowCover = env.snow > 0.1
        ? Math.min(1.0, env.snow * 0.92 + 0.12)
        : (activeSeasonKey === 'winter' ? season.snowPersist : 0.0);
      env.snowCover += (targetSnowCover - env.snowCover) * (1 - Math.exp(-dt * (targetSnowCover > env.snowCover ? 0.28 : 0.2)));

      const sLerp = 1 - Math.exp(-dt * 1.4);
      seasonSandTint.lerp(season.sandTint, sLerp);
      seasonOceanTint.lerp(season.oceanTint, sLerp);
      seasonSkyShift.lerp(season.skyShift, sLerp);

      // Sun & Moon astronomy from real clock & day of year
      const dayHourFrac = ((sim.hourOfDay - 6.0) / 12.0) * Math.PI;
      const maxElevRad = THREE.MathUtils.degToRad(season.noonElev);
      const seasonBias = (season.noonElev - 50) * 0.008;
      const sinElev = Math.sin(dayHourFrac) * Math.sin(maxElevRad) + seasonBias * (1 - Math.abs(Math.sin(dayHourFrac * 0.5)));
      const sunElevRad = Math.asin(THREE.MathUtils.clamp(sinElev, -0.95, 0.96));
      const sunElevDeg = THREE.MathUtils.radToDeg(sunElevRad);
      const sunAzimRad = THREE.MathUtils.degToRad(138 - (sim.hourOfDay - 10.5) * 14.5);
      sunDir.set(
        Math.cos(sunElevRad) * Math.cos(sunAzimRad),
        Math.sin(sunElevRad),
        Math.cos(sunElevRad) * Math.sin(sunAzimRad)
      ).normalize();

      const refSynodicDays = (sim.dayOfYear + 22) % 29.530588;
      env.moonPhase = refSynodicDays / 29.530588;
      env.moonIllum = 0.5 * (1 - Math.cos(env.moonPhase * Math.PI * 2));
      const moonHour = sim.hourOfDay - env.moonPhase * 24.0;
      const moonArc = ((moonHour - 6.0) / 12.0) * Math.PI;
      const moonElevRad = Math.asin(THREE.MathUtils.clamp(Math.sin(moonArc) * 0.78, -0.85, 0.88));
      const moonAzimRad = THREE.MathUtils.degToRad(-48 - (moonHour - 12) * 12.5);
      moonDir.set(
        Math.cos(moonElevRad) * Math.cos(moonAzimRad),
        Math.sin(moonElevRad),
        Math.cos(moonElevRad) * Math.sin(moonAzimRad)
      ).normalize();

      const dayFactor = THREE.MathUtils.smoothstep(sunElevDeg, -2.5, 16.0);
      const nightFactor = 1.0 - THREE.MathUtils.smoothstep(sunElevDeg, -14.0, 2.5);
      const twilightFactor = Math.exp(-Math.pow((sunElevDeg - 1.5) / 8.5, 2.0));

      // Lightning during storms
      if (activeWeatherKey === 'storm' && env.rain > 0.65) {
        sim.lightningTimer -= dt;
        if (sim.lightningTimer <= 0) {
          sim.lightningFlash = 0.85 + Math.random() * 0.55;
          sim.lightningTimer = 2.6 + Math.random() * 5.2;
        }
      }
      sim.lightningFlash *= Math.exp(-dt * 9.5);
      if (sim.lightningFlash < 0.01) sim.lightningFlash = 0;
      env.lightning = sim.lightningFlash;

      // Rainbows during daytime rain showers
      sim.rainbowTarget = (env.rain > 0.15 && env.rain < 1.1 && dayFactor > 0.45 && activeWeatherKey !== 'storm') ? 0.58 : 0.0;
      env.rainbow += (sim.rainbowTarget - env.rainbow) * (1 - Math.exp(-dt * 0.8));

      _dayZ.setHex(0x2878e6).multiply(seasonSkyShift);
      _dayM.setHex(0x55a1f2).multiply(seasonSkyShift);
      _dayH.setHex(0xc5dcf0).multiply(seasonSkyShift);
      _ovZ.setHex(activeWeatherKey === 'storm' ? 0x222c38 : 0x4b5866);
      _ovM.setHex(activeWeatherKey === 'storm' ? 0x323f4e : 0x667483);
      _ovH.setHex(activeWeatherKey === 'storm' ? 0x4b5a69 : 0x8c9aa8);

      skyZenith.copy(_ngtZ).lerp(_dayZ, dayFactor).lerp(_twiZ, twilightFactor * 0.78);
      skyMid.copy(_ngtM).lerp(_dayM, dayFactor).lerp(_twiM, twilightFactor * 0.85);
      horizonColor.copy(_ngtH).lerp(_dayH, dayFactor).lerp(_twiH, twilightFactor * 0.92);

      const stormBright = THREE.MathUtils.lerp(0.24, 1.0, dayFactor);
      skyZenith.lerp(_tmpC.copy(_ovZ).multiplyScalar(stormBright), env.overcast * 0.85);
      skyMid.lerp(_tmpC.copy(_ovM).multiplyScalar(stormBright), env.overcast * 0.88);
      horizonColor.lerp(_tmpC.copy(_ovH).multiplyScalar(stormBright), env.overcast * 0.88);

      if (env.snow > 0.05) {
        _tmpC.setHex(0xb8c8d6).multiplyScalar(THREE.MathUtils.lerp(0.26, 1.0, dayFactor));
        skyMid.lerp(_tmpC, env.snow * 0.45);
        horizonColor.lerp(_tmpC, env.snow * 0.55);
      }
      _tmpC.setHex(0xd5e1ea).multiplyScalar(THREE.MathUtils.lerp(0.22, 1.0, dayFactor));
      horizonColor.lerp(_tmpC, env.fog * 0.65);

      if (env.lightning > 0.01) {
        skyZenith.lerp(_flashC, env.lightning * 0.35);
        skyMid.lerp(_flashC, env.lightning * 0.42);
        horizonColor.lerp(_flashC, env.lightning * 0.40);
      }
      fogColor.copy(horizonColor);

      // Real semidiurnal lunar tide
      const totalHours = sim.dayOfYear * 24 + sim.hourOfDay;
      const lunarSpring = 0.76 + 0.36 * Math.abs(Math.cos(env.moonPhase * Math.PI * 2));
      const tidePhase = (totalHours / 12.4206) * Math.PI * 2;
      const tideNorm = Math.sin(tidePhase);
      env.tideMeters = tideNorm * 1.05 * lunarSpring;
      env.tideShiftInland = tideNorm * 6.8 * lunarSpring + env.waveEnergy * 0.85;

      const targetWave = THREE.MathUtils.clamp(
        season.baseWave + targetWeather.waveBoost + (env.tideMeters > 0.3 ? 0.14 : 0),
        0.35, 2.65
      );
      env.waveEnergy += (targetWave - env.waveEnergy) * wLerp;
      env.swashSpeed = 0.82 + env.waveEnergy * 0.32;

      const diurnal = Math.sin(((sim.hourOfDay - 8) / 24) * Math.PI * 2) * 4.5;
      const targetTemp = Math.round(season.tempBaseC + diurnal - env.rain * 3.5 - env.snow * 6.0 - env.overcast * 2.0);
      env.tempC += (targetTemp - env.tempC) * (1 - Math.exp(-dt * 2.0));

      // Sync Franklin's scene lights with the real sun/moon/lightning!
      if (dayFactor > 0.1) {
        _sunLightC.setHex(0xffb570).lerp(_tmpC.setHex(0xfff5e0), dayFactor);
        keyLight.color.copy(_sunLightC);
        keyLight.intensity = (0.65 + dayFactor * 1.55) * (1.0 - env.overcast * 0.52) + env.lightning * 2.2;
      } else {
        keyLight.color.copy(_moonLightC);
        keyLight.intensity = 0.35 + env.moonIllum * 0.48 + env.lightning * 2.4;
      }
      hemiLight.color.copy(skyMid);
      hemiLight.intensity = THREE.MathUtils.lerp(0.32, 1.05, dayFactor) + env.lightning * 0.7;

      // Update uniforms
      uniforms.uMoonPhase.value = env.moonPhase;
      uniforms.uMoonIllum.value = env.moonIllum;
      uniforms.uWaveEnergy.value = env.waveEnergy;
      uniforms.uSwashSpeed.value = env.swashSpeed;
      uniforms.uTideShift.value = env.tideShiftInland;
      uniforms.uCloudCover.value = env.cloudCover;
      uniforms.uOvercast.value = env.overcast;
      uniforms.uRain.value = env.rain;
      uniforms.uSnow.value = env.snow;
      uniforms.uSnowCover.value = env.snowCover;
      uniforms.uFog.value = THREE.MathUtils.clamp(env.fog + season.fogExtra, 0, 1);
      uniforms.uRainbow.value = env.rainbow;
      uniforms.uLightning.value = env.lightning;
      uniforms.uDayFactor.value = dayFactor;
      uniforms.uTwilightFactor.value = twilightFactor;
      uniforms.uNightFactor.value = nightFactor;
      renderer.toneMappingExposure = THREE.MathUtils.lerp(0.95, 1.06, dayFactor) + env.moonIllum * nightFactor * 0.14 + env.lightning * 0.25;

      // Throttle DOM updates to once per second (zero layout thrash!)
      if (uniforms.uTime.value - lastStatusUpdate >= 1.0 || lastStatusUpdate < 0) {
        lastStatusUpdate = uniforms.uTime.value;
        const tideLabel = tideNorm > 0.72 ? 'High Tide' : (tideNorm < -0.72 ? 'Low Tide' : (Math.cos(tidePhase) >= 0 ? 'Rising Tide' : 'Falling Tide'));
        stTime.textContent = formatHour(sim.hourOfDay);
        stSeason.textContent = env.seasonName;
        stWeather.textContent = env.weatherName;
        stTemp.textContent = `${Math.round(env.tempC)}°C`;
        stTide.textContent = tideLabel;
      }
    }

    // =========================================================================
    // 4. SKY, BEACH SAND, OCEAN & PRECIPITATION
    // =========================================================================
    const skyGeo = new THREE.SphereGeometry(2200, 48, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: uniforms.uTime, uSunDir: uniforms.uSunDir, uMoonDir: uniforms.uMoonDir,
        uMoonPhase: uniforms.uMoonPhase, uCloudCover: uniforms.uCloudCover, uOvercast: uniforms.uOvercast,
        uRainbow: uniforms.uRainbow, uLightning: uniforms.uLightning, uDayFactor: uniforms.uDayFactor,
        uTwilightFactor: uniforms.uTwilightFactor, uNightFactor: uniforms.uNightFactor,
        uHorizonColor: uniforms.uHorizonColor, uSkyZenith: uniforms.uSkyZenith, uSkyMid: uniforms.uSkyMid
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec3 vWorldDir;
        uniform float uTime, uMoonPhase, uCloudCover, uOvercast, uRainbow, uLightning;
        uniform float uDayFactor, uTwilightFactor, uNightFactor;
        uniform vec3 uSunDir, uMoonDir, uHorizonColor, uSkyZenith, uSkyMid;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.53);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
                     mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbmCloud(vec2 p) {
          float v = 0.0, a = 0.5;
          mat2 m = mat2(0.84, -0.54, 0.54, 0.84);
          for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = m * p * 2.05 + vec2(5.2, 1.3); a *= 0.5; }
          return v;
        }
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.22, h));
          col = mix(col, uSkyZenith, smoothstep(0.16, 0.68, h));
          col = mix(col, uHorizonColor * 1.04, exp(-h * 12.5) * 0.65);

          float starVis = uNightFactor * (1.0 - uOvercast * 0.92) * smoothstep(0.04, 0.28, h);
          if (starVis > 0.01) {
            vec2 sg = floor((dir.xz / (dir.y + 0.12)) * 220.0);
            float sr = hash21(sg);
            if (sr > 0.992) {
              float tw = 0.65 + 0.35 * sin(uTime * (2.0 + sr * 5.0) + sr * 62.0);
              col += vec3(0.85, 0.92, 1.0) * smoothstep(0.992, 0.9995, sr) * tw * starVis * 0.95;
            }
          }

          vec3 sDir = normalize(uSunDir);
          float sunCos = max(dot(dir, sDir), 0.0);
          float sunVis = smoothstep(-0.08, 0.08, sDir.y) * (1.0 - uOvercast * 0.85);
          col += mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.97, 0.90), uDayFactor) * pow(sunCos, 10.0) * 0.20 * sunVis;
          col += vec3(1.0, 0.98, 0.94) * smoothstep(0.9991, 0.9997, sunCos) * 1.2 * sunVis;

          vec3 mDir = normalize(uMoonDir);
          float moonCos = max(dot(dir, mDir), 0.0);
          float moonVis = smoothstep(-0.05, 0.08, mDir.y) * (0.20 + 0.80 * (1.0 - uDayFactor)) * (1.0 - uOvercast * 0.86);
          if (moonVis > 0.01) {
            col += vec3(0.36, 0.48, 0.68) * pow(moonCos, 38.0) * 0.24 * moonVis;
            if (moonCos > 0.9985) {
              vec3 mr = normalize(cross(vec3(0.0, 1.0, 0.0), mDir));
              vec3 mu = cross(mDir, mr);
              vec2 muv = vec2(dot(dir - mDir, mr), dot(dir - mDir, mu)) / 0.044;
              float r2 = dot(muv, muv);
              if (r2 < 1.0) {
                vec3 mn = normalize(vec3(muv.x, muv.y, sqrt(1.0 - r2)));
                float pa = (uMoonPhase - 0.5) * 6.28318;
                float lit = smoothstep(-0.08, 0.18, dot(mn, normalize(vec3(sin(pa), 0.12, cos(pa)))));
                float maria = fbmCloud(muv * 3.8 + vec2(1.7, 4.2));
                col = mix(col, mix(vec3(0.68, 0.72, 0.78), vec3(0.95, 0.97, 1.0), maria) * (0.08 + 0.92 * lit), smoothstep(1.0, 0.86, r2) * moonVis * 0.95);
              }
            }
          }

          if (uRainbow > 0.01 && dir.y > 0.01) {
            float ang = acos(clamp(dot(dir, normalize(vec3(0.32, -0.14, -0.94))), -1.0, 1.0));
            float band = smoothstep(0.35, 0.42, ang) * (1.0 - smoothstep(0.49, 0.54, ang));
            float tRb = clamp((ang - 0.38) / 0.12, 0.0, 1.0);
            vec3 rb = vec3(smoothstep(0.45, 0.85, tRb) + (1.0 - smoothstep(0.0, 0.35, tRb)) * 0.5, sin(tRb * 3.14159), smoothstep(0.55, 0.10, tRb));
            col += rb * band * uRainbow * smoothstep(0.01, 0.12, h) * 0.32;
          }

          if (dir.y > 0.015) {
            vec2 skyUV = dir.xz / (dir.y + 0.18);
            vec2 drift = vec2(uTime * 0.0022, uTime * 0.0006);
            float warp = fbmCloud(skyUV * 0.75 + drift * 0.4);
            float cirrus = smoothstep(0.50, 0.82, fbmCloud(skyUV * 1.4 + warp * 0.6 + drift)) * smoothstep(0.03, 0.16, h) * smoothstep(0.72, 0.22, h) * 0.42 * (1.0 - uOvercast * 0.75);
            vec3 cCol = mix(vec3(0.28, 0.36, 0.48), vec3(0.94, 0.97, 1.0), uDayFactor);
            cCol = mix(cCol, vec3(1.0, 0.72, 0.50), uTwilightFactor * 0.72);
            col = mix(col, cCol, clamp(cirrus, 0.0, 0.55));

            float wc = fbmCloud(skyUV * 0.82 + vec2(uTime * 0.016, -uTime * 0.005));
            float wd = fbmCloud(skyUV * 2.1 + vec2(uTime * 0.026, uTime * 0.008));
            float th = mix(0.78, 0.14, uCloudCover);
            float wCloud = smoothstep(th, th + 0.36, wc * 0.72 + wd * 0.35) * smoothstep(0.01, 0.14, h) * uCloudCover * 0.94;
            vec3 sCol = mix(vec3(0.08, 0.11, 0.17), vec3(0.72, 0.78, 0.84), uDayFactor);
            sCol = mix(sCol, sCol * 0.48, uOvercast * 0.68);
            sCol += vec3(0.45, 0.58, 0.82) * uLightning * (0.35 + 0.65 * wd);
            col = mix(col, sCol, clamp(wCloud, 0.0, 0.95));
          }
          if (dir.y < 0.0) col = mix(uHorizonColor, vec3(0.08, 0.15, 0.24), smoothstep(0.0, -0.18, dir.y));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    function createShorelineGeometry(xMin, xMax, zMin, zMax, segX, segZ) {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array((segX + 1) * (segZ + 1) * 3);
      const indices = [];
      let ptr = 0;
      for (let iz = 0; iz <= segZ; iz++) {
        const z = THREE.MathUtils.lerp(zMax, zMin, Math.pow(iz / segZ, 1.3));
        const sx = getShoreXJS(z);
        for (let ix = 0; ix <= segX; ix++) {
          positions[ptr++] = sx + THREE.MathUtils.lerp(xMin, xMax, ix / segX);
          positions[ptr++] = 0.0;
          positions[ptr++] = z;
        }
      }
      const stride = segX + 1;
      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = iz * stride + ix, b = a + 1, c = a + stride, d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -350), 2000);
      return geo;
    }

    const sandGeo = createShorelineGeometry(-420, 160, -1200, 140, 128, 150);
    const sandMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime, uSunDir: uniforms.uSunDir, uMoonDir: uniforms.uMoonDir, uMoonIllum: uniforms.uMoonIllum,
        uWaveEnergy: uniforms.uWaveEnergy, uSwashSpeed: uniforms.uSwashSpeed, uTideShift: uniforms.uTideShift,
        uRain: uniforms.uRain, uSnowCover: uniforms.uSnowCover, uFog: uniforms.uFog, uOvercast: uniforms.uOvercast,
        uLightning: uniforms.uLightning, uDayFactor: uniforms.uDayFactor, uTwilightFactor: uniforms.uTwilightFactor,
        uNightFactor: uniforms.uNightFactor, uHorizonColor: uniforms.uHorizonColor, uSkyZenith: uniforms.uSkyZenith,
        uSkyMid: uniforms.uSkyMid, uFogColor: uniforms.uFogColor, uSandTint: uniforms.uSandTint
      },
      vertexShader: /* glsl */ `
        ${SHARED_SHORE_GLSL}
        varying vec3 vWorldPos, vNormalApprox;
        varying float vInlandDist;
        void main() {
          vec3 pos = position;
          float h = getSandHeight(pos.xz);
          pos.y = h;
          float eps = 0.5;
          vNormalApprox = normalize(vec3(h - getSandHeight(pos.xz + vec2(eps, 0.0)), eps, h - getSandHeight(pos.xz + vec2(0.0, eps))));
          vWorldPos = pos;
          vInlandDist = getInlandDist(pos.x, pos.z);
          gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${SHARED_SHORE_GLSL}
        varying vec3 vWorldPos, vNormalApprox;
        varying float vInlandDist;
        uniform float uTime, uMoonIllum, uWaveEnergy, uSwashSpeed, uTideShift, uRain, uSnowCover, uFog, uOvercast, uLightning;
        uniform float uDayFactor, uTwilightFactor, uNightFactor;
        uniform vec3 uSunDir, uMoonDir, uHorizonColor, uSkyZenith, uSkyMid, uFogColor, uSandTint;

        void main() {
          vec2 xz = vWorldPos.xz;
          vec3 V = normalize(cameraPosition - vWorldPos);
          float dist = length(cameraPosition - vWorldPos);
          float nMacro = fbm(xz * 0.045), nMid = fbm(xz * 0.17 + vec2(7.3, -2.1)), nFine = fbm(xz * 1.1 + vec2(-4.2, 9.7));
          float nGrain = vnoise(xz * 7.2), nMicro = vnoise(xz * 21.0);

          vec3 sandCol = mix(vec3(0.64, 0.56, 0.43) * uSandTint, vec3(0.79, 0.70, 0.53) * uSandTint, smoothstep(0.22, 0.62, nMacro));
          sandCol = mix(sandCol, vec3(0.87, 0.79, 0.62) * uSandTint, smoothstep(0.38, 0.82, nMid * 0.65 + nFine * 0.35));
          sandCol += ((nGrain - 0.5) * 0.065 + (nMicro - 0.5) * 0.035) * smoothstep(220.0, 10.0, dist);

          float swashLine = getSwashOffset(xz.y, uTime, uWaveEnergy, uSwashSpeed, uTideShift);
          float edge = (fbm(vec2(xz.y * 0.12, xz.x * 0.06)) - 0.5) * 2.1;
          float wetDist = vInlandDist - (swashLine + edge * 0.6);
          float rainWet = clamp(uRain * 0.85, 0.0, 1.0);
          float dampZone = 1.0 - smoothstep(0.8 + max(0.0, uTideShift * 0.3), max(7.6, uTideShift + 6.5) + edge, vInlandDist);
          float activeWet = max(1.0 - smoothstep(-0.2, 2.6, wetDist), rainWet * 0.72);
          sandCol = mix(sandCol, vec3(0.54, 0.46, 0.35) * uSandTint, clamp(dampZone * 0.64 + rainWet * 0.58, 0.0, 0.88));
          sandCol = mix(sandCol, vec3(0.35, 0.31, 0.26), activeWet * 0.72);

          if (uSnowCover > 0.01) {
            float sn = fbm(xz * 0.08 + vec2(5.1, -3.7)) * 0.68 + fbm(xz * 0.34) * 0.32;
            float dryZ = smoothstep(3.2 + max(0.0, uTideShift), 14.5 + max(0.0, uTideShift), vInlandDist);
            float sm = smoothstep(0.75 - uSnowCover * 0.65, 1.02 - uSnowCover * 0.48, sn) * dryZ;
            sandCol = mix(sandCol, vec3(0.90, 0.93, 0.97) + (nMicro - 0.5) * 0.04, clamp(sm * uSnowCover, 0.0, 0.92));
          }
          sandCol = mix(sandCol, vec3(0.24, 0.22, 0.18), smoothstep(0.25, -2.5, vInlandDist - uTideShift) * 0.65);

          vec3 N = normalize(vNormalApprox);
          float NdotL = max(dot(N, normalize(uSunDir)), 0.0);
          float NdotM = max(dot(N, normalize(uMoonDir)), 0.0) * smoothstep(-0.04, 0.08, uMoonDir.y);
          vec3 sL = mix(vec3(1.0, 0.66, 0.36), vec3(1.0, 0.96, 0.89), uDayFactor) * (1.0 - uOvercast * 0.64) * (1.0 - uNightFactor);
          vec3 skyF = mix(vec3(0.11, 0.18, 0.30), vec3(0.56, 0.72, 0.92), uDayFactor);
          vec3 col = sandCol * (sL * NdotL * 0.88 + vec3(0.32, 0.44, 0.66) * uMoonIllum * uNightFactor * NdotM * 0.68 + skyF * (0.5 + 0.5 * N.y) * 0.4 + vec3(0.65, 0.78, 1.0) * uLightning * 0.95 + mix(0.055, 0.12, uDayFactor));

          if (activeWet > 0.01) {
            vec3 R = reflect(-V, N);
            float fr = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 4.8);
            col = mix(col, mix(uHorizonColor, uSkyMid, smoothstep(0.0, 0.35, max(R.y, 0.0))), activeWet * fr * (0.40 + rainWet * 0.24));
          }
          float fogAmt = 1.0 - exp(-pow(dist * (0.00085 + uFog * 0.0036), 1.5));
          gl_FragColor = vec4(mix(col, uFogColor, clamp(fogAmt, 0.0, 0.94)), 1.0);
        }
      `
    });
    scene.add(new THREE.Mesh(sandGeo, sandMat));

    function createOceanGeometry() {
      const segX = 128, segZ = 140;
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array((segX + 1) * (segZ + 1) * 3);
      const indices = [];
      let ptr = 0;
      for (let iz = 0; iz <= segZ; iz++) {
        const z = THREE.MathUtils.lerp(140, -1350, Math.pow(iz / segZ, 1.38));
        const sx = getShoreXJS(z);
        for (let ix = 0; ix <= segX; ix++) {
          positions[ptr++] = sx + THREE.MathUtils.lerp(-24, 1500, Math.pow(ix / segX, 2.35));
          positions[ptr++] = 0.0;
          positions[ptr++] = z;
        }
      }
      const stride = segX + 1;
      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = iz * stride + ix, b = a + 1, c = a + stride, d = c + 1;
          indices.push(a, b, c, b, d, c);
        }
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(500, 0, -450), 2200);
      return geo;
    }

    const oceanGeo = createOceanGeometry();
    const oceanMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTime: uniforms.uTime, uSunDir: uniforms.uSunDir, uMoonDir: uniforms.uMoonDir, uMoonIllum: uniforms.uMoonIllum,
        uWaveEnergy: uniforms.uWaveEnergy, uSwashSpeed: uniforms.uSwashSpeed, uTideShift: uniforms.uTideShift,
        uRain: uniforms.uRain, uFog: uniforms.uFog, uOvercast: uniforms.uOvercast, uLightning: uniforms.uLightning,
        uDayFactor: uniforms.uDayFactor, uTwilightFactor: uniforms.uTwilightFactor, uNightFactor: uniforms.uNightFactor,
        uHorizonColor: uniforms.uHorizonColor, uSkyZenith: uniforms.uSkyZenith, uSkyMid: uniforms.uSkyMid,
        uFogColor: uniforms.uFogColor, uOceanTint: uniforms.uOceanTint
      },
      vertexShader: /* glsl */ `
        ${SHARED_SHORE_GLSL}
        uniform float uTime, uWaveEnergy, uSwashSpeed, uTideShift;
        varying vec3 vWorldPos;
        varying float vWaterDepth, vWaveCrest;
        void main() {
          vec3 pos = position;
          float sandH = getSandHeight(pos.xz);
          float inland = getInlandDist(pos.x, pos.z);
          float swashOff = getSwashOffset(pos.z, uTime, uWaveEnergy, uSwashSpeed, uTideShift);
          float tideLift = max(-0.22, uTideShift * 0.048);
          float shoreFade = smoothstep(-0.2, 5.5, tideLift - sandH);
          float s = uTime * uSwashSpeed;
          float w1 = sin(pos.x * 0.14 + pos.z * 0.032 + s * 0.95);
          float w2 = sin(pos.x * 0.25 - pos.z * 0.045 + s * 1.25 + 1.2);
          float w3 = sin(pos.x * 0.07 + pos.z * 0.018 + s * 0.65);
          float waterY = tideLift + (w1 * 0.12 + w2 * 0.06 + w3 * 0.16) * uWaveEnergy * shoreFade + 0.015;
          float swashDist = inland - swashOff;
          if (swashDist > -1.8) waterY = mix(waterY, max(sandH + 0.018, waterY), smoothstep(-1.8, 1.4, swashDist));
          pos.y = waterY;
          vWorldPos = pos;
          vWaterDepth = max(0.0, waterY - sandH);
          vWaveCrest = clamp((w1 * 0.5 + 0.5) * 0.6 + (w2 * 0.5 + 0.5) * 0.4, 0.0, 1.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${SHARED_SHORE_GLSL}
        uniform float uTime, uMoonIllum, uWaveEnergy, uSwashSpeed, uTideShift, uRain, uFog, uOvercast, uLightning;
        uniform float uDayFactor, uTwilightFactor, uNightFactor;
        uniform vec3 uSunDir, uMoonDir, uHorizonColor, uSkyZenith, uSkyMid, uFogColor, uOceanTint;
        varying vec3 vWorldPos;
        varying float vWaterDepth, vWaveCrest;

        void main() {
          vec2 xz = vWorldPos.xz;
          vec3 V = normalize(cameraPosition - vWorldPos);
          float dist = length(cameraPosition - vWorldPos);
          float inland = getInlandDist(xz.x, xz.y);
          float swashOff = getSwashOffset(xz.y, uTime, uWaveEnergy, uSwashSpeed, uTideShift);
          float signedEdge = (swashOff + (fbm(vec2(xz.y * 0.14, uTime * 0.05)) - 0.5) * 1.1) - inland;
          if (signedEdge < -0.55) discard;

          float s = uTime * (0.55 + 0.45 * uSwashSpeed);
          float lod = smoothstep(320.0, 18.0, dist);
          vec2 p1 = xz * 0.14 + vec2(s * 0.28, -s * 0.08);
          vec2 p2 = xz * 0.36 + vec2(s * 0.42,  s * 0.15);
          float h1 = fbm(p1), h2 = fbm(p2);
          float dx = (fbm(p1 + vec2(0.035, 0.0)) - h1) * 0.65 + (fbm(p2 + vec2(0.09, 0.0)) - h2) * 0.3 * lod;
          float dz = (fbm(p1 + vec2(0.0, 0.035)) - h1) * 0.65 + (fbm(p2 + vec2(0.0, 0.09)) - h2) * 0.3 * lod;
          if (uRain > 0.05 && dist < 110.0) {
            vec2 rL = fract(xz * 0.82) - 0.5;
            float rT = fract(uTime * 1.65 + hash21(floor(xz * 0.82)) * 7.0);
            float ring = sin((length(rL) - rT * 0.46) * 40.0) * exp(-abs(length(rL) - rT * 0.46) * 16.0) * (1.0 - rT);
            float rF = smoothstep(110.0, 10.0, dist) * clamp(uRain, 0.0, 1.3);
            dx += rL.x * ring * 0.7 * rF; dz += rL.y * ring * 0.7 * rF;
          }
          vec3 N = normalize(vec3(-(dx * 1.45) * (0.42 + 0.48 * uWaveEnergy), 1.0, -(dz * 1.45) * (0.42 + 0.48 * uWaveEnergy)));
          float fr = 0.025 + 0.975 * pow(1.0 - max(dot(N, V), 0.0), 4.5);
          float ls = mix(0.20, 1.0, uDayFactor) + uTwilightFactor * 0.16;
          vec3 wb = mix(vec3(0.30, 0.29, 0.26) * ls, vec3(0.13, 0.26, 0.36) * uOceanTint * ls, smoothstep(0.04, 3.8, vWaterDepth));
          wb = mix(wb, vec3(0.09, 0.21, 0.34) * uOceanTint * ls, smoothstep(3.5, 11.0, vWaterDepth));
          wb += vec3(0.20, 0.28, 0.42) * uLightning * 0.65;
          vec3 R = reflect(-V, N);
          vec3 refl = mix(uHorizonColor * 0.88, uSkyMid * 0.86, smoothstep(0.0, 0.32, max(R.y, 0.0)));
          vec3 col = mix(wb, refl, clamp(fr * 0.72, 0.05, 0.76));

          float fn1 = fbm(vec2(xz.y * 0.36 + uTime * 0.05, xz.x * 0.85 - uTime * 0.14));
          float fn2 = fbm(vec2(xz.y * 1.15 - uTime * 0.08, xz.x * 2.15 + uTime * 0.18));
          float lip = smoothstep(-0.28, 0.18, signedEdge) * (1.0 - smoothstep(0.35, 1.55 + uWaveEnergy * 0.45, signedEdge)) * (0.65 + 0.48 * fn2);
          float wc = smoothstep(0.82, 0.98, vWaveCrest * (0.65 + 0.45 * fn1)) * smoothstep(1.15, 2.25, uWaveEnergy) * smoothstep(3.5, 18.0, vWaterDepth) * 0.55;
          float foam = clamp(lip * 0.92 + wc, 0.0, 1.0);
          vec3 fCol = mix(vec3(0.22, 0.28, 0.36), vec3(0.94, 0.97, 1.0), uDayFactor) + vec3(0.55, 0.68, 0.90) * uLightning * 0.65;
          col = mix(col, fCol, foam);

          float fogAmt = 1.0 - exp(-pow(dist * (0.00072 + uFog * 0.0036), 1.55));
          float alpha = mix(max(smoothstep(-0.5, 0.55, signedEdge), smoothstep(0.08, 0.45, foam)), 1.0, smoothstep(0.2, 2.0, vWaterDepth));
          gl_FragColor = vec4(mix(col, uFogColor, clamp(fogAmt, 0.0, 0.92)), alpha);
        }
      `
    });
    scene.add(new THREE.Mesh(oceanGeo, oceanMat));

    // Lightweight mobile-friendly Rain & Snow particles centered around Franklin
    const RAIN_COUNT = isMobileDevice ? 450 : 1200;
    const rainPos = new Float32Array(RAIN_COUNT * 6);
    const rainOff = new Float32Array(RAIN_COUNT * 3);
    for (let i = 0; i < RAIN_COUNT; i++) {
      rainOff[i * 3] = (Math.random() - 0.5) * 64;
      rainOff[i * 3 + 1] = Math.random() * 28;
      rainOff[i * 3 + 2] = (Math.random() - 0.5) * 64;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xd4e4f4, transparent: true, opacity: 0, depthWrite: false }));
    rainLines.frustumCulled = false;
    scene.add(rainLines);

    const SNOW_COUNT = isMobileDevice ? 400 : 1100;
    const snowPos = new Float32Array(SNOW_COUNT * 3);
    const snowOff = new Float32Array(SNOW_COUNT * 3);
    const snowSeed = new Float32Array(SNOW_COUNT);
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowOff[i * 3] = (Math.random() - 0.5) * 64;
      snowOff[i * 3 + 1] = Math.random() * 28;
      snowOff[i * 3 + 2] = (Math.random() - 0.5) * 64;
      snowSeed[i] = Math.random() * Math.PI * 2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowPoints = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xf4f8fc, size: 0.24, transparent: true, opacity: 0, depthWrite: false }));
    snowPoints.frustumCulled = false;
    scene.add(snowPoints);

    function updatePrecipitation(dt, t) {
      const cx = player.position.x, cz = player.position.z;
      if (env.rain < 0.03) {
        rainLines.visible = false;
      } else {
        rainLines.visible = true;
        rainLines.material.opacity = Math.min(0.55, env.rain * (0.28 + 0.22 * uniforms.uDayFactor.value));
        const arr = rainGeo.attributes.position.array;
        const fall = (28 + env.rain * 10) * dt, wxStep = -(3.5 + env.rain * 3.5) * dt;
        const slant = -(0.18 + env.rain * 0.18), len = 1.05 + env.rain * 0.55;
        for (let i = 0; i < RAIN_COUNT; i++) {
          let y = rainOff[i * 3 + 1] - fall, x = rainOff[i * 3] + wxStep;
          if (y < 0) { y += 28; x = (Math.random() - 0.5) * 64; rainOff[i * 3 + 2] = (Math.random() - 0.5) * 64; }
          rainOff[i * 3] = x; rainOff[i * 3 + 1] = y;
          const px = cx + x, pz = cz + rainOff[i * 3 + 2];
          arr[i * 6] = px; arr[i * 6 + 1] = y; arr[i * 6 + 2] = pz;
          arr[i * 6 + 3] = px + slant; arr[i * 6 + 4] = y - len; arr[i * 6 + 5] = pz;
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      if (env.snow < 0.03) {
        snowPoints.visible = false;
      } else {
        snowPoints.visible = true;
        snowPoints.material.opacity = Math.min(0.88, env.snow * (0.48 + 0.4 * uniforms.uDayFactor.value));
        const arr = snowGeo.attributes.position.array;
        const fall = 2.6 * dt;
        for (let i = 0; i < SNOW_COUNT; i++) {
          const sd = snowSeed[i];
          let y = snowOff[i * 3 + 1] - fall * (0.75 + 0.45 * Math.sin(sd));
          let x = snowOff[i * 3] - (1.2 + Math.sin(t * 0.9 + sd) * 0.9) * dt;
          let z = snowOff[i * 3 + 2] + Math.cos(t * 0.7 + sd) * 0.6 * dt;
          if (y < 0) { y += 28; x = (Math.random() - 0.5) * 64; z = (Math.random() - 0.5) * 64; }
          snowOff[i * 3] = x; snowOff[i * 3 + 1] = y; snowOff[i * 3 + 2] = z;
          arr[i * 3] = cx + x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = cz + z;
        }
        snowGeo.attributes.position.needsUpdate = true;
      }
    }

    // =========================================================================
    // 5. FRANKLIN CHARACTER (Real 1.83m scale, grounded on the beach!)
    // =========================================================================
    const MODEL_DIR = './';
    const CHAR_FILE = MODEL_DIR + 'rig_afb3a768ef38e813019573c3e75c6ac0.fbx';
    const ANIM_CONFIG = {
      idle:   { file: 'Idle.fbx', trim: null },
      walk:   { file: 'Walk.fbx', trim: null },
      sprint: { file: 'MotionSmith_sprint_steady_take2_franklin_clinton_mixamo_Loop.fbx', trim: null },
      jump:   { file: 'MotionSmith_long_jump_take1_franklin_clinton_mixamo.fbx', trim: [45, 84] },
      punch:  { file: 'MotionSmith_punch_combo_take10_franklin_clinton_mixamo.fbx', trim: [27, 60] },
      swim:      { file: 'Swim.fbx', trim: null },
      rideAtv:   { file: 'RideATV.fbx', trim: null },
      rideJetSki:{ file: 'RideJetSki.fbx', trim: null },
      death:     { file: 'MotionSmith_death_fall_take2_franklin_clinton_mixamo.fbx', trim: null },
    };

    const player = new THREE.Group();
    // Spawn on dry golden beach sand facing slightly along the shoreline & ocean!
    const spawnZ = -48;
    const spawnX = getShoreXJS(spawnZ) - 10.5;
    player.position.set(spawnX, getSandHeightJS(spawnX, spawnZ), spawnZ);
    player.rotation.y = Math.PI * 0.85;
    scene.add(player);

    // Real-time directional shadow receiver conforming to the sloped beach sand!
    // (Custom ShaderMaterial sand cannot receive Three.js shadows directly.)
    const shadowPatchSize = 22;
    const shadowPatchSeg = 18;
    const shadowPatchGeo = new THREE.PlaneGeometry(shadowPatchSize, shadowPatchSize, shadowPatchSeg, shadowPatchSeg);
    shadowPatchGeo.rotateX(-Math.PI / 2);
    const shadowPatchMat = new THREE.ShadowMaterial({
      color: 0x0b1220,
      opacity: 0.42,
      transparent: true,
      depthWrite: false
    });
    const shadowPatch = new THREE.Mesh(shadowPatchGeo, shadowPatchMat);
    shadowPatch.receiveShadow = true;
    shadowPatch.renderOrder = 2;
    scene.add(shadowPatch);

    const swimHud = document.getElementById('swimHud');
    const swimLabel = document.getElementById('swimLabel');
    const swimMeta = document.getElementById('swimMeta');
    const swimFill = document.getElementById('swimFill');
    const drownVignette = document.getElementById('drownVignette');
    const drownOverlay = document.getElementById('drownOverlay');
    const drownDepthText = document.getElementById('drownDepthText');
    const respawnBtn = document.getElementById('respawnBtn');

    const SWIM_ENTER_DEPTH = 1.05; // real chest-to-neck depth (meters)
    const SWIM_EXIT_DEPTH  = 0.90; // hysteresis prevents flickering on shore slope
    let isSwimming = false;
    let activeVehicle = null;
    let nearbyVehicle = null;
    let isDrowned = false;
    let oxygen = 100.0;
    let health = 100.0;
    let armor = 100.0;
    let stamina = 100.0;
    let isExhausted = false;
    let sinkOffset = 0.0;

    let wastedTimer1 = null, wastedTimer2 = null;
    let wastedElapsed = 0.0;

    // Reusable GTA V cinematic death trigger — call triggerWasted("Reason") for ANY death!
    function triggerWasted(reasonText) {
      if (isDrowned) return;
      isDrowned = true;
      wastedElapsed = 0.0;
      clearTimeout(wastedTimer1);
      clearTimeout(wastedTimer2);
      drownDepthText.textContent = reasonText || '';
      canvas.classList.add('wasted-fx');
      drownOverlay.classList.remove('slam', 'can-respawn');
      drownOverlay.classList.add('visible');
      // ANY form of death: if seated in vehicle/lift, step out visibly so death-fall plays cleanly as the final animation
      if (activeVehicle) { try { exitVehicle(false); } catch (_) {} }
      if (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0) { try { exitVehicle(false); } catch (_) {} }
      player.visible = true;
      health = 0;
      if (actions.death) playAnim('death', 0.12, 'once', 1.0);
      if (typeof mp !== 'undefined' && mp.connected) {
        mp.send({
          t: 'u', x: player.position.x, y: player.position.y, z: player.position.z,
          vx: 0, vy: 0, vz: 0, yaw: player.rotation.y, r: HUMAN_RADIUS,
          h: CHAR_SPECS[activeCharKey]?.height || 1.83, c: activeCharKey,
          a: 'death', v: -1, hp: 0, dead: 1,
        });
      }
      playOneShot('wasted', 0.96, 1.0);
      // Sync red WASTED banner slam to exact wasted.mp3 hit peak @ 2.34s!
      wastedTimer1 = setTimeout(() => {
        if (isDrowned) drownOverlay.classList.add('slam');
      }, 2340);
      if (typeof mp !== 'undefined' && mp.pvpRace && mp.pvpRace.active) {
        mp.forfeitPvpRace('You got Wasted!');
      }
      // Reveal Respawn button smoothly as sub-bass tail fades @ 4.60s
      wastedTimer2 = setTimeout(() => {
        if (isDrowned) drownOverlay.classList.add('can-respawn');
      }, 4600);
    }

    function respawnOnBeach() {
      clearTimeout(wastedTimer1);
      clearTimeout(wastedTimer2);
      isDrowned = false;
      isSwimming = false;
      oneShotActive = false;
      oneShotBlendOutStarted = false;
      if (typeof mp !== 'undefined') {
        if (mp.passengerVehIdx >= 0 || activeVehicle) mp.send({ t: 'v_exit' });
        mp.passengerVehIdx = -1;
        mp.hitFlash = 0;
        if (mp.connected) mp.send({ t: 'u', respawn: 1, x: spawnX, y: getSandHeightJS(spawnX, spawnZ), z: spawnZ, vx: 0, vy: 0, vz: 0, yaw: Math.PI * 0.85, hp: 100, dead: 0, v: -1 });
      }
      if (activeVehicle) {
        activeVehicle.speed = 0;
        activeVehicle.latVel = 0;
        activeVehicle = null;
      }
      if (typeof brakeHeld !== 'undefined') brakeHeld = false;
      if (typeof brakeBtn !== 'undefined' && brakeBtn) brakeBtn.classList.remove('active');
      document.body.classList.remove('driving');
      document.body.classList.remove('flying');
      heliUpHeld = false; heliDnHeld = false;
      if (heliUpBtn) heliUpBtn.classList.remove('active');
      if (heliDnBtn) heliDnBtn.classList.remove('active');
      if (typeof vehBtn !== 'undefined' && vehBtn) vehBtn.classList.remove('visible', 'in-veh');
      if (typeof vehHud !== 'undefined' && vehHud) vehHud.classList.remove('visible');
      player.visible = true;
      wastedElapsed = 0.0;
      oxygen = 100.0;
      health = 100.0;
      armor = 100.0;
      stamina = 100.0;
      isExhausted = false;
      sinkOffset = 0.0;
      vel.set(0, 0, 0);
      camera.rotation.z = 0;
      canvas.classList.remove('wasted-fx');
      player.position.set(spawnX, getSandHeightJS(spawnX, spawnZ), spawnZ);
      player.rotation.set(0, Math.PI * 0.85, 0);
      drownOverlay.classList.remove('visible', 'slam', 'can-respawn');
      drownVignette.style.opacity = '0';
      swimHud.classList.remove('visible', 'low');
      btnJump.classList.remove('disabled');
      btnPunch.classList.remove('disabled');
      if (typeof race !== 'undefined' && race.active) endRace('Race Cancelled');
      if (actions.idle) playAnim('idle', 0.15, 'loop', 1.0);
    }
    if (respawnBtn) respawnBtn.addEventListener('click', respawnOnBeach);

    let lastPatchX = 99999, lastPatchZ = 99999;
    function updateShadowPatch(px, pz) {
      // Snap vertices smoothly to exact beach slope only when player moves >0.18m (super fast!)
      const sx = Math.round(px * 2) * 0.5;
      const sz = Math.round(pz * 2) * 0.5;
      if (Math.abs(sx - lastPatchX) > 0.01 || Math.abs(sz - lastPatchZ) > 0.01) {
        lastPatchX = sx; lastPatchZ = sz;
        shadowPatch.position.set(sx, 0, sz);
        const pos = shadowPatchGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const lx = pos.getX(i);
          const lz = pos.getZ(i);
          pos.setY(i, getSandHeightJS(sx + lx, sz + lz) + 0.025);
        }
        pos.needsUpdate = true;
      }
      // Fade shadow strength realistically with sun/moon elevation and overcast clouds
      const dayF = uniforms.uDayFactor.value;
      const overF = env.overcast || 0;
      const baseOp = dayF > 0.1 ? THREE.MathUtils.lerp(0.46, 0.16, overF) : THREE.MathUtils.lerp(0.14, 0.28, env.moonIllum || 0);
      const ws = Math.max(-0.22, (env.tideShiftInland || 0) * 0.048);
      const wd = Math.max(0, ws - getSandHeightJS(px, pz));
      const waterFade = (typeof isSwimming !== 'undefined' && isSwimming) ? 0.0 : (1.0 - THREE.MathUtils.clamp((wd - 0.15) * 2.2, 0.0, 1.0));
      shadowPatchMat.opacity = baseOp * waterFade;
    }

    const fbxLoader = new FBXLoader();
    const loadFBX = (url) => new Promise((res, rej) => fbxLoader.load(encodeURI(url), res, undefined, rej));

    function stripHorizontalRootMotion(clip) {
      clip.tracks.forEach((track) => {
        if (/pelvis|hips|root/i.test(track.name) && track.name.endsWith('.position')) {
          const v = track.values;
          for (let i = 0; i < v.length; i += 3) {
            v[i] = 0;
            v[i + 1] = 0;
          }
        }
      });
      return clip;
    }

    const CHAR_ORDER = ['franklin', 'trevor', 'michael'];
    const CHAR_PERKS = {
      franklin: { tag: '+Grip & Speed',   accelMul: 1.16, steerMul: 1.14, o2DrainMul: 1.00, dryMul: 1.00, pushMul: 1.00 },
      michael:  { tag: '+Underwater O₂',  accelMul: 1.00, steerMul: 1.00, o2DrainMul: 0.62, dryMul: 1.00, pushMul: 1.00 },
      trevor:   { tag: '+Push & Dry',     accelMul: 1.04, steerMul: 1.00, o2DrainMul: 1.00, dryMul: 1.45, pushMul: 1.38 },
    };
    const CHAR_SPECS = {
      franklin: { label: 'F', name: 'Franklin Clinton', file: 'rig_afb3a768ef38e813019573c3e75c6ac0.fbx', height: 1.83 },
      trevor:   { label: 'T', name: 'Trevor Philips',   file: 'rig_dda7fbf2d59b328076d8cf3be099735c.fbx', height: 1.86 },
      michael:  { label: 'M', name: 'Michael Townley',  file: 'rig_540a15a1197e5c2628446c48f143f50c.fbx', height: 1.84 },
    };
    // Exact height- and count-verified triangle slices for Michael Townley (27,456 tris total)
    const MICHAEL_GROUPS = [
      { start: 0,     count: 3459, file: 'michael_hair.png', fallback: 0x3a2d24, alphaCut: true  },
      { start: 3459,  count: 7886, file: 'michael_head.png', fallback: 0xd9b193, alphaCut: false },
      { start: 11345, count: 1092, file: 'michael_feet.png', fallback: 0x26211d, alphaCut: false },
      { start: 12437, count: 3548, file: 'michael_hand.png', fallback: 0xd9b193, alphaCut: false },
      { start: 15985, count: 1944, file: 'michael_lowr.png', fallback: 0x3b4252, alphaCut: false },
      { start: 17929, count: 2110, file: 'michael_teef.png', fallback: 0xe2dcd0, alphaCut: false },
      { start: 20039, count: 7417, file: 'michael_uppr.png', fallback: 0x4b5563, alphaCut: false },
    ];
    // Exact UV-verified triangle slices for Trevor's RigMesh (omits duplicate overlapping lowr_023 & feet_011)
    const TREVOR_GROUPS = [
      { start: 0,     count: 8276, file: 'trevor_head.png', fallback: 0xd8a88c, alphaCut: false },
      { start: 8276,  count: 2855, file: 'trevor_hair.png', fallback: 0x3b2d22, alphaCut: true  },
      { start: 11131, count: 1600, file: 'trevor_teef.png', fallback: 0xdcd5c9, alphaCut: false },
      { start: 12731, count: 2658, file: 'trevor_uppr.png', fallback: 0xcfcfcf, alphaCut: false },
      { start: 15389, count: 2732, file: 'trevor_lowr.png', fallback: 0x4b5563, alphaCut: false },
      { start: 18121, count: 2284, file: 'trevor_feet.png', fallback: 0x2d241c, alphaCut: false },
      { start: 20405, count: 3401, file: 'trevor_hand.png', fallback: 0xd8a88c, alphaCut: false },
    ];
    const animClips = {};      // Loaded ONCE and shared by both Franklin & Trevor (zero duplicate memory!)
    const charSlots = {};      // { franklin: { root, mixer, actions }, trevor: { ... } }
    let activeCharKey = 'franklin';
    let charSwapBusy = false;
    const charBtn = document.getElementById('charBtn');
    const texLoader = new THREE.TextureLoader();

    let mixer = null;
    let actions = {};
    let currentName = null;
    let currentAction = null;
    let oneShotActive = false;
    let oneShotBlendOutStarted = false;
    let sprintToggled = false;
    const BLEND_OUT = 0.20;

    function playAnim(name, fade = 0.18, mode = 'loop', timeScale = 1) {
      if (isDrowned && name !== 'death') return false;
      const next = actions[name];
      if (!next) return false;
      if (mode === 'loop' && currentName === name && !oneShotActive) {
        next.setEffectiveTimeScale(timeScale);
        return true;
      }
      const prev = currentAction;
      next.enabled = true;
      next.setEffectiveWeight(1);
      next.setEffectiveTimeScale(timeScale);
      next.reset();
      if (mode === 'once') {
        next.setLoop(THREE.LoopOnce, 1);
        next.clampWhenFinished = true;
      } else {
        next.setLoop(THREE.LoopRepeat, Infinity);
        next.clampWhenFinished = false;
      }
      if (prev && prev !== next) prev.crossFadeTo(next, fade, false);
      next.play();
      currentAction = next;
      currentName = name;
      oneShotActive = (mode === 'once');
      oneShotBlendOutStarted = false;
      return true;
    }

    function normalizeCharacter(root, targetH) {
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const rawH = Math.max(box.max.y - box.min.y, 0.001);
      root.scale.multiplyScalar(targetH / rawH);
      root.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(root);
      root.position.y -= box2.min.y;
    }

    function getPelvisRestLen(root) {
      let len = 0;
      root.traverse((o) => {
        if (len === 0 && o.isBone && /^pelvis$/i.test(o.name)) {
          len = o.position.length();
        }
      });
      return len || 92.89;
    }

    function bindSharedClips(targetMixer, posScale = 1.0) {
      const actMap = {};
      const needScale = Math.abs(posScale - 1.0) > 0.05;
      for (const key in animClips) {
        let clip = animClips[key];
        if (needScale) {
          clip = clip.clone();
          clip.tracks.forEach((tr) => {
            if (tr.name.endsWith('.position')) {
              const v = tr.values;
              for (let i = 0; i < v.length; i++) v[i] *= posScale;
            }
          });
        }
        actMap[key] = targetMixer.clipAction(clip);
      }
      return actMap;
    }

    function buildGroupedMaterials(groups) {
      return groups.map((g) => {
        const mat = new THREE.MeshStandardMaterial({
          color: g.fallback,
          roughness: g.alphaCut ? 0.88 : 0.78,
          metalness: 0.04,
          side: g.alphaCut ? THREE.DoubleSide : THREE.FrontSide,
          transparent: false,
          depthWrite: true,
        });
        if (g.alphaCut) mat.alphaTest = 0.4;
        texLoader.load(
          MODEL_DIR + g.file,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 2;
            mat.color.setHex(0xffffff);
            mat.map = tex;
            mat.needsUpdate = true;
          },
          undefined,
          () => {}
        );
        return mat;
      });
    }

    async function loadCharacterSlot(charKey) {
      if (charSlots[charKey]) return charSlots[charKey];
      const spec = CHAR_SPECS[charKey];
      const character = await loadFBX(MODEL_DIR + spec.file);
      normalizeCharacter(character, spec.height);

      if (charKey === 'trevor' || charKey === 'michael') {
        const groups = charKey === 'trevor' ? TREVOR_GROUPS : MICHAEL_GROUPS;
        const totalTrisNeeded = charKey === 'trevor' ? 23806 : 27456;
        const mats = buildGroupedMaterials(groups);
        character.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            const geo = o.geometry;
            if (geo && !geo.index && geo.attributes && geo.attributes.position) {
              const totalVerts = geo.attributes.position.count;
              if (totalVerts >= totalTrisNeeded * 3) {
                geo.clearGroups();
                groups.forEach((g, idx) => {
                  geo.addGroup(g.start * 3, g.count * 3, idx);
                });
                o.material = mats;
              } else {
                o.material = mats[1] || mats[0];
              }
            } else {
              o.material = mats[1] || mats[0];
            }
          }
        });
      } else {
        character.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((m) => {
              if (m && m.name && m.name.toLowerCase().includes('hair')) {
                m.alphaTest = 0.4;
                m.transparent = false;
                m.depthWrite = true;
              }
            });
          }
        });
      }

      character.visible = false;
      player.add(character);
      const slotMixer = new THREE.AnimationMixer(character);
      const myPelvis = getPelvisRestLen(character);
      const refPelvis = (charSlots.franklin && charSlots.franklin.pelvisLen) ? charSlots.franklin.pelvisLen : myPelvis;
      const posScale = charKey === 'franklin' ? 1.0 : (myPelvis / Math.max(refPelvis, 0.001));
      const slotActions = bindSharedClips(slotMixer, posScale);
      const slot = { root: character, mixer: slotMixer, actions: slotActions, pelvisLen: myPelvis };
      charSlots[charKey] = slot;
      return slot;
    }

    function applyActiveCharacter(charKey) {
      const slot = charSlots[charKey];
      if (!slot) return;
      const keepAnim = (activeVehicle)
        ? (activeVehicle.anim || 'idle')
        : (isSwimming ? 'swim' : ((currentName && slot.actions[currentName] && !oneShotActive) ? currentName : 'idle'));

      // Hide inactive character & disable its shadow pass for zero extra mobile GPU cost
      for (const k in charSlots) {
        const isAct = (k === charKey);
        const s = charSlots[k];
        s.root.visible = isAct;
        s.root.traverse((o) => { if (o.isMesh) o.castShadow = isAct; });
      }
      if (activeVehicle && activeVehicle.hideDriver) {
        player.visible = false;
      }
      if (currentAction) currentAction.stop();
      activeCharKey = charKey;
      mixer = slot.mixer;
      actions = slot.actions;
      currentAction = null;
      currentName = null;
      oneShotActive = false;
      oneShotBlendOutStarted = false;
      if (actions[keepAnim]) playAnim(keepAnim, 0.0, 'loop', 1.0);
      else if (actions.idle) playAnim('idle', 0.0, 'loop', 1.0);
      if (mixer) mixer.update(0.0);

      if (charBtn) {
        charBtn.textContent = CHAR_SPECS[charKey].label;
        charBtn.classList.toggle('trevor', charKey === 'trevor');
        charBtn.classList.toggle('michael', charKey === 'michael');
        charBtn.classList.remove('loading');
      }
    }

    async function swapCharacter() {
      if (typeof mp !== 'undefined' && mp.charLocked) { showToast('Character locked in Online room', 'red'); return; }
      if (charSwapBusy || isDrowned || !charSlots.franklin) return;
      const nextIdx = (CHAR_ORDER.indexOf(activeCharKey) + 1) % CHAR_ORDER.length;
      const nextKey = CHAR_ORDER[nextIdx];
      if (charSlots[nextKey]) {
        applyActiveCharacter(nextKey);
        return;
      }
      charSwapBusy = true;
      if (charBtn) {
        charBtn.classList.add('loading');
        charBtn.textContent = '…';
      }
      try {
        await loadCharacterSlot(nextKey);
        applyActiveCharacter(nextKey);
      } catch (err) {
        if (charBtn) {
          charBtn.classList.remove('loading');
          charBtn.textContent = CHAR_SPECS[activeCharKey].label;
        }
        console.warn(`${CHAR_SPECS[nextKey].name} load failed: place ${CHAR_SPECS[nextKey].file} inside root folder/.`);
      } finally {
        charSwapBusy = false;
      }
    }
    const charWheelOverlay = document.getElementById('charWheelOverlay');
    function openCharWheel() {
      if (typeof mp !== 'undefined' && mp.charLocked) { showToast('Character locked in Online room', 'red'); return; }
      if (isDrowned || !charSlots.franklin || !charWheelOverlay) return;
      document.querySelectorAll('.cw-slice[data-char]').forEach((b) => {
        b.classList.toggle('active', b.dataset.char === activeCharKey);
      });
      charWheelOverlay.classList.add('visible');
    }
    function closeCharWheel() {
      if (charWheelOverlay) charWheelOverlay.classList.remove('visible');
    }
    async function selectCharacter(targetKey) {
      closeCharWheel();
      if (typeof mp !== 'undefined' && mp.charLocked) { showToast('Character locked in Online room', 'red'); return; }
      if (charSwapBusy || isDrowned || !charSlots.franklin || targetKey === activeCharKey) return;
      if (charSlots[targetKey]) {
        applyActiveCharacter(targetKey);
        showToast(`${CHAR_SPECS[targetKey].name} • ${CHAR_PERKS[targetKey].tag}`, '');
        return;
      }
      charSwapBusy = true;
      if (charBtn) {
        charBtn.classList.add('loading');
        charBtn.textContent = '…';
      }
      try {
        await loadCharacterSlot(targetKey);
        applyActiveCharacter(targetKey);
        showToast(`${CHAR_SPECS[targetKey].name} • ${CHAR_PERKS[targetKey].tag}`, '');
      } catch (err) {
        if (charBtn) {
          charBtn.classList.remove('loading');
          charBtn.textContent = CHAR_SPECS[activeCharKey].label;
        }
        console.warn(`${CHAR_SPECS[targetKey].name} load failed: place ${CHAR_SPECS[targetKey].file} inside root folder/.`);
        showToast(`Missing ${CHAR_SPECS[targetKey].file}`, 'red');
      } finally {
        charSwapBusy = false;
      }
    }
    if (charWheelOverlay) {
      charWheelOverlay.addEventListener('click', (e) => {
        if (e.target === charWheelOverlay) closeCharWheel();
      });
      document.querySelectorAll('.cw-slice[data-char]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectCharacter(btn.dataset.char);
        });
      });
    }
    if (charBtn) charBtn.addEventListener('click', (e) => { e.stopPropagation(); openCharWheel(); });
    window.addEventListener('keydown', (e) => {
      if ((e.code === 'KeyC') && !e.repeat) swapCharacter();
    });

    async function initAssets() {
      const keys = Object.keys(ANIM_CONFIG);
      const total = 1 + keys.length;
      let done = 0;
      try {
        setProgress(12, 'Loading Franklin Clinton… (12%)');
        const frankSlot = await loadCharacterSlot('franklin');
        done++;
        setProgress(Math.round((done / total) * 100), 'Loading animations…');

        for (let i = 0; i < keys.length; i += 2) {
          await Promise.all(keys.slice(i, i + 2).map(async (key) => {
            const cfg = ANIM_CONFIG[key];
            try {
              const af = await loadFBX(MODEL_DIR + cfg.file);
              if (af.animations && af.animations.length > 0) {
                let clip = af.animations[0].clone();
                if (cfg.trim) clip = THREE.AnimationUtils.subclip(clip, key, cfg.trim[0], cfg.trim[1], 30);
                animClips[key] = stripHorizontalRootMotion(clip);
              }
              af.traverse((ch) => { if (ch.geometry) ch.geometry.dispose(); });
            } catch (_) {}
            done++;
            const pct = Math.round((done / total) * 100);
            setProgress(pct, `Loading animations… (${pct}%)`);
          }));
        }

        frankSlot.actions = bindSharedClips(frankSlot.mixer);
        applyActiveCharacter('franklin');
        updateWorldEnvironment(0.016);
        if (typeof renderer.compileAsync === 'function') {
          try { await renderer.compileAsync(scene, camera); } catch (_) {}
        }
        renderer.render(scene, camera);
        setProgress(100, 'Ready!');
        setTimeout(() => { loaderEl.classList.add('hidden'); if (typeof openModeOverlay === 'function' && !mp.modeChosen) openModeOverlay(); }, 180);
      } catch (err) {
        console.error('Init error:', err);
        loaderTitle.textContent = 'Character load error';
        setProgress(100, err && err.message ? err.message : 'Place rig_afb3a768ef38e813019573c3e75c6ac0.fbx inside root folder/ and reload.');
      }
    }

    initAssets();

    // =========================================================================
    // 6. MULTI-TOUCH INPUT (Non-inverted Analog Joystick + Rounded Actions)
    // =========================================================================
    const joyZone = document.getElementById('joyZone');
    const joyKnob = document.getElementById('joyKnob');
    const JOY_MAX = 40;
    let joyPointerId = null, joyX = 0, joyY = 0;

    function updateStick(cx, cy) {
      const r = joyZone.getBoundingClientRect();
      let dx = cx - (r.left + r.width * 0.5);
      let dy = cy - (r.top + r.height * 0.5);
      const d = Math.hypot(dx, dy);
      if (d > JOY_MAX) { dx = (dx / d) * JOY_MAX; dy = (dy / d) * JOY_MAX; }
      joyKnob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      joyX = dx / JOY_MAX;
      joyY = dy / JOY_MAX;
    }
    joyZone.addEventListener('pointerdown', (e) => {
      if (joyPointerId !== null) return;
      e.preventDefault(); e.stopPropagation();
      joyZone.setPointerCapture(e.pointerId);
      joyPointerId = e.pointerId;
      updateStick(e.clientX, e.clientY);
    });
    joyZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });
    const endJoy = (e) => {
      if (e.pointerId === joyPointerId) {
        joyPointerId = null; joyX = 0; joyY = 0;
        joyKnob.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };
    joyZone.addEventListener('pointerup', endJoy);
    joyZone.addEventListener('pointercancel', endJoy);

    let camYaw = 0.28, camPitch = 0.26, camDist = 5.4;
    let orbitPointerId = null, lastX = 0, lastY = 0;
    canvas.addEventListener('pointerdown', (e) => {
      if (orbitPointerId !== null) return;
      orbitPointerId = e.pointerId; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== orbitPointerId) return;
      camYaw -= (e.clientX - lastX) * 0.006;
      camPitch = THREE.MathUtils.clamp(camPitch + (e.clientY - lastY) * 0.0048, 0.05, 1.15);
      lastX = e.clientX; lastY = e.clientY;
    });
    const endOrbit = (e) => { if (e.pointerId === orbitPointerId) orbitPointerId = null; };
    window.addEventListener('pointerup', endOrbit);
    window.addEventListener('pointercancel', endOrbit);
    canvas.addEventListener('wheel', (e) => {
      camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.004, 2.4, 14);
    }, { passive: true });

    function flashBtn(el) {
      el.classList.add('active');
      setTimeout(() => el.classList.remove('active'), 160);
    }
    let lastPunchAt = 0;
    let lastJumpAt = 0;
    function triggerJump() {
      if (activeVehicle || isSwimming || isDrowned || (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0)) return;
      const nowMs = performance.now();
      if (nowMs - lastJumpAt < 450) return;
      lastJumpAt = nowMs;
      flashBtn(btnJump);
      if (actions.jump) playAnim('jump', 0.12, 'once', 1.0);
    }
    function triggerPunch() {
      if (activeVehicle || isSwimming || isDrowned || (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0)) return;
      const nowMs = performance.now();
      if (nowMs - lastPunchAt < 380) return;
      lastPunchAt = nowMs;
      flashBtn(btnPunch);
      if (actions.punch) playAnim('punch', 0.1, 'once', 1.15);
      if (typeof mp !== 'undefined' && mp.connected) {
        mp.checkPunchHit();
      }
    }
    btnRun.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      sprintToggled = !sprintToggled;
      btnRun.classList.toggle('active', sprintToggled);
    });
    btnJump.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); triggerJump(); });
    btnPunch.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); triggerPunch(); });

    const keys = {};
    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (e.code === 'Space') { e.preventDefault(); triggerJump(); }
      if (e.code === 'KeyF') triggerPunch();
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });

    // =========================================================================
    // 6.5 BULLETPROOF iOS WEB AUDIO ENGINE (Exact 6 MP3 files in ./root folder/)
    // =========================================================================
    const AUDIO_FILES = {
      waves:       MODEL_DIR + 'ocean_waves.mp3',
      sandWalk:    MODEL_DIR + 'sand_walk.mp3',
      sandRun:     MODEL_DIR + 'sand_run.mp3',
      sandLand:    MODEL_DIR + 'sand_jump_land.mp3',
      waterWalk:   MODEL_DIR + 'water_walk.mp3',
      waterSplash: MODEL_DIR + 'water_splash.mp3',
      swimLoop:     MODEL_DIR + 'swim_loop.mp3',
      atvEngine:    MODEL_DIR + 'atv_engine.mp3',
      jetskiEngine: MODEL_DIR + 'jetski_engine.mp3',
      jeepEngine:   MODEL_DIR + 'jeep_engine.mp3',
      lamboEngine:  MODEL_DIR + 'lambo_engine.mp3',
      heliEngine:   MODEL_DIR + 'heli_engine.mp3',
      atvStart:     MODEL_DIR + 'atv_start.mp3',
      jetskiStart:  MODEL_DIR + 'jetski_start.mp3',
      jeepStart:    MODEL_DIR + 'jeep_start.mp3',
      lamboStart:   MODEL_DIR + 'lambo_start.mp3',
      wasted:      MODEL_DIR + 'wasted.mp3',
      punchHit:    MODEL_DIR + 'punch_hit.mp3',
    };

    const soundBtn = document.getElementById('soundBtn');
    const audioSys = {
      ctx: null,
      master: null,
      buffers: {},
      loops: {},
      htmlAudio: {},
      loading: false,
      ready: false,
      unlocked: false,
      muted: false,
      lastWaterDepth: 0,
      jumpLandFired: false,
      splashCooldown: 0,
      useFallback: false,
    };

    function updateSoundIcon() {
      if (!soundBtn) return;
      if (audioSys.muted) {
        soundBtn.textContent = '🔇';
        soundBtn.classList.remove('active');
        soundBtn.classList.add('muted');
      } else if (audioSys.ready || audioSys.useFallback) {
        soundBtn.textContent = '🔊';
        soundBtn.classList.add('active');
        soundBtn.classList.remove('muted');
      } else {
        soundBtn.textContent = '🔈';
        soundBtn.classList.remove('muted');
      }
    }

    function ensureAudioContext() {
      // Allow playback even when iPhone Silent/Ring switch is muted (iOS 17+)
      if (navigator.audioSession) {
        try { navigator.audioSession.type = 'playback'; } catch (_) {}
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioSys.ctx) {
        try {
          audioSys.ctx = new AC({ latencyHint: 'playback' });
          audioSys.master = audioSys.ctx.createGain();
          audioSys.master.gain.value = audioSys.muted ? 0 : 0.95;
          audioSys.master.connect(audioSys.ctx.destination);
        } catch (_) {
          return null;
        }
      }
      return audioSys.ctx;
    }

    function playSilentKick(ctx) {
      try {
        const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0, (src.loopStart || 0));
      } catch (_) {}
    }

    function ensureLoopsStarted() {
      const ctx = audioSys.ctx;
      if (!ctx || !audioSys.ready || ctx.state !== 'running') return;
      startLoop('waves', 0.28);
      startLoop('sandWalk', 0.0);
      startLoop('sandRun', 0.0);
      startLoop('waterWalk', 0.0);
      startLoop('swimLoop', 0.0);
      startLoop('atvEngine', 0.0);
      startLoop('jetskiEngine', 0.0);
      startLoop('jeepEngine', 0.0);
      startLoop('lamboEngine', 0.0);
      startLoop('heliEngine', 0.0);
    }

    function startLoop(name, initialGain = 0) {
      const buf = audioSys.buffers[name];
      if (!buf || !audioSys.ctx || audioSys.loops[name]) return;
      const src = audioSys.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      // Loop ONLY the steady end section of each engine MP3 (never re-loop the start/rev ramp!)
      if (buf.duration > 0.6 && name.endsWith('Engine') && name !== 'heliEngine') {
        const endTrim = 0.05;
        const tailStart = Math.min(buf.duration * 0.48, Math.max(0.45, buf.duration - 1.45));
        src.loopStart = tailStart;
        src.loopEnd = Math.max(tailStart + 0.2, buf.duration - endTrim);
      }
      const gain = audioSys.ctx.createGain();
      gain.gain.value = initialGain;
      src.connect(gain);
      gain.connect(audioSys.master);
      src.start(0, src.loopStart || 0);
      audioSys.loops[name] = { src, gain };
    }

    function createHtmlFallback(key, url, isLoop) {
      try {
        const a = new Audio(encodeURI(url));
        a.preload = 'auto';
        a.loop = isLoop;
        a.playsInline = true;
        a.setAttribute('playsinline', '');
        a.setAttribute('webkit-playsinline', '');
        audioSys.htmlAudio[key] = a;
      } catch (_) {}
    }

    function playOneShot(name, vol = 0.8, rate = 1.0) {
      if (audioSys.muted) return;
      const buf = audioSys.buffers[name];
      if (buf && audioSys.ctx && audioSys.ctx.state === 'running') {
        const src = audioSys.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate;
        const gain = audioSys.ctx.createGain();
        gain.gain.value = Math.max(0, Math.min(1, vol));
        src.connect(gain);
        gain.connect(audioSys.master);
        src.start(0);
        src.onended = () => {
          try { src.disconnect(); gain.disconnect(); } catch (_) {}
        };
        return;
      }
      const fb = audioSys.htmlAudio[name];
      if (fb) {
        try {
          fb.pause();
          fb.currentTime = 0;
          fb.volume = Math.max(0, Math.min(1, vol));
          fb.playbackRate = rate;
          fb.play().catch(() => {});
        } catch (_) {}
      }
    }

    async function loadAudioBuffers() {
      if (audioSys.loading || audioSys.ready) return;
      const ctx = ensureAudioContext();
      audioSys.loading = true;
      const entries = Object.entries(AUDIO_FILES);
      let decodedCount = 0;

      for (let i = 0; i < entries.length; i += 2) {
        await Promise.all(entries.slice(i, i + 2).map(async ([key, url]) => {
          try {
            const resp = await fetch(encodeURI(url));
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const ab = await resp.arrayBuffer();
            if (ctx) {
              audioSys.buffers[key] = await ctx.decodeAudioData(ab.slice(0));
              decodedCount++;
            }
          } catch (_) {
            createHtmlFallback(key, url, !(key === 'sandLand' || key === 'waterSplash' || key === 'wasted' || key.endsWith('Start')));
          }
        }));
      }

      if (decodedCount > 0 && ctx) {
        audioSys.ready = true;
        updateSoundIcon();
        if (ctx.state === 'suspended') {
          try { await ctx.resume(); } catch (_) {}
        }
        ensureLoopsStarted();
      }

      if (Object.keys(audioSys.htmlAudio).length > 0) {
        audioSys.useFallback = true;
        const hw = audioSys.htmlAudio.waves;
        if (hw && !audioSys.muted) hw.play().catch(() => {});
      }

      audioSys.loading = false;
      updateSoundIcon();
    }

    function unlockAudio() {
      const ctx = ensureAudioContext();
      if (ctx) {
        playSilentKick(ctx);
        if (ctx.state !== 'running') {
          ctx.resume().then(() => ensureLoopsStarted()).catch(() => {});
        } else {
          ensureLoopsStarted();
        }
      }
      if (!audioSys.unlocked) {
        audioSys.unlocked = true;
        loadAudioBuffers();
      } else if (audioSys.useFallback && !audioSys.muted) {
        const hw = audioSys.htmlAudio.waves;
        if (hw && hw.paused) hw.play().catch(() => {});
      }
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!audioSys.unlocked) {
          audioSys.muted = false;
          unlockAudio();
          updateSoundIcon();
          return;
        }
        audioSys.muted = !audioSys.muted;
        if (audioSys.master && audioSys.ctx) {
          audioSys.master.gain.setTargetAtTime(audioSys.muted ? 0 : 0.95, audioSys.ctx.currentTime, 0.04);
        }
        Object.values(audioSys.htmlAudio).forEach((a) => {
          if (audioSys.muted) a.pause();
        });
        if (!audioSys.muted && audioSys.useFallback && audioSys.htmlAudio.waves) {
          audioSys.htmlAudio.waves.play().catch(() => {});
        }
        updateSoundIcon();
      });
    }

    // CAPTURE phase so joyZone / button stopPropagation() NEVER blocks unlocking!
    window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });
    window.addEventListener('touchend', unlockAudio, { capture: true, passive: true });
    window.addEventListener('click', unlockAudio, { capture: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { capture: true, passive: true });

    function setLoopTarget(name, targetGain, targetRate, dtFactor = 0.08) {
      const lp = audioSys.loops[name];
      if (lp && audioSys.ctx) {
        const now = audioSys.ctx.currentTime;
        lp.gain.gain.setTargetAtTime(audioSys.muted ? 0 : targetGain, now, dtFactor);
        if (targetRate !== undefined) {
          lp.src.playbackRate.setTargetAtTime(targetRate, now, 0.06);
        }
        return;
      }
      const fb = audioSys.htmlAudio[name];
      if (fb) {
        if (audioSys.muted || targetGain < 0.04) {
          if (!fb.paused) fb.pause();
        } else {
          if (targetRate !== undefined) fb.playbackRate = targetRate;
          if (fb.paused) fb.play().catch(() => {});
        }
      }
    }

    function updateAudio(dt, groundH, waterDepth, shoreDist, mag, isSprinting, walkScale, sprintScale, swimmingNow, drowningNow, rawThrottle = 0) {
      if (!audioSys.ready && !audioSys.useFallback) return;
      if (audioSys.ready && audioSys.ctx && audioSys.ctx.state === 'running' && !audioSys.loops.waves) {
        ensureLoopsStarted();
      }
      if (audioSys.splashCooldown > 0) audioSys.splashCooldown -= dt;

      // 1. Ambient ocean waves — gentle real-life background, stronger near/in surf, softer inland
      const waveStormBoost = (typeof uniforms !== 'undefined' && uniforms.uWaveEnergy)
        ? THREE.MathUtils.clamp((uniforms.uWaveEnergy.value - 0.95) * 0.11, 0, 0.14)
        : 0;
      const shoreProx = THREE.MathUtils.clamp(1.0 - shoreDist / 95.0, 0.28, 1.0);
      const waveDuck = isDrowned ? 0.22 : 1.0;
      const waveTarget = THREE.MathUtils.clamp((0.36 * shoreProx + waveStormBoost) * waveDuck, 0.04, 0.48);
      setLoopTarget('waves', waveTarget, 1.0, 0.22);

      // 2. Footsteps — NEVER play while driving or riding as a passenger in a lift!
      const inAnyVeh = Boolean(activeVehicle) || (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0);
      const inWater = !inAnyVeh && waterDepth >= 0.08;
      const grounded = !oneShotActive;
      const moving = !inAnyVeh && mag > 0.12 && grounded;

      let sandWalkGain = 0, sandRunGain = 0, waterWalkGain = 0;
      if (moving) {
        if (inWater) {
          waterWalkGain = THREE.MathUtils.clamp(0.45 + waterDepth * 0.45, 0.40, 0.88) * mag;
        } else if (isSprinting) {
          sandRunGain = THREE.MathUtils.clamp(0.18 + 0.16 * mag, 0.16, 0.34);
        } else {
          sandWalkGain = THREE.MathUtils.clamp(0.10 + 0.12 * mag, 0.09, 0.22);
        }
      }
      setLoopTarget('sandWalk', sandWalkGain, THREE.MathUtils.clamp(walkScale, 0.65, 1.35), 0.06);
      setLoopTarget('sandRun', sandRunGain, THREE.MathUtils.clamp(sprintScale, 0.75, 1.25), 0.05);
      const swimGain = (swimmingNow && mag > 0.12 && !isDrowned) ? THREE.MathUtils.clamp(0.28 + 0.24 * mag, 0.24, 0.52) : 0;
      
      setLoopTarget('waterWalk', swimmingNow ? 0 : waterWalkGain, THREE.MathUtils.clamp(walkScale * 0.96, 0.62, 1.2), 0.07);
      setLoopTarget('swimLoop', swimGain, isSprinting ? 1.18 : THREE.MathUtils.lerp(0.85, 1.08, mag), 0.09);

      // 2b. Unique vehicle engines with real ignition swell, automatic gear shifts & throttle flare
      const vehMap = {
        atv:    { key: 'atvEngine',    minR: 0.78, maxR: 1.72, idleG: 0.22, fullG: 0.56, gears: 1 },
        jetski: { key: 'jetskiEngine', minR: 0.72, maxR: 1.65, idleG: 0.20, fullG: 0.52, gears: 1 },
        jeep:   { key: 'jeepEngine',   minR: 0.68, maxR: 1.48, idleG: 0.24, fullG: 0.62, gears: 5 },
        lambo:  { key: 'lamboEngine',  minR: 0.72, maxR: 1.88, idleG: 0.24, fullG: 0.64, gears: 6 },
      };
      for (const [vid, cfg] of Object.entries(vehMap)) {
        const isThis = (activeVehicle && activeVehicle.id === vid);
        if (isThis && !activeVehicle.engineDead && !activeVehicle.sunk) {
          const av = activeVehicle;
          if (av.startTimer > 0) av.startTimer = Math.max(0, av.startTimer - dt);
          const startFade = av.startTimer > 0 ? THREE.MathUtils.clamp(1.0 - av.startTimer / 0.9, 0.0, 1.0) : 1.0;

          const spdNorm = THREE.MathUtils.clamp(Math.abs(av.speed) / Math.max(1, av.maxSpeed), 0, 1);
          const throttleLoad = rawThrottle;

          // Realistic multi-gear RPM sawtooth for Jeep (5-speed) & Lambo (6-speed)
          let rpmNorm = spdNorm;
          if (cfg.gears > 1 && spdNorm > 0.04) {
            const gScaled = spdNorm * cfg.gears;
            const gFrac = gScaled - Math.floor(Math.min(cfg.gears - 0.001, gScaled));
            rpmNorm = THREE.MathUtils.clamp(0.28 + gFrac * 0.72, 0, 1);
            if (spdNorm > 0.92) rpmNorm = THREE.MathUtils.lerp(rpmNorm, 0.98, (spdNorm - 0.92) / 0.08);
          }
          // Subtle throttle load flare when accelerating vs coasting
          const loadBoost = 1.0 + throttleLoad * 0.11;
          const flooding = (av.type === 'land' && av.waterDepth > av.warnDepth);
          const sputter = flooding ? (0.78 + 0.24 * Math.sin(uniforms.uTime.value * 26.0)) : 1.0;
          const beached = (av.type === 'water' && av.waterDepth < av.minWaterDepth);
          const beachedCut = beached ? 0.65 : 1.0;

          const rpmRate = THREE.MathUtils.lerp(cfg.minR, cfg.maxR, rpmNorm) * loadBoost * sputter * (beached ? 0.85 : 1.0);
          const engGain = THREE.MathUtils.lerp(cfg.idleG, cfg.fullG, Math.min(1, rpmNorm * 0.9 + throttleLoad * 0.28)) * startFade * sputter * beachedCut * waveDuck;
          setLoopTarget(cfg.key, engGain, rpmRate, 0.07);
        } else {
          setLoopTarget(cfg.key, 0.0, cfg.minR, 0.14);
        }
      }

      // 2c. Real helicopter rotor audio (spool-up, hover, climb/forward load, lift & nearby distance!)
      const heliVeh = vehicles.find((v) => v.type === 'air' && v.loaded && !v.vanished);
      if (heliVeh && !heliVeh.engineDead && !heliVeh.sunk && (heliVeh.rotorRPM || 0) > 0.03) {
        const isInsideHeli = (activeVehicle === heliVeh) || (typeof mp !== 'undefined' && mp.passengerVehIdx === heliVeh.vehIdx);
        const hDist = isInsideHeli ? 0 : Math.hypot(
          heliVeh.group.position.x - player.position.x,
          heliVeh.group.position.y - player.position.y,
          heliVeh.group.position.z - player.position.z
        );
        const prox = isInsideHeli ? 1.0 : THREE.MathUtils.clamp(1.0 - (hDist / 90.0), 0.0, 1.0) ** 1.6;
        const rpm = THREE.MathUtils.clamp(heliVeh.rotorRPM || 0, 0, 1);
        const spdNorm = THREE.MathUtils.clamp(Math.abs(heliVeh.speed || 0) / Math.max(1, heliVeh.maxSpeed || 24), 0, 1);
        const climbLoad = (typeof heliUpHeld !== 'undefined' && heliUpHeld && isInsideHeli) ? 0.14 : 0.0;
        const heliRate = THREE.MathUtils.lerp(0.58, 1.04, rpm) + spdNorm * 0.10 + climbLoad;
        const heliGain = THREE.MathUtils.clamp((0.12 + rpm * 0.62 + spdNorm * 0.10 + climbLoad) * prox * waveDuck, 0, 0.85);
        setLoopTarget('heliEngine', heliGain, heliRate, 0.08);
      } else {
        setLoopTarget('heliEngine', 0.0, 0.58, 0.18);
      }

      // 3. Water entry splash when stepping into deeper surf at speed
      if (!inAnyVeh && audioSys.lastWaterDepth < 0.12 && waterDepth >= 0.12 && mag > 0.25 && grounded && audioSys.splashCooldown <= 0) {
        playOneShot('waterSplash', THREE.MathUtils.clamp(0.50 + 0.35 * mag, 0.45, 0.85), isSprinting ? 1.06 : 0.94);
        audioSys.splashCooldown = 0.65;
      }
      audioSys.lastWaterDepth = waterDepth;

      // 4. Jump landing impact (matches trimmed Jump.fbx squat landing @ ~0.95s)
      if (oneShotActive && currentName === 'jump' && currentAction) {
        if (currentAction.time < 0.25) audioSys.jumpLandFired = false;
        if (!audioSys.jumpLandFired && currentAction.time >= 0.95) {
          audioSys.jumpLandFired = true;
          if (waterDepth >= 0.06) {
            playOneShot('waterSplash', THREE.MathUtils.clamp(0.65 + waterDepth * 0.32, 0.62, 0.95), 0.95 + Math.random() * 0.1);
          } else {
            playOneShot('sandLand', isSprinting ? 0.48 : 0.38, 0.95 + Math.random() * 0.08);
          }
        }
      } else {
        audioSys.jumpLandFired = false;
      }
    }

    // Pause render loop & suspend audio when backgrounded (prevents iPhone overheating/kills)
    let pageHidden = document.hidden;
    document.addEventListener('visibilitychange', () => {
      pageHidden = document.hidden;
      if (pageHidden) {
        if (audioSys.ctx && audioSys.ctx.state === 'running') {
          audioSys.ctx.suspend().catch(() => {});
        }
        Object.values(audioSys.htmlAudio).forEach((a) => a.pause());
      } else {
        clock.getDelta();
        if (audioSys.unlocked && !audioSys.muted) {
          if (audioSys.ctx && audioSys.ctx.state === 'suspended') {
            audioSys.ctx.resume().catch(() => {});
          }
          if (audioSys.useFallback && audioSys.htmlAudio.waves) {
            audioSys.htmlAudio.waves.play().catch(() => {});
          }
        }
      }
    });

    // =========================================================================
    // 6.8 VEHICLES (ATV, Jet Ski, Jeep) — Real Scale, Slope, Lights & Sea Physics
    // =========================================================================
    const vehBtn = document.getElementById('vehBtn');
    const vehHud = document.getElementById('vehHud');
    const brakeBtn = document.getElementById('brakeBtn');
    const speedMain = document.getElementById('speedMain');
    const speedStatus = document.getElementById('speedStatus');
    const vehDmgTrack = document.getElementById('vehDmgTrack');
    const vehDmgFill = document.getElementById('vehDmgFill');
    const objLoader = new OBJLoader();
    const tdsLoader = new TDSLoader();
    tdsLoader.setResourcePath(MODEL_DIR);

    const vehicles = [];
    // activeVehicle & nearbyVehicle declared earlier near player state (prevents TDZ on initAssets)
    let vehSpeed = 0;
    let brakeHeld = false;
    let heliUpHeld = false;
    let heliDnHeld = false;
    const heliUpBtn = document.getElementById('heliUpBtn');
    const heliDnBtn = document.getElementById('heliDnBtn');
    if (heliUpBtn) {
      heliUpBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); heliUpHeld = true; heliUpBtn.classList.add('active'); });
      const endU = () => { heliUpHeld = false; heliUpBtn.classList.remove('active'); };
      heliUpBtn.addEventListener('pointerup', endU); heliUpBtn.addEventListener('pointercancel', endU); heliUpBtn.addEventListener('pointerleave', endU);
    }
    if (heliDnBtn) {
      heliDnBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); heliDnHeld = true; heliDnBtn.classList.add('active'); });
      const endD = () => { heliDnHeld = false; heliDnBtn.classList.remove('active'); };
      heliDnBtn.addEventListener('pointerup', endD); heliDnBtn.addEventListener('pointercancel', endD); heliDnBtn.addEventListener('pointerleave', endD);
    }
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'KeyE') heliUpHeld = true;
      if (e.code === 'ShiftLeft' || e.code === 'KeyQ') heliDnHeld = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'KeyE') heliUpHeld = false;
      if (e.code === 'ShiftLeft' || e.code === 'KeyQ') heliDnHeld = false;
    });

    if (brakeBtn) {
      brakeBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); brakeHeld = true; brakeBtn.classList.add('active'); });
      const endBrake = () => { brakeHeld = false; brakeBtn.classList.remove('active'); };
      brakeBtn.addEventListener('pointerup', endBrake);
      brakeBtn.addEventListener('pointercancel', endBrake);
      brakeBtn.addEventListener('pointerleave', endBrake);
    }

    // Real-time wave height matching ocean shader approximately
    function getWaveHeightJS(x, z) {
      const t = uniforms.uTime.value;
      const energy = 0.55 + (env.waveEnergy || 0.8) * 0.45;
      return (Math.sin(t * 1.65 + x * 0.22 + z * 0.08) * 0.08 + Math.cos(t * 1.15 - z * 0.19) * 0.045) * energy;
    }

    function createVehicleState(cfg) {
      const grp = new THREE.Group();
      grp.rotation.order = 'YXZ';
      const _initG = getSandHeightJS(cfg.x, cfg.z); const _initY = cfg.type === 'water' ? Math.max(_initG + 0.02, -0.14) : _initG; grp.position.set(cfg.x, _initY, cfg.z);
      grp.rotation.y = cfg.yaw || 0;
      scene.add(grp);
      const state = {
        ...cfg,
        group: grp,
        speed: 0,
        latVel: 0,
        steer: 0,
        pitch: 0,
        roll: 0,
        waterDepth: 0,
        waterDamage: 0,
        vehIdx: vehicles.length,
        spawnX: cfg.x,
        spawnY: _initY,
        spawnZ: cfg.z,
        spawnYaw: cfg.yaw || 0,
        engineDead: false,
        sunk: false,
        sinkDepth: 0,
        sunkTimer: 0,
        vanished: false,
        vanishTimer: 0,
        startTimer: 0,
        loaded: false,
        headLight: null,
        headLens: [],
        tailLens: [],
      };
      vehicles.push(state);
      return state;
    }

    // Spawn a realistic coastal fleet (3 ATVs, 3 Jet Skis, 2 Jeeps)
    // Loaded ONCE each & geometry-shared for zero extra download & smooth iPhone FPS!
    const atvSpecs = [
      { dz:   5.0, inland:  9.0, yaw: Math.PI * 0.65 },
      { dz:  16.5, inland: 11.2, yaw: Math.PI * 0.52 },
      { dz: -24.0, inland: 10.4, yaw: Math.PI * 0.78 },
    ];
    const atvStates = atvSpecs.map((s) => {
      const z = spawnZ + s.dz;
      return createVehicleState({
        id: 'atv', label: 'Ride ATV', exitLabel: 'Exit ATV',
        type: 'land', anim: 'rideAtv', hideDriver: false,
        x: getShoreXJS(z) - s.inland, z, yaw: s.yaw,
        seatOffset: new THREE.Vector3(0, 0.04, -0.24),
        halfW: 0.62, halfL: 1.08,
        maxSpeed: 15.0, accel: 12.5, brake: 20.0, steerRate: 2.1,
        warnDepth: 0.36, floodDepth: 0.68,
        camDist: 5.2, camHeight: 1.85,
        wheelBaseX: 0.52, wheelBaseZ: 0.72,
      });
    });

    const jsSpecs = [
      { dz:   2.2, offshore:  7.8, yaw: Math.PI * 0.35, color: 0x16a3da }, // Cyan
      { dz:  14.8, offshore:  9.6, yaw: Math.PI * 0.48, color: 0xf5b400 }, // Racing Yellow
      { dz: -18.5, offshore:  8.8, yaw: Math.PI * 0.25, color: 0xe04f3e }, // Coastal Red
    ];
    const jsStates = jsSpecs.map((s) => {
      const z = spawnZ + s.dz;
      return createVehicleState({
        id: 'jetski', label: 'Ride Jet Ski', exitLabel: 'Exit Jet Ski',
        type: 'water', anim: 'rideJetSki', hideDriver: false,
        x: getShoreXJS(z) + s.offshore, z, yaw: s.yaw,
        bodyColor: s.color,
        seatOffset: new THREE.Vector3(0, 0.14, -0.34),
        halfW: 0.88, halfL: 1.58,
        maxSpeed: 19.5, accel: 15.0, brake: 17.0, steerRate: 2.35,
        minWaterDepth: 0.36,
        camDist: 6.2, camHeight: 1.85,
        wheelBaseX: 0.65, wheelBaseZ: 1.15,
      });
    });

    const jeepSpecs = [
      { dz:  -6.8, inland: 13.8, yaw: Math.PI * 0.92, bodyColor: null     }, // Original dark
      { dz:  22.5, inland: 16.5, yaw: Math.PI * 0.85, bodyColor: 0x64748b }, // Slate Silver
    ];
    const jeepStates = jeepSpecs.map((s) => {
      const z = spawnZ + s.dz;
      return createVehicleState({
        id: 'jeep', label: 'Drive Jeep', exitLabel: 'Exit Jeep',
        type: 'land', anim: null, hideDriver: true,
        x: getShoreXJS(z) - s.inland, z, yaw: s.yaw,
        bodyColor: s.bodyColor,
        seatOffset: new THREE.Vector3(0, 0.45, 0),
        halfW: 1.12, halfL: 2.38,
        maxSpeed: 19.0, accel: 11.2, brake: 22.0, steerRate: 1.75,
        warnDepth: 0.45, floodDepth: 0.92,
        camDist: 7.8, camHeight: 2.45,
        wheelBaseX: 0.86, wheelBaseZ: 1.42,
      });
    });

    // Hero Lamborghini SV (1 supercar — sleek low clearance, very fast, floods easily in sea!)
    const lamboZ = spawnZ + 11.0;
    const lamboState = createVehicleState({
      id: 'lambo', label: 'Drive Lambo', exitLabel: 'Exit Lambo',
      type: 'land', anim: null, hideDriver: true,
      x: getShoreXJS(lamboZ) - 12.6, z: lamboZ, yaw: Math.PI * 0.72,
      seatOffset: new THREE.Vector3(0, 0.35, 0),
      halfW: 1.08, halfL: 2.36,
      maxSpeed: 29.0, accel: 21.0, brake: 28.0, steerRate: 2.0,
      warnDepth: 0.24, floodDepth: 0.56,
      camDist: 6.8, camHeight: 1.95,
      wheelBaseX: 0.88, wheelBaseZ: 1.40,
    });

    // Built-in lightweight Coastal Rescue Helicopter (instant load, iPhone XR optimized!)
    const heliZ = spawnZ - 32.0;
    const heliState = createVehicleState({
      id: 'heli', label: 'Fly Heli', exitLabel: 'Exit Heli',
      type: 'air', anim: null, hideDriver: true,
      x: getShoreXJS(heliZ) - 24.0, z: heliZ, yaw: Math.PI * 0.62,
      seatOffset: new THREE.Vector3(0, 0.8, 0.6),
      halfW: 1.15, halfL: 3.1,
      maxSpeed: 34.0, accel: 16.0, brake: 18.0, steerRate: 1.85,
      warnDepth: 0.45, floodDepth: 1.15,
      camDist: 11.8, camHeight: 3.8,
      wheelBaseX: 1.0, wheelBaseZ: 1.8,
    });
    heliState.rotorRPM = 0.0;
    heliState.vertVel = 0.0;
    heliState.altitude = 0.0;

    (function loadUserHeli(st) {
      const root = new THREE.Group();
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.45 });
      const tipMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.2, roughness: 0.4 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.35, roughness: 0.55 });

      // Spinning 5-blade Mi-8 main rotor mounted at exact MDL hub [0.0, 3.028, 2.687]
      const mainRotor = new THREE.Group();
      mainRotor.position.set(0.0, 3.03, 2.69);
      const rotorSpinGroup = new THREE.Group(); // spins around mast Y inside tilted cyclic disc
      mainRotor.add(rotorSpinGroup);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.26, 10), darkMat);
      rotorSpinGroup.add(hub);
      const mainBladeArms = [];
      const mainBlades = [];
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const yawPivot = new THREE.Group();
        yawPivot.rotation.y = ang;
        const flapPivot = new THREE.Group(); // collective lift coning angle (droop when off, cone up under lift!)
        const pitchPivot = new THREE.Group(); // collective blade pitch (angle of attack)
        const blade = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.055, 0.32), bladeMat);
        blade.position.x = 2.85;
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.33), tipMat);
        tip.position.x = 5.45;
        pitchPivot.add(blade, tip);
        flapPivot.add(pitchPivot);
        yawPivot.add(flapPivot);
        rotorSpinGroup.add(yawPivot);
        mainBladeArms.push(flapPivot);
        mainBlades.push(pitchPivot);
      }
      const blurMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
      const blurDisc = new THREE.Mesh(new THREE.CircleGeometry(5.65, 28), blurMat);
      blurDisc.rotation.x = -Math.PI / 2;
      blurDisc.position.y = -0.02;
      rotorSpinGroup.add(blurDisc);
      root.add(mainRotor);

      // Spinning 3-blade tail rotor mounted at exact MDL tail hub [0.185, 3.067, -5.854]
      const tailRotor = new THREE.Group();
      tailRotor.position.set(0.22, 3.07, -5.85);
      const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 8), darkMat);
      tHub.rotation.z = Math.PI / 2;
      tailRotor.add(tHub);
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2;
        const tArm = new THREE.Group();
        tArm.rotation.x = ang;
        const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.35, 0.16), tipMat);
        tBlade.position.y = 0.68;
        tArm.add(tBlade);
        tailRotor.add(tArm);
      }
      root.add(tailRotor);

      // Blinking tail strobe & cheap flat contact shadow (no dynamic shadow maps)
      const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      strobe.position.set(0, 3.35, -5.85);
      const shadowDisc = new THREE.Mesh(
        new THREE.CircleGeometry(3.4, 18),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.30, depthWrite: false })
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.04;
      root.add(strobe, shadowDisc);

      st.mainRotor = mainRotor;
      st.rotorSpinGroup = rotorSpinGroup;
      st.mainBladeArms = mainBladeArms;
      st.mainBlades = mainBlades;
      st.tailRotor = tailRotor;
      st.blurMat = blurMat;
      st.collective = 0.0;
      st.cyclicX = 0.0;
      st.cyclicZ = 0.0;
      st.yawCmd = 0.0;
      st.strobeMesh = strobe;
      st.shadowDisc = shadowDisc;

      const gltfLoader = new GLTFLoader();
      gltfLoader.load(
        MODEL_DIR + 'helicopter.glb',
        (gltf) => {
          const model = gltf.scene;
          model.traverse((ch) => {
            if (ch.isMesh && ch.material) {
              ch.material.side = THREE.DoubleSide;
              ch.castShadow = false;
              ch.receiveShadow = false;
            }
          });
          root.add(model);
          st.group.add(root);
          st.loaded = true;
        },
        undefined,
        (err) => {
          console.warn('helicopter.glb load failed:', err && err.message ? err.message : err);
        }
      );
    })(heliState);

    function addVehicleLights(v, w, h, l) {
      // Sleek recessed flat lenses (never oversized floating balls!)
      const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
      const tlMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });
      const isJeep = v.id === 'jeep';
      const isAtv = v.id === 'atv';
      const lw = isJeep ? 0.24 : (isAtv ? 0.12 : 0.14);
      const lh = isJeep ? 0.095 : (isAtv ? 0.065 : 0.045);
      const ld = 0.03;
      const hlGeo = new THREE.BoxGeometry(lw, lh, ld);
      const tlGeo = new THREE.BoxGeometry(isJeep ? 0.14 : lw * 0.85, isJeep ? 0.18 : lh * 0.85, ld);
      const hy = isJeep ? h * 0.45 : (isAtv ? h * 0.61 : h * 0.62);
      const hzFront = isJeep ? l * 0.468 : (isAtv ? l * 0.44 : l * 0.36);
      const hzRear  = isJeep ? l * 0.478 : (isAtv ? l * 0.455 : l * 0.45);
      const hxOff   = isJeep ? w * 0.29  : (isAtv ? w * 0.23 : 0);

      if (v.id === 'jetski') {
        const hl = new THREE.Mesh(hlGeo, hlMat);
        hl.position.set(0, hy, hzFront);
        v.group.add(hl);
        v.headLens.push(hl);
      } else {
        for (const s of [-1, 1]) {
          const hl = new THREE.Mesh(hlGeo, hlMat);
          hl.position.set(s * hxOff, hy, hzFront);
          v.group.add(hl);
          v.headLens.push(hl);

          const tl = new THREE.Mesh(tlGeo, tlMat.clone());
          tl.position.set(s * (isJeep ? w * 0.31 : hxOff), isJeep ? h * 0.47 : hy * 0.98, -hzRear);
          v.group.add(tl);
          v.tailLens.push(tl);
        }
      }

      // Single lightweight headlight fill ahead of vehicle (iPhone GPU-friendly!)
      const pl = new THREE.PointLight(0xffe9b5, 0, isJeep ? 22 : 13, 1.45);
      pl.position.set(0, hy + 0.18, hzFront + 1.9);
      v.group.add(pl);
      v.headLight = pl;
    }

    function normalizeVehicleModel(obj, targetLen, rotX = 0, flip180 = false, skipStrayX = null) {
      const holder = new THREE.Group();
      if (rotX) obj.rotation.x += rotX;
      if (flip180) obj.rotation.y += Math.PI;
      obj.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
          if (skipStrayX !== null) {
            c.geometry.computeBoundingBox();
            const bc = new THREE.Vector3();
            c.geometry.boundingBox.getCenter(bc);
            if (bc.x > skipStrayX) c.visible = false;
          }
          // Slightly brighten very dark unlit car materials for realism
          if (c.material && c.material.color) {
            if (c.material.roughness !== undefined && c.material.roughness > 0.85) c.material.roughness = 0.55;
          }
        }
      });
      holder.add(obj);
      holder.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj);
      const sz = new THREE.Vector3();
      box.getSize(sz);
      const maxHoriz = Math.max(sz.x, sz.z, 0.001);
      const sc = targetLen / maxHoriz;
      obj.scale.multiplyScalar(sc);
      holder.updateMatrixWorld(true);
      const box2 = new THREE.Box3().setFromObject(obj);
      const center = new THREE.Vector3();
      const sz2 = new THREE.Vector3();
      box2.getCenter(center);
      box2.getSize(sz2);
      obj.position.x -= center.x;
      obj.position.z -= center.z;
      obj.position.y -= box2.min.y;
      return { holder, size: sz2 };
    }

    async function loadVehicles() {
      // 1. Red ATV (ATV.FBX + ffc604b9.jpg) — load once, share across 3 ATVs
      try {
        const atvRaw = await loadFBX(MODEL_DIR + 'ATV.FBX');
        const { holder, size } = normalizeVehicleModel(atvRaw, 2.15, 0, true, 1.2);
        atvStates.forEach((st, i) => {
          const clone = i === 0 ? holder : holder.clone(true);
          st.halfW = size.x * 0.5;
          st.halfL = size.z * 0.5;
          st.group.add(clone);
          addVehicleLights(st, size.x, size.y, size.z);
          st.loaded = true;
        });
      } catch (_) {}

      // 2. Jet Ski (jetskie.obj) — load once, clone into 3 coastal color variants
      try {
        const jsRaw = await new Promise((res, rej) => objLoader.load(encodeURI(MODEL_DIR + 'jetskie.obj'), res, undefined, rej));
        const hullMat = new THREE.MeshStandardMaterial({ color: 0xebf0f6, roughness: 0.30, metalness: 0.08 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f252e, roughness: 0.58, metalness: 0.12 });
        const baseBodyMat = new THREE.MeshStandardMaterial({ color: 0x16a3da, roughness: 0.24, metalness: 0.18 });
        jsRaw.traverse((c) => {
          if (!c.isMesh) return;
          const nm = (c.name || '').toLowerCase();
          if (nm.includes('cylinder') || nm.includes('cube.008') || nm.includes('cube.010')) c.material = darkMat;
          else if (nm.includes('cube.009')) c.material = hullMat;
          else c.material = baseBodyMat;
        });
        const { holder, size } = normalizeVehicleModel(jsRaw, 3.15, 0, false, null);
        jsStates.forEach((st, i) => {
          const clone = i === 0 ? holder : holder.clone(true);
          if (i > 0 && st.bodyColor) {
            const tinted = baseBodyMat.clone();
            tinted.color.setHex(st.bodyColor);
            clone.traverse((c) => {
              if (!c.isMesh) return;
              const nm = (c.name || '').toLowerCase();
              if (!nm.includes('cylinder') && !nm.includes('cube.008') && !nm.includes('cube.009') && !nm.includes('cube.010')) {
                c.material = tinted;
              }
            });
          }
          st.halfW = size.x * 0.5;
          st.halfL = size.z * 0.5;
          st.group.add(clone);
          addVehicleLights(st, size.x, size.y, size.z);
          st.loaded = true;
        });
      } catch (_) {}

      // 3. Jeep Grand Cherokee 2006 (.3DS is Z-up, front = -Y -> rotateX(-PI/2) puts upright facing +Z!)
      // Load once, bake Rad_HL04 wheel into all 4 wells, clone across 2 Jeeps
      try {
        const jeepRaw = await new Promise((res, rej) => tdsLoader.load(encodeURI(MODEL_DIR + 'Car Jeep Grand Cherokee 2006 N191010.3DS'), res, undefined, rej));
        let wheelSrc = null;
        jeepRaw.traverse((c) => {
          if (!c.isMesh) return;
          const nm = (c.name || '').toLowerCase();
          if (nm.includes('rad_hl04')) wheelSrc = c;
          if (nm.includes('body') && c.material && c.material.color) {
            c.material.roughness = 0.34;
            c.material.metalness = 0.28;
          }
        });

        const { holder, size } = normalizeVehicleModel(jeepRaw, 4.74, -Math.PI / 2, false, null);

        if (wheelSrc) {
          holder.updateMatrixWorld(true);
          const invHolder = holder.matrixWorld.clone().invert();
          const relMat = new THREE.Matrix4().multiplyMatrices(invHolder, wheelSrc.matrixWorld);
          const wGeo = wheelSrc.geometry.clone();
          wGeo.applyMatrix4(relMat);
          wGeo.computeBoundingBox();
          const wc = new THREE.Vector3();
          wGeo.boundingBox.getCenter(wc);
          wGeo.translate(-wc.x, -wc.y, -wc.z);

          const wMat = Array.isArray(wheelSrc.material)
            ? wheelSrc.material.map(m => { if (!m) return m; const cm = m.clone(); cm.side = THREE.DoubleSide; return cm; })
            : wheelSrc.material.clone();
          if (!Array.isArray(wMat) && wMat) wMat.side = THREE.DoubleSide;

          const clones = [
            { x: -wc.x, y: wc.y, z:  wc.z, mirror: true  },
            { x:  wc.x, y: wc.y, z: -wc.z, mirror: false },
            { x: -wc.x, y: wc.y, z: -wc.z, mirror: true  },
          ];
          for (const cl of clones) {
            const m = new THREE.Mesh(wGeo, wMat);
            m.position.set(cl.x, cl.y, cl.z);
            if (cl.mirror) m.scale.x = -1;
            m.castShadow = true;
            m.receiveShadow = true;
            holder.add(m);
          }
        }

        jeepStates.forEach((st, i) => {
          const clone = i === 0 ? holder : holder.clone(true);
          clone.traverse((c) => {
            if (!c.isMesh) return;
            const nm = (c.name || '').toLowerCase();
            if (nm.includes('light_red') && c.material && c.material.emissive) {
              c.material = c.material.clone();
              c.material.color.setHex(0xdc2626);
              c.material.emissive.setHex(0x991b1b);
              c.material.emissiveIntensity = 1.1;
              st.tailLens.push(c);
            }
            if (st.bodyColor && nm.includes('body') && c.material && c.material.color) {
              c.material = c.material.clone();
              c.material.color.setHex(st.bodyColor);
            }
          });
          st.halfW = size.x * 0.5;
          st.halfL = size.z * 0.5;
          st.group.add(clone);
          const jpl = new THREE.PointLight(0xffe9b5, 0, 24, 1.4);
          jpl.position.set(0, size.y * 0.48, size.z * 0.58);
          st.group.add(jpl);
          st.headLight = jpl;
          st.loaded = true;
        });
      } catch (_) {}

      // 4. Hero Lamborghini SV (.3DS is Z-up, low nose = -Y -> rotateX(-PI/2) upright facing +Z!)
      // All 4 wheels are already built in. Uses clean shared materials & single active PointLight for iPhone speed.
      try {
        const lamboRaw = await new Promise((res, rej) => tdsLoader.load(encodeURI(MODEL_DIR + 'Lamborghini SV Car N271125.3ds'), res, undefined, rej));
        lamboRaw.traverse((c) => {
          if (!c.isMesh) return;
          const mat = c.material;
          if (!mat) return;
          const mn = (mat.name || '').toLowerCase();
          if (mn.includes('glass_red')) {
            c.material = mat.clone();
            c.material.color.setHex(0xdc2626);
            if (c.material.emissive) {
              c.material.emissive.setHex(0x991b1b);
              c.material.emissiveIntensity = 1.2;
            }
            lamboState.tailLens.push(c);
          } else if (mn.includes('lamp_emissive')) {
            c.material = mat.clone();
            c.material.color.setHex(0xfff7dc);
            if (c.material.emissive) {
              c.material.emissive.setHex(0xffe8a3);
              c.material.emissiveIntensity = 1.4;
            }
          } else if (mn.includes('carpaint')) {
            c.material.roughness = 0.22;
            c.material.metalness = 0.45;
          }
        });
        const { holder, size } = normalizeVehicleModel(lamboRaw, 4.71, -Math.PI / 2, false, null);
        lamboState.halfW = size.x * 0.5;
        lamboState.halfL = size.z * 0.5;
        lamboState.group.add(holder);
        const lpl = new THREE.PointLight(0xffe9b5, 0, 26, 1.35);
        lpl.position.set(0, size.y * 0.52, size.z * 0.58);
        lamboState.group.add(lpl);
        lamboState.headLight = lpl;
        lamboState.loaded = true;
      } catch (_) {}
    }
    loadVehicles();

    // Hard oriented-box collision so Franklin NEVER walks through any vehicle
    // Real-world vehicle masses (kg) for realistic push/bounce physics
    const VEH_MASS = { atv: 240, jetski: 340, lambo: 1570, jeep: 2100 };

    // World bounds helper (exact playable coastal area)
    function clampWorldXZ(x, z, pad = 0.5) {
      const cz = THREE.MathUtils.clamp(z, -380 + pad, 95 - pad);
      const sh = getShoreXJS(cz);
      const cx = THREE.MathUtils.clamp(x, sh - 110 + pad, 145 - pad);
      return [cx, cz];
    }

    // Exact vehicle-to-world-space OBB helper (correct Three.js Y-rotation!)
    // Local (+X right, +Z forward) rotated by yaw θ:
    //   worldX = lx * cos(θ) + lz * sin(θ)
    //   worldZ = -lx * sin(θ) + lz * cos(θ)
    function resolveVehicleCollision(px, pz, radius = 0.38, ignoreVeh = null) {
      let rx = px, rz = pz;
      let hitNX = 0, hitNZ = 0, hadHit = false;
      for (const v of vehicles) {
        if (!v.loaded || v.vanished || v === activeVehicle || v === ignoreVeh) continue;
        const vx = v.group.position.x;
        const vz = v.group.position.z;
        const maxR = Math.hypot(v.halfW, v.halfL) + radius;
        const dx = rx - vx;
        const dz = rz - vz;
        if (dx * dx + dz * dz > maxR * maxR) continue;

        const yaw = v.group.rotation.y;
        const cy = Math.cos(yaw);
        const sy = Math.sin(yaw);
        // Correct inverse Y-rotation (world -> local)
        const lx = dx * cy - dz * sy;
        const lz = dx * sy + dz * cy;
        const hw = v.halfW + radius;
        const hl = v.halfL + radius;
        if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
          const penX = hw - Math.abs(lx);
          const penZ = hl - Math.abs(lz);
          let nlx = lx, nlz = lz;
          let lnx = 0, lnz = 0;
          if (penX < penZ) {
            lnx = lx >= 0 ? 1 : -1;
            nlx = lnx * hw;
          } else {
            lnz = lz >= 0 ? 1 : -1;
            nlz = lnz * hl;
          }
          // Correct forward Y-rotation (local -> world)
          rx = vx + nlx * cy + nlz * sy;
          rz = vz - nlx * sy + nlz * cy;
          hitNX += lnx * cy + lnz * sy;
          hitNZ += -lnx * sy + lnz * cy;
          hadHit = true;
        }
      }
      if (hadHit) {
        const hl = Math.hypot(hitNX, hitNZ) || 1;
        hitNX /= hl; hitNZ /= hl;
      }
      return [rx, rz, hadHit, hitNX, hitNZ];
    }

    // Exact 2D SAT Oriented Bounding Box (OBB vs OBB) test between two vehicles!
    function testOBBOverlap(ax, az, ayaw, ahw, ahl, bx, bz, byaw, bhw, bhl) {
      const ca = Math.cos(ayaw), sa = Math.sin(ayaw);
      const cb = Math.cos(byaw), sb = Math.sin(byaw);
      const aRx = ca, aRz = -sa, aFx = sa, aFz = ca;
      const bRx = cb, bRz = -sb, bFx = sb, bFz = cb;
      const dx = bx - ax, dz = bz - az;

      const axes = [
        [aRx, aRz], [aFx, aFz],
        [bRx, bRz], [bFx, bFz],
      ];
      let minOverlap = Infinity;
      let bestNX = 0, bestNZ = 0;
      for (let i = 0; i < 4; i++) {
        const ux = axes[i][0], uz = axes[i][1];
        const dist = Math.abs(dx * ux + dz * uz);
        const rA = ahw * Math.abs(aRx * ux + aRz * uz) + ahl * Math.abs(aFx * ux + aFz * uz);
        const rB = bhw * Math.abs(bRx * ux + bRz * uz) + bhl * Math.abs(bFx * ux + bFz * uz);
        const overlap = (rA + rB) - dist;
        if (overlap <= 0) return null;
        if (overlap < minOverlap) {
          minOverlap = overlap;
          const sign = (dx * ux + dz * uz) >= 0 ? 1 : -1;
          bestNX = ux * sign;
          bestNZ = uz * sign;
        }
      }
      return { overlap: minOverlap, nx: bestNX, nz: bestNZ };
    }

    // Resolve driving vehicle vs all other vehicles with real mass & bounce!
    function resolveDrivingVehicleCollisions(a, ax, az) {
      let rx = ax, rz = az;
      const massA = VEH_MASS[a.id] || 1000;
      const maxRA = Math.hypot(a.halfW, a.halfL);
      for (const b of vehicles) {
        if (!b.loaded || b === a) continue;
        const bx = b.group.position.x;
        const bz = b.group.position.z;
        const maxR = maxRA + Math.hypot(b.halfW, b.halfL) + 0.25;
        const dx = bx - rx, dz = bz - rz;
        if (dx * dx + dz * dz > maxR * maxR) continue;

        const hit = testOBBOverlap(rx, rz, a.group.rotation.y, a.halfW + 0.04, a.halfL + 0.04, bx, bz, b.group.rotation.y, b.halfW + 0.04, b.halfL + 0.04);
        if (!hit) continue;

        // Water buoyancy reduces effective drag/resistance so a Jet Ski can reliably push drowned vehicles ashore!
        const pushPerk = CHAR_PERKS[activeCharKey]?.pushMul || 1.0;
        const massB = (VEH_MASS[b.id] || 1000) * (b.waterDepth > 0.35 && b.type === 'land' ? 0.28 : 1.0) / pushPerk;
        const invA = 1 / massA, invB = 1 / massB;
        const invSum = invA + invB;
        const pushA = hit.overlap * (invA / invSum);
        const pushB = hit.overlap * (invB / invSum);

        rx -= hit.nx * pushA;
        rz -= hit.nz * pushA;
        const [nbx, nbz] = clampWorldXZ(bx + hit.nx * pushB, bz + hit.nz * pushB, Math.max(b.halfW, 0.6));
        b.group.position.x = nbx;
        b.group.position.z = nbz;

        const aFx = Math.sin(a.group.rotation.y), aFz = Math.cos(a.group.rotation.y);
        const aRx = Math.cos(a.group.rotation.y), aRz = -Math.sin(a.group.rotation.y);
        const bFx = Math.sin(b.group.rotation.y), bFz = Math.cos(b.group.rotation.y);
        const bRx = Math.cos(b.group.rotation.y), bRz = -Math.sin(b.group.rotation.y);

        const vAx = aFx * a.speed + aRx * a.latVel;
        const vAz = aFz * a.speed + aRz * a.latVel;
        const vBx = bFx * b.speed + bRx * b.latVel;
        const vBz = bFz * b.speed + bRz * b.latVel;

        const relN = (vBx - vAx) * hit.nx + (vBz - vAz) * hit.nz;
        if (relN < 0) {
          const restitution = 0.28;
          const j = -(1 + restitution) * relN / invSum;
          const nvAx = vAx - j * invA * hit.nx, nvAz = vAz - j * invA * hit.nz;
          const nvBx = vBx + j * invB * hit.nx, nvBz = vBz + j * invB * hit.nz;
          a.speed = nvAx * aFx + nvAz * aFz;
          a.latVel = nvAx * aRx + nvAz * aRz;
          b.speed = nvBx * bFx + nvBz * bFz;
          b.latVel = nvBx * bRx + nvBz * bRz;
        }
      }
      return clampWorldXZ(rx, rz, Math.max(a.halfW, 0.5));
    }

    function enterVehicle(v, bypassMp = false, preserveMotion = false) {
      if (!v || !v.loaded || v.vanished || isDrowned || (v.sunk && v.waterDepth > 0.55)) return;
      if (!bypassMp && typeof mp !== 'undefined' && mp.connected) {
        if (mp.isVehicleOccupiedByOther(v.vehIdx)) {
          if (mp.canJackVehicle(v.vehIdx, player.position.x, player.position.y, player.position.z)) {
            mp.send({ t: 'v_jack', v: v.vehIdx });
          } else {
            showToast('Too fast or too far to pull driver out', 'red');
          }
          return;
        }
        const maxSeats = (v.id === 'jeep' || v.id === 'heli') ? 4 : 2;
        mp.send({ t: 'v_enter', v: v.vehIdx, ms: maxSeats });
      }
      if (v.sunk && v.waterDepth <= 0.55) {
        v.sunk = false;
      }
      activeVehicle = v;
      nearbyVehicle = null;
      isSwimming = false;
      oneShotActive = false;
      if (!preserveMotion) {
        vehSpeed = 0;
        v.speed = 0;
        v.latVel = 0;
      } else {
        vehSpeed = v.speed || 0;
      }
      if (!preserveMotion && !v.engineDead && !v.sunk) {
        const startMap = { atv: ['atvStart', 1.1], jetski: ['jetskiStart', 1.1], jeep: ['jeepStart', 1.35], lambo: ['lamboStart', 1.4] };
        const sm = startMap[v.id];
        if (sm) {
          playOneShot(sm[0], 0.72, 1.0);
          v.startTimer = sm[1];
        }
      }
      player.rotation.order = 'YXZ';
      document.body.classList.add('driving');
      if (v.type === 'air') document.body.classList.add('flying');
      else document.body.classList.remove('flying');
      if (v.hideDriver) {
        player.visible = false;
      } else {
        player.visible = true;
        if (v.anim && actions[v.anim]) playAnim(v.anim, 0.12, 'loop', 1.0);
      }
      vehBtn.classList.add('visible', 'in-veh');
      vehBtn.textContent = v.exitLabel;
      vehHud.classList.add('visible');
    }

    function exitVehicle(skipMp = false) {
      if (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0) {
        const pv = vehicles[mp.passengerVehIdx];
        mp.passengerVehIdx = -1;
        if (!skipMp && mp.connected) mp.send({ t: 'v_exit' });
        player.visible = true;
        if (pv) {
          const cyP = Math.cos(pv.group.rotation.y), syP = Math.sin(pv.group.rotation.y);
          const [exX, exZ] = clampWorldXZ(pv.group.position.x + cyP * (pv.halfW + 1.0), pv.group.position.z - syP * (pv.halfW + 1.0), 0.5);
          player.position.x = exX;
          player.position.z = exZ;
          const gP = getSandHeightJS(exX, exZ);
          const wsP = Math.max(-0.22, env.tideShiftInland * 0.048);
          const wdP = Math.max(0, wsP - gP);
          if (wdP >= SWIM_ENTER_DEPTH) {
            isSwimming = true;
            player.position.y = Math.max(gP + 0.05, wsP - 0.99);
            btnJump.classList.add('disabled');
            btnPunch.classList.add('disabled');
            if (actions.swim) playAnim('swim', 0.15, 'loop', 1.0);
          } else {
            isSwimming = false;
            player.position.y = gP;
            btnJump.classList.remove('disabled');
            btnPunch.classList.remove('disabled');
            if (actions.idle) playAnim('idle', 0.15, 'loop', 1.0);
          }
        }
        vel.set(0, 0, 0);
        vehBtn.classList.remove('in-veh', 'visible');
        document.body.classList.remove('driving', 'flying');
        return;
      }
      if (!activeVehicle) return;
      const v = activeVehicle;
      activeVehicle = null;
      if (!skipMp && typeof mp !== 'undefined' && mp.connected) {
        mp.send({
          t: 'u', x: player.position.x, y: player.position.y, z: player.position.z,
          vx: 0, vy: 0, vz: 0, yaw: v.group.rotation.y, r: HUMAN_RADIUS, h: CHAR_SPECS[activeCharKey]?.height || 1.83,
          c: activeCharKey, a: 'idle', v: v.vehIdx, dead: isDrowned ? 1 : 0,
          vs: {
            x: v.group.position.x, y: v.group.position.y, z: v.group.position.z,
            rx: v.group.rotation.x, ry: v.group.rotation.y, rz: v.group.rotation.z,
            spd: v.speed || 0, dead: v.engineDead ? 1 : 0, sunk: v.sunk ? 1 : 0, rpm: v.rotorRPM || 0,
            ms: (v.id === 'jeep' || v.id === 'heli') ? 4 : 2,
          },
        });
        mp.send({ t: 'v_exit' });
      }
      brakeHeld = false;
      if (brakeBtn) brakeBtn.classList.remove('active');
      document.body.classList.remove('driving');
      document.body.classList.remove('flying');
      heliUpHeld = false; heliDnHeld = false;
      if (heliUpBtn) heliUpBtn.classList.remove('active');
      if (heliDnBtn) heliDnBtn.classList.remove('active');
      player.visible = true;
      player.rotation.set(0, v.group.rotation.y, 0);
      const cyE = Math.cos(v.group.rotation.y), syE = Math.sin(v.group.rotation.y);
      const tryOffsets = [
        [-cyE * (v.halfW + 0.90),  syE * (v.halfW + 0.90)],
        [ cyE * (v.halfW + 0.90), -syE * (v.halfW + 0.90)],
        [-syE * (v.halfL + 1.05), -cyE * (v.halfL + 1.05)],
        [ syE * (v.halfL + 1.05),  cyE * (v.halfL + 1.05)],
      ];
      let exX = v.group.position.x + tryOffsets[0][0];
      let exZ = v.group.position.z + tryOffsets[0][1];
      for (const [ox, oz] of tryOffsets) {
        const [cx, cz, hit] = resolveVehicleCollision(v.group.position.x + ox, v.group.position.z + oz, 0.40, v);
        const [wx, wz] = clampWorldXZ(cx, cz, 0.5);
        if (!hit && Math.hypot(wx - (v.group.position.x + ox), wz - (v.group.position.z + oz)) < 0.25) {
          exX = wx; exZ = wz; break;
        }
        exX = wx; exZ = wz;
      }
      player.position.x = exX;
      player.position.z = exZ;
      const g = getSandHeightJS(player.position.x, player.position.z);
      const ws = Math.max(-0.22, env.tideShiftInland * 0.048);
      const wd = Math.max(0, ws - g);
      if (wd >= SWIM_ENTER_DEPTH) {
        isSwimming = true;
        player.position.y = Math.max(g + 0.05, ws - 0.99);
        btnJump.classList.add('disabled');
        btnPunch.classList.add('disabled');
        if (actions.swim) playAnim('swim', 0.15, 'loop', 1.0);
      } else {
        player.position.y = g;
        btnJump.classList.remove('disabled');
        btnPunch.classList.remove('disabled');
        if (actions.idle) playAnim('idle', 0.15, 'loop', 1.0);
      }
      vel.set(0, 0, 0);
      v.speed *= 0.2;
      vehSpeed = 0;
      vehBtn.classList.remove('in-veh');
      vehHud.classList.remove('visible');
    }

    function toggleVehicle() {
      if (isDrowned) return;
      if (activeVehicle || (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0)) exitVehicle();
      else if (nearbyVehicle) enterVehicle(nearbyVehicle);
    }
    if (vehBtn) {
      vehBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        toggleVehicle();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE') toggleVehicle();
      if (e.code === 'Space' && activeVehicle) { brakeHeld = true; }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') brakeHeld = false;
    });

    // Helper to compute pitch & roll conforming to beach slope or waves
    function sampleSurfaceTilt(v, isWater, waterSurfaceY) {
      const sy = Math.sin(v.group.rotation.y);
      const cy = Math.cos(v.group.rotation.y);
      const x = v.group.position.x, z = v.group.position.z;
      const sampleH = (wx, wz) => isWater ? (waterSurfaceY + getWaveHeightJS(wx, wz)) : getSandHeightJS(wx, wz);
      const hF = sampleH(x + sy * v.wheelBaseZ, z + cy * v.wheelBaseZ);
      const hB = sampleH(x - sy * v.wheelBaseZ, z - cy * v.wheelBaseZ);
      const hR = sampleH(x - cy * v.wheelBaseX, z + sy * v.wheelBaseX);
      const hL = sampleH(x + cy * v.wheelBaseX, z - sy * v.wheelBaseX);
      const pitch = Math.atan2(hB - hF, v.wheelBaseZ * 2);
      const roll = Math.atan2(hL - hR, v.wheelBaseX * 2);
      return { pitch, roll };
    }

    // =========================================================================
    // 7. REAL-WORLD PHYSICS LOOP (Slope, Sea Flooding, Sinking & Swim)
    // =========================================================================
    const clock = new THREE.Clock();
    const vel = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const _tmpQuat = new THREE.Quaternion();
    const _tmpSeat = new THREE.Vector3();

    updateWorldEnvironment(0.016);

    function animate() {
      requestAnimationFrame(animate);
      if (pageHidden || contextLost) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      uniforms.uTime.value += dt;

      updateWorldEnvironment(dt);
      const simDt = isDrowned ? dt * 0.22 : dt;
      if (isDrowned) wastedElapsed += dt;
      if (mixer) mixer.update(simDt);

      const rawX = THREE.MathUtils.clamp(joyX + (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0), -1, 1);
      const rawY = THREE.MathUtils.clamp(joyY + (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) - (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0), -1, 1);
      const mag = Math.min(1, Math.hypot(rawX, rawY));
      const sprinting = sprintToggled || keys['ShiftLeft'] || keys['ShiftRight'];
      const wantSprint = sprinting && !!actions.sprint && mag > 0.2;

      const waterSurfaceY = Math.max(-0.22, env.tideShiftInland * 0.048);
      const groundH = getSandHeightJS(player.position.x, player.position.z);
      const waterDepth = Math.max(0, waterSurfaceY - groundH);
      const waterDrag = 1.0 - THREE.MathUtils.clamp(waterDepth * 0.42, 0.0, 0.52);

      // Update vehicle headlights based on daylight
      const nightFactor = THREE.MathUtils.clamp(1.0 - uniforms.uDayFactor.value * 1.4, 0.0, 1.0);
      for (const v of vehicles) {
        if (!v.loaded || !v.headLight) continue;
        const flicker = (v.engineDead && !v.sunk && v.waterDamage > 85) ? (Math.sin(uniforms.uTime.value * 38) > 0.2 ? 0.4 : 0) : 1;
        const lightOn = v.sunk ? 0 : (v.engineDead ? 0.35 * flicker : (activeVehicle === v ? 1.0 : nightFactor * 0.55));
        v.headLight.intensity = (activeVehicle === v) ? ((v.id === 'jeep' ? 7.5 : (v.id === 'lambo' ? 8.5 : 4.5)) * Math.max(nightFactor, 0.65) * lightOn) : 0;
        for (const hl of v.headLens) hl.visible = !v.sunk;
        const isBraking = (activeVehicle === v) && (brakeHeld || (rawY > 0.12 && v.speed > 1.0));
        for (const tl of v.tailLens) {
          const mat = tl.material;
          if (!mat) continue;
          if (mat.emissive) {
            mat.emissive.setHex(isBraking ? 0xff2222 : (lightOn > 0.1 ? 0x991b1b : 0x1a0404));
            mat.emissiveIntensity = isBraking ? 2.2 : (lightOn > 0.1 ? 1.1 : 0.2);
          } else if (mat.color) {
            mat.color.setHex(isBraking ? 0xff2222 : (lightOn > 0.1 ? 0x991b1b : 0x3a0b0b));
          }
        }
      }

      // --- ON-FOOT MOVEMENT & SWIMMING (ONLY when NOT driving AND NOT riding passenger!) ---
      const isPassengerNow = (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0);
      let idleInDeep = false;
      if (!activeVehicle && !isPassengerNow) {
        if (!isDrowned) {
          if (!isSwimming && waterDepth >= SWIM_ENTER_DEPTH) {
            isSwimming = true;
            oneShotActive = false;
            btnJump.classList.add('disabled');
            btnPunch.classList.add('disabled');
          } else if (isSwimming && waterDepth < SWIM_EXIT_DEPTH) {
            isSwimming = false;
            sinkOffset = 0;
            btnJump.classList.remove('disabled');
            btnPunch.classList.remove('disabled');
          }
        }

        idleInDeep = isSwimming && mag <= 0.12 && !isDrowned;
        if (!isDrowned) {
          if (isSwimming) {
            const o2Perk = (CHAR_PERKS[activeCharKey]?.o2DrainMul || 1.0);
            const depthFactor = (1.0 + THREE.MathUtils.clamp((waterDepth - SWIM_ENTER_DEPTH) * 0.14, 0.0, 2.2)) * o2Perk;
            if (idleInDeep) {
              const o2DrainMult = (activeCharKey === 'michael') ? 0.62 : 1.0;
            oxygen = Math.max(0, oxygen - 4.8 * depthFactor * o2DrainMult * dt);
              sinkOffset = THREE.MathUtils.lerp(sinkOffset, 0.85, Math.min(1, dt * 1.4));
            } else {
              const swimEffort = wantSprint ? 1.55 : 1.0;
              const o2DrainMult = (activeCharKey === 'michael') ? 0.62 : 1.0;
            oxygen = Math.max(0, oxygen - 1.15 * depthFactor * swimEffort * o2DrainMult * dt);
              sinkOffset = THREE.MathUtils.lerp(sinkOffset, 0.0, Math.min(1, dt * 3.5));
            }
            if (oxygen <= 0.01) {
              oxygen = 0;
              triggerWasted(`Drowned at ${waterDepth.toFixed(1)} m depth`);
            }
          } else {
            const recoverRate = mag > 0.12 ? 5.8 : 9.5;
            const o2RecMult = (activeCharKey === 'michael') ? 1.35 : 1.0;
            oxygen = Math.min(100, oxygen + recoverRate * o2RecMult * dt);
            sinkOffset = 0;
          }
        } else {
          sinkOffset = Math.min(waterDepth + 0.4, sinkOffset + dt * 0.45);
        }

        if (!isDrowned) {
          if (oneShotActive && currentAction && !oneShotBlendOutStarted) {
            const dur = currentAction.getClip().duration;
            if (dur > BLEND_OUT && currentAction.time >= dur - BLEND_OUT) {
              oneShotBlendOutStarted = true;
              playAnim(
                isSwimming ? 'swim' : (mag > 0.12 ? (wantSprint ? 'sprint' : 'walk') : 'idle'),
                BLEND_OUT, 'loop',
                isSwimming ? 1.0 : (mag > 0.12 ? (wantSprint ? 1.05 * waterDrag : THREE.MathUtils.lerp(0.75, 1.25, mag) * waterDrag) : 1)
              );
            }
          }

          if (mag > 0.08) {
            const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
            const rx =  Math.cos(camYaw), rz = -Math.sin(camYaw);
            let mx = fx * (-rawY) + rx * rawX;
            let mz = fz * (-rawY) + rz * rawX;
            const len = Math.hypot(mx, mz) || 1;
            mx /= len; mz /= len;
            // Real Stamina & Breath fatigue (Franklin: faster regen, Trevor: lower drain)
            const exerting = (isSwimming && sprinting) || (!isSwimming && wantSprint && !oneShotActive);
            if (exerting) {
              const drainMul = (activeCharKey === 'trevor') ? 0.78 : 1.0;
              stamina = Math.max(0, stamina - (isSwimming ? 11.5 : 13.5) * drainMul * dt);
              if (stamina <= 12.0) isExhausted = true;
            } else {
              const recMul = (activeCharKey === 'franklin') ? 1.32 : 1.0;
              stamina = Math.min(100, stamina + (isSwimming ? 6.5 : 16.0) * recMul * dt);
              if (isExhausted && stamina >= 28.0) isExhausted = false;
            }
            const fatigueMul = isExhausted ? 0.66 : 1.0;
            let baseSpeed;
            if (isSwimming) baseSpeed = (sprinting ? 2.35 : 1.65) * fatigueMul;
            else if (oneShotActive) baseSpeed = currentName === 'jump' ? (sprinting ? 6.0 : 4.1) : 0.0;
            else baseSpeed = (wantSprint ? 6.2 : 2.5) * (wantSprint ? fatigueMul : 1.0);
            const speed = baseSpeed * mag * (isSwimming ? 1.0 : waterDrag);
            const lerpK = (oneShotActive && currentName === 'punch') ? 14 : (isSwimming ? 6 : 10);
            vel.x = THREE.MathUtils.lerp(vel.x, mx * speed, Math.min(1, dt * lerpK));
            vel.z = THREE.MathUtils.lerp(vel.z, mz * speed, Math.min(1, dt * lerpK));

            const targetYaw = Math.atan2(mx, mz);
            let diff = targetYaw - player.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            player.rotation.y += diff * Math.min(1, dt * (isSwimming ? 5.5 : (oneShotActive ? 7 : 12)));

            if (isSwimming) {
              const swimRate = sprinting ? THREE.MathUtils.lerp(1.0, 1.32, mag) : THREE.MathUtils.lerp(0.75, 1.08, mag);
              if (actions.swim) playAnim('swim', 0.25, 'loop', swimRate);
            } else if (!oneShotActive) {
              if (wantSprint && waterDepth < 0.55) {
                playAnim('sprint', 0.18, 'loop', THREE.MathUtils.lerp(0.88, 1.15, mag) * waterDrag);
              } else {
                playAnim('walk', 0.2, 'loop', THREE.MathUtils.lerp(0.75, 1.25, mag) * waterDrag);
              }
            }
          } else {
            vel.x = THREE.MathUtils.lerp(vel.x, 0, Math.min(1, dt * (isSwimming ? 4 : 12)));
            vel.z = THREE.MathUtils.lerp(vel.z, 0, Math.min(1, dt * (isSwimming ? 4 : 12)));
            if (isSwimming) {
              if (actions.swim) playAnim('swim', 0.3, 'loop', 0.28);
            } else if (!oneShotActive) {
              playAnim('idle', 0.2, 'loop', 1.0);
            }
          }
        } else {
          vel.x *= 0.9; vel.z *= 0.9;
        }
      }

      // --- UPDATE ALL VEHICLES (Momentum Coasting, Ground slope, Wave bobbing, Flooding & Sinking) ---
      for (const v of vehicles) {
        if (!v.loaded) continue;
        // SINGLE SOURCE OF TRUTH: if another player is driving this vehicle, skip local
        // coasting/gravity/tilt physics so mp.tick() never fights this loop (fixes lift shake!)
        const drivenByOther = (typeof mp !== 'undefined' && mp.connected && mp.isVehicleOccupiedByOther(v.vehIdx));
        if (drivenByOther) {
          if (v.type === 'air') {
            v.rotorRPM = THREE.MathUtils.lerp(v.rotorRPM || 0, 1.0, Math.min(1, dt * 2.0));
            if (v.rotorSpinGroup) v.rotorSpinGroup.rotation.y += v.rotorRPM * 24.0 * dt;
            if (v.tailRotor) v.tailRotor.rotation.x += v.rotorRPM * 38.0 * dt;
            if (v.blurMat) v.blurMat.opacity = Math.max(0, (v.rotorRPM - 0.52) * 0.62);
            if (v.strobeMesh) v.strobeMesh.visible = Math.sin(uniforms.uTime.value * 9.0) > 0.65;
          }
          continue;
        }
        if (v !== activeVehicle && (Math.abs(v.speed) > 0.04 || Math.abs(v.latVel) > 0.04)) {
          const fX = Math.sin(v.group.rotation.y), fZ = Math.cos(v.group.rotation.y);
          const rX = Math.cos(v.group.rotation.y), rZ = -Math.sin(v.group.rotation.y);
          const [px, pz] = resolveDrivingVehicleCollisions(
            v,
            v.group.position.x + (fX * v.speed + rX * v.latVel) * dt,
            v.group.position.z + (fZ * v.speed + rZ * v.latVel) * dt
          );
          v.group.position.x = px;
          v.group.position.z = pz;
          const damp = Math.pow(v.type === 'water' ? 0.14 : 0.04, dt);
          v.speed *= damp;
          v.latVel *= damp;
          if (Math.abs(v.speed) < 0.04) v.speed = 0;
          if (Math.abs(v.latVel) < 0.04) v.latVel = 0;
        }
        const vg = getSandHeightJS(v.group.position.x, v.group.position.z);
        const vwd = Math.max(0, waterSurfaceY - vg);
        v.waterDepth = vwd;

        if (v.type === 'air') {
          const targetRPM = (v === activeVehicle && !v.engineDead && !v.sunk) ? 1.0 : 0.0;
          v.rotorRPM = THREE.MathUtils.lerp(v.rotorRPM || 0, targetRPM, Math.min(1, dt * (targetRPM > 0 ? 1.35 : 0.55)));
          // Spin main rotor around Y inside tilted cyclic swashplate disc
          if (v.rotorSpinGroup) v.rotorSpinGroup.rotation.y += v.rotorRPM * 24.0 * dt;
          // Anti-torque tail rotor couples with yaw pedal input (speeds up/slows down for heading control!)
          if (v.tailRotor) v.tailRotor.rotation.x += Math.max(0, v.rotorRPM * 38.0 + (v.yawCmd || 0) * 14.0) * dt;
          if (v.blurMat) v.blurMat.opacity = Math.max(0, (v.rotorRPM - 0.52) * 0.62);
          // Real blade lift coning (droops -2.5° parked, cones +4.8° upward under lift!) & collective angle of attack
          const targetCone = THREE.MathUtils.lerp(-0.044, 0.055 + Math.max(0, v.collective || 0) * 0.038, v.rotorRPM);
          const targetPitch = (v.collective || 0) * 0.22;
          if (v.mainBladeArms) {
            for (let b = 0; b < v.mainBladeArms.length; b++) {
              v.mainBladeArms[b].rotation.z = THREE.MathUtils.lerp(v.mainBladeArms[b].rotation.z, targetCone, Math.min(1, dt * 6));
              if (v.mainBlades && v.mainBlades[b]) {
                v.mainBlades[b].rotation.x = THREE.MathUtils.lerp(v.mainBlades[b].rotation.x, targetPitch, Math.min(1, dt * 8));
              }
            }
          }
          // Swashplate cyclic disc tilt leads fuselage pitch/roll for realistic thrust vectoring
          if (v.mainRotor) {
            v.mainRotor.rotation.x = THREE.MathUtils.lerp(v.mainRotor.rotation.x, (v.cyclicX || 0) * 0.14, Math.min(1, dt * 8));
            v.mainRotor.rotation.z = THREE.MathUtils.lerp(v.mainRotor.rotation.z, (v.cyclicZ || 0) * 0.14, Math.min(1, dt * 8));
          }
          if (v.strobeMesh) v.strobeMesh.visible = Math.sin(uniforms.uTime.value * 9.0) > 0.65;
          const groundOrWaterY = Math.max(vg, waterSurfaceY - 0.08);
          if (v !== activeVehicle) {
            v.vertVel = (v.vertVel || 0) - 9.8 * dt;
            v.group.position.y = Math.max(groundOrWaterY, v.group.position.y + v.vertVel * dt);
            if (v.group.position.y <= groundOrWaterY + 0.01) {
              v.vertVel = 0;
              v.speed *= Math.pow(0.05, dt);
              if (vwd > v.floodDepth) {
                v.engineDead = true; v.sunk = true;
                v.sinkDepth = Math.min(Math.max(0, vwd), (v.sinkDepth || 0) + dt * 0.3);
                v.group.position.y = Math.max(vg, waterSurfaceY - 0.25 - v.sinkDepth);
              }
            }
            v.pitch = THREE.MathUtils.lerp(v.pitch, 0, Math.min(1, dt * 6));
            v.roll = THREE.MathUtils.lerp(v.roll, 0, Math.min(1, dt * 6));
          }
          v.altitude = Math.max(0, v.group.position.y - groundOrWaterY);
          if (v.shadowDisc) {
            const sFade = THREE.MathUtils.clamp(1.0 - v.altitude / 45.0, 0.08, 0.28);
            v.shadowDisc.material.opacity = sFade;
            v.shadowDisc.position.y = -(v.altitude) + 0.04;
          }
        } else if (v.type === 'water') {
          const wh = getWaveHeightJS(v.group.position.x, v.group.position.z);
          const wy = Math.max(vg + 0.02, waterSurfaceY - 0.14 + wh);
          v.group.position.y = THREE.MathUtils.lerp(v.group.position.y, wy, Math.min(1, dt * 8));
          const { pitch, roll } = sampleSurfaceTilt(v, vwd >= v.minWaterDepth, waterSurfaceY);
          if (v !== activeVehicle) {
            v.pitch = THREE.MathUtils.lerp(v.pitch, pitch, Math.min(1, dt * 6));
            v.roll = THREE.MathUtils.lerp(v.roll, roll, Math.min(1, dt * 6));
          }
        } else {
          // Land vehicle (ATV / Jeep): flooding & sinking physics!
          if (!v.engineDead && vwd > v.warnDepth) {
            const over = (vwd - v.warnDepth) / Math.max(0.15, v.floodDepth - v.warnDepth);
            v.waterDamage = Math.min(100, v.waterDamage + (over * over * 34 + 6) * dt);
            if (vwd >= v.floodDepth || v.waterDamage >= 100) {
              v.engineDead = true;
              v.waterDamage = 100;
            }
          } else if (!v.engineDead && v.waterDamage > 0 && vwd < v.warnDepth * 0.6) {
            v.waterDamage = Math.max(0, v.waterDamage - 2.5 * dt);
          }

          if (v.vanished) {
            // Stay hidden out of sight for several seconds, then cleanly respawn at its original spot
            v.vanishTimer += dt;
            if (v.vanishTimer >= 4.5) {
              respawnVehicleAtOrigin(v);
            }
            continue;
          }
          if (v.engineDead && vwd > 0.45) {
            // Engine stalled in sea: sinks deeply -> vanishes underwater -> later respawns at origin
            v.sunk = true;
            v.sunkTimer += dt;
            const maxSink = Math.max(0, vwd + 0.55);
            v.sinkDepth = Math.min(maxSink, v.sinkDepth + dt * 0.42);
            const targetY = Math.max(vg - 0.8, waterSurfaceY - 0.25 - v.sinkDepth);
            v.group.position.y = THREE.MathUtils.lerp(v.group.position.y, targetY, Math.min(1, dt * 3));
            v.pitch = THREE.MathUtils.lerp(v.pitch, 0.24 * (1 - v.sinkDepth / Math.max(0.5, maxSink)) + 0.08, Math.min(1, dt * 2.5));
            v.roll = THREE.MathUtils.lerp(v.roll, Math.sin(uniforms.uTime.value * 0.9) * 0.08 + 0.12, Math.min(1, dt * 2.0));
            // Force driver out before vehicle vanishes deep underwater
            if (v.sunkTimer >= 5.2 && activeVehicle === v) {
              exitVehicle();
              showToast('Vehicle sank into the sea', 'red');
            }
            // Vanish after drowning deeply for 6.5s so player never sees it pop back immediately
            if (v.sunkTimer >= 6.5) {
              v.vanished = true;
              v.vanishTimer = 0;
              v.group.visible = false;
              continue;
            }
          } else {
            // Rescued onto shallow/dry sand (e.g. pushed out with a Jet Ski!): drain, clear sunk & dry out engine!
            v.sunkTimer = 0;
            if (v.sunk && vwd <= 0.45) {
              v.sunk = false;
            }
            if (v.sinkDepth > 0) {
              v.sinkDepth = Math.max(0, v.sinkDepth - dt * 0.65);
            }
            if (v.engineDead && vwd < v.warnDepth * 0.85) {
              const dryRate = (vwd < 0.12 ? 22.0 : 10.0) * (CHAR_PERKS[activeCharKey]?.dryMul || 1.0);
              v.waterDamage = Math.max(0, v.waterDamage - dryRate * dt);
              if (v.waterDamage <= 20) {
                v.engineDead = false;
                if (activeVehicle === v) {
                  const startMap = { atv: ['atvStart', 1.1], jeep: ['jeepStart', 1.35], lambo: ['lamboStart', 1.4] };
                  const sm = startMap[v.id];
                  if (sm) { playOneShot(sm[0], 0.72, 1.0); v.startTimer = sm[1]; }
                }
              }
            }
            v.group.position.y = THREE.MathUtils.lerp(v.group.position.y, vg, Math.min(1, dt * 15));
            const { pitch, roll } = sampleSurfaceTilt(v, false, waterSurfaceY);
            v.pitch = THREE.MathUtils.lerp(v.pitch, pitch, Math.min(1, dt * 8));
            if (v !== activeVehicle) v.roll = THREE.MathUtils.lerp(v.roll, roll, Math.min(1, dt * 8));
          }
        }
        v.group.rotation.x = v.pitch;
        v.group.rotation.z = v.roll;
      }

      // --- ACTIVE DRIVING PHYSICS ---
      if (activeVehicle && activeVehicle.type === 'air' && !isDrowned) {
        const v = activeVehicle;
        const vg = getSandHeightJS(v.group.position.x, v.group.position.z);
        const groundOrWaterY = Math.max(vg, waterSurfaceY - 0.08);
        const vwd = Math.max(0, waterSurfaceY - vg);
        const cyclicFwd = -rawY;
        const yawIn = -rawX;

        // Ground Effect: air cushion boosts lift within ~1 rotor diameter (11.2m) of ground/water!
        const groundEffect = 1.0 + Math.max(0, 1.0 - v.altitude / 11.2) * 0.28;
        const canFly = !v.engineDead && !v.sunk && (v.rotorRPM >= 0.72);
        v.collective = canFly ? (heliUpHeld ? 1.0 : (heliDnHeld ? -0.65 : 0.22)) : 0.0;
        v.cyclicX = canFly && v.altitude > 0.35 ? cyclicFwd : 0.0;
        v.cyclicZ = canFly && v.altitude > 0.35 ? -yawIn : 0.0;
        v.yawCmd = canFly ? yawIn : 0.0;
        let targetVy = 0;
        if (canFly) {
          if (heliUpHeld) targetVy = 9.0 * groundEffect;
          else if (heliDnHeld) targetVy = -7.6;
          else if (v.altitude > 0.25) targetVy = Math.sin(uniforms.uTime.value * 2.2) * 0.25;
        } else if (v.group.position.y > groundOrWaterY + 0.02) {
          targetVy = -4.5;
        }
        v.vertVel = THREE.MathUtils.lerp(v.vertVel || 0, targetVy, Math.min(1, dt * 3.8));
        v.group.position.y = Math.min(85.0, Math.max(groundOrWaterY, v.group.position.y + v.vertVel * dt));
        if (v.group.position.y <= groundOrWaterY + 0.02 && v.vertVel < 0) v.vertVel = 0;
        v.altitude = Math.max(0, v.group.position.y - groundOrWaterY);

        // Cyclic horizontal flight & smooth yaw
        const inAir = v.altitude > 0.35;
        if (inAir && canFly) {
          v.group.rotation.y += yawIn * v.steerRate * dt;
          const targetSpd = Math.abs(cyclicFwd) > 0.08 ? cyclicFwd * v.maxSpeed : 0;
          v.speed = THREE.MathUtils.lerp(v.speed, targetSpd, Math.min(1, dt * 2.4));
          const fX = Math.sin(v.group.rotation.y), fZ = Math.cos(v.group.rotation.y);
          const [nx, nz] = clampWorldXZ(v.group.position.x + fX * v.speed * dt, v.group.position.z + fZ * v.speed * dt, 4.0);
          v.group.position.x = nx; v.group.position.z = nz;
          v.pitch = THREE.MathUtils.lerp(v.pitch, (v.speed / v.maxSpeed) * 0.24, Math.min(1, dt * 5));
          v.roll = THREE.MathUtils.lerp(v.roll, -yawIn * 0.28, Math.min(1, dt * 5));
        } else {
          v.speed = THREE.MathUtils.lerp(v.speed, 0, Math.min(1, dt * 4.5));
          v.pitch = THREE.MathUtils.lerp(v.pitch, 0, Math.min(1, dt * 6));
          v.roll = THREE.MathUtils.lerp(v.roll, 0, Math.min(1, dt * 6));
        }

        // Flood/sink if sitting deep in ocean with low RPM
        if (v.altitude < 0.15 && vwd > v.floodDepth && !canFly) {
          v.engineDead = true; v.sunk = true;
        }

        vehSpeed = v.speed;
        const kmh = Math.round(Math.abs(v.speed) * 3.6);
        if (speedMain) speedMain.textContent = `${kmh} km/h`;
        if (speedStatus) {
          speedStatus.textContent = canFly
            ? (inAir ? `ALT ${Math.round(v.altitude)} m` : 'READY')
            : `SPOOL ${Math.round((v.rotorRPM || 0) * 100)}%`;
          speedStatus.className = canFly ? 'speed-status' : 'speed-status warn';
        }
        v.group.rotation.x = v.pitch;
        v.group.rotation.z = v.roll;
        player.position.set(v.group.position.x, v.group.position.y + 1.0, v.group.position.z);
        player.rotation.copy(v.group.rotation);
      } else if (activeVehicle && !isDrowned) {
        const v = activeVehicle;
        // NON-INVERTED: Stick UP (-rawY > 0) = forward, DOWN = reverse, LEFT (-rawX > 0) = turn left
        const throttle = v.engineDead ? 0 : -rawY;
        const steerIn = -rawX;
        const vwd = v.waterDepth || 0;

        // Water drag / traction / hydroplaning multipliers
        let dragMul = 1.0;
        let statusText = 'SAND';
        let statusCls = 'speed-status';

        if (v.type === 'water') {
          if (vwd < v.minWaterDepth) {
            // Real water-jet physics: dead/barely creeps on dry sand, can gently shove back off wet surf edge
            dragMul = vwd > 0.14 ? 0.16 : 0.05;
            statusText = 'BEACHED';
            statusCls = 'speed-status warn';
          } else {
            statusText = vwd > 3.0 ? 'OPEN SEA' : 'SURF';
          }
        } else {
          if (v.sunk) {
            statusText = 'SUNK';
            statusCls = 'speed-status danger';
            dragMul = 0.05;
          } else if (v.engineDead) {
            statusText = vwd < v.warnDepth * 0.85 ? 'DRYING...' : 'STALLED';
            statusCls = vwd < v.warnDepth * 0.85 ? 'speed-status warn' : 'speed-status danger';
            dragMul = 0.1;
          } else if (vwd > v.warnDepth) {
            statusText = 'FLOODING';
            statusCls = 'speed-status danger';
            dragMul = THREE.MathUtils.clamp(1.0 - (vwd - v.warnDepth) * 1.1, 0.22, 0.65);
            // Realistic loss of control / lateral hydroplane drift in deep sea water!
            v.latVel += (Math.sin(uniforms.uTime.value * 3.1) * 1.9 - steerIn * v.speed * 0.22) * dt;
          } else if (vwd > 0.12) {
            statusText = 'SURF';
            statusCls = 'speed-status warn';
            dragMul = THREE.MathUtils.clamp(1.0 - vwd * 0.72, 0.62, 0.96);
          }
        }

        if (brakeHeld) {
          v.speed = THREE.MathUtils.lerp(v.speed, 0, Math.min(1, dt * 6.5));
          v.latVel *= 0.85;
        } else if (Math.abs(throttle) > 0.08 && !v.engineDead) {
          const effMax = v.maxSpeed * dragMul;
          const targetSpd = throttle > 0 ? throttle * effMax : throttle * (effMax * 0.42);
          const drvPerk = (v.type === 'land' ? (CHAR_PERKS[activeCharKey]?.accelMul || 1.0) : 1.0);
          const rate = (throttle > 0 && v.speed < targetSpd) ? v.accel * dragMul * drvPerk : v.brake;
          v.speed = THREE.MathUtils.lerp(v.speed, targetSpd, Math.min(1, dt * (rate / Math.max(4, v.maxSpeed)) * 4.5));
        } else {
          v.speed = THREE.MathUtils.lerp(v.speed, 0, Math.min(1, dt * (v.type === 'water' ? 1.8 : (vwd > 0.2 ? 3.8 : 2.2))));
        }

        v.latVel *= Math.pow(0.18, dt);
        vehSpeed = v.speed;
        const spdRatio = Math.min(1, Math.abs(v.speed) / 3.8);
        const dirSign = v.speed >= -0.2 ? 1 : -1;
        // Lose steering authority when stalled/sinking or deep hydroplaning
        const steerAuth = v.engineDead ? 0.15 : (vwd > v.warnDepth && v.type === 'land' ? 0.55 : 1.0);
        const strPerk = (v.type === 'land' ? (CHAR_PERKS[activeCharKey]?.steerMul || 1.0) : 1.0);
        v.group.rotation.y += steerIn * v.steerRate * spdRatio * dirSign * steerAuth * strPerk * dt;

        const fwdX = Math.sin(v.group.rotation.y);
        const fwdZ = Math.cos(v.group.rotation.y);
        const rightX = Math.cos(v.group.rotation.y);
        const rightZ = -Math.sin(v.group.rotation.y);

        const rawVx = v.group.position.x + (fwdX * v.speed + rightX * v.latVel) * dt;
        const rawVz = v.group.position.z + (fwdZ * v.speed + rightZ * v.latVel) * dt;
        const [vxNext, vzNext] = resolveDrivingVehicleCollisions(v, rawVx, rawVz);
        if (Math.hypot(vxNext - rawVx, vzNext - rawVz) > 0.01 && Math.abs(vxNext - v.group.position.x) < 0.01 && Math.abs(vzNext - v.group.position.z) < 0.01) {
          v.speed *= 0.35;
        }
        v.group.position.x = vxNext;
        v.group.position.z = vzNext;

        // Dynamic body lean/bank on turns + wave roll
        if (v.type === 'water') {
          const { pitch, roll } = sampleSurfaceTilt(v, vwd >= v.minWaterDepth, waterSurfaceY);
          const bank = -steerIn * spdRatio * 0.24;
          v.pitch = THREE.MathUtils.lerp(v.pitch, pitch - Math.min(0.10, Math.abs(v.speed) * 0.005), Math.min(1, dt * 7));
          v.roll = THREE.MathUtils.lerp(v.roll, roll + bank, Math.min(1, dt * 8));
        } else if (!v.sunk) {
          const { roll } = sampleSurfaceTilt(v, false, waterSurfaceY);
          const bodyRoll = -steerIn * spdRatio * (v.id === 'atv' ? 0.09 : 0.045);
          v.roll = THREE.MathUtils.lerp(v.roll, roll + bodyRoll, Math.min(1, dt * 7));
        }

        // Lock Franklin cleanly to seat, tilting WITH the vehicle!
        if (!v.hideDriver) {
          _tmpQuat.setFromEuler(v.group.rotation);
          _tmpSeat.copy(v.seatOffset).applyQuaternion(_tmpQuat);
          player.position.copy(v.group.position).add(_tmpSeat);
          player.rotation.copy(v.group.rotation);
          if (v.anim && actions[v.anim] && currentName !== v.anim) {
            playAnim(v.anim, 0.10, 'loop', 1.0);
          }
        } else {
          player.position.copy(v.group.position);
          player.rotation.copy(v.group.rotation);
        }

        // If trapped inside a sinking vehicle underwater, drain OXYGEN!
        if (v.sunk && v.sinkDepth > 0.45) {
          oxygen = Math.max(0, oxygen - 6.5 * dt);
          if (oxygen <= 0.01) {
            oxygen = 0;
            triggerWasted('Drowned inside flooded vehicle');
          }
        } else {
          oxygen = Math.min(100, oxygen + 8.0 * dt);
        }

        // Smooth rear follow camera
        const targetCamYaw = v.group.rotation.y + Math.PI;
        let cd = targetCamYaw - camYaw;
        while (cd > Math.PI) cd -= Math.PI * 2;
        while (cd < -Math.PI) cd += Math.PI * 2;
        if (orbitPointerId === null) camYaw += cd * Math.min(1, dt * 3.8);

        // Driving HUD (write DOM only when text/value changes for zero mobile layout thrash)
        const _spTxt = `${Math.round(Math.abs(v.speed) * 3.6)} km/h`;
        if (speedMain.textContent !== _spTxt) speedMain.textContent = _spTxt;
        if (speedStatus.textContent !== statusText) speedStatus.textContent = statusText;
        if (speedStatus.className !== statusCls) speedStatus.className = statusCls;
        const showDmg = v.type === 'land' && v.waterDamage > 1;
        vehDmgTrack.classList.toggle('visible', showDmg);
        const _dmgPct = `${Math.round(v.waterDamage)}%`;
        if (vehDmgFill.style.width !== _dmgPct) vehDmgFill.style.width = _dmgPct;
      } else if (isPassengerNow) {
        // Passenger stays locked to the vehicle (prevents camera shake & collision fight!)
        vehBtn.classList.add('visible', 'in-veh');
        vehBtn.textContent = 'Exit Ride';
        if (vehBtnAlt) vehBtnAlt.classList.remove('visible');
        document.body.classList.add('driving');
      } else {
        // On foot: open sea swimming up to +145m offshore + SOLID vehicle collision
        let nextX = player.position.x + vel.x * dt;
        let nextZ = player.position.z + vel.z * dt;
        let hitVeh = false, hnx = 0, hnz = 0;
        [nextX, nextZ, hitVeh, hnx, hnz] = resolveVehicleCollision(nextX, nextZ, 0.38);
        if (hitVeh) {
          const vn = vel.x * hnx + vel.z * hnz;
          if (vn < 0) { vel.x -= vn * hnx; vel.z -= vn * hnz; }
        }
        if (typeof mp !== 'undefined' && mp.connected) {
          const [hx, hz, hitH, hnx2, hnz2] = mp.resolveHumanCollisions(nextX, nextZ, player.position.y);
          if (hitH) {
            nextX = hx; nextZ = hz;
            const vnH = vel.x * hnx2 + vel.z * hnz2;
            if (vnH < 0) { vel.x -= vnH * hnx2; vel.z -= vnH * hnz2; }
          }
        }
        const [bx, bz] = clampWorldXZ(nextX, nextZ, 0.45);
        if (Math.abs(bx - nextX) > 0.001) vel.x = 0;
        if (Math.abs(bz - nextZ) > 0.001) vel.z = 0;
        player.position.x = bx;
        player.position.z = bz;

        // Proximity Enter button (auto-scales with vehicle size!)
        nearbyVehicle = null;
        let bestD = 999;
        for (const v of vehicles) {
          if (!v.loaded || v.vanished || (v.sunk && v.waterDepth > 0.55)) continue;
          const d = Math.hypot(player.position.x - v.group.position.x, player.position.z - v.group.position.z);
          const occ = (typeof mp !== 'undefined' && mp.connected && mp.isVehicleOccupiedByOther(v.vehIdx));
          const reach = occ ? 6.0 : (Math.max(v.halfW, v.halfL) + 2.8);
          if (d < reach && d < bestD) { bestD = d; nearbyVehicle = v; }
        }
        if (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0) {
          vehBtn.classList.add('visible', 'in-veh');
          vehBtn.textContent = 'Exit Ride';
          if (vehBtnAlt) vehBtnAlt.classList.remove('visible');
        } else if (nearbyVehicle && !isDrowned) {
          const occupiedByOther = (typeof mp !== 'undefined' && mp.connected && mp.isVehicleOccupiedByOther(nearbyVehicle.vehIdx));
          vehBtn.classList.add('visible');
          vehBtn.classList.remove('in-veh');
          if (occupiedByOther) {
            const canJack = mp.canJackVehicle(nearbyVehicle.vehIdx, player.position.x, player.position.y, player.position.z);
            vehBtn.textContent = canJack ? 'Pull Out' : 'Too Fast';
            if (vehBtnAlt) {
              vehBtnAlt.classList.add('visible');
              vehBtnAlt.textContent = 'Request Ride';
            }
          } else {
            vehBtn.textContent = nearbyVehicle.engineDead ? `Recover ${nearbyVehicle.label.replace(/^(Ride|Drive)\s+/i, '')}` : nearbyVehicle.label;
            if (vehBtnAlt) vehBtnAlt.classList.remove('visible');
          }
        } else if (!activeVehicle) {
          vehBtn.classList.remove('visible', 'in-veh');
          if (vehBtnAlt) vehBtnAlt.classList.remove('visible');
        }
      }

      // Update blue OXYGEN HUD bar
      const showO2 = (activeVehicle ? (activeVehicle.sunk || oxygen < 99.5) : (isSwimming || oxygen < 99.5)) || isDrowned;
      swimHud.classList.toggle('visible', showO2);
      swimHud.classList.toggle('low', oxygen < 28 && !isDrowned);
      swimFill.style.width = `${Math.max(0, Math.min(100, oxygen)).toFixed(1)}%`;
      swimLabel.textContent = (activeVehicle && activeVehicle.sunk) || idleInDeep ? 'DROWNING' : 'OXYGEN';
      swimMeta.textContent = isSwimming || (activeVehicle && activeVehicle.sunk) ? `${Math.round(oxygen)}% • ${waterDepth.toFixed(1)} m` : `${Math.round(oxygen)}%`;
      const dmgFlash = (typeof mp !== 'undefined' && mp.hitFlash > 0) ? mp.hitFlash : 0;
      if (typeof mp !== 'undefined' && mp.hitFlash > 0) mp.hitFlash = Math.max(0, mp.hitFlash - dt * 2.4);
      drownVignette.style.opacity = isDrowned ? '0.92' : String(Math.max(oxygen < 35 ? ((35 - oxygen) / 35) * 0.78 : 0, dmgFlash));

      // Ground Franklin on sand / float on moving waves (when on foot)
      const finalGroundY = getSandHeightJS(player.position.x, player.position.z);
      const finalWaterDepth = Math.max(0, waterSurfaceY - finalGroundY);
      if (!activeVehicle && !isPassengerNow) {
        const waveBob = getWaveHeightJS(player.position.x, player.position.z);
        const targetY = isSwimming
          ? Math.max(finalGroundY + 0.05, waterSurfaceY - 0.99 + waveBob - sinkOffset)
          : finalGroundY;
        player.position.y = THREE.MathUtils.lerp(player.position.y, targetY, Math.min(1, dt * (isSwimming ? 5 : 16)));
      }

      // Shadow frustum locked to player
      const activeLightDir = uniforms.uDayFactor.value > 0.1 ? sunDir : moonDir;
      keyLight.position.set(
        player.position.x + activeLightDir.x * 16,
        player.position.y + Math.max(6, activeLightDir.y * 16),
        player.position.z + activeLightDir.z * 16
      );
      keyLight.target.position.copy(player.position);
      keyLight.target.updateMatrixWorld();
      updateShadowPatch(player.position.x, player.position.z);

      // Audio (no footstep loops while driving!)
      const shoreDist = Math.max(0, getShoreXJS(player.position.z) - player.position.x);
      const walkAnimRate = THREE.MathUtils.lerp(0.75, 1.25, mag) * waterDrag;
      const sprintAnimRate = THREE.MathUtils.lerp(0.88, 1.15, mag) * waterDrag;
      const actuallySprinting = !activeVehicle && wantSprint && waterDepth < 0.55;
      const audioMag = (activeVehicle || oneShotActive) ? 0 : mag;
      updateAudio(dt, finalGroundY, finalWaterDepth, shoreDist, audioMag, actuallySprinting, walkAnimRate, sprintAnimRate, isSwimming, idleInDeep, mag);

      // Rain & snow around player
      updatePrecipitation(dt, uniforms.uTime.value);

      // Sync remote players, vehicles & passenger seat BEFORE camera update (zero shake on Android!)
      if (typeof mp !== 'undefined') mp.tick(dt);
      const camVeh = activeVehicle || ((typeof mp !== 'undefined' && mp.passengerVehIdx >= 0) ? vehicles[mp.passengerVehIdx] : null);
      // Smooth orbit camera kept safely above sand & water (buffered target eliminates passenger shake!)
      const rawTgtX = camVeh ? camVeh.group.position.x : player.position.x;
      const rawTgtY = (camVeh ? camVeh.group.position.y : player.position.y) + (camVeh ? (camVeh.id === 'jeep' ? 1.1 : (camVeh.id === 'lambo' ? 0.85 : (camVeh.id === 'heli' ? 1.6 : 1.05))) : (isSwimming ? 0.96 : 1.25));
      const rawTgtZ = camVeh ? camVeh.group.position.z : player.position.z;
      const isPassCam = !activeVehicle && (typeof mp !== 'undefined' && mp.passengerVehIdx >= 0);
      if (isPassCam && camTarget.lengthSq() > 0.01 && Math.hypot(rawTgtX - camTarget.x, rawTgtZ - camTarget.z) < 25) {
        const kt = 1 - Math.exp(-dt * 12);
        camTarget.x += (rawTgtX - camTarget.x) * kt;
        camTarget.y += (rawTgtY - camTarget.y) * kt;
        camTarget.z += (rawTgtZ - camTarget.z) * kt;
      } else {
        camTarget.set(rawTgtX, rawTgtY, rawTgtZ);
      }
      const baseCamD = camVeh ? camVeh.camDist : camDist;
      const effDist = isDrowned ? baseCamD + Math.min(3.4, wastedElapsed * 0.9) : baseCamD;
      const effYaw = isDrowned ? camYaw + wastedElapsed * 0.14 : camYaw;
      const cx = camTarget.x + Math.sin(effYaw) * Math.cos(camPitch) * effDist;
      const cy = camTarget.y + Math.sin(camPitch) * effDist;
      const cz = camTarget.z + Math.cos(effYaw) * Math.cos(camPitch) * effDist;
      const minCamY = Math.max(getSandHeightJS(cx, cz), waterSurfaceY) + 0.8;
      desiredCamPos.set(cx, Math.max(cy, minCamY), cz);
      camera.position.lerp(desiredCamPos, 1 - Math.exp(-dt * (camVeh ? 14 : 10)));
      camera.lookAt(camTarget);

      // Passive stamina recovery when standing still/driving + GTA V style health regen on land
      if (!isDrowned) {
        const resting = activeVehicle || (mag <= 0.08);
        if (resting) {
          const recMul = (activeCharKey === 'franklin') ? 1.32 : 1.0;
          stamina = Math.min(100, stamina + 18.0 * recMul * dt);
          if (isExhausted && stamina >= 28.0) isExhausted = false;
        }
        if (oxygen <= 0.1 && !activeVehicle) {
          health = Math.max(0, health - 14.0 * dt);
        } else if (!isSwimming && health < 50.0 && (performance.now() - ((typeof mp !== 'undefined' && mp.lastDamageAt) || 0) > 8000)) {
          health = Math.min(50.0, health + 2.2 * dt);
        }
      }
      updateGuide(dt);
      updateRace(dt);
      updateMinimap();
      renderer.render(scene, camera);
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(isAndroid ? 1.0 : Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.25 : 1.5));
    });


    // =========================================================================
    // 8. COASTAL RACING, CHECKPOINTS, LEAVE-VEHICLE CANCEL & MINIMAP RADAR
    //    (Zero heavy assets: 1 pooled glowing beacon + 1 throttled 2D canvas)
    // =========================================================================
    const raceBtn = document.getElementById('raceBtn');
    const raceHud = document.getElementById('raceHud');
    const rhCp = document.getElementById('rhCp');
    const rhLap = document.getElementById('rhLap');
    const rhTime = document.getElementById('rhTime');
    const rhEndBtn = document.getElementById('rhEndBtn');
    const leaveVehWarn = document.getElementById('leaveVehWarn');
    const cpTag = document.getElementById('cpTag');
    const toastBanner = document.getElementById('toastBanner');
    const minimapCanvas = document.getElementById('minimap');
    const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
    const mapDistBadge = document.getElementById('mapDistBadge');
    const mapCashBadge = document.getElementById('mapCashBadge');
    const mmHpFill = document.querySelector('#mmHpBar > i');
    const mmArFill = document.querySelector('#mmArBar > i');
    const mmO2Fill = document.querySelector('#mmO2Bar > i');
    const mmStFill = document.querySelector('#mmStBar > i');
    const mmO2Bar = document.getElementById('mmO2Bar');
    const mmStBar = document.getElementById('mmStBar');
    const minimapWrap = document.getElementById('minimapWrap');
    const fullMapModal = document.getElementById('fullMapModal');
    const fullMapCanvas = document.getElementById('fullMapCanvas');
    const fullMapCtx = fullMapCanvas ? fullMapCanvas.getContext('2d') : null;
    const fmDist = document.getElementById('fmDist');
    const fmClearPinBtn = document.getElementById('fmClearPinBtn');
    const fmNearestVehBtn = document.getElementById('fmNearestVehBtn');
    const fmCloseBtn = document.getElementById('fmCloseBtn');

    let playerCash = Number(localStorage.getItem('gtav_coastal_cash') || 0);
    if (mapCashBadge) mapCashBadge.textContent = `$${playerCash.toLocaleString()}`;
    let toastTimer = null;
    function showToast(msg, cls = '') {
      if (!toastBanner) return;
      toastBanner.textContent = msg;
      toastBanner.className = `visible ${cls}`;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toastBanner.classList.remove('visible'); }, 2600);
    }

    function playChime(freq = 660, dur = 0.16, vol = 0.14) {
      if (audioSys.muted || !audioSys.ctx || audioSys.ctx.state !== 'running') return;
      try {
        const now = audioSys.ctx.currentTime;
        const osc = audioSys.ctx.createOscillator();
        const g = audioSys.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + dur);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.04);
        osc.connect(g); g.connect(audioSys.master);
        osc.start(now); osc.stop(now + dur + 0.05);
      } catch (_) {}
    }

    // 1 pooled neon checkpoint beacon (pink for land, cyan for water)
    const cpGroup = new THREE.Group();
    cpGroup.visible = false;
    const cpBeamMat = new THREE.MeshBasicMaterial({ color: 0xff4fa3, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const cpBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.45, 22, 16, 1, true),
      cpBeamMat
    );
    cpBeam.position.y = 11;
    const cpRingMat = new THREE.MeshBasicMaterial({ color: 0xff66b5, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const cpRing = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1.0, 28),
      cpRingMat
    );
    cpRing.rotation.x = -Math.PI / 2;
    cpRing.position.y = 0.18;
    cpGroup.add(cpBeam, cpRing);
    scene.add(cpGroup);

    // Hidden internal tuning tiers (never displayed to the player). Hard cap: max $500.
    const RACE_TIERS = [
      { key: 0, weight: 0.24, cpMin: 4, cpMax: 5, lapMin: 1, lapMax: 2, speedFactor: 0.48, turnSec: 2.2, radiusBonus: 1.5, lateralSpread: 0.55, maxPay: 100 },
      { key: 1, weight: 0.26, cpMin: 5, cpMax: 7, lapMin: 1, lapMax: 2, speedFactor: 0.58, turnSec: 1.7, radiusBonus: 0.9, lateralSpread: 0.72, maxPay: 180 },
      { key: 2, weight: 0.22, cpMin: 6, cpMax: 8, lapMin: 2, lapMax: 3, speedFactor: 0.67, turnSec: 1.25, radiusBonus: 0.45, lateralSpread: 0.85, maxPay: 275 },
      { key: 3, weight: 0.17, cpMin: 7, cpMax: 9, lapMin: 2, lapMax: 3, speedFactor: 0.76, turnSec: 0.9, radiusBonus: 0.15, lateralSpread: 0.95, maxPay: 380 },
      { key: 4, weight: 0.11, cpMin: 8, cpMax: 10, lapMin: 2, lapMax: 4, speedFactor: 0.84, turnSec: 0.6, radiusBonus: 0.0, lateralSpread: 1.0, maxPay: 500 },
    ];

    function randInt(a, b) {
      return a + Math.floor(Math.random() * (b - a + 1));
    }
    function pickHiddenTier() {
      const r = Math.random();
      let acc = 0;
      for (let i = 0; i < RACE_TIERS.length; i++) {
        acc += RACE_TIERS[i].weight;
        if (r <= acc) return RACE_TIERS[i];
      }
      return RACE_TIERS[RACE_TIERS.length - 1];
    }

    // Source-of-truth playable bounds guard (prevents unreachable out-of-bounds checkpoints)
    const RACE_WALL_PAD = 18.0;
    function pushAwayFromVehicles(x, z, ignoreVeh) {
      let rx = x, rz = z;
      for (let k = 0; k < vehicles.length; k++) {
        const v = vehicles[k];
        if (!v.loaded || v === ignoreVeh) continue;
        const dx = rx - v.group.position.x;
        const dz = rz - v.group.position.z;
        const minD = Math.hypot(v.halfW || 1.2, v.halfL || 2.0) + 3.2;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(d2) || 1;
          rx = v.group.position.x + (dx / d) * minD;
          rz = v.group.position.z + (dz / d) * minD;
        }
      }
      return [rx, rz];
    }

    function clampNavPoint(rawX, rawZ, kind, waterY, minWaterDepth, ignoreVeh) {
      // 1. Clamp Z strictly inside real playable coastal bounds (-380..95) with wall padding
      const z = THREE.MathUtils.clamp(rawZ, -380 + RACE_WALL_PAD, 95 - RACE_WALL_PAD);
      const shoreX = getShoreXJS(z);
      let x = rawX;

      if (kind === 'water') {
        // Playable water band: offshore past shoreline up to ocean wall (145)
        const minX = shoreX + 8.0;
        const maxX = 145 - RACE_WALL_PAD;
        x = THREE.MathUtils.clamp(x, minX, maxX);
        // Ensure navigable water depth for boat/swim
        let tries = 0;
        while ((waterY - getSandHeightJS(x, z)) < minWaterDepth && x < maxX && tries < 10) {
          x = Math.min(maxX, x + 5.0);
          tries++;
        }
      } else {
        // Playable dry-land band: shore - 110 inland up to shore - 6
        const minX = shoreX - 110 + RACE_WALL_PAD;
        const maxX = shoreX - 7.0;
        x = THREE.MathUtils.clamp(x, minX, maxX);
        // Ensure dry ground above tidewater
        let tries = 0;
        while (getSandHeightJS(x, z) < waterY + 0.35 && x > minX && tries < 10) {
          x = Math.max(minX, x - 4.0);
          tries++;
        }
      }

      // 2. Nudge clear of any parked vehicles, then final source-of-truth clampWorldXZ
      [x, ] = pushAwayFromVehicles(x, z, ignoreVeh);
      const [cx, cz] = clampWorldXZ(x, z, RACE_WALL_PAD);
      return { x: cx, z: cz, type: kind };
    }

    // Builds a random reachable closed-loop course matched to current mode:
    // land vehicle -> land | water vehicle -> water | on foot -> mixed land-run + ocean-swim
    function buildRandomRace(veh) {
      const tier = pickHiddenTier();
      const isFootSwim = !veh;
      const isWater = !isFootSwim && veh.type === 'water';
      const domain = isFootSwim ? 'foot_swim' : (isWater ? 'water' : 'land');
      const waterY = Math.max(-0.22, env.tideShiftInland * 0.048);

      const cpCount = isFootSwim
        ? Math.max(4, Math.min(8, randInt(tier.cpMin, tier.cpMax)))
        : randInt(tier.cpMin, tier.cpMax);
      const laps = isFootSwim
        ? Math.min(2, randInt(tier.lapMin, tier.lapMax))
        : randInt(tier.lapMin, tier.lapMax);

      const startX = veh ? veh.group.position.x : player.position.x;
      const startZ = veh ? veh.group.position.z : player.position.z;

      // Pick direction away from map borders so the loop always has full room
      let dir;
      if (startZ > 15) dir = -1;
      else if (startZ < -280) dir = 1;
      else dir = Math.random() < 0.5 ? -1 : 1;

      // Real-world loop length matched to mode speed (meters), capped to playable coastline
      const refSpeed = isFootSwim ? 4.8 : veh.maxSpeed;
      const maxSpanZ = dir < 0 ? Math.max(60, startZ - (-355)) : Math.max(60, 72 - startZ);
      const desiredSpanZ = isFootSwim
        ? Math.max(48, Math.min(110, 18 * cpCount))
        : Math.max(85, Math.min(220, refSpeed * (1.75 + Math.random() * 1.0) * Math.ceil(cpCount * 0.5)));
      const loopLengthZ = Math.min(desiredSpanZ, maxSpanZ);

      const pts = [];
      const half = Math.floor(cpCount / 2);

      for (let i = 0; i < cpCount; i++) {
        const goingOut = i < half;
        const frac = goingOut
          ? (i + 1) / (half + 0.5)
          : 1.0 - (i - half) / Math.max(1, cpCount - half);
        const jitterZ = (Math.random() - 0.5) * (isFootSwim ? 8.0 : 12.0);
        const z = startZ + dir * (frac * loopLengthZ) + jitterZ;
        const shoreX = getShoreXJS(z);

        let rawX, kind, minDepth;
        if (isFootSwim) {
          // Alternate legs between dry beach run and ocean swim
          kind = (i % 2 === 1) ? 'water' : 'land';
          if (kind === 'water') {
            rawX = shoreX + (8.0 + Math.random() * (14.0 * tier.lateralSpread));
            minDepth = 0.95; // deep enough to swim smoothly, close enough to return to shore
          } else {
            rawX = shoreX - (8.0 + Math.random() * (16.0 * tier.lateralSpread));
            minDepth = 0;
          }
        } else if (isWater) {
          kind = 'water';
          const baseOff = goingOut ? 14 : 24;
          rawX = shoreX + baseOff + Math.random() * (34 * tier.lateralSpread);
          minDepth = Math.max((veh.minWaterDepth || 0.36) + 0.85, 1.45);
        } else {
          kind = 'land';
          const baseIn = goingOut ? 9 : 17;
          rawX = shoreX - (baseIn + Math.random() * (28 * tier.lateralSpread));
          minDepth = 0;
        }

        pts.push(clampNavPoint(rawX, z, kind, waterY, minDepth, veh));
      }

      // Compute exact total path distance & realistic segment-by-segment time budget
      let totalDist = 0;
      let moveTime = 0;
      let prevX = startX, prevZ = startZ;
      const perkSpeedMult = (activeCharKey === 'franklin') ? 1.04 : 1.0;

      for (let l = 0; l < laps; l++) {
        for (let i = 0; i < pts.length; i++) {
          const segDist = Math.hypot(pts[i].x - prevX, pts[i].z - prevZ);
          totalDist += segDist;
          if (isFootSwim) {
            // Real player speeds: sprint on land = 6.2 m/s, swim sprint = 2.35 m/s
            const segSpeed = (pts[i].type === 'water' ? 2.35 : 6.2) * (0.72 + tier.speedFactor * 0.24);
            moveTime += segDist / Math.max(1.5, segSpeed);
          } else {
            const avgSpeed = veh.maxSpeed * perkSpeedMult * tier.speedFactor;
            moveTime += segDist / Math.max(6.0, avgSpeed);
          }
          prevX = pts[i].x;
          prevZ = pts[i].z;
        }
      }

      const totalCheckpoints = pts.length * laps;
      const overhead = isFootSwim ? (2.0 + totalCheckpoints * 1.4) : (1.6 + totalCheckpoints * tier.turnSec);
      const timeBudget = Math.max(20.0, Math.round((moveTime + overhead) * 10) / 10);

      // Real-world trigger radius matched to vehicle footprint or runner
      const radius = isFootSwim
        ? Math.round((3.6 + tier.radiusBonus * 0.7) * 10) / 10
        : Math.round(((veh.halfL || 1.8) * 2.15 + 1.8 + tier.radiusBonus + (isWater ? 1.15 : 0.0)) * 10) / 10;

      // Hard max payout cap: $500 on the hardest tier, scaled by performance on finish
      const maxReward = Math.min(500, tier.maxPay);

      return {
        name: isFootSwim ? 'Beach & Swim' : (isWater ? 'Water Circuit' : 'Land Circuit'),
        domain,
        vehicleId: veh ? veh.id : 'foot',
        maxReward,
        laps,
        radius,
        timeBudget,
        totalDist: Math.round(totalDist),
        points: pts
      };
    }

    const race = {
      active: false,
      data: null,
      idx: 0,
      lap: 1,
      timeLeft: 0,
      elapsed: 0,
      veh: null,
      leaveTimer: 0,
      LEAVE_LIMIT: 10.0,
    };

    function fmtRaceTime(s) {
      const clamped = Math.max(0, s);
      const m = Math.floor(clamped / 60);
      const sec = clamped - m * 60;
      return `${String(m).padStart(2, '0')}:${sec < 10 ? '0' : ''}${sec.toFixed(1)}`;
    }

    function placeCheckpoint(pt) {
      if (!pt) { cpGroup.visible = false; return; }
      const isWater = pt.type === 'water';
      const gy = getSandHeightJS(pt.x, pt.z);
      const wy = Math.max(-0.22, env.tideShiftInland * 0.048);
      const col = isWater ? 0x38bdf8 : 0xff4fa3;
      const ringCol = isWater ? 0x7dd3fc : 0xff66b5;
      cpBeamMat.color.setHex(col);
      cpRingMat.color.setHex(ringCol);
      const rScale = race.data ? Math.max(2.6, race.data.radius * 0.72) : 3.2;
      cpRing.userData.baseScale = rScale;
      cpRing.scale.setScalar(rScale);
      cpGroup.position.set(pt.x, isWater ? wy : Math.max(gy, wy), pt.z);
      cpGroup.visible = true;
    }

    function startRandomRace() {
      if (isDrowned) return;
      const veh = activeVehicle || null; // null = Beach & Swim on foot
      const data = buildRandomRace(veh);
      race.active = true;
      race.data = data;
      race.idx = 0;
      race.lap = 1;
      race.timeLeft = data.timeBudget;
      race.elapsed = 0;
      race.leaveTimer = 0;
      race.veh = veh; // Strictly locked to this vehicle (or strictly on-foot if null)
      placeCheckpoint(data.points[0]);
      if (raceBtn) { raceBtn.textContent = 'End Race'; raceBtn.classList.add('end-mode'); raceBtn.classList.remove('hidden-btn'); }
      if (raceHud) raceHud.classList.add('visible');
      if (rhTime) rhTime.classList.remove('urgent');
      if (leaveVehWarn) leaveVehWarn.classList.remove('visible');
      playChime(523, 0.14, 0.15);
      showToast(`${data.name} • ${data.laps} Lap${data.laps > 1 ? 's' : ''} • ${fmtRaceTime(data.timeBudget)} • Up to $${data.maxReward}`, 'gold');
    }

    function endRace(reason, completed = false) {
      if (!race.active) return;
      const rData = race.data;
      const elapsed = race.elapsed;
      const timeLeft = race.timeLeft;
      race.active = false;
      race.data = null;
      race.veh = null;
      race.lap = 1;
      race.timeLeft = 0;
      race.leaveTimer = 0;
      cpGroup.visible = false;
      if (cpTag) cpTag.classList.remove('visible');
      if (raceBtn) { raceBtn.textContent = '🏁 Race'; raceBtn.classList.remove('end-mode'); }
      if (raceHud) raceHud.classList.remove('visible');
      if (rhTime) rhTime.classList.remove('urgent');
      if (leaveVehWarn) leaveVehWarn.classList.remove('visible');
      if (mapDistBadge) mapDistBadge.classList.remove('visible');

      if (completed && rData) {
        // Performance-based payout: faster finish (more time remaining) = higher share of cap, strictly <= $500
        const timeRatio = rData.timeBudget > 0 ? Math.max(0, Math.min(1, timeLeft / rData.timeBudget)) : 0;
        const perfMult = 0.55 + 0.45 * Math.min(1, timeRatio / 0.45);
        const earned = Math.min(500, Math.max(25, Math.round((rData.maxReward * perfMult) / 5) * 5));
        playerCash += earned;
        localStorage.setItem('gtav_coastal_cash', String(playerCash));
        if (mapCashBadge) mapCashBadge.textContent = `$${playerCash.toLocaleString()}`;
        playChime(784, 0.28, 0.18);
        setTimeout(() => playChime(1046, 0.34, 0.18), 140);
        showToast(`${rData.name} Won! +$${earned} (${fmtRaceTime(timeLeft)} left)`, 'gold');
      } else {
        playChime(240, 0.22, 0.12);
        showToast(reason || 'Race Ended', 'red');
      }
    }

    if (raceBtn) {
      raceBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (race.active) endRace('Race Cancelled');
        else startRandomRace();
      });
    }
    if (rhEndBtn) {
      rhEndBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        endRace('Race Cancelled');
      });
    }

    const _projV = new THREE.Vector3();
    function updateRace(dt) {
      // Sync Race button visibility & subtle domain tint (available on foot/swim or in any vehicle)
      if (raceBtn) {
        raceBtn.classList.toggle('hidden-btn', isDrowned && !race.active);
        const modeDomain = race.active && race.data
          ? race.data.domain
          : (activeVehicle ? (activeVehicle.type === 'water' ? 'water' : 'land') : 'foot_swim');
        raceBtn.classList.toggle('water-mode', modeDomain === 'water');
        raceBtn.classList.toggle('foot-mode', modeDomain === 'foot_swim');
      }

      if (!race.active || !race.data) return;
      if (isDrowned) { endRace('Mission Failed — Wasted'); return; }

      race.elapsed += dt;
      race.timeLeft = Math.max(0, race.timeLeft - dt);
      if (race.timeLeft <= 0) {
        endRace('Time Out — You Lost!');
        return;
      }

      // STRICT MODE/VEHICLE LOCK:
      // - Vehicle race: ONLY the exact vehicle that started it triggers checkpoints.
      // - Foot & Swim race: ONLY on foot / swimming triggers checkpoints (no vehicles!).
      const isFootSwim = race.data.domain === 'foot_swim';
      const validMode = isFootSwim ? !activeVehicle : (activeVehicle && activeVehicle === race.veh);

      if (validMode) {
        race.leaveTimer = 0;
        if (leaveVehWarn) leaveVehWarn.classList.remove('visible');
      } else {
        race.leaveTimer += dt;
        const left = Math.max(0, race.LEAVE_LIMIT - race.leaveTimer);
        if (leaveVehWarn) {
          leaveVehWarn.classList.add('visible');
          leaveVehWarn.textContent = isFootSwim
            ? `No vehicles! Exit to continue: ${Math.ceil(left)}s`
            : (activeVehicle
                ? `Wrong vehicle! Return to race vehicle: ${Math.ceil(left)}s`
                : `Return to race vehicle: ${Math.ceil(left)}s`);
        }
        if (race.leaveTimer >= race.LEAVE_LIMIT) {
          endRace(isFootSwim ? 'Race Cancelled — Used Vehicle' : 'Race Cancelled — Left Vehicle');
          return;
        }
      }

      const pt = race.data.points[race.idx];
      const refPos = (!isFootSwim && validMode) ? race.veh.group.position : player.position;
      const dist = Math.hypot(refPos.x - pt.x, refPos.z - pt.z);
      const baseR = cpRing.userData.baseScale || 3.2;
      cpRing.scale.setScalar(baseR * (1.0 + Math.sin(uniforms.uTime.value * 4.5) * 0.08));
      cpBeamMat.opacity = 0.30 + Math.sin(uniforms.uTime.value * 3.8) * 0.10;

      // Update race HUD (cached string writes for zero GC churn)
      const cpTxt = `CP ${race.idx + 1}/${race.data.points.length}`;
      if (rhCp && rhCp.textContent !== cpTxt) rhCp.textContent = cpTxt;
      const lapTxt = `LAP ${race.lap}/${race.data.laps}`;
      if (rhLap && rhLap.textContent !== lapTxt) rhLap.textContent = lapTxt;
      const tTxt = fmtRaceTime(race.timeLeft);
      if (rhTime) {
        if (rhTime.textContent !== tTxt) rhTime.textContent = tTxt;
        rhTime.classList.toggle('urgent', race.timeLeft <= 10.0);
      }

      // Project floating distance tag above checkpoint pillar
      if (cpTag) {
        _projV.set(cpGroup.position.x, cpGroup.position.y + 8.5, cpGroup.position.z).project(camera);
        if (_projV.z < 1 && _projV.z > -1) {
          const sx = (_projV.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-_projV.y * 0.5 + 0.5) * window.innerHeight;
          cpTag.classList.add('visible');
          cpTag.textContent = `${Math.round(dist)} m`;
          cpTag.style.transform = `translate3d(${(sx - 24).toFixed(1)}px, ${(sy - 12).toFixed(1)}px, 0)`;
        } else {
          cpTag.classList.remove('visible');
        }
      }

      if (validMode && dist <= race.data.radius) {
        race.idx++;
        if (race.idx >= race.data.points.length) {
          if (race.lap < race.data.laps) {
            race.lap++;
            race.idx = 0;
            playChime(784, 0.22, 0.17);
            showToast(`Lap ${race.lap}/${race.data.laps}`, 'gold');
            placeCheckpoint(race.data.points[0]);
          } else {
            endRace('Complete', true);
          }
        } else {
          playChime(620 + race.idx * 40, 0.15, 0.15);
          placeCheckpoint(race.data.points[race.idx]);
        }
      }
    }

    // =========================================================================
    // 9. SINGLE CUSTOM GPS GUIDE PIN + AUTO RE-ROUTING + FULL INTERACTIVE MAP
    // =========================================================================
    const guideGroup = new THREE.Group();
    guideGroup.visible = false;
    const guideRing = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.55, 28),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    guideRing.rotation.x = -Math.PI / 2;
    guideRing.position.y = 0.22;
    const guideDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    guideDot.rotation.x = -Math.PI / 2;
    guideDot.position.y = 0.24;
    guideGroup.add(guideRing, guideDot);
    scene.add(guideGroup);

    const gpsGuide = {
      active: false,
      pinX: 0,
      pinZ: 0,
      route: [],
      rerouteTimer: 0,
    };

    function buildGuideRoute(fx, fz, tx, tz) {
      const pts = [{ x: fx, z: fz }];
      const totalD = Math.hypot(tx - fx, tz - fz);
      const steps = Math.max(2, Math.min(18, Math.ceil(totalD / 24.0)));
      const fromShore = getShoreXJS(fz) - fx;
      const toShore = getShoreXJS(tz) - tx;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const wz = THREE.MathUtils.lerp(fz, tz, t);
        const shoreOffset = THREE.MathUtils.lerp(fromShore, toShore, t);
        const wx = getShoreXJS(wz) - shoreOffset;
        const [cx, cz] = clampWorldXZ(wx, wz, 2.0);
        pts.push({ x: cx, z: cz });
      }
      pts.push({ x: tx, z: tz });
      return pts;
    }

    function setGuidePin(rawX, rawZ) {
      const [cx, cz] = clampWorldXZ(rawX, rawZ, 3.0);
      gpsGuide.active = true;
      gpsGuide.pinX = cx;
      gpsGuide.pinZ = cz;
      gpsGuide.route = buildGuideRoute(player.position.x, player.position.z, cx, cz);
      gpsGuide.rerouteTimer = 0;
      const gy = getSandHeightJS(cx, cz);
      const wy = Math.max(-0.22, env.tideShiftInland * 0.048);
      guideGroup.position.set(cx, Math.max(gy, wy), cz);
      guideGroup.visible = true;
      playChime(587, 0.14, 0.12);
      const d = Math.round(Math.hypot(cx - player.position.x, cz - player.position.z));
      showToast(`GPS Guide set (${d} m)`, 'gold');
      renderFullMap();
    }

    function clearGuidePin(arrived = false) {
      gpsGuide.active = false;
      gpsGuide.route = [];
      guideGroup.visible = false;
      if (fmDist) fmDist.textContent = 'No active pin';
      if (arrived) {
        playChime(880, 0.22, 0.15);
        showToast('Arrived at destination', 'gold');
      }
      renderFullMap();
    }

    function distToSegment(px, pz, ax, az, bx, bz) {
      const dx = bx - ax, dz = bz - az;
      const l2 = dx * dx + dz * dz;
      if (l2 < 1e-4) return Math.hypot(px - ax, pz - az);
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
      return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
    }

    function updateGuide(dt) {
      if (!gpsGuide.active) return;
      const px = player.position.x, pz = player.position.z;
      const distGoal = Math.hypot(gpsGuide.pinX - px, gpsGuide.pinZ - pz);

      guideRing.scale.setScalar(1.0 + Math.sin(uniforms.uTime.value * 4.2) * 0.12);
      guideDot.scale.setScalar(0.9 + Math.cos(uniforms.uTime.value * 4.2) * 0.12);

      if (distGoal <= 6.5) {
        clearGuidePin(true);
        return;
      }

      // Drop passed intermediate waypoints so the route advances naturally
      while (gpsGuide.route.length > 2) {
        const next = gpsGuide.route[1];
        if (Math.hypot(next.x - px, next.z - pz) < 11.0) gpsGuide.route.shift();
        else break;
      }

      // Auto re-route if drifting >14m off current segment or periodically
      gpsGuide.rerouteTimer += dt;
      let offRoute = false;
      if (gpsGuide.route.length >= 2) {
        const a = gpsGuide.route[0], b = gpsGuide.route[1];
        if (distToSegment(px, pz, a.x, a.z, b.x, b.z) > 14.0) offRoute = true;
      }
      if (offRoute || gpsGuide.rerouteTimer >= 1.5) {
        gpsGuide.route = buildGuideRoute(px, pz, gpsGuide.pinX, gpsGuide.pinZ);
        gpsGuide.rerouteTimer = 0;
      } else if (gpsGuide.route.length > 0) {
        gpsGuide.route[0].x = px;
        gpsGuide.route[0].z = pz;
      }
    }

    // Full Map world <-> canvas mapping (covers full playable coastline Z:-380..95, X:-125..145)
    const MAP_Z_MIN = -390, MAP_Z_MAX = 105;
    const MAP_X_MIN = -125, MAP_X_MAX = 155;
    function worldToFullMap(wx, wz, W, H) {
      const mx = ((wx - MAP_X_MIN) / (MAP_X_MAX - MAP_X_MIN)) * W;
      const my = ((wz - MAP_Z_MIN) / (MAP_Z_MAX - MAP_Z_MIN)) * H;
      return [mx, my];
    }
    function fullMapToWorld(mx, my, W, H) {
      const wx = MAP_X_MIN + (mx / W) * (MAP_X_MAX - MAP_X_MIN);
      const wz = MAP_Z_MIN + (my / H) * (MAP_Z_MAX - MAP_Z_MIN);
      return [wx, wz];
    }

    function renderFullMap() {
      if (!fullMapCtx || !fullMapModal || !fullMapModal.classList.contains('visible')) return;
      const W = fullMapCanvas.width, H = fullMapCanvas.height;
      // Ocean
      fullMapCtx.fillStyle = '#0c233a';
      fullMapCtx.fillRect(0, 0, W, H);

      // Beach land polygon along real shoreline curve
      fullMapCtx.fillStyle = '#474239';
      fullMapCtx.beginPath();
      let started = false;
      for (let wz = MAP_Z_MIN; wz <= MAP_Z_MAX; wz += 10) {
        const [mx, my] = worldToFullMap(getShoreXJS(wz), wz, W, H);
        if (!started) { fullMapCtx.moveTo(mx, my); started = true; }
        else fullMapCtx.lineTo(mx, my);
      }
      fullMapCtx.lineTo(0, H);
      fullMapCtx.lineTo(0, 0);
      fullMapCtx.closePath();
      fullMapCtx.fill();

      // Shoreline foam highlight
      fullMapCtx.strokeStyle = 'rgba(186, 230, 253, 0.6)';
      fullMapCtx.lineWidth = 2.5;
      fullMapCtx.beginPath();
      started = false;
      for (let wz = MAP_Z_MIN; wz <= MAP_Z_MAX; wz += 10) {
        const [mx, my] = worldToFullMap(getShoreXJS(wz), wz, W, H);
        if (!started) { fullMapCtx.moveTo(mx, my); started = true; }
        else fullMapCtx.lineTo(mx, my);
      }
      fullMapCtx.stroke();

      // Playable boundary rectangle hint
      const [bx1, bz1] = worldToFullMap(-110, -380, W, H);
      const [bx2, bz2] = worldToFullMap(145, 95, W, H);
      fullMapCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      fullMapCtx.setLineDash([6, 6]);
      fullMapCtx.lineWidth = 1.5;
      fullMapCtx.strokeRect(bx1, bz1, bx2 - bx1, bz2 - bz1);
      fullMapCtx.setLineDash([]);

      // Auto-routed GPS Guide polyline
      if (gpsGuide.active && gpsGuide.route.length >= 2) {
        fullMapCtx.strokeStyle = '#c084fc';
        fullMapCtx.lineWidth = 4;
        fullMapCtx.lineCap = 'round';
        fullMapCtx.lineJoin = 'round';
        fullMapCtx.beginPath();
        gpsGuide.route.forEach((p, idx) => {
          const [mx, my] = worldToFullMap(p.x, p.z, W, H);
          if (idx === 0) fullMapCtx.moveTo(mx, my);
          else fullMapCtx.lineTo(mx, my);
        });
        fullMapCtx.stroke();

        // Rounded glowing pin highlight
        const [gx, gy] = worldToFullMap(gpsGuide.pinX, gpsGuide.pinZ, W, H);
        fullMapCtx.fillStyle = 'rgba(192, 132, 252, 0.28)';
        fullMapCtx.beginPath(); fullMapCtx.arc(gx, gy, 18, 0, Math.PI * 2); fullMapCtx.fill();
        fullMapCtx.strokeStyle = '#c084fc';
        fullMapCtx.lineWidth = 3;
        fullMapCtx.beginPath(); fullMapCtx.arc(gx, gy, 10, 0, Math.PI * 2); fullMapCtx.stroke();
        fullMapCtx.fillStyle = '#fef08a';
        fullMapCtx.beginPath(); fullMapCtx.arc(gx, gy, 4.5, 0, Math.PI * 2); fullMapCtx.fill();

        const d = Math.round(Math.hypot(gpsGuide.pinX - player.position.x, gpsGuide.pinZ - player.position.z));
        if (fmDist) fmDist.textContent = `Guide: ${d} m`;
      } else if (fmDist) {
        fmDist.textContent = 'No active pin';
      }

      // Active race checkpoint
      if (race.active && race.data) {
        const pt = race.data.points[race.idx];
        const [rx, ry] = worldToFullMap(pt.x, pt.z, W, H);
        fullMapCtx.fillStyle = pt.type === 'water' ? '#38bdf8' : '#ff4fa3';
        fullMapCtx.beginPath(); fullMapCtx.arc(rx, ry, 7, 0, Math.PI * 2); fullMapCtx.fill();
        fullMapCtx.strokeStyle = '#fff'; fullMapCtx.lineWidth = 2; fullMapCtx.stroke();
      }

      // Vehicles
      for (const v of vehicles) {
        if (!v.loaded) continue;
        const [vx, vy] = worldToFullMap(v.group.position.x, v.group.position.z, W, H);
        fullMapCtx.fillStyle = v.type === 'air' ? '#34d399' : (v.type === 'water' ? '#38bdf8' : (v.id === 'lambo' ? '#facc15' : '#94a3b8'));
        fullMapCtx.beginPath(); fullMapCtx.arc(vx, vy, 5, 0, Math.PI * 2); fullMapCtx.fill();
        fullMapCtx.strokeStyle = '#0f172a'; fullMapCtx.lineWidth = 1.5; fullMapCtx.stroke();
      }

      // Player dot
      const [px, py] = worldToFullMap(player.position.x, player.position.z, W, H);
      fullMapCtx.fillStyle = '#ffffff';
      fullMapCtx.strokeStyle = '#0f172a';
      fullMapCtx.lineWidth = 2.5;
      fullMapCtx.beginPath(); fullMapCtx.arc(px, py, 7, 0, Math.PI * 2); fullMapCtx.fill(); fullMapCtx.stroke();
    }

    if (minimapWrap) {
      minimapWrap.addEventListener('click', (e) => {
        e.stopPropagation();
        if (fullMapModal) {
          fullMapModal.classList.add('visible');
          renderFullMap();
        }
      });
    }
    if (fmCloseBtn) {
      fmCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (fullMapModal) fullMapModal.classList.remove('visible');
      });
    }
    if (fmClearPinBtn) {
      fmClearPinBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearGuidePin(false);
      });
    }
    if (fmNearestVehBtn) {
      fmNearestVehBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        let best = null, bestD = Infinity;
        for (const v of vehicles) {
          if (!v.loaded || v.sunk) continue;
          const d = Math.hypot(v.group.position.x - player.position.x, v.group.position.z - player.position.z);
          if (d < bestD) { bestD = d; best = v; }
        }
        if (!best) { showToast('No usable vehicle found', 'red'); return; }
        const [bx, bz] = clampWorldXZ(player.position.x + 2.8, player.position.z + 1.8, 2.0);
        const gy = getSandHeightJS(bx, bz);
        const wy = Math.max(-0.22, env.tideShiftInland * 0.048);
        best.group.position.set(bx, best.type === 'water' ? Math.max(gy + 0.02, wy - 0.14) : gy, bz);
        best.speed = 0; best.latVel = 0;
        if (fullMapModal) fullMapModal.classList.remove('visible');
        showToast(`${best.label.replace('Ride ', '').replace('Drive ', '')} brought nearby!`, 'gold');
      });
    }
    if (fullMapCanvas) {
      fullMapCanvas.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const rect = fullMapCanvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (fullMapCanvas.width / rect.width);
        const my = (e.clientY - rect.top) * (fullMapCanvas.height / rect.height);
        const [wx, wz] = fullMapToWorld(mx, my, fullMapCanvas.width, fullMapCanvas.height);
        setGuidePin(wx, wz);
      });
    }

    // Throttled 2D Coastal Minimap (runs ~20 FPS for zero mobile overhead)
    let minimapFrame = 0;
    function updateMinimap() {
      if (!minimapCtx) return;
      minimapFrame++;
      if (minimapFrame % 3 !== 0) return;

      const W = minimapCanvas.width, H = minimapCanvas.height;
      const cx = W * 0.5, cy = H * 0.62;
      const scale = 2.0; // pixels per meter (~138m horizontal view)
      const px = player.position.x, pz = player.position.z;
      const yaw = camYaw;
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);

      function toMap(wx, wz) {
        const dx = wx - px, dz = wz - pz;
        // Rotate relative to camera heading (up on radar = forward look direction)
        const rx = dx * cosY - dz * sinY;
        const rz = dx * sinY + dz * cosY;
        return [cx + rx * scale, cy + rz * scale];
      }

      // Ocean background
      minimapCtx.fillStyle = '#0c233a';
      minimapCtx.fillRect(0, 0, W, H);

      // Beach sand polygon following exact shoreline curve
      minimapCtx.fillStyle = '#474239';
      minimapCtx.beginPath();
      let started = false;
      for (let wz = pz - 160; wz <= pz + 160; wz += 12) {
        const sx = getShoreXJS(wz);
        const [mx, my] = toMap(sx, wz);
        if (!started) { minimapCtx.moveTo(mx, my); started = true; }
        else minimapCtx.lineTo(mx, my);
      }
      for (let wz = pz + 160; wz >= pz - 160; wz -= 12) {
        const [mx, my] = toMap(getShoreXJS(wz) - 180, wz);
        minimapCtx.lineTo(mx, my);
      }
      minimapCtx.closePath();
      minimapCtx.fill();

      // Shoreline foam highlight
      minimapCtx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      minimapCtx.lineWidth = 2.5;
      minimapCtx.beginPath();
      started = false;
      for (let wz = pz - 160; wz <= pz + 160; wz += 12) {
        const [mx, my] = toMap(getShoreXJS(wz), wz);
        if (!started) { minimapCtx.moveTo(mx, my); started = true; }
        else minimapCtx.lineTo(mx, my);
      }
      minimapCtx.stroke();

      // GPS route line + Checkpoint blip (pink for land, cyan for water)
      if (race.active && race.data) {
        const pt = race.data.points[race.idx];
        const gpsColor = pt.type === 'water' ? '#38bdf8' : '#ff4fa3';
        const [tx, ty] = toMap(pt.x, pt.z);
        minimapCtx.strokeStyle = gpsColor;
        minimapCtx.lineWidth = 4.5;
        minimapCtx.lineCap = 'round';
        minimapCtx.beginPath();
        minimapCtx.moveTo(cx, cy);
        minimapCtx.lineTo(tx, ty);
        minimapCtx.stroke();

        // Clamp blip to radar edge if off-screen
        const bx = Math.max(10, Math.min(W - 10, tx));
        const by = Math.max(10, Math.min(H - 10, ty));
        minimapCtx.fillStyle = gpsColor;
        minimapCtx.beginPath();
        minimapCtx.arc(bx, by, 7, 0, Math.PI * 2);
        minimapCtx.fill();
        minimapCtx.strokeStyle = '#fff';
        minimapCtx.lineWidth = 2;
        minimapCtx.stroke();

        if (mapDistBadge) {
          mapDistBadge.classList.add('visible');
          mapDistBadge.textContent = `${Math.round(Math.hypot(pt.x - px, pt.z - pz))} m`;
        }
      }

      // Vehicles dots
      for (const v of vehicles) {
        if (!v.loaded) continue;
        const [vx, vy] = toMap(v.group.position.x, v.group.position.z);
        if (vx < -6 || vx > W + 6 || vy < -6 || vy > H + 6) continue;
        const flash = (v.engineDead || v.sunk) && Math.sin(uniforms.uTime.value * 8) > 0;
        minimapCtx.fillStyle = flash ? '#fbbf24' : (v.id === 'jetski' ? '#38bdf8' : (v.id === 'lambo' ? '#facc15' : (v.id === 'atv' ? '#f87171' : '#cbd5e1')));
        minimapCtx.beginPath();
        minimapCtx.arc(vx, vy, v === activeVehicle ? 5 : 4, 0, Math.PI * 2);
        minimapCtx.fill();
      }

      // Player heading arrow (center)
      minimapCtx.fillStyle = '#ffffff';
      minimapCtx.strokeStyle = '#0f172a';
      minimapCtx.lineWidth = 2;
      minimapCtx.beginPath();
      minimapCtx.moveTo(cx, cy - 9);
      minimapCtx.lineTo(cx + 6.5, cy + 7);
      minimapCtx.lineTo(cx, cy + 3.5);
      minimapCtx.lineTo(cx - 6.5, cy + 7);
      minimapCtx.closePath();
      minimapCtx.fill();
      minimapCtx.stroke();

      // North compass pip pinned to radar rim
      const nx = Math.max(12, Math.min(W - 12, cx + (-sinY) * 110));
      const ny = Math.max(12, Math.min(H - 12, cy + (-cosY) * 80));
      minimapCtx.fillStyle = '#020617';
      minimapCtx.beginPath(); minimapCtx.arc(nx, ny, 9, 0, Math.PI * 2); minimapCtx.fill();
      minimapCtx.fillStyle = '#ffffff';
      minimapCtx.font = 'bold 11px sans-serif';
      minimapCtx.textAlign = 'center';
      minimapCtx.textBaseline = 'middle';
      minimapCtx.fillText('N', nx, ny + 0.5);

      // Custom GPS Guide auto-route line + rounded highlight pin on minimap
      if (gpsGuide.active && gpsGuide.route.length >= 2) {
        minimapCtx.strokeStyle = '#c084fc';
        minimapCtx.lineWidth = 3.5;
        minimapCtx.lineCap = 'round';
        minimapCtx.lineJoin = 'round';
        minimapCtx.beginPath();
        gpsGuide.route.forEach((p, idx) => {
          const [mx, my] = toMap(p.x, p.z);
          if (idx === 0) minimapCtx.moveTo(mx, my);
          else minimapCtx.lineTo(mx, my);
        });
        minimapCtx.stroke();

        const [gx, gy] = toMap(gpsGuide.pinX, gpsGuide.pinZ);
        const bx = Math.max(11, Math.min(W - 11, gx));
        const by = Math.max(11, Math.min(H - 11, gy));
        minimapCtx.fillStyle = 'rgba(192, 132, 252, 0.35)';
        minimapCtx.beginPath(); minimapCtx.arc(bx, by, 10, 0, Math.PI * 2); minimapCtx.fill();
        minimapCtx.strokeStyle = '#c084fc'; minimapCtx.lineWidth = 2;
        minimapCtx.beginPath(); minimapCtx.arc(bx, by, 6, 0, Math.PI * 2); minimapCtx.stroke();
        minimapCtx.fillStyle = '#fef08a';
        minimapCtx.beginPath(); minimapCtx.arc(bx, by, 2.8, 0, Math.PI * 2); minimapCtx.fill();

        if (!race.active && mapDistBadge) {
          mapDistBadge.classList.add('visible');
          mapDistBadge.textContent = `${Math.round(Math.hypot(gpsGuide.pinX - px, gpsGuide.pinZ - pz))} m`;
        }
      } else if (!race.active && mapDistBadge) {
        mapDistBadge.classList.remove('visible');
      }

      // Live full-map refresh if open
      if (fullMapModal && fullMapModal.classList.contains('visible')) renderFullMap();

      // Update ALL 4 live GTA V micro bars (Health, Armor, O2, Stamina)
      if (mmHpFill) mmHpFill.style.width = isDrowned ? '0%' : `${Math.round(health)}%`;
      if (mmArFill) mmArFill.style.width = `${Math.round(armor)}%`;
      if (mmO2Fill) mmO2Fill.style.width = `${Math.round(oxygen)}%`;
      if (mmStFill) mmStFill.style.width = `${Math.round(stamina)}%`;
      if (mmO2Bar) mmO2Bar.classList.toggle('low', oxygen < 25);
      if (mmStBar) mmStBar.classList.toggle('low', isExhausted);
    }


    // =========================================================================
    // 10. SELF-CONTAINED MULTIPLAYER (Free Mode + Locked Character Rooms)
    //     1 unit = 1 meter • Human-vs-human collision • Jack & Ride requests
    //     Drowned vehicle sink -> vanish -> respawn at original spawn point
    // =========================================================================
    const DEFAULT_WS_URL = 'wss://gta-live.onrender.com'; // Replace with your live Render wss:// URL
    const HUMAN_RADIUS = 0.38; // meters (average shoulder half-width)

    function respawnVehicleAtOrigin(v) {
      if (!v) return;
      v.group.position.set(v.spawnX, v.spawnY, v.spawnZ);
      v.group.rotation.set(0, v.spawnYaw, 0);
      v.speed = 0;
      v.latVel = 0;
      v.pitch = 0;
      v.roll = 0;
      v.engineDead = false;
      v.sunk = false;
      v.sinkDepth = 0;
      v.sunkTimer = 0;
      v.waterDamage = 0;
      v.vanished = false;
      v.vanishTimer = 0;
      if (v.type === 'air') { v.vertVel = 0; v.altitude = 0; v.rotorRPM = 0; }
      v.group.visible = true;
    }

    const modeOverlay = document.getElementById('modeOverlay');
    const onlineSetup = document.getElementById('onlineSetup');
    const btnFreeMode = document.getElementById('btnFreeMode');
    const btnShowOnline = document.getElementById('btnShowOnline');
    const btnMpAutoJoin = document.getElementById('btnMpAutoJoin');
    const btnMpSearchJoin = document.getElementById('btnMpSearchJoin');
    const btnMpCreateRoom = document.getElementById('btnMpCreateRoom');
    const mpNameInput = document.getElementById('mpNameInput');
    const mpServerInput = document.getElementById('mpServerInput');
    const mpRoomInput = document.getElementById('mpRoomInput');
    const mpErrText = document.getElementById('mpErrText');
    const mpBtn = document.getElementById('mpBtn');
    const mpBtnTxt = document.getElementById('mpBtnTxt');
    const mpPanel = document.getElementById('mpPanel');
    const mppCode = document.getElementById('mppCode');
    const mppStat = document.getElementById('mppStat');
    const mppCopyBtn = document.getElementById('mppCopyBtn');
    const mppLeaveBtn = document.getElementById('mppLeaveBtn');
    const vehBtnAlt = document.getElementById('vehBtnAlt');
    const ridePrompt = document.getElementById('ridePrompt');
    const ridePromptMsg = document.getElementById('ridePromptMsg');
    const rpYesBtn = document.getElementById('rpYesBtn');
    const rpNoBtn = document.getElementById('rpNoBtn');

    if (mpServerInput) {
      mpServerInput.value = localStorage.getItem('gtav_ws_url') || DEFAULT_WS_URL;
    }
    if (mpNameInput) {
      mpNameInput.value = localStorage.getItem('gtav_mp_name') || '';
    }

    let pendingRideReq = null;
    let selectedMpChar = 'franklin';

    document.querySelectorAll('.mp-char-pick').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedMpChar = btn.dataset.mpChar || 'franklin';
        document.querySelectorAll('.mp-char-pick').forEach((b) => {
          b.classList.toggle('selected', b === btn);
        });
      });
    });

    function drawNameSpriteCanvas(c, text, hp = 100) {
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = 'rgba(10, 18, 32, 0.78)';
      g.beginPath();
      g.roundRect(10, 6, 236, 56, 18);
      g.fill();
      g.font = 'bold 23px -apple-system, sans-serif';
      g.fillStyle = '#f8fafc';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText((text || 'Player').slice(0, 14), 128, 26);
      // Mini HP bar below name
      const hpClamped = Math.max(0, Math.min(100, hp));
      g.fillStyle = 'rgba(255, 255, 255, 0.18)';
      g.fillRect(36, 44, 184, 9);
      g.fillStyle = hpClamped > 55 ? '#22c55e' : (hpClamped > 25 ? '#f59e0b' : '#ef4444');
      g.fillRect(36, 44, (184 * hpClamped) / 100, 9);
    }

    function makeNameSprite(text, hp = 100) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 68;
      drawNameSpriteCanvas(c, text, hp);
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(1.65, 0.44, 1);
      sp.position.y = 2.22;
      sp.userData = { canvas: c, tex, lastHp: Math.round(hp), name: text };
      return sp;
    }

    const remoteMeshes = new Map(); // id -> { group, mixer, actions, curAnim, charKey, loading }

    function createRemotePlaceholder(colorHex) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.32, 1.12, 6, 12),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 })
      );
      body.position.y = 0.91;
      g.add(body);
      return g;
    }

    function ensureRemoteVisual(p) {
      const wantKeyPre = CHAR_SPECS[p.c] ? p.c : 'franklin';
      if (remoteMeshes.has(p.id)) {
        const existing = remoteMeshes.get(p.id);
        if (existing.charKey === wantKeyPre || existing.loading) return existing;
        // Character mismatch detected -> rebuild visual to match EXACT chosen character!
        removeRemoteVisual(p.id);
      }
      const group = new THREE.Group();
      const colorMap = { franklin: 0x22c55e, trevor: 0xf97316, michael: 0x38bdf8 };
      const placeholder = createRemotePlaceholder(colorMap[p.c] || 0x38bdf8);
      group.add(placeholder);
      const nameSp = makeNameSprite(p.n, p.hp ?? 100);
      group.add(nameSp);
      group.position.set(p.x, p.y, p.z);
      scene.add(group);
      const entry = { group, placeholder, nameSp, rig: null, mixer: null, actions: null, curAnim: null, charKey: p.c, loading: false };
      remoteMeshes.set(p.id, entry);

      // Lazy-load the matching rig using SkeletonUtils.clone (CRITICAL for SkinnedMesh visibility!)
      const wantKey = CHAR_SPECS[p.c] ? p.c : 'franklin';
      entry.loading = true;
      loadCharacterSlot(wantKey).then((slot) => {
        if (!remoteMeshes.has(p.id)) return;
        const clone = SkeletonUtils.clone(slot.root);
        clone.visible = true;
        clone.position.set(0, 0, 0);
        clone.rotation.set(0, 0, 0);
        clone.traverse((o) => {
          if (o.isMesh) {
            o.visible = true;
            o.castShadow = false;
            o.receiveShadow = false;
            o.frustumCulled = false; // never vanish when camera orbits
          }
        });
        const rMixer = new THREE.AnimationMixer(clone);
        const refPelvis = (charSlots.franklin && charSlots.franklin.pelvisLen) ? charSlots.franklin.pelvisLen : slot.pelvisLen;
        const rActions = bindSharedClips(rMixer, slot.pelvisLen / Math.max(refPelvis, 0.001));
        group.remove(placeholder);
        group.add(clone);
        entry.rig = clone;
        entry.mixer = rMixer;
        entry.actions = rActions;
        entry.charKey = wantKey;
        const startAnim = (p.a && rActions[p.a]) ? p.a : 'idle';
        if (rActions[startAnim]) { rActions[startAnim].play(); entry.curAnim = startAnim; }
        rMixer.update(0.0);
      }).catch((err) => {
        console.warn('Remote rig fallback kept:', err && err.message ? err.message : err);
      }).finally(() => { entry.loading = false; });

      return entry;
    }

    function removeRemoteVisual(id) {
      const entry = remoteMeshes.get(id);
      if (!entry) return;
      scene.remove(entry.group);
      remoteMeshes.delete(id);
    }

    const mp = {
      ws: null,
      myId: null,
      roomId: null,
      connected: false,
      modeChosen: false,
      charLocked: false,
      sendTimer: null,
      passengerVehIdx: -1,
      hitFlash: 0,
      lastHitByCarAt: 0,
      lastCarDealtMap: new Map(),
      pvpRace: { active: false, oppId: null, oppName: '', stake: 200, x: 0, z: 0, radius: 7.5 },
      remotePlayers: new Map(),
      remoteVehicles: new Map(),
      rules: { humanRadius: HUMAN_RADIUS, humanHeight: 1.83, jackMaxDist: 3.8, jackMaxVert: 2.5, jackMaxSpeed: 3.5, rideReqMaxDist: 6.0 },

      send(obj) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify(obj));
        }
      },

      setCharLock(locked) {
        this.charLocked = locked;
        if (charBtn) charBtn.classList.toggle('locked', locked);
      },

      disconnect(backToFree = false) {
        if (this.sendTimer) { clearInterval(this.sendTimer); this.sendTimer = null; }
        if (this.ws) { const old = this.ws; this.ws = null; try { old.close(); } catch (_) {} }
        for (const id of Array.from(remoteMeshes.keys())) removeRemoteVisual(id);
        this.remotePlayers.clear();
        this.remoteVehicles.clear();
        this.connected = false;
        this.myId = null;
        this.roomId = null;
        this.passengerVehIdx = -1;
        pendingRideReq = null;
        pendingPvpReq = null;
        this.pvpRace = { active: false, oppId: null, oppName: '', stake: 200, x: 0, z: 0, radius: 7.5 };
        if (ridePrompt) ridePrompt.classList.remove('visible');
        document.getElementById('idleWarnBanner')?.classList.remove('visible');
        document.getElementById('pvpRacePrompt')?.classList.remove('visible');
        document.getElementById('playerActionMenu')?.classList.remove('visible');
        if (!activeVehicle) {
          player.visible = true;
          document.body.classList.remove('driving', 'flying');
        }
        if (backToFree) {
          this.setCharLock(false);
          if (mpBtn) mpBtn.classList.remove('online');
          if (mpBtnTxt) mpBtnTxt.textContent = 'MP';
          if (mpPanel) mpPanel.classList.remove('visible');
        }
      },

      updateRoomUI() {
        const count = this.remotePlayers.size + 1;
        if (this.connected) {
          if (mpBtn) mpBtn.classList.add('online');
          if (mpBtnTxt) mpBtnTxt.textContent = `${count}/5`;
          if (mppCode) mppCode.textContent = this.roomId || '--------';
          if (mppStat) mppStat.textContent = `${count}/5 players • ${CHAR_SPECS[activeCharKey].name}`;
          const plEl = document.getElementById('mppPlayers');
          if (plEl) {
            plEl.innerHTML = '';
            for (const p of this.remotePlayers.values()) {
              const row = document.createElement('div');
              row.className = 'mpp-prow';
              const lbl = document.createElement('span');
              lbl.textContent = `${p.n || 'Player'} (${Math.round(p.hp ?? 100)} HP)`;
              const rb = document.createElement('button');
              rb.type = 'button';
              rb.textContent = 'Race $200';
              rb.addEventListener('click', () => {
                if (mpPanel) mpPanel.classList.remove('visible');
                this.challengePlayer(p.id, p.n);
              });
              row.append(lbl, rb);
              plEl.appendChild(row);
            }
          }
        }
      },

      isVehicleOccupiedByOther(vehIdx) {
        const v = this.remoteVehicles.get(vehIdx);
        return Boolean(v && v.d && v.d !== this.myId);
      },

      canJackVehicle(vehIdx, px, py, pz) {
        const v = this.remoteVehicles.get(vehIdx);
        if (!v || !v.d || v.d === this.myId) return false;
        return (
          Math.hypot(px - v.x, pz - v.z) <= this.rules.jackMaxDist &&
          Math.abs(py - v.y) <= this.rules.jackMaxVert &&
          Math.abs(v.spd || 0) <= this.rules.jackMaxSpeed
        );
      },

      resolveHumanCollisions(px, pz, py) {
        let rx = px, rz = pz, hit = false, hnx = 0, hnz = 0;
        const myH = CHAR_SPECS[activeCharKey]?.height || 1.83;
        for (const p of this.remotePlayers.values()) {
          if (p.v >= 0 || p.dead) continue;
          const pr = p.r || HUMAN_RADIUS;
          const ph = p.h || 1.83;
          if (!(py < p.y + ph && p.y < py + myH)) continue;
          const dx = rx - p.x, dz = rz - p.z;
          const minD = HUMAN_RADIUS + pr;
          const d2 = dx * dx + dz * dz;
          if (d2 < minD * minD) {
            const d = Math.sqrt(d2) || 0.0001;
            const nx = dx / d, nz = dz / d;
            const push = minD - d;
            rx += nx * push; rz += nz * push;
            hnx += nx; hnz += nz;
            hit = true;
          }
        }
        if (hit) {
          const l = Math.hypot(hnx, hnz) || 1;
          hnx /= l; hnz /= l;
        }
        return [rx, rz, hit, hnx, hnz];
      },

      async connect({ room = '', create = false } = {}) {
        const rawUrl = (mpServerInput ? mpServerInput.value : DEFAULT_WS_URL).trim();
        if (!rawUrl) {
          if (mpErrText) mpErrText.textContent = 'Paste your live wss://...onrender.com URL first';
          return;
        }
        let wsUrl;
        try {
          let normalized = rawUrl;
          if (normalized.startsWith('https://')) normalized = 'wss://' + normalized.slice(8);
          else if (normalized.startsWith('http://')) normalized = 'ws://' + normalized.slice(7);
          const u = new URL(normalized);
          if (room.trim()) u.searchParams.set('room', room.trim());
          if (create) u.searchParams.set('create', '1');
          if (selectedMpChar && CHAR_SPECS[selectedMpChar]) u.searchParams.set('char', selectedMpChar);
          const nm = (mpNameInput ? mpNameInput.value : '').trim();
          if (nm) {
            u.searchParams.set('name', nm);
            localStorage.setItem('gtav_mp_name', nm);
          }
          localStorage.setItem('gtav_ws_url', normalized);
          wsUrl = u.toString();
        } catch {
          if (mpErrText) mpErrText.textContent = 'Invalid server URL';
          return;
        }

        if (mpErrText) mpErrText.textContent = 'Connecting…';
        // Apply & lock the chosen character BEFORE entering the room
        if (selectedMpChar !== activeCharKey) {
          try { await loadCharacterSlot(selectedMpChar); applyActiveCharacter(selectedMpChar); } catch (_) {}
        }

        this.disconnect(false);
        const socket = new WebSocket(wsUrl);
        this.ws = socket;

        socket.onopen = () => {
          this.sendTimer = setInterval(() => {
            if (pageHidden || !this.connected || this.ws !== socket) return;
            const mySpec = CHAR_SPECS[activeCharKey];
            const vehId = activeVehicle ? activeVehicle.vehIdx : this.passengerVehIdx;
            const payload = {
              t: 'u',
              x: player.position.x,
              y: player.position.y,
              z: player.position.z,
              vx: vel.x,
              vy: 0,
              vz: vel.z,
              yaw: player.rotation.y,
              r: HUMAN_RADIUS,
              h: mySpec ? mySpec.height : 1.83,
              c: activeCharKey,
              a: currentName || 'idle',
              v: vehId,
              hp: Math.round(health),
              dead: isDrowned ? 1 : 0,
            };
            if (activeVehicle) {
              const av = activeVehicle;
              payload.vs = {
                x: av.group.position.x,
                y: av.group.position.y,
                z: av.group.position.z,
                rx: av.group.rotation.x,
                ry: av.group.rotation.y,
                rz: av.group.rotation.z,
                vx: Math.sin(av.group.rotation.y) * (av.speed || 0),
                vy: av.vertVel || 0,
                vz: Math.cos(av.group.rotation.y) * (av.speed || 0),
                spd: av.speed,
                dead: av.engineDead ? 1 : 0,
                sunk: av.sunk ? 1 : 0,
                rpm: av.rotorRPM || 0,
                ms: (av.id === 'jeep' || av.id === 'heli') ? 4 : 2,
              };
            }
            this.send(payload);
          }, 50);
        };

        socket.onmessage = (evt) => {
          let m;
          try { m = JSON.parse(evt.data); } catch { return; }
          if (m.t === 'err') {
            if (mpErrText) mpErrText.textContent = m.msg || 'Room error';
            showToast(m.msg || 'Room error', 'red');
            return;
          }
          if (m.t === 'idle_warn') {
            const iw = document.getElementById('idleWarnBanner');
            if (iw) {
              iw.textContent = `Room inactive — move within ${m.secsLeft}s to keep it open`;
              iw.classList.add('visible');
            }
            return;
          }
          if (m.t === 'idle_cancel') {
            const iw = document.getElementById('idleWarnBanner');
            if (iw) iw.classList.remove('visible');
            return;
          }
          if (m.t === 'init') {
            this.myId = m.id;
            this.roomId = m.roomId;
            this.connected = true;
            this.modeChosen = true;
            if (m.rules) this.rules = { ...this.rules, ...m.rules };
            this.setCharLock(true);
            for (const p of (m.players || [])) {
              if (p.id === this.myId) continue;
              p.tx = p.x; p.ty = p.y; p.tz = p.z; p.tyaw = p.yaw;
              this.remotePlayers.set(p.id, p);
              ensureRemoteVisual(p);
            }
            for (const v of (m.vehicles || [])) this.remoteVehicles.set(v.id, v);
            if (modeOverlay) modeOverlay.classList.remove('visible');
            if (mpErrText) mpErrText.textContent = '';
            this.send({
              t: 'u', x: player.position.x, y: player.position.y, z: player.position.z,
              vx: 0, vy: 0, vz: 0, yaw: player.rotation.y, r: HUMAN_RADIUS,
              h: CHAR_SPECS[activeCharKey]?.height || 1.83, c: activeCharKey,
              a: currentName || 'idle', v: -1, hp: Math.round(health), dead: isDrowned ? 1 : 0,
            });
            this.updateRoomUI();
            showToast(`Joined room ${this.roomId}`, 'gold');
            return;
          }
          if (m.t === 'join' && m.p && m.p.id !== this.myId) {
            m.p.tx = m.p.x; m.p.ty = m.p.y; m.p.tz = m.p.z; m.p.tyaw = m.p.yaw;
            this.remotePlayers.set(m.p.id, m.p);
            ensureRemoteVisual(m.p);
            this.updateRoomUI();
            showToast(`${m.p.n} joined`, '');
            return;
          }
          if (m.t === 'leave') {
            if (this.pvpRace.active && this.pvpRace.oppId === m.id) {
              this.winPvpRace('Opponent left — You win!');
            }
            this.remotePlayers.delete(m.id);
            removeRemoteVisual(m.id);
            this.updateRoomUI();
            return;
          }
          if (m.t === 'b') {
            for (const p of (m.p || [])) {
              if (p.id === this.myId) continue;
              const cur = this.remotePlayers.get(p.id);
              if (!cur) {
                p.tx = p.x; p.ty = p.y; p.tz = p.z; p.tyaw = p.yaw;
                this.remotePlayers.set(p.id, p);
                ensureRemoteVisual(p);
              } else {
                cur.tx = p.x; cur.ty = p.y; cur.tz = p.z; cur.tyaw = p.yaw;
                cur.c = p.c; cur.a = p.a; cur.v = p.v; cur.s = p.s; cur.dead = p.dead; cur.hp = p.hp ?? 100;
                cur.r = p.r || HUMAN_RADIUS; cur.h = p.h || 1.83;
              }
            }
            const _snapNow = performance.now();
            for (const v of (m.v || [])) {
              const prev = this.remoteVehicles.get(v.id);
              const snaps = (prev && prev._snaps) ? prev._snaps : [];
              snaps.push({
                t: _snapNow, x: v.x, y: v.y, z: v.z,
                rx: v.rx || 0, ry: v.ry || 0, rz: v.rz || 0,
                vx: v.vx || 0, vy: v.vy || 0, vz: v.vz || 0, spd: v.spd || 0
              });
              while (snaps.length > 8) snaps.shift();
              v._snaps = snaps;
              v._snappedInit = prev ? prev._snappedInit : false;
              this.remoteVehicles.set(v.id, v);
            }
            return;
          }
          if (m.t === 'v_lock') {
            const cur = this.remoteVehicles.get(m.v) || { id: m.v };
            cur.d = m.d; cur.ps = m.ps || [];
            this.remoteVehicles.set(m.v, cur);
            return;
          }
          if (m.t === 'v_deny') {
            if (activeVehicle && activeVehicle.vehIdx === m.v) {
              exitVehicle(true);
            }
            showToast(m.msg || 'Action denied', 'red');
            return;
          }
          if (m.t === 'v_jacked' && m.newDriver === this.myId) {
            const v = vehicles[m.v];
            if (v) enterVehicle(v, true);
            showToast('Took the vehicle!', 'gold');
            return;
          }
          if (m.t === 'v_ejected') {
            if (activeVehicle) exitVehicle(true);
            else if (this.passengerVehIdx >= 0) exitVehicle(true);
            if (m.pos) {
              player.position.set(m.pos.x, getSandHeightJS(m.pos.x, m.pos.z), m.pos.z);
            }
            showToast(m.reason === 'jacked' ? 'Pulled out of vehicle!' : 'Dropped off', 'red');
            return;
          }
          if (m.t === 'ride_req') {
            pendingRideReq = m;
            if (ridePromptMsg) ridePromptMsg.textContent = `${m.name || 'A player'} wants a ride`;
            if (ridePrompt) ridePrompt.classList.add('visible');
            return;
          }
          if (m.t === 'ride_res') {
            if (m.ok) {
              if (isDrowned) {
                this.send({ t: 'v_exit' });
                return;
              }
              this.passengerVehIdx = m.v;
              pendingRideReq = null;
              if (ridePrompt) ridePrompt.classList.remove('visible');
              vehBtn.classList.add('visible', 'in-veh');
              vehBtn.textContent = 'Exit Ride';
              if (vehBtnAlt) vehBtnAlt.classList.remove('visible');
              showToast('Ride accepted!', 'gold');
            } else {
              showToast(m.msg || 'Ride declined', 'red');
            }
            return;
          }
          if (m.t === 'v_promoted') {
            const v = vehicles[m.v];
            this.passengerVehIdx = -1;
            if (v && !isDrowned) {
              if (typeof m.spd === 'number') v.speed = m.spd;
              enterVehicle(v, true, true);
              showToast("Driver left — you're driving now!", 'gold');
            }
            return;
          }
          if (m.t === 'ev') {
            const d = m.d || {};
            if (m.k === 'dmg' && !isDrowned) {
              this.applyLocalDamage(Number(d.amt) || 15, d.src || 'hit', d.nx || 0, d.nz || 0);
            } else if (m.k === 'pvp_race_req') {
              pendingPvpReq = { from: m.from, name: d.name || 'Player', x: d.x, z: d.z, stake: d.stake || 200 };
              const msgEl = document.getElementById('pvpRacePromptMsg');
              const prEl = document.getElementById('pvpRacePrompt');
              if (msgEl) msgEl.textContent = `${pendingPvpReq.name} challenged you to a $${pendingPvpReq.stake} race!`;
              if (prEl) prEl.classList.add('visible');
            } else if (m.k === 'pvp_race_res') {
              if (d.ok) {
                this.startPvpRace(m.from, d.name || 'Opponent', d.x, d.z, d.stake || 200);
              } else {
                showToast('Race challenge declined', 'red');
              }
            } else if (m.k === 'pvp_race_win' && this.pvpRace.active && this.pvpRace.oppId === m.from) {
              this.endPvpRace('Opponent finished first!', false);
            } else if (m.k === 'pvp_race_forfeit' && this.pvpRace.active && this.pvpRace.oppId === m.from) {
              this.winPvpRace(d.reason ? `${d.reason} — You win!` : 'Opponent left race — You win!');
            }
          }
        };

        socket.onclose = () => {
          if (this.ws === socket) {
            this.disconnect(true);
            showToast('Disconnected from room', 'red');
          }
        };
        socket.onerror = () => {
          if (mpErrText) mpErrText.textContent = 'Could not reach server';
        };
      },

      tick(dt) {
        if (!this.connected) return;
        const k = 1 - Math.exp(-dt * 12);

        // Entity Interpolation Buffer (~100 ms in the past) + Quaternion.slerp() (silky-smooth 60-144 FPS!)
        const renderTime = performance.now() - 100;
        const kvPos = 1 - Math.exp(-dt * 15);
        const qA = this._qA || (this._qA = new THREE.Quaternion());
        const qB = this._qB || (this._qB = new THREE.Quaternion());
        const eTmp = this._eTmp || (this._eTmp = new THREE.Euler());
        const vTarget = this._vTarget || (this._vTarget = new THREE.Vector3());
        for (const [vid, rv] of this.remoteVehicles) {
          const v = vehicles[vid];
          if (!v || !v.loaded || v.vanished || v === activeVehicle) continue;
          const isDrivenByOther = Boolean(rv.d && rv.d !== this.myId);
          const srvX = rv.x ?? v.group.position.x;
          const srvY = rv.y ?? v.group.position.y;
          const srvZ = rv.z ?? v.group.position.z;
          const srvSpd = Number(rv.spd) || 0;
          const jumpDist2 = (srvX - v.group.position.x) ** 2 + (srvZ - v.group.position.z) ** 2;
          if (!rv._snappedInit || jumpDist2 > 144) {
            rv._snappedInit = true;
            v.group.position.set(srvX, srvY, srvZ);
            v.group.rotation.set(rv.rx || 0, rv.ry || 0, rv.rz || 0);
            v.speed = srvSpd;
            v.engineDead = Boolean(rv.dead);
            v.sunk = Boolean(rv.sunk);
            if (v.type === 'air') v.rotorRPM = rv.rpm || 0;
            continue;
          }
          const snaps = rv._snaps;
          if (isDrivenByOther && snaps && snaps.length >= 2) {
            // Find snapshotA <= renderTime <= snapshotB
            let sA = snaps[0], sB = snaps[snaps.length - 1];
            for (let i = 0; i < snaps.length - 1; i++) {
              if (snaps[i].t <= renderTime && snaps[i + 1].t >= renderTime) {
                sA = snaps[i]; sB = snaps[i + 1]; break;
              }
            }
            if (renderTime >= sB.t) {
              // Brief packet delay -> gentle dead-reckoning along real vx/vy/vz (clamped <= 0.15s)
              const ext = Math.min(0.15, (renderTime - sB.t) / 1000);
              vTarget.set(sB.x + sB.vx * ext, sB.y + sB.vy * ext, sB.z + sB.vz * ext);
              eTmp.set(sB.rx, sB.ry, sB.rz);
              qB.setFromEuler(eTmp);
            } else {
              const span = Math.max(1, sB.t - sA.t);
              const f = THREE.MathUtils.clamp((renderTime - sA.t) / span, 0, 1);
              vTarget.set(
                THREE.MathUtils.lerp(sA.x, sB.x, f),
                THREE.MathUtils.lerp(sA.y, sB.y, f),
                THREE.MathUtils.lerp(sA.z, sB.z, f)
              );
              eTmp.set(sA.rx, sA.ry, sA.rz); qA.setFromEuler(eTmp);
              eTmp.set(sB.rx, sB.ry, sB.rz); qB.setFromEuler(eTmp);
              qB.slerp(qA, 1 - f);
            }
            v.group.position.lerp(vTarget, kvPos);
            v.group.quaternion.slerp(qB, kvPos);
          } else if (jumpDist2 > 0.04 || Math.abs(srvY - v.group.position.y) > 0.04 || isDrivenByOther) {
            vTarget.set(srvX, srvY, srvZ);
            eTmp.set(rv.rx || 0, rv.ry || 0, rv.rz || 0);
            qB.setFromEuler(eTmp);
            v.group.position.lerp(vTarget, kvPos);
            v.group.quaternion.slerp(qB, kvPos);
          }
          v.speed = srvSpd;
          v.engineDead = Boolean(rv.dead);
          v.sunk = Boolean(rv.sunk);
          if (v.type === 'air') v.rotorRPM = rv.rpm || 0;
        }

        // If riding as a passenger, lock cleanly to the passenger seat offset & follow camera
        if (this.passengerVehIdx >= 0) {
          const pv = vehicles[this.passengerVehIdx];
          if (pv && !pv.vanished) {
            player.visible = !pv.hideDriver;
            _tmpQuat.setFromEuler(pv.group.rotation);
            const pOff = (pv.id === 'atv')
              ? _pOffVec.set(0, 0.05, -0.58)
              : (pv.id === 'jetski' ? _pOffVec.set(0, 0.14, -0.68) : _pOffVec.set(0, 0, 0));
            _tmpSeat.copy(pv.seatOffset || _zeroVec).add(pOff).applyQuaternion(_tmpQuat);
            player.position.copy(pv.group.position).add(_tmpSeat);
            player.rotation.copy(pv.group.rotation);
            if (!pv.hideDriver && pv.anim && actions[pv.anim] && currentName !== pv.anim) {
              playAnim(pv.anim, 0.12, 'loop', 1.0);
            }
            if (orbitPointerId === null) {
              const tYaw = pv.group.rotation.y + Math.PI;
              let cd = tYaw - camYaw;
              while (cd > Math.PI) cd -= Math.PI * 2;
              while (cd < -Math.PI) cd += Math.PI * 2;
              camYaw += cd * (1 - Math.exp(-dt * 3.5));
            }
          } else {
            exitVehicle(false);
          }
        }

        // Smoothly interpolate & animate remote players
        for (const [id, p] of this.remotePlayers) {
          if (Math.hypot(p.tx - p.x, p.tz - p.z) > 40) {
            p.x = p.tx; p.y = p.ty; p.z = p.tz;
          } else {
            p.x += (p.tx - p.x) * k;
            p.y += (p.ty - p.y) * k;
            p.z += (p.tz - p.z) * k;
          }
          let dy = p.tyaw - p.yaw;
          while (dy > Math.PI) dy -= Math.PI * 2;
          while (dy < -Math.PI) dy += Math.PI * 2;
          p.yaw += dy * k;

          let vis = remoteMeshes.get(id);
          if (!vis || (p.c && CHAR_SPECS[p.c] && vis.charKey !== p.c && !vis.loading)) {
            vis = ensureRemoteVisual({ id, ...p });
          }
          if (!vis) continue;
          const rvMesh = (p.v >= 0) ? vehicles[p.v] : null;
          const hiddenInCar = Boolean(rvMesh && rvMesh.hideDriver);
          vis.group.visible = !hiddenInCar;
          if (rvMesh && !hiddenInCar) {
            _tmpQuat.setFromEuler(rvMesh.group.rotation);
            const rOff = (p.s >= 1)
              ? (rvMesh.id === 'atv' ? _pOffVec.set(0, 0.05, -0.58) : (rvMesh.id === 'jetski' ? _pOffVec.set(0, 0.14, -0.68) : _pOffVec.set(0, 0, 0)))
              : _pOffVec.set(0, 0, 0);
            _tmpSeat.copy(rvMesh.seatOffset || _zeroVec).add(rOff).applyQuaternion(_tmpQuat);
            vis.group.position.copy(rvMesh.group.position).add(_tmpSeat);
            vis.group.rotation.copy(rvMesh.group.rotation);
          } else {
            vis.group.position.set(p.x, p.y, p.z);
            vis.group.rotation.set(0, p.yaw, 0);
          }

          if (vis.nameSp && vis.nameSp.userData) {
            const curHp = Math.round(p.hp ?? 100);
            if (vis.nameSp.userData.lastHp !== curHp) {
              drawNameSpriteCanvas(vis.nameSp.userData.canvas, p.n || vis.nameSp.userData.name, curHp);
              vis.nameSp.userData.tex.needsUpdate = true;
              vis.nameSp.userData.lastHp = curHp;
            }
          }
          if (vis.mixer) {
            if (vis.actions && p.a && vis.actions[p.a] && vis.curAnim !== p.a) {
              const prev = vis.actions[vis.curAnim];
              const next = vis.actions[p.a];
              if (prev) prev.fadeOut(0.15);
              next.reset().fadeIn(0.15).play();
              vis.curAnim = p.a;
            }
            vis.mixer.update(dt);
          }
        }

        // Driving vehicle hits remote player -> realistic speed-based damage!
        if (activeVehicle && !isDrowned && Math.abs(activeVehicle.speed) > 2.2) {
          const av = activeVehicle;
          const nowMs = performance.now();
          const hitR = Math.max(av.halfW, av.halfL) + 0.55;
          for (const [id, p] of this.remotePlayers) {
            if (p.v >= 0 || p.dead) continue;
            const d = Math.hypot(p.x - av.group.position.x, p.z - av.group.position.z);
            if (d <= hitR && Math.abs(p.y - av.group.position.y) < 2.2) {
              const last = this.lastCarDealtMap.get(id) || 0;
              if (nowMs - last > 650) {
                this.lastCarDealtMap.set(id, nowMs);
                const spd = Math.abs(av.speed);
                const dmg = Math.min(100, Math.max(12, Math.round(spd * 5.8)));
                const len = d || 1;
                this.send({ t: 'ev', k: 'dmg', d: { to: id, amt: dmg, src: 'car', nx: (p.x - av.group.position.x) / len, nz: (p.z - av.group.position.z) / len } });
              }
            }
          }
        }

        // Check active PvP race checkpoint
        if (this.pvpRace.active) {
          const rx = activeVehicle ? activeVehicle.group.position.x : player.position.x;
          const rz = activeVehicle ? activeVehicle.group.position.z : player.position.z;
          const d = Math.hypot(rx - this.pvpRace.x, rz - this.pvpRace.z);
          if (d <= this.pvpRace.radius) {
            this.send({ t: 'ev', k: 'pvp_race_win', d: { to: this.pvpRace.oppId } });
            this.winPvpRace('You finished first!');
          }
        }
      },

      lastDamageAt: 0,
      applyLocalDamage(amt, src, nx = 0, nz = 0) {
        if (isDrowned) return;
        this.lastDamageAt = performance.now();
        health = Math.max(0, health - amt);
        this.hitFlash = 0.72;
        if (!activeVehicle && this.passengerVehIdx < 0 && (nx || nz)) {
          vel.x += nx * (src === 'car' ? 9.5 : 4.0);
          vel.z += nz * (src === 'car' ? 9.5 : 4.0);
        }
        const deadNow = health <= 0.1;
        if (deadNow) health = 0;
        // Push exact new HP to server IMMEDIATELY so attacker's HP bar drops with zero lag!
        if (this.connected) {
          this.send({
            t: 'u', x: player.position.x, y: player.position.y, z: player.position.z,
            vx: vel.x, vy: 0, vz: vel.z, yaw: player.rotation.y, r: HUMAN_RADIUS,
            h: CHAR_SPECS[activeCharKey]?.height || 1.83, c: activeCharKey,
            a: currentName || 'idle', v: activeVehicle ? activeVehicle.vehIdx : this.passengerVehIdx,
            hp: Math.round(health), dead: deadNow ? 1 : 0,
          });
        }
        if (src === 'punch') playOneShot('punchHit', 0.92, 0.95 + Math.random() * 0.1);
        showToast(src === 'car' ? `Hit by vehicle (-${Math.round(amt)} HP)` : `Punched (-${Math.round(amt)} HP)`, 'red');
        if (deadNow) {
          triggerWasted(src === 'car' ? 'Run over' : 'Knocked out');
        }
      },

      checkPunchHit() {
        const fx = Math.sin(player.rotation.y);
        const fz = Math.cos(player.rotation.y);
        let bestId = null, bestP = null, bestD = 999, bestDx = 0, bestDz = 0;
        for (const [id, p] of this.remotePlayers) {
          if (p.v >= 0 || p.dead) continue;
          const dxI = p.x - player.position.x, dzI = p.z - player.position.z;
          const dI = Math.hypot(dxI, dzI);
          const dxT = (p.tx ?? p.x) - player.position.x, dzT = (p.tz ?? p.z) - player.position.z;
          const dT = Math.hypot(dxT, dzT);
          const d = Math.min(dI, dT);
          const dx = dT < dI ? dxT : dxI;
          const dz = dT < dI ? dzT : dzI;
          if (d <= 2.65 && Math.abs(p.y - player.position.y) < 1.8) {
            const dot = (dx * fx + dz * fz) / (d || 1);
            if (dot > -0.15 && d < bestD) {
              bestD = d; bestId = id; bestP = p; bestDx = dx; bestDz = dz;
            }
          }
        }
        if (bestId && bestP) {
          const len = bestD || 1;
          // Sync punch impact SFX strictly to fist-contact frame (~120ms) — ONLY plays when hit connects!
          setTimeout(() => { playOneShot('punchHit', 0.94, 0.94 + Math.random() * 0.14); }, 120);
          this.send({ t: 'ev', k: 'dmg', d: { to: bestId, amt: 20, src: 'punch', nx: bestDx / len, nz: bestDz / len } });
          const estHp = Math.max(0, Math.round((bestP.hp ?? 100) - 20));
          showToast(estHp <= 0 ? 'KO! Wasted!' : `Hit! -20 HP (${estHp} left)`, 'gold');
        }
      },

      challengePlayer(toId, toName) {
        if (!this.connected) return;
        if (this.pvpRace.active) { showToast('Already in a PvP race', 'red'); return; }
        const targetZ = Math.max(-340, Math.min(60, player.position.z + (Math.random() < 0.5 ? -95 : 95)));
        const targetX = getShoreXJS(targetZ) - (10 + Math.random() * 18);
        this.pendingChallenge = { to: toId, name: toName, x: targetX, z: targetZ, stake: 200 };
        this.send({ t: 'ev', k: 'pvp_race_req', d: { to: toId, name: (mpNameInput?.value || 'Player').trim(), x: targetX, z: targetZ, stake: 200 } });
        showToast(`Race challenge sent to ${toName || 'player'}`, 'gold');
      },

      startPvpRace(oppId, oppName, tx, tz, stake = 200) {
        this.pvpRace = { active: true, oppId, oppName, stake, x: tx, z: tz, radius: 7.5 };
        const gy = getSandHeightJS(tx, tz);
        const wy = Math.max(-0.22, env.tideShiftInland * 0.048);
        cpBeamMat.color.setHex(0xfacc15);
        cpRingMat.color.setHex(0xfde047);
        cpRing.scale.setScalar(5.2);
        cpGroup.position.set(tx, Math.max(gy, wy), tz);
        cpGroup.visible = true;
        showToast(`Race vs ${oppName} started! Prize: $${stake}`, 'gold');
      },

      winPvpRace(msg) {
        const prize = this.pvpRace.stake || 200;
        playerCash += prize;
        localStorage.setItem('gtav_coastal_cash', String(playerCash));
        if (mapCashBadge) mapCashBadge.textContent = `$${playerCash.toLocaleString()}`;
        this.endPvpRace(`${msg} +$${prize}`, true);
      },

      forfeitPvpRace(reason) {
        if (!this.pvpRace.active) return;
        this.send({ t: 'ev', k: 'pvp_race_forfeit', d: { to: this.pvpRace.oppId, reason } });
        this.endPvpRace(`${reason} — Race forfeited`, false);
      },

      endPvpRace(msg, won) {
        this.pvpRace.active = false;
        this.pvpRace.oppId = null;
        if (!race.active) cpGroup.visible = false;
        showToast(msg, won ? 'gold' : 'red');
      },
    };


    const _zeroVec = new THREE.Vector3(0, 0, 0);
    const _pOffVec = new THREE.Vector3(0, 0, 0);
    const _tapProj = new THREE.Vector3();
    let pendingPvpReq = null;
    let selectedRemoteId = null;
    let downX = 0, downY = 0;

    canvas.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; }, { passive: true });
    canvas.addEventListener('pointerup', (e) => {
      if (!mp.connected || Math.hypot(e.clientX - downX, e.clientY - downY) > 10) return;
      for (const [id, p] of mp.remotePlayers) {
        _tapProj.set(p.x, p.y + 1.85, p.z).project(camera);
        if (_tapProj.z > -1 && _tapProj.z < 1) {
          const sx = (_tapProj.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-_tapProj.y * 0.5 + 0.5) * window.innerHeight;
          if (Math.hypot(e.clientX - sx, e.clientY - sy) < 42) {
            selectedRemoteId = id;
            const pam = document.getElementById('playerActionMenu');
            const pn = document.getElementById('pamName');
            const ph = document.getElementById('pamHp');
            if (pn) pn.textContent = p.n || 'Player';
            if (ph) ph.textContent = `HP ${Math.round(p.hp ?? 100)}/100`;
            if (pam) pam.classList.add('visible');
            break;
          }
        }
      }
    }, { passive: true });

    const pamRaceBtn = document.getElementById('pamRaceBtn');
    const pamCloseBtn = document.getElementById('pamCloseBtn');
    const pvpYesBtn = document.getElementById('pvpYesBtn');
    const pvpNoBtn = document.getElementById('pvpNoBtn');
    if (pamCloseBtn) pamCloseBtn.addEventListener('click', () => document.getElementById('playerActionMenu')?.classList.remove('visible'));
    if (pamRaceBtn) {
      pamRaceBtn.addEventListener('click', () => {
        const p = mp.remotePlayers.get(selectedRemoteId);
        document.getElementById('playerActionMenu')?.classList.remove('visible');
        if (p) mp.challengePlayer(p.id, p.n);
      });
    }
    if (pvpYesBtn) {
      pvpYesBtn.addEventListener('click', () => {
        document.getElementById('pvpRacePrompt')?.classList.remove('visible');
        if (pendingPvpReq) {
          mp.send({ t: 'ev', k: 'pvp_race_res', d: { to: pendingPvpReq.from, ok: true, name: (mpNameInput?.value || 'Player').trim(), x: pendingPvpReq.x, z: pendingPvpReq.z, stake: pendingPvpReq.stake } });
          mp.startPvpRace(pendingPvpReq.from, pendingPvpReq.name, pendingPvpReq.x, pendingPvpReq.z, pendingPvpReq.stake);
          pendingPvpReq = null;
        }
      });
    }
    if (pvpNoBtn) {
      pvpNoBtn.addEventListener('click', () => {
        document.getElementById('pvpRacePrompt')?.classList.remove('visible');
        if (pendingPvpReq) {
          mp.send({ t: 'ev', k: 'pvp_race_res', d: { to: pendingPvpReq.from, ok: false } });
          pendingPvpReq = null;
        }
      });
    }

    function openModeOverlay() {
      if (modeOverlay) modeOverlay.classList.add('visible');
    }

    if (btnFreeMode) {
      btnFreeMode.addEventListener('click', () => {
        mp.modeChosen = true;
        mp.disconnect(true);
        if (modeOverlay) modeOverlay.classList.remove('visible');
      });
    }
    if (btnShowOnline) {
      btnShowOnline.addEventListener('click', () => {
        if (onlineSetup) onlineSetup.classList.toggle('visible');
      });
    }
    if (btnMpAutoJoin) btnMpAutoJoin.addEventListener('click', () => mp.connect({ room: '' }));
    if (btnMpSearchJoin) {
      btnMpSearchJoin.addEventListener('click', () => {
        const code = (mpRoomInput ? mpRoomInput.value : '').trim();
        if (!code) { if (mpErrText) mpErrText.textContent = 'Enter a room code to search'; return; }
        mp.connect({ room: code });
      });
    }
    if (btnMpCreateRoom) {
      btnMpCreateRoom.addEventListener('click', () => {
        const code = (mpRoomInput ? mpRoomInput.value : '').trim();
        mp.connect({ room: code, create: true });
      });
    }
    if (mpBtn) {
      mpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (mp.connected) {
          if (mpPanel) mpPanel.classList.toggle('visible');
        } else {
          if (onlineSetup) onlineSetup.classList.add('visible');
          openModeOverlay();
        }
      });
    }
    if (mppCopyBtn) {
      mppCopyBtn.addEventListener('click', async () => {
        if (!mp.roomId) return;
        try { await navigator.clipboard.writeText(mp.roomId); showToast(`Copied ${mp.roomId}`, 'gold'); }
        catch { showToast(`Room: ${mp.roomId}`, 'gold'); }
      });
    }
    if (mppLeaveBtn) {
      mppLeaveBtn.addEventListener('click', () => {
        if (mp.pvpRace.active) mp.forfeitPvpRace('Left room');
        mp.disconnect(true);
        showToast('Switched to Free Mode', '');
      });
    }
    let lastRideReqAt = 0;
    if (vehBtnAlt) {
      vehBtnAlt.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        const nowMs = performance.now();
        if (nowMs - lastRideReqAt < 2500) return;
        if (nearbyVehicle && mp.connected) {
          lastRideReqAt = nowMs;
          mp.send({ t: 'ride_req', v: nearbyVehicle.vehIdx });
          showToast('Ride request sent…', '');
        }
      });
    }
    if (rpYesBtn) {
      rpYesBtn.addEventListener('click', () => {
        if (pendingRideReq) mp.send({ t: 'ride_res', v: pendingRideReq.v, to: pendingRideReq.from, ok: true });
        pendingRideReq = null;
        if (ridePrompt) ridePrompt.classList.remove('visible');
      });
    }
    if (rpNoBtn) {
      rpNoBtn.addEventListener('click', () => {
        if (pendingRideReq) mp.send({ t: 'ride_res', v: pendingRideReq.v, to: pendingRideReq.from, ok: false });
        pendingRideReq = null;
        if (ridePrompt) ridePrompt.classList.remove('visible');
      });
    }
    window.addEventListener('beforeunload', () => { if (mp.pvpRace.active) mp.forfeitPvpRace('Disconnected'); mp.disconnect(false); });

    animate();
  </script>
</body>
</html>