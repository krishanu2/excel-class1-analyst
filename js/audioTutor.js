/* =========================================================
   js/audioTutor.js
   Dual-Hero Voice Classroom — Reed Richards + Canon Marvel Cast
   Uses HeroCast per-character voice pitch/rate & Web Speech API
   ========================================================= */

(function (global) {
  'use strict';

  const state = {
    lines: [],
    idx: -1,
    playing: false,
    rate: 1.03,
    onUpdate: null,
    timer: null,
  };

  function emit() {
    if (typeof state.onUpdate === 'function') {
      state.onUpdate({
        playing: state.playing,
        idx: state.idx,
        line: state.idx >= 0 ? state.lines[state.idx] : null,
      });
    }
  }

  function stop() {
    state.playing = false;
    state.idx = -1;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    emit();
  }

  function speakAt(idx) {
    if (!state.playing || idx >= state.lines.length) {
      stop();
      return;
    }
    state.idx = idx;
    emit();
    const line = state.lines[idx];
    const hero = (global.HeroCast && HeroCast.HEROES && HeroCast.HEROES[line.speaker]) || null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(line.text);
        u.rate = hero && hero.voice ? hero.voice.rate : state.rate;
        u.pitch = hero && hero.voice ? hero.voice.pitch : 1.0;
        const voices = (window.speechSynthesis.getVoices() || []).filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
        if (voices.length >= 2) u.voice = line.speaker === 'reed' ? voices[0] : voices[1];
        else if (voices.length === 1) u.voice = voices[0];
        u.onend = () => { if (state.playing) speakAt(idx + 1); };
        u.onerror = () => {
          const ms = Math.max(2200, Math.min(5500, line.text.length * 46));
          state.timer = setTimeout(() => speakAt(idx + 1), ms);
        };
        window.speechSynthesis.speak(u);
        return;
      } catch (_) {}
    }

    const ms = Math.max(2200, Math.min(5500, line.text.length * 46));
    state.timer = setTimeout(() => speakAt(idx + 1), ms);
  }

  function toggleCompact(lines, onUpdate) {
    if (state.playing) {
      stop();
      return;
    }
    state.lines = lines || [];
    state.onUpdate = onUpdate || null;
    if (!state.lines.length) return;
    state.playing = true;
    speakAt(0);
  }

  function isPlaying() {
    return state.playing;
  }

  global.AudioTutor = {
    toggleCompact,
    stop,
    isPlaying,
  };
})(typeof window !== 'undefined' ? window : globalThis);
