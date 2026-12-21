/* =========================================================
   js/app.js
   Beep's Excel Adventure — Interactive Storybook Experience
   Class 1–2 Friendly | Real Business Analyst Excel Engine
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'excelclass1_gamified_v2';

  const CHAPTER_META = {
    1: { name: 'The Padlock Vault',         blurb: 'Lock prices tight & clean up messy toy lists!' },
    2: { name: 'Word-Scissors Workshop',    blurb: 'Snip secret toy codes, add totals & count days!' },
    3: { name: 'Robot Decision Factory',    blurb: 'Teach Beep to sort coins, decide bonuses & catch errors!' },
    4: { name: 'Treasure Map Tower',        blurb: 'Hunt for hidden toys left and right in 1 second!' },
    5: { name: 'Magic Bucket Castle',       blurb: 'Sort 10,000 toys with Pivot Buckets & Power Query!' },
  };

  const BEEP_QUOTES = [
    'Hi friend! I am Beep! Help me run my Candy & Toy Shop and you will master Analyst Excel in 2 days!',
    'Every scary Excel formula is just a tiny 3-step robot recipe. Tap any Chapter Room to play!',
    'Collect all 5 shiny 3D Chapter Stickers, then win the Golden Crown in the 100-Mark Championship!',
    'Psst! No boring color-coding homework here — only real magic tricks that Business Analysts use!',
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

    // Active Mission Stage (3-Stage Bruner CPA Loop: 1 Concrete | 2 Pictorial | 3 Abstract)
    activeLessonId: 'u1-l1',
    step: 1,
    showMotion: false,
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
    if (!t.startsWith('=')) return { ok: false, reason: 'Start with "=" to wake up Beep the Excel Robot!' };
    const up = t.toUpperCase();
    for (const m of must || []) {
      if (!up.includes(m.toUpperCase())) return { ok: false, reason: `Use ${m} in your magic formula!` };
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
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function pokeBeep() {
    if (global.SoundFX) SoundFX.coin();
    state.beepQuoteIdx = (state.beepQuoteIdx + 1) % BEEP_QUOTES.length;
    render();
  }

  function toggleMute() {
    if (global.SoundFX) SoundFX.toggleMute();
    render();
  }

  function toggleAudit() { state.showAudit = !state.showAudit; render(); }
  function toggleScience() { state.showScience = !state.showScience; render(); }
  function toggleMotion() { state.showMotion = !state.showMotion; render(); }

  function playMission(lessonId) {
    if (global.SoundFX) SoundFX.pop();
    AudioTutor.stop();
    state.audioCaption = null;
    const all = CurriculumData.getAllLessons();
    const lesson = all.find((l) => l.id === lessonId) || all[0];
    state.activeLessonId = lesson.id;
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
            <img src="assets/mascot-robot.jpg" alt="" />
            <span class="play-brand-title">Beep's <span class="serif">Excel</span> World</span>
          </div>

          <nav class="play-nav">
            <button class="play-nav-btn ${state.view === 'world' ? 'active' : ''}" onclick="App.navigate('world')">Story World</button>
            <button class="play-nav-btn ${state.view === 'arcade' ? 'active' : ''}" onclick="App.navigate('arcade')">Toy Arcade</button>
            <button class="play-nav-btn ${state.view === 'exam' ? 'active' : ''}" onclick="App.navigate('exam')">Crown Exam</button>
            <button class="play-nav-btn ${state.view === 'soon' ? 'active' : ''}" onclick="App.navigate('soon')">Next Worlds</button>
          </nav>

          <div class="coin-hud">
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
     VIEW 1: STORYBOOK ADVENTURE WORLD HUB
     ========================================================= */
  function renderWorld() {
    const all = CurriculumData.getAllLessons();
    const doneCount = all.filter((l) => state.completedLessons[l.id]).length;
    const nextL = getNextLesson();
    const audit = CurriculumData.VIDEO_AUDIT;

    return `
      <div class="world-wrap">
        <!-- Living Interactive Beep Companion Stage -->
        <section class="beep-stage">
          <div class="beep-character" onclick="App.pokeBeep()" title="Tap Beep to say hi!">
            <img src="assets/mascot-robot.jpg" alt="Beep the Robot" />
            <div style="font-size:0.74rem;font-weight:800;color:var(--ink-3);margin-top:4px;">Tap Beep!</div>
          </div>

          <div>
            <span class="room-tag" style="--room-color:var(--orange);--room-tint:var(--peach);">2-Day Story Adventure &bull; Zero Fluff</span>
            <h1 style="font-size:clamp(1.85rem,3vw,2.55rem);">Run Beep's Toy Shop &amp; <span class="serif">Master Excel</span> in 2 Days!</h1>
            <div class="speech-bubble">"${BEEP_QUOTES[state.beepQuoteIdx]}"</div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
              <button class="btn btn-orange" onclick="App.playMission('${nextL.id}')">
                ${doneCount > 0 ? `Play Next: ${nextL.title.split(':')[0]}` : 'Start Chapter 1 Adventure'} &rarr;
              </button>
              <button class="btn btn-soft btn-sm" onclick="App.navigate('arcade')">Play Pivot &amp; ETL Games</button>
              <button class="btn btn-soft btn-sm" onclick="App.toggleScience()">${state.showScience ? 'Hide' : 'Learning Science (CPA + Zero-Stress)'}</button>
              <button class="btn btn-soft btn-sm" onclick="App.toggleAudit()">${state.showAudit ? 'Hide' : 'Parent / Analyst Audit'}</button>
            </div>
          </div>
        </section>

        ${state.showScience ? `
          <div class="card" style="margin-bottom:24px;border-color:var(--cobalt);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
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
                <p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">One single topic at a time. Calm matte Montessori canvas, big tactile targets, and progressive disclosure so a Class 1–2 learner never feels overwhelmed.</p>
              </div>
              <div class="card-soft">
                <strong>3. Zero Color-Coding Fluff</strong>
                <p style="font-size:0.84rem;color:var(--ink-2);margin-top:4px;">Audited against <code>4hv6R3aUSjs</code>: every cosmetic formatting chapter was cut so 100% of energy builds real Business Analyst fluency.</p>
              </div>
            </div>
          </div>
        ` : ''}

        ${state.showAudit ? `
          <div class="card" style="margin-bottom:24px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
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

        <!-- Collectible 3D Sticker Shelf -->
        <section class="sticker-shelf">
          <div>
            <h3 style="font-size:1.15rem;">Your 3D Sticker Book</h3>
            <p style="font-size:0.84rem;color:var(--ink-2);">${doneCount} of ${all.length} missions cleared &mdash; finish every Chapter to unlock its 3D sticker!</p>
          </div>
          <div class="sticker-slots">
            ${CurriculumData.UNITS.map((u) => {
              const cleared = u.lessons.every((l) => state.completedLessons[l.id]);
              return `
                <div class="sticker-slot ${cleared ? 'unlocked' : ''}" title="Chapter ${u.number}: ${CHAPTER_META[u.number].name}">
                  <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="" />
                </div>
              `;
            }).join('')}
            <div class="sticker-slot ${state.bestExamScore !== null && state.bestExamScore >= 80 ? 'unlocked' : ''}" title="Golden Crown (80+/100 Exam)">
              <img src="assets/boss-crown.jpg" alt="" />
            </div>
          </div>
        </section>

        <!-- 5 Illustrated Storybook Chapter Rooms + Grand Finale Crown Room -->
        <section class="chapters-grid">
          ${CurriculumData.UNITS.map((u) => {
            const meta = CHAPTER_META[u.number];
            const uDone = u.lessons.filter((l) => state.completedLessons[l.id]).length;
            return `
              <div class="chapter-room room-${u.number}">
                <div class="room-head">
                  <div>
                    <span class="room-tag">Chapter ${u.number} &bull; ${u.day.split(' — ')[0]} &bull; ${uDone}/4</span>
                    <h2>${meta.name}</h2>
                    <p>${meta.blurb}</p>
                  </div>
                  <div class="room-art-bubble">
                    <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="" />
                  </div>
                </div>

                <div class="mission-pills">
                  ${u.lessons.map((l, idx) => {
                    const done = !!state.completedLessons[l.id];
                    return `
                      <button class="mission-pill ${done ? 'done' : ''}" onclick="App.playMission('${l.id}')">
                        <span>${l.title.split(':')[0]}</span>
                        <span class="pill-circle">${done ? '&#10003;' : idx + 1}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}

          <!-- Grand Finale: 100-Mark Golden Crown Championship -->
          <div class="chapter-room room-boss">
            <div class="room-head">
              <div>
                <span class="room-tag">Day 2 Grand Finale &bull; 100 Marks</span>
                <h2>Golden Crown Championship</h2>
                <p>25 Fun Detective Quizzes (50m) + 10 Live Toy-Box Spreadsheets (50m). Score 80+ to win your Crown!</p>
              </div>
              <div class="room-art-bubble">
                <img src="assets/boss-crown.jpg" alt="" />
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <strong style="font-size:0.94rem;">${state.bestExamScore !== null ? `Your Best Score: ${state.bestExamScore}/100` : 'Ready when you are!'}</strong>
              <button class="btn btn-gold" onclick="App.navigate('exam')">Enter Championship &rarr;</button>
            </div>
          </div>
        </section>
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
    AudioTutor.toggleCompact(lesson.audio, (info) => {
      state.audioCaption = info.playing ? info.line : null;
      const bar = document.getElementById('stage-audio-bar');
      const btn = document.getElementById('stage-audio-btn');
      if (btn) btn.textContent = info.playing ? 'Stop Voice' : 'Hear Beep & Ms. Maya';
      if (bar) {
        bar.style.display = info.playing && info.line ? 'flex' : 'none';
        if (info.playing && info.line) {
          bar.innerHTML = `<span><strong style="color:#FDE68A;">${info.line.speaker === 'Leo' ? 'Beep' : 'Ms. Maya'}:</strong> ${esc(info.line.text)}</span>`;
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
    if (state.puzzleSnapped.map((t) => t.text).join('') === pz.correct.join('')) {
      if (global.SoundFX) SoundFX.coin();
      state.puzzlePassed = true;
      state.puzzleMsg = 'YAY! You snapped the magnets in exact order! +10 Bonus Coins!';
      state.xp += 10;
      saveState();
    } else {
      if (global.SoundFX) SoundFX.boop();
      state.puzzleMsg = 'Oops! Tap any magnet in the box to pop it back out and try a new order!';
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
    state.lessonFeedback = { ok: false, msg: 'Beep pasted your magnet formula! Now tap "Run Magic Formula!"' };
    render();
  }

  function toggleHint() { state.lessonShowHint = !state.lessonShowHint; render(); }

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
      saveState();
      QuestVisuals.launchConfetti();
    } else {
      if (global.SoundFX) SoundFX.boop();
      state.lessonFeedback = {
        ok: false,
        msg: `Box ${lesson.drill.targetCell} says "${ExcelEngine.formatDisplay(actual)}", but Beep needs "${lesson.drill.expectedValue}". Tap Hint if you want a clue!`,
      };
    }
    render();
  }

  function renderStage() {
    const all = CurriculumData.getAllLessons();
    const idx = all.findIndex((l) => l.id === state.activeLessonId);
    const lesson = all[idx] || all[0];
    const nextL = all[idx + 1] || null;
    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];

    let body = '';
    if (state.step === 1) {
      const cpaDone = global.CPAGames ? CPAGames.isCompleted(lesson.id) : true;
      body = `
        <div style="text-align:center;">
          <span class="room-tag" style="--room-color:var(--orange);--room-tint:var(--peach);">Step 1 of 3 &bull; Concrete Play</span>
          <h1 style="font-size:1.95rem;margin-bottom:8px;">${lesson.title}</h1>
        </div>
        <div class="beep-dialogue" style="margin:12px 0;">
          <img src="${QuestVisuals.getUnitArtPath(lesson.unitNumber)}" alt="" />
          <p>"${lesson.analogy}"</p>
        </div>
        ${global.CPAGames ? CPAGames.renderGame(lesson.id) : ''}
        <div class="stage-footer">
          <button class="btn btn-soft btn-sm" onclick="App.navigate('world')">&larr; Back to World</button>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${!cpaDone ? `<button class="btn btn-soft btn-sm" onclick="App.setStep(2)">Skip to Recipe &rarr;</button>` : ''}
            <button class="btn ${cpaDone ? 'btn-teal' : 'btn-orange'}" onclick="App.setStep(2)">Aha! See the Excel Recipe &rarr;</button>
          </div>
        </div>
      `;
    } else if (state.step === 2) {
      const snappedIds = new Set(state.puzzleSnapped.map((s) => s.id));
      body = `
        <div style="text-align:center;">
          <span class="room-tag" style="--room-color:var(--cobalt);--room-tint:var(--lavender);">Step 2 of 3 &bull; Pictorial Bridge (+10 Coins)</span>
          <h1 style="font-size:1.8rem;">Turn the Toy into an Excel Recipe!</h1>
        </div>

        <div style="background:var(--ink);color:#fff;border-radius:18px;padding:16px 20px;text-align:center;margin:14px 0;">
          <div style="font-size:0.74rem;text-transform:uppercase;color:#B8B2A6;font-weight:700;margin-bottom:4px;">Beep's Secret Recipe</div>
          <code style="font-size:1.08rem;font-weight:800;color:#8CE0B5;">${esc(lesson.formula)}</code>
          <div style="font-size:0.82rem;color:#E7DFCE;margin-top:6px;">${lesson.analystWhy}</div>
        </div>

        <div style="text-align:center;margin-bottom:10px;">
          <button class="btn btn-soft btn-sm" onclick="App.toggleMotion()">
            ${state.showMotion ? 'Hide Step-by-Step Animation' : 'Watch Step-by-Step Animation'}
          </button>
        </div>
        ${state.showMotion ? MotionViz.renderMotionLesson(lesson.id, lesson.motion) : ''}

        <div style="text-align:center;margin-top:16px;">
          <h3 style="font-size:1.15rem;">${pz.title}</h3>
          <p style="font-size:0.9rem;color:var(--ink-2);margin-top:2px;">Tap the magnets in order to build Beep's formula!</p>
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
            <button class="btn btn-soft btn-sm" onclick="App.setStep(1)">&larr; Play Toy Again</button>
            <button class="btn btn-soft btn-sm" onclick="App.resetMagnets()">Clear Magnets</button>
          </div>
          ${state.puzzlePassed
            ? `<button class="btn btn-teal" onclick="App.setStep(3)">Play Live Toy-Box Excel &rarr;</button>`
            : `<button class="btn btn-orange" onclick="App.checkMagnets()">Check Magnets &#10003;</button>`}
        </div>
      `;
    } else {
      const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
      const sel = state.lessonSelectedCell || lesson.drill.targetCell;
      const raw = state.lessonGrid[sel] !== undefined ? String(state.lessonGrid[sel]) : '';
      body = `
        <div style="text-align:center;">
          <span class="room-tag" style="--room-color:var(--teal);--room-tint:var(--mint);">Step 3 of 3 &bull; Abstract Mastery (+50 Coins!)</span>
          <h1 style="font-size:1.75rem;">Your Turn on the Real Grid!</h1>
          <p style="font-size:0.98rem;font-weight:700;color:var(--ink-2);margin-top:6px;">${esc(lesson.drill.prompt)}</p>
        </div>

        <div class="toy-formula-bar">
          <span class="toy-cell-badge">${sel}</span>
          <span class="serif" style="font-size:1.35rem;color:var(--ink-2);">fx</span>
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

        ${state.lessonShowHint ? `<div class="cheer-banner warn"><strong>Beep's Clue:</strong> ${esc(lesson.drill.hint)}</div>` : ''}
        ${state.lessonFeedback ? `<div class="cheer-banner ${state.lessonFeedback.ok ? 'ok' : 'warn'}">${esc(state.lessonFeedback.msg)}</div>` : ''}

        <div class="stage-footer">
          <div style="display:flex;gap:8px;">
            <button class="btn btn-soft btn-sm" onclick="App.setStep(2)">&larr; Recipe</button>
            <button class="btn btn-soft btn-sm" onclick="App.toggleHint()">${state.lessonShowHint ? 'Hide Clue' : 'Need a Clue?'}</button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${!state.lessonWon
              ? `<button class="btn btn-teal" onclick="App.checkToyGrid()">Run Magic Formula! &#10003;</button>`
              : (nextL
                ? `<button class="btn btn-soft btn-sm" onclick="App.navigate('world')">Sticker World</button>
                   <button class="btn btn-orange" onclick="App.playMission('${nextL.id}')">Next Adventure &rarr;</button>`
                : `<button class="btn btn-gold" onclick="App.navigate('exam')">All 20 Done! Win the Crown &rarr;</button>`)}
          </div>
        </div>
      `;
    }

    return `
      <div class="stage-shell">
        <div class="stage-top">
          <button class="btn btn-soft btn-sm" onclick="App.navigate('world')">&larr; World</button>
          <div class="stage-steps">
            ${[1, 2, 3].map((n) => `<div class="step-pip ${n < state.step ? 'done' : (n === state.step ? 'current' : '')}"></div>`).join('')}
          </div>
          <button class="btn btn-ink btn-sm" id="stage-audio-btn" onclick="App.toggleVoice()">
            ${AudioTutor.isPlaying() ? 'Stop Voice' : 'Hear Beep & Ms. Maya'}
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
  function setArcadeTab(t) { if (global.SoundFX) SoundFX.pop(); state.arcadeTab = t; render(); }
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
    return `
      <div class="world-wrap">
        <h1 style="font-size:2rem;margin-bottom:14px;">Beep's <span class="serif">Interactive</span> Toy Arcade</h1>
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
    state.examMcqAnswers = {};
    state.examProbFormulas = {};
    state.examResult = null;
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
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
            <img src="assets/boss-crown.jpg" alt="" class="theater-hero-art" style="width:155px;height:155px;" />
            <span class="room-tag" style="--room-color:var(--gold-dark);--room-tint:var(--butter);">Day 2 Finale &bull; 100 Marks</span>
            <h1 style="font-size:2.1rem;margin-bottom:8px;">Golden Crown <span class="serif">Championship</span></h1>
            <p style="font-size:1rem;color:var(--ink-2);max-width:500px;margin:0 auto 22px;">
              One fun question at a time! 25 Detective Quizzes (50 marks) + 10 Live Toy-Box Grids (50 marks). Score <strong>80+</strong> to unlock your Golden Crown Certificate!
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
              <div class="cheer-banner warn" style="margin-top:16px;">
                Beep says: Replay Chapter${weak.length > 1 ? 's' : ''} ${weak.join(', ')} to turn every bar green!
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  ${weak.map((u) => `<button class="btn btn-teal btn-sm" onclick="App.playMission('${CurriculumData.UNITS[u - 1].lessons[0].id}')">Replay Chapter ${u}</button>`).join('')}
                </div>
              </div>
            ` : ''}

            ${passed ? `
              <div class="certificate-card">
                <img src="assets/boss-crown.jpg" alt="" style="width:88px;height:88px;object-fit:contain;mix-blend-mode:multiply;margin-bottom:8px;" />
                <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;color:var(--gold-dark);">Official Business Analyst Excel Champion</div>
                <h2 class="serif" style="font-size:2.8rem;margin:10px 0 6px;">${esc(state.studentName)}</h2>
                <p style="color:var(--ink-2);max-width:480px;margin:0 auto 16px;">Completed Beep's 2-Day Excel Adventure with a verified score of <strong>${res.total} / 100</strong>!</p>
                <button class="btn btn-ink btn-sm" onclick="window.print()">Print / Save Certificate PDF</button>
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
      const chosen = state.examMcqAnswers[q.id];
      body = `
        <span class="room-tag" style="--room-color:var(--cobalt);--room-tint:#EEF3FF;">Detective Quiz ${state.examIndex + 1} of 25 &bull; 2 Marks</span>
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
      const cur = state.examProbFormulas[p.id] || '';
      const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: cur });
      body = `
        <span class="room-tag" style="--room-color:var(--orange);--room-tint:var(--peach);">Live Toy-Box Grid ${pIdx + 1} of 10 &bull; 5 Marks</span>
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
          <div class="stage-footer">
            <button class="btn btn-soft btn-sm" ${state.examIndex === 0 ? 'disabled' : ''} onclick="App.setExamIndex(${state.examIndex - 1})">&larr; Previous</button>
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
    return `
      <div class="world-wrap">
        <h1 style="font-size:2.1rem;margin-bottom:8px;">Next Worlds &mdash; <span class="serif">Coming Soon!</span></h1>
        <p style="font-size:1rem;color:var(--ink-2);margin-bottom:24px;">Conquer Excel in 2 days first — then unlock SQL, Power BI, Tableau &amp; BA Storytelling in your 3-month Business Analyst journey!</p>
        <div class="grid-2">
          ${RoadmapData.ROADMAP_MODULES.map((mod) => {
            const live = mod.status === 'LIVE';
            const saved = !!state.roadmapNotify[mod.id];
            return `
              <div class="card" style="${live ? 'border-color:var(--teal);background:linear-gradient(180deg,#FFFFFF 0%,#F0FDF8 100%);' : ''}">
                <span class="room-tag" style="--room-color:${live ? 'var(--teal-dark)' : 'var(--orange-dark)'};--room-tint:${live ? 'var(--mint)' : 'var(--peach)'};">
                  ${live ? 'PLAYING NOW — 2 DAYS' : 'COMING SOON'}
                </span>
                <h2 style="font-size:1.3rem;margin-bottom:6px;">${mod.title}</h2>
                <p style="font-size:0.9rem;color:var(--ink-2);margin-bottom:14px;">${mod.analogy}</p>
                ${live
                  ? `<button class="btn btn-teal btn-sm" onclick="App.navigate('world')">Play Excel Adventure &rarr;</button>`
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

  function init() { loadState(); render(); }

  global.App = {
    navigate,
    pokeBeep,
    toggleMute,
    toggleAudit,
    toggleScience,
    toggleMotion,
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
    checkToyGrid,
    setArcadeTab,
    selectFreeCell,
    updateFreeFormula,
    resetFree,
    startExam,
    exitExam,
    setExamIndex,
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
