/* =========================================================
   js/storyMode.js
   AVENGERS: EXCEL INITIATIVE — Story-Mode Cutscenes & Tour
   Orchestrator: Reed Richards (Mister Fantastic)
   Cast: Fantastic Four, Avengers, X-Men & Thunderbolts
   1) Cinematic 3-panel Opening Story (first visit + replay)
   2) 6-Stop Interactive Spotlight Controls Tour
   3) 5 Chapter Intro & Stone-Unlock Story Cutscenes
   4) Dramatic Final Exam Boss Reveal Cutscene
   ========================================================= */

(function (global) {
  'use strict';

  const SEEN_KEY = 'excel_story_seen_v1';

  const s = {
    mode: null,
    cutsceneType: '',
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
        tag: 'ACT 1 • EARTH-828 • THE MULTIVERSE INCURSION',
        title: 'The Skies Are Splitting!',
        heroes: [
          { id: 'reed', mood: 'think', facing: 'right' },
          { id: 'sue', mood: 'idle', facing: 'left' },
        ],
        speaker: 'reed',
        speakerName: 'Reed Richards & Sue Storm',
        lines: [
          { speaker: 'reed', text: 'Red alert across the Multiverse! I am Reed Richards of Earth-828. An INCURSION has begun — Earth-828, Earth-616, and Earth-10005 are colliding, and all our mission spreadsheets are scrambling together!' },
          { speaker: 'sue', text: 'We crossed the rift on the Excelsior to unite with Sam Wilson’s Avengers, the Thunderbolts, Wakanda, and the X-Men! Even a mysterious masked scientist offered us plasma tech… though something feels off.' },
        ],
        text: 'Red alert! Three realities — Earth-828, Earth-616, and Earth-10005 — are colliding in a Multiverse Incursion! Reed Richards and Sue Storm united the Fantastic Four, Avengers, X-Men, and Thunderbolts to stabilize the data!',
        ctaNext: 'Meet the Coalition →',
      },
      {
        tag: 'ACT 2 • EARTH-616 • AVENGERS & THUNDERBOLTS',
        title: 'Enter Your Hero Codename!',
        heroes: [
          { id: 'sam', mood: 'idle', facing: 'right' },
          { id: 'torch', mood: 'cheer', facing: 'left' },
        ],
        speaker: 'torch',
        speakerName: 'Sam Wilson & Human Torch',
        lines: [
          { speaker: 'sam', text: 'On your left, recruit! Welcome to Earth-616. Our Avengers and Thunderbolts supply sheets are leaking tax rows and double-counting colliding cities!' },
          { speaker: 'torch', text: 'Flame on! Worse — I spotted crackling EMERALD PLASMA sparks near our stabilizers! Type your Hero Codename so Reed can patch you into the Multiverse comms:' },
        ],
        text: 'Welcome to Earth-616! Sam Wilson and Human Torch spotted emerald plasma sparks near the Incursion stabilizers. Type your Hero Codename to join the coalition!',
        askName: true,
        ctaNext: 'Mission Briefing →',
      },
      {
        tag: 'ACT 3 • FIVE REALMS, FIVE STONES',
        title: `Save the Multiverse, ${name}!`,
        heroes: [
          { id: 'reed', mood: 'cheer', facing: 'right' },
          { id: 'thing', mood: 'cheer', facing: 'left' },
        ],
        speaker: 'reed',
        speakerName: 'Reed Richards & The Thing',
        lines: [
          { speaker: 'reed', text: `Suit up, ${name}! Travel across 5 movie realms in 2 days: Earth-828 Baxter Vault, the Multiverse Rift, God Loki’s TVA World Tree, Earth-10005 X-Mansion, and Wakanda Citadel. Every mission takes 3 fun steps: Gadget → Formula Magnets → Live Excel Grid!` },
          { speaker: 'thing', text: "It's clobberin' time for colliding spreadsheets! Follow all 5 clues and we'll unmask who is secretly trying to hijack the Multiverse behind the 100-Mark Final Exam!" },
        ],
        text: `Suit up, ${name}! Travel across 5 Multiverse realms in 2 days, collect all 5 Infinity Data Stones, and follow the 5 clues to unmask our Final Exam rival!`,
        isIntroEnd: true,
      },
    ];
  }

  const CHAPTER_STORIES = {
    1: [
      {
        tag: 'CHAPTER 1 • EARTH-828 • BAXTER BUILDING VAULT',
        title: 'The Earth-828 Incursion!',
        heroes: [{ id: 'sam', mood: 'think', facing: 'right' }, { id: 'reed', mood: 'idle', facing: 'left' }],
        speaker: 'sam', speakerName: 'Sam Wilson & Reed Richards',
        lines: [
          { speaker: 'sam', text: 'Reed, Earth-828 and Earth-616 are bleeding into the same spreadsheet! Every tax row slid to zero and duplicate cities are flooding the radar!' },
          { speaker: 'reed', text: 'Lock down the Baxter Vault, Sam! With $E$1 padlocks, Yelena scrubbing corrupted rift tags, Bucky clearing duplicate pings, and Sue’s validation force-field, we will stabilize Earth-828!' },
        ],
        text: 'Earth-828 and Earth-616 are bleeding into the same sheet! Lock down the Baxter Vault with Sam, Reed, Yelena, Bucky, and Sue!',
      },
      {
        tag: 'CLASSIFIED CLUE #1 • EARTH-828',
        title: 'Clue #1: Emerald Plasma Sparks',
        heroes: [{ id: 'yelena', mood: 'idle', facing: 'right' }, { id: 'bucky', mood: 'think', facing: 'left' }],
        speaker: 'yelena', speakerName: 'Yelena Belova & Bucky Barnes',
        lines: [
          { speaker: 'yelena', text: 'Hey Bucky — check the floor beside Reed’s plasma cannon. Crackling EMERALD PLASMA sparks. Someone tampered with the vault on purpose.' },
          { speaker: 'bucky', text: 'Reed went quiet the second he saw that reading. Clear all 4 Earth-828 missions to secure the Lock Stone!' },
        ],
        text: 'Crackling EMERALD PLASMA sparks near Reed’s Earth-828 stabilizer! Clear all 4 missions to claim the Lock Stone!',
      },
    ],
    2: [
      {
        tag: 'CHAPTER 2 • THE MULTIVERSE RIFT (828 → 616)',
        title: 'Crossing to Earth-616!',
        heroes: [{ id: 'torch', mood: 'idle', facing: 'right' }, { id: 'thor', mood: 'cheer', facing: 'left' }],
        speaker: 'torch', speakerName: 'Human Torch & Thor',
        lines: [
          { speaker: 'torch', text: 'Flame on! Our Excelsior ship just punched through the rift to Earth-616 — and the dimensional static scrambled every SKU code!' },
          { speaker: 'thor', text: 'By Odin’s beard! Slice the codes with RIGHT, weld bridge keys with TEXTJOIN, balance Bifrost coins with AVERAGE, and chart Sam’s cross-Earth flight dates!' },
        ],
        text: 'The Excelsior crossed from Earth-828 to Earth-616! Slice codes with Torch, balance coins with Thor, and track flight days with Sam!',
      },
      {
        tag: 'CLASSIFIED CLUE #2 • DIMENSIONAL RIFT',
        title: 'Clue #2: The Cloaked Rift-Crosser',
        heroes: [{ id: 'torch', mood: 'think', facing: 'right' }, { id: 'sam', mood: 'idle', facing: 'left' }],
        speaker: 'torch', speakerName: 'Human Torch & Sam Wilson',
        lines: [
          { speaker: 'torch', text: 'Whoa — Sam! Someone in a heavy DARK GREEN CLOAK slipped off our ship the second we hit Earth-616!' },
          { speaker: 'sam', text: 'Emerald plasma AND a dark green cloak… secure the Slicer Stone and let us warn Loki at the TVA!' },
        ],
        text: 'Human Torch spotted a heavy DARK GREEN CLOAK slipping out of the Excelsior bridge into Earth-616!',
      },
    ],
    3: [
      {
        tag: 'CHAPTER 3 • TVA NEXUS • LOKI’S WORLD TREE',
        title: 'The TVA Under Siege!',
        heroes: [{ id: 'loki', mood: 'idle', facing: 'right' }, { id: 'thing', mood: 'cheer', facing: 'left' }],
        speaker: 'loki', speakerName: 'God Loki & The Thing',
        lines: [
          { speaker: 'loki', text: 'Welcome to the End of Time. Someone is attacking my Yggdrasil World Tree to seize control of every timeline — tearing #DIV/0! fractures across the Loom!' },
          { speaker: 'thing', text: "Hold tight, Horns! With SUMIFS, Thor's SORT rankings, Sue's IF/AND shields, and my IFERROR clobberin', nobody's stealin' your tree!" },
        ],
        text: 'Someone is attacking God Loki’s TVA World Tree! Defend the timelines with SUMIFS, SORT, IF/AND, and IFERROR!',
      },
      {
        tag: 'CLASSIFIED CLUE #3 • TVA WORLD TREE',
        title: 'Clue #3: Latverian Sorcery & Science',
        heroes: [{ id: 'loki', mood: 'think', facing: 'right' }, { id: 'sue', mood: 'idle', facing: 'left' }],
        speaker: 'loki', speakerName: 'Loki & Sue Storm',
        lines: [
          { speaker: 'loki', text: 'I traced the emerald fracture directly through the Loom. It blends ancient sorcery with science from a kingdom on Earth-828 called LATVERIA.' },
          { speaker: 'sue', text: 'Latveria?! Oh no… Reed trusted him to help stop the Incursion. We have to warn the X-Men on Earth-10005!' },
        ],
        text: 'Loki traced the TVA timeline breach directly to sorcery and science from LATVERIA!',
      },
    ],
    4: [
      {
        tag: 'CHAPTER 4 • EARTH-10005 • X-MANSION RADAR',
        title: 'Earth-10005 Collision Course!',
        heroes: [{ id: 'cyclops', mood: 'idle', facing: 'right' }, { id: 'shuri', mood: 'idle', facing: 'left' }],
        speaker: 'cyclops', speakerName: 'Cyclops & Shuri',
        lines: [
          { speaker: 'cyclops', text: 'Welcome to Earth-10005! Our sky is turning red as Earth-616 approaches — and the infiltrator hid the override IDs on the LEFT side of our Cerebro tables!' },
          { speaker: 'shuri', text: 'Classic trap for VLOOKUP! Between Cyclops’s VLOOKUP, Yelena’s HLOOKUP, my Wakandan XLOOKUP, and Reed’s INDEX+MATCH, we will pull every single coordinate!' },
        ],
        text: 'Earth-10005 is colliding with Earth-616! Track hidden override IDs with Cyclops, Yelena, Shuri, and Reed!',
      },
      {
        tag: 'CLASSIFIED CLUE #4 • EARTH-10005',
        title: 'Clue #4: The Iron Faceplate',
        heroes: [{ id: 'cyclops', mood: 'think', facing: 'right' }, { id: 'yelena', mood: 'idle', facing: 'left' }],
        speaker: 'cyclops', speakerName: 'Cyclops & Yelena Belova',
        lines: [
          { speaker: 'cyclops', text: 'Optic visor locked! A brushed-steel METAL FACEPLATE is standing at the rim of the Incursion, channeling the energy straight toward Wakanda!' },
          { speaker: 'yelena', text: 'Emerald plasma, green cloak, Latveria, steel mask… yeah, our "ally" is definitely not on Team Avengers.' },
        ],
        text: 'Cyclops locked onto a brushed-steel METAL FACEPLATE channeling Multiverse energy toward Wakanda!',
      },
    ],
    5: [
      {
        tag: 'CHAPTER 5 • WAKANDA & BATTLEWORLD CITADEL',
        title: 'The Grand Coalition Assembles!',
        heroes: [{ id: 'shuri', mood: 'idle', facing: 'right' }, { id: 'magneto', mood: 'cheer', facing: 'left' }],
        speaker: 'shuri', speakerName: 'Shuri & Magneto',
        lines: [
          { speaker: 'shuri', text: 'Avengers, Fantastic Four, X-Men, Thunderbolts — all realities are stitching into a single Battleworld! Time for Profit Margin %, Ben’s Power Query ETL, and Loki’s Goal Seek!' },
          { speaker: 'magneto', text: 'Earth-10005 will not fall in vain. Watch as I magnetize ten thousand colliding rows into immaculate Pivot Buckets!' },
        ],
        text: 'The Grand Coalition assembles in Wakanda! Command Pivot Buckets with Magneto, Profit Margin % with Shuri, Power Query with Thing, and Goal Seek with Loki!',
      },
      {
        tag: 'CLASSIFIED CLUE #5 • CITADEL GATES',
        title: 'Clue #5: Reed’s Latverian Colleague!',
        heroes: [{ id: 'shuri', mood: 'think', facing: 'right' }, { id: 'reed', mood: 'think', facing: 'left' }],
        speaker: 'shuri', speakerName: 'Shuri & Reed Richards',
        lines: [
          { speaker: 'shuri', text: 'Green cloak, Latverian science, steel faceplate, attacking Loki’s TVA… Reed, he never wanted to save the Multiverse — he wants to RULE it!' },
          { speaker: 'reed', text: 'My old college rival from Earth-828… Recruit, claim the Pivot Stone and meet me at the 100-Mark Battleworld Final Exam doors!' },
        ],
        text: 'All five clues point to Reed Richards’ Latverian rival trying to rule the stitched-together Multiverse behind the 100-Mark Final Exam doors!',
      },
    ],
  };

  const TOUR_STOPS = [
    {
      selector: '.play-nav',
      step: 1,
      title: 'Your 4 Multiverse Decks',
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
      text: 'Click ANY spot on the deck floor to walk Reed Richards there! Tap any character to make them jump and talk out loud, press "Call Avenger!" to swap heroes, or tap "Intel Clue!" for a hint.',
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
              ${Array.isArray(sc.lines) && sc.lines.length
                ? sc.lines.map((ln) => {
                    const hObj = global.HeroCast && HeroCast.HEROES && HeroCast.HEROES[ln.speaker];
                    const hName = hObj ? hObj.name : sc.speakerName;
                    return `
                      <div class="story-line-row">
                        <span class="story-line-badge" style="background:${hObj ? hObj.accent : '#1B6CE5'};">${esc(hName)}</span>
                        <p>${esc(ln.text.replace(/\{NAME\}/g, name))}</p>
                      </div>
                    `;
                  }).join('')
                : `<div class="story-speaker">${esc(sc.speakerName)}</div>
                   <p>${esc(sc.text.replace(/\{NAME\}/g, name))}</p>`}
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
                    ? `<button class="btn btn-teal" onclick="StoryMode.skip()">${esc(sc.ctaNext || "Let's Go! →")}</button>`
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
            ${global.HeroCast ? HeroCast.renderAvatar('reed', { size: 64, mood: 'cheer' }) : ''}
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
                  <button class="btn btn-orange btn-sm" onclick="StoryMode.finishTour(); if(globalThis.App) App.playMission('u1-l1');">Launch Mission 1 with Reed &rarr;</button>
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
    speakHero('reed', `${TOUR_STOPS[0].title}. ${TOUR_STOPS[0].text}`);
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
        { id: lead ? lead.id : 'sam', mood: 'cheer', facing: 'right' },
        { id: 'reed', mood: 'cheer', facing: 'left' },
      ],
      speaker: 'reed',
      speakerName: 'Reed Richards',
      text: clue
        ? `Brilliant work, ${name}! You unlocked Stone #${unitNum}! New intel: ${clue.title} — ${clue.text}`
        : `Brilliant work, ${name}! You secured Stone #${unitNum}!`,
      ctaNext: 'Continue Mission →',
    }];
    s.sceneIdx = 0;
    if (global.SoundFX) SoundFX.fanfare();
    renderOverlay();
    speakHero('reed', s.scenes[0].text);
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
          { id: 'reed', mood: 'think', facing: 'right' },
          { id: 'shadow', mood: 'idle', facing: 'left' },
        ],
        speaker: 'shadow',
        speakerName: '??? Hooded Rival',
        text: `Emerald sparks… a green cloak… Latverian magic… and a shiny steel faceplate. You followed EVERY single clue, ${name}. Now witness my true face!`,
        ctaNext: 'UNMASK THE BOSS →',
      },
      {
        tag: 'FINAL EXAM BOSS UNMASKED!',
        title: 'IT IS DOCTOR DOOM!',
        heroes: [
          { id: 'reed', mood: 'cheer', facing: 'right' },
          { id: 'doom', mood: 'idle', facing: 'left' },
        ],
        speaker: 'doom',
        speakerName: 'Doctor Doom & Reed Richards',
        lines: [
          { speaker: 'doom', text: `AT LAST, RICHARDS — AND YOUR RECRUIT ${name}! I AM DOCTOR DOOM! While you begged Avengers, Mutants, and Thunderbolts to patch dying Earths, I reshaped the TVA into MY Battleworld! Defeat my 100-Mark Final Exam if you dare!` },
          { speaker: 'reed', text: `You will not rule the Multiverse, Victor! We united Earth-828, Earth-616, and Earth-10005 — and ${name} holds all 5 Infinity Data Stones! Tap "Need Reed's Hint?" on any round for backup!` },
        ],
        text: `AT LAST, RICHARDS! I AM DOCTOR DOOM! Face my 100-Mark Battleworld Final Exam if you dare!`,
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
      speakHero('reed', `${TOUR_STOPS[s.tourIdx].title}. ${TOUR_STOPS[s.tourIdx].text}`);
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
