/* =========================================================
   js/heroWalker.js
   Sleek 3D Floating Companion Dock (ZERO 2D stick figures!)
   Gives one clear, friendly context tip + voice audio without
   cluttering the screen.
   ========================================================= */

(function (global) {
  'use strict';

  const st = {
    heroId: 'reed',
    mood: 'idle',
    context: 'world',
    message: 'Click the big green Start button to begin Lesson 1!',
    clueIdx: 0,
    collapsed: false,
    timer: null,
  };

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function speakLine(heroId, text) {
    if (global.SoundFX && typeof SoundFX.isEnabled === 'function' && !SoundFX.isEnabled()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const h = global.HeroCast ? HeroCast.getHero(heroId) : null;
      const u = new SpeechSynthesisUtterance(String(text || ''));
      u.pitch = h && h.voice ? h.voice.pitch : 1.0;
      u.rate = h && h.voice ? h.voice.rate : 1.02;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function render() {
    const root = typeof document !== 'undefined' ? document.getElementById('hero-stage-root') : null;
    if (!root || !global.HeroCast) return;
    const h = HeroCast.getHero(st.heroId);
    const isBoss = st.context === 'exam';

    if (st.collapsed) {
      root.innerHTML = `
        <button class="guide-orb-min" onclick="HeroWalker.toggleDock()" title="Open Hero Guide">
          ${HeroCast.renderAvatar(h.id, { size: 46, mood: st.mood })}
          <span>Ask ${esc(h.short)}</span>
        </button>
      `;
      return;
    }

    root.innerHTML = `
      <aside class="guide-dock-3d ${isBoss ? 'boss-dock' : ''}" aria-label="3D Hero Guide">
        <button class="guide-dock-avatar" onclick="HeroWalker.poke()" title="Tap to hear ${esc(h.name)}!">
          ${HeroCast.renderAvatar(h.id, { size: 54, mood: st.mood })}
        </button>
        <div class="guide-dock-body">
          <div class="guide-dock-top">
            <strong>${esc(h.name)}</strong>
            <div class="guide-dock-btns">
              <button class="gd-btn" onclick="HeroWalker.dropClue()">${isBoss ? 'Taunt Doom' : 'Clue'}</button>
              <button class="gd-btn" onclick="HeroWalker.toggleDock()" title="Minimize">&times;</button>
            </div>
          </div>
          <p class="guide-dock-msg">${esc(st.message)}</p>
        </div>
      </aside>
    `;
  }

  function toggleDock() {
    st.collapsed = !st.collapsed;
    render();
  }

  function setContext(view, heroId) {
    st.context = view || 'world';
    if (view === 'exam') {
      st.heroId = 'doom';
      st.mood = 'idle';
      st.message = 'Doctor Doom: "Defeat my 100-Mark Final Exam — or tap Reed’s Hint if you need help!"';
    } else if (view === 'stage') {
      st.heroId = heroId || 'reed';
      st.mood = 'idle';
      st.message = 'Follow the 3 steps at the top: 1. Play the Toy → 2. Snap Blocks → 3. Run Formula!';
    } else if (view === 'soon') {
      st.heroId = 'shuri';
      st.mood = 'idle';
      st.message = 'Master Excel in 2 days first — SQL, Power BI & Tableau unlock next!';
    } else {
      st.heroId = heroId || 'sam';
      st.mood = 'idle';
      st.message = 'Tap the big Start button — or pick any of the 5 3D Realm Islands below!';
    }
    render();
  }

  function react(heroId, mood, text, speak) {
    if (heroId && global.HeroCast && HeroCast.HEROES[heroId]) st.heroId = heroId;
    st.mood = mood || 'cheer';
    if (text) st.message = text;
    if (speak && text) speakLine(st.heroId, text);
    render();
    if (st.timer) clearTimeout(st.timer);
    st.timer = setTimeout(() => { st.mood = 'idle'; render(); }, 2200);
  }

  function poke() {
    if (global.SoundFX) SoundFX.pop();
    const h = global.HeroCast ? HeroCast.getHero(st.heroId) : null;
    const lines = (h && h.lines && h.lines.length) ? h.lines : [st.message];
    const line = lines[Math.floor(Math.random() * lines.length)];
    react(st.heroId, 'cheer', line, true);
  }

  function dropClue() {
    if (st.context === 'exam') {
      if (global.SoundFX) SoundFX.doomZap();
      react('doom', 'cheer', 'DOOM: "My Battleworld Exam tests every Excel superpower you learned!"', true);
      return;
    }
    if (!global.HeroCast || !HeroCast.DOOM_CLUES) return;
    const clue = HeroCast.DOOM_CLUES[st.clueIdx % HeroCast.DOOM_CLUES.length];
    st.clueIdx += 1;
    if (global.SoundFX) SoundFX.coin();
    react('reed', 'think', `${clue.title}: ${clue.text}`, true);
  }

  function summonBackup() {
    const order = (global.HeroCast && HeroCast.SQUAD_ORDER) || ['reed', 'sam', 'loki'];
    const idx = (order.indexOf(st.heroId) + 1) % order.length;
    const nextId = order[idx];
    const h = global.HeroCast ? HeroCast.getHero(nextId) : null;
    if (global.SoundFX) SoundFX.pop();
    react(nextId, 'cheer', `${h ? h.name : nextId} reporting for duty! ${h ? h.quote : ''}`, true);
  }

  function init() {
    st.heroId = 'sam';
    st.mood = 'idle';
    st.message = 'Welcome! Tap the big green Start button to begin Lesson 1!';
    render();
  }

  global.HeroWalker = {
    init,
    setContext,
    setScene: setContext,
    react,
    poke,
    dropClue,
    summonBackup,
    toggleDock,
    speakLine,
    walkToClick() {}, // no-op for backwards compatibility
    getState: () => st,
  };
})(typeof window !== 'undefined' ? window : globalThis);
