/* =========================================================
   js/heroCast.js
   AVENGERS: EXCEL INITIATIVE — 100% 3D / 2.5D Hero System
   ZERO 2D SVG drawings! Uses 3D sculpted metallic medallions
   and 3D studio renders with real CSS 3D depth & hover tilt.
   ========================================================= */

(function (global) {
  'use strict';

  const HEROES = {
    reed: {
      id: 'reed', name: 'Reed Richards', short: 'REED', role: 'Mister Fantastic • Guide',
      unit: null, accent: '#2563EB', depth: '#1E3A8A', glow: '#60A5FA',
      crest: '4', img: null,
      voice: { pitch: 0.96, rate: 1.02 },
      quote: 'Every Excel formula is just a 3-step gadget — let us solve it together!',
      lines: [
        'Welcome! I am Reed Richards. Follow the 3 easy steps: Play, Snap, and Run!',
        'Start with Lesson 1 to lock the Tax Box with $E$1.',
        'Collect all 5 clues across the Multiverse to unmask our Final Exam rival!',
      ],
    },
    sue: {
      id: 'sue', name: 'Sue Storm', short: 'SUE', role: 'Invisible Woman • Earth-828',
      unit: 1, accent: '#0284C7', depth: '#075985', glow: '#38BDF8',
      crest: '4', img: null,
      voice: { pitch: 1.24, rate: 1.02 },
      quote: 'Data Validation acts like an invisible force-field that blocks typos!',
      lines: [
        'An invisible force-field stops bad numbers before they break your table.',
        'Use AND() when EVERY rule must be true at the same time.',
      ],
    },
    torch: {
      id: 'torch', name: 'Human Torch', short: 'TORCH', role: 'Slicer Stone Lead • Rift',
      unit: 2, accent: '#EA580C', depth: '#9A3412', glow: '#FB923C',
      crest: 'F', img: null,
      voice: { pitch: 1.28, rate: 1.12 },
      quote: 'Flame on! Slice secret codes with RIGHT and weld keys with TEXTJOIN!',
      lines: [
        'Flame on! RIGHT grabs the last letters, LEFT grabs the first letters!',
        'I spotted a dark green cloak slipping off our ship into Earth-616!',
      ],
    },
    thing: {
      id: 'thing', name: 'The Thing', short: 'THING', role: 'Ben Grimm • Earth-828',
      unit: 3, accent: '#D97706', depth: '#92400E', glow: '#FBBF24',
      crest: 'B', img: null,
      voice: { pitch: 0.66, rate: 0.88 },
      quote: "It's clobberin' time for #DIV/0! crashes and messy spaces!",
      lines: [
        "It's clobberin' time! Wrap risky division in IFERROR so totals never break!",
        'PROPER(TRIM(...)) scrubs messy spaces and fixes capitals in one shot!',
      ],
    },
    sam: {
      id: 'sam', name: 'Sam Wilson', short: 'CAP SAM', role: 'Lock Stone Lead • Earth-616',
      unit: 1, accent: '#DC2626', depth: '#7F1D1D', glow: '#F87171',
      crest: '★', img: 'assets/hero-sam-3d.jpg',
      voice: { pitch: 0.9, rate: 1.0 },
      quote: 'Lock that Tax cell with $E$1 so every row stays accurate!',
      lines: [
        'On your left! Never drag a Tax Rate cell without $ padlocks!',
        'DATEDIF counts exact flight days between two dates.',
      ],
    },
    thor: {
      id: 'thor', name: 'Thor', short: 'THOR', role: 'Thunder Analyst • Avengers',
      unit: 2, accent: '#1D4ED8', depth: '#1E3A8A', glow: '#93C5FD',
      crest: '⚡', img: null,
      voice: { pitch: 0.76, rate: 0.95 },
      quote: 'AVERAGE shares coins equally, and SORT(-1) puts the mightiest at #1!',
      lines: [
        'By Odin! AVERAGE finds the fair middle value across every crate!',
        'Use -1 in SORT to rank numbers from highest to lowest!',
      ],
    },
    loki: {
      id: 'loki', name: 'Loki', short: 'LOKI', role: 'Logic Stone Lead • TVA',
      unit: 3, accent: '#059669', depth: '#064E3B', glow: '#34D399',
      crest: 'L', img: null,
      voice: { pitch: 0.88, rate: 0.96 },
      quote: 'SUMIFS balances every timeline rule, and Goal Seek solves profit backward!',
      lines: [
        'In SUMIFS, always put the money column FIRST, then your rules!',
        'Someone used Latverian sorcery to fracture my TVA World Tree.',
      ],
    },
    shuri: {
      id: 'shuri', name: 'Shuri', short: 'SHURI', role: 'Pivot Stone Lead • Wakanda',
      unit: 5, accent: '#7C3AED', depth: '#4C1D95', glow: '#A78BFA',
      crest: 'W', img: null,
      voice: { pitch: 1.28, rate: 1.08 },
      quote: 'XLOOKUP looks left or right cleanly, and Profit Margin = (Rev - Cost) / Rev!',
      lines: [
        'XLOOKUP leaves old column-counting formulas in the dust!',
        'All 5 clues point to Reed’s old Latverian rival behind the Final Exam doors!',
      ],
    },
    cyclops: {
      id: 'cyclops', name: 'Cyclops', short: 'CYCLOPS', role: 'Seeker Stone Lead • Earth-10005',
      unit: 4, accent: '#E11D48', depth: '#881337', glow: '#FB7185',
      crest: 'X', img: null,
      voice: { pitch: 0.94, rate: 1.02 },
      quote: 'Lock onto Column 1 with VLOOKUP and always pass FALSE for exact match!',
      lines: [
        'VLOOKUP scans down Column 1 and slides right to grab the exact price.',
        'My visor spotted a brushed-steel faceplate directing the Earth-10005 rift!',
      ],
    },
    magneto: {
      id: 'magneto', name: 'Magneto', short: 'MAGNETO', role: 'Master of Pivots • Earth-10005',
      unit: 5, accent: '#991B1B', depth: '#450A0A', glow: '#F87171',
      crest: 'M', img: null,
      voice: { pitch: 0.68, rate: 0.9 },
      quote: 'Pull 10,000 scattered rows into clean magnetic Pivot Buckets in 1 drag!',
      lines: [
        'A Pivot Table groups thousands of rows without typing a single formula.',
        'Master the data, and you master every decision.',
      ],
    },
    yelena: {
      id: 'yelena', name: 'Yelena Belova', short: 'YELENA', role: 'Data Cleaner • Thunderbolts',
      unit: 1, accent: '#475569', depth: '#1E293B', glow: '#94A3B8',
      crest: 'Y', img: null,
      voice: { pitch: 1.18, rate: 1.04 },
      quote: 'Scrub messy underscores with SUBSTITUTE and scan sideways with HLOOKUP!',
      lines: [
        'Never fix 10,000 typos by hand — let SUBSTITUTE swap them in one click!',
        'HLOOKUP glides sideways across Row 1 and drops down to the answer.',
      ],
    },
    bucky: {
      id: 'bucky', name: 'Bucky Barnes', short: 'BUCKY', role: 'Duplicate Hunter • Thunderbolts',
      unit: 1, accent: '#334155', depth: '#0F172A', glow: '#94A3B8',
      crest: '★', img: null,
      voice: { pitch: 0.82, rate: 0.95 },
      quote: 'Use UNIQUE so every city is counted once without deleting raw data!',
      lines: [
        'COUNTA(UNIQUE(...)) gives you the exact number of distinct cities.',
        'Zero double-counts on my watch.',
      ],
    },
    shadow: {
      id: 'shadow', name: 'Mystery Boss ???', short: '???', role: 'Classified Final Exam Boss',
      unit: 'boss', accent: '#00B86B', depth: '#064E3B', glow: '#34D399',
      crest: '?', img: null,
      voice: { pitch: 0.68, rate: 0.9 },
      quote: 'Collect all 5 clues and open the Final Exam… if you dare!',
      lines: [
        'Emerald plasma, a green cloak, a steel faceplate… do you know who I am yet?',
        'Master all 5 Infinity Data Stones first. I await you in the Final Exam!',
      ],
    },
    doom: {
      id: 'doom', name: 'Doctor Doom', short: 'DOOM', role: 'Battleworld Final Exam Boss',
      unit: 'boss', accent: '#00B86B', depth: '#022C22', glow: '#34D399',
      crest: 'D', img: null,
      voice: { pitch: 0.64, rate: 0.86 },
      quote: 'At last, Richards! Face my 100-Mark Battleworld Final Exam!',
      lines: [
        'FOOLS! My 100-Mark Final Exam will stop you in your tracks!',
        'NOOO! How did you master XLOOKUP and Pivot Tables in two days?!',
      ],
    },
  };

  const UNIT_HERO = { 1: 'sam', 2: 'torch', 3: 'loki', 4: 'cyclops', 5: 'shuri', boss: 'doom' };

  const LESSON_HERO = {
    'u1-l1': 'reed',   'u1-l2': 'yelena', 'u1-l3': 'bucky', 'u1-l4': 'sue',
    'u2-l1': 'torch',  'u2-l2': 'torch',  'u2-l3': 'thor',  'u2-l4': 'sam',
    'u3-l1': 'loki',   'u3-l2': 'thor',   'u3-l3': 'sue',   'u3-l4': 'thing',
    'u4-l1': 'cyclops','u4-l2': 'yelena', 'u4-l3': 'shuri', 'u4-l4': 'reed',
    'u5-l1': 'magneto','u5-l2': 'shuri',  'u5-l3': 'thing', 'u5-l4': 'loki',
  };

  const DOOM_CLUES = [
    { unit: 1, finder: 'Sam Wilson', title: 'Clue #1: Earth-828 Emerald Plasma', text: 'Whoever tampered with Reed’s Earth-828 Incursion vault left crackling EMERALD PLASMA sparks!' },
    { unit: 2, finder: 'Human Torch', title: 'Clue #2: The Cloaked Rift-Crosser', text: 'As our ship crossed from Earth-828 to Earth-616, a heavy DARK GREEN CLOAK slipped off the bridge!' },
    { unit: 3, finder: 'Loki', title: 'Clue #3: Latverian Attack on the TVA', text: 'From my World Tree throne, I traced the timeline breach to sorcery and science from LATVERIA!' },
    { unit: 4, finder: 'Cyclops', title: 'Clue #4: The Iron Faceplate at Earth-10005', text: 'My visor locked onto a brushed-steel METAL FACEPLATE directing the Earth-10005 rift!' },
    { unit: 5, finder: 'Shuri', title: 'Clue #5: Reed’s Latverian Colleague', text: 'Green cloak, Latverian science, steel faceplate, targeting the TVA… Reed’s Earth-828 rival awaits in the Final Exam!' },
  ];

  const SQUAD_ORDER = ['reed', 'sam', 'sue', 'torch', 'thing', 'thor', 'loki', 'shuri', 'cyclops', 'magneto', 'yelena', 'bucky'];

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* 3D Sculpted Metallic Medallion / 3D Portrait Token (ZERO 2D SVG!) */
  function renderAvatar(id, opts = {}) {
    const h = HEROES[id] || HEROES.reed;
    const size = opts.size || 68;
    const mood = opts.mood || 'idle';
    const isPhoto = !!h.img;
    return `
      <div class="token-3d mood-${mood} hero-${h.id} ${isPhoto ? 'has-3d-img' : ''}"
           style="width:${size}px;height:${size}px;--tok-accent:${h.accent};--tok-depth:${h.depth};--tok-glow:${h.glow};"
           role="img" aria-label="${esc(h.name)}">
        <div class="token-3d-rim"></div>
        <div class="token-3d-face">
          ${isPhoto
            ? `<img src="${h.img}" alt="${esc(h.name)}" class="token-3d-photo" />`
            : `<span class="token-3d-crest">${esc(h.crest)}</span>
               <span class="token-3d-mini">${esc(h.short)}</span>`}
        </div>
        <div class="token-3d-shine"></div>
        ${mood === 'cheer' ? '<div class="token-3d-spark" aria-hidden="true">&#10022;</div>' : ''}
      </div>
    `;
  }

  /* 3D Pedestal Hero Figure Card for Story Cutscenes (ZERO 2D SVG!) */
  function renderFullBody(id, opts = {}) {
    const h = HEROES[id] || HEROES.reed;
    const mood = opts.mood || 'idle';
    return `
      <div class="pedestal-3d mood-${mood}" style="--tok-accent:${h.accent};--tok-depth:${h.depth};--tok-glow:${h.glow};">
        ${renderAvatar(h.id, { size: 92, mood })}
        <div class="pedestal-3d-base">
          <span>${esc(h.short)}</span>
        </div>
      </div>
    `;
  }

  function renderSquadStrip(activeId) {
    return `
      <div class="squad-strip-3d" aria-label="Multiverse Heroes">
        ${SQUAD_ORDER.map((id) => {
          const h = HEROES[id];
          const active = id === activeId ? 'active' : '';
          return `<span class="squad-pill-3d ${active}" style="--tok-accent:${h.accent};">${esc(h.short)}</span>`;
        }).join('')}
      </div>
    `;
  }

  function getHero(id) { return HEROES[id] || HEROES.reed; }
  function getHeroForUnit(unitNum) { return HEROES[UNIT_HERO[unitNum] || 'reed']; }
  function getHeroForLesson(lessonId) { return HEROES[LESSON_HERO[lessonId] || 'reed']; }

  global.HeroCast = {
    HEROES, UNIT_HERO, LESSON_HERO, DOOM_CLUES, SQUAD_ORDER,
    renderAvatar, renderFullBody, renderSquadStrip,
    getHero, getHeroForUnit, getHeroForLesson,
  };
})(typeof window !== 'undefined' ? window : globalThis);
