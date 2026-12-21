/* =========================================================
   js/app.js
   Avengers: Excel Initiative — Story-Mode Academy Engine
   Class 1–2 Friendly | Real Business Analyst Excel Engine
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'excelclass1_gamified_v2';

  const CHAPTER_META = {
    1: { realm: 'EARTH-828',     name: 'Earth-828: Baxter Vault',      stone: 'Lock Stone',   short: 'LOCK',  blurb: 'Skies tear open over Earth-828! Train with Sam Wilson, Reed Richards, Yelena, Bucky & Sue to seal the Incursion Vault!' },
    2: { realm: 'RIFT 828→616',  name: 'Multiverse Rift: 828 → 616',   stone: 'Slicer Stone', short: 'SLICE', blurb: 'Cross the dimensional rift to Earth-616 with Human Torch, Thor & Sam Wilson!' },
    3: { realm: 'TVA NEXUS',     name: 'TVA Logic Loom & World Tree',  stone: 'Logic Stone',  short: 'LOGIC', blurb: 'Defend God Loki’s Yggdrasil timelines with Loki, Thor, Sue Storm & The Thing!' },
    4: { realm: 'EARTH-10005',   name: 'Earth-10005: X-Mansion Radar', stone: 'Seeker Stone', short: 'SEEK',  blurb: 'Stop the Earth-10005 collision using Cyclops, Yelena, Shuri & Reed Richards!' },
    5: { realm: 'WAKANDA / BW',  name: 'Wakanda & Battleworld',        stone: 'Pivot Stone',  short: 'PIVOT', blurb: 'Unite the Grand Coalition with Shuri, Magneto, The Thing & Loki!' },
  };

  const BEEP_QUOTES = [
    'Red alert across Earth-828, Earth-616 & Earth-10005! An Incursion scrambled every mission spreadsheet!',
    'I united the Fantastic Four, Avengers, X-Men & Thunderbolts — follow all 5 movie clues to unmask our rival!',
    'Every scary Excel formula is just a 3-step hero gadget. Tap any Multiverse Realm below to launch!',
    'Zero boring color-coding chores — only real Business Analyst superpowers for the Battleworld Final Exam!',
  ];

  const state = {
    view: 'world', // world | stage | arcade | exam | soon
    beepQuoteIdx: 0,
    showAudit: false,
    showScience: false,

    completedLessons: {},
    xp: 0,
    bestExamScore: null,
    roadmapNotify: {},
    studentName: 'Super Analyst',

    // Active World Map Selection (1..5 | 'boss' | null -> auto next lesson's chapter)
    selectedChapter: null,

    // Active Mission Stage (3-Stage Bruner CPA Loop: 1 Concrete | 2 Pictorial | 3 Abstract)
    activeLessonId: 'u1-l1',
    step: 1,
    showMotion: false,
    showStoryScript: false,
    audioCaption: null,
    puzzleBank: [],
    puzzleSnapped: [],
    puzzlePassed: false,
    puzzleMsg: '',
    lessonGrid: {},
    lessonSelectedCell: '',
    lessonFeedback: null,
    lessonShowHint: false,
    lessonWon: false,

    // Mini-Game Arcade
    arcadeTab: 'pivot',
    freeGrid: {
      A1: 'Toy', B1: 'Zone', C1: 'Sold', D1: 'Price', E1: 'Coins',
      A2: 'Robot', B2: 'North', C2: 12, D2: 50, E2: '=C2*D2',
      A3: 'Blocks', B3: 'South', C3: 20, D3: 25, E3: '=C3*D3',
      A4: 'Puzzle', B4: 'North', C4: 15, D4: 30, E4: '=C4*D4',
      A5: 'Rocket', B5: 'East', C5: 10, D5: 80, E5: '=C5*D5',
      A6: 'Total', B6: '', C6: '=SUM(C2:C5)', D6: '', E6: '=SUM(E2:E5)',
    },
    freeSelectedCell: 'E6',

    // Championship 100-Mark Boss Exam
    examStarted: false,
    examSubmitted: false,
    examTimed: true,
    examSecondsLeft: 3600,
    examTimerId: null,
    examIndex: 0,
    examShowHint: false,
    examMcqAnswers: {},
    examProbFormulas: {},
    examResult: null,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.completedLessons) state.completedLessons = s.completedLessons;
      if (typeof s.xp === 'number') state.xp = s.xp;
      if (typeof s.bestExamScore === 'number') state.bestExamScore = s.bestExamScore;
      if (s.roadmapNotify) state.roadmapNotify = s.roadmapNotify;
      if (s.studentName) state.studentName = s.studentName;
      if (s.activeLessonId) state.activeLessonId = s.activeLessonId;
    } catch (_) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completedLessons: state.completedLessons,
        xp: state.xp,
        bestExamScore: state.bestExamScore,
        roadmapNotify: state.roadmapNotify,
        studentName: state.studentName,
        activeLessonId: state.activeLessonId,
      }));
    } catch (_) {}
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function shuffle(arr, seed) {
    const copy = arr.map((text, i) => ({ id: `${seed}-${i}`, text }));
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    for (let i = copy.length - 1; i > 0; i--) {
      h = Math.imul(h ^ i, 16777619);
      const j = Math.abs(h) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function valuesMatch(a, b) {
    if (typeof b === 'number') return !isNaN(Number(a)) && Math.abs(Number(a) - b) < 0.005;
    return String(a ?? '').trim().toLowerCase() === String(b).trim().toLowerCase();
  }

  function checkReq(formula, must) {
    const t = String(formula || '').trim();
    if (!t.startsWith('=')) return { ok: false, reason: 'Start with "=" to wake up the HQ Excel Console!' };
    const up = t.toUpperCase();
    for (const m of must || []) {
      if (!up.includes(m.toUpperCase())) return { ok: false, reason: `Use ${m} in your hero formula!` };
    }
    return { ok: true };
  }

  function getNextLesson() {
    const all = CurriculumData.getAllLessons();
    return all.find((l) => !state.completedLessons[l.id]) || all[0];
  }

  function navigate(view) {
    if (global.SoundFX) SoundFX.pop();
    AudioTutor.stop();
    state.audioCaption = null;
    state.view = view;
    if (global.HeroWalker) {
      if (view === 'exam') HeroWalker.setScene('exam', 'doom');
      else if (view === 'arcade') HeroWalker.setScene('arcade', 'magneto');
      else if (view === 'soon') HeroWalker.setScene('soon', 'reed');
      else HeroWalker.setScene('world', HeroCast.UNIT_HERO[state.selectedChapter] || 'sam');
    }
    render();
    if (view === 'exam' && !state.examStarted && global.StoryMode && typeof StoryMode.playBossReveal === 'function') {
      StoryMode.playBossReveal();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function pokeBeep() {
    if (global.SoundFX) SoundFX.coin();
    state.beepQuoteIdx = (state.beepQuoteIdx + 1) % BEEP_QUOTES.length;
    if (global.HeroWalker) HeroWalker.tapHero('reed');
    render();
  }

  function toggleMute() {
    if (global.SoundFX) SoundFX.toggleMute();
    render();
  }

  function toggleAudit() { state.showAudit = !state.showAudit; render(); }
  function toggleScience() { state.showScience = !state.showScience; render(); }
  function toggleMotion() { state.showMotion = !state.showMotion; render(); }

  function selectChapter(ch) {
    if (global.SoundFX) SoundFX.pop();
    state.selectedChapter = ch;
    if (global.HeroWalker) {
      HeroWalker.setScene('world', ch === 'boss' ? 'doom' : (HeroCast.UNIT_HERO[ch] || 'sam'));
    }
    render();
    if (typeof document !== 'undefined') {
      const el = document.querySelector('.chapter-spotlight');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  function playMission(lessonId) {
    if (global.SoundFX) SoundFX.pop();
    AudioTutor.stop();
    state.audioCaption = null;
    const all = CurriculumData.getAllLessons();
    const lesson = all.find((l) => l.id === lessonId) || all[0];
    state.activeLessonId = lesson.id;
    state.selectedChapter = lesson.unitNumber;
    if (global.HeroWalker && global.HeroCast) {
      HeroWalker.setScene('mission', HeroCast.getHeroForLesson(lesson.id).id);
    }
    state.step = 1;
    state.showMotion = false;
    if (global.CPAGames) CPAGames.resetGame(lesson.id);
    state.lessonGrid = { ...lesson.drill.grid };
    state.lessonSelectedCell = lesson.drill.targetCell;
    state.lessonFeedback = null;
    state.lessonShowHint = false;
    state.lessonWon = false;

    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];
    state.puzzleBank = shuffle([...pz.correct, ...pz.distractors], lesson.id);
    state.puzzleSnapped = [];
    state.puzzlePassed = false;
    state.puzzleMsg = '';

    state.view = 'stage';
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================
     TOP NAVIGATION BAR
     ========================================================= */
  function renderTopBar() {
    const muted = global.SoundFX ? SoundFX.isMuted() : false;
    return `
      <header class="play-bar">
        <div class="play-bar-inner">
          <div class="play-brand" onclick="App.navigate('world')">
            ${HeroCast.renderAvatar('reed', { size: 42 })}
            <span class="marvel-logo">AVENGERS: EXCEL INITIATIVE</span>
          </div>

          <nav class="play-nav">
            <button class="play-nav-btn ${state.view === 'world' ? 'active' : ''}" onclick="App.navigate('world')">Hero Map</button>
            <button class="play-nav-btn ${state.view === 'arcade' ? 'active' : ''}" onclick="App.navigate('arcade')">Gadget Lab</button>
            <button class="play-nav-btn ${state.view === 'exam' ? 'active' : ''}" onclick="App.navigate('exam')">Final Exam</button>
            <button class="play-nav-btn ${state.view === 'soon' ? 'active' : ''}" onclick="App.navigate('soon')">Phase 2</button>
          </nav>

          <div class="coin-hud">
            <button class="hud-badge sound-btn" onclick="StoryMode.openIntro()" title="Replay opening story cutscene">Story</button>
            <button class="hud-badge sound-btn" onclick="StoryMode.startTour()" title="Start guided controls tour">HQ Tour</button>
            <span class="hud-badge coins tabular">${state.xp} Coins</span>
            <button class="hud-badge sound-btn" onclick="App.toggleMute()" title="Toggle Sound Effects">
              ${muted ? 'Sound Off' : 'Sound On'}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  /* =========================================================
     VIEW 1: ILLUSTRATED COMIC ADVENTURE MAP + SPOTLIGHT
     3 clean zones: Cover Hero | Board-Game Map + Spotlight | Educator Strip
     ========================================================= */
  function renderWorld() {
    const all = CurriculumData.getAllLessons();
    const doneCount = all.filter((l) => state.completedLessons[l.id]).length;
    const pctDone = Math.round((doneCount / all.length) * 100);
    const nextL = getNextLesson();
    const audit = CurriculumData.VIDEO_AUDIT;
    const selCh = state.selectedChapter !== null ? state.selectedChapter : nextL.unitNumber;
    const day1Units = CurriculumData.UNITS.slice(0, 3);
    const day2Units = CurriculumData.UNITS.slice(3, 5);
    const crownWon = state.bestExamScore !== null && state.bestExamScore >= 80;

    function renderIsland(u) {
      const meta = CHAPTER_META[u.number];
      const uDone = u.lessons.filter((l) => state.completedLessons[l.id]).length;
      const isSel = selCh === u.number;
      const cleared = uDone === u.lessons.length;
      const lead = HeroCast.getHeroForUnit(u.number);
      return `
        <button class="map-island room-${u.number} ${isSel ? 'selected' : ''} ${cleared ? 'cleared' : ''}" onclick="App.selectChapter(${u.number})">
          <div class="island-top">
            <span class="island-realm-pill">${meta.realm}</span>
            <span class="island-stars" aria-label="${uDone} of 4 done">${u.lessons.map((l) => state.completedLessons[l.id] ? '&#9733;' : '&#9734;').join('')}</span>
          </div>
          <div class="island-hero-stage">
            <div class="island-art-3d">
              <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="${meta.name}" />
            </div>
          </div>
          <div class="island-hero-tag">${lead.name}</div>
          <div class="island-name">${meta.name}</div>
          <div class="island-sub">${cleared ? 'Stone Secured!' : `${uDone}/4 missions`}</div>
        </button>
      `;
    }

    let spotlightHtml = '';
    if (selCh === 'boss') {
      spotlightHtml = `
        <div class="chapter-spotlight room-boss">
          <div class="vs-faceoff">
            <div class="vs-fighter">
              ${HeroCast.renderAvatar('reed', { size: 84, mood: crownWon ? 'cheer' : 'idle' })}
              <strong>Reed Richards</strong>
            </div>
            <div class="vs-badge">VS</div>
            <div class="vs-fighter">
              ${HeroCast.renderAvatar('shadow', { size: 84, mood: 'idle' })}
              <strong>??? Boss</strong>
            </div>
          </div>
          <div class="spotlight-head" style="margin-top:12px;">
            <div class="spotlight-head-text">
              <span class="room-tag">Classified Final Exam &bull; 100 Marks</span>
              <h2>??? Final Exam — Unmask the Mystery Boss!</h2>
              <p>Collect clues across all 5 Chapters to discover who is waiting behind the 100-Mark Final Exam doors. Open the exam whenever you are ready for the Grand Reveal!</p>
            </div>
            <div class="spotlight-art">
              <img src="assets/boss-crown.jpg" alt="" />
            </div>
          </div>
          <div class="clue-dossier">
            <div class="clue-dossier-title">S.H.I.E.L.D. Classified Intel Dossier (5 Clues)</div>
            ${HeroCast.DOOM_CLUES.map((c) => {
              const unitObj = CurriculumData.UNITS.find((u) => u.number === c.unit);
              const unlocked = unitObj ? unitObj.lessons.some((l) => state.completedLessons[l.id]) : false;
              return `
                <div class="clue-item ${unlocked ? 'unlocked' : ''}">
                  <span class="clue-tag">${unlocked ? 'UNLOCKED' : 'INTEL'} &bull; CH ${c.unit}</span>
                  <div><strong>${esc(c.title)}</strong> (${esc(c.finder)}): ${esc(c.text)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="spotlight-boss-bar" style="margin-top:12px;">
            <div>
              <strong style="font-size:1rem;">${state.bestExamScore !== null ? `Your Best Score: ${state.bestExamScore}/100` : 'Ready to unmask the boss?'}</strong>
              <div style="font-size:0.84rem;color:var(--ink-2);">25 Hero Quizzes (50m) + 10 Live HQ Grids (50m) with Reed Richards hints available throughout!</div>
            </div>
            <button class="btn btn-gold" onclick="App.navigate('exam')">Enter Final Exam &amp; Unmask &rarr;</button>
          </div>
        </div>
      `;
    } else {
      const unit = CurriculumData.UNITS.find((u) => u.number === Number(selCh)) || CurriculumData.UNITS[0];
      const meta = CHAPTER_META[unit.number];
      const lead = HeroCast.getHeroForUnit(unit.number);
      const doneInUnit = unit.lessons.filter((l) => state.completedLessons[l.id]).length;
      const clue = HeroCast.DOOM_CLUES[unit.number - 1];
      spotlightHtml = `
        <div class="chapter-spotlight room-${unit.number}">
          <div class="spotlight-head">
            <div class="spotlight-head-text">
              <span class="room-tag">${meta.realm} &bull; Chapter ${unit.number} &bull; ${meta.stone} &bull; ${doneInUnit}/4 Done</span>
              <h2>${meta.name}</h2>
              <p><strong>${lead.name}:</strong> "${lead.quote}"</p>
              <button class="btn btn-soft btn-sm" style="margin-top:8px;" onclick="StoryMode.playChapterIntro(${unit.number})">Watch Chapter Story &rarr;</button>
            </div>
            <div class="spotlight-dual-art">
              ${HeroCast.renderAvatar(lead.id, { size: 84, mood: doneInUnit === 4 ? 'cheer' : 'idle' })}
              <div class="spotlight-art" style="width:76px;height:76px;border-radius:18px;">
                <img src="${QuestVisuals.getUnitArtPath(unit.number)}" alt="" style="width:62px;height:62px;" />
              </div>
            </div>
          </div>
          <div class="spotlight-missions">
            ${unit.lessons.map((l, idx) => {
              const done = !!state.completedLessons[l.id];
              const lHero = HeroCast.getHeroForLesson(l.id);
              const parts = l.title.split(':');
              const shortLabel = parts[0];
              const fullName = parts.slice(1).join(':').trim() || shortLabel;
              const recipePreview = String(l.formula || '').split(' ')[0];
              return `
                <button class="spotlight-card ${done ? 'done' : ''}" onclick="App.playMission('${l.id}')">
                  <div class="sc-top">
                    <div class="sc-hero-row">
                      ${HeroCast.renderAvatar(lHero.id, { size: 40, mood: done ? 'cheer' : 'idle' })}
                      <span class="sc-hero-name">${lHero.name}</span>
                    </div>
                    <span class="sc-status">${done ? '&#10003; DONE' : 'PLAY &rarr;'}</span>
                  </div>
                  <div class="sc-title">${esc(shortLabel)}</div>
                  <div class="sc-desc">${esc(fullName)}</div>
                  <code class="sc-formula">${esc(recipePreview)}</code>
                </button>
              `;
            }).join('')}
          </div>
          ${clue ? `
            <div class="clue-strip">
              <div>
                <span class="clue-tag">${esc(clue.title)}</span>
                <span class="clue-text"><strong>${esc(clue.finder)} reports:</strong> "${esc(clue.text)}"</span>
              </div>
              <button class="btn btn-soft btn-sm" onclick="HeroWalker.dropClue()">Hear Clue</button>
            </div>
          ` : ''}
        </div>
      `;
    }

    return `
      <div class="world-wrap">
        <!-- ZONE A: Clean 3D Hero Launchpad (Zero Clutter — Instant What / Why / How!) -->
        <section class="launchpad-3d">
          <div class="lp-main">
            <div class="lp-head">
              <div class="lp-avatar-3d">
                ${HeroCast.renderAvatar('sam', { size: 96, mood: doneCount > 0 ? 'cheer' : 'idle' })}
              </div>
              <div class="lp-copy">
                <span class="lp-pill-3d">3-MONTH JOB-READY BUSINESS ANALYST SAGA &bull; ACT I: EXCEL (2 DAYS)</span>
                <h1 class="lp-title">Master Excel in <span class="serif">3 Easy Steps</span></h1>
                <p class="lp-sub">From the First Incursion (Logan, Deadpool &amp; OG Spider-Man) to Loki, Steve’s Family &amp; the Stark Solution — master Excel in 2 days, then unlock SQL, Power BI, Tableau &amp; land your BA job in 3 months!</p>
              </div>
            </div>

            <div class="how-3-strip" aria-label="How every lesson works">
              <div class="how-3-card">
                <span class="how-num">1</span>
                <div><strong>Play a Toy</strong><span>Learn WHY it works (no typing!)</span></div>
              </div>
              <div class="how-3-card">
                <span class="how-num">2</span>
                <div><strong>Snap Blocks</strong><span>Build the formula like LEGO</span></div>
              </div>
              <div class="how-3-card">
                <span class="how-num">3</span>
                <div><strong>Run It Live</strong><span>Watch Excel solve it for real!</span></div>
              </div>
            </div>

            <div class="lp-cta-row">
              <button class="btn btn-teal btn-3d-xl" onclick="App.playMission('${nextL.id}')">
                ${doneCount > 0 ? `Continue Mission ${doneCount + 1}: ${nextL.title.split(':')[0]}` : `Start Mission 1: ${nextL.title.split(':')[0]}`} &rarr;
              </button>
              <button class="btn btn-soft btn-sm" onclick="StoryMode.openIntro()">Watch Story</button>
              <button class="btn btn-soft btn-sm" onclick="StoryMode.startTour()">Quick Tour</button>
            </div>
          </div>

          <aside class="lp-vault-3d">
            <div class="trophy-head">
              <h3>Your 5 Data Stones</h3>
              <span class="tabular trophy-pct">${doneCount}/${all.length}</span>
            </div>
            <div class="progress-rail" aria-label="Mission progress">
              <div class="progress-fill" style="width:${Math.max(5, pctDone)}%;"></div>
            </div>
            <div class="trophy-sub">${doneCount === 0 ? 'Finish 4 missions in any realm to unlock its 3D Stone!' : `${pctDone}% complete — keep going!`}</div>
            <div class="sticker-grid-6">
              ${CurriculumData.UNITS.map((u) => {
                const cleared = u.lessons.every((l) => state.completedLessons[l.id]);
                return `
                  <button class="sticker-slot ${cleared ? 'unlocked' : ''}" onclick="App.selectChapter(${u.number})" title="Chapter ${u.number}: ${CHAPTER_META[u.number].name}">
                    <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="" />
                    <span>${CHAPTER_META[u.number].short}</span>
                  </button>
                `;
              }).join('')}
              <button class="sticker-slot ${crownWon ? 'unlocked' : ''}" onclick="App.selectChapter('boss')" title="Final Exam (100 Marks)">
                <img src="assets/boss-crown.jpg" alt="" />
                <span>BOSS</span>
              </button>
            </div>
          </aside>
        </section>

        <!-- ZONE B: 2.5D Elevated Multiverse World Map -->
        <section class="adventure-board board-3d">
          <div class="map-banner-art map-3d-frame">
            <img src="assets/map-bg.jpg" alt="Multiverse Realms Map" />
            <div class="map-banner-overlay">
              <span class="lp-pill-3d" style="background:#00D084;color:#0B1018;">PICK A REALM BELOW</span>
              <strong>Tap any 3D realm card to see its 4 missions</strong>
            </div>
          </div>

          <div class="day-divider"><span>DAY 1 &bull; CORE EXCEL SUPERPOWERS</span></div>
          <div class="map-trail-row">
            ${day1Units.map(renderIsland).join('')}
          </div>

          <div class="day-divider" style="margin-top:22px;"><span>DAY 2 &bull; ANALYST MASTERY &amp; FINAL EXAM</span></div>
          <div class="map-trail-row">
            ${day2Units.map(renderIsland).join('')}
            <button class="map-island room-boss ${selCh === 'boss' ? 'selected' : ''} ${crownWon ? 'cleared' : ''}" onclick="App.selectChapter('boss')">
              <div class="island-top">
                <span class="island-realm-pill">FINAL BOSS</span>
                <span class="island-stars">${crownWon ? '&#9733;&#9733;&#9733;' : '100M'}</span>
              </div>
              <div class="island-hero-stage">
                <div class="island-art-3d">
                  <img src="assets/boss-crown.jpg" alt="Final Exam Crown" />
                </div>
              </div>
              <div class="island-hero-tag">Secret Rival</div>
              <div class="island-name">??? Final Exam</div>
              <div class="island-sub">${state.bestExamScore !== null ? `Best: ${state.bestExamScore}/100` : 'Unmask at 100 Marks'}</div>
            </button>
          </div>
        </section>

        <!-- Focused Chapter Spotlight (only 4 big missions visible at once!) -->
        ${spotlightHtml}

        <!-- ZONE C: Quiet Parent / Educator Footer Strip -->
        <section class="educator-strip">
          <span class="educator-lbl">For Parents &amp; Teachers:</span>
          <button class="btn btn-soft btn-sm" onclick="App.toggleScience()">${state.showScience ? 'Hide' : 'Learning Science: CPA + Zero-Stress'}</button>
          <button class="btn btn-soft btn-sm" onclick="App.toggleAudit()">${state.showAudit ? 'Hide' : 'Parent / Analyst Video Audit (4hv6R3aUSjs)'}</button>
        </section>

        ${state.showScience ? `
          <div class="card" style="margin-top:16px;border-color:var(--cyan);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:10px;">
              <h3>Why Kids Actually Master Excel Here (Zero-Stress Learning Science)</h3>
              <button class="btn btn-soft btn-sm" onclick="App.toggleScience()">Close</button>
            </div>
            <div class="grid-3">
              <div class="card-soft">
                <strong>1. Bruner's CPA Loop</strong>
                <p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">Every single topic starts with a <strong>Concrete</strong> playable toy (no typing!), bridges to a <strong>Pictorial</strong> fridge-magnet recipe, then unlocks the <strong>Abstract</strong> live Excel grid.</p>
              </div>
              <div class="card-soft">
                <strong>2. Sweller's Low Cognitive Load</strong>
                <p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">One single topic and 4 big mission cards visible at a time so Class 1–2 learners never face a wall of text or scary spreadsheets.</p>
              </div>
              <div class="card-soft">
                <strong>3. Zero Color-Coding Fluff</strong>
                <p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">Audited against <code>4hv6R3aUSjs</code>: every cosmetic formatting chapter was cut so 100% of energy builds real Business Analyst fluency.</p>
              </div>
            </div>
          </div>
        ` : ''}

        ${state.showAudit ? `
          <div class="card" style="margin-top:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:10px;">
              <h3>Source Video Audit (4hv6R3aUSjs — Zero Color-Coding Fluff)</h3>
              <button class="btn btn-soft btn-sm" onclick="App.toggleAudit()">Close</button>
            </div>
            <div class="grid-3">
              <div class="card-soft"><strong>Kept (${audit.kept.length})</strong><p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">All real analyst skills including Text Surgery, SUMIF, IF/AND/OR, VLOOKUP/XLOOKUP, Dates, IFERROR &amp; Pivot Tables (3:11:53).</p></div>
              <div class="card-soft"><strong>Cut (${audit.cut.length})</strong><p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">100% of manual fonts, cell colors, Data Bars, Icon Sets, and Color Scales removed.</p></div>
              <div class="card-soft"><strong>Upgraded (${audit.added.length})</strong><p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">Added $ padlocks, SUMIFS/COUNTIFS, INDEX+MATCH, Pivot Margin %, Power Query ETL &amp; Goal Seek.</p></div>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* =========================================================
     VIEW 2: PLAYABLE 4-STEP STORYBOOK THEATER
     ========================================================= */
  function setStep(s) {
    if (global.SoundFX) SoundFX.pop();
    AudioTutor.stop();
    state.audioCaption = null;
    state.step = s;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleVoice() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    const hero = HeroCast.getHeroForLesson(lesson.id);
    AudioTutor.toggleCompact(lesson.audio, (info) => {
      state.audioCaption = info.playing ? info.line : null;
      const bar = document.getElementById('stage-audio-bar');
      const btn = document.getElementById('stage-audio-btn');
      if (btn) btn.textContent = info.playing ? 'Stop Voice' : `Hear Reed & ${hero.name}`;
      if (bar) {
        bar.style.display = info.playing && info.line ? 'flex' : 'none';
        if (info.playing && info.line) {
          const spHero = HeroCast.HEROES && HeroCast.HEROES[info.line.speaker];
          const spName = spHero ? spHero.name : 'Reed Richards';
          bar.innerHTML = `<span><strong style="color:#F7B917;">${esc(spName)}:</strong> ${esc(info.line.text)}</span>`;
        }
      }
    });
  }

  function snapMagnet(id) {
    if (state.puzzlePassed) return;
    const item = state.puzzleBank.find((t) => t.id === id);
    if (!item || state.puzzleSnapped.some((s) => s.id === id)) return;
    if (global.SoundFX) SoundFX.snap();
    state.puzzleSnapped.push(item);
    state.puzzleMsg = '';
    render();
  }

  function unsnapMagnet(id) {
    if (state.puzzlePassed) return;
    if (global.SoundFX) SoundFX.pop();
    state.puzzleSnapped = state.puzzleSnapped.filter((s) => s.id !== id);
    state.puzzleMsg = '';
    render();
  }

  function resetMagnets() {
    if (global.SoundFX) SoundFX.pop();
    state.puzzleSnapped = [];
    state.puzzlePassed = false;
    state.puzzleMsg = '';
    render();
  }

  function checkMagnets() {
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!pz) return;
    const h = global.HeroCast ? HeroCast.getHeroForLesson(state.activeLessonId) : null;
    if (state.puzzleSnapped.map((t) => t.text).join('') === pz.correct.join('')) {
      if (global.SoundFX) SoundFX.coin();
      state.puzzlePassed = true;
      state.puzzleMsg = 'YAY! You snapped the magnets in exact order! +10 Bonus Coins!';
      state.xp += 10;
      if (global.HeroWalker && h) HeroWalker.react(h.id, 'cheer', 'Formula magnets locked in! +10 Coins!', true);
      saveState();
    } else {
      if (global.SoundFX) SoundFX.boop();
      state.puzzleMsg = 'Oops! Tap any magnet in the box to pop it back out and try a new order!';
      if (global.HeroWalker && h) HeroWalker.react(h.id, 'think', 'Almost! Pop a magnet out and try a new order!', false);
    }
    render();
  }

  function selectCell(id) {
    if (global.SoundFX) SoundFX.pop();
    state.lessonSelectedCell = id;
    render();
    const inp = document.getElementById('toy-formula-input');
    if (inp) inp.focus();
  }

  function updateFormula(val, rerender) {
    state.lessonGrid[state.lessonSelectedCell] = val;
    if (rerender) render();
  }

  function pasteMagnets() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!lesson || !pz) return;
    if (global.SoundFX) SoundFX.snap();
    state.lessonSelectedCell = lesson.drill.targetCell;
    state.lessonGrid[lesson.drill.targetCell] = pz.correct.join('');
    state.lessonFeedback = { ok: false, msg: 'Reed pasted your magnet formula! Now tap "Run Hero Formula!"' };
    render();
  }

  function toggleHint() { state.lessonShowHint = !state.lessonShowHint; render(); }
  function toggleStoryScript() { state.showStoryScript = !state.showStoryScript; render(); }

  function checkToyGrid() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    const inp = document.getElementById('toy-formula-input');
    if (inp) state.lessonGrid[state.lessonSelectedCell] = inp.value;

    const formula = state.lessonGrid[lesson.drill.targetCell] || '';
    const req = checkReq(formula, lesson.drill.mustContain);
    if (!req.ok) {
      if (global.SoundFX) SoundFX.boop();
      state.lessonFeedback = { ok: false, msg: req.reason };
      render();
      return;
    }

    const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
    const actual = ev[lesson.drill.targetCell];
    if (valuesMatch(actual, lesson.drill.expectedValue)) {
      if (global.SoundFX) SoundFX.fanfare();
      const first = !state.completedLessons[lesson.id];
      state.completedLessons[lesson.id] = true;
      state.lessonWon = true;
      if (first) state.xp += 50;
      state.lessonFeedback = {
        ok: true,
        msg: `WOOHOO! Box ${lesson.drill.targetCell} lit up with "${ExcelEngine.formatDisplay(actual)}"! ${first ? '+50 Gold Coins!' : 'Superstar Replay!'}`,
      };
      if (global.HeroWalker && global.HeroCast) {
        const lh = HeroCast.getHeroForLesson(lesson.id);
        HeroWalker.react(lh.id, 'cheer', lesson.victoryLine || 'BOOM! Mission cleared! Another clue toward unmasking the Final Exam Boss!', true);
      }
      if (first && global.StoryMode && typeof StoryMode.playChapterClear === 'function') {
        const unitObj = CurriculumData.UNITS.find((u) => u.number === lesson.unitNumber);
        if (unitObj && unitObj.lessons.every((l) => state.completedLessons[l.id])) {
          StoryMode.playChapterClear(lesson.unitNumber);
        }
      }
      saveState();
      QuestVisuals.launchConfetti();
    } else {
      if (global.SoundFX) SoundFX.boop();
      state.lessonFeedback = {
        ok: false,
        msg: `Box ${lesson.drill.targetCell} says "${ExcelEngine.formatDisplay(actual)}", but HQ needs "${lesson.drill.expectedValue}". Tap Need a Clue for help!`,
      };
      if (global.HeroWalker && global.HeroCast) {
        const lh = HeroCast.getHeroForLesson(lesson.id);
        HeroWalker.react(lh.id, 'think', 'Close! Tap Need a Clue for my tip!', false);
      }
    }
    render();
  }

  function renderStage() {
    const all = CurriculumData.getAllLessons();
    const idx = all.findIndex((l) => l.id === state.activeLessonId);
    const lesson = all[idx] || all[0];
    const nextL = all[idx + 1] || null;
    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];
    const hero = HeroCast.getHeroForLesson(lesson.id);

    const bannerHtml = `
      <div class="theater-banner room-${lesson.unitNumber}">
        <div>
          <span class="room-tag" style="margin-bottom:6px;">${hero.name} &bull; ${CHAPTER_META[lesson.unitNumber].stone} &bull; Mission ${idx + 1} of ${all.length}</span>
          <h1>${lesson.title}</h1>
        </div>
        <div class="spotlight-dual-art">
          ${HeroCast.renderAvatar(hero.id, { size: 74, mood: state.lessonWon ? 'cheer' : 'idle' })}
          <div class="theater-banner-art">
            <img src="${QuestVisuals.getUnitArtPath(lesson.unitNumber)}" alt="" />
          </div>
        </div>
      </div>
    `;

    let body = '';
    if (state.step === 1) {
      const cpaDone = global.CPAGames ? CPAGames.isCompleted(lesson.id) : true;
      const scriptLines = Array.isArray(lesson.audio) ? lesson.audio : [];
      const whyShort = String(lesson.analogy || '').split(/(?<=[.!])\s+/).slice(0, 2).join(' ');
      body = `
        ${bannerHtml}
        <div class="clarity-3-grid">
          <div class="clarity-box c-what">
            <span class="clarity-tag">1. WHAT YOU LEARN</span>
            <strong>${esc(lesson.title.split(':')[0])}</strong>
            <code>${esc(String(lesson.formula || '').split(' ')[0])}</code>
          </div>
          <div class="clarity-box c-why">
            <span class="clarity-tag">2. WHY IT MATTERS</span>
            <p>${esc(whyShort)}</p>
          </div>
          <div class="clarity-box c-how">
            <span class="clarity-tag">3. WHAT TO DO NOW</span>
            <p>Play the interactive 3D toy below &mdash; just tap or slide, no typing needed!</p>
          </div>
        </div>

        ${global.CPAGames ? CPAGames.renderGame(lesson.id) : ''}

        <div class="story-toggle-row">
          <button class="btn btn-soft btn-sm" onclick="App.toggleStoryScript()">
            ${state.showStoryScript ? 'Hide Marvel Story Dialogue' : `Read ${hero.name} & Reed's Story (${scriptLines.length} lines)`}
          </button>
          <button class="btn btn-soft btn-sm" onclick="App.toggleVoice()">Hear Dialogue Aloud &rarr;</button>
        </div>
        ${state.showStoryScript ? `
          <div class="comic-script-card">
            <div class="comic-script-lines">
              ${scriptLines.map((ln) => {
                const sp = HeroCast.HEROES && HeroCast.HEROES[ln.speaker] ? HeroCast.HEROES[ln.speaker] : hero;
                const isReed = sp.id === 'reed';
                return `
                  <div class="comic-line ${isReed ? 'is-reed' : 'is-hero'}">
                    ${HeroCast.renderAvatar(sp.id, { size: 46, mood: cpaDone ? 'cheer' : 'idle' })}
                    <div class="comic-line-bubble">
                      <span class="comic-line-who" style="color:${sp.accent};">${esc(sp.name)}</span>
                      <p>"${esc(ln.text)}"</p>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
        <div class="stage-footer">
          <button class="btn btn-soft btn-sm" onclick="App.navigate('world')">&larr; Hero Map</button>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${!cpaDone ? `<button class="btn btn-soft btn-sm" onclick="App.setStep(2)">Skip to Formula &rarr;</button>` : ''}
            <button class="btn ${cpaDone ? 'btn-teal' : 'btn-orange'}" onclick="App.setStep(2)">See ${hero.name}'s Formula &rarr;</button>
          </div>
        </div>
      `;
    } else if (state.step === 2) {
      const snappedIds = new Set(state.puzzleSnapped.map((s) => s.id));
      const pMood = state.puzzlePassed ? 'cheer' : (state.puzzleMsg ? 'think' : 'idle');
      const pCoach = state.puzzlePassed
        ? `AWESOME! You locked in my power formula!`
        : (state.puzzleMsg ? `Almost, hero! Pop a magnet back out and try again.` : `Tap the magnets in order to build my formula (+10 Coins)!`);
      body = `
        ${bannerHtml}
        <div class="ctrl-guide"><strong>HOW TO PLAY:</strong> Tap magnets below to snap them in order. Tap a snapped magnet to pop it back out!</div>
        <div class="recipe-banner">
          <div class="recipe-label">HOW THE FORMULA WORKS (PIECE BY PIECE)</div>
          <code class="recipe-code">${esc(lesson.formula)}</code>
          ${Array.isArray(lesson.anatomy) && lesson.anatomy.length ? `
            <div class="anatomy-3d-row">
              ${lesson.anatomy.map((a) => `
                <div class="anatomy-3d-chip">
                  <code>${esc(a.token)}</code>
                  <span>${esc(a.desc)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div style="text-align:center;margin-bottom:10px;">
          <button class="btn btn-soft btn-sm" onclick="App.toggleMotion()">
            ${state.showMotion ? 'Hide Step-by-Step Animation' : 'Watch Step-by-Step Animation'}
          </button>
        </div>
        ${state.showMotion ? MotionViz.renderMotionLesson(lesson.id, lesson.motion) : ''}

        <div class="hero-coach-strip">
          ${HeroCast.renderAvatar(hero.id, { size: 62, mood: pMood })}
          <div>
            <strong>${hero.name}</strong>
            <p>${pCoach}</p>
          </div>
        </div>

        <div style="text-align:center;margin-top:8px;">
          <h3 style="font-size:1.2rem;">${pz.title}</h3>
        </div>

        <div class="magnet-board ${state.puzzlePassed ? 'pass' : ''}">
          ${state.puzzleSnapped.length === 0
            ? '<span style="color:var(--ink-3);font-weight:700;">Tap magnets below to stick them here!</span>'
            : state.puzzleSnapped.map((t, i) => `<button class="magnet-tile c${i % 4}" onclick="App.unsnapMagnet('${t.id}')">${esc(t.text)}</button>`).join('')}
        </div>

        <div class="magnet-bank">
          ${state.puzzleBank.map((t) => `<button class="magnet-tile ${snappedIds.has(t.id) ? 'used' : ''}" onclick="App.snapMagnet('${t.id}')">${esc(t.text)}</button>`).join('')}
        </div>

        ${state.puzzleMsg ? `<div class="cheer-banner ${state.puzzlePassed ? 'ok' : 'warn'}" style="text-align:center;">${esc(state.puzzleMsg)}</div>` : ''}

        <div class="stage-footer">
          <div style="display:flex;gap:8px;">
            <button class="btn btn-soft btn-sm" onclick="App.setStep(1)">&larr; Play Gadget Again</button>
            <button class="btn btn-soft btn-sm" onclick="App.resetMagnets()">Clear Magnets</button>
          </div>
          ${state.puzzlePassed
            ? `<button class="btn btn-teal" onclick="App.setStep(3)">Launch HQ Console &rarr;</button>`
            : `<button class="btn btn-orange" onclick="App.checkMagnets()">Check Magnets &#10003;</button>`}
        </div>
      `;
    } else {
      const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
      const sel = state.lessonSelectedCell || lesson.drill.targetCell;
      const raw = state.lessonGrid[sel] !== undefined ? String(state.lessonGrid[sel]) : '';
      const cMood = state.lessonWon ? 'cheer' : (state.lessonFeedback && !state.lessonFeedback.ok ? 'think' : 'idle');
      const cLine = state.lessonWon
        ? (lesson.victoryLine || `MISSION ACCOMPLISHED! You proved you're ready for the Endgame!`)
        : (state.lessonFeedback && !state.lessonFeedback.ok ? `Check my clue below and fire again!` : lesson.drill.prompt);
      body = `
        ${bannerHtml}
        <div class="ctrl-guide"><strong>HOW TO PLAY:</strong> Tap the glowing box, type <code>=</code> (or click <strong>Use Magnets</strong>), then press <strong>Run Hero Formula!</strong></div>
        <div class="excel-console">
          <div class="excel-console-bar">
            <span>HERO HQ EXCEL CONSOLE &bull; Target: ${lesson.drill.targetCell}</span>
            <span class="console-reward">+50 Coins</span>
          </div>
          <div class="hero-coach-strip" style="background:#FFFFFF;margin-bottom:10px;">
            ${HeroCast.renderAvatar(hero.id, { size: 62, mood: cMood })}
            <div>
              <strong>${hero.name}</strong>
              <p>${esc(cLine)}</p>
            </div>
          </div>

          <div class="toy-formula-bar">
            <span class="toy-cell-badge">${sel}</span>
            <span class="serif" style="font-size:1.35rem;color:var(--ink);">fx</span>
            <input type="text" class="excel-formula-input" id="toy-formula-input" value="${esc(raw)}"
              placeholder="Type = formula or tap Use Magnets..."
              oninput="App.updateFormula(this.value, false)"
              onkeydown="if(event.key==='Enter'){App.updateFormula(this.value, true); App.checkToyGrid();}" />
            <button class="btn btn-soft btn-sm" onclick="App.pasteMagnets()">Use Magnets</button>
          </div>

          <div class="excel-grid-wrap">
            <table class="excel-table">
              <thead><tr><th>#</th>${lesson.drill.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
              <tbody>
                ${Array.from({ length: lesson.drill.rows }, (_, rIdx) => {
                  const r = rIdx + 1;
                  return `<tr><td class="row-hdr">${r}</td>${lesson.drill.cols.map((c) => {
                    const id = c + r;
                    const val = ev[id];
                    const disp = ExcelEngine.formatDisplay(val);
                    const isTarget = id === lesson.drill.targetCell;
                    const cls = [
                      r === 1 ? 'hdr-cell' : '',
                      isTarget ? 'target-cell' : '',
                      sel === id ? 'selected-cell' : '',
                      ExcelEngine.isExcelError(val) ? 'cell-err' : '',
                      isTarget && state.lessonFeedback && state.lessonFeedback.ok ? 'cell-pass' : '',
                    ].filter(Boolean).join(' ');
                    return `<td class="${cls}" onclick="App.selectCell('${id}')">${esc(disp === '' && isTarget ? 'Tap Here!' : disp)}</td>`;
                  }).join('')}</tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        ${state.lessonShowHint ? `<div class="cheer-banner warn"><strong>${hero.name}'s Clue:</strong> ${esc(lesson.drill.hint)}</div>` : ''}
        ${state.lessonFeedback ? `<div class="cheer-banner ${state.lessonFeedback.ok ? 'ok' : 'warn'}">${esc(state.lessonFeedback.msg)}</div>` : ''}
        ${state.lessonWon && global.HeroCast && HeroCast.DOOM_CLUES[lesson.unitNumber - 1] ? `
          <div class="clue-strip">
            <div>
              <span class="clue-tag">CLUE UNLOCKED &bull; ${esc(HeroCast.DOOM_CLUES[lesson.unitNumber - 1].title)}</span>
              <span class="clue-text">${esc(HeroCast.DOOM_CLUES[lesson.unitNumber - 1].text)}</span>
            </div>
          </div>
        ` : ''}

        <div class="stage-footer">
          <div style="display:flex;gap:8px;">
            <button class="btn btn-soft btn-sm" onclick="App.setStep(2)">&larr; Formula</button>
            <button class="btn btn-soft btn-sm" onclick="App.toggleHint()">${state.lessonShowHint ? 'Hide Clue' : 'Need a Clue?'}</button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${!state.lessonWon
              ? `<button class="btn btn-teal" onclick="App.checkToyGrid()">Run Hero Formula! &#10003;</button>`
              : (nextL
                ? `<button class="btn btn-soft btn-sm" onclick="App.navigate('world')">Hero Map</button>
                   <button class="btn btn-orange" onclick="App.playMission('${nextL.id}')">Next Mission &rarr;</button>`
                : `<button class="btn btn-gold" onclick="App.navigate('exam')">All 20 Done! Unmask the Final Boss &rarr;</button>`)}
          </div>
        </div>
      `;
    }

    const stepLabels = ['1. Understand (Why)', '2. Build Blocks (How)', '3. Try It Live (Do)'];
    return `
      <div class="stage-shell">
        <div class="stage-top">
          <button class="btn btn-soft btn-sm" onclick="App.navigate('world')">&larr; Map</button>
          <div class="cpa-stepper" role="tablist" aria-label="Mission steps">
            ${stepLabels.map((lbl, i) => {
              const n = i + 1;
              const cls = n < state.step ? 'done' : (n === state.step ? 'current' : '');
              return `<button class="cpa-step-btn ${cls}" onclick="App.setStep(${n})">${n < state.step ? '&#10003; ' : ''}${lbl}</button>`;
            }).join('')}
          </div>
          <button class="btn btn-ink btn-sm" id="stage-audio-btn" onclick="App.toggleVoice()">
            ${AudioTutor.isPlaying() ? 'Stop Voice' : `Hear Reed &amp; ${hero.name}`}
          </button>
        </div>

        <div class="audio-banner" id="stage-audio-bar" style="display:${state.audioCaption ? 'flex' : 'none'};">
          ${state.audioCaption ? `<span><strong>${state.audioCaption.speaker}:</strong> ${esc(state.audioCaption.text)}</span>` : ''}
        </div>

        <article class="story-theater">${body}</article>
      </div>
    `;
  }

  /* =========================================================
     VIEW 3: TOY ARCADE (Pivot Buckets, Washing Machine, Goal Seek)
     ========================================================= */
  function setArcadeTab(t) {
    if (global.SoundFX) SoundFX.pop();
    state.arcadeTab = t;
    const labHosts = { pivot: 'magneto', pq: 'thing', goalseek: 'loki', free: 'reed' };
    if (global.HeroWalker) HeroWalker.setScene('arcade', labHosts[t] || 'magneto');
    render();
  }
  function selectFreeCell(id) { state.freeSelectedCell = id; render(); }
  function updateFreeFormula(val, rr) { state.freeGrid[state.freeSelectedCell] = val; if (rr) render(); }
  function resetFree() {
    state.freeGrid = {
      A1: 'Toy', B1: 'Zone', C1: 'Sold', D1: 'Price', E1: 'Coins',
      A2: 'Robot', B2: 'North', C2: 12, D2: 50, E2: '=C2*D2',
      A3: 'Blocks', B3: 'South', C3: 20, D3: 25, E3: '=C3*D3',
      A4: 'Puzzle', B4: 'North', C4: 15, D4: 30, E4: '=C4*D4',
      A5: 'Rocket', B5: 'East', C5: 10, D5: 80, E5: '=C5*D5',
      A6: 'Total', B6: '', C6: '=SUM(C2:C5)', D6: '', E6: '=SUM(E2:E5)',
    };
    state.freeSelectedCell = 'E6';
    render();
  }

  function renderArcade() {
    const ev = ExcelEngine.evaluateSheet(state.freeGrid);
    const sel = state.freeSelectedCell;
    const raw = state.freeGrid[sel] !== undefined ? String(state.freeGrid[sel]) : '';
    const labHosts = { pivot: 'magneto', pq: 'thing', goalseek: 'loki', free: 'reed' };
    const labTips = {
      pivot: 'Magnetize 10 mission rows into neat squad buckets in 1 click!',
      pq: "It's clobberin' time for blank rows and messy text with Power Query!",
      goalseek: 'Bend timelines backward with the Reverse Profit Calculator!',
      free: 'Test any Baxter-level formula right here on the live grid!',
    };
    const host = HeroCast.HEROES[labHosts[state.arcadeTab] || 'magneto'];
    return `
      <div class="world-wrap">
        <div class="view-banner" style="--room-tint:var(--lavender);">
          <div>
            <span class="comic-kicker" style="background:var(--hero-blue);color:#FFFFFF;">GADGET LAB &bull; HOSTED BY ${host.name.toUpperCase()}</span>
            <h1 style="font-size:2.1rem;margin-top:4px;">Avengers <span class="serif">Gadget</span> Lab</h1>
            <p style="font-size:0.94rem;color:var(--ink-2);margin-top:4px;"><strong>${host.name}:</strong> "${labTips[state.arcadeTab]}"</p>
          </div>
          <div class="spotlight-dual-art">
            ${HeroCast.renderAvatar(host.id, { size: 84, mood: 'cheer' })}
            <div class="view-banner-art" style="width:76px;height:76px;">
              <img src="assets/unit-5-pivot.jpg" alt="" style="width:62px;height:62px;" />
            </div>
          </div>
        </div>
        <div class="tab-pills">
          <button class="slicer-chip ${state.arcadeTab === 'pivot' ? 'active' : ''}" onclick="App.setArcadeTab('pivot')">1. Magic Toy Buckets (Pivot)</button>
          <button class="slicer-chip ${state.arcadeTab === 'pq' ? 'active' : ''}" onclick="App.setArcadeTab('pq')">2. LEGO Washing Machine (Power Query)</button>
          <button class="slicer-chip ${state.arcadeTab === 'goalseek' ? 'active' : ''}" onclick="App.setArcadeTab('goalseek')">3. Magic Reverse Slider (Goal Seek)</button>
          <button class="slicer-chip ${state.arcadeTab === 'free' ? 'active' : ''}" onclick="App.setArcadeTab('free')">4. Free Toy-Box Grid</button>
        </div>

        ${state.arcadeTab === 'pivot' ? '<div id="pivot-lab-root"></div>' : ''}
        ${state.arcadeTab === 'pq' ? '<div id="pq-lab-root"></div>' : ''}
        ${state.arcadeTab === 'goalseek' ? '<div id="goalseek-lab-root"></div>' : ''}
        ${state.arcadeTab === 'free' ? `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <h3>Free Toy-Box Excel Playground</h3>
              <button class="btn btn-soft btn-sm" onclick="App.resetFree()">Reset</button>
            </div>
            <div class="toy-formula-bar">
              <span class="toy-cell-badge">${sel}</span>
              <span class="serif" style="font-size:1.3rem;">fx</span>
              <input type="text" class="excel-formula-input" id="free-inp" value="${esc(raw)}"
                oninput="App.updateFreeFormula(this.value, false)"
                onkeydown="if(event.key==='Enter'){App.updateFreeFormula(this.value, true);}" />
              <button class="btn btn-ink btn-sm" onclick="App.updateFreeFormula(document.getElementById('free-inp').value, true)">Run</button>
            </div>
            <div class="excel-grid-wrap">
              <table class="excel-table">
                <thead><tr><th>#</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr></thead>
                <tbody>
                  ${[1, 2, 3, 4, 5, 6].map((r) => `<tr><td class="row-hdr">${r}</td>${['A', 'B', 'C', 'D', 'E'].map((c) => {
                    const id = c + r;
                    const val = ev[id];
                    return `<td class="${r === 1 ? 'hdr-cell' : ''} ${sel === id ? 'selected-cell' : ''} ${ExcelEngine.isExcelError(val) ? 'cell-err' : ''}" onclick="App.selectFreeCell('${id}')">${esc(ExcelEngine.formatDisplay(val))}</td>`;
                  }).join('')}</tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* =========================================================
     VIEW 4: GOLDEN CROWN CHAMPIONSHIP (100-MARK EXAM)
     ========================================================= */
  function fmtTime(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

  function startExam(timed) {
    if (global.SoundFX) SoundFX.pop();
    if (state.examTimerId) clearInterval(state.examTimerId);
    state.examStarted = true;
    state.examSubmitted = false;
    state.examTimed = timed;
    state.examSecondsLeft = 3600;
    state.examIndex = 0;
    state.examShowHint = false;
    state.examMcqAnswers = {};
    state.examProbFormulas = {};
    state.examResult = null;
    if (global.HeroWalker) HeroWalker.setScene('exam', 'doom');
    if (timed) {
      state.examTimerId = setInterval(() => {
        state.examSecondsLeft--;
        const t = document.getElementById('crown-timer');
        if (t) t.textContent = fmtTime(Math.max(0, state.examSecondsLeft));
        if (state.examSecondsLeft <= 0) submitExam();
      }, 1000);
    }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function exitExam() {
    if (state.examTimerId) { clearInterval(state.examTimerId); state.examTimerId = null; }
    state.examStarted = false;
    state.examSubmitted = false;
    navigate('world');
  }

  function setExamIndex(i) {
    if (global.SoundFX) SoundFX.pop();
    const tot = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    state.examIndex = Math.max(0, Math.min(tot - 1, i));
    state.examShowHint = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleExamHint() {
    if (global.SoundFX) SoundFX.pop();
    state.examShowHint = !state.examShowHint;
    render();
  }

  function answerMcq(qId, oIdx) {
    if (state.examSubmitted) return;
    if (global.SoundFX) SoundFX.snap();
    state.examMcqAnswers[qId] = oIdx;
    render();
  }

  function updateExamProb(pId, val) {
    if (state.examSubmitted) return;
    state.examProbFormulas[pId] = val;
    const p = ExamData.PROBLEMS.find((x) => x.id === pId);
    if (!p) return;
    const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: val });
    const el = document.getElementById(`ex-prev-${pId}`);
    if (el) {
      const d = ExcelEngine.formatDisplay(ev[p.targetCell]);
      el.textContent = d === '' ? 'Tap Here!' : d;
      el.classList.toggle('cell-err', ExcelEngine.isExcelError(ev[p.targetCell]));
    }
  }

  function submitExam() {
    if (state.examTimerId) { clearInterval(state.examTimerId); state.examTimerId = null; }
    state.examSubmitted = true;
    let mcqScore = 0, probScore = 0;
    const unitScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const probDetails = {};

    for (const q of ExamData.MCQS) {
      if (state.examMcqAnswers[q.id] === q.answer) { mcqScore += q.marks; unitScores[q.unit] += q.marks; }
    }
    for (const p of ExamData.PROBLEMS) {
      const raw = (state.examProbFormulas[p.id] || '').trim();
      const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: raw });
      const actual = ev[p.targetCell];
      const req = checkReq(raw, p.mustContain);
      const passed = req.ok && valuesMatch(actual, p.expectedValue);
      if (passed) { probScore += p.marks; unitScores[p.unit] += p.marks; }
      probDetails[p.id] = { passed, reason: passed ? 'Superstar formula!' : (!req.ok ? req.reason : `Got "${ExcelEngine.formatDisplay(actual)}", expected "${p.expectedValue}".`) };
    }

    const total = mcqScore + probScore;
    state.examResult = { total, mcqScore, probScore, unitScores, probDetails };
    if (state.bestExamScore === null || total > state.bestExamScore) {
      state.bestExamScore = total;
      if (total >= 80) state.xp += 200;
      if (first && global.StoryMode && typeof StoryMode.playChapterClear === 'function') {
        const unitObj = CurriculumData.UNITS.find((u) => u.number === lesson.unitNumber);
        if (unitObj && unitObj.lessons.every((l) => state.completedLessons[l.id])) {
          StoryMode.playChapterClear(lesson.unitNumber);
        }
      }
      saveState();
    }
    if (total >= 80) {
      if (global.SoundFX) SoundFX.fanfare();
      QuestVisuals.launchConfetti();
    }
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setStudentName(v) { state.studentName = v; saveState(); }

  function renderExam() {
    if (!state.examStarted) {
      return `
        <div class="stage-shell">
          <article class="story-theater" style="text-align:center;">
            <div class="reveal-banner">
              <span class="clue-tag" style="background:var(--marvel-red);color:#FFFFFF;">UNMASKED! FINAL EXAM BOSS REVEAL</span>
              <div style="font-family:var(--font-serif);font-size:1.55rem;letter-spacing:0.05em;margin-top:4px;">IT WAS DOCTOR DOOM ALL ALONG!</div>
            </div>
            <div class="vs-faceoff" style="margin:14px 0;">
              <div class="vs-fighter">
                ${HeroCast.renderFullBody('reed', { mood: 'cheer', facing: 'right' })}
                <strong>Reed Richards</strong>
              </div>
              <div class="vs-badge">VS</div>
              <div class="vs-fighter">
                ${HeroCast.renderFullBody('doom', { mood: 'idle', facing: 'left' })}
                <strong>Doctor Doom</strong>
              </div>
            </div>
            <img src="assets/boss-crown.jpg" alt="" class="theater-hero-art" style="width:88px;height:88px;margin-bottom:8px;" />
            <div class="comic-bubble" style="text-align:left;max-width:580px;margin:0 auto 16px;">
              <strong>Doctor Doom:</strong> "You followed my emerald sparks, green cloak, Latverian magic, and iron mask all the way here — now face <strong>DOCTOR DOOM</strong> in the 100-Mark Final Exam!"
            </div>
            <p style="font-size:0.96rem;color:var(--ink-2);max-width:520px;margin:0 auto 18px;">
              25 Hero Detective Quizzes (50 marks) + 10 Live HQ Grids (50 marks). Score <strong>80+</strong> to defeat Doctor Doom — and tap <strong>Need Reed's Hint?</strong> anytime!
            </p>
            <div style="max-width:340px;margin:0 auto 22px;text-align:left;">
              <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:6px;">Your Champion Name:</label>
              <input type="text" class="excel-formula-input" style="border:2px solid var(--line);border-radius:14px;padding:10px 14px;background:var(--sky);width:100%;"
                value="${esc(state.studentName)}" oninput="App.setStudentName(this.value)" />
            </div>
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
              <button class="btn btn-gold" onclick="App.startExam(true)">Start 60-Min Championship &rarr;</button>
              <button class="btn btn-soft" onclick="App.startExam(false)">Relaxed Practice Mode</button>
            </div>
          </article>
        </div>
      `;
    }

    if (state.examSubmitted && state.examResult) {
      const res = state.examResult;
      const passed = res.total >= 80;
      const weak = [1, 2, 3, 4, 5].filter((u) => res.unitScores[u] < 16);
      return `
        <div class="stage-shell">
          <article class="story-theater">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
              <div>
                <span class="room-tag" style="--room-color:${passed ? 'var(--teal-dark)' : 'var(--orange-dark)'};--room-tint:${passed ? 'var(--mint)' : 'var(--peach)'};">
                  ${passed ? 'GOLDEN CROWN UNLOCKED!' : 'ALMOST THERE — LET\'S REPLAY!'}
                </span>
                <h1 style="font-size:2.2rem;" class="tabular">Score: ${res.total} / 100</h1>
                <p style="color:var(--ink-2);">Quizzes: <strong>${res.mcqScore}/50</strong> &bull; Live Grids: <strong>${res.probScore}/50</strong></p>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-soft btn-sm" onclick="App.exitExam()">Back to World</button>
                <button class="btn btn-orange btn-sm" onclick="App.startExam(${state.examTimed})">Play Again</button>
              </div>
            </div>

            ${[1, 2, 3, 4, 5].map((u) => {
              const sc = res.unitScores[u];
              const pct = Math.round((sc / 20) * 100);
              return `<div class="bar-visual-row"><div class="bar-label">Chapter ${u}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(12, pct)}%;background:${sc >= 16 ? 'var(--teal)' : 'var(--orange)'};">${sc}/20</div></div></div>`;
            }).join('')}

            ${weak.length ? `
              <div class="hero-coach-strip" style="margin-top:16px;background:var(--peach);">
                ${HeroCast.renderAvatar('reed', { size: 62, mood: 'think' })}
                <div>
                  <strong>Reed Richards</strong>
                  <p>Train in Chapter${weak.length > 1 ? 's' : ''} ${weak.join(', ')} to turn every bar green and defeat Doctor Doom!</p>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
                    ${weak.map((u) => `<button class="btn btn-teal btn-sm" onclick="App.playMission('${CurriculumData.UNITS[u - 1].lessons[0].id}')">Train Chapter ${u}</button>`).join('')}
                  </div>
                </div>
              </div>
            ` : ''}

            ${passed ? `
              <div class="certificate-card">
                <img src="assets/boss-crown.jpg" alt="" style="width:88px;height:88px;object-fit:contain;mix-blend-mode:multiply;margin-bottom:8px;" />
                <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;color:var(--gold-dark);">Official Avenger Data Analyst Certificate</div>
                <h2 class="serif" style="font-size:2.8rem;margin:10px 0 6px;">${esc(state.studentName)}</h2>
                <p style="color:var(--ink-2);max-width:480px;margin:0 auto 14px;">Cleared Reed Richards's 2-Day Avengers: Excel Initiative Academy and defeated Doctor Doom with <strong>${res.total} / 100</strong>!</p>
                ${HeroCast.renderSquadStrip(null)}
                <div style="margin-top:16px;">
                  <button class="btn btn-ink btn-sm" onclick="window.print()">Print / Save Certificate PDF</button>
                </div>
              </div>
            ` : ''}

            <details style="margin-top:16px;">
              <summary style="cursor:pointer;font-weight:800;font-size:0.94rem;">See All 35 Answers &amp; Explanations</summary>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
                ${ExamData.MCQS.map((q, i) => {
                  const ok = state.examMcqAnswers[q.id] === q.answer;
                  return `<div class="card-soft" style="border-left:4px solid ${ok ? 'var(--teal)' : 'var(--rose)'};font-size:0.86rem;"><strong>Q${i + 1}:</strong> ${esc(q.q)}<br/><strong style="color:${ok ? 'var(--teal-dark)' : 'var(--rose)'};">${ok ? 'Right! (+2)' : 'Answer: ' + esc(q.options[q.answer])}</strong> &mdash; ${esc(q.explain)}</div>`;
                }).join('')}
                ${ExamData.PROBLEMS.map((p, i) => {
                  const d = res.probDetails[p.id];
                  return `<div class="card-soft" style="border-left:4px solid ${d.passed ? 'var(--teal)' : 'var(--rose)'};font-size:0.86rem;"><strong>Grid ${i + 1}:</strong> ${esc(p.prompt)}<br/><strong style="color:${d.passed ? 'var(--teal-dark)' : 'var(--rose)'};">${d.passed ? 'Passed! (+5)' : esc(d.reason)}</strong> | <code>${esc(p.solution)}</code></div>`;
                }).join('')}
              </div>
            </details>
          </article>
        </div>
      `;
    }

    const totalQ = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    const isMcq = state.examIndex < ExamData.MCQS.length;
    let body = '';
    if (isMcq) {
      const q = ExamData.MCQS[state.examIndex];
      const qHero = HeroCast.getHeroForUnit(q.unit);
      const chosen = state.examMcqAnswers[q.id];
      body = `
        <div class="exam-hero-bar">
          ${HeroCast.renderAvatar(qHero.id, { size: 58, mood: chosen !== undefined ? 'cheer' : 'idle' })}
          <div>
            <strong>${qHero.name} &bull; Chapter ${q.unit} Quiz</strong>
            <p>${chosen !== undefined ? 'Locked in! Ready for the next round.' : 'Pick the best analyst answer below!'}</p>
          </div>
        </div>
        <span class="room-tag" style="--room-color:var(--cobalt);--room-tint:var(--lavender);">Detective Quiz ${state.examIndex + 1} of 25 &bull; 2 Marks</span>
        <h2 style="font-size:1.32rem;line-height:1.38;">${esc(q.q)}</h2>
        <div class="mcq-options">
          ${q.options.map((opt, oIdx) => `
            <button class="mcq-opt ${chosen === oIdx ? 'selected' : ''}" onclick="App.answerMcq('${q.id}', ${oIdx})">
              <span class="opt-key">${String.fromCharCode(65 + oIdx)}</span>
              <span>${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else {
      const pIdx = state.examIndex - ExamData.MCQS.length;
      const p = ExamData.PROBLEMS[pIdx];
      const pHero = HeroCast.getHeroForUnit(p.unit);
      const cur = state.examProbFormulas[p.id] || '';
      const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: cur });
      body = `
        <div class="exam-hero-bar">
          ${HeroCast.renderAvatar(pHero.id, { size: 58, mood: cur.startsWith('=') ? 'cheer' : 'idle' })}
          <div>
            <strong>${pHero.name} &bull; Chapter ${p.unit} Live Grid</strong>
            <p>Write your formula in cell <strong>${p.targetCell}</strong> to score +5 marks!</p>
          </div>
        </div>
        <span class="room-tag" style="--room-color:var(--orange);--room-tint:var(--peach);">Live HQ Grid ${pIdx + 1} of 10 &bull; 5 Marks</span>
        <h2 style="font-size:1.22rem;line-height:1.38;margin-bottom:8px;">${esc(p.prompt)}</h2>
        <div class="toy-formula-bar">
          <span class="toy-cell-badge">${p.targetCell}</span>
          <span class="serif" style="font-size:1.3rem;">fx</span>
          <input type="text" class="excel-formula-input" value="${esc(cur)}"
            placeholder="Write your Excel formula for ${p.targetCell}..."
            oninput="App.updateExamProb('${p.id}', this.value)" />
        </div>
        <div class="excel-grid-wrap">
          <table class="excel-table">
            <thead><tr><th>#</th>${p.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${Array.from({ length: p.rows }, (_, rIdx) => {
                const r = rIdx + 1;
                return `<tr><td class="row-hdr">${r}</td>${p.cols.map((c) => {
                  const id = c + r;
                  const isTarget = id === p.targetCell;
                  const val = ev[id];
                  const d = ExcelEngine.formatDisplay(val);
                  return `<td class="${r === 1 ? 'hdr-cell' : ''} ${isTarget ? 'target-cell' : ''} ${ExcelEngine.isExcelError(val) ? 'cell-err' : ''}" ${isTarget ? `id="ex-prev-${p.id}"` : ''}>${esc(d === '' && isTarget ? 'Tap Here!' : d)}</td>`;
                }).join('')}</tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    const activeHintHtml = isMcq
      ? (() => {
          const q = ExamData.MCQS[state.examIndex];
          const meta = CHAPTER_META[q.unit] || CHAPTER_META[1];
          return `Reed Richards's Hint (Chapter ${q.unit} &mdash; ${meta.stone}): Think carefully about how <strong>${meta.name}</strong> prevents errors or automates reports &mdash; eliminate any option about manual colors or doing it by hand!`;
        })()
      : (() => {
          const p = ExamData.PROBLEMS[state.examIndex - ExamData.MCQS.length];
          return `Reed Richards's Hint: Put your formula in cell <strong>${p.targetCell}</strong>, start with <code>=</code>, and make sure you use: <strong>${esc(p.mustContain.join(' and '))}</strong>!`;
        })();

    return `
      <div class="stage-shell">
        <div class="stage-top">
          <button class="btn btn-soft btn-sm" onclick="App.exitExam()">Exit</button>
          <strong class="tabular">Round ${state.examIndex + 1} of ${totalQ}</strong>
          <div style="display:flex;gap:8px;align-items:center;">
            ${state.examTimed ? `<span class="hud-badge coins tabular" id="crown-timer">${fmtTime(state.examSecondsLeft)}</span>` : ''}
            <button class="btn btn-gold btn-sm" onclick="App.submitExam()">Finish &amp; Score</button>
          </div>
        </div>

        <article class="story-theater">
          ${body}
          ${state.examShowHint ? `
            <div class="exam-hint-box">
              ${HeroCast.renderAvatar('reed', { size: 54, mood: 'think' })}
              <p>${activeHintHtml}</p>
            </div>
          ` : ''}
          <div class="stage-footer">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-soft btn-sm" ${state.examIndex === 0 ? 'disabled' : ''} onclick="App.setExamIndex(${state.examIndex - 1})">&larr; Previous</button>
              <button class="btn btn-soft btn-sm" onclick="App.toggleExamHint()">${state.examShowHint ? 'Hide Hint' : "Need Reed's Hint?"}</button>
            </div>
            ${state.examIndex < totalQ - 1
              ? `<button class="btn btn-orange" onclick="App.setExamIndex(${state.examIndex + 1})">Next Round &rarr;</button>`
              : `<button class="btn btn-gold" onclick="App.submitExam()">Finish &amp; Claim Crown! &#10003;</button>`}
          </div>
        </article>
      </div>
    `;
  }

  /* =========================================================
     VIEW 5: NEXT WORLDS — COMING SOON (3-MONTH BA PATH)
     ========================================================= */
  function toggleNotify(id) {
    if (global.SoundFX) SoundFX.coin();
    state.roadmapNotify[id] = !state.roadmapNotify[id];
    saveState();
    toast(state.roadmapNotify[id] ? 'Saved to your Next Worlds list!' : 'Removed.');
    render();
  }

  function renderSoon() {
    const modHero = {
      'ba-excel': 'reed',
      'ba-stats': 'loki',
      'ba-sql': 'shuri',
      'ba-powerbi': 'cyclops',
      'ba-tableau': 'torch',
      'ba-core': 'sam',
    };
    return `
      <div class="world-wrap">
        <div class="view-banner" style="--room-tint:var(--butter);">
          <div>
            <span class="comic-kicker" style="background:var(--hero-gold);">PHASE 2 MULTIVERSE &bull; 3-MONTH ROADMAP</span>
            <h1 style="font-size:2.1rem;margin-top:4px;">Phase 2 Multiverse &mdash; <span class="serif">Coming Soon!</span></h1>
            <p style="font-size:0.94rem;color:var(--ink-2);margin-top:4px;"><strong>Reed Richards:</strong> "Master Excel in 2 days first — then unlock SQL, Power BI, Tableau &amp; BA Storytelling!"</p>
          </div>
          <div class="spotlight-dual-art">
            ${HeroCast.renderAvatar('reed', { size: 84, mood: 'idle' })}
            <div class="view-banner-art map-thumb" style="width:76px;height:76px;">
              <img src="assets/map-bg.jpg" alt="" />
            </div>
          </div>
        </div>
        <div class="grid-2">
          ${RoadmapData.ROADMAP_MODULES.map((mod) => {
            const live = mod.status === 'LIVE';
            const saved = !!state.roadmapNotify[mod.id];
            const hId = modHero[mod.id] || 'reed';
            const h = HeroCast.HEROES[hId];
            return `
              <div class="card" style="${live ? 'border-color:var(--ink);background:var(--mint);' : ''}">
                <div class="roadmap-card-head">
                  ${HeroCast.renderAvatar(hId, { size: 62, mood: live ? 'cheer' : 'idle' })}
                  <div>
                    <span class="room-tag" style="--room-color:${live ? 'var(--teal-dark)' : 'var(--orange-dark)'};--room-tint:${live ? 'var(--mint)' : 'var(--peach)'};margin-bottom:4px;">
                      ${live ? 'PLAYING NOW — 2 DAYS' : 'COMING SOON'}
                    </span>
                    <h2 style="font-size:1.3rem;">${mod.title}</h2>
                    <div style="font-size:0.74rem;font-weight:800;color:var(--ink-3);">Lead Hero: ${h.name}</div>
                  </div>
                </div>
                <p style="font-size:0.9rem;color:var(--ink-2);margin:10px 0 14px;">${mod.analogy}</p>
                ${live
                  ? `<button class="btn btn-teal btn-sm" onclick="App.navigate('world')">Play Excel Academy &rarr;</button>`
                  : `<button class="btn btn-sm ${saved ? 'btn-ink' : 'btn-soft'}" onclick="App.toggleNotify('${mod.id}')">${saved ? 'Saved!' : 'Notify Me When Open'}</button>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* =========================================================
     MAIN RENDER
     ========================================================= */
  function render() {
    const root = document.getElementById('app-root');
    if (!root) return;
    let body = '';
    if (state.view === 'world') body = renderWorld();
    else if (state.view === 'stage') body = renderStage();
    else if (state.view === 'arcade') body = renderArcade();
    else if (state.view === 'exam') body = renderExam();
    else if (state.view === 'soon') body = renderSoon();

    root.innerHTML = renderTopBar() + body;

    if (state.view === 'arcade') {
      if (state.arcadeTab === 'pivot') MotionViz.renderPivotLab('pivot-lab-root');
      if (state.arcadeTab === 'pq') MotionViz.renderPowerQueryLab('pq-lab-root');
      if (state.arcadeTab === 'goalseek') MotionViz.renderGoalSeekLab('goalseek-lab-root', 5000);
    }
  }

  function init() {
    loadState();
    render();
    if (global.HeroWalker && typeof HeroWalker.init === 'function') {
      HeroWalker.init();
    }
    if (global.StoryMode && typeof StoryMode.init === 'function') {
      StoryMode.init();
    }
  }

  global.App = {
    getStudentName: () => state.studentName,
    navigate,
    pokeBeep,
    toggleMute,
    toggleAudit,
    toggleScience,
    toggleMotion,
    selectChapter,
    rerenderStage: render,
    playMission,
    setStep,
    toggleVoice,
    snapMagnet,
    unsnapMagnet,
    resetMagnets,
    checkMagnets,
    selectCell,
    updateFormula,
    pasteMagnets,
    toggleHint,
    toggleStoryScript,
    checkToyGrid,
    setArcadeTab,
    selectFreeCell,
    updateFreeFormula,
    resetFree,
    startExam,
    exitExam,
    setExamIndex,
    toggleExamHint,
    answerMcq,
    updateExamProb,
    submitExam,
    setStudentName,
    toggleNotify,
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
