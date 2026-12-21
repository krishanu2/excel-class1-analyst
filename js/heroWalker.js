/* =========================================================
   js/heroWalker.js
   Persistent Live Helicarrier Hero Patrol Deck (#hero-stage-root)
   Full-body walking, talking, click-to-walk & tap-to-talk
   Marvel characters powered by Web Speech API + CSS stride!
   ========================================================= */

(function (global) {
  'use strict';

  const BACKUP_IDS = ['ironman', 'spiderman', 'strange', 'hawkeye', 'cap', 'hulk', 'thor', 'widow', 'panther'];
  const BURSTS = ['BAM!', 'POW!', 'ZAP!', 'BOOM!', 'YES!'];

  const deck = {
    collapsed: false,
    scene: 'world',
    backupIdx: 0,
    clueIdx: 0,
    actors: [
      { id: 'fury', x: 16, targetX: 24, facing: 'right', walking: false, talking: false, cheering: false, mood: 'idle', bubble: '', burst: '', lineIdx: 0 },
      { id: 'ironman', x: 46, targetX: 46, facing: 'right', walking: false, talking: false, cheering: false, mood: 'idle', bubble: '', burst: '', lineIdx: 0 },
      { id: 'spiderman', x: 78, targetX: 74, facing: 'left', walking: false, talking: false, cheering: false, mood: 'idle', bubble: '', burst: '', lineIdx: 0 },
    ],
    timerId: null,
  };

  function getActor(id) {
    return deck.actors.find((a) => a.id === id) || null;
  }

  function speak(heroId, text, onDone) {
    const hero = (global.HeroCast && HeroCast.HEROES[heroId]) || null;
    const muted = global.SoundFX ? SoundFX.isMuted() : false;
    if (muted || typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
      setTimeout(() => { if (onDone) onDone(); }, Math.min(3400, Math.max(1800, text.length * 42)));
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (hero && hero.voice) {
        u.pitch = hero.voice.pitch;
        u.rate = hero.voice.rate;
      }
      u.onend = () => { if (onDone) onDone(); };
      u.onerror = () => { if (onDone) onDone(); };
      window.speechSynthesis.speak(u);
      // Safety fallback in case browser skips onend
      setTimeout(() => { if (onDone) onDone(); }, 5500);
    } catch (_) {
      setTimeout(() => { if (onDone) onDone(); }, 2200);
    }
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderDeck() {
    const root = typeof document !== 'undefined' ? document.getElementById('hero-stage-root') : null;
    if (!root || !global.HeroCast) return;

    if (deck.collapsed) {
      const lead = deck.actors[1] || deck.actors[0];
      root.innerHTML = `
        <div class="hw-dock hw-collapsed">
          <button class="btn btn-teal btn-sm" onclick="HeroWalker.toggleDeck()">
            Show Squad Patrol (${HeroCast.HEROES[lead.id].name} &amp; Fury)
          </button>
        </div>
      `;
      return;
    }

    const active = deck.actors[1] || deck.actors[0];
    root.innerHTML = `
      <div class="hw-dock">
        <div class="hw-header">
          <div class="hw-title">
            <span class="hw-live-dot"></span>
            <strong>HELICARRIER PATROL DECK</strong>
            <span class="hw-hint">&bull; Tap any hero to talk &bull; Click deck to walk!</span>
          </div>
          <div class="hw-controls">
            <button class="hw-btn" onclick="HeroWalker.talkNow()">Talk!</button>
            <button class="hw-btn hw-btn-blue" onclick="HeroWalker.summonBackup()">Call Avenger!</button>
            ${deck.scene === 'exam'
              ? `<button class="hw-btn hw-btn-doom" onclick="HeroWalker.tapHero('doom')">Taunt Doom!</button>`
              : `<button class="hw-btn hw-btn-doom" onclick="HeroWalker.dropClue()">Intel Clue!</button>`}
            <button class="hw-btn" onclick="HeroWalker.toggleDeck()" title="Minimize deck">&minus;</button>
          </div>
        </div>
        <div class="hw-runway" onclick="HeroWalker.onRunwayClick(event)">
          ${deck.actors.map((a) => {
            const h = HeroCast.HEROES[a.id] || HeroCast.HEROES.fury;
            const cls = [
              'hw-actor',
              a.walking ? 'is-walking' : '',
              a.talking ? 'is-talking' : '',
              a.cheering ? 'is-cheering' : '',
              a.id === 'doom' ? 'is-doom' : '',
            ].filter(Boolean).join(' ');
            return `
              <div class="${cls}" style="left:${a.x}%;" onclick="event.stopPropagation(); HeroWalker.tapHero('${a.id}')" title="Tap ${esc(h.name)}!">
                ${a.bubble ? `<div class="hw-bubble ${a.id === 'doom' ? 'doom-bubble' : ''}"><strong>${esc(h.short)}:</strong> ${esc(a.bubble)}</div>` : ''}
                ${a.burst ? `<div class="hw-burst">${esc(a.burst)}</div>` : ''}
                ${HeroCast.renderFullBody(a.id, { mood: a.mood, facing: a.facing })}
                <span class="hw-name-tag">${esc(h.short)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function startActorWalk(actor, targetX) {
    const clamped = Math.max(8, Math.min(88, Math.round(targetX)));
    if (Math.abs(clamped - actor.x) < 2) return;
    actor.facing = clamped >= actor.x ? 'right' : 'left';
    actor.targetX = clamped;
    actor.x = clamped;
    actor.walking = true;
    renderDeck();
    setTimeout(() => {
      actor.walking = false;
      renderDeck();
    }, 1150);
  }

  function tick() {
    if (deck.collapsed) return;
    const idx = Math.floor(Math.random() * deck.actors.length);
    const a = deck.actors[idx];
    if (!a || a.talking || a.cheering) return;
    const ranges = [[8, 30], [34, 60], [66, 88]];
    const [lo, hi] = ranges[idx] || [10, 86];
    const nextX = lo + Math.random() * (hi - lo);
    startActorWalk(a, nextX);
  }

  function talkActor(actor, customLine, mood = 'idle', burst = '', autoSpeak = true) {
    if (!actor || !global.HeroCast) return;
    const h = HeroCast.HEROES[actor.id] || HeroCast.HEROES.fury;
    const line = customLine || h.lines[actor.lineIdx % h.lines.length];
    actor.lineIdx = (actor.lineIdx + 1) % h.lines.length;
    actor.talking = true;
    actor.mood = mood;
    actor.bubble = line;
    actor.burst = burst;
    actor.cheering = mood === 'cheer';
    renderDeck();

    const clearTalk = () => {
      actor.talking = false;
      actor.cheering = false;
      actor.burst = '';
      actor.mood = 'idle';
      renderDeck();
    };
    const clearBubble = () => {
      if (actor.bubble === line) {
        actor.bubble = '';
        renderDeck();
      }
    };

    if (autoSpeak) {
      let done = false;
      speak(actor.id, line, () => {
        if (done) return;
        done = true;
        clearTalk();
      });
    } else {
      setTimeout(clearTalk, 1900);
    }
    setTimeout(clearBubble, 4800);
  }

  function tapHero(heroId) {
    let actor = getActor(heroId);
    if (!actor && heroId && global.HeroCast && HeroCast.HEROES[heroId]) {
      actor = deck.actors[1];
      actor.id = heroId;
    }
    if (!actor) actor = deck.actors[0];
    if (global.SoundFX) {
      if (actor.id === 'doom') SoundFX.doomZap();
      else SoundFX.coin();
    }
    const burst = actor.id === 'doom' ? 'DOOM!' : BURSTS[Math.floor(Math.random() * BURSTS.length)];
    talkActor(actor, null, actor.id === 'doom' ? 'idle' : 'cheer', burst, true);
  }

  function walkToClick(pct) {
    const walker = deck.actors[0];
    if (!walker) return;
    if (global.SoundFX) SoundFX.step();
    startActorWalk(walker, pct);
    if (!walker.talking) {
      talkActor(walker, 'On my way, recruit!', 'idle', '', false);
    }
  }

  function onRunwayClick(e) {
    if (!e || !e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    walkToClick(pct);
  }

  function summonBackup() {
    deck.backupIdx = (deck.backupIdx + 1) % BACKUP_IDS.length;
    const nextId = BACKUP_IDS[deck.backupIdx];
    const slot = deck.actors[1];
    slot.id = nextId;
    slot.x = 6;
    slot.facing = 'right';
    renderDeck();
    if (global.SoundFX) SoundFX.coin();
    startActorWalk(slot, 46);
    talkActor(slot, `${HeroCast.HEROES[nextId].name} reporting for duty!`, 'cheer', 'ASSEMBLE!', true);
  }

  function talkNow() {
    const slot = deck.actors[1] || deck.actors[0];
    tapHero(slot.id);
  }

  function dropClue() {
    if (!global.HeroCast || !HeroCast.DOOM_CLUES || !HeroCast.DOOM_CLUES.length) return;
    const clue = HeroCast.DOOM_CLUES[deck.clueIdx % HeroCast.DOOM_CLUES.length];
    deck.clueIdx = (deck.clueIdx + 1) % HeroCast.DOOM_CLUES.length;
    if (global.SoundFX) SoundFX.doomZap();
    talkActor(deck.actors[0], `${clue.title}: ${clue.text}`, 'think', 'CLUE!', true);
  }

  function setScene(scene, heroId) {
    const prevScene = deck.scene;
    deck.scene = scene || 'world';
    if (deck.scene === 'exam') {
      deck.actors[2].id = 'doom';
      deck.actors[2].facing = 'left';
      if (prevScene !== 'exam') {
        talkActor(deck.actors[2], 'AT LAST! You followed every clue to the Final Exam — I AM DOCTOR DOOM!', 'idle', 'DOOM!', true);
      }
    } else {
      if (deck.actors[2].id === 'doom') {
        deck.actors[2].id = (heroId === 'spiderman' ? 'thor' : 'spiderman');
        deck.actors[2].bubble = '';
        deck.actors[2].burst = '';
        deck.actors[2].mood = 'idle';
      }
      if (heroId && heroId !== 'doom' && heroId !== 'shadow' && global.HeroCast && HeroCast.HEROES[heroId]) {
        const slot = deck.actors[1];
        if (slot.id !== heroId) {
          slot.id = heroId;
          slot.facing = 'right';
          slot.mood = 'idle';
          slot.bubble = '';
        }
      }
    }
    renderDeck();
  }

  function react(heroId, mood, line, autoSpeak = true) {
    const targetId = heroId || deck.actors[1].id;
    let actor = getActor(targetId);
    if (!actor && global.HeroCast && HeroCast.HEROES[targetId]) {
      actor = deck.actors[1];
      actor.id = targetId;
    }
    if (!actor) actor = deck.actors[0];
    const burst = mood === 'cheer' ? 'BOOM!' : '';
    talkActor(actor, line, mood || 'idle', burst, autoSpeak);
    if (mood === 'cheer' && actor.id !== 'doom') {
      if (deck.scene === 'exam') {
        const doom = getActor('doom');
        if (doom) {
          doom.bubble = 'NOOO! My Doom-Grid!';
          doom.mood = 'think';
          setTimeout(() => {
            doom.bubble = '';
            doom.mood = 'idle';
            renderDeck();
          }, 3800);
        }
      } else {
        const fury = getActor('fury');
        if (fury && fury !== actor) {
          fury.bubble = 'Another clue toward the Final Exam Boss!';
          fury.mood = 'idle';
          setTimeout(() => {
            fury.bubble = '';
            renderDeck();
          }, 3800);
        }
      }
    }
  }

  function toggleDeck() {
    deck.collapsed = !deck.collapsed;
    renderDeck();
  }

  function getState() {
    return deck;
  }

  function init() {
    renderDeck();
    if (!deck.timerId && typeof window !== 'undefined') {
      deck.timerId = setInterval(tick, 3200);
    }
  }

  function speakLine(heroId, text) {
    speak(heroId, text, null);
  }

  global.HeroWalker = {
    init,
    setScene,
    react,
    tapHero,
    walkToClick,
    onRunwayClick,
    summonBackup,
    talkNow,
    dropClue,
    speakLine,
    toggleDeck,
    getState,
  };
})(typeof window !== 'undefined' ? window : globalThis);
