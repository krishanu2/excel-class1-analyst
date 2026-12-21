/* =========================================================
   js/soundFX.js
   Playful Synthesized Web Audio Sound Effects (Zero MP3s!)
   Pop, Snap, Coin Chime, Level-Up Fanfare & Gentle Boop
   ========================================================= */

(function (global) {
  'use strict';

  let ctx = null;
  let muted = false;

  function getCtx() {
    if (muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (_) {}
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function pop() {
    tone(520, 0.09, 'triangle', 0.14, 0);
    tone(740, 0.07, 'sine', 0.1, 0.03);
  }

  function snap() {
    tone(440, 0.08, 'triangle', 0.12, 0);
    tone(660, 0.1, 'sine', 0.12, 0.04);
  }

  function coin() {
    tone(988, 0.11, 'sine', 0.13, 0);
    tone(1318, 0.22, 'sine', 0.14, 0.09);
  }

  function fanfare() {
    tone(523.25, 0.14, 'triangle', 0.14, 0);
    tone(659.25, 0.14, 'triangle', 0.14, 0.1);
    tone(783.99, 0.16, 'triangle', 0.15, 0.2);
    tone(1046.5, 0.36, 'sine', 0.16, 0.32);
  }

  function boop() {
    tone(260, 0.14, 'sine', 0.1, 0);
    tone(210, 0.18, 'sine', 0.09, 0.09);
  }

  function step() {
    tone(190, 0.04, 'triangle', 0.05, 0);
  }

  function doomZap() {
    tone(160, 0.12, 'sawtooth', 0.08, 0);
    tone(115, 0.18, 'sawtooth', 0.07, 0.08);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  function isMuted() { return muted; }

  global.SoundFX = { pop, snap, coin, fanfare, boop, step, doomZap, toggleMute, isMuted };
})(typeof window !== 'undefined' ? window : globalThis);
