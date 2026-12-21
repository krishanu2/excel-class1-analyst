/* =========================================================
   js/questVisuals.js
   1. Crisp Class-1 SVG Mini-Diagrams for all 5 Units
   2. Cute Friendly Robot & Owl Mascot SVGs
   3. Joyful Lightweight Confetti Burst Celebration
   4. Snap-Puzzle Tile Definitions for All 20 Quests
   ========================================================= */

(function (global) {
  'use strict';

  /* ---------- Snap-Puzzle Tokens for Every Quest ---------- */
  // Each quest has exact ordered `correct` tiles + smart `distractors`
  const QUEST_PUZZLES = {
    'u1-l1': {
      title: 'Lock the Tax Rate with $ Padlocks!',
      correct: ['=B2', '*', '$E$1'],
      distractors: ['E1', '+', 'B1'],
    },
    'u1-l2': {
      title: 'Swap "_" for "-" Automatically!',
      correct: ['=SUBSTITUTE(', 'A2,', '"_",', '"-"', ')'],
      distractors: ['B2,', '" ",', '=TRIM('],
    },
    'u1-l3': {
      title: 'Count Distinct Cities Without Deleting Rows!',
      correct: ['=COUNTA(', 'UNIQUE(', 'A2:A7', '))'],
      distractors: ['COUNT(', 'B2:B7', 'SUM('],
    },
    'u1-l4': {
      title: 'Build the 18-to-65 Age Guardrail!',
      correct: ['=IF(', 'AND(B2>=18,B2<=65),', '"Valid",', '"Invalid"', ')'],
      distractors: ['OR(B2>=18,B2<=65),', '"Error",', '=SUMIF('],
    },
    'u2-l1': {
      title: 'Slice the Last 3 Country Letters ("IND")!',
      correct: ['=RIGHT(', 'A2,', '3', ')'],
      distractors: ['=LEFT(', '5,', '4'],
    },
    'u2-l2': {
      title: 'Glue Region + Product with Smart Dash Glue!',
      correct: ['=TEXTJOIN(', '"-",', 'TRUE,', 'A2:B2', ')'],
      distractors: ['=CONCAT(', 'FALSE,', 'C2:C5'],
    },
    'u2-l3': {
      title: 'Calculate Average Order Value (AOV)!',
      correct: ['=AVERAGE(', 'B2:B6', ')'],
      distractors: ['=SUM(', 'A2:A6', '=COUNT('],
    },
    'u2-l4': {
      title: 'Count Delivery Days Between Two Dates!',
      correct: ['=DATEDIF(', 'A2,', 'B2,', '"D"', ')'],
      distractors: ['"M"', '"Y"', '=TODAY('],
    },
    'u3-l1': {
      title: 'Sum Revenue for North + Snacks (Sum Range FIRST!)',
      correct: ['=SUMIFS(', 'C2:C7,', 'A2:A7,"North",', 'B2:B7,"Snacks"', ')'],
      distractors: ['=SUMIF(', 'B2:B7,"North",', 'A2:A7'],
    },
    'u3-l2': {
      title: 'Sort Sales Highest to Lowest (-1 Countdown)!',
      correct: ['=SORT(', 'B2:B5,', '1,', '-1', ')'],
      distractors: ['1', 'A2:A5,', '=UNIQUE('],
    },
    'u3-l3': {
      title: 'Award Bonus When Sales >= 500 AND Returns <= 2!',
      correct: ['=IF(', 'AND(B2>=500,A2<=2),', '"Bonus",', '"No Bonus"', ')'],
      distractors: ['OR(B2>=500,A2<=2),', 'B2>500,', '=IFS('],
    },
    'u3-l4': {
      title: 'Catch #DIV/0! Safely with IFERROR Pillow!',
      correct: ['=IFERROR(', 'A2/B2,', '0', ')'],
      distractors: ['B2/A2,', '"#DIV/0!",', '=IF('],
    },
    'u4-l1': {
      title: 'Snap VLOOKUP with Locked Table & Exact FALSE!',
      correct: ['=VLOOKUP(', 'E2,', '$A$2:$C$5,', '3,', 'FALSE', ')'],
      distractors: ['TRUE', '2,', 'A2:B5,'],
    },
    'u4-l2': {
      title: 'Scan Horizontally Across Q1–Q4 with HLOOKUP!',
      correct: ['=HLOOKUP(', 'B4,', '$B$1:$E$2,', '2,', 'FALSE', ')'],
      distractors: ['=VLOOKUP(', '3,', 'TRUE'],
    },
    'u4-l3': {
      title: 'Snap the XLOOKUP Robot Together (Look LEFT!)',
      correct: ['=XLOOKUP(', 'E2,', 'B2:B5,', 'A2:A5,', '"Not Found"', ')'],
      distractors: ['C2:C5,', 'D2,', '0'],
    },
    'u4-l4': {
      title: 'Team Up Spy #1 (MATCH) + Spy #2 (INDEX)!',
      correct: ['=INDEX(', 'A2:A5,', 'MATCH(E2,B2:B5,0)', ')'],
      distractors: ['B2:B5,', 'MATCH(A2,E2,1)', '=VLOOKUP('],
    },
    'u5-l1': {
      title: 'Verify North Pivot Bucket Total with SUMIF!',
      correct: ['=SUMIF(', 'A2:A6,', '"North",', 'B2:B6', ')'],
      distractors: ['=COUNTIF(', '"South",', 'C2:C6'],
    },
    'u5-l2': {
      title: 'Build True Profit Margin Ratio: (Rev - Cost) / Rev!',
      correct: ['=(A2-B2)', '/', 'A2'],
      distractors: ['B2', '*', '=(B2-A2)'],
    },
    'u5-l3': {
      title: 'Run ETL Cleanup: Vacuum Spaces + Neat Capitalize!',
      correct: ['=PROPER(', 'TRIM(', 'A2', '))'],
      distractors: ['=UPPER(', 'B2', '=LEN('],
    },
    'u5-l4': {
      title: 'Build the Goal Seek Profit Equation!',
      correct: ['=(B1-B2)', '*', 'B3', '-B4'],
      distractors: ['+B4', '/B3', '=(B2-B1)'],
    },
  };

  /* ---------- Crisp Class-1 SVG Visuals by Unit/Lesson ---------- */
  function getLessonDiagramSVG(lessonId) {
    if (lessonId === 'u1-l1') {
      return `
        <svg viewBox="0 0 360 120" class="quest-svg" role="img" aria-label="Cell padlock diagram">
          <rect x="20" y="22" width="110" height="76" rx="14" fill="#EFF6FF" stroke="#93C5FD" stroke-width="2"/>
          <text x="75" y="52" text-anchor="middle" font-family="JetBrains Mono" font-size="14" font-weight="700" fill="#1D4ED8">B2 &darr; B3</text>
          <text x="75" y="76" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" fill="#475569">Slides down rows</text>
          <text x="165" y="66" text-anchor="middle" font-size="24" font-weight="800" fill="#0F766E">&times;</text>
          <rect x="200" y="22" width="140" height="76" rx="14" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2.5"/>
          <text x="270" y="50" text-anchor="middle" font-family="JetBrains Mono" font-size="16" font-weight="800" fill="#92400E">&#128274; $E$1</text>
          <text x="270" y="75" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" font-weight="700" fill="#92400E">Padlocked forever!</text>
        </svg>
      `;
    }
    if (lessonId.startsWith('u1')) {
      return `
        <svg viewBox="0 0 360 120" class="quest-svg" role="img" aria-label="Clean data funnel diagram">
          <rect x="18" y="26" width="115" height="68" rx="14" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="2"/>
          <text x="75" y="54" text-anchor="middle" font-family="JetBrains Mono" font-size="12" font-weight="700" fill="#B91C1C">IND_WEST</text>
          <text x="75" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" fill="#991B1B">Messy duplicates</text>
          <path d="M144 60 H206" stroke="#0F766E" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>
          <polygon points="204,53 216,60 204,67" fill="#0F766E"/>
          <rect x="224" y="26" width="118" height="68" rx="14" fill="#ECFDF5" stroke="#10B981" stroke-width="2.5"/>
          <text x="283" y="54" text-anchor="middle" font-family="JetBrains Mono" font-size="13" font-weight="800" fill="#065F46">IND-WEST</text>
          <text x="283" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" font-weight="700" fill="#047857">100% Clean!</text>
        </svg>
      `;
    }
    if (lessonId.startsWith('u2')) {
      return `
        <svg viewBox="0 0 360 120" class="quest-svg" role="img" aria-label="Text surgery train diagram">
          <rect x="20" y="32" width="90" height="54" rx="12" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
          <text x="65" y="56" text-anchor="middle" font-family="JetBrains Mono" font-size="15" font-weight="800" fill="#1D4ED8">SKU</text>
          <text x="65" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="700" fill="#2563EB">LEFT(3)</text>
          <rect x="130" y="32" width="100" height="54" rx="12" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
          <text x="180" y="56" text-anchor="middle" font-family="JetBrains Mono" font-size="15" font-weight="800" fill="#B45309">2026</text>
          <text x="180" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="700" fill="#B45309">MID(5,4)</text>
          <rect x="250" y="32" width="90" height="54" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="2.5"/>
          <text x="295" y="56" text-anchor="middle" font-family="JetBrains Mono" font-size="15" font-weight="800" fill="#047857">IND</text>
          <text x="295" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="700" fill="#047857">RIGHT(3)</text>
        </svg>
      `;
    }
    if (lessonId.startsWith('u3')) {
      return `
        <svg viewBox="0 0 360 120" class="quest-svg" role="img" aria-label="Robot decision tree diagram">
          <rect x="20" y="34" width="112" height="52" rx="14" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
          <text x="76" y="57" text-anchor="middle" font-family="JetBrains Mono" font-size="12" font-weight="800" fill="#1D4ED8">Rule Test?</text>
          <text x="76" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" fill="#475569">SUMIFS / IF</text>
          <path d="M132 50 C168 50 170 30 212 30" fill="none" stroke="#10B981" stroke-width="2.5"/>
          <path d="M132 70 C168 70 170 90 212 90" fill="none" stroke="#F59E0B" stroke-width="2.5"/>
          <rect x="214" y="12" width="124" height="36" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
          <text x="276" y="35" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="#065F46">&#10003; YES &rarr; Count/Bonus</text>
          <rect x="214" y="72" width="124" height="36" rx="10" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
          <text x="276" y="95" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="#92400E">&#10005; NO &rarr; Skip / Safe 0</text>
        </svg>
      `;
    }
    if (lessonId.startsWith('u4')) {
      return `
        <svg viewBox="0 0 360 126" class="quest-svg" role="img" aria-label="XLOOKUP magnifying glass looking left">
          <rect x="52" y="14" width="120" height="28" rx="6" fill="#F1F5F9" stroke="#CBD5E1"/>
          <rect x="172" y="14" width="136" height="28" rx="6" fill="#F1F5F9" stroke="#CBD5E1"/>
          <text x="112" y="33" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="#334155">Col A: ID</text>
          <text x="240" y="33" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="#334155">Col B: Product</text>
          <rect x="52" y="42" width="120" height="28" fill="#FFFFFF" stroke="#E2E8F0"/>
          <rect x="172" y="42" width="136" height="28" fill="#FFFFFF" stroke="#E2E8F0"/>
          <text x="112" y="61" text-anchor="middle" font-family="JetBrains Mono" font-size="12" fill="#64748B">P101</text>
          <text x="240" y="61" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" fill="#64748B">Keyboard</text>
          <rect x="52" y="70" width="120" height="30" rx="4" fill="#DCFCE7" stroke="#10B981" stroke-width="2"/>
          <rect x="172" y="70" width="136" height="30" rx="4" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>
          <text x="112" y="90" text-anchor="middle" font-family="JetBrains Mono" font-size="13" font-weight="800" fill="#065F46">P103</text>
          <text x="240" y="90" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="13" font-weight="800" fill="#1D4ED8">Monitor &#128269;</text>
          <path d="M220 108 Q170 124 120 108" fill="none" stroke="#0F766E" stroke-width="2.5" stroke-linecap="round"/>
          <polygon points="122,102 112,107 120,114" fill="#0F766E"/>
        </svg>
      `;
    }
    // Unit 5: Pivot Buckets & Automation
    return `
      <svg viewBox="0 0 360 120" class="quest-svg" role="img" aria-label="Pivot buckets summary chart">
        <rect x="20" y="24" width="102" height="72" rx="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
        <text x="71" y="54" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="12" font-weight="800" fill="#475569">10,000 Rows</text>
        <text x="71" y="74" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" fill="#64748B">Raw Orders</text>
        <path d="M132 60 H188" stroke="#0F766E" stroke-width="3" stroke-dasharray="5 4" stroke-linecap="round"/>
        <polygon points="186,53 198,60 186,67" fill="#0F766E"/>
        <rect x="206" y="18" width="134" height="84" rx="14" fill="#ECFDF5" stroke="#10B981" stroke-width="2.2"/>
        <rect x="224" y="60" width="22" height="28" rx="4" fill="#14B8A6"/>
        <rect x="256" y="42" width="22" height="46" rx="4" fill="#0F766E"/>
        <rect x="288" y="30" width="22" height="58" rx="4" fill="#F59E0B"/>
        <text x="273" y="97" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="9.5" font-weight="800" fill="#065F46">Instant Pivot Buckets!</text>
      </svg>
    `;
  }

  /* ---------- Cute Friendly Floating Robot Mascot ---------- */
  function getRobotMascotSVG() {
    return `
      <svg width="58" height="58" viewBox="0 0 64 64" fill="none" class="robot-float" aria-hidden="true">
        <line x1="32" y1="8" x2="32" y2="16" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/>
        <circle cx="32" cy="7" r="4" fill="#F59E0B"/>
        <rect x="14" y="16" width="36" height="28" rx="12" fill="#FFFFFF" stroke="#0F766E" stroke-width="3"/>
        <rect x="20" y="23" width="24" height="14" rx="6" fill="#0F766E"/>
        <circle cx="27" cy="30" r="2.8" fill="#6EE7B7"/>
        <circle cx="37" cy="30" r="2.8" fill="#6EE7B7"/>
        <path d="M24 44 H40 L43 56 H21 Z" fill="#E6F6F4" stroke="#0F766E" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="32" cy="50" r="3" fill="#F59E0B"/>
      </svg>
    `;
  }

  /* ---------- Joyful Confetti Burst ---------- */
  function launchConfetti() {
    if (typeof document === 'undefined') return;
    const colors = ['#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6', '#14B8A6'];
    const wrap = document.createElement('div');
    wrap.className = 'confetti-layer';
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1900);
  }

  global.QuestVisuals = {
    QUEST_PUZZLES,
    getLessonDiagramSVG,
    getRobotMascotSVG,
    launchConfetti,
  };
})(typeof window !== 'undefined' ? window : globalThis);
