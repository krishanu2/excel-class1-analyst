/* =========================================================
   js/questVisuals.js
   Nano Banana 3D Matte-Clay Artwork Bindings + Clean Icons
   + Duolingo-Style Tap-to-Snap Formula Puzzle Definitions
   ========================================================= */

(function (global) {
  'use strict';

  const UNIT_ART = {
    1: 'assets/unit-1-lock.jpg',
    2: 'assets/unit-2-slice.jpg',
    3: 'assets/unit-3-logic.jpg',
    4: 'assets/unit-4-lookup.jpg',
    5: 'assets/unit-5-pivot.jpg',
  };

  const ICONS = {
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowLeft: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    headphones: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    stop: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    spark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>',
    database: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>',
    chart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    grid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    trophy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  };

  /* ---------- Snap-Puzzle Tokens for All 20 Quests ---------- */
  const QUEST_PUZZLES = {
    'u1-l1': { title: 'Lock the Tax Rate with $ Padlocks', correct: ['=B2', '*', '$E$1'], distractors: ['E1', '+', 'B1'] },
    'u1-l2': { title: 'Swap "_" for "-" Automatically', correct: ['=SUBSTITUTE(', 'A2,', '"_",', '"-"', ')'], distractors: ['B2,', '" ",', '=TRIM('] },
    'u1-l3': { title: 'Count Distinct Cities Without Deleting Rows', correct: ['=COUNTA(', 'UNIQUE(', 'A2:A7', '))'], distractors: ['COUNT(', 'B2:B7', 'SUM('] },
    'u1-l4': { title: 'Build the 18-to-65 Age Guardrail', correct: ['=IF(', 'AND(B2>=18,B2<=65),', '"Valid",', '"Invalid"', ')'], distractors: ['OR(B2>=18,B2<=65),', '"Error",', '=SUMIF('] },
    'u2-l1': { title: 'Slice the Last 3 Country Letters', correct: ['=RIGHT(', 'A2,', '3', ')'], distractors: ['=LEFT(', '5,', '4'] },
    'u2-l2': { title: 'Glue Region + Product with Smart Dash Glue', correct: ['=TEXTJOIN(', '"-",', 'TRUE,', 'A2:B2', ')'], distractors: ['=CONCAT(', 'FALSE,', 'C2:C5'] },
    'u2-l3': { title: 'Calculate Average Order Value (AOV)', correct: ['=AVERAGE(', 'B2:B6', ')'], distractors: ['=SUM(', 'A2:A6', '=COUNT('] },
    'u2-l4': { title: 'Count Delivery Days Between Two Dates', correct: ['=DATEDIF(', 'A2,', 'B2,', '"D"', ')'], distractors: ['"M"', '"Y"', '=TODAY('] },
    'u3-l1': { title: 'Sum Revenue for North + Snacks', correct: ['=SUMIFS(', 'C2:C7,', 'A2:A7,"North",', 'B2:B7,"Snacks"', ')'], distractors: ['=SUMIF(', 'B2:B7,"North",', 'A2:A7'] },
    'u3-l2': { title: 'Sort Sales Highest to Lowest (-1)', correct: ['=SORT(', 'B2:B5,', '1,', '-1', ')'], distractors: ['1', 'A2:A5,', '=UNIQUE('] },
    'u3-l3': { title: 'Award Bonus for Sales >= 500 AND Returns <= 2', correct: ['=IF(', 'AND(B2>=500,A2<=2),', '"Bonus",', '"No Bonus"', ')'], distractors: ['OR(B2>=500,A2<=2),', 'B2>500,', '=IFS('] },
    'u3-l4': { title: 'Catch #DIV/0! Safely with IFERROR', correct: ['=IFERROR(', 'A2/B2,', '0', ')'], distractors: ['B2/A2,', '"#DIV/0!",', '=IF('] },
    'u4-l1': { title: 'Snap VLOOKUP with Locked Table & FALSE', correct: ['=VLOOKUP(', 'E2,', '$A$2:$C$5,', '3,', 'FALSE', ')'], distractors: ['TRUE', '2,', 'A2:B5,'] },
    'u4-l2': { title: 'Scan Horizontally Across Q1–Q4', correct: ['=HLOOKUP(', 'B4,', '$B$1:$E$2,', '2,', 'FALSE', ')'], distractors: ['=VLOOKUP(', '3,', 'TRUE'] },
    'u4-l3': { title: 'Snap the XLOOKUP Robot Together', correct: ['=XLOOKUP(', 'E2,', 'B2:B5,', 'A2:A5,', '"Not Found"', ')'], distractors: ['C2:C5,', 'D2,', '0'] },
    'u4-l4': { title: 'Team Up MATCH + INDEX (Left Lookup)', correct: ['=INDEX(', 'A2:A5,', 'MATCH(E2,B2:B5,0)', ')'], distractors: ['B2:B5,', 'MATCH(A2,E2,1)', '=VLOOKUP('] },
    'u5-l1': { title: 'Verify North Pivot Bucket Total', correct: ['=SUMIF(', 'A2:A6,', '"North",', 'B2:B6', ')'], distractors: ['=COUNTIF(', '"South",', 'C2:C6'] },
    'u5-l2': { title: 'Build True Profit Margin Ratio', correct: ['=(A2-B2)', '/', 'A2'], distractors: ['B2', '*', '=(B2-A2)'] },
    'u5-l3': { title: 'Run ETL Text Cleanup (Trim + Proper)', correct: ['=PROPER(', 'TRIM(', 'A2', '))'], distractors: ['=UPPER(', 'B2', '=LEN('] },
    'u5-l4': { title: 'Build the Goal Seek Profit Equation', correct: ['=(B1-B2)', '*', 'B3', '-B4'], distractors: ['+B4', '/B3', '=(B2-B1)'] },
  };

  function getUnitArtPath(unitNum) {
    return UNIT_ART[unitNum] || UNIT_ART[1];
  }

  function getLessonVisualHTML(lessonId) {
    const unitNum = Number((lessonId || 'u1').charAt(1)) || 1;
    const src = getUnitArtPath(unitNum);
    return `
      <div class="lesson-art-stage">
        <img src="${src}" alt="Unit ${unitNum} visual concept" class="lesson-art-img" />
      </div>
    `;
  }

  function getRobotMascotHTML(cls = 'mascot-img') {
    return `<img src="assets/mascot-robot.jpg" alt="ExcelClass1 Robot Guide" class="${cls}" />`;
  }

  function launchConfetti() {
    if (typeof document === 'undefined') return;
    const colors = ['#10B981', '#F59E0B', '#2563EB', '#14B8A6', '#F43F5E', '#8B5CF6'];
    const wrap = document.createElement('div');
    wrap.className = 'confetti-layer';
    for (let i = 0; i < 42; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = (Math.random() * 100) + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      p.style.width = (7 + Math.random() * 6) + 'px';
      p.style.height = (10 + Math.random() * 8) + 'px';
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 2000);
  }

  global.QuestVisuals = {
    UNIT_ART,
    ICONS,
    QUEST_PUZZLES,
    getUnitArtPath,
    getLessonVisualHTML,
    getLessonDiagramSVG: getLessonVisualHTML, // back-compat alias
    getRobotMascotHTML,
    launchConfetti,
  };
})(typeof window !== 'undefined' ? window : globalThis);
