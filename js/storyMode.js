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
        tag: 'ACT 1 • BAXTER LAB & HELICARRIER BRIDGE',
        title: 'Welcome Aboard, Recruit!',
        heroes: [
          { id: 'reed', mood: 'idle', facing: 'right' },
          { id: 'sue', mood: 'idle', facing: 'left' },
        ],
        speaker: 'reed',
        speakerName: 'Reed Richards & Sue Storm',
        lines: [
          { speaker: 'reed', text: 'Welcome to the Baxter Command Deck! I am Reed Richards — Mister Fantastic. Last night, a hooded rival broke into the multiverse servers and scrambled every mission spreadsheet!' },
          { speaker: 'sue', text: 'I put up force-fields around our backups, Reed, and Sam Wilson already called in the Avengers, X-Men, and Thunderbolts!' },
        ],
        text: 'Welcome to the Baxter Command Deck! I am Reed Richards — Mister Fantastic. Last night, a hooded rival scrambled every mission spreadsheet, so we united the Fantastic Four, Avengers, X-Men, and Thunderbolts!',
        ctaNext: 'Assemble the Heroes →',
      },
      {
        tag: 'ACT 2 • HEROES ASSEMBLE',
        title: 'Enter Your Hero Codename!',
        heroes: [
          { id: 'sam', mood: 'idle', facing: 'right' },
          { id: 'torch', mood: 'cheer', facing: 'left' },
        ],
        speaker: 'torch',
        speakerName: 'Sam Wilson & Human Torch',
        lines: [
          { speaker: 'sam', text: 'On your left, recruit! Somebody unlocked our Tax Rate shelf and hid duplicate cities all over our Helicarrier logs.' },
          { speaker: 'torch', text: 'Flame on! Plus I spotted crackling EMERALD SPARKS on the vault floor! Type your Hero Codename so we can patch you into comms:' },
        ],
        text: 'On your left, recruit! Sam found broken price locks in the Vault, and Johnny spotted crackling EMERALD SPARKS on the floor! Type your Hero Codename to join the squad!',
        askName: true,
        ctaNext: 'Briefing & Controls →',
      },
      {
        tag: 'ACT 3 • HOW YOUR MISSION WORKS',
        title: `Suit Up, ${name}!`,
        heroes: [
          { id: 'reed', mood: 'cheer', facing: 'right' },
          { id: 'thing', mood: 'cheer', facing: 'left' },
        ],
        speaker: 'reed',
        speakerName: 'Reed Richards & The Thing',
        lines: [
          { speaker: 'reed', text: `Suit up, ${name}! Over 2 days, you will collect 5 Infinity Data Stones. Every skill takes 3 simple steps: (1) Play a Hero Gadget, (2) Snap the Formula Magnets, (3) Fire it on the Live Excel Console.` },
          { speaker: 'thing', text: "It's clobberin' time for messy spreadsheets! Follow all 5 clues and we'll unmask whoever is hiding behind the 100-Mark Final Exam!" },
        ],
        text: `Suit up, ${name}! Collect 5 Infinity Data Stones in 2 days — 1 gadget, 1 magnet puzzle, 1 live Excel formula per mission — and follow all 5 clues to unmask our Final Exam rival!`,
        isIntroEnd: true,
      },
    ];
  }

  const CHAPTER_STORIES = {
    1: [
      {
        tag: 'CHAPTER 1 • BAXTER & AVENGERS VAULT',
        title: 'The Leaking Tax Vault!',
        heroes: [{ id: 'sam', mood: 'think', facing: 'right' }, { id: 'reed', mood: 'idle', facing: 'left' }],
        speaker: 'sam', speakerName: 'Sam Wilson & Reed Richards',
        lines: [
          { speaker: 'sam', text: 'Reed, our Quinjet supply sheet is leaking! Every tax row turned into zero and our city logs are full of duplicates!' },
          { speaker: 'reed', text: 'Stay sharp, Sam. With $E$1 padlocks, Yelena scrubbing underscores, Bucky hunting duplicates, and Sue\'s validation force-field, we will seal this vault tight!' },
        ],
        text: 'Reed, our Quinjet supply sheet is leaking! Help Sam, Reed, Yelena, Bucky, and Sue lock prices and scrub messy files!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #1: Emerald Sparks',
        heroes: [{ id: 'yelena', mood: 'idle', facing: 'right' }, { id: 'bucky', mood: 'think', facing: 'left' }],
        speaker: 'yelena', speakerName: 'Yelena Belova & Bucky Barnes',
        lines: [
          { speaker: 'yelena', text: 'Hey Bucky — look at the scorch marks on the vault door. Crackling EMERALD GREEN sparks. Definitely not a normal hacker.' },
          { speaker: 'bucky', text: 'Reed went quiet the second he saw that energy reading. Clear all 4 missions to claim the Lock Stone!' },
        ],
        text: 'Look at the vault floor — crackling EMERALD GREEN sparks! Reed recognizes that energy signature. Clear all 4 missions for the Lock Stone!',
      },
    ],
    2: [
      {
        tag: 'CHAPTER 2 • FLAME SLICER LAB',
        title: 'Scrambled Secret Codes!',
        heroes: [{ id: 'torch', mood: 'idle', facing: 'right' }, { id: 'thor', mood: 'cheer', facing: 'left' }],
        speaker: 'torch', speakerName: 'Human Torch & Thor',
        lines: [
          { speaker: 'torch', text: 'Flame on! Somebody scrambled all our SKU codes and jammed extra spaces everywhere!' },
          { speaker: 'thor', text: 'Fear not, fiery friend! With RIGHT, TEXTJOIN, Asgardian AVERAGE coins, and Sam\'s flight date math, no scrambled table shall stand!' },
        ],
        text: 'Flame on! Slice SKU codes with RIGHT, glue with TEXTJOIN, share AVERAGE coins with Thor, and track flight dates with Sam!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #2: The Green Cloak',
        heroes: [{ id: 'torch', mood: 'think', facing: 'right' }, { id: 'sam', mood: 'idle', facing: 'left' }],
        speaker: 'torch', speakerName: 'Human Torch & Sam Wilson',
        lines: [
          { speaker: 'torch', text: 'Whoa — Sam! I just saw a heavy DARK GREEN CLOAK vanish right outside the Flame Slicer Lab!' },
          { speaker: 'sam', text: 'Emerald sparks AND a dark green cloak… lock in the Slicer Stone and let us track them!' },
        ],
        text: 'Human Torch spotted a heavy DARK GREEN CLOAK vanishing right outside the Flame Slicer Lab!',
      },
    ],
    3: [
      {
        tag: 'CHAPTER 3 • TVA LOGIC LOOM',
        title: 'Branches Out of Balance!',
        heroes: [{ id: 'loki', mood: 'idle', facing: 'right' }, { id: 'thing', mood: 'cheer', facing: 'left' }],
        speaker: 'loki', speakerName: 'Loki & The Thing',
        lines: [
          { speaker: 'loki', text: 'Dangerous #DIV/0! fractures are tearing across my Logic Loom! Only SUMIFS, SORT, and IF/AND rules can keep the branches balanced.' },
          { speaker: 'thing', text: "Don't sweat it, Horns! When those #DIV/0! errors pop up, I'll clobber 'em flat with IFERROR!" },
        ],
        text: 'Dangerous #DIV/0! crashes are tearing open the Logic Loom! Forge SUMIFS, SORT, IF/AND, and IFERROR shields with Loki, Thor, Sue, and The Thing!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #3: Latverian Magic',
        heroes: [{ id: 'loki', mood: 'think', facing: 'right' }, { id: 'sue', mood: 'idle', facing: 'left' }],
        speaker: 'loki', speakerName: 'Loki & Sue Storm',
        lines: [
          { speaker: 'loki', text: 'Fascinating… this formula sabotage blends dark sorcery with advanced tech from a kingdom called LATVERIA.' },
          { speaker: 'sue', text: 'Latveria?! Oh no… Reed needs to hear this right away.' },
        ],
        text: 'Loki traced this sorcery and tech straight to a kingdom called LATVERIA!',
      },
    ],
    4: [
      {
        tag: 'CHAPTER 4 • X-MANSION RADAR',
        title: 'Track Every Hidden Clue!',
        heroes: [{ id: 'cyclops', mood: 'idle', facing: 'right' }, { id: 'shuri', mood: 'idle', facing: 'left' }],
        speaker: 'cyclops', speakerName: 'Cyclops & Shuri',
        lines: [
          { speaker: 'cyclops', text: 'Our rival hid the secret Product IDs on the LEFT side of the table to blind standard VLOOKUP scanners!' },
          { speaker: 'shuri', text: 'Haha, nice try! Between VLOOKUP, Yelena\'s HLOOKUP, my Wakandan XLOOKUP, and Reed\'s INDEX+MATCH, nowhere is safe!' },
        ],
        text: 'Our rival hid secret IDs on the LEFT side of the table! Track every row with Cyclops, Yelena, Shuri, and Reed!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #4: The Iron Mask',
        heroes: [{ id: 'cyclops', mood: 'think', facing: 'right' }, { id: 'yelena', mood: 'idle', facing: 'left' }],
        speaker: 'cyclops', speakerName: 'Cyclops & Yelena Belova',
        lines: [
          { speaker: 'cyclops', text: 'Optic visor locked! A shiny brushed-steel METAL FACEPLATE is watching the Final Exam gates right now!' },
          { speaker: 'yelena', text: 'Emerald sparks, green cloak, Latveria, steel mask… okay, even I know we are dealing with a very dramatic genius.' },
        ],
        text: 'Cyclops locked onto a shiny brushed-steel METAL FACEPLATE watching the Final Exam gates!',
      },
    ],
    5: [
      {
        tag: 'CHAPTER 5 • WAKANDA COMMAND',
        title: 'Command 10,000 Mission Logs!',
        heroes: [{ id: 'shuri', mood: 'idle', facing: 'right' }, { id: 'magneto', mood: 'cheer', facing: 'left' }],
        speaker: 'shuri', speakerName: 'Shuri & Magneto',
        lines: [
          { speaker: 'shuri', text: 'Final chapter before the Boss Gates! Time for Profit Margin %, Ben\'s Power Query ETL, and Loki\'s Goal Seek!' },
          { speaker: 'magneto', text: 'And first, watch as I pull ten thousand scattered rows into immaculate magnetic Pivot Buckets.' },
        ],
        text: 'Master Pivot Buckets with Magneto, Profit Margin % with Shuri, Power Query with The Thing, and Goal Seek with Loki!',
      },
      {
        tag: 'CLASSIFIED CLUE DETECTED',
        title: 'Clue #5: Reed’s Old Rival!',
        heroes: [{ id: 'shuri', mood: 'think', facing: 'right' }, { id: 'reed', mood: 'think', facing: 'left' }],
        speaker: 'shuri', speakerName: 'Shuri & Reed Richards',
        lines: [
          { speaker: 'shuri', text: 'Green cloak, Latverian magic, steel faceplate… Reed, all five clues point to your old college rival!' },
          { speaker: 'reed', text: 'I feared as much, Shuri. Recruit — grab the Pivot Stone and meet me at the 100-Mark Final Exam doors!' },
        ],
        text: 'All five clues point to Reed Richards\' old college rival waiting behind the 100-Mark Final Exam doors!',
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
          { speaker: 'doom', text: `AT LAST, RICHARDS — AND YOUR RECRUIT ${name}! I AM DOCTOR DOOM! You think two days of Excel can defeat Latverian genius? Face my 100-Mark Final Exam!` },
          { speaker: 'reed', text: `We have all 5 Infinity Data Stones, Victor! Recruit — tap "Need Reed's Hint?" on any round if you want backup. Let's win this!` },
        ],
        text: `AT LAST, RICHARDS — AND YOUR RECRUIT ${name}! I AM DOCTOR DOOM! Defeat my 100-Mark Final Exam if you dare!`,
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
