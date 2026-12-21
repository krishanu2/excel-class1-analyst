/* =========================================================
   js/storyMode.js
   AVENGERS: EXCEL INITIATIVE — Story-Mode Cutscenes & Tour
   1) Cinematic 3-panel Opening Story (first visit + replay)
   2) 6-Stop Interactive Spotlight Controls Tour
   3) 5 Chapter Intro & Stone-Unlock Story Cutscenes
   4) Dramatic Final Exam Boss Reveal Cutscene
   ========================================================= */

(function (global) {
  'use strict';

  const SEEN_KEY = 'excel_story_seen_v1';

  const s = {
    mode: null,       // null | 'cutscene' | 'tour'
    cutsceneType: '', // 'intro' | 'chapter' | 'clear' | 'boss'
    scenes: [],
    sceneIdx: 0,
    tourIdx: 0,
    highlightedEl: null,
    chapterNum: 1,
    bossRevealed: false,
  };

  function getName() {
    const n = (global.App && typeof App.getStudentName === 'function') ? App.getStudentName() : 'Super Analyst';
    return String(n || 'Recruit').trim() || 'Recruit';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speakHero(heroId, text) {
    if (global.HeroWalker && typeof HeroWalker.speakLine === 'function') {
      HeroWalker.speakLine(heroId, text);
    }
  }

  function clearHighlight() {
    if (s.highlightedEl && s.highlightedEl.classList) {
      s.highlightedEl.classList.remove('tour-highlight');
    }
    s.highlightedEl = null;
  }

  function getIntroScenes() {
    const name = getName();
    return [
      {
        tag: 'ACT 1 • HELICARRIER BRIDGE',
        title: 'Welcome Aboard, Recruit!',
        heroes: [{ id: 'fury', mood: 'idle', facing: 'right' }],
        speaker: 'fury',
        speakerName: 'Director Nick Fury',
        text: `Welcome to the S.H.I.E.L.D. Helicarrier! Last night, a mysterious masked hacker broke into Avengers HQ and scrambled ALL our mission spreadsheets!`,
        ctaNext: 'Assemble the Heroes →',
      },
      {
        tag: 'ACT 2 • HEROES ASSEMBLE',
        title: 'Enter Your Hero Codename!',
        heroes: [
          { id: 'ironman', mood: 'idle', facing: 'right' },
          { id: 'spiderman', mood: 'cheer', facing: 'left' },
        ],
        speaker: 'spiderman',
        speakerName: 'Spider-Man & Iron Man',
        text: `Iron Man found broken price locks in Stark Tower, and my spider-sense spotted glowing EMERALD SPARKS on the floor! Tell us your Hero Codename so we can brief you:`,
        askName: true,
        ctaNext: 'Briefing & Controls →',
      },
      {
        tag: 'ACT 3 • HOW YOUR MISSION WORKS',
        title: `Suit Up, ${name}!`,
        heroes: [
          { id: 'fury', mood: 'cheer', facing: 'right' },
          { id: 'cap', mood: 'idle', facing: 'left' },
        ],
        speaker: 'fury',
        speakerName: 'Director Nick Fury',
        text: `Your 2-day mission: collect 5 Infinity Data Stones across 5 Chapters. Every single skill takes 3 easy steps: (1) Play a Toy Gadget, (2) Snap the Formula Magnets, (3) Fire it on the Live Excel Grid. Follow the 5 clues to unmask the Mystery Final Exam Boss!`,
        isIntroEnd: true,
      },
    ];
  }

  const CHAPTER_STORIES = {
    1: [
      {
        tag: 'CHAPTER 1 • STARK TOWER VAULT',
        title: 'The Leaking Tax Vault!',
        heroes: [{ id: 'ironman', mood: 'think', facing: 'right' }, { id: 'fury', mood: 'idle', facing: 'left' }],
        speaker: 'ironman', speakerName: 'Iron Man',
        text: 'Someone unlocked our Tax Rate shelf and filled our toy logs with messy underscores and duplicate cities! Help me, Black Widow, Cap, and Hulk lock it down!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #1: Emerald Sparks',
        heroes: [{ id: 'ironman', mood: 'idle', facing: 'right' }, { id: 'widow', mood: 'think', facing: 'left' }],
        speaker: 'widow', speakerName: 'Black Widow',
        text: 'Wait — look at the vault floor! Whoever broke in left crackling EMERALD GREEN sparks behind. Master all 4 missions to secure the Lock Stone!',
      },
    ],
    2: [
      {
        tag: 'CHAPTER 2 • QUEENS SLICER LAB',
        title: 'Scrambled Secret Codes!',
        heroes: [{ id: 'spiderman', mood: 'idle', facing: 'right' }, { id: 'thor', mood: 'cheer', facing: 'left' }],
        speaker: 'spiderman', speakerName: 'Spider-Man',
        text: 'Whoa! Our shipping codes and coin totals are all tangled up! Let us web-slice them with RIGHT, glue them with CONCAT, share AVERAGE coins, and hop dates!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #2: The Green Cloak',
        heroes: [{ id: 'spiderman', mood: 'think', facing: 'right' }, { id: 'cap', mood: 'idle', facing: 'left' }],
        speaker: 'spiderman', speakerName: 'Spider-Man',
        text: 'My spider-sense just tingled — I spotted a heavy DARK GREEN CLOAK vanishing right outside the Slicer Lab! Who wears a dark green cloak?!',
      },
    ],
    3: [
      {
        tag: 'CHAPTER 3 • SANCTUM LOGIC CORE',
        title: 'Portal of Logic!',
        heroes: [{ id: 'strange', mood: 'idle', facing: 'right' }, { id: 'hulk', mood: 'cheer', facing: 'left' }],
        speaker: 'strange', speakerName: 'Doctor Strange',
        text: 'Dangerous #DIV/0! crashes are tearing open the Sanctum! Together with Thor, Black Panther, and Hulk, we will forge SUMIFS, IFS, AND, and IFERROR shields!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #3: Latverian Magic',
        heroes: [{ id: 'strange', mood: 'think', facing: 'right' }, { id: 'panther', mood: 'idle', facing: 'left' }],
        speaker: 'strange', speakerName: 'Doctor Strange',
        text: 'This is not ordinary hacking — I sense ancient sorcery mixed with tech from a kingdom called LATVERIA!',
      },
    ],
    4: [
      {
        tag: 'CHAPTER 4 • AVENGERS RADAR TOWER',
        title: 'Track Every Hidden Clue!',
        heroes: [{ id: 'hawkeye', mood: 'idle', facing: 'right' }, { id: 'panther', mood: 'idle', facing: 'left' }],
        speaker: 'hawkeye', speakerName: 'Hawkeye',
        text: 'The villain hid our secret item IDs on the LEFT side of the table! With VLOOKUP, HLOOKUP, XLOOKUP, and INDEX+MATCH, we never miss a single row!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #4: The Iron Mask',
        heroes: [{ id: 'hawkeye', mood: 'think', facing: 'right' }, { id: 'widow', mood: 'idle', facing: 'left' }],
        speaker: 'hawkeye', speakerName: 'Hawkeye',
        text: 'Got a visual on the radar! A shiny METAL FACEPLATE is watching the Final Exam gates right now!',
      },
    ],
    5: [
      {
        tag: 'CHAPTER 5 • HELICARRIER COMMAND',
        title: 'Command 10,000 Mission Logs!',
        heroes: [{ id: 'cap', mood: 'idle', facing: 'right' }, { id: 'ironman', mood: 'cheer', facing: 'left' }],
        speaker: 'cap', speakerName: 'Captain America',
        text: 'This is it, soldier! One final push with Pivot Buckets, Profit Margin %, Power Query Washing Machine, and Goal Seek reverse math!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #5: Final Warning!',
        heroes: [{ id: 'cap', mood: 'think', facing: 'right' }, { id: 'fury', mood: 'idle', facing: 'left' }],
        speaker: 'cap', speakerName: 'Captain America',
        text: 'Green hood, Latverian magic, steel mask… Fury, whoever sabotaged Avengers HQ is waiting behind the 100-Mark Final Exam doors!',
      },
    ],
  };

  const TOUR_STOPS = [
    {
      selector: '.play-nav',
      step: 1,
      title: 'Your 4 Helicarrier Decks',
      text: 'Jump anytime between Hero Map (all 5 chapters), Gadget Lab (interactive Pivot/ETL toys), Final Exam (100-mark boss fight), and Phase 2 (SQL, Power BI & Tableau coming soon)!',
    },
    {
      selector: '.coin-hud',
      step: 2,
      title: 'Gold Coins & Voice Controls',
      text: 'Earn Gold Coins for every gadget, magnet puzzle, and Excel formula you solve! Tap Sound On/Off anytime to mute or unmute sound effects and hero voices.',
    },
    {
      selector: '.trophy-panel',
      step: 3,
      title: 'Infinity Data Stone Vault',
      text: 'Watch your progress bar grow to 20/20! Clearing all 4 missions in any chapter lights up its glowing 3D Stone medallion — tap any slot to jump right to that chapter.',
    },
    {
      selector: '.adventure-board',
      step: 4,
      title: 'Day 1 & Day 2 Hero Map',
      text: 'Tap any HQ Island on the map to switch chapters! Notice the shadowy "??? Final Exam" island — collect clues across all 5 chapters to unmask who is hiding there.',
    },
    {
      selector: '.chapter-spotlight',
      step: 5,
      title: '4 Focused Missions + Clue Strip',
      text: 'We only show 4 big Mission Cards at once so it is easy and fun to read! Plus, tap "Watch Chapter Story" or "Hear Clue" right inside each chapter.',
    },
    {
      selector: '.hw-dock',
      step: 6,
      title: 'Live Walking Patrol Deck!',
      text: 'Click ANY spot on the deck floor to walk Nick Fury there! Tap any character to make them jump and talk out loud, press "Call Avenger!" to swap heroes, or tap "Intel Clue!" for a hint.',
      isLast: true,
    },
  ];

  function renderOverlay() {
    const root = typeof document !== 'undefined' ? document.getElementById('story-overlay-root') : null;
    if (!root) return;

    if (!s.mode) {
      clearHighlight();
      root.innerHTML = '';
      return;
    }

    if (s.mode === 'cutscene') {
      clearHighlight();
      const sc = s.scenes[s.sceneIdx];
      if (!sc) { skip(); return; }
      const isLast = s.sceneIdx >= s.scenes.length - 1;
      const name = getName();
      root.innerHTML = `
        <div class="story-backdrop" role="dialog" aria-modal="true" aria-label="${esc(sc.title)}">
          <div class="story-modal ${s.cutsceneType === 'boss' ? 'boss-modal' : ''}">
            <div class="story-modal-top">
              <span class="clue-tag">${esc(sc.tag)}</span>
              <button class="story-skip-btn" onclick="StoryMode.skip()">Skip</button>
            </div>
            <h2 class="story-modal-title">${esc(sc.title)}</h2>
            <div class="story-stage-cast">
              ${(sc.heroes || []).map((h) => `
                <div class="story-cast-member">
                  ${global.HeroCast ? HeroCast.renderFullBody(h.id, { mood: h.mood, facing: h.facing }) : ''}
                  <span>${global.HeroCast && HeroCast.HEROES[h.id] ? esc(HeroCast.HEROES[h.id].short) : ''}</span>
                </div>
              `).join('')}
            </div>
            <div class="story-dialogue-box">
              <div class="story-speaker">${esc(sc.speakerName)}</div>
              <p>${esc(sc.text.replace(/\{NAME\}/g, name))}</p>
              ${sc.askName ? `
                <div class="story-name-row">
                  <label for="story-codename-inp">Your Hero Codename:</label>
                  <input id="story-codename-inp" type="text" value="${esc(name)}"
                    placeholder="Type your Hero Name..."
                    oninput="if(globalThis.App) App.setStudentName(this.value)" />
                </div>
              ` : ''}
            </div>
            <div class="story-pips">
              ${s.scenes.map((_, i) => `<span class="story-pip ${i === s.sceneIdx ? 'active' : (i < s.sceneIdx ? 'done' : '')}"></span>`).join('')}
            </div>
            <div class="story-modal-actions">
              <button class="btn btn-soft btn-sm" ${s.sceneIdx === 0 ? 'disabled' : ''} onclick="StoryMode.prevScene()">&larr; Back</button>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${sc.isIntroEnd
                  ? `<button class="btn btn-soft btn-sm" onclick="StoryMode.skip()">Jump to Map</button>
                     <button class="btn btn-teal" onclick="StoryMode.startTour()">Start Guided HQ Tour &rarr;</button>`
                  : (isLast
                    ? `<button class="btn btn-teal" onclick="StoryMode.skip()">${esc(sc.ctaNext || 'Let\'s Go! →')}</button>`
                    : `<button class="btn btn-orange" onclick="StoryMode.nextScene()">${esc(sc.ctaNext || 'Next →')}</button>`)}
              </div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (s.mode === 'tour') {
      const stop = TOUR_STOPS[s.tourIdx];
      if (!stop) { finishTour(); return; }
      clearHighlight();
      const targetEl = typeof document.querySelector === 'function' ? document.querySelector(stop.selector) : null;
      if (targetEl && targetEl.classList) {
        targetEl.classList.add('tour-highlight');
        s.highlightedEl = targetEl;
        if (typeof targetEl.scrollIntoView === 'function') {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      root.innerHTML = `
        <div class="tour-backdrop" onclick="StoryMode.nextTourStep()"></div>
        <div class="tour-card" role="dialog" aria-modal="true" aria-label="HQ Controls Tour">
          <div class="tour-card-head">
            <span class="clue-tag">TOUR ${stop.step} / ${TOUR_STOPS.length}</span>
            <button class="story-skip-btn" onclick="StoryMode.finishTour()">Skip Tour</button>
          </div>
          <div class="tour-card-body">
            ${global.HeroCast ? HeroCast.renderAvatar('fury', { size: 64, mood: 'cheer' }) : ''}
            <div>
              <h3>${esc(stop.title)}</h3>
              <p>${esc(stop.text)}</p>
            </div>
          </div>
          <div class="tour-card-actions">
            <button class="btn btn-soft btn-sm" ${s.tourIdx === 0 ? 'disabled' : ''} onclick="StoryMode.prevTourStep()">&larr; Back</button>
            ${stop.isLast
              ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="btn btn-soft btn-sm" onclick="StoryMode.finishTour()">Explore Map</button>
                  <button class="btn btn-orange btn-sm" onclick="StoryMode.finishTour(); if(globalThis.App) App.playMission('u1-l1');">Launch Mission 1 &rarr;</button>
                </div>`
              : `<button class="btn btn-teal btn-sm" onclick="StoryMode.nextTourStep()">Next Control &rarr;</button>`}
          </div>
        </div>
      `;
    }
  }

  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch (_) {}
  }

  function openIntro() {
    s.mode = 'cutscene';
    s.cutsceneType = 'intro';
    s.scenes = getIntroScenes();
    s.sceneIdx = 0;
    if (global.SoundFX) SoundFX.pop();
    renderOverlay();
    const sc = s.scenes[0];
    if (sc) speakHero(sc.speaker, sc.text);
  }

  function startTour() {
    markSeen();
    if (global.App && typeof App.navigate === 'function') {
      App.navigate('world');
    }
    s.mode = 'tour';
    s.tourIdx = 0;
    if (global.SoundFX) SoundFX.pop();
    renderOverlay();
    speakHero('fury', `${TOUR_STOPS[0].title}. ${TOUR_STOPS[0].text}`);
  }

  function nextScene() {
    if (s.sceneIdx < s.scenes.length - 1) {
      s.sceneIdx += 1;
      if (global.SoundFX) SoundFX.pop();
      renderOverlay();
      const sc = s.scenes[s.sceneIdx];
      if (sc) speakHero(sc.speaker, sc.text);
    } else {
      skip();
    }
  }

  function prevScene() {
    if (s.sceneIdx > 0) {
      s.sceneIdx -= 1;
      if (global.SoundFX) SoundFX.pop();
      renderOverlay();
    }
  }

  function skip() {
    if (s.cutsceneType === 'intro') markSeen();
    s.mode = null;
    s.scenes = [];
    s.sceneIdx = 0;
    clearHighlight();
    renderOverlay();
  }

  function playChapterIntro(unitNum) {
    const scenes = CHAPTER_STORIES[unitNum];
    if (!scenes) return;
    s.mode = 'cutscene';
    s.cutsceneType = 'chapter';
    s.chapterNum = unitNum;
    s.scenes = scenes;
    s.sceneIdx = 0;
    if (global.SoundFX) SoundFX.pop();
    renderOverlay();
    speakHero(scenes[0].speaker, scenes[0].text);
  }

  function playChapterClear(unitNum) {
    const lead = global.HeroCast ? HeroCast.getHeroForUnit(unitNum) : null;
    const clue = global.HeroCast && HeroCast.DOOM_CLUES ? HeroCast.DOOM_CLUES[unitNum - 1] : null;
    const name = getName();
    s.mode = 'cutscene';
    s.cutsceneType = 'clear';
    s.chapterNum = unitNum;
    s.scenes = [{
      tag: `INFINITY DATA STONE #${unitNum} SECURED!`,
      title: `Chapter ${unitNum} Complete!`,
      heroes: [
        { id: lead ? lead.id : 'ironman', mood: 'cheer', facing: 'right' },
        { id: 'fury', mood: 'cheer', facing: 'left' },
      ],
      speaker: 'fury',
      speakerName: 'Director Nick Fury',
      text: clue
        ? `Outstanding work, ${name}! You unlocked Stone #${unitNum}! New intel: ${clue.title} — ${clue.text}`
        : `Outstanding work, ${name}! You secured Stone #${unitNum}!`,
      ctaNext: 'Continue Mission →',
    }];
    s.sceneIdx = 0;
    if (global.SoundFX) SoundFX.fanfare();
    renderOverlay();
    speakHero('fury', s.scenes[0].text);
  }

  function playBossReveal(force) {
    if (s.bossRevealed && !force) return;
    s.bossRevealed = true;
    const name = getName();
    s.mode = 'cutscene';
    s.cutsceneType = 'boss';
    s.scenes = [
      {
        tag: 'CLASSIFIED ALERT • FINAL EXAM DOORS OPEN',
        title: 'Who Was Behind It All?',
        heroes: [
          { id: 'fury', mood: 'think', facing: 'right' },
          { id: 'shadow', mood: 'idle', facing: 'left' },
        ],
        speaker: 'shadow',
        speakerName: '??? Hooded Villain',
        text: `Emerald sparks… a green cloak… Latverian magic… and a shiny metal faceplate. You followed EVERY single clue, ${name}. Now witness my true face!`,
        ctaNext: 'UNMASK THE BOSS →',
      },
      {
        tag: 'FINAL EXAM BOSS UNMASKED!',
        title: 'IT IS DOCTOR DOOM!',
        heroes: [
          { id: 'fury', mood: 'cheer', facing: 'right' },
          { id: 'doom', mood: 'idle', facing: 'left' },
        ],
        speaker: 'doom',
        speakerName: 'Doctor Doom',
        text: `HA! I AM DOCTOR DOOM! Defeat my 100-Mark Final Exam if you dare! (And Nick Fury whispers: tap "Need Nick Fury's Hint?" on any round if you want backup!)`,
        ctaNext: 'Face Doctor Doom →',
      },
    ];
    s.sceneIdx = 0;
    if (global.SoundFX) SoundFX.doomZap();
    renderOverlay();
    speakHero('shadow', s.scenes[0].text);
  }

  function nextTourStep() {
    if (s.tourIdx < TOUR_STOPS.length - 1) {
      s.tourIdx += 1;
      if (global.SoundFX) SoundFX.pop();
      renderOverlay();
      speakHero('fury', `${TOUR_STOPS[s.tourIdx].title}. ${TOUR_STOPS[s.tourIdx].text}`);
    } else {
      finishTour();
    }
  }

  function prevTourStep() {
    if (s.tourIdx > 0) {
      s.tourIdx -= 1;
      if (global.SoundFX) SoundFX.pop();
      renderOverlay();
    }
  }

  function finishTour() {
    markSeen();
    s.mode = null;
    clearHighlight();
    renderOverlay();
  }

  function isActive() { return s.mode !== null; }
  function getState() { return s; }

  function init() {
    let seen = false;
    try { seen = localStorage.getItem(SEEN_KEY) === '1'; } catch (_) {}
    if (!seen) {
      openIntro();
    }
  }

  global.StoryMode = {
    init,
    openIntro,
    startTour,
    nextScene,
    prevScene,
    skip,
    playChapterIntro,
    playChapterClear,
    playBossReveal,
    nextTourStep,
    prevTourStep,
    finishTour,
    isActive,
    getState,
  };
})(typeof window !== 'undefined' ? window : globalThis);
