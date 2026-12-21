/* =========================================================
   js/heroCast.js
   AVENGERS: EXCEL INITIATIVE — Excel Academy
   12 Bespoke Comic-Book Characters (Portrait + Articulated Full-Body!)
   Main Guide: Director Nick Fury
   Heroes: Iron Man, Spider-Man, Doctor Strange, Hawkeye,
           Captain America, Hulk, Thor, Black Widow, Black Panther
   Secret Final Exam Boss: Doctor Doom
   Moods: 'idle' | 'cheer' | 'think'
   ========================================================= */

(function (global) {
  'use strict';

  const HEROES = {
    fury: {
      id: 'fury', name: 'Nick Fury', short: 'FURY', role: 'S.H.I.E.L.D. Director',
      unit: null, bgColor: '#1E2422', accent: '#00B86B',
      voice: { pitch: 0.78, rate: 0.98 },
      suit: { body: '#171A19', trim: '#2E3432', boot: '#111111', glove: '#1E2220', cape: '#171A19', emblem: 'fury' },
      quote: 'Focus, recruit! Every messed-up grid hides a clue to the Final Exam Boss.',
      lines: [
        'Listen up, recruit! Someone in a green cloak jammed our data. Follow the 5 clues!',
        'Click anywhere on the deck and I will patrol right over!',
        'One step at a time: Gadget, Formula, then HQ Console. Unmask the boss at the end!',
      ],
    },
    ironman: {
      id: 'ironman', name: 'Iron Man', short: 'IRON MAN', role: 'Lock Stone Lead',
      unit: 1, bgColor: '#FDE8E9', accent: '#E62429',
      voice: { pitch: 1.0, rate: 1.06 },
      suit: { body: '#E62429', trim: '#F7B917', boot: '#E62429', glove: '#F7B917', cape: null, emblem: 'arc' },
      quote: 'Lock that cell tight with $ signs — just like locking an arc reactor!',
      lines: [
        'Genius tip: add dollar signs to lock a cell before copying down!',
        'Jarvis found emerald green sparks on our vault — someone is hiding behind the Final Exam!',
        'Tap me again anytime you need a Stark-tech pep talk!',
      ],
    },
    spiderman: {
      id: 'spiderman', name: 'Spider-Man', short: 'SPIDEY', role: 'Slicer Stone Lead',
      unit: 2, bgColor: '#E6F0FD', accent: '#E62429',
      voice: { pitch: 1.32, rate: 1.12 },
      suit: { body: '#1B6CE5', trim: '#E62429', boot: '#E62429', glove: '#E62429', cape: null, emblem: 'spider' },
      quote: 'Web-snip text codes and swing through dates faster than a subway train!',
      lines: [
        'Thwip! RIGHT, LEFT, and CONCAT slice messy codes in a snap!',
        'Friendly neighborhood Excel tip: always start formulas with equals!',
        'Whoa, nice clicking! My spider-sense says you are getting awesome!',
      ],
    },
    strange: {
      id: 'strange', name: 'Doctor Strange', short: 'STRANGE', role: 'Logic Stone Lead',
      unit: 3, bgColor: '#FEF6DC', accent: '#BA8700',
      voice: { pitch: 0.86, rate: 0.96 },
      suit: { body: '#1B6CE5', trim: '#F7B917', boot: '#111111', glove: '#F0C8A0', cape: '#E62429', emblem: 'eye' },
      quote: 'Open a portal of logic with IF, SUMIFS, and IFERROR shields!',
      lines: [
        'I viewed 14 million spreadsheets — IFERROR saves every single one!',
        'The Eye of Agamotto sees true totals when you use SUMIFS.',
        'Order your IFS tiers from highest to lowest for pure logic magic!',
      ],
    },
    hawkeye: {
      id: 'hawkeye', name: 'Hawkeye', short: 'HAWKEYE', role: 'Seeker Stone Lead',
      unit: 4, bgColor: '#EFE6FD', accent: '#6B21A8',
      voice: { pitch: 0.95, rate: 1.04 },
      suit: { body: '#2B1948', trim: '#7C3AED', boot: '#111111', glove: '#6B21A8', cape: null, emblem: 'target' },
      quote: 'Never miss a row! Hit the exact match across 10,000 lines on the first shot.',
      lines: [
        'Bullseye! VLOOKUP scans down column one and slides right.',
        'Always lock in exact match so your arrow hits the right item!',
        'Ready to track down clues across any spreadsheet!',
      ],
    },
    cap: {
      id: 'cap', name: 'Captain America', short: 'CAP', role: 'Pivot Stone Lead',
      unit: 5, bgColor: '#E6F0FD', accent: '#1B6CE5',
      voice: { pitch: 0.88, rate: 0.98 },
      suit: { body: '#1B6CE5', trim: '#FFFFFF', boot: '#E62429', glove: '#E62429', cape: null, emblem: 'star' },
      quote: 'Assemble messy mission logs into one clean Pivot report, soldier!',
      lines: [
        'I can sort Pivot buckets all day! Keep those totals tidy!',
        'Teamwork beats Doctor Doom every time — drop rows into neat groups!',
        'Stand tall, recruit! You are doing an awesome job!',
      ],
    },
    hulk: {
      id: 'hulk', name: 'Hulk', short: 'HULK', role: 'Data Smasher',
      unit: 1, bgColor: '#E0F7EC', accent: '#00B86B',
      voice: { pitch: 0.62, rate: 0.86 },
      suit: { body: '#16A34A', trim: '#6B21A8', boot: '#16A34A', glove: '#16A34A', cape: null, emblem: 'hulk' },
      quote: 'HULK SMASH bad inputs, blank rows, and #DIV/0! crashes!',
      lines: [
        'HULK SMASH MESSY SPACES! TRIM makes text super clean!',
        'Who is Mystery Boss in green cloak?! Hulk ready to smash Final Exam!',
        'Good job puny smart hero! Keep smashing Excel missions!',
      ],
    },
    thor: {
      id: 'thor', name: 'Thor', short: 'THOR', role: 'Thunder Analyst',
      unit: 2, bgColor: '#FEF6DC', accent: '#1B6CE5',
      voice: { pitch: 0.76, rate: 0.95 },
      suit: { body: '#334155', trim: '#CBD5E1', boot: '#1E293B', glove: '#475569', cape: '#E62429', emblem: 'thunder' },
      quote: 'Bring the thunder with fair AVERAGE totals and bold tier rankings!',
      lines: [
        'By Odin! AVERAGE shares every coin fairly across all towers!',
        'Another victory! Bring me another spreadsheet!',
        'Strike clean formulas like a bolt of lightning!',
      ],
    },
    widow: {
      id: 'widow', name: 'Black Widow', short: 'WIDOW', role: 'Stealth Cleaner',
      unit: 1, bgColor: '#FDE8E9', accent: '#111111',
      voice: { pitch: 1.24, rate: 1.05 },
      suit: { body: '#17181C', trim: '#E62429', boot: '#111111', glove: '#17181C', cape: null, emblem: 'widow' },
      quote: 'Spot hidden underscores and track secret horizontal lookups with precision.',
      lines: [
        'Find and Replace cleans 1,000 sneaky typos in a single blink.',
        'HLOOKUP sweeps right across the top row like a stealth scan.',
        'Sharp eyes, rookie. That masked villain never saw us coming!',
      ],
    },
    panther: {
      id: 'panther', name: 'Black Panther', short: 'PANTHER', role: 'Vibranium Seeker',
      unit: 4, bgColor: '#ECE8F8', accent: '#5B21B6',
      voice: { pitch: 0.84, rate: 0.94 },
      suit: { body: '#1F232C', trim: '#A855F7', boot: '#111111', glove: '#1F232C', cape: null, emblem: 'panther' },
      quote: 'In Wakanda, our XLOOKUP tracks data left or right with silent speed.',
      lines: [
        'XLOOKUP looks left or right — no column counting ever needed.',
        'Combine AND rules like a Wakandan shield gate!',
        'Data forever! Keep training hard, young analyst.',
      ],
    },
    shadow: {
      id: 'shadow', name: 'Mystery Boss ???', short: '???', role: 'Classified Final Exam Boss',
      unit: 'boss', bgColor: '#16241E', accent: '#00B86B',
      voice: { pitch: 0.68, rate: 0.9 },
      suit: { body: '#0D1110', trim: '#00B86B', boot: '#0D1110', glove: '#1E2925', cape: '#0A6E41', emblem: 'shadow' },
      quote: 'Follow all 5 clues to the Final Exam… if you dare discover who I am!',
      lines: [
        'You found another clue… wait until you open the Final Exam doors!',
        'Emerald sparks, a green cloak, a metal mask… do you know my name yet?',
        'Master all 5 Data Stones first. I will be waiting in the 100-Mark Final Exam!',
      ],
    },
    doom: {
      id: 'doom', name: 'Doctor Doom', short: 'DOOM', role: 'Secret Final Exam Boss',
      unit: 'boss', bgColor: '#E0F7EC', accent: '#00B86B',
      voice: { pitch: 0.65, rate: 0.88 },
      suit: { body: '#0E7C47', trim: '#94A3B8', boot: '#475569', glove: '#94A3B8', cape: '#0A6E41', emblem: 'doom' },
      quote: 'Kneel before my Doom-Grid! No rookie can solve 100 marks!',
      lines: [
        'FOOLS! My messy CSV files will stop you in your tracks!',
        'Ha! Try locking my tax jar if you dare, little hero!',
        'NOOO! How did you learn XLOOKUP and Pivot Tables in two days?!',
      ],
    },
  };

  const UNIT_HERO = {
    1: 'ironman',
    2: 'spiderman',
    3: 'strange',
    4: 'hawkeye',
    5: 'cap',
    boss: 'doom',
  };

  const LESSON_HERO = {
    'u1-l1': 'ironman',
    'u1-l2': 'widow',
    'u1-l3': 'cap',
    'u1-l4': 'hulk',
    'u2-l1': 'spiderman',
    'u2-l2': 'spiderman',
    'u2-l3': 'thor',
    'u2-l4': 'cap',
    'u3-l1': 'strange',
    'u3-l2': 'thor',
    'u3-l3': 'panther',
    'u3-l4': 'hulk',
    'u4-l1': 'hawkeye',
    'u4-l2': 'widow',
    'u4-l3': 'panther',
    'u4-l4': 'ironman',
    'u5-l1': 'cap',
    'u5-l2': 'ironman',
    'u5-l3': 'hulk',
    'u5-l4': 'strange',
  };

  const DOOM_CLUES = [
    { unit: 1, finder: 'Iron Man', title: 'Clue #1: Emerald Sparks', text: 'Whoever jammed our Stark Tower tax vault left crackling EMERALD GREEN sparks behind…' },
    { unit: 2, finder: 'Spider-Man', title: 'Clue #2: The Green Cloak', text: 'My spider-sense spotted a heavy DARK GREEN CLOAK vanishing outside the Slicer Lab!' },
    { unit: 3, finder: 'Doctor Strange', title: 'Clue #3: Latverian Magic', text: 'Ancient sorcery mixed with tech from a kingdom called LATVERIA is scrambling our IF formulas…' },
    { unit: 4, finder: 'Hawkeye', title: 'Clue #4: The Iron Mask', text: 'My radar locked onto a shiny METAL FACEPLATE watching the Final Exam gates!' },
    { unit: 5, finder: 'Captain America', title: 'Clue #5: Final Warning', text: 'Green hood, Latverian magic, steel mask… Fury, the Final Exam Boss is waiting behind those doors!' },
  ];

  const SQUAD_ORDER = [
    'fury', 'ironman', 'spiderman', 'strange', 'hawkeye',
    'cap', 'hulk', 'thor', 'widow', 'panther',
  ];

  function sparkles(mood, color = '#F7B917') {
    if (mood !== 'cheer') return '';
    return `
      <g fill="${color}" stroke="#0D1110" stroke-width="1.6">
        <polygon points="16,20 19,26 26,27 20,31 22,38 16,34 10,38 12,31 6,27 13,26"/>
        <polygon points="103,18 105,23 111,24 106,27 108,32 103,29 98,32 100,27 95,24 101,23"/>
        <circle cx="96" cy="96" r="4"/>
        <circle cx="22" cy="92" r="3.5"/>
      </g>
    `;
  }

  function mouth(mood, color = '#FFFFFF', x = 60, y = 78, stroke = '#0D1110') {
    if (mood === 'cheer') {
      return `<path class="hw-mouth" d="M${x - 13},${y - 2} Q${x},${y + 13} ${x + 13},${y - 2} Z" fill="${color}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
    if (mood === 'think') {
      return `<path class="hw-mouth" d="M${x - 9},${y + 3} Q${x},${y - 1} ${x + 9},${y + 1}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
    }
    return `<path class="hw-mouth" d="M${x - 10},${y} Q${x},${y + 7} ${x + 10},${y}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
  }

  function buildHeadInner(id, mood) {
    switch (id) {
      case 'fury':
        return `
          <rect x="33" y="24" width="54" height="58" rx="26" fill="#7D4E34" stroke="#0D1110" stroke-width="3.2"/>
          <circle cx="32" cy="54" r="6" fill="#6E442D" stroke="#0D1110" stroke-width="2.8"/>
          <circle cx="88" cy="54" r="6" fill="#6E442D" stroke="#0D1110" stroke-width="2.8"/>
          <path d="M46,32 Q60,28 73,33" fill="none" stroke="#A67052" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
          <path d="M32,42 L88,60" stroke="#0D1110" stroke-width="4.5"/>
          <path d="M34,54 L54,36" stroke="#0D1110" stroke-width="4"/>
          <ellipse cx="47" cy="51" rx="11" ry="9" fill="#0D1110" stroke="#000000" stroke-width="2"/>
          <path d="M42,47 Q47,44 52,47" fill="none" stroke="#4B5563" stroke-width="2" stroke-linecap="round"/>
          <path d="M65,43 Q74,${mood === 'think' ? '37' : '40'} 81,43" fill="none" stroke="#0D1110" stroke-width="3.2" stroke-linecap="round"/>
          <ellipse cx="73" cy="51" rx="5.5" ry="${mood === 'cheer' ? '6' : '4.8'}" fill="#FFFFFF" stroke="#0D1110" stroke-width="2.2"/>
          <circle cx="73" cy="51.5" r="2.7" fill="#0D1110"/>
          <path d="M60,55 L58,64 Q61,66 64,63" fill="none" stroke="#4E2E1D" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M36,68 Q40,86 60,86 Q80,86 84,68 L79,68 Q75,78 60,79 Q45,78 41,68 Z" fill="#171A19" stroke="#0D1110" stroke-width="2.4"/>
          <path d="M47,68 Q60,64 73,68 L70,72 Q60,69 50,72 Z" fill="#171A19"/>
          ${mouth(mood, '#FFFFFF', 60, 74, '#E5E7EB')}
        `;

      case 'ironman':
        return `
          <path d="M30,48 C30,22 44,16 60,16 C76,16 90,22 90,48 L88,74 C86,86 74,93 60,93 C46,93 34,86 32,74 Z" fill="#E62429" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M40,28 L52,28 L55,36 L65,36 L68,28 L80,28 L84,54 L78,76 L70,84 L50,84 L42,76 L36,54 Z" fill="#F7B917" stroke="#0D1110" stroke-width="2.8" stroke-linejoin="round"/>
          <polygon points="41,49 55,51 54,${mood === 'cheer' ? '59' : '56'} 41,56" fill="#7DD3FC" stroke="#0D1110" stroke-width="2.4"/>
          <polygon points="79,49 65,51 66,${mood === 'cheer' ? '59' : '56'} 79,56" fill="#7DD3FC" stroke="#0D1110" stroke-width="2.4"/>
          <line x1="43" y1="53" x2="52" y2="54" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
          <line x1="77" y1="53" x2="68" y2="54" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
          <rect class="hw-mouth" x="49" y="72" width="22" height="${mood === 'cheer' ? '7' : '5'}" rx="2" fill="${mood === 'cheer' ? '#7DD3FC' : '#0D1110'}"/>
        `;

      case 'spiderman':
        return `
          <ellipse cx="60" cy="56" rx="30" ry="36" fill="#E62429" stroke="#0D1110" stroke-width="3.2"/>
          <g stroke="#0D1110" stroke-width="1.6" fill="none" opacity="0.85">
            <line x1="60" y1="20" x2="60" y2="92"/>
            <line x1="34" y1="44" x2="86" y2="68"/>
            <line x1="86" y1="44" x2="34" y2="68"/>
            <line x1="30" y1="58" x2="90" y2="58"/>
            <path d="M38,34 Q60,46 82,34"/>
            <path d="M33,71 Q60,60 87,71"/>
            <path d="M44,84 Q60,76 76,84"/>
          </g>
          <path d="M37,43 Q46,39 56,55 Q46,66 35,58 Q34,50 37,43 Z" fill="#FFFFFF" stroke="#0D1110" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M83,43 Q74,39 64,55 Q74,66 85,58 Q86,50 83,43 Z" fill="#FFFFFF" stroke="#0D1110" stroke-width="4.5" stroke-linejoin="round"/>
          <ellipse class="hw-mouth" cx="60" cy="76" rx="5" ry="2" fill="#0D1110" opacity="0.1"/>
        `;

      case 'strange':
        return `
          <rect x="36" y="28" width="48" height="54" rx="22" fill="#F0C8A0" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M33,48 C30,22 46,16 60,18 C74,16 90,22 87,48 L82,36 Q60,26 38,36 Z" fill="#1F242D" stroke="#0D1110" stroke-width="2.8"/>
          <path d="M33,46 L39,34 L42,46 Z" fill="#CBD5E1"/>
          <path d="M87,46 L81,34 L78,46 Z" fill="#CBD5E1"/>
          <path d="M43,46 Q49,42 55,46" fill="none" stroke="#0D1110" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M65,46 Q71,${mood === 'think' ? '40' : '42'} 77,46" fill="none" stroke="#0D1110" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="49" cy="53" r="3.4" fill="#0D1110"/>
          <circle cx="71" cy="53" r="3.4" fill="#0D1110"/>
          <path d="M51,69 Q60,66 69,69 L65,78 Q60,82 55,78 Z" fill="#1F242D"/>
          ${mouth(mood, '#FFFFFF', 60, 70, '#0D1110')}
        `;

      case 'hawkeye':
        return `
          <rect x="35" y="28" width="50" height="54" rx="23" fill="#F0C8A0" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M33,44 Q42,16 66,20 Q84,22 87,44 L80,35 Q60,28 40,36 Z" fill="#9A6B3E" stroke="#0D1110" stroke-width="2.8"/>
          <path d="M36,44 L84,44 L81,58 L64,56 L60,51 L56,56 L39,58 Z" fill="#6B21A8" stroke="#0D1110" stroke-width="2.8" stroke-linejoin="round"/>
          <line x1="42" y1="49" x2="54" y2="49" stroke="#E9D5FF" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="66" y1="49" x2="78" y2="49" stroke="#E9D5FF" stroke-width="2.5" stroke-linecap="round"/>
          ${mouth(mood, '#FFFFFF', 60, 69, '#0D1110')}
        `;

      case 'cap':
        return `
          <rect x="35" y="28" width="50" height="54" rx="23" fill="#F0C8A0" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M32,56 C29,24 44,16 60,16 C76,16 91,24 88,56 L80,56 L77,48 L43,48 L40,56 Z" fill="#1B6CE5" stroke="#0D1110" stroke-width="3.2" stroke-linejoin="round"/>
          <polygon points="60,21 69,41 64,41 62,36 58,36 56,41 51,41" fill="#FFFFFF" stroke="#0D1110" stroke-width="1.6"/>
          <polygon points="60,28 58.6,33 61.4,33" fill="#1B6CE5"/>
          <path d="M33,44 L23,36 L30,50 Z" fill="#FFFFFF" stroke="#0D1110" stroke-width="2"/>
          <path d="M87,44 L97,36 L90,50 Z" fill="#FFFFFF" stroke="#0D1110" stroke-width="2"/>
          <circle cx="49" cy="54" r="3.4" fill="#0D1110"/>
          <circle cx="71" cy="54" r="3.4" fill="#0D1110"/>
          <path d="M38,60 L44,82 L50,82 L44,58 Z" fill="#104AA3" stroke="#0D1110" stroke-width="2"/>
          <path d="M82,60 L76,82 L70,82 L76,58 Z" fill="#104AA3" stroke="#0D1110" stroke-width="2"/>
          ${mouth(mood, '#FFFFFF', 60, 69, '#0D1110')}
        `;

      case 'hulk':
        return `
          <rect x="28" y="26" width="64" height="62" rx="18" fill="#16A34A" stroke="#0D1110" stroke-width="3.4"/>
          <path d="M26,44 L22,26 L36,30 L42,16 L54,26 L64,14 L74,26 L86,18 L92,32 L98,28 L92,46 L82,38 L60,34 L38,38 Z" fill="#0D1110" stroke="#0D1110" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M38,48 L54,${mood === 'cheer' ? '46' : '52'}" stroke="#0D1110" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M82,48 L66,${mood === 'cheer' ? '46' : '52'}" stroke="#0D1110" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="46" cy="56" r="4" fill="#FFFFFF" stroke="#0D1110" stroke-width="2"/>
          <circle cx="46" cy="56" r="2" fill="#0D1110"/>
          <circle cx="74" cy="56" r="4" fill="#FFFFFF" stroke="#0D1110" stroke-width="2"/>
          <circle cx="74" cy="56" r="2" fill="#0D1110"/>
          ${mood === 'think'
            ? '<line class="hw-mouth" x1="46" y1="74" x2="74" y2="72" stroke="#0D1110" stroke-width="3.8" stroke-linecap="round"/>'
            : '<path class="hw-mouth" d="M41,70 Q60,84 79,70 Z" fill="#FFFFFF" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>'}
        `;

      case 'thor':
        return `
          <path d="M26,48 C24,20 42,14 60,14 C78,14 96,20 94,48 L96,86 L82,84 L82,42 L38,42 L38,84 L24,86 Z" fill="#F7B917" stroke="#0D1110" stroke-width="3"/>
          <rect x="37" y="34" width="46" height="48" rx="20" fill="#F0C8A0" stroke="#0D1110" stroke-width="3"/>
          <path d="M35,44 C35,24 46,18 60,18 C74,18 85,24 85,44 Z" fill="#CBD5E1" stroke="#0D1110" stroke-width="3"/>
          <polygon points="35,40 16,24 28,46" fill="#FFFFFF" stroke="#0D1110" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="85,40 104,24 92,46" fill="#FFFFFF" stroke="#0D1110" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="49" cy="54" r="3.4" fill="#1B6CE5"/>
          <circle cx="71" cy="54" r="3.4" fill="#1B6CE5"/>
          ${mouth(mood, '#FFFFFF', 60, 68, '#0D1110')}
        `;

      case 'widow':
        return `
          <path d="M26,56 C24,24 42,16 60,16 C78,16 96,24 94,56 C96,74 92,86 84,88 L36,88 C28,86 24,74 26,56 Z" fill="#C2410C" stroke="#0D1110" stroke-width="3.2"/>
          <rect x="38" y="32" width="44" height="50" rx="22" fill="#F5D0B5" stroke="#0D1110" stroke-width="3"/>
          <path d="M36,44 Q48,24 80,34 L82,42 Q64,36 42,46 Z" fill="#C2410C" stroke="#0D1110" stroke-width="2.4"/>
          <ellipse cx="49" cy="54" rx="4" ry="3.5" fill="#12A858" stroke="#0D1110" stroke-width="1.8"/>
          <ellipse cx="71" cy="54" rx="4" ry="3.5" fill="#12A858" stroke="#0D1110" stroke-width="1.8"/>
          <circle cx="49" cy="54" r="1.7" fill="#0D1110"/>
          <circle cx="71" cy="54" r="1.7" fill="#0D1110"/>
          ${mouth(mood, '#FFFFFF', 60, 68, '#0D1110')}
        `;

      case 'panther':
        return `
          <polygon points="34,38 30,14 48,26" fill="#17181C" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="86,38 90,14 72,26" fill="#17181C" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>
          <path d="M32,54 C30,28 44,22 60,22 C76,22 90,28 88,54 L82,78 Q60,92 38,78 Z" fill="#1F232C" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M60,24 L60,44 M46,32 L54,48 M74,32 L66,48 M42,72 L52,64 M78,72 L68,64" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
          <polygon points="40,51 55,54 53,59 42,57" fill="#FFFFFF" stroke="#A855F7" stroke-width="1.4"/>
          <polygon points="80,51 65,54 67,59 78,57" fill="#FFFFFF" stroke="#A855F7" stroke-width="1.4"/>
          <path class="hw-mouth" d="M51,71 Q60,76 69,71" fill="none" stroke="#A855F7" stroke-width="2.4" stroke-linecap="round"/>
        `;

      case 'shadow':
        return `
          <!-- Mysterious Hooded Silhouette -->
          <path d="M22,78 C18,32 34,12 60,12 C86,12 102,32 98,78 L92,90 L28,90 Z" fill="#0D1110" stroke="#00B86B" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M32,78 C30,38 42,22 60,22 C78,22 90,38 88,78 Z" fill="#16241E"/>
          <!-- Glowing Emerald Eye Slits -->
          <polygon points="41,49 55,52 53,56 41,55" fill="#00B86B"/>
          <polygon points="79,49 65,52 67,56 79,55" fill="#00B86B"/>
          <!-- Subtle Question-Mark Curve drawn with paths -->
          <path class="hw-mouth" d="M54,67 C54,62 66,62 66,67 C66,70 60,71 60,75" fill="none" stroke="#00B86B" stroke-width="3" stroke-linecap="round"/>
          <circle cx="60" cy="81" r="2.2" fill="#00B86B"/>
        `;

      case 'doom':
      default:
        return `
          <!-- Iconic Emerald Latverian Hood -->
          <path d="M22,78 C18,32 34,12 60,12 C86,12 102,32 98,78 L92,90 L28,90 Z" fill="#0E7C47" stroke="#0D1110" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M30,78 C28,38 40,22 60,22 C80,22 92,38 90,78 Z" fill="#0D1110"/>
          <!-- Brushed Steel Doom Mask -->
          <path d="M36,46 C36,30 46,26 60,26 C74,26 84,30 84,46 L82,74 L72,86 L48,86 L38,74 Z" fill="#CBD5E1" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>
          <path d="M39,40 L81,40" stroke="#94A3B8" stroke-width="2"/>
          <!-- Brow Armor Plate -->
          <path d="M38,43 L60,48 L82,43 L80,50 L60,55 L40,50 Z" fill="#94A3B8" stroke="#0D1110" stroke-width="2"/>
          <!-- Glowing Emerald Eye Slits -->
          <polygon points="41,51 56,53 54,58 41,57" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>
          <polygon points="79,51 64,53 66,58 79,57" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>
          <!-- Classic Doom Mask Grille Mouth -->
          <g class="hw-mouth">
            <rect x="46" y="66" width="28" height="14" rx="4" fill="#64748B" stroke="#0D1110" stroke-width="2.2"/>
            <line x1="51" y1="67" x2="51" y2="79" stroke="#0D1110" stroke-width="2"/>
            <line x1="57" y1="67" x2="57" y2="79" stroke="#0D1110" stroke-width="2"/>
            <line x1="63" y1="67" x2="63" y2="79" stroke="#0D1110" stroke-width="2"/>
            <line x1="69" y1="67" x2="69" y2="79" stroke="#0D1110" stroke-width="2"/>
          </g>
        `;
    }
  }

  function buildTorsoAccent(id) {
    switch (id) {
      case 'fury':
        return '<circle cx="69" cy="100" r="4.5" fill="#CBD5E1" stroke="#0D1110" stroke-width="1.6"/>';
      case 'ironman':
        return '<circle cx="60" cy="102" r="7" fill="#7DD3FC" stroke="#0D1110" stroke-width="2"/><circle cx="60" cy="102" r="3" fill="#FFFFFF"/>';
      case 'spiderman':
        return '<polygon points="46,88 60,118 74,88" fill="#E62429" stroke="#0D1110" stroke-width="2"/><circle cx="60" cy="101" r="4.5" fill="#0D1110"/>';
      case 'strange':
        return '<ellipse cx="60" cy="99" rx="8" ry="5.5" fill="#F7B917" stroke="#0D1110" stroke-width="2"/><circle cx="60" cy="99" r="2.8" fill="#00B86B"/>';
      case 'cap':
        return '<polygon points="60,94 62,100 68,100 63,104 65,110 60,106 55,110 57,104 52,100 58,100" fill="#FFFFFF" stroke="#0D1110" stroke-width="1.4"/>';
      case 'widow':
        return '<polygon points="55,95 65,95 60,102 65,109 55,109 60,102" fill="#E62429" stroke="#0D1110" stroke-width="1.4"/>';
      case 'panther':
        return '<path d="M44,90 Q60,104 76,90" fill="none" stroke="#CBD5E1" stroke-width="3.5" stroke-linecap="round"/>';
      case 'shadow':
        return '<circle cx="60" cy="100" r="6" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>';
      case 'doom':
        return '<circle cx="44" cy="91" r="5" fill="#F7B917" stroke="#0D1110" stroke-width="2"/><circle cx="76" cy="91" r="5" fill="#F7B917" stroke="#0D1110" stroke-width="2"/><line x1="49" y1="91" x2="71" y2="91" stroke="#F7B917" stroke-width="3"/>';
      default:
        return '<rect x="44" y="114" width="32" height="7" rx="3" fill="#F7B917" stroke="#0D1110" stroke-width="2"/>';
    }
  }

  function buildPortraitSvg(id, mood) {
    const h = HEROES[id] || HEROES.fury;
    const sp = sparkles(mood, id === 'doom' ? '#00B86B' : '#F7B917');
    return `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${h.name}">
        <rect width="120" height="120" fill="${h.bgColor}"/>
        <path d="M16,120 L26,88 L94,88 L104,120 Z" fill="${h.suit.body}" stroke="#0D1110" stroke-width="3.2"/>
        ${buildTorsoAccent(id).replace(/cy="10/g, 'cy="10').replace(/y="9/g, 'y="9')}
        ${buildHeadInner(id, mood)}
        ${sp}
      </svg>
    `;
  }

  function renderFullBody(heroId, opts = {}) {
    const h = HEROES[heroId] || HEROES.fury;
    const mood = opts.mood || 'idle';
    const facing = opts.facing === 'left' ? 'facing-left' : 'facing-right';
    const st = h.suit;
    const propRight = heroId === 'cap'
      ? '<circle cx="96" cy="108" r="14" fill="#E62429" stroke="#0D1110" stroke-width="2.6"/><circle cx="96" cy="108" r="9.5" fill="#FFFFFF" stroke="#0D1110" stroke-width="1.6"/><circle cx="96" cy="108" r="5.5" fill="#1B6CE5" stroke="#0D1110" stroke-width="1.4"/>'
      : (heroId === 'thor'
        ? '<rect x="86" y="88" width="18" height="12" rx="3" fill="#CBD5E1" stroke="#0D1110" stroke-width="2.2"/><line x1="95" y1="100" x2="95" y2="122" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>'
        : (heroId === 'doom'
          ? '<circle cx="96" cy="116" r="7" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>'
          : ''));

    return `
      <div class="hw-sprite ${facing}" aria-label="${h.name}">
        <svg viewBox="0 0 120 175" xmlns="http://www.w3.org/2000/svg">
          ${st.cape ? `<path class="hw-cape" d="M36,78 L16,158 L104,158 L84,78 Z" fill="${st.cape}" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>` : ''}
          <!-- Left Leg -->
          <g class="hw-leg-l">
            <rect x="44" y="122" width="14" height="34" rx="6" fill="${heroId === 'hulk' ? '#6B21A8' : st.body}" stroke="#0D1110" stroke-width="3"/>
            <rect x="41" y="148" width="21" height="14" rx="6" fill="${st.boot}" stroke="#0D1110" stroke-width="2.8"/>
          </g>
          <!-- Right Leg -->
          <g class="hw-leg-r">
            <rect x="62" y="122" width="14" height="34" rx="6" fill="${heroId === 'hulk' ? '#6B21A8' : st.body}" stroke="#0D1110" stroke-width="3"/>
            <rect x="59" y="148" width="21" height="14" rx="6" fill="${st.boot}" stroke="#0D1110" stroke-width="2.8"/>
          </g>
          <!-- Left Arm -->
          <g class="hw-arm-l">
            <rect x="24" y="84" width="15" height="34" rx="7" fill="${st.body}" stroke="#0D1110" stroke-width="3"/>
            <circle cx="31.5" cy="119" r="7.5" fill="${st.glove}" stroke="#0D1110" stroke-width="2.8"/>
          </g>
          <!-- Torso -->
          <g class="hw-torso">
            <path d="M36,84 L84,84 L80,126 L40,126 Z" fill="${st.body}" stroke="#0D1110" stroke-width="3.2" stroke-linejoin="round"/>
            ${buildTorsoAccent(heroId)}
            <rect x="39" y="119" width="42" height="8" rx="3" fill="${heroId === 'doom' ? '#0D1110' : st.trim}" stroke="#0D1110" stroke-width="2"/>
          </g>
          <!-- Right Arm -->
          <g class="hw-arm-r">
            <rect x="81" y="84" width="15" height="34" rx="7" fill="${st.body}" stroke="#0D1110" stroke-width="3"/>
            <circle cx="88.5" cy="119" r="7.5" fill="${st.glove}" stroke="#0D1110" stroke-width="2.8"/>
            ${propRight}
          </g>
          <!-- Articulated Comic Head -->
          <g class="hw-head" transform="translate(6, 4) scale(0.9)">
            ${buildHeadInner(heroId, mood)}
          </g>
        </svg>
      </div>
    `;
  }

  function getHeroForUnit(unitNum) {
    const id = UNIT_HERO[unitNum] || 'fury';
    return HEROES[id] || HEROES.fury;
  }

  function getHeroForLesson(lessonId) {
    const id = LESSON_HERO[lessonId] || 'fury';
    return HEROES[id] || HEROES.fury;
  }

  function renderAvatar(heroId, opts = {}) {
    const hero = HEROES[heroId] || HEROES.fury;
    const mood = opts.mood || 'idle';
    const size = opts.size || 72;
    return `<div class="hero-avatar-wrap hero-mood-${mood}" style="width:${size}px;height:${size}px;background:${hero.bgColor};" title="${hero.name} — ${hero.role}">${buildPortraitSvg(hero.id, mood)}</div>`;
  }

  function renderSquadStrip(activeHeroId) {
    return `
      <div class="squad-section">
        <div class="squad-lbl">Assemble the Squad &bull; Tap any Hero!</div>
        <div class="squad-strip">
          ${SQUAD_ORDER.map((id) => {
            const h = HEROES[id];
            const isAct = activeHeroId === id;
            const click = id === 'fury'
              ? `App.pokeBeep()`
              : `App.selectChapter(${typeof h.unit === 'number' ? h.unit : 1})`;
            return `
              <button class="squad-chip ${isAct ? 'active' : ''}" onclick="${click}" title="${h.name} — ${h.role}">
                ${renderAvatar(id, { size: 46, mood: isAct ? 'cheer' : 'idle' })}
                <span>${h.short}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  global.HeroCast = {
    HEROES,
    UNIT_HERO,
    LESSON_HERO,
    DOOM_CLUES,
    SQUAD_ORDER,
    getHeroForUnit,
    getHeroForLesson,
    renderAvatar,
    renderFullBody,
    renderSquadStrip,
  };
})(typeof window !== 'undefined' ? window : globalThis);
