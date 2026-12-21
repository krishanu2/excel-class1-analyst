/* =========================================================
   js/app.js
   ExcelClass1 — Brilliant.org x Duolingo True Game Path
   Left Rail + Winding 3D Stepping-Stone Path + Right Mission Dock
   + Distraction-Free Full-Screen Focus Quest & Boss Exam
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'excelclass1_gamified_v2';

  const NAV_ICONS = {
    path: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
    lab: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="12" y="6" width="3" height="11" rx="1"/><rect x="17" y="13" width="3" height="4" rx="1"/></svg>',
    exam: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    roadmap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    bolt: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    heart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    flame: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    star: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  };

  const state = {
    view: 'map', // map | quest | lab | exam | roadmap
    showAuditModal: false,

    completedLessons: {},
    xp: 0,
    hearts: 5,
    combo: 0,
    bestExamScore: null,
    roadmapNotify: {},
    studentName: 'Future Business Analyst',

    // Active 4-Step Focus Quest
    activeLessonId: 'u1-l1',
    questStep: 1,
    showWhyAnalyst: false,
    audioCaption: null,

    // Step 3 Snap Puzzle
    puzzleBank: [],
    puzzleSnapped: [],
    puzzlePassed: false,
    puzzleMsg: '',

    // Step 4 Live Mini-Excel
    lessonGrid: {},
    lessonSelectedCell: '',
    lessonFeedback: null,
    lessonShowHint: false,
    lessonJustWon: false,

    // Lab Tab
    labTab: 'pivot',
    freeGrid: {
      A1: 'Product', B1: 'Region', C1: 'Units', D1: 'Price', E1: 'Revenue',
      A2: 'Laptop', B2: 'North', C2: 12, D2: 900, E2: '=C2*D2',
      A3: 'Mouse', B3: 'South', C3: 45, D3: 25, E3: '=C3*D3',
      A4: 'Monitor', B4: 'North', C4: 18, D4: 300, E4: '=C4*D4',
      A5: 'Keyboard', B5: 'East', C5: 30, D5: 70, E5: '=C5*D5',
      A6: 'Total', B6: '', C6: '=SUM(C2:C5)', D6: '', E6: '=SUM(E2:E5)',
    },
    freeSelectedCell: 'E6',

    // 1-at-a-Time Boss Exam
    examStarted: false,
    examSubmitted: false,
    examTimed: true,
    examSecondsLeft: 3600,
    examTimerId: null,
    examIndex: 0,
    examShowJumper: false,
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
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  function deterministicShuffle(arr, seedStr) {
    const copy = arr.map((text, idx) => ({ id: `${seedStr}-${idx}`, text }));
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
    for (let i = copy.length - 1; i > 0; i--) {
      h = Math.imul(h ^ i, 16777619);
      const j = Math.abs(h) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function valuesMatch(actual, expected) {
    if (typeof expected === 'number') {
      const n = Number(actual);
      return !isNaN(n) && Math.abs(n - expected) < 0.005;
    }
    return String(actual ?? '').trim().toLowerCase() === String(expected).trim().toLowerCase();
  }

  function checkFormulaRequirements(formulaRaw, mustContain) {
    const trimmed = String(formulaRaw || '').trim();
    if (!trimmed.startsWith('=')) {
      return { ok: false, reason: 'Start with "=" to build a real Excel formula — no hardcoded numbers.' };
    }
    const upper = trimmed.toUpperCase();
    for (const token of mustContain || []) {
      if (!upper.includes(token.toUpperCase())) {
        return { ok: false, reason: `Include ${token} in your formula to prove mastery.` };
      }
    }
    return { ok: true };
  }

  function getNextIncompleteLesson() {
    const all = CurriculumData.getAllLessons();
    return all.find((l) => !state.completedLessons[l.id]) || all[0];
  }

  function navigate(view) {
    AudioTutor.stop();
    state.audioCaption = null;
    state.view = view;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startQuest(lessonId) {
    AudioTutor.stop();
    state.audioCaption = null;
    const all = CurriculumData.getAllLessons();
    const lesson = all.find((l) => l.id === lessonId) || all[0];
    state.activeLessonId = lesson.id;
    state.questStep = 1;
    state.showWhyAnalyst = false;
    state.lessonGrid = { ...lesson.drill.grid };
    state.lessonSelectedCell = lesson.drill.targetCell;
    state.lessonFeedback = null;
    state.lessonShowHint = false;
    state.lessonJustWon = false;

    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];
    state.puzzleBank = deterministicShuffle([...pz.correct, ...pz.distractors], lesson.id);
    state.puzzleSnapped = [];
    state.puzzlePassed = false;
    state.puzzleMsg = '';

    state.view = 'quest';
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleAuditModal() {
    state.showAuditModal = !state.showAuditModal;
    render();
  }

  /* =========================================================
     SHELL CHROME: LEFT RAIL + RIGHT MISSION DOCK
     ========================================================= */
  function renderLeftRail() {
    const navItems = [
      { id: 'map', label: 'Learn Path', icon: NAV_ICONS.path },
      { id: 'lab', label: 'Pivot & ETL Lab', icon: NAV_ICONS.lab },
      { id: 'exam', label: '100-Mark Exam', icon: NAV_ICONS.exam },
      { id: 'roadmap', label: '3-Month Track', icon: NAV_ICONS.roadmap },
    ];
    return `
      <aside class="left-rail">
        <div>
          <div class="rail-brand" onclick="App.navigate('map')">
            <img src="assets/mascot-robot.jpg" alt="" class="rail-avatar" />
            <span class="rail-logo-text">ExcelClass1</span>
          </div>
          <nav class="rail-nav" aria-label="Main navigation">
            ${navItems.map((it) => `
              <button class="rail-item ${state.view === it.id ? 'active' : ''}" onclick="App.navigate('${it.id}')">
                ${it.icon}<span>${it.label}</span>
              </button>
            `).join('')}
          </nav>
        </div>
        <div class="rail-footer">
          <div style="font-size:0.74rem;font-weight:700;color:var(--ink-3);margin-bottom:6px;">2-DAY ANALYST SPRINT</div>
          <div style="font-size:0.8rem;color:var(--ink-2);">Zero color-coding fluff. 100% real formulas &amp; Pivots.</div>
        </div>
      </aside>
    `;
  }

  function renderRightDock() {
    const all = CurriculumData.getAllLessons();
    const done = all.filter((l) => state.completedLessons[l.id]).length;
    const pct = Math.round((done / all.length) * 100);
    const nextL = getNextIncompleteLesson();

    return `
      <aside class="right-dock">
        <div class="dock-stats">
          <div class="dock-stat day">${NAV_ICONS.flame} ${done >= 12 ? 'Day 2/2' : 'Day 1/2'}</div>
          <div class="dock-stat xp">${NAV_ICONS.bolt} ${state.xp}</div>
          <div class="dock-stat heart">${NAV_ICONS.heart} ${state.hearts}</div>
        </div>

        <div class="dock-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h4 style="margin:0;">2-Day Excel Goal</h4>
            <span style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;color:var(--u1-dark);">${done}/${all.length}</span>
          </div>
          <div class="progress-bar"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          <p style="font-size:0.8rem;color:var(--ink-2);margin:10px 0 14px;">
            Next up: <strong>${nextL.title}</strong>
          </p>
          <button class="btn btn-ink btn-sm" style="width:100%;" onclick="App.startQuest('${nextL.id}')">
            Continue Quest ${QuestVisuals.ICONS.arrowRight}
          </button>
        </div>

        <div class="dock-box">
          <h4>Next Worlds &bull; Coming Soon</h4>
          <p style="font-size:0.78rem;color:var(--ink-2);margin-bottom:8px;">Your 3-month Business Analyst track after Excel:</p>
          <div class="upcoming-row" onclick="App.navigate('roadmap')">
            <span style="display:inline-flex;align-items:center;gap:10px;"><img src="assets/unit-3-logic.jpg" alt="" class="upcoming-thumb" /> SQL</span>
            <span class="badge badge-sky">Soon</span>
          </div>
          <div class="upcoming-row" onclick="App.navigate('roadmap')">
            <span style="display:inline-flex;align-items:center;gap:10px;"><img src="assets/unit-5-pivot.jpg" alt="" class="upcoming-thumb" /> Power BI</span>
            <span class="badge badge-sky">Soon</span>
          </div>
          <div class="upcoming-row" onclick="App.navigate('roadmap')">
            <span style="display:inline-flex;align-items:center;gap:10px;"><img src="assets/unit-4-lookup.jpg" alt="" class="upcoming-thumb" /> Tableau</span>
            <span class="badge badge-sky">Soon</span>
          </div>
        </div>

        <button class="btn btn-ghost btn-sm" style="width:100%;" onclick="App.toggleAuditModal()">
          ${state.showAuditModal ? 'Hide' : 'View'} Video Audit (4hv6R3aUSjs)
        </button>
      </aside>
    `;
  }

  /* =========================================================
     VIEW 1: TRUE WINDING VERTICAL STEPPING-STONE PATH
     ========================================================= */
  function renderPath() {
    const nextLesson = getNextIncompleteLesson();
    const audit = CurriculumData.VIDEO_AUDIT;

    return `
      <header class="path-hero">
        <div>
          <div class="path-hero-kicker">01 &mdash; 2-Day Business Analyst Sprint</div>
          <h1>Master analyst Excel, <span class="serif-accent">one calm step</span> at a time.</h1>
          <p>Zero color-coding fluff. 5 visual units, 20 live formula drills, and a 100-mark mastery exam.</p>
          <div style="margin-top:16px;">
            <button class="btn btn-signal btn-sm" onclick="App.startQuest('${nextLesson.id}')">
              Resume Quest ${QuestVisuals.ICONS.arrowRight}
            </button>
          </div>
        </div>
        <img src="assets/mascot-robot.jpg" alt="ExcelClass1 Guide" class="hero-mascot" />
      </header>

      ${state.showAuditModal ? `
        <div class="card" style="max-width:680px;margin:0 auto 32px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3>Source Video Audit (4hv6R3aUSjs)</h3>
            <button class="btn btn-ghost btn-sm" onclick="App.toggleAuditModal()">Close</button>
          </div>
          <div style="font-size:0.84rem;color:var(--ink-2);display:flex;flex-direction:column;gap:8px;">
            <div><span class="badge badge-emerald">Kept (${audit.kept.length})</span> Every analyst skill from cell addresses &amp; text surgery to XLOOKUP, IFERROR, and Pivot Tables (3:11:53).</div>
            <div><span class="badge badge-rose">Cut (${audit.cut.length})</span> Manual fonts, cell colors, Data Bars, Icon Sets, and Color Scales removed completely.</div>
            <div><span class="badge badge-sky">Upgraded (${audit.added.length})</span> Added $ locks, SUMIFS/COUNTIFS, INDEX+MATCH, Pivot Calculated Fields, Power Query ETL &amp; Goal Seek.</div>
          </div>
        </div>
      ` : ''}

      ${CurriculumData.UNITS.map((u) => {
        const uDone = u.lessons.filter((l) => state.completedLessons[l.id]).length;
        const isCurrentUnit = u.number === nextLesson.unitNumber;
        const flip = u.number % 2 === 0;
        return `
          <section class="unit-section">
            <div class="unit-banner ${isCurrentUnit ? 'is-active-unit' : ''}">
              <div>
                <div class="unit-banner-kicker">Unit 0${u.number} &bull; ${u.day}</div>
                <h2>${u.title}</h2>
              </div>
              <div class="unit-banner-count">${uDone}/${u.lessons.length}</div>
            </div>

            <div class="unit-stage ${flip ? 'flip' : ''}">
              <div class="corridor-stones">
                ${u.lessons.map((l, idx) => {
                  const isDone = !!state.completedLessons[l.id];
                  const isCurrent = l.id === nextLesson.id;
                  const btnState = isDone ? 'done' : (isCurrent ? 'active' : 'upcoming');
                  return `
                    <div class="stone-row pos-${idx % 4}">
                      <div class="stone-ring ${isCurrent ? 'is-current' : ''}">
                        ${isCurrent ? '<div class="start-callout">START</div>' : ''}
                        <button class="stone-btn ${btnState}" onclick="App.startQuest('${l.id}')" title="${esc(l.title)}">
                          ${isDone ? QuestVisuals.ICONS.check : (isCurrent ? NAV_ICONS.star : `0${u.number}.${idx + 1}`)}
                        </button>
                      </div>
                      <div class="stone-label">${l.title}</div>
                      <div class="stone-sub">${isDone ? 'Mastered &bull; +50 XP' : (isCurrent ? 'Active Quest' : '4 steps')}</div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="corridor-art" aria-hidden="true">
                <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="" />
                <div class="corridor-art-caption">Unit 0${u.number} &mdash; ${u.day.split(' — ')[0]}</div>
              </div>
            </div>
          </section>
        `;
      }).join('')}

      <!-- Final Boss Crown Milestone -->
      <section class="boss-finish">
        <img src="assets/boss-crown.jpg" alt="Mastery Crown" class="boss-crown-img" />
        <span class="badge badge-ink">Day 02 Finale &bull; 100 Marks</span>
        <h2 style="font-size:1.75rem;margin:10px 0 8px;">Business Analyst <span class="serif-accent">Mastery</span> Exam</h2>
        <p style="font-size:0.92rem;color:var(--ink-2);max-width:440px;margin:0 auto 20px;">
          25 Analyst MCQs (50m) + 10 Live Spreadsheet Formula Challenges (50m).
          ${state.bestExamScore !== null ? `Best Score: <strong>${state.bestExamScore}/100</strong>.` : 'Score 80+ for your official Certificate.'}
        </p>
        <button class="btn btn-ink" onclick="App.navigate('exam')">
          ${state.bestExamScore !== null ? 'Retake 100-Mark Exam' : 'Enter 100-Mark Exam'} ${QuestVisuals.ICONS.arrowRight}
        </button>
      </section>
    `;
  }

  /* =========================================================
     VIEW 2: FULL-SCREEN DISTRACTION-FREE FOCUS QUEST (4 STEPS)
     ========================================================= */
  function setQuestStep(step) {
    AudioTutor.stop();
    state.audioCaption = null;
    state.questStep = step;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleWhyAnalyst() { state.showWhyAnalyst = !state.showWhyAnalyst; render(); }

  function toggleQuestAudio() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    AudioTutor.toggleCompact(lesson.audio, (info) => {
      state.audioCaption = info.playing ? info.line : null;
      const bar = document.getElementById('live-audio-bar');
      const pill = document.getElementById('audio-pill-btn');
      if (pill) {
        pill.classList.toggle('playing', info.playing);
        pill.innerHTML = info.playing ? `${QuestVisuals.ICONS.stop} Stop` : `${QuestVisuals.ICONS.headphones} Listen (20s)`;
      }
      if (bar) {
        if (info.playing && info.line) {
          bar.style.display = 'flex';
          bar.innerHTML = `<span><strong style="color:#FDE68A;">${info.line.speaker === 'Leo' ? 'Leo' : 'Ms. Maya'}:</strong> ${esc(info.line.text)}</span>`;
        } else {
          bar.style.display = 'none';
        }
      }
    });
  }

  function snapTile(tileId) {
    if (state.puzzlePassed) return;
    const item = state.puzzleBank.find((t) => t.id === tileId);
    if (!item || state.puzzleSnapped.some((s) => s.id === tileId)) return;
    state.puzzleSnapped.push(item);
    state.puzzleMsg = '';
    render();
  }

  function unsnapTile(tileId) {
    if (state.puzzlePassed) return;
    state.puzzleSnapped = state.puzzleSnapped.filter((s) => s.id !== tileId);
    state.puzzleMsg = '';
    render();
  }

  function resetPuzzle() { state.puzzleSnapped = []; state.puzzlePassed = false; state.puzzleMsg = ''; render(); }

  function checkPuzzle() {
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!pz) return;
    if (state.puzzleSnapped.map((t) => t.text).join('') === pz.correct.join('')) {
      state.puzzlePassed = true;
      state.puzzleMsg = 'Spot on! +10 Bonus XP — now run it on a live spreadsheet.';
      state.xp += 10;
      saveState();
      toast('Puzzle Snapped! +10 XP');
    } else {
      state.puzzleMsg = 'Almost! Tap any snapped block to remove it and check the order.';
    }
    render();
  }

  function selectLessonCell(id) {
    state.lessonSelectedCell = id;
    render();
    const inp = document.getElementById('lesson-formula-input');
    if (inp) inp.focus();
  }

  function updateLessonFormula(val, rerender) {
    state.lessonGrid[state.lessonSelectedCell] = val;
    if (rerender) render();
  }

  function loadSnappedIntoGrid() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!lesson || !pz) return;
    state.lessonSelectedCell = lesson.drill.targetCell;
    state.lessonGrid[lesson.drill.targetCell] = pz.correct.join('');
    state.lessonFeedback = { ok: false, msg: 'Snapped formula pasted! Hit CHECK FORMULA to execute it.' };
    render();
  }

  function toggleLessonHint() { state.lessonShowHint = !state.lessonShowHint; render(); }

  function verifyLessonDrill() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    const inp = document.getElementById('lesson-formula-input');
    if (inp) state.lessonGrid[state.lessonSelectedCell] = inp.value;

    const formula = state.lessonGrid[lesson.drill.targetCell] || '';
    const req = checkFormulaRequirements(formula, lesson.drill.mustContain);
    if (!req.ok) {
      state.hearts = Math.max(1, state.hearts - 1);
      state.lessonFeedback = { ok: false, msg: req.reason };
      render();
      return;
    }

    const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
    const actual = ev[lesson.drill.targetCell];
    if (valuesMatch(actual, lesson.drill.expectedValue)) {
      const firstTime = !state.completedLessons[lesson.id];
      state.completedLessons[lesson.id] = true;
      state.lessonJustWon = true;
      state.hearts = Math.min(5, state.hearts + 1);
      if (firstTime) state.xp += 50;
      state.lessonFeedback = {
        ok: true,
        msg: `Exact match! Cell ${lesson.drill.targetCell} = "${ExcelEngine.formatDisplay(actual)}". ${firstTime ? '+50 XP earned!' : 'Mastery reinforced!'}`,
      };
      saveState();
      QuestVisuals.launchConfetti();
    } else {
      state.hearts = Math.max(1, state.hearts - 1);
      state.lessonFeedback = {
        ok: false,
        msg: `Got "${ExcelEngine.formatDisplay(actual)}" in ${lesson.drill.targetCell}, expected "${lesson.drill.expectedValue}".`,
      };
    }
    render();
  }

  function renderFocusQuest() {
    const all = CurriculumData.getAllLessons();
    const idx = all.findIndex((l) => l.id === state.activeLessonId);
    const lesson = all[idx] || all[0];
    const nextL = all[idx + 1] || null;
    const stepPct = Math.round((state.questStep / 4) * 100);
    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];

    let mainHTML = '';
    let barCls = '';
    let leftAction = '';
    let rightAction = '';

    if (state.questStep === 1) {
      const ytLink = lesson.ytSeconds !== null
        ? `<a class="btn btn-ghost btn-sm" href="${CurriculumData.VIDEO_BASE}&t=${lesson.ytSeconds}s" target="_blank" rel="noopener">Source Video @ ${lesson.timestamp} &#8599;</a>`
        : `<span class="badge badge-sky">BA Upgrade Skill</span>`;
      mainHTML = `
        <span class="step-kicker">Step 1 of 4 &bull; Unit ${lesson.unitNumber} Story</span>
        <h1 class="focus-title">${lesson.title}</h1>
        ${QuestVisuals.getLessonVisualHTML(lesson.id)}
        <div class="story-text">${lesson.analogy}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-ghost btn-sm" onclick="App.toggleWhyAnalyst()">${state.showWhyAnalyst ? 'Hide Analyst Context' : 'Why Analysts Use This'}</button>
          ${ytLink}
        </div>
        ${state.showWhyAnalyst ? `<div class="card-soft" style="margin-top:12px;font-size:0.9rem;"><strong>On the job:</strong> ${lesson.analystWhy}</div>` : ''}
      `;
      leftAction = `<button class="btn btn-ghost btn-sm" onclick="App.navigate('map')">Back to Path</button>`;
      rightAction = `<button class="btn btn-ink" onclick="App.setQuestStep(2)">Watch It Move ${QuestVisuals.ICONS.arrowRight}</button>`;
    } else if (state.questStep === 2) {
      mainHTML = `
        <span class="step-kicker">Step 2 of 4 &bull; Visual Walkthrough</span>
        <h1 class="focus-title">Watch How It Works</h1>
        ${MotionViz.renderMotionLesson(lesson.id, lesson.motion)}
        <div style="background:var(--ink);color:#fff;border-radius:14px;padding:16px 20px;margin-top:16px;text-align:center;">
          <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;color:#9CA3AF;font-weight:700;margin-bottom:4px;">Formula Pattern</div>
          <code style="font-family:var(--font-mono);font-size:1.02rem;color:#6EE7B7;font-weight:700;">${esc(lesson.formula)}</code>
        </div>
      `;
      leftAction = `<button class="btn btn-ghost btn-sm" onclick="App.setQuestStep(1)">${QuestVisuals.ICONS.arrowLeft} Story</button>`;
      rightAction = `<button class="btn btn-ink" onclick="App.setQuestStep(3)">Snap the Formula ${QuestVisuals.ICONS.arrowRight}</button>`;
    } else if (state.questStep === 3) {
      const snappedIds = new Set(state.puzzleSnapped.map((s) => s.id));
      mainHTML = `
        <span class="step-kicker">Step 3 of 4 &bull; Tap-to-Snap Puzzle</span>
        <h1 class="focus-title">${pz.title}</h1>
        <p style="color:var(--ink-2);font-size:0.92rem;">Tap the blocks in order to assemble the formula. Tap any placed block to pop it back.</p>
        <div class="puzzle-tray ${state.puzzlePassed ? 'pass' : ''}">
          ${state.puzzleSnapped.length === 0
            ? '<span style="color:var(--ink-3);font-size:0.86rem;font-weight:600;">Tap tiles below to snap your formula here...</span>'
            : state.puzzleSnapped.map((t, i) => `<button class="puzzle-tile snapped-${i % 4}" onclick="App.unsnapTile('${t.id}')">${esc(t.text)}</button>`).join('')}
        </div>
        <div class="puzzle-bank">
          ${state.puzzleBank.map((t) => `<button class="puzzle-tile ${snappedIds.has(t.id) ? 'used' : ''}" onclick="App.snapTile('${t.id}')">${esc(t.text)}</button>`).join('')}
        </div>
      `;
      if (state.puzzlePassed) barCls = 'bar-pass';
      else if (state.puzzleMsg) barCls = 'bar-warn';
      leftAction = state.puzzleMsg
        ? `<strong style="font-size:0.9rem;">${esc(state.puzzleMsg)}</strong>`
        : `<div style="display:flex;gap:8px;"><button class="btn btn-ghost btn-sm" onclick="App.setQuestStep(2)">Back</button><button class="btn btn-ghost btn-sm" onclick="App.resetPuzzle()">Reset Tiles</button></div>`;
      rightAction = state.puzzlePassed
        ? `<button class="btn btn-forest" onclick="App.setQuestStep(4)">Live Excel Check ${QuestVisuals.ICONS.arrowRight}</button>`
        : `<button class="btn btn-ink" onclick="App.checkPuzzle()">Check Puzzle ${QuestVisuals.ICONS.check}</button>`;
    } else {
      const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
      const sel = state.lessonSelectedCell || lesson.drill.targetCell;
      const rawFormula = state.lessonGrid[sel] !== undefined ? String(state.lessonGrid[sel]) : '';
      mainHTML = `
        <span class="step-kicker">Step 4 of 4 &bull; Live Mini-Excel (+50 XP)</span>
        <h1 class="focus-title">Run It on a Live Grid</h1>
        <p style="font-size:0.94rem;font-weight:600;color:var(--ink-2);">${esc(lesson.drill.prompt)}</p>

        <div class="excel-formula-bar">
          <div class="excel-cell-ref">${sel}</div>
          <span class="excel-fx">fx</span>
          <input type="text" class="excel-formula-input" id="lesson-formula-input" value="${esc(rawFormula)}"
            placeholder="Type formula starting with = and press Enter..."
            oninput="App.updateLessonFormula(this.value, false)"
            onkeydown="if(event.key==='Enter'){App.updateLessonFormula(this.value, true); App.verifyLessonDrill();}" />
          <button class="btn btn-ghost btn-sm" onclick="App.loadSnappedIntoGrid()">Use Snapped</button>
        </div>

        <div class="excel-grid-wrap">
          <table class="excel-table">
            <thead><tr><th>#</th>${lesson.drill.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${Array.from({ length: lesson.drill.rows }, (_, rIdx) => {
                const rNum = rIdx + 1;
                return `<tr><td class="row-hdr">${rNum}</td>${lesson.drill.cols.map((c) => {
                  const id = c + rNum;
                  const val = ev[id];
                  const disp = ExcelEngine.formatDisplay(val);
                  const isTarget = lesson.drill.targetCell === id;
                  const cls = [
                    rNum === 1 ? 'hdr-cell' : '',
                    isTarget ? 'target-cell' : '',
                    sel === id ? 'selected-cell' : '',
                    ExcelEngine.isExcelError(val) ? 'cell-err' : '',
                    isTarget && state.lessonFeedback && state.lessonFeedback.ok ? 'cell-pass' : '',
                  ].filter(Boolean).join(' ');
                  return `<td class="${cls}" onclick="App.selectLessonCell('${id}')">${esc(disp === '' && isTarget ? 'Target' : disp)}</td>`;
                }).join('')}</tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${state.lessonShowHint ? `<div class="card-soft" style="font-size:0.88rem;border-color:var(--gold);"><strong>Hint:</strong> ${esc(lesson.drill.hint)}</div>` : ''}
      `;
      if (state.lessonFeedback) barCls = state.lessonFeedback.ok ? 'bar-pass' : 'bar-warn';
      leftAction = state.lessonFeedback
        ? `<strong style="font-size:0.9rem;">${esc(state.lessonFeedback.msg)}</strong>`
        : `<div style="display:flex;gap:8px;"><button class="btn btn-ghost btn-sm" onclick="App.setQuestStep(3)">Puzzle</button><button class="btn btn-ghost btn-sm" onclick="App.toggleLessonHint()">${state.lessonShowHint ? 'Hide Hint' : 'Hint'}</button></div>`;
      rightAction = !state.lessonJustWon
        ? `<button class="btn btn-signal" onclick="App.verifyLessonDrill()">Check Formula ${QuestVisuals.ICONS.check}</button>`
        : (nextL
          ? `<button class="btn btn-forest" onclick="App.startQuest('${nextL.id}')">Next Quest ${QuestVisuals.ICONS.arrowRight}</button>`
          : `<button class="btn btn-ink" onclick="App.navigate('exam')">Enter 100-Mark Exam ${QuestVisuals.ICONS.arrowRight}</button>`);
    }

    return `
      <div class="focus-shell">
        <header class="focus-header">
          <div class="focus-header-inner">
            <button class="close-x" onclick="App.navigate('map')" title="Back to Learn Path">&times;</button>
            <div class="focus-prog-track"><div class="focus-prog-fill" style="width:${stepPct}%"></div></div>
            <button class="audio-pill ${AudioTutor.isPlaying() ? 'playing' : ''}" id="audio-pill-btn" onclick="App.toggleQuestAudio()">
              ${AudioTutor.isPlaying() ? `${QuestVisuals.ICONS.stop} Stop` : `${QuestVisuals.ICONS.headphones} Listen (20s)`}
            </button>
          </div>
        </header>

        <div class="audio-caption-bar" id="live-audio-bar" style="display:${state.audioCaption ? 'flex' : 'none'};">
          ${state.audioCaption ? `<span><strong>${state.audioCaption.speaker}:</strong> ${esc(state.audioCaption.text)}</span>` : ''}
        </div>

        <main class="focus-main">${mainHTML}</main>

        <footer class="focus-bottom-bar ${barCls}">
          <div class="focus-bottom-inner">
            <div>${leftAction}</div>
            <div>${rightAction}</div>
          </div>
        </footer>
      </div>
    `;
  }

  /* =========================================================
     VIEW 3: PIVOT, POWER QUERY, GOAL SEEK & SANDBOX LAB
     ========================================================= */
  function setLabTab(tab) { state.labTab = tab; render(); }
  function selectFreeCell(id) { state.freeSelectedCell = id; render(); }
  function updateFreeFormula(val, rerender) { state.freeGrid[state.freeSelectedCell] = val; if (rerender) render(); }
  function resetFreeSandbox() {
    state.freeGrid = {
      A1: 'Product', B1: 'Region', C1: 'Units', D1: 'Price', E1: 'Revenue',
      A2: 'Laptop', B2: 'North', C2: 12, D2: 900, E2: '=C2*D2',
      A3: 'Mouse', B3: 'South', C3: 45, D3: 25, E3: '=C3*D3',
      A4: 'Monitor', B4: 'North', C4: 18, D4: 300, E4: '=C4*D4',
      A5: 'Keyboard', B5: 'East', C5: 30, D5: 70, E5: '=C5*D5',
      A6: 'Total', B6: '', C6: '=SUM(C2:C5)', D6: '', E6: '=SUM(E2:E5)',
    };
    state.freeSelectedCell = 'E6';
    render();
  }

  function renderLab() {
    const ev = ExcelEngine.evaluateSheet(state.freeGrid);
    const sel = state.freeSelectedCell;
    const raw = state.freeGrid[sel] !== undefined ? String(state.freeGrid[sel]) : '';
    return `
      <div style="max-width:960px;">
        <span class="badge badge-ink">Interactive Playground</span>
        <h1 style="font-size:1.85rem;margin:8px 0 16px;">Pivot, Power Query &amp; Goal Seek Lab</h1>
        <div class="tab-pills">
          <button class="slicer-chip ${state.labTab === 'pivot' ? 'active' : ''}" onclick="App.setLabTab('pivot')">1. Pivot Buckets</button>
          <button class="slicer-chip ${state.labTab === 'pq' ? 'active' : ''}" onclick="App.setLabTab('pq')">2. Power Query ETL</button>
          <button class="slicer-chip ${state.labTab === 'goalseek' ? 'active' : ''}" onclick="App.setLabTab('goalseek')">3. Goal Seek</button>
          <button class="slicer-chip ${state.labTab === 'sandbox' ? 'active' : ''}" onclick="App.setLabTab('sandbox')">4. Free Excel Grid</button>
        </div>

        ${state.labTab === 'pivot' ? '<div id="pivot-lab-root"></div>' : ''}
        ${state.labTab === 'pq' ? '<div id="pq-lab-root"></div>' : ''}
        ${state.labTab === 'goalseek' ? '<div id="goalseek-lab-root"></div>' : ''}
        ${state.labTab === 'sandbox' ? `
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <h3>Free Formula Playground</h3>
              <button class="btn btn-ghost btn-sm" onclick="App.resetFreeSandbox()">Reset</button>
            </div>
            <div class="excel-formula-bar">
              <div class="excel-cell-ref">${sel}</div><span class="excel-fx">fx</span>
              <input type="text" class="excel-formula-input" id="free-formula-input" value="${esc(raw)}"
                oninput="App.updateFreeFormula(this.value, false)"
                onkeydown="if(event.key==='Enter'){App.updateFreeFormula(this.value, true);}" />
              <button class="btn btn-ink btn-sm" onclick="App.updateFreeFormula(document.getElementById('free-formula-input').value, true)">Apply</button>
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
     VIEW 4: 100-MARK BOSS EXAM (1-AT-A-TIME FOCUS MODE)
     ========================================================= */
  function formatTime(secs) {
    return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  }

  function startExam(timed) {
    if (state.examTimerId) clearInterval(state.examTimerId);
    state.examStarted = true;
    state.examSubmitted = false;
    state.examTimed = timed;
    state.examSecondsLeft = 3600;
    state.examIndex = 0;
    state.examShowJumper = false;
    state.examMcqAnswers = {};
    state.examProbFormulas = {};
    state.examResult = null;
    if (timed) {
      state.examTimerId = setInterval(() => {
        state.examSecondsLeft--;
        const t = document.getElementById('boss-timer');
        if (t) t.textContent = formatTime(Math.max(0, state.examSecondsLeft));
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
    navigate('map');
  }

  function setExamIndex(idx) {
    const total = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    state.examIndex = Math.max(0, Math.min(total - 1, idx));
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleExamJumper() { state.examShowJumper = !state.examShowJumper; render(); }

  function answerMcq(qId, optIdx) {
    if (state.examSubmitted) return;
    state.examMcqAnswers[qId] = optIdx;
    render();
  }

  function updateExamProblem(pId, val) {
    if (state.examSubmitted) return;
    state.examProbFormulas[pId] = val;
    const p = ExamData.PROBLEMS.find((x) => x.id === pId);
    if (!p) return;
    const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: val });
    const cell = document.getElementById(`exam-preview-${pId}`);
    if (cell) {
      const disp = ExcelEngine.formatDisplay(ev[p.targetCell]);
      cell.textContent = disp === '' ? 'Target' : disp;
      cell.classList.toggle('cell-err', ExcelEngine.isExcelError(ev[p.targetCell]));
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
      const req = checkFormulaRequirements(raw, p.mustContain);
      const passed = req.ok && valuesMatch(actual, p.expectedValue);
      if (passed) { probScore += p.marks; unitScores[p.unit] += p.marks; }
      probDetails[p.id] = {
        passed,
        reason: passed ? 'Correct formula & output!' : (!req.ok ? req.reason : `Output was "${ExcelEngine.formatDisplay(actual)}", expected "${p.expectedValue}".`),
      };
    }

    const total = mcqScore + probScore;
    state.examResult = { total, mcqScore, probScore, unitScores, probDetails };
    if (state.bestExamScore === null || total > state.bestExamScore) {
      state.bestExamScore = total;
      if (total >= 80) state.xp += 200;
      saveState();
    }
    if (total >= 80) QuestVisuals.launchConfetti();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setStudentName(v) { state.studentName = v; saveState(); }

  function renderExamIntro() {
    return `
      <div style="max-width:680px;margin:12px auto;text-align:center;">
        <img src="assets/boss-crown.jpg" alt="Mastery Crown" class="boss-crown-img" />
        <span class="badge badge-amber">Day-2 Boss Assessment &bull; 100 Marks</span>
        <h1 style="font-size:2.1rem;margin:10px 0 8px;">Business Analyst Excel Exam</h1>
        <p style="color:var(--ink-2);max-width:520px;margin:0 auto 24px;">
          One calm question at a time. Score <strong>80 / 100</strong> to earn your Analyst Mastery Certificate.
        </p>

        <div class="grid-3" style="text-align:left;margin-bottom:24px;">
          <div class="card-soft">
            <span class="badge badge-sky">Section A</span>
            <strong style="display:block;font-family:var(--font-display);font-size:1.15rem;margin-top:6px;">25 MCQs (50m)</strong>
            <span style="font-size:0.78rem;color:var(--ink-2);">5 per Unit &times; 2 marks</span>
          </div>
          <div class="card-soft">
            <span class="badge badge-amber">Section B</span>
            <strong style="display:block;font-family:var(--font-display);font-size:1.15rem;margin-top:6px;">10 Live Grids (50m)</strong>
            <span style="font-size:0.78rem;color:var(--ink-2);">2 per Unit &times; 5 marks</span>
          </div>
          <div class="card-soft">
            <span class="badge badge-emerald">Guarantee</span>
            <strong style="display:block;font-family:var(--font-display);font-size:1.15rem;margin-top:6px;">80+ Certified</strong>
            <span style="font-size:0.78rem;color:var(--ink-2);">Targeted re-drill if &lt;80</span>
          </div>
        </div>

        <div style="max-width:360px;margin:0 auto 22px;text-align:left;">
          <label style="display:block;font-size:0.78rem;font-weight:700;margin-bottom:6px;color:var(--ink-2);">Name on Certificate:</label>
          <input type="text" class="excel-formula-input" style="border:2px solid var(--line-strong);border-radius:12px;padding:10px 14px;background:#fff;width:100%;"
            value="${esc(state.studentName)}" oninput="App.setStudentName(this.value)" />
        </div>

        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn btn-ink" onclick="App.startExam(true)">Start 60-Min Exam ${QuestVisuals.ICONS.arrowRight}</button>
          <button class="btn btn-ghost" onclick="App.startExam(false)">Untimed Practice</button>
        </div>
      </div>
    `;
  }

  function renderExamFullscreen() {
    if (state.examSubmitted && state.examResult) {
      const res = state.examResult;
      const passed = res.total >= 80;
      const weak = [1, 2, 3, 4, 5].filter((u) => res.unitScores[u] < 16);
      return `
        <div class="focus-shell">
          <header class="focus-header">
            <div class="focus-header-inner">
              <button class="close-x" onclick="App.exitExam()">&times;</button>
              <strong style="font-family:var(--font-display);">100-Mark Exam Report Card</strong>
              <button class="btn btn-ink btn-sm" style="margin-left:auto;" onclick="App.startExam(${state.examTimed})">Retake Exam</button>
            </div>
          </header>
          <main class="focus-main">
            <span class="badge ${passed ? 'badge-emerald' : 'badge-amber'}">${passed ? `${QuestVisuals.ICONS.trophy} ANALYST READY CERTIFIED` : 'TARGETED RE-DRILL RECOMMENDED'}</span>
            <h1 class="focus-title" style="margin-top:8px;">Score: ${res.total} / 100</h1>
            <p style="color:var(--ink-2);margin-bottom:22px;">Section A (MCQs): <strong>${res.mcqScore}/50</strong> &bull; Section B (Live Spreadsheets): <strong>${res.probScore}/50</strong></p>

            ${[1, 2, 3, 4, 5].map((u) => {
              const sc = res.unitScores[u];
              const pct = Math.round((sc / 20) * 100);
              return `<div class="bar-visual-row"><div class="bar-label">Unit ${u}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(12, pct)}%;background:${sc >= 16 ? 'var(--u1)' : 'var(--gold)'};">${sc}/20 (${pct}%)</div></div></div>`;
            }).join('')}

            ${weak.length ? `
              <div class="card-soft" style="margin:18px 0;border-color:var(--gold);">
                <strong>Targeted Fix Plan:</strong> Replay Unit${weak.length > 1 ? 's' : ''} ${weak.join(', ')} to push every bar above 80%.
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                  ${weak.map((u) => `<button class="btn btn-emerald btn-sm" onclick="App.startQuest('${CurriculumData.UNITS[u - 1].lessons[0].id}')">Re-Drill Unit ${u}</button>`).join('')}
                </div>
              </div>
            ` : ''}

            ${passed ? `
              <div class="certificate-card">
                <span class="badge badge-ink">Certificate of Analyst Excel Mastery</span>
                <h2 class="serif-accent" style="font-size:2.6rem;margin:14px 0 8px;">${esc(state.studentName)}</h2>
                <p style="color:var(--ink-2);max-width:500px;margin:0 auto 18px;">Mastered the 2-Day, 5-Unit Business Analyst Excel Quest with a verified score of <strong>${res.total} / 100</strong>.</p>
                <button class="btn btn-ink btn-sm" onclick="window.print()">Print / Save Certificate PDF</button>
              </div>
            ` : ''}

            <details style="margin-top:18px;">
              <summary style="cursor:pointer;font-weight:700;padding:8px 0;">Review All 35 Answers &amp; Solutions</summary>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
                ${ExamData.MCQS.map((q, i) => {
                  const ok = state.examMcqAnswers[q.id] === q.answer;
                  return `<div class="card-soft" style="border-left:4px solid ${ok ? 'var(--u1)' : 'var(--rose)'};font-size:0.84rem;"><strong>Q${i + 1} (U${q.unit}):</strong> ${esc(q.q)}<br/><span style="font-weight:700;color:${ok ? 'var(--u1-dark)' : 'var(--rose)'};">${ok ? 'Correct (+2)' : 'Answer: ' + esc(q.options[q.answer])}</span> &mdash; ${esc(q.explain)}</div>`;
                }).join('')}
                ${ExamData.PROBLEMS.map((p, i) => {
                  const d = res.probDetails[p.id];
                  return `<div class="card-soft" style="border-left:4px solid ${d.passed ? 'var(--u1)' : 'var(--rose)'};font-size:0.84rem;"><strong>Problem ${i + 1} (U${p.unit}):</strong> ${esc(p.prompt)}<br/><span style="font-weight:700;color:${d.passed ? 'var(--u1-dark)' : 'var(--rose)'};">${d.passed ? 'Passed (+5)' : esc(d.reason)}</span> | <code>${esc(p.solution)}</code></div>`;
                }).join('')}
              </div>
            </details>
          </main>
        </div>
      `;
    }

    const totalQ = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    const isMcq = state.examIndex < ExamData.MCQS.length;
    const pct = Math.round(((state.examIndex + 1) / totalQ) * 100);
    let inner = '';

    if (isMcq) {
      const q = ExamData.MCQS[state.examIndex];
      const chosen = state.examMcqAnswers[q.id];
      inner = `
        <span class="step-kicker">Section A &bull; MCQ ${state.examIndex + 1} of 25 &bull; Unit ${q.unit} &bull; 2 Marks</span>
        <h2 style="font-size:1.3rem;line-height:1.4;margin-bottom:10px;">${esc(q.q)}</h2>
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
      inner = `
        <span class="step-kicker">Section B &bull; Live Grid ${pIdx + 1} of 10 &bull; Unit ${p.unit} &bull; 5 Marks</span>
        <h2 style="font-size:1.22rem;line-height:1.4;margin-bottom:12px;">${esc(p.prompt)}</h2>
        <div class="excel-formula-bar">
          <div class="excel-cell-ref">${p.targetCell}</div><span class="excel-fx">fx</span>
          <input type="text" class="excel-formula-input" value="${esc(cur)}"
            placeholder="Write real Excel formula for ${p.targetCell}..."
            oninput="App.updateExamProblem('${p.id}', this.value)" />
        </div>
        <div class="excel-grid-wrap">
          <table class="excel-table">
            <thead><tr><th>#</th>${p.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${Array.from({ length: p.rows }, (_, rIdx) => {
                const rNum = rIdx + 1;
                return `<tr><td class="row-hdr">${rNum}</td>${p.cols.map((c) => {
                  const id = c + rNum;
                  const isTarget = id === p.targetCell;
                  const val = ev[id];
                  const disp = ExcelEngine.formatDisplay(val);
                  return `<td class="${rNum === 1 ? 'hdr-cell' : ''} ${isTarget ? 'target-cell' : ''} ${ExcelEngine.isExcelError(val) ? 'cell-err' : ''}" ${isTarget ? `id="exam-preview-${p.id}"` : ''}>${esc(disp === '' && isTarget ? 'Target' : disp)}</td>`;
                }).join('')}</tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    return `
      <div class="focus-shell">
        <header class="focus-header">
          <div class="focus-header-inner">
            <button class="close-x" onclick="App.exitExam()" title="Exit Exam">&times;</button>
            <div class="focus-prog-track"><div class="focus-prog-fill" style="width:${pct}%"></div></div>
            <button class="btn btn-ghost btn-sm" onclick="App.toggleExamJumper()">${state.examIndex + 1}/${totalQ}</button>
            ${state.examTimed ? `<span class="badge badge-amber">${QuestVisuals.ICONS.clock} <span id="boss-timer">${formatTime(state.examSecondsLeft)}</span></span>` : ''}
          </div>
        </header>

        <main class="focus-main">
          ${state.examShowJumper ? `
            <div class="q-jumper">
              ${Array.from({ length: totalQ }, (_, i) => {
                const ans = i < 25 ? (state.examMcqAnswers[ExamData.MCQS[i].id] !== undefined) : (String(state.examProbFormulas[ExamData.PROBLEMS[i - 25].id] || '').trim() !== '');
                return `<button class="q-dot ${i === state.examIndex ? 'current' : ''} ${ans ? 'answered' : ''}" onclick="App.setExamIndex(${i})">${i + 1}</button>`;
              }).join('')}
            </div>
          ` : ''}
          ${inner}
        </main>

        <footer class="focus-bottom-bar">
          <div class="focus-bottom-inner">
            <button class="btn btn-ghost btn-sm" ${state.examIndex === 0 ? 'disabled' : ''} onclick="App.setExamIndex(${state.examIndex - 1})">${QuestVisuals.ICONS.arrowLeft} Prev</button>
            <div style="display:flex;gap:10px;">
              <button class="btn btn-ghost btn-sm" onclick="App.submitExam()">Finish &amp; Grade</button>
              ${state.examIndex < totalQ - 1
                ? `<button class="btn btn-ink" onclick="App.setExamIndex(${state.examIndex + 1})">Next ${QuestVisuals.ICONS.arrowRight}</button>`
                : `<button class="btn btn-gold" onclick="App.submitExam()">Submit 100-Mark Exam ${QuestVisuals.ICONS.check}</button>`}
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  /* =========================================================
     VIEW 5: 3-MONTH BUSINESS ANALYST ROADMAP
     ========================================================= */
  function toggleRoadmapNotify(id) {
    state.roadmapNotify[id] = !state.roadmapNotify[id];
    saveState();
    toast(state.roadmapNotify[id] ? 'Bookmarked for launch!' : 'Removed bookmark.');
    render();
  }

  function renderRoadmap() {
    const all = CurriculumData.getAllLessons();
    const done = all.filter((l) => state.completedLessons[l.id]).length;
    return `
      <div style="max-width:920px;">
        <span class="badge badge-ink">90-Day Business Analyst Blueprint</span>
        <h1 style="font-size:1.9rem;margin:8px 0 18px;">2 Days for Excel (Live) &rarr; SQL, Power BI &amp; Tableau Coming Soon</h1>
        <div class="grid-2">
          ${RoadmapData.ROADMAP_MODULES.map((mod) => {
            const live = mod.status === 'LIVE';
            const saved = !!state.roadmapNotify[mod.id];
            return `
              <div class="card" style="${live ? 'border:2px solid var(--u1);' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                  <span class="badge ${live ? 'badge-emerald' : 'badge-amber'}">${live ? `${QuestVisuals.ICONS.check} LIVE NOW` : `${QuestVisuals.ICONS.lock} COMING SOON`}</span>
                  <span style="font-size:0.75rem;font-weight:700;color:var(--ink-3);">${mod.phase}</span>
                </div>
                <h3 style="font-size:1.15rem;margin-bottom:6px;">${mod.title}</h3>
                <p style="font-size:0.86rem;color:var(--ink-2);margin-bottom:12px;">${mod.analogy}</p>
                <ul style="list-style:none;font-size:0.82rem;display:flex;flex-direction:column;gap:5px;margin-bottom:14px;">
                  ${mod.topics.slice(0, 4).map((t) => `<li><strong style="color:${live ? 'var(--u1)' : 'var(--gold)'};">&bull;</strong> ${t}</li>`).join('')}
                </ul>
                ${live
                  ? `<button class="btn btn-forest btn-sm" onclick="App.navigate('map')">Continue Excel Path (${done}/${all.length}) ${QuestVisuals.ICONS.arrowRight}</button>`
                  : `<button class="btn btn-sm ${saved ? 'btn-ink' : 'btn-ghost'}" onclick="App.toggleRoadmapNotify('${mod.id}')">${saved ? 'Queued Next' : 'Notify Me When Live'}</button>`}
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

    // Full-screen distraction-free focus modes
    if (state.view === 'quest') {
      root.innerHTML = renderFocusQuest();
      return;
    }
    if (state.view === 'exam' && state.examStarted) {
      root.innerHTML = renderExamFullscreen();
      return;
    }

    const showRightDock = state.view === 'map';
    let centerHTML = '';
    if (state.view === 'map') centerHTML = renderPath();
    else if (state.view === 'lab') centerHTML = renderLab();
    else if (state.view === 'exam') centerHTML = renderExamIntro();
    else if (state.view === 'roadmap') centerHTML = renderRoadmap();

    root.innerHTML = `
      <div class="app-shell ${showRightDock ? '' : 'wide-main'}">
        ${renderLeftRail()}
        <main class="center-stage">${centerHTML}</main>
        ${showRightDock ? renderRightDock() : ''}
      </div>
    `;

    if (state.view === 'lab') {
      if (state.labTab === 'pivot') MotionViz.renderPivotLab('pivot-lab-root');
      if (state.labTab === 'pq') MotionViz.renderPowerQueryLab('pq-lab-root');
      if (state.labTab === 'goalseek') MotionViz.renderGoalSeekLab('goalseek-lab-root', 5000);
    }
  }

  function init() {
    loadState();
    render();
  }

  global.App = {
    navigate,
    startQuest,
    toggleAuditModal,
    setQuestStep,
    toggleWhyAnalyst,
    toggleQuestAudio,
    snapTile,
    unsnapTile,
    resetPuzzle,
    checkPuzzle,
    selectLessonCell,
    updateLessonFormula,
    loadSnappedIntoGrid,
    toggleLessonHint,
    verifyLessonDrill,
    setLabTab,
    selectFreeCell,
    updateFreeFormula,
    resetFreeSandbox,
    startExam,
    exitExam,
    setExamIndex,
    toggleExamJumper,
    answerMcq,
    updateExamProblem,
    submitExam,
    setStudentName,
    toggleRoadmapNotify,
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
