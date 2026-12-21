/* =========================================================
   js/app.js
   ExcelClass1 — Calm Gamified Quest Map, 4-Step Focus Player,
   Tap-to-Snap Formula Puzzles, Tabbed Lab & 1-at-a-Time Boss Exam
   ========================================================= */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'excelclass1_gamified_v2';

  const state = {
    view: 'map', // map | quest | lab | exam | roadmap
    selectedUnitNum: null,
    showAuditDrawer: false,

    // Gamification persistence
    completedLessons: {},
    xp: 0,
    hearts: 5,
    combo: 0,
    bestExamScore: null,
    roadmapNotify: {},
    studentName: 'Future Business Analyst',

    // Active 4-Step Focus Quest state
    activeLessonId: 'u1-l1',
    questStep: 1, // 1=Story, 2=Watch Move, 3=Snap Puzzle, 4=Live Mini-Excel
    showWhyAnalyst: false,
    audioCaption: null,

    // Step 3 Snap Puzzle state
    puzzleBank: [],
    puzzleSnapped: [],
    puzzlePassed: false,
    puzzleMsg: '',

    // Step 4 Mini-Excel state
    lessonGrid: {},
    lessonSelectedCell: '',
    lessonFeedback: null,
    lessonShowHint: false,
    lessonJustWon: false,

    // Lab tab state (1 lab at a time — zero overload!)
    labTab: 'pivot', // pivot | pq | goalseek | sandbox
    freeGrid: {
      A1: 'Product', B1: 'Region', C1: 'Units', D1: 'Price', E1: 'Revenue',
      A2: 'Laptop', B2: 'North', C2: 12, D2: 900, E2: '=C2*D2',
      A3: 'Mouse', B3: 'South', C3: 45, D3: 25, E3: '=C3*D3',
      A4: 'Monitor', B4: 'North', C4: 18, D4: 300, E4: '=C4*D4',
      A5: 'Keyboard', B5: 'East', C5: 30, D5: 70, E5: '=C5*D5',
      A6: 'Total', B6: '', C6: '=SUM(C2:C5)', D6: '', E6: '=SUM(E2:E5)',
    },
    freeSelectedCell: 'E6',

    // 1-at-a-Time Calm Boss Exam state
    examStarted: false,
    examSubmitted: false,
    examTimed: true,
    examSecondsLeft: 3600,
    examTimerId: null,
    examIndex: 0, // 0..24 = MCQs, 25..34 = Live Problems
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
    updateHUD();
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
    setTimeout(() => el.remove(), 3000);
  }

  function updateHUD() {
    const all = CurriculumData.getAllLessons();
    const done = all.filter((l) => state.completedLessons[l.id]).length;
    const dayLabel = done >= 12 ? 'Day 2/2' : 'Day 1/2';
    const sEl = document.getElementById('hdr-streak');
    const xEl = document.getElementById('hdr-xp');
    const hEl = document.getElementById('hdr-hearts');
    if (sEl) sEl.textContent = dayLabel;
    if (xEl) xEl.textContent = `${state.xp} XP`;
    if (hEl) hEl.textContent = String(state.hearts);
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
      return { ok: false, reason: 'Start with "=" to build a real Excel formula — no hardcoded numbers!' };
    }
    const upper = trimmed.toUpperCase();
    for (const token of mustContain || []) {
      if (!upper.includes(token.toUpperCase())) {
        return { ok: false, reason: `Include ${token} in your formula to unlock this skill!` };
      }
    }
    return { ok: true };
  }

  function navigate(view) {
    AudioTutor.stop();
    state.audioCaption = null;
    state.view = view;
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === view);
    });
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getNextIncompleteLesson() {
    const all = CurriculumData.getAllLessons();
    return all.find((l) => !state.completedLessons[l.id]) || all[0];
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
    const allTiles = [...pz.correct, ...pz.distractors];
    state.puzzleBank = deterministicShuffle(allTiles, lesson.id);
    state.puzzleSnapped = [];
    state.puzzlePassed = false;
    state.puzzleMsg = '';

    state.view = 'quest';
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* =========================================================
     VIEW 1: CALM STEPPING-STONE QUEST MAP (HOME)
     ========================================================= */
  function selectMapUnit(unitNum) {
    state.selectedUnitNum = state.selectedUnitNum === unitNum ? null : unitNum;
    render();
  }

  function toggleAuditDrawer() {
    state.showAuditDrawer = !state.showAuditDrawer;
    render();
  }

  function renderQuestMap() {
    const all = CurriculumData.getAllLessons();
    const doneCount = all.filter((l) => state.completedLessons[l.id]).length;
    const pct = Math.round((doneCount / all.length) * 100);
    const nextLesson = getNextIncompleteLesson();
    const activeUnitNum = nextLesson.unitNumber;
    const selectedUnit = state.selectedUnitNum ? CurriculumData.UNITS[state.selectedUnitNum - 1] : null;
    const audit = CurriculumData.VIDEO_AUDIT;

    return `
      <section class="quest-map-shell">
        <div class="quest-map-top">
          <div>
            <span class="badge badge-emerald">2-Day Excel Quest &bull; Class-1 Simple</span>
            <h1 class="map-headline">Master analyst Excel, one calm step at a time.</h1>
            <p class="map-sub">Zero color-coding fluff &bull; 5 visual units &bull; 100-mark mastery exam</p>
          </div>

          <div class="day-pill-bar">
            <strong style="font-size:0.82rem;color:var(--ink);">${doneCount >= 12 ? 'Day 2 of 2' : 'Day 1 of 2'}</strong>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            <span style="font-size:0.8rem;font-weight:700;color:var(--emerald);">${pct}% (${doneCount}/${all.length})</span>
          </div>
        </div>

        <div class="map-layout">
          <div class="island-trail-wrap">
            <!-- Flowing dashed stepping-stone path -->
            <svg class="trail-connector-svg" viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true">
              <path d="M135,105 C265,65 335,65 405,95 C495,125 585,95 665,110 C705,180 685,255 645,295 C565,335 465,280 395,295 C305,315 215,315 145,305"
                fill="none" stroke="rgba(11,110,102,0.22)" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
            </svg>

            <div class="island-trail">
              ${CurriculumData.UNITS.map((u) => {
                const uDone = u.lessons.filter((l) => state.completedLessons[l.id]).length;
                const isComplete = uDone === u.lessons.length;
                const isActive = u.number === activeUnitNum && doneCount < all.length;
                const nodeCls = isComplete ? 'done-node' : (isActive ? 'active-node' : '');
                return `
                  <div class="island-node ${nodeCls}" onclick="App.selectMapUnit(${u.number})">
                    ${isActive ? `<div class="mascot-bubble">${QuestVisuals.getRobotMascotHTML()}</div>` : ''}
                    ${isComplete ? `<div class="node-done-ribbon">${QuestVisuals.ICONS.check}</div>` : ''}
                    <div class="node-art-frame">
                      <img src="${QuestVisuals.getUnitArtPath(u.number)}" alt="Unit ${u.number}" class="node-art-img" />
                    </div>
                    <span class="badge ${u.number <= 3 ? 'badge-emerald' : 'badge-sky'}" style="font-size:0.65rem;">Unit ${u.number} &bull; ${u.day.split(' — ')[0]}</span>
                    <h3>${u.title.split('&')[0].trim()}</h3>
                    <p>${uDone}/${u.lessons.length} quests cleared</p>
                    ${isActive ? `
                      <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); App.startQuest('${nextLesson.id}')">
                        Start Quest ${QuestVisuals.ICONS.arrowRight}
                      </button>
                    ` : `
                      <span style="font-size:0.75rem;font-weight:700;color:var(--emerald);">Explore 4 quests</span>
                    `}
                  </div>
                `;
              }).join('')}

              <!-- Golden Boss Exam Crown Island -->
              <div class="island-node boss-node" onclick="App.navigate('exam')">
                <div class="node-art-frame" style="background:transparent;">
                  <img src="assets/boss-crown.jpg" alt="Mastery Crown" class="node-art-img" />
                </div>
                <span class="badge badge-amber" style="font-size:0.65rem;">Day 2 Final</span>
                <h3>100-Mark Boss Exam</h3>
                <p>${state.bestExamScore !== null ? `Best Score: ${state.bestExamScore}/100` : '25 MCQs + 10 Live Grids'}</p>
                <button class="btn btn-amber btn-sm" onclick="event.stopPropagation(); App.navigate('exam')">
                  ${state.bestExamScore !== null ? 'Retake Exam' : 'Enter Arena'} ${QuestVisuals.ICONS.arrowRight}
                </button>
              </div>
            </div>
          </div>

          <!-- Frosted Next Worlds Card -->
          <aside class="coming-soon-widget">
            <div style="font-family:var(--font-display);font-size:0.95rem;font-weight:700;color:var(--ink);">
              Next Worlds &bull; Coming Soon
            </div>
            <p style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;line-height:1.45;">Finish your 2-day Excel quest first. Your 3-month BA stack unlocks next:</p>
            <div class="coming-soon-pill cs-sql" onclick="App.navigate('roadmap')">
              <span class="cs-label">${QuestVisuals.ICONS.database} SQL</span>
              <span style="font-size:0.68rem;display:inline-flex;align-items:center;gap:4px;">${QuestVisuals.ICONS.lock} Soon</span>
            </div>
            <div class="coming-soon-pill cs-powerbi" onclick="App.navigate('roadmap')">
              <span class="cs-label">${QuestVisuals.ICONS.chart} Power BI</span>
              <span style="font-size:0.68rem;display:inline-flex;align-items:center;gap:4px;">${QuestVisuals.ICONS.lock} Soon</span>
            </div>
            <div class="coming-soon-pill cs-tableau" onclick="App.navigate('roadmap')">
              <span class="cs-label">${QuestVisuals.ICONS.grid} Tableau</span>
              <span style="font-size:0.68rem;display:inline-flex;align-items:center;gap:4px;">${QuestVisuals.ICONS.lock} Soon</span>
            </div>
            <button class="btn btn-outline btn-sm" style="width:100%;margin-top:14px;" onclick="App.navigate('lab')">
              Open Pivot &amp; ETL Lab ${QuestVisuals.ICONS.arrowRight}
            </button>
          </aside>
        </div>

        ${selectedUnit ? `
          <div class="unit-drawer">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <span class="badge badge-emerald">Unit ${selectedUnit.number} &bull; ${selectedUnit.day}</span>
                <h2 style="font-family:var(--font-play);font-size:1.3rem;margin-top:4px;">${selectedUnit.title}</h2>
              </div>
              <button class="btn btn-outline btn-sm" onclick="App.selectMapUnit(${selectedUnit.number})">Close</button>
            </div>
            <div class="quest-row-grid">
              ${selectedUnit.lessons.map((l, idx) => {
                const done = !!state.completedLessons[l.id];
                return `
                  <div class="quest-mini-card ${done ? 'done' : ''}" onclick="App.startQuest('${l.id}')">
                    <div>
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                        <span class="badge ${done ? 'badge-emerald' : 'badge-amber'}">${done ? '&#10003; Done' : `Quest ${selectedUnit.number}.${idx + 1}`}</span>
                        <span style="font-size:0.74rem;font-weight:800;color:var(--ink-subtle);">+50 XP</span>
                      </div>
                      <strong style="font-size:0.9rem;display:block;line-height:1.3;">${l.title}</strong>
                    </div>
                    <span style="font-size:0.78rem;font-weight:800;color:var(--emerald);">${done ? 'Replay Quest &rarr;' : 'Play 4 Steps &rarr;'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </section>

      <!-- Subtle Collapsible Video Audit Pill (Zero clutter on main map!) -->
      <div style="text-align:center;margin-top:18px;">
        <button class="btn btn-outline btn-sm" onclick="App.toggleAuditDrawer()">
          ${state.showAuditDrawer ? 'Hide' : 'View'} Source Video Audit (4hv6R3aUSjs — Zero Color-Coding Proof)
        </button>
      </div>

      ${state.showAuditDrawer ? `
        <div class="grid-3" style="margin-top:14px;">
          <div class="card">
            <span class="badge badge-emerald">Kept (${audit.kept.length})</span>
            <h3 style="margin:8px 0;font-size:1rem;">Analyst Chapters Kept</h3>
            <ul style="list-style:none;font-size:0.82rem;color:var(--ink-muted);display:flex;flex-direction:column;gap:6px;">
              ${audit.kept.map((x) => `<li><strong>${x.time}</strong> — ${x.topic}</li>`).join('')}
            </ul>
          </div>
          <div class="card">
            <span class="badge badge-rose">Cut (${audit.cut.length})</span>
            <h3 style="margin:8px 0;font-size:1rem;">Color-Coding Fluff Removed</h3>
            <ul style="list-style:none;font-size:0.82rem;color:var(--ink-muted);display:flex;flex-direction:column;gap:6px;">
              ${audit.cut.map((x) => `<li><strong>CUT ${x.time}</strong> — ${x.topic}</li>`).join('')}
            </ul>
          </div>
          <div class="card">
            <span class="badge badge-sky">Upgraded (${audit.added.length})</span>
            <h3 style="margin:8px 0;font-size:1rem;">Business Analyst Additions</h3>
            <ul style="list-style:none;font-size:0.82rem;color:var(--ink-muted);display:flex;flex-direction:column;gap:6px;">
              ${audit.added.map((x) => `<li><strong>BA+</strong> — ${x.topic}</li>`).join('')}
            </ul>
          </div>
        </div>
      ` : ''}
    `;
  }

  /* =========================================================
     VIEW 2: ZERO-OVERLOAD 4-STEP FOCUS QUEST PLAYER
     ========================================================= */
  function setQuestStep(step) {
    AudioTutor.stop();
    state.audioCaption = null;
    state.questStep = step;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleWhyAnalyst() {
    state.showWhyAnalyst = !state.showWhyAnalyst;
    render();
  }

  function toggleQuestAudio() {
    const lesson = CurriculumData.getAllLessons().find((l) => l.id === state.activeLessonId);
    if (!lesson) return;
    AudioTutor.toggleCompact(lesson.audio, (info) => {
      state.audioCaption = info.playing ? info.line : null;
      const strip = document.getElementById('live-audio-strip');
      const pill = document.getElementById('audio-pill-btn');
      if (pill) {
        pill.classList.toggle('playing', info.playing);
        pill.innerHTML = info.playing ? `${QuestVisuals.ICONS.stop} Stop Audio` : `${QuestVisuals.ICONS.headphones} Listen (20s)`;
      }
      if (strip) {
        if (info.playing && info.line) {
          strip.style.display = 'flex';
          strip.innerHTML = `
            <span><strong style="color:#FDE68A;">${info.line.speaker === 'Leo' ? 'Leo (Class 1)' : 'Ms. Maya (Analyst)'}:</strong> ${esc(info.line.text)}</span>
            <button class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;" onclick="AudioTutor.stop()">Stop</button>
          `;
        } else {
          strip.style.display = 'none';
        }
      }
    });
  }

  // Step 3 Tap-to-Snap Puzzle handlers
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

  function resetPuzzle() {
    state.puzzleSnapped = [];
    state.puzzlePassed = false;
    state.puzzleMsg = '';
    render();
  }

  function checkPuzzle() {
    const pz = QuestVisuals.QUEST_PUZZLES[state.activeLessonId];
    if (!pz) return;
    const built = state.puzzleSnapped.map((t) => t.text).join('');
    const target = pz.correct.join('');
    if (built === target) {
      state.puzzlePassed = true;
      state.puzzleMsg = 'Awesome! You snapped the formula blocks together like a pro! Ready for the live mini-Excel check?';
      toast('Puzzle Snapped! +10 Bonus XP');
      state.xp += 10;
      saveState();
    } else {
      state.puzzleMsg = 'Close! Check the order of the blocks — tap any snapped block to remove it and try again.';
    }
    render();
  }

  // Step 4 Live Mini-Excel handlers
  function selectLessonCell(cellId) {
    state.lessonSelectedCell = cellId;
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
    state.lessonFeedback = { ok: false, msg: 'Formula loaded into the golden cell! Now click "Check Formula (+50 XP)" to run Excel!' };
    render();
  }

  function toggleLessonHint() {
    state.lessonShowHint = !state.lessonShowHint;
    render();
  }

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
      updateHUD();
      render();
      return;
    }

    const evaluated = ExcelEngine.evaluateSheet(state.lessonGrid);
    const actual = evaluated[lesson.drill.targetCell];
    if (valuesMatch(actual, lesson.drill.expectedValue)) {
      const firstTime = !state.completedLessons[lesson.id];
      state.completedLessons[lesson.id] = true;
      state.lessonJustWon = true;
      state.combo++;
      state.hearts = Math.min(5, state.hearts + 1);
      if (firstTime) state.xp += 50;
      state.lessonFeedback = {
        ok: true,
        msg: `BOOM! Cell ${lesson.drill.targetCell} evaluated to "${ExcelEngine.formatDisplay(actual)}"! ${firstTime ? '+50 XP Earned!' : 'Mastery Reinforced!'}`,
      };
      saveState();
      QuestVisuals.launchConfetti();
      toast(`Quest Cleared! ${firstTime ? '+50 XP' : 'Nice Replay!'}`);
    } else {
      state.hearts = Math.max(1, state.hearts - 1);
      state.lessonFeedback = {
        ok: false,
        msg: `Cell ${lesson.drill.targetCell} returned "${ExcelEngine.formatDisplay(actual)}", looking for "${lesson.drill.expectedValue}". Tap Hint if needed!`,
      };
      updateHUD();
    }
    render();
  }

  function renderQuestPlayer() {
    const all = CurriculumData.getAllLessons();
    const idx = all.findIndex((l) => l.id === state.activeLessonId);
    const lesson = all[idx] || all[0];
    const nextLesson = all[idx + 1] || null;
    const stepPct = Math.round((state.questStep / 4) * 100);
    const pz = QuestVisuals.QUEST_PUZZLES[lesson.id];

    let bodyHTML = '';

    if (state.questStep === 1) {
      /* --- STEP 1: CALM VISUAL STORY --- */
      const ytBtn = lesson.ytSeconds !== null
        ? `<a class="btn btn-outline btn-sm" href="${CurriculumData.VIDEO_BASE}&t=${lesson.ytSeconds}s" target="_blank" rel="noopener">Video @ ${lesson.timestamp} &#8599;</a>`
        : `<span class="badge badge-sky">BA Upgrade Skill</span>`;
      bodyHTML = `
        <div style="text-align:center;margin-bottom:8px;">
          <span class="badge badge-amber">Step 1 of 4 &bull; Class-1 Toy-Box Story</span>
        </div>
        <h1>${lesson.title}</h1>
        ${QuestVisuals.getLessonDiagramSVG(lesson.id)}
        <div class="story-callout">${lesson.analogy}</div>

        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
          <button class="btn btn-outline btn-sm" onclick="App.toggleWhyAnalyst()">
            ${state.showWhyAnalyst ? 'Hide' : 'Why Do Business Analysts Need This?'}
          </button>
          ${ytBtn}
        </div>
        ${state.showWhyAnalyst ? `
          <div class="card-soft" style="font-size:0.86rem;color:#1E3A8A;background:var(--sky-soft);border-color:var(--sky-border);margin-top:8px;">
            <strong>Real Analyst Use:</strong> ${lesson.analystWhy}
          </div>
        ` : ''}

        <div class="focus-footer">
          <button class="btn btn-outline btn-sm" onclick="App.navigate('map')">&larr; Quest Map</button>
          <button class="btn btn-primary" onclick="App.setQuestStep(2)">Watch It Move &rarr;</button>
        </div>
      `;
    } else if (state.questStep === 2) {
      /* --- STEP 2: ANIMATED VISUAL WALKTHROUGH --- */
      bodyHTML = `
        <div style="text-align:center;margin-bottom:8px;">
          <span class="badge badge-indigo">Step 2 of 4 &bull; Watch the Excel Robot Run</span>
        </div>
        <h1>See How ${lesson.title.split(':')[0]} Works</h1>
        ${MotionViz.renderMotionLesson(lesson.id, lesson.motion)}
        <div style="background:#1E293B;color:#F8FAFC;border-radius:16px;padding:14px 18px;text-align:center;margin-top:12px;">
          <div style="font-size:0.72rem;text-transform:uppercase;color:#94A3B8;font-weight:800;margin-bottom:4px;">3-Part Robot Recipe</div>
          <code style="font-family:var(--font-mono);font-size:1rem;font-weight:700;color:#6EE7B7;">${esc(lesson.formula)}</code>
        </div>
        <div class="focus-footer">
          <button class="btn btn-outline btn-sm" onclick="App.setQuestStep(1)">&larr; Story</button>
          <button class="btn btn-primary" onclick="App.setQuestStep(3)">Snap the Formula &rarr;</button>
        </div>
      `;
    } else if (state.questStep === 3) {
      /* --- STEP 3: TAP-TO-SNAP FORMULA PUZZLE (DUOLINGO STYLE) --- */
      const snappedIds = new Set(state.puzzleSnapped.map((s) => s.id));
      bodyHTML = `
        <div style="text-align:center;margin-bottom:8px;">
          <span class="badge badge-sky">Step 3 of 4 &bull; Tap-to-Snap Formula Puzzle</span>
        </div>
        <h1>${pz.title}</h1>
        <p style="text-align:center;font-size:0.88rem;color:var(--ink-muted);margin-bottom:10px;">
          Tap the blocks in order to build the formula — tap a placed block to pop it back out!
        </p>

        ${QuestVisuals.getLessonDiagramSVG(lesson.id)}

        <div class="puzzle-tray ${state.puzzlePassed ? 'pass' : ''}">
          ${state.puzzleSnapped.length === 0
            ? '<span style="color:var(--ink-subtle);font-size:0.86rem;font-weight:700;">Tap tiles below to snap your formula here...</span>'
            : state.puzzleSnapped.map((t, i) => `
              <button class="puzzle-tile snapped-${i % 4}" onclick="App.unsnapTile('${t.id}')" title="Click to remove">
                ${esc(t.text)}
              </button>
            `).join('')}
        </div>

        <div class="puzzle-bank">
          ${state.puzzleBank.map((t) => `
            <button class="puzzle-tile ${snappedIds.has(t.id) ? 'used' : ''}" onclick="App.snapTile('${t.id}')">
              ${esc(t.text)}
            </button>
          `).join('')}
        </div>

        ${state.puzzleMsg ? `
          <div class="feedback-banner ${state.puzzlePassed ? 'ok' : 'err'}" style="text-align:center;">
            ${esc(state.puzzleMsg)}
          </div>
        ` : ''}

        <div class="focus-footer">
          <div style="display:flex;gap:8px;">
            <button class="btn btn-outline btn-sm" onclick="App.setQuestStep(2)">&larr; Back</button>
            <button class="btn btn-outline btn-sm" onclick="App.resetPuzzle()">Reset Tiles</button>
          </div>
          ${state.puzzlePassed
            ? `<button class="btn btn-primary" onclick="App.setQuestStep(4)">Live Excel Check &rarr;</button>`
            : `<button class="btn btn-primary" onclick="App.checkPuzzle()">Check Puzzle &#10003;</button>`}
        </div>
      `;
    } else {
      /* --- STEP 4: LIVE MINI-EXCEL BOSS CHALLENGE --- */
      const evaluated = ExcelEngine.evaluateSheet(state.lessonGrid);
      const sel = state.lessonSelectedCell || lesson.drill.targetCell;
      const rawFormula = state.lessonGrid[sel] !== undefined ? String(state.lessonGrid[sel]) : '';

      bodyHTML = `
        <div style="text-align:center;margin-bottom:8px;">
          <span class="badge badge-emerald">Step 4 of 4 &bull; Live Mini-Excel Boss Check (+50 XP)</span>
        </div>
        <h1>Run It on a Real Spreadsheet!</h1>
        <p style="text-align:center;font-size:0.9rem;font-weight:700;color:var(--ink-muted);margin-bottom:10px;">
          ${esc(lesson.drill.prompt)}
        </p>

        <div class="excel-formula-bar">
          <div class="excel-cell-ref">${sel}</div>
          <span class="excel-fx">fx</span>
          <input
            type="text"
            class="excel-formula-input"
            id="lesson-formula-input"
            value="${esc(rawFormula)}"
            placeholder="Type your formula starting with = and press Enter..."
            oninput="App.updateLessonFormula(this.value, false)"
            onkeydown="if(event.key==='Enter'){App.updateLessonFormula(this.value, true); App.verifyLessonDrill();}"
          />
          <button class="btn btn-outline btn-sm" onclick="App.loadSnappedIntoGrid()" title="Paste the formula you snapped in Step 3">Use Snapped</button>
        </div>

        <div class="excel-grid-wrap">
          <table class="excel-table">
            <thead>
              <tr>
                <th style="width:34px;">#</th>
                ${lesson.drill.cols.map((c) => `<th>${c}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${Array.from({ length: lesson.drill.rows }, (_, rIdx) => {
                const rNum = rIdx + 1;
                return `
                  <tr>
                    <td class="row-hdr">${rNum}</td>
                    ${lesson.drill.cols.map((c) => {
                      const id = c + rNum;
                      const val = evaluated[id];
                      const disp = ExcelEngine.formatDisplay(val);
                      const isTarget = lesson.drill.targetCell === id;
                      const isSel = sel === id;
                      const isErr = ExcelEngine.isExcelError(val);
                      const isPass = isTarget && state.lessonFeedback && state.lessonFeedback.ok;
                      const cls = [
                        rNum === 1 ? 'hdr-cell' : '',
                        isTarget ? 'target-cell' : '',
                        isSel ? 'selected-cell' : '',
                        isErr ? 'cell-err' : '',
                        isPass ? 'cell-pass' : '',
                      ].filter(Boolean).join(' ');
                      return `<td class="${cls}" onclick="App.selectLessonCell('${id}')">${esc(disp === '' && isTarget ? 'Formula Target' : disp)}</td>`;
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        ${state.lessonShowHint ? `
          <div class="feedback-banner err"><strong>Gentle Hint:</strong> ${esc(lesson.drill.hint)}</div>
        ` : ''}

        ${state.lessonFeedback ? `
          <div class="feedback-banner ${state.lessonFeedback.ok ? 'ok' : 'err'}">
            ${esc(state.lessonFeedback.msg)}
          </div>
        ` : ''}

        <div class="focus-footer">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="App.setQuestStep(3)">&larr; Puzzle</button>
            <button class="btn btn-outline btn-sm" onclick="App.toggleLessonHint()">${state.lessonShowHint ? 'Hide Hint' : 'Need a Hint?'}</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${!state.lessonJustWon ? `
              <button class="btn btn-primary" onclick="App.verifyLessonDrill()">Check Formula (+50 XP) &#10003;</button>
            ` : (nextLesson ? `
              <button class="btn btn-outline btn-sm" onclick="App.navigate('map')">Quest Map</button>
              <button class="btn btn-amber" onclick="App.startQuest('${nextLesson.id}')">Next Quest: ${nextLesson.title.split(':')[0]} &rarr;</button>
            ` : `
              <button class="btn btn-amber" onclick="App.navigate('exam')">All 20 Quests Cleared! Enter 100-Mark Boss Exam &rarr;</button>
            `)}
          </div>
        </div>
      `;
    }

    return `
      <!-- Minimal Calm Top Progress Strip -->
      <div class="focus-topbar">
        <button class="btn btn-outline btn-sm" onclick="App.navigate('map')">&larr; Map</button>
        <div class="focus-progress-wrap">
          <div class="focus-progress-bar"><div class="focus-progress-fill" style="width:${stepPct}%"></div></div>
          <span style="font-size:0.78rem;font-weight:800;color:var(--ink-muted);white-space:nowrap;">Step ${state.questStep} of 4</span>
        </div>
        <button class="audio-mini-pill ${AudioTutor.isPlaying() ? 'playing' : ''}" id="audio-pill-btn" onclick="App.toggleQuestAudio()">
          ${AudioTutor.isPlaying() ? `${QuestVisuals.ICONS.stop} Stop Audio` : `${QuestVisuals.ICONS.headphones} Listen (20s)`}
        </button>
        <span class="hud-pill hud-pill-xp" style="padding:5px 11px;">${QuestVisuals.ICONS.spark} +50 XP</span>
      </div>

      <!-- Compact Live Audio Caption Strip (Hidden until clicked!) -->
      <div class="audio-caption-strip" id="live-audio-strip" style="display:${state.audioCaption ? 'flex' : 'none'};">
        ${state.audioCaption ? `<span><strong>${state.audioCaption.speaker}:</strong> ${esc(state.audioCaption.text)}</span>` : ''}
      </div>

      <!-- Single Calm Centered Card -->
      <article class="focus-card">
        ${bodyHTML}
      </article>
    `;
  }

  /* =========================================================
     VIEW 3: TABBED PIVOT, POWER QUERY, GOAL SEEK & SANDBOX LAB
     ========================================================= */
  function setLabTab(tab) {
    state.labTab = tab;
    render();
  }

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
    const evaluated = ExcelEngine.evaluateSheet(state.freeGrid);
    const sel = state.freeSelectedCell;
    const raw = state.freeGrid[sel] !== undefined ? String(state.freeGrid[sel]) : '';

    return `
      <div style="margin-bottom:16px;">
        <span class="badge badge-emerald">One Calm Toy Lab at a Time</span>
        <h1 style="font-family:var(--font-play);font-size:1.65rem;margin-top:4px;">Interactive Pivot, Power Query &amp; Goal Seek Lab</h1>
      </div>

      <div class="tab-pills">
        <button class="slicer-chip ${state.labTab === 'pivot' ? 'active' : ''}" onclick="App.setLabTab('pivot')">1. Pivot Buckets Builder</button>
        <button class="slicer-chip ${state.labTab === 'pq' ? 'active' : ''}" onclick="App.setLabTab('pq')">2. Power Query Robot</button>
        <button class="slicer-chip ${state.labTab === 'goalseek' ? 'active' : ''}" onclick="App.setLabTab('goalseek')">3. Goal Seek Slider</button>
        <button class="slicer-chip ${state.labTab === 'sandbox' ? 'active' : ''}" onclick="App.setLabTab('sandbox')">4. Free Excel Sandbox</button>
      </div>

      ${state.labTab === 'pivot' ? '<div id="pivot-lab-root"></div>' : ''}
      ${state.labTab === 'pq' ? '<div id="pq-lab-root"></div>' : ''}
      ${state.labTab === 'goalseek' ? '<div id="goalseek-lab-root"></div>' : ''}
      ${state.labTab === 'sandbox' ? `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
            <div>
              <span class="badge badge-sky">35+ Real Excel Functions</span>
              <h3 style="font-family:var(--font-play);margin-top:4px;">Free Formula Playground</h3>
            </div>
            <button class="btn btn-outline btn-sm" onclick="App.resetFreeSandbox()">Reset Table</button>
          </div>
          <div class="excel-formula-bar">
            <div class="excel-cell-ref">${sel}</div>
            <span class="excel-fx">fx</span>
            <input type="text" class="excel-formula-input" id="free-formula-input" value="${esc(raw)}"
              oninput="App.updateFreeFormula(this.value, false)"
              onkeydown="if(event.key==='Enter'){App.updateFreeFormula(this.value, true);}" />
            <button class="btn btn-primary btn-sm" onclick="App.updateFreeFormula(document.getElementById('free-formula-input').value, true)">Apply</button>
          </div>
          <div class="excel-grid-wrap">
            <table class="excel-table">
              <thead><tr><th>#</th><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr></thead>
              <tbody>
                ${[1, 2, 3, 4, 5, 6].map((r) => `
                  <tr>
                    <td class="row-hdr">${r}</td>
                    ${['A', 'B', 'C', 'D', 'E'].map((c) => {
                      const id = c + r;
                      const val = evaluated[id];
                      return `<td class="${r === 1 ? 'hdr-cell' : ''} ${sel === id ? 'selected-cell' : ''} ${ExcelEngine.isExcelError(val) ? 'cell-err' : ''}" onclick="App.selectFreeCell('${id}')">${esc(ExcelEngine.formatDisplay(val))}</td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  /* =========================================================
     VIEW 4: 1-QUESTION-AT-A-TIME CALM BOSS EXAM (100 MARKS)
     ========================================================= */
  function formatTime(secs) {
    const m = Math.floor(secs / 60), s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
      cell.textContent = disp === '' ? 'Formula Target' : disp;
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
      if (state.examMcqAnswers[q.id] === q.answer) {
        mcqScore += q.marks;
        unitScores[q.unit] += q.marks;
      }
    }
    for (const p of ExamData.PROBLEMS) {
      const raw = (state.examProbFormulas[p.id] || '').trim();
      const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: raw });
      const actual = ev[p.targetCell];
      const req = checkFormulaRequirements(raw, p.mustContain);
      const passed = req.ok && valuesMatch(actual, p.expectedValue);
      if (passed) {
        probScore += p.marks;
        unitScores[p.unit] += p.marks;
      }
      probDetails[p.id] = {
        passed,
        actual: ExcelEngine.formatDisplay(actual),
        reason: passed ? 'Correct formula & exact output!' : (!req.ok ? req.reason : `Output was "${ExcelEngine.formatDisplay(actual)}", expected "${p.expectedValue}".`),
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

  function renderExam() {
    if (!state.examStarted) {
      return `
        <article class="focus-card" style="text-align:center;">
          <img src="assets/boss-crown.jpg" alt="Mastery Crown" class="boss-crown-hero" />
          <span class="badge badge-amber">Day-2 Calm Boss Battle &bull; 100 Marks</span>
          <h1 style="margin-top:8px;">Business Analyst Excel Mastery Exam</h1>
          <p style="color:var(--ink-muted);max-width:540px;margin:0 auto 20px;font-size:0.94rem;">
            Presented <strong>one calm question at a time</strong> — zero scary scrolling walls!
            Score <strong>80 / 100</strong> to earn your Certified Analyst Mastery Trophy.
          </p>

          <div class="grid-3" style="text-align:left;margin-bottom:20px;">
            <div class="card-soft">
              <span class="badge badge-sky">Section A</span>
              <strong style="display:block;font-family:var(--font-play);font-size:1.1rem;margin-top:6px;">25 MCQs (50m)</strong>
              <span style="font-size:0.78rem;color:var(--ink-muted);">5 per Unit &times; 2 marks</span>
            </div>
            <div class="card-soft">
              <span class="badge badge-amber">Section B</span>
              <strong style="display:block;font-family:var(--font-play);font-size:1.1rem;margin-top:6px;">10 Live Grids (50m)</strong>
              <span style="font-size:0.78rem;color:var(--ink-muted);">2 per Unit &times; 5 marks</span>
            </div>
            <div class="card-soft">
              <span class="badge badge-emerald">Guarantee</span>
              <strong style="display:block;font-family:var(--font-play);font-size:1.1rem;margin-top:6px;">80+ Certified</strong>
              <span style="font-size:0.78rem;color:var(--ink-muted);">Auto re-drill if &lt;80</span>
            </div>
          </div>

          <div style="max-width:360px;margin:0 auto 20px;text-align:left;">
            <label style="display:block;font-size:0.78rem;font-weight:800;margin-bottom:5px;color:var(--ink-muted);">Your Name on the Certificate:</label>
            <input type="text" class="excel-formula-input" style="border:1.5px solid var(--border-strong);border-radius:12px;padding:9px 13px;background:#fff;width:100%;"
              value="${esc(state.studentName)}" oninput="App.setStudentName(this.value)" />
          </div>

          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="App.startExam(true)">Start 60-Min Boss Exam &rarr;</button>
            <button class="btn btn-outline" onclick="App.startExam(false)">Calm Untimed Practice</button>
          </div>
        </article>
      `;
    }

    if (state.examSubmitted && state.examResult) {
      const res = state.examResult;
      const passed = res.total >= 80;
      const weakUnits = [1, 2, 3, 4, 5].filter((u) => res.unitScores[u] < 16);
      return `
        <div class="card" style="max-width:860px;margin:0 auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:18px;">
            <div>
              <span class="badge ${passed ? 'badge-emerald' : 'badge-amber'}">${passed ? `${QuestVisuals.ICONS.trophy} ANALYST READY CERTIFIED` : 'ALMOST THERE — TARGETED RE-DRILL'}</span>
              <h1 style="font-family:var(--font-play);font-size:2.1rem;margin-top:6px;">Score: ${res.total} / 100</h1>
              <p style="font-size:0.9rem;color:var(--ink-muted);">Section A (MCQs): <strong>${res.mcqScore}/50</strong> &bull; Section B (Live Grids): <strong>${res.probScore}/50</strong></p>
            </div>
            <button class="btn btn-primary" onclick="App.startExam(${state.examTimed})">Retake Boss Exam</button>
          </div>

          <div style="margin-bottom:18px;">
            <div style="font-size:0.76rem;font-weight:800;text-transform:uppercase;color:var(--ink-subtle);margin-bottom:8px;">Mastery Performance by Unit (20 Marks Each)</div>
            ${[1, 2, 3, 4, 5].map((u) => {
              const sc = res.unitScores[u];
              const pct = Math.round((sc / 20) * 100);
              return `
                <div class="bar-visual-row">
                  <div class="bar-label">Unit ${u}</div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${Math.max(12, pct)}%;background:${sc >= 16 ? '#10B981' : '#F59E0B'};">${sc}/20 (${pct}%)</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          ${weakUnits.length ? `
            <div class="feedback-banner err" style="margin-bottom:18px;">
              <strong>Targeted Fix Plan:</strong> Replay Unit${weakUnits.length > 1 ? 's' : ''} ${weakUnits.join(', ')} to turn every bar green, then crush 80+!
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                ${weakUnits.map((u) => `<button class="btn btn-primary btn-sm" onclick="App.startQuest('${CurriculumData.UNITS[u - 1].lessons[0].id}')">Re-Drill Unit ${u}</button>`).join('')}
              </div>
            </div>
          ` : ''}

          ${passed ? `
            <div class="certificate-card">
              <span class="badge badge-emerald">Certificate of Business Analyst Excel Mastery</span>
              <h2 style="font-family:var(--font-play);font-size:1.95rem;margin:10px 0 6px;">${esc(state.studentName)}</h2>
              <p style="font-size:0.94rem;color:var(--ink-muted);max-width:560px;margin:0 auto 14px;">
                Completed the <strong>2-Day, 5-Unit Class-1 Excel Quest</strong> and passed the 100-Mark Mastery Exam with <strong>${res.total} / 100</strong>.
              </p>
              <button class="btn btn-primary btn-sm" onclick="window.print()">Print / Save Certificate PDF</button>
            </div>
          ` : ''}

          <details style="margin-top:16px;">
            <summary style="cursor:pointer;font-weight:800;color:var(--emerald);padding:8px 0;">Inspect All 35 Answers &amp; Solutions &darr;</summary>
            <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
              ${ExamData.MCQS.map((q, i) => {
                const ok = state.examMcqAnswers[q.id] === q.answer;
                return `<div class="card-soft" style="border-left:4px solid ${ok ? '#10B981' : '#E11D48'};font-size:0.84rem;">
                  <strong>Q${i + 1} (Unit ${q.unit}):</strong> ${esc(q.q)}<br/>
                  <span style="color:${ok ? '#065F46' : '#9F1239'};font-weight:700;">${ok ? 'Correct (+2)' : 'Answer: ' + esc(q.options[q.answer])}</span> &mdash; ${esc(q.explain)}
                </div>`;
              }).join('')}
              ${ExamData.PROBLEMS.map((p, i) => {
                const d = res.probDetails[p.id];
                return `<div class="card-soft" style="border-left:4px solid ${d.passed ? '#10B981' : '#E11D48'};font-size:0.84rem;">
                  <strong>Problem ${i + 1} (Unit ${p.unit}):</strong> ${esc(p.prompt)}<br/>
                  <span style="color:${d.passed ? '#065F46' : '#9F1239'};font-weight:700;">${d.passed ? 'Passed (+5)' : esc(d.reason)}</span> | Solution: <code>${esc(p.solution)}</code>
                </div>`;
              }).join('')}
            </div>
          </details>
        </div>
      `;
    }

    /* --- 1-QUESTION-AT-A-TIME ACTIVE BOSS EXAM --- */
    const totalQ = ExamData.MCQS.length + ExamData.PROBLEMS.length;
    const isMcq = state.examIndex < ExamData.MCQS.length;
    const qPct = Math.round(((state.examIndex + 1) / totalQ) * 100);

    let cardInner = '';
    if (isMcq) {
      const q = ExamData.MCQS[state.examIndex];
      const chosen = state.examMcqAnswers[q.id];
      cardInner = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="badge badge-sky">Section A: MCQ ${state.examIndex + 1}/25 &bull; Unit ${q.unit}</span>
          <span class="badge badge-amber">2 Marks</span>
        </div>
        <h2 style="font-size:1.15rem;line-height:1.45;margin-bottom:8px;">${esc(q.q)}</h2>
        <div class="mcq-options">
          ${q.options.map((opt, oIdx) => `
            <button class="mcq-opt ${chosen === oIdx ? 'selected' : ''}" onclick="App.answerMcq('${q.id}', ${oIdx})">
              <span class="badge badge-emerald" style="font-family:var(--font-mono);">${String.fromCharCode(65 + oIdx)}</span>
              <span>${esc(opt)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else {
      const pIdx = state.examIndex - ExamData.MCQS.length;
      const p = ExamData.PROBLEMS[pIdx];
      const curFormula = state.examProbFormulas[p.id] || '';
      const ev = ExcelEngine.evaluateSheet({ ...p.grid, [p.targetCell]: curFormula });
      cardInner = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="badge badge-amber">Section B: Live Grid ${pIdx + 1}/10 &bull; Unit ${p.unit}</span>
          <span class="badge badge-emerald">5 Marks</span>
        </div>
        <h2 style="font-size:1.1rem;line-height:1.4;margin-bottom:10px;">${esc(p.prompt)}</h2>
        <div class="excel-formula-bar">
          <div class="excel-cell-ref">${p.targetCell}</div>
          <span class="excel-fx">fx</span>
          <input type="text" class="excel-formula-input" value="${esc(curFormula)}"
            placeholder="Write real Excel formula for ${p.targetCell}..."
            oninput="App.updateExamProblem('${p.id}', this.value)" />
        </div>
        <div class="excel-grid-wrap">
          <table class="excel-table">
            <thead><tr><th>#</th>${p.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${Array.from({ length: p.rows }, (_, rIdx) => {
                const rNum = rIdx + 1;
                return `
                  <tr>
                    <td class="row-hdr">${rNum}</td>
                    ${p.cols.map((c) => {
                      const id = c + rNum;
                      const isTarget = id === p.targetCell;
                      const val = ev[id];
                      const disp = ExcelEngine.formatDisplay(val);
                      return `<td class="${rNum === 1 ? 'hdr-cell' : ''} ${isTarget ? 'target-cell' : ''} ${ExcelEngine.isExcelError(val) ? 'cell-err' : ''}" ${isTarget ? `id="exam-preview-${p.id}"` : ''}>${esc(disp === '' && isTarget ? 'Formula Target' : disp)}</td>`;
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    return `
      <div class="focus-topbar">
        <button class="btn btn-outline btn-sm" onclick="App.toggleExamJumper()">Jump (1–35)</button>
        <div class="focus-progress-wrap">
          <div class="focus-progress-bar"><div class="focus-progress-fill" style="width:${qPct}%"></div></div>
          <span style="font-size:0.78rem;font-weight:800;color:var(--ink-muted);white-space:nowrap;">${state.examIndex + 1} / ${totalQ}</span>
        </div>
        ${state.examTimed ? `<span class="hud-pill hud-pill-xp">${QuestVisuals.ICONS.clock} <span id="boss-timer">${formatTime(state.examSecondsLeft)}</span></span>` : '<span class="badge badge-emerald">Untimed</span>'}
        <button class="btn btn-amber btn-sm" onclick="App.submitExam()">Finish &amp; Grade</button>
      </div>

      ${state.examShowJumper ? `
        <div class="q-jumper" style="max-width:780px;margin:0 auto 14px;">
          ${Array.from({ length: totalQ }, (_, i) => {
            const answered = i < 25
              ? (state.examMcqAnswers[ExamData.MCQS[i].id] !== undefined)
              : (String(state.examProbFormulas[ExamData.PROBLEMS[i - 25].id] || '').trim() !== '');
            return `<button class="q-dot ${i === state.examIndex ? 'current' : ''} ${answered ? 'answered' : ''}" onclick="App.setExamIndex(${i})">${i + 1}</button>`;
          }).join('')}
        </div>
      ` : ''}

      <article class="focus-card">
        ${cardInner}
        <div class="focus-footer">
          <button class="btn btn-outline btn-sm" ${state.examIndex === 0 ? 'disabled' : ''} onclick="App.setExamIndex(${state.examIndex - 1})">&larr; Previous</button>
          ${state.examIndex < totalQ - 1
            ? `<button class="btn btn-primary" onclick="App.setExamIndex(${state.examIndex + 1})">Next Question &rarr;</button>`
            : `<button class="btn btn-amber" onclick="App.submitExam()">Submit 100-Mark Exam &rarr;</button>`}
        </div>
      </article>
    `;
  }

  /* =========================================================
     VIEW 5: 3-MONTH BUSINESS ANALYST ROADMAP (EXCEL LIVE + COMING SOON)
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
      <div style="margin-bottom:20px;">
        <span class="badge badge-emerald">3-Month Business Analyst Path</span>
        <h1 style="font-family:var(--font-play);font-size:1.7rem;margin-top:4px;">2 Days for Excel (LIVE NOW) &rarr; SQL, Power BI &amp; Tableau Coming Soon</h1>
      </div>

      <div class="grid-2">
        ${RoadmapData.ROADMAP_MODULES.map((mod) => {
          const live = mod.status === 'LIVE';
          const saved = !!state.roadmapNotify[mod.id];
          return `
            <div class="card" style="${live ? 'border:2.5px solid #10B981;background:linear-gradient(180deg,#FFFFFF 0%,#F2FBF7 100%);' : 'background:rgba(255,255,255,0.85);'}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <span class="badge ${live ? 'badge-emerald' : 'badge-amber'}">${live ? `${QuestVisuals.ICONS.check} LIVE NOW — 2 DAYS` : `${QuestVisuals.ICONS.lock} COMING SOON`}</span>
                <span style="font-size:0.76rem;font-weight:700;color:var(--ink-subtle);">${mod.phase}</span>
              </div>
              <h3 style="font-family:var(--font-play);font-size:1.2rem;margin-bottom:6px;">${mod.title}</h3>
              <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:12px;">${mod.analogy}</p>
              <ul style="list-style:none;font-size:0.82rem;display:flex;flex-direction:column;gap:5px;margin-bottom:14px;">
                ${mod.topics.slice(0, 4).map((t) => `<li><span style="color:${live ? '#10B981' : '#F59E0B'};font-weight:800;">${live ? '&#10003;' : '&#9675;'}</span> ${t}</li>`).join('')}
              </ul>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                ${live ? `
                  <button class="btn btn-primary btn-sm" onclick="App.navigate('map')">Continue Excel Quest (${done}/${all.length}) &rarr;</button>
                ` : `
                  <button class="btn btn-sm ${saved ? 'btn-primary' : 'btn-outline'}" onclick="App.toggleRoadmapNotify('${mod.id}')">
                    ${saved ? '&#10003; Queued Next' : 'Notify Me When Live'}
                  </button>
                `}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  /* =========================================================
     MAIN RENDER & INIT
     ========================================================= */
  function render() {
    const root = document.getElementById('main-content');
    if (!root) return;
    if (state.view === 'map') root.innerHTML = renderQuestMap();
    else if (state.view === 'quest') root.innerHTML = renderQuestPlayer();
    else if (state.view === 'lab') {
      root.innerHTML = renderLab();
      if (state.labTab === 'pivot') MotionViz.renderPivotLab('pivot-lab-root');
      if (state.labTab === 'pq') MotionViz.renderPowerQueryLab('pq-lab-root');
      if (state.labTab === 'goalseek') MotionViz.renderGoalSeekLab('goalseek-lab-root', 5000);
    } else if (state.view === 'exam') root.innerHTML = renderExam();
    else if (state.view === 'roadmap') root.innerHTML = renderRoadmap();
    updateHUD();
  }

  function init() {
    loadState();
    render();
  }

  global.App = {
    navigate,
    selectMapUnit,
    toggleAuditDrawer,
    startQuest,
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
