/* =========================================================
   js/app.js
   ExcelClass1 — Clean Minimalist Bento Hub + Color-Coded Tracks
   + Flat Split-Screen IDE Workspace (Practice & Boss Exam)
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'excelclass1_gamified_v2';

  const state = {
    view: 'hub', // hub | ide | lab | exam | roadmap
    showAudit: false,

    completedLessons: {},
    xp: 0,
    bestExamScore: null,
    roadmapNotify: {},
    studentName: 'Future Business Analyst',

    // Split-Screen IDE state
    activeLessonId: 'u1-l1',
    ideTab: 'concept', // concept | motion | puzzle
    audioCaption: null,

    // Snap Puzzle inside IDE Left Pane
    puzzleBank: [],
    puzzleSnapped: [],
    puzzlePassed: false,
    puzzleMsg: '',

    // Live Excel Grid inside IDE Right Pane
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

    // Split-Screen Boss Exam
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
    return String(s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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

  function shuffle(arr, seedStr) {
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

  function valuesMatch(a, b) {
    if (typeof b === 'number') return !isNaN(Number(a)) && Math.abs(Number(a) - b) < 0.005;
    return String(a ?? '').trim().toLowerCase() === String(b).trim().toLowerCase();
  }

  function checkReq(formulaRaw, mustContain) {
    const t = String(formulaRaw || '').trim();
    if (!t.startsWith('=')) return { ok: false, reason: 'Start with "=" to write a real Excel formula.' };
    const up = t.toUpperCase();
    for (const tok of mustContain || []) {
      if (!up.includes(tok.toUpperCase())) return { ok: false, reason: `Include ${tok} in your formula.` };
    }
    return { ok: true };
  }

  function getNextLesson() {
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

  function openLesson(lessonId) {
    AudioTutor.stop();
    state.audioCaption = null;
    const all = CurriculumData.getAllLessons();
    const lesson = all.find((l) => l.id === lessonId) || all[0];
    state.activeLessonId = lesson.id;
    state.ideTab = 'concept';
    state.lessonGrid = { ...lesson.drill.grid };
    state.lessonSelectedCell = lesson.drill.targetCell;
    state.lessonFeedback = null;
    state.lessonShowHint = false;
    state.lessonJustWon = false;

    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];
    state.puzzleBank = shuffle([...pz.correct, ...pz.distractors], lesson.id);
    state.puzzleSnapped = [];
    state.puzzlePassed = false;
    state.puzzleMsg = '';

    state.view = 'ide';
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================
     TOP BAR (Minimal Flat Hub Chrome)
     ========================================================= */
  function renderTopbar() {
    const all = CurriculumData.getAllLessons();
    const done = all.filter((l) => state.completedLessons[l.id]).length;
    return `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="brand" onclick="App.navigate('hub')">
            <img src="assets/mascot-robot.jpg" alt="" class="brand-img" />
            <span class="brand-name">ExcelClass1</span>
          </div>
          <nav class="nav-links">
            <button class="nav-link ${state.view === 'hub' ? 'active' : ''}" onclick="App.navigate('hub')">Hub</button>
            <button class="nav-link ${state.view === 'ide' ? 'active' : ''}" onclick="App.openLesson('${state.activeLessonId}')">Practice IDE</button>
            <button class="nav-link ${state.view === 'lab' ? 'active' : ''}" onclick="App.navigate('lab')">Pivot &amp; ETL Lab</button>
            <button class="nav-link ${state.view === 'exam' ? 'active' : ''}" onclick="App.navigate('exam')">100-Mark Exam</button>
            <button class="nav-link ${state.view === 'roadmap' ? 'active' : ''}" onclick="App.navigate('roadmap')">3-Month Track</button>
          </nav>
          <div class="top-metrics">
            <span class="metric-chip">${done >= 12 ? 'Day 2/2' : 'Day 1/2'}</span>
            <span class="metric-chip">${done}/${all.length} Done</span>
            <span class="metric-chip">${state.xp} XP</span>
          </div>
        </div>
      </header>
    `;
  }

  /* =========================================================
     VIEW 1: CLEAN MINIMALIST BENTO GRID MAIN HUB
     ========================================================= */
  function toggleAudit() { state.showAudit = !state.showAudit; render(); }

  function renderHub() {
    const all = CurriculumData.getAllLessons();
    const done = all.filter((l) => state.completedLessons[l.id]).length;
    const pct = Math.round((done / all.length) * 100);
    const nextL = getNextLesson();
    const audit = CurriculumData.VIDEO_AUDIT;

    return `
      <div class="hub-wrap">
        <div class="bento-grid">

          <!-- BENTO 1 (Span 7): Minimalist Editorial Hero -->
          <section class="bento-tile span-7 hero-bento">
            <div>
              <div class="bento-kicker"><span>01 / 2-Day Business Analyst Sprint</span></div>
              <h1>Master analyst Excel, <span class="serif">zero fluff.</span></h1>
              <p>Class-1 simple mental models paired with a flat, live split-screen Excel IDE. No color-coding filler — only the formulas, lookups, Pivot Tables, and ETL skills analysts get hired for.</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;">
                <button class="btn btn-ink" onclick="App.openLesson('${nextL.id}')">
                  ${done > 0 ? 'Continue in IDE' : 'Start Track 01 in IDE'} ${QuestVisuals.ICONS.arrowRight}
                </button>
                <button class="btn btn-ghost" onclick="App.toggleAudit()">
                  ${state.showAudit ? 'Hide' : 'Video Audit (4hv6R3aUSjs)'}
                </button>
              </div>
            </div>
            <img src="assets/mascot-robot.jpg" alt="ExcelClass1 Guide" class="hero-art" />
          </section>

          <!-- BENTO 2 (Span 5): Sprint Progress & 100-Mark Exam -->
          <section class="bento-tile span-5" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
            <div>
              <div class="bento-kicker">
                <span>02 / Mastery Telemetry</span>
                <span class="tabular" style="color:var(--ink);">${pct}%</span>
              </div>
              <div class="flat-prog"><div class="flat-prog-fill" style="width:${pct}%"></div></div>
              <div class="grid-3" style="margin-top:14px;">
                <div class="card-soft">
                  <div style="font-size:0.68rem;color:var(--ink-3);font-weight:700;text-transform:uppercase;">Lessons</div>
                  <strong class="tabular" style="font-size:1.25rem;">${done}/${all.length}</strong>
                </div>
                <div class="card-soft">
                  <div style="font-size:0.68rem;color:var(--ink-3);font-weight:700;text-transform:uppercase;">Earned</div>
                  <strong class="tabular" style="font-size:1.25rem;">${state.xp} XP</strong>
                </div>
                <div class="card-soft">
                  <div style="font-size:0.68rem;color:var(--ink-3);font-weight:700;text-transform:uppercase;">Boss Exam</div>
                  <strong class="tabular" style="font-size:1.25rem;">${state.bestExamScore !== null ? state.bestExamScore + '/100' : 'Ready'}</strong>
                </div>
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid var(--border);">
              <span style="font-size:0.8rem;color:var(--ink-2);">Day-2 Exam: 25 MCQs + 10 Live Grids</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('exam')">Open Exam ${QuestVisuals.ICONS.arrowRight}</button>
            </div>
          </section>

          ${state.showAudit ? `
            <section class="bento-tile span-12">
              <div class="bento-kicker">
                <span>Source Video Audit — MS Excel Full Course (4hv6R3aUSjs)</span>
                <button class="btn btn-ghost btn-sm" onclick="App.toggleAudit()">Close</button>
              </div>
              <div class="grid-3">
                <div class="card-soft">
                  <span class="tag tag-pass">Kept (${audit.kept.length})</span>
                  <p style="font-size:0.82rem;color:var(--ink-2);margin-top:8px;">All core analyst chapters: cell addresses, Text-to-Columns, UNIQUE, text surgery, SUMIF, IF/AND/OR, VLOOKUP/XLOOKUP, dates, IFERROR, Pivot Tables (3:11:53), and Data Validation.</p>
                </div>
                <div class="card-soft">
                  <span class="tag" style="color:var(--err);background:var(--err-bg);">Cut (${audit.cut.length})</span>
                  <p style="font-size:0.82rem;color:var(--ink-2);margin-top:8px;">Removed cosmetic fonts, manual cell colors, Conditional Formatting highlights, Data Bars, Icon Sets, and Color Scales.</p>
                </div>
                <div class="card-soft">
                  <span class="tag tag-ink">Added (${audit.added.length})</span>
                  <p style="font-size:0.82rem;color:var(--ink-2);margin-top:8px;">Added $ absolute locks, SUMIFS/COUNTIFS, INDEX+MATCH, Pivot Calculated Fields &amp; Slicers, Power Query ETL, and Goal Seek.</p>
                </div>
              </div>
            </section>
          ` : ''}

          <!-- BENTO 3 (Span 12): Color-Coded Modular Tracks -->
          <section class="bento-tile span-12">
            <div class="bento-kicker">
              <span>03 / Color-Coded Modular Excel Tracks (Day 1: Tracks 01–03 &bull; Day 2: Tracks 04–05)</span>
              <span>Click any lesson to launch Split-Screen IDE</span>
            </div>

            <div class="tracks-grid">
              ${CurriculumData.UNITS.map((u) => {
                const uDone = u.lessons.filter((l) => state.completedLessons[l.id]).length;
                return `
                  <div class="track-card track-${u.number}">
                    <div>
                      <div class="track-top">
                        <span class="track-pill">Track 0${u.number} &bull; ${u.day.split(' — ')[0]}</span>
                        <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="" class="track-art" />
                      </div>
                      <h3 class="track-title">${u.title}</h3>
                      <div style="font-size:0.74rem;color:var(--ink-3);margin:4px 0 10px;" class="tabular">${uDone}/${u.lessons.length} mastered</div>
                    </div>

                    <div class="track-lessons">
                      ${u.lessons.map((l, i) => {
                        const isDone = !!state.completedLessons[l.id];
                        return `
                          <button class="track-lesson-btn ${isDone ? 'done' : ''}" onclick="App.openLesson('${l.id}')">
                            <span>${u.number}.${i + 1} ${l.title.split(':')[0]}</span>
                            <span>${isDone ? QuestVisuals.ICONS.check : '&rarr;'}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <!-- BENTO 4 (Span 7): Interactive Analyst Labs -->
          <section class="bento-tile span-7">
            <div class="bento-kicker">
              <span>04 / Interactive Analyst Sandboxes</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('lab')">Open Full Lab</button>
            </div>
            <h2 style="font-size:1.2rem;">Hands-On Visual Simulators</h2>
            <div class="mini-bento-grid">
              <button class="mini-bento-btn" onclick="App.openLabTab('pivot')">
                <strong>Pivot Buckets Builder</strong>
                <span>Slice Rows, Columns, Slicers &amp; Calculated Margin % live.</span>
              </button>
              <button class="mini-bento-btn" onclick="App.openLabTab('pq')">
                <strong>Power Query ETL Pipeline</strong>
                <span>Step through Remove Blanks, Trim &amp; Unpivot Months.</span>
              </button>
              <button class="mini-bento-btn" onclick="App.openLabTab('goalseek')">
                <strong>Goal Seek Simulator</strong>
                <span>Slide target profit and solve break-even units backward.</span>
              </button>
              <button class="mini-bento-btn" onclick="App.openLabTab('sandbox')">
                <strong>Free Excel IDE Grid</strong>
                <span>Test 35+ real Excel functions freely in a clean grid.</span>
              </button>
            </div>
          </section>

          <!-- BENTO 5 (Span 5): 3-Month Business Analyst Track (Coming Soon) -->
          <section class="bento-tile span-5">
            <div class="bento-kicker">
              <span>05 / 3-Month BA Roadmap</span>
              <button class="btn btn-ghost btn-sm" onclick="App.navigate('roadmap')">Full Path</button>
            </div>
            <h2 style="font-size:1.2rem;">Upcoming Worlds</h2>
            <div class="soon-list">
              <div class="soon-item" onclick="App.navigate('roadmap')">
                <span>SQL (MySQL &amp; Joins)</span><span class="tag">Coming Soon</span>
              </div>
              <div class="soon-item" onclick="App.navigate('roadmap')">
                <span>Power BI &amp; DAX</span><span class="tag">Coming Soon</span>
              </div>
              <div class="soon-item" onclick="App.navigate('roadmap')">
                <span>Tableau Visual Analytics</span><span class="tag">Coming Soon</span>
              </div>
              <div class="soon-item" onclick="App.navigate('roadmap')">
                <span>Business Stats &amp; BRD / Agile</span><span class="tag">Coming Soon</span>
              </div>
            </div>
          </section>

        </div>
      </div>
    `;
  }

  /* =========================================================
     VIEW 2: FLAT SPLIT-SCREEN IDE WORKSPACE
     Left Pane: Concept / Motion / Snap Puzzle
     Right Pane: Always-Live Spreadsheet Grid + Console
     ========================================================= */
  function setIdeTab(tab) { state.ideTab = tab; render(); }

  function toggleAudio() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    AudioTutor.toggleCompact(lesson.audio, (info) => {
      state.audioCaption = info.playing ? info.line : null;
      const bar = document.getElementById('ide-audio-bar');
      const btn = document.getElementById('ide-audio-btn');
      if (btn) btn.innerHTML = info.playing ? `${QuestVisuals.ICONS.stop} Stop` : `${QuestVisuals.ICONS.headphones} Listen (20s)`;
      if (bar) {
        bar.style.display = info.playing && info.line ? 'flex' : 'none';
        if (info.playing && info.line) {
          bar.innerHTML = `<span><strong>${info.line.speaker === 'Leo' ? 'Leo' : 'Ms. Maya'}:</strong> ${esc(info.line.text)}</span>`;
        }
      }
    });
  }

  function snapTile(id) {
    if (state.puzzlePassed) return;
    const item = state.puzzleBank.find((t) => t.id === id);
    if (!item || state.puzzleSnapped.some((s) => s.id === id)) return;
    state.puzzleSnapped.push(item);
    state.puzzleMsg = '';
    render();
  }

  function unsnapTile(id) {
    if (state.puzzlePassed) return;
    state.puzzleSnapped = state.puzzleSnapped.filter((s) => s.id !== id);
    state.puzzleMsg = '';
    render();
  }

  function resetPuzzle() { state.puzzleSnapped = []; state.puzzlePassed = false; state.puzzleMsg = ''; render(); }

  function checkPuzzle() {
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!pz) return;
    if (state.puzzleSnapped.map((t) => t.text).join('') === pz.correct.join('')) {
      state.puzzlePassed = true;
      state.puzzleMsg = 'Puzzle passed (+10 XP)! Click "Use Snapped" in the right IDE pane to run it live.';
      state.xp += 10;
      saveState();
      toast('+10 Bonus XP');
    } else {
      state.puzzleMsg = 'Not quite — click any placed tile to remove it and reorder.';
    }
    render();
  }

  function selectLessonCell(id) {
    state.lessonSelectedCell = id;
    render();
    const inp = document.getElementById('ide-formula-input');
    if (inp) inp.focus();
  }

  function updateLessonFormula(val, rerender) {
    state.lessonGrid[state.lessonSelectedCell] = val;
    if (rerender) render();
  }

  function loadSnapped() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!lesson || !pz) return;
    state.lessonSelectedCell = lesson.drill.targetCell;
    state.lessonGrid[lesson.drill.targetCell] = pz.correct.join('');
    state.lessonFeedback = { ok: false, msg: 'Formula loaded into target cell. Click "Run & Verify" to execute.' };
    render();
  }

  function toggleHint() { state.lessonShowHint = !state.lessonShowHint; render(); }

  function verifyDrill() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    const inp = document.getElementById('ide-formula-input');
    if (inp) state.lessonGrid[state.lessonSelectedCell] = inp.value;

    const formula = state.lessonGrid[lesson.drill.targetCell] || '';
    const req = checkReq(formula, lesson.drill.mustContain);
    if (!req.ok) {
      state.lessonFeedback = { ok: false, msg: req.reason };
      render();
      return;
    }

    const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
    const actual = ev[lesson.drill.targetCell];
    if (valuesMatch(actual, lesson.drill.expectedValue)) {
      const first = !state.completedLessons[lesson.id];
      state.completedLessons[lesson.id] = true;
      state.lessonJustWon = true;
      if (first) state.xp += 50;
      state.lessonFeedback = {
        ok: true,
        msg: `PASSED — ${lesson.drill.targetCell} evaluated to "${ExcelEngine.formatDisplay(actual)}". ${first ? '+50 XP unlocked!' : 'Verified!'}`,
      };
      saveState();
      QuestVisuals.launchConfetti();
    } else {
      state.lessonFeedback = {
        ok: false,
        msg: `Got "${ExcelEngine.formatDisplay(actual)}" in ${lesson.drill.targetCell}; expected "${lesson.drill.expectedValue}".`,
      };
    }
    render();
  }

  function renderIDE() {
    const all = CurriculumData.getAllLessons();
    const idx = all.findIndex((l) => l.id === state.activeLessonId);
    const lesson = all[idx] || all[0];
    const prevL = all[idx - 1] || null;
    const nextL = all[idx + 1] || null;
    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];

    const ev = ExcelEngine.evaluateSheet(state.lessonGrid);
    const sel = state.lessonSelectedCell || lesson.drill.targetCell;
    const rawFormula = state.lessonGrid[sel] !== undefined ? String(state.lessonGrid[sel]) : '';

    let leftBody = '';
    if (state.ideTab === 'concept') {
      const yt = lesson.ytSeconds !== null
        ? `<a href="${CurriculumData.VIDEO_BASE}&t=${lesson.ytSeconds}s" target="_blank" rel="noopener" style="font-size:0.78rem;font-weight:600;">Watch Video @ ${lesson.timestamp} &#8599;</a>`
        : `<span class="tag">BA Upgrade</span>`;
      leftBody = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <span class="track-pill">Track 0${lesson.unitNumber} &bull; ${lesson.day}</span>
          ${yt}
        </div>
        <h1 style="font-size:1.55rem;margin-bottom:4px;">${lesson.title}</h1>
        <div class="ide-art-box"><img src="${QuestVisuals.getUnitArtPath(lesson.unitNumber)}" alt="" /></div>
        <div class="ide-story">${lesson.analogy}</div>
        <div class="card-soft" style="font-size:0.84rem;color:var(--ink-2);">
          <strong style="color:var(--ink);">Analyst Context:</strong> ${lesson.analystWhy}
        </div>
        <div class="ide-formula-box">
          <div style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.08em;color:#A1A1AA;font-weight:700;margin-bottom:4px;">Formula Pattern</div>
          <code style="font-size:0.92rem;font-weight:600;color:#6EE7B7;">${esc(lesson.formula)}</code>
        </div>
      `;
    } else if (state.ideTab === 'motion') {
      leftBody = `
        <h2 style="font-size:1.25rem;margin-bottom:12px;">Step-by-Step Visual Flow</h2>
        ${MotionViz.renderMotionLesson(lesson.id, lesson.motion)}
      `;
    } else {
      const snappedIds = new Set(state.puzzleSnapped.map((s) => s.id));
      leftBody = `
        <h2 style="font-size:1.25rem;margin-bottom:6px;">${pz.title}</h2>
        <p style="font-size:0.84rem;color:var(--ink-2);">Assemble the blocks in order before running it in the spreadsheet on the right.</p>
        <div class="puzzle-tray ${state.puzzlePassed ? 'pass' : ''}">
          ${state.puzzleSnapped.length === 0
            ? '<span style="color:var(--ink-3);font-size:0.8rem;">Tap tiles below to snap your formula...</span>'
            : state.puzzleSnapped.map((t) => `<button class="puzzle-tile snapped" onclick="App.unsnapTile('${t.id}')">${esc(t.text)}</button>`).join('')}
        </div>
        <div class="puzzle-bank">
          ${state.puzzleBank.map((t) => `<button class="puzzle-tile ${snappedIds.has(t.id) ? 'used' : ''}" onclick="App.snapTile('${t.id}')">${esc(t.text)}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-ink btn-sm" onclick="App.checkPuzzle()">Verify Puzzle</button>
          <button class="btn btn-ghost btn-sm" onclick="App.resetPuzzle()">Reset</button>
        </div>
        ${state.puzzleMsg ? `<div class="card-soft" style="margin-top:12px;font-size:0.82rem;font-weight:600;">${esc(state.puzzleMsg)}</div>` : ''}
      `;
    }

    const consoleCls = state.lessonFeedback ? (state.lessonFeedback.ok ? 'pass' : 'warn') : '';

    return `
      <div class="ide-shell track-${lesson.unitNumber}">
        <!-- Flat IDE Top Toolbar -->
        <header class="ide-topbar">
          <div style="display:flex;align-items:center;gap:10px;">
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('hub')">${QuestVisuals.ICONS.arrowLeft} Hub</button>
            <span class="track-pill">Track 0${lesson.unitNumber}</span>
            <strong style="font-size:0.86rem;" class="tabular">${idx + 1} / ${all.length} &mdash; ${lesson.title}</strong>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="btn btn-ghost btn-sm" id="ide-audio-btn" onclick="App.toggleAudio()">
              ${AudioTutor.isPlaying() ? `${QuestVisuals.ICONS.stop} Stop` : `${QuestVisuals.ICONS.headphones} Listen (20s)`}
            </button>
            ${prevL ? `<button class="btn btn-ghost btn-sm" onclick="App.openLesson('${prevL.id}')">&larr;</button>` : ''}
            ${nextL ? `<button class="btn btn-ghost btn-sm" onclick="App.openLesson('${nextL.id}')">&rarr;</button>` : ''}
          </div>
        </header>

        <div class="audio-strip" id="ide-audio-bar" style="display:${state.audioCaption ? 'flex' : 'none'};">
          ${state.audioCaption ? `<span><strong>${state.audioCaption.speaker}:</strong> ${esc(state.audioCaption.text)}</span>` : ''}
        </div>

        <!-- True Flat Split-Screen IDE -->
        <div class="ide-split">
          <!-- LEFT PANE: Modular Guide -->
          <section class="ide-left">
            <div class="ide-pane-tabs">
              <button class="ide-tab ${state.ideTab === 'concept' ? 'active' : ''}" onclick="App.setIdeTab('concept')">1. Concept</button>
              <button class="ide-tab ${state.ideTab === 'motion' ? 'active' : ''}" onclick="App.setIdeTab('motion')">2. Visual Flow</button>
              <button class="ide-tab ${state.ideTab === 'puzzle' ? 'active' : ''}" onclick="App.setIdeTab('puzzle')">3. Snap Puzzle</button>
            </div>
            <div class="ide-left-scroll">${leftBody}</div>
          </section>

          <!-- RIGHT PANE: Always-Live Excel Spreadsheet IDE -->
          <section class="ide-right">
            <div class="ide-right-header">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                <span class="tag">Live Excel Workspace &bull; Target Cell ${lesson.drill.targetCell}</span>
                <div style="display:flex;gap:6px;">
                  <button class="btn btn-ghost btn-sm" onclick="App.toggleHint()">${state.lessonShowHint ? 'Hide Hint' : 'Hint'}</button>
                  <button class="btn btn-ghost btn-sm" onclick="App.loadSnapped()">Use Snapped</button>
                </div>
              </div>
              <p style="font-size:0.86rem;font-weight:600;color:var(--ink);">${esc(lesson.drill.prompt)}</p>
              ${state.lessonShowHint ? `<div style="margin-top:6px;font-size:0.8rem;color:var(--t4);font-weight:600;">Hint: ${esc(lesson.drill.hint)}</div>` : ''}
            </div>

            <div class="ide-formula-bar">
              <div class="excel-cell-ref">${sel}</div>
              <span class="excel-fx">fx</span>
              <input type="text" class="excel-formula-input" id="ide-formula-input" value="${esc(rawFormula)}"
                placeholder="Type formula starting with = and press Enter..."
                oninput="App.updateLessonFormula(this.value, false)"
                onkeydown="if(event.key==='Enter'){App.updateLessonFormula(this.value, true); App.verifyDrill();}" />
              <button class="btn btn-ink btn-sm" onclick="App.verifyDrill()">Run &amp; Verify ${QuestVisuals.ICONS.check}</button>
            </div>

            <div class="ide-grid-area">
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
            </div>

            <footer class="ide-console ${consoleCls}">
              <span style="font-size:0.83rem;font-weight:600;">
                ${state.lessonFeedback ? esc(state.lessonFeedback.msg) : `Ready — type a formula in ${lesson.drill.targetCell} and click Run & Verify.`}
              </span>
              ${state.lessonJustWon
                ? (nextL
                  ? `<button class="btn btn-pass btn-sm" onclick="App.openLesson('${nextL.id}')">Next Lesson ${QuestVisuals.ICONS.arrowRight}</button>`
                  : `<button class="btn btn-ink btn-sm" onclick="App.navigate('exam')">Launch 100-Mark Exam ${QuestVisuals.ICONS.arrowRight}</button>`)
                : ''}
            </footer>
          </section>
        </div>
      </div>
    `;
  }

  /* =========================================================
     VIEW 3: LABS (Pivot, Power Query, Goal Seek, Free Grid)
     ========================================================= */
  function openLabTab(tab) { state.labTab = tab; navigate('lab'); }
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
      <div class="hub-wrap">
        <div class="bento-kicker"><span>Interactive Analyst Simulators</span></div>
        <h1 style="font-size:1.8rem;margin-bottom:16px;">Pivot, Power Query &amp; <span class="serif">Goal Seek</span> Lab</h1>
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
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <h3>Free Formula IDE Grid</h3>
              <button class="btn btn-ghost btn-sm" onclick="App.resetFreeSandbox()">Reset</button>
            </div>
            <div class="ide-formula-bar" style="border:1px solid var(--border);border-radius:8px;margin-bottom:12px;">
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
     VIEW 4: FLAT SPLIT-SCREEN 100-MARK BOSS EXAM
     ========================================================= */
  function fmtTime(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

  function startExam(timed) {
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
        const t = document.getElementById('exam-timer');
        if (t) t.textContent = fmtTime(Math.max(0, state.examSecondsLeft));
        if (state.examSecondsLeft <= 0) submitExam();
      }, 1000);
    }
    render();
  }

  function exitExam() {
    if (state.examTimerId) { clearInterval(state.examTimerId); state.examTimerId = null; }
    state.examStarted = false;
    state.examSubmitted = false;
    navigate('hub');
  }

  function setExamIndex(idx) {
    const total = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    state.examIndex = Math.max(0, Math.min(total - 1, idx));
    render();
  }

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
      const req = checkReq(raw, p.mustContain);
      const passed = req.ok && valuesMatch(actual, p.expectedValue);
      if (passed) { probScore += p.marks; unitScores[p.unit] += p.marks; }
      probDetails[p.id] = {
        passed,
        reason: passed ? 'Correct formula & output!' : (!req.ok ? req.reason : `Got "${ExcelEngine.formatDisplay(actual)}", expected "${p.expectedValue}".`),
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
  }

  function setStudentName(v) { state.studentName = v; saveState(); }

  function renderExam() {
    if (!state.examStarted) {
      return `
        <div class="hub-wrap" style="max-width:780px;">
          <div class="bento-tile" style="text-align:center;padding:36px;">
            <img src="assets/boss-crown.jpg" alt="" style="width:96px;height:96px;object-fit:contain;mix-blend-mode:multiply;margin-bottom:10px;" />
            <div class="bento-kicker" style="justify-content:center;"><span>Day-2 Official Assessment &bull; 100 Marks</span></div>
            <h1 style="font-size:2.1rem;margin-bottom:8px;">Business Analyst <span class="serif">Mastery</span> Exam</h1>
            <p style="font-size:0.92rem;color:var(--ink-2);max-width:480px;margin:0 auto 24px;">Flat split-screen exam environment. 25 Analyst MCQs (50 marks) + 10 Live Spreadsheet Formula Challenges (50 marks).</p>
            <div style="max-width:340px;margin:0 auto 20px;text-align:left;">
              <label style="display:block;font-size:0.75rem;font-weight:700;color:var(--ink-2);margin-bottom:5px;">Name on Certificate:</label>
              <input type="text" class="excel-formula-input" style="width:100%;" value="${esc(state.studentName)}" oninput="App.setStudentName(this.value)" />
            </div>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-ink" onclick="App.startExam(true)">Start 60-Min Exam ${QuestVisuals.ICONS.arrowRight}</button>
              <button class="btn btn-ghost" onclick="App.startExam(false)">Untimed Practice</button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.examSubmitted && state.examResult) {
      const res = state.examResult;
      const passed = res.total >= 80;
      const weak = [1, 2, 3, 4, 5].filter((u) => res.unitScores[u] < 16);
      return `
        <div class="hub-wrap" style="max-width:860px;">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
              <div>
                <span class="tag ${passed ? 'tag-pass' : ''}">${passed ? 'ANALYST READY CERTIFIED' : 'RE-DRILL RECOMMENDED'}</span>
                <h1 style="font-size:2.2rem;margin-top:8px;" class="tabular">Score: ${res.total} / 100</h1>
                <p style="font-size:0.86rem;color:var(--ink-2);">Section A (MCQs): <strong>${res.mcqScore}/50</strong> &bull; Section B (Live Grids): <strong>${res.probScore}/50</strong></p>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-ghost btn-sm" onclick="App.exitExam()">Back to Hub</button>
                <button class="btn btn-ink btn-sm" onclick="App.startExam(${state.examTimed})">Retake Exam</button>
              </div>
            </div>

            ${[1, 2, 3, 4, 5].map((u) => {
              const sc = res.unitScores[u];
              const pct = Math.round((sc / 20) * 100);
              return `<div class="bar-visual-row"><div class="bar-label">Track 0${u}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(10, pct)}%;background:${sc >= 16 ? 'var(--pass)' : 'var(--t4)'};">${sc}/20</div></div></div>`;
            }).join('')}

            ${weak.length ? `
              <div class="card-soft" style="margin-top:16px;font-size:0.84rem;">
                <strong>Targeted Fix Plan:</strong> Review Track${weak.length > 1 ? 's' : ''} ${weak.join(', ')} in the IDE, then retake!
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  ${weak.map((u) => `<button class="btn btn-ghost btn-sm" onclick="App.openLesson('${CurriculumData.UNITS[u - 1].lessons[0].id}')">Open Track 0${u}</button>`).join('')}
                </div>
              </div>
            ` : ''}

            ${passed ? `
              <div class="certificate-card">
                <span class="tag tag-ink">Certificate of Analyst Excel Mastery</span>
                <h2 class="serif" style="font-size:2.6rem;margin:14px 0 6px;">${esc(state.studentName)}</h2>
                <p style="font-size:0.9rem;color:var(--ink-2);max-width:480px;margin:0 auto 16px;">Verified mastery of the 2-Day, 5-Track Business Analyst Excel Sprint with a score of <strong>${res.total} / 100</strong>.</p>
                <button class="btn btn-ink btn-sm" onclick="window.print()">Print / Save Certificate PDF</button>
              </div>
            ` : ''}

            <details style="margin-top:16px;">
              <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;">Review All 35 Solutions</summary>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
                ${ExamData.MCQS.map((q, i) => {
                  const ok = state.examMcqAnswers[q.id] === q.answer;
                  return `<div class="card-soft" style="border-left:3px solid ${ok ? 'var(--pass)' : 'var(--err)'};font-size:0.82rem;"><strong>Q${i + 1}:</strong> ${esc(q.q)}<br/><strong style="color:${ok ? 'var(--pass)' : 'var(--err)'};">${ok ? 'Correct (+2)' : 'Answer: ' + esc(q.options[q.answer])}</strong> &mdash; ${esc(q.explain)}</div>`;
                }).join('')}
                ${ExamData.PROBLEMS.map((p, i) => {
                  const d = res.probDetails[p.id];
                  return `<div class="card-soft" style="border-left:3px solid ${d.passed ? 'var(--pass)' : 'var(--err)'};font-size:0.82rem;"><strong>P${i + 1}:</strong> ${esc(p.prompt)}<br/><strong style="color:${d.passed ? 'var(--pass)' : 'var(--err)'};">${d.passed ? 'Passed (+5)' : esc(d.reason)}</strong> | <code>${esc(p.solution)}</code></div>`;
                }).join('')}
              </div>
            </details>
          </div>
        </div>
      `;
    }

    // Active Flat Split-Screen Exam IDE
    const totalQ = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    const isMcq = state.examIndex < ExamData.MCQS.length;
    let rightPane = '';

    if (isMcq) {
      const q = ExamData.MCQS[state.examIndex];
      const chosen = state.examMcqAnswers[q.id];
      rightPane = `
        <div class="ide-grid-area" style="max-width:680px;">
          <span class="tag">Section A &bull; MCQ ${state.examIndex + 1}/25 &bull; Track 0${q.unit} &bull; 2 Marks</span>
          <h2 style="font-size:1.3rem;margin-top:12px;line-height:1.38;">${esc(q.q)}</h2>
          <div class="mcq-options">
            ${q.options.map((opt, oIdx) => `
              <button class="mcq-opt ${chosen === oIdx ? 'selected' : ''}" onclick="App.answerMcq('${q.id}', ${oIdx})">
                <span class="opt-key">${String.fromCharCode(65 + oIdx)}</span>
                <span>${esc(opt)}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else {
      const pIdx = state.examIndex - ExamData.MCQS.length;
      const p = ExamData.PROBLEMS[pIdx];
      const cur = state.examProbFormulas[p.id] || '';
      const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: cur });
      rightPane = `
        <div class="ide-right-header">
          <span class="tag">Section B &bull; Live Grid ${pIdx + 1}/10 &bull; Track 0${p.unit} &bull; 5 Marks</span>
          <p style="font-size:0.9rem;font-weight:600;margin-top:6px;">${esc(p.prompt)}</p>
        </div>
        <div class="ide-formula-bar">
          <div class="excel-cell-ref">${p.targetCell}</div><span class="excel-fx">fx</span>
          <input type="text" class="excel-formula-input" value="${esc(cur)}"
            placeholder="Write real Excel formula for ${p.targetCell}..."
            oninput="App.updateExamProblem('${p.id}', this.value)" />
        </div>
        <div class="ide-grid-area">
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
        </div>
      `;
    }

    return `
      <div class="ide-shell">
        <header class="ide-topbar">
          <div style="display:flex;align-items:center;gap:10px;">
            <button class="btn btn-ghost btn-sm" onclick="App.exitExam()">Exit Exam</button>
            <strong style="font-size:0.86rem;">100-Mark Mastery Exam</strong>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            ${state.examTimed ? `<span class="metric-chip" id="exam-timer">${fmtTime(state.examSecondsLeft)}</span>` : '<span class="tag">Untimed</span>'}
            <button class="btn btn-ink btn-sm" onclick="App.submitExam()">Submit &amp; Grade</button>
          </div>
        </header>

        <div class="ide-split" style="grid-template-columns:300px minmax(0,1fr);">
          <aside class="ide-left" style="padding:18px;overflow-y:auto;">
            <div class="bento-kicker"><span>Question Navigator (35 Total)</span></div>
            <p style="font-size:0.78rem;color:var(--ink-2);">1–25: Analyst MCQs (2m each)<br/>26–35: Live Excel Grids (5m each)</p>
            <div class="q-grid">
              ${Array.from({ length: totalQ }, (_, i) => {
                const ans = i < 25 ? (state.examMcqAnswers[ExamData.MCQS[i].id] !== undefined) : (String(state.examProbFormulas[ExamData.PROBLEMS[i - 25].id] || '').trim() !== '');
                return `<button class="q-dot ${i === state.examIndex ? 'current' : ''} ${ans ? 'answered' : ''}" onclick="App.setExamIndex(${i})">${i + 1}</button>`;
              }).join('')}
            </div>
          </aside>

          <section class="ide-right">
            ${rightPane}
            <footer class="ide-console">
              <button class="btn btn-ghost btn-sm" ${state.examIndex === 0 ? 'disabled' : ''} onclick="App.setExamIndex(${state.examIndex - 1})">&larr; Prev</button>
              ${state.examIndex < totalQ - 1
                ? `<button class="btn btn-ink btn-sm" onclick="App.setExamIndex(${state.examIndex + 1})">Next Question &rarr;</button>`
                : `<button class="btn btn-pass btn-sm" onclick="App.submitExam()">Submit 100-Mark Exam &rarr;</button>`}
            </footer>
          </section>
        </div>
      </div>
    `;
  }

  /* =========================================================
     VIEW 5: 3-MONTH BUSINESS ANALYST ROADMAP
     ========================================================= */
  function toggleRoadmapNotify(id) {
    state.roadmapNotify[id] = !state.roadmapNotify[id];
    saveState();
    toast(state.roadmapNotify[id] ? 'Bookmarked for launch!' : 'Removed.');
    render();
  }

  function renderRoadmap() {
    const all = CurriculumData.getAllLessons();
    const done = all.filter((l) => state.completedLessons[l.id]).length;
    return `
      <div class="hub-wrap">
        <div class="bento-kicker"><span>90-Day Business Analyst Track</span></div>
        <h1 style="font-size:1.9rem;margin-bottom:18px;">2 Days for Excel (<span class="serif">Live</span>) &rarr; SQL, Power BI &amp; Tableau Soon</h1>
        <div class="grid-2">
          ${RoadmapData.ROADMAP_MODULES.map((mod) => {
            const live = mod.status === 'LIVE';
            const saved = !!state.roadmapNotify[mod.id];
            return `
              <div class="card" style="${live ? 'border-color:var(--pass);border-top:3px solid var(--pass);' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                  <span class="tag ${live ? 'tag-pass' : ''}">${live ? 'LIVE NOW' : 'COMING SOON'}</span>
                  <span style="font-size:0.75rem;color:var(--ink-3);font-weight:600;">${mod.phase}</span>
                </div>
                <h3 style="font-size:1.1rem;margin-bottom:6px;">${mod.title}</h3>
                <p style="font-size:0.84rem;color:var(--ink-2);margin-bottom:12px;">${mod.analogy}</p>
                <ul style="list-style:none;font-size:0.8rem;color:var(--ink-2);display:flex;flex-direction:column;gap:4px;margin-bottom:14px;">
                  ${mod.topics.slice(0, 4).map((t) => `<li>&bull; ${t}</li>`).join('')}
                </ul>
                ${live
                  ? `<button class="btn btn-ink btn-sm" onclick="App.navigate('hub')">Open Excel Hub (${done}/${all.length}) &rarr;</button>`
                  : `<button class="btn btn-sm ${saved ? 'btn-ink' : 'btn-ghost'}" onclick="App.toggleRoadmapNotify('${mod.id}')">${saved ? 'Bookmarked' : 'Notify Me'}</button>`}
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

    // Full-viewport flat split-screen IDE modes
    if (state.view === 'ide') {
      root.innerHTML = renderIDE();
      return;
    }
    if (state.view === 'exam' && state.examStarted && !state.examSubmitted) {
      root.innerHTML = renderExam();
      return;
    }

    let body = '';
    if (state.view === 'hub') body = renderHub();
    else if (state.view === 'lab') body = renderLab();
    else if (state.view === 'exam') body = renderExam();
    else if (state.view === 'roadmap') body = renderRoadmap();

    root.innerHTML = renderTopbar() + body;

    if (state.view === 'lab') {
      if (state.labTab === 'pivot') MotionViz.renderPivotLab('pivot-lab-root');
      if (state.labTab === 'pq') MotionViz.renderPowerQueryLab('pq-lab-root');
      if (state.labTab === 'goalseek') MotionViz.renderGoalSeekLab('goalseek-lab-root', 5000);
    }
  }

  function init() { loadState(); render(); }

  global.App = {
    navigate,
    openLesson,
    toggleAudit,
    setIdeTab,
    toggleAudio,
    snapTile,
    unsnapTile,
    resetPuzzle,
    checkPuzzle,
    selectLessonCell,
    updateLessonFormula,
    loadSnapped,
    toggleHint,
    verifyDrill,
    openLabTab,
    setLabTab,
    selectFreeCell,
    updateFreeFormula,
    resetFreeSandbox,
    startExam,
    exitExam,
    setExamIndex,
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
