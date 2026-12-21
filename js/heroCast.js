/* =========================================================
   js/heroCast.js
   AVENGERS: EXCEL INITIATIVE — 14-Character Canon Cast
   Orchestrator: Reed Richards (Mister Fantastic)
   Fantastic Four: Reed Richards, Sue Storm, Human Torch, The Thing
   Avengers: Sam Wilson (Cap), Thor, Loki, Shuri
   X-Men: Cyclops, Magneto
   Thunderbolts: Yelena Belova, Bucky Barnes
   Secret Final Exam Boss: Doctor Doom (hidden as 'shadow' until exam!)
   Moods: 'idle' | 'cheer' | 'think'
   ========================================================= */

(function (global) {
  'use strict';

  const HEROES = {
    reed: {
      id: 'reed', name: 'Reed Richards', short: 'REED', role: 'Mister Fantastic • Orchestrator',
      unit: null, bgColor: '#E6F0FD', accent: '#1B6CE5',
      voice: { pitch: 0.96, rate: 1.02 },
      suit: { body: '#1B6CE5', trim: '#FFFFFF', boot: '#FFFFFF', glove: '#FFFFFF', cape: null, emblem: 'f4' },
      quote: 'Every scrambled sheet in the multiverse has one logical formula — let us stretch our minds and solve it!',
      lines: [
        'Welcome! I am Reed Richards. Someone scrambled the multiverse spreadsheets — and we will fix every cell!',
        'Click anywhere on the deck and I will walk right over!',
        'Follow all 5 clues from our Fantastic Four, Avengers, X-Men, and Thunderbolts scouts!',
      ],
    },
    sue: {
      id: 'sue', name: 'Sue Storm', short: 'SUE', role: 'Invisible Woman • F4',
      unit: 1, bgColor: '#E0F7FF', accent: '#0284C7',
      voice: { pitch: 1.24, rate: 1.02 },
      suit: { body: '#1B6CE5', trim: '#FFFFFF', boot: '#FFFFFF', glove: '#FFFFFF', cape: null, emblem: 'f4force' },
      quote: 'Wrap your inputs in Data Validation force-fields so typos never get through!',
      lines: [
        'An invisible force-field stops bad numbers just like Data Validation!',
        'Combine AND rules so every single condition must pass to unlock the gate.',
        'Great focus, recruit — keep protecting our clean data!',
      ],
    },
    torch: {
      id: 'torch', name: 'Human Torch', short: 'TORCH', role: 'Slicer Stone Lead • F4',
      unit: 2, bgColor: '#FFF0E0', accent: '#EA580C',
      voice: { pitch: 1.28, rate: 1.12 },
      suit: { body: '#1B6CE5', trim: '#F97316', boot: '#F97316', glove: '#F97316', cape: null, emblem: 'f4flame' },
      quote: 'Flame on! Slice secret SKU codes and glue strings faster than a fireball!',
      lines: [
        'Flame on! RIGHT, LEFT, and CONCAT tear through messy codes in a flash!',
        'Always start Excel formulas with equals to light the spark!',
        'Whoa — I spotted a heavy dark green cloak flying past our lab!',
      ],
    },
    thing: {
      id: 'thing', name: 'The Thing', short: 'THING', role: 'Ben Grimm • F4',
      unit: 3, bgColor: '#FEF3E2', accent: '#D97706',
      voice: { pitch: 0.66, rate: 0.88 },
      suit: { body: '#D97706', trim: '#1B6CE5', boot: '#1B6CE5', glove: '#D97706', cape: null, emblem: 'thing' },
      quote: "It's clobberin' time for #DIV/0! crashes and messy text spaces!",
      lines: [
        "It's clobberin' time! Cushion risky math with IFERROR so dashboards stay solid!",
        'TRIM and PROPER polish messy exports until they shine like gold!',
        'Nice work, kid! Ben Grimm approves of that formula!',
      ],
    },
    sam: {
      id: 'sam', name: 'Sam Wilson', short: 'CAP SAM', role: 'Lock Stone Lead • Avengers',
      unit: 1, bgColor: '#E6F0FD', accent: '#E62429',
      voice: { pitch: 0.9, rate: 1.0 },
      suit: { body: '#1B6CE5', trim: '#FFFFFF', boot: '#E62429', glove: '#E62429', cape: null, emblem: 'star' },
      quote: 'Lock that reference tight with $ signs and keep every row soaring in formation!',
      lines: [
        'On your left! Never drag a Tax Rate cell without $ padlocks!',
        'Date subtraction works fast — End minus Start equals flight days.',
        'Ready to lead Chapter 1 straight into the vault!',
      ],
    },
    thor: {
      id: 'thor', name: 'Thor', short: 'THOR', role: 'Thunder Analyst • Avengers',
      unit: 2, bgColor: '#FEF6DC', accent: '#1B6CE5',
      voice: { pitch: 0.76, rate: 0.95 },
      suit: { body: '#334155', trim: '#CBD5E1', boot: '#1E293B', glove: '#475569', cape: '#E62429', emblem: 'thunder' },
      quote: 'Bring the thunder with fair AVERAGE totals and bold IFS tier rankings!',
      lines: [
        'By Odin! AVERAGE shares coins fairly across every tower!',
        'Rank your IFS rules from highest to lowest like thunderbolts!',
        'Another triumph! Bring me another spreadsheet!',
      ],
    },
    loki: {
      id: 'loki', name: 'Loki', short: 'LOKI', role: 'Logic Stone Lead • TVA',
      unit: 3, bgColor: '#E0F7EC', accent: '#0A6E41',
      voice: { pitch: 0.88, rate: 0.96 },
      suit: { body: '#0A6E41', trim: '#F7B917', boot: '#0D1110', glove: '#0A6E41', cape: '#0E7C47', emblem: 'loki' },
      quote: 'For all timelines, always! Guide the branching Loom with SUMIFS and Goal Seek!',
      lines: [
        'I hold the multiverse timelines together — SUMIFS keeps every branch balanced!',
        'Goal Seek bends numbers backward until your target profit arrives.',
        'My TVA Loom detected Latverian sorcery scrambling our files… curious.',
      ],
    },
    shuri: {
      id: 'shuri', name: 'Shuri', short: 'SHURI', role: 'Pivot Stone Lead • Wakanda',
      unit: 5, bgColor: '#ECE8F8', accent: '#7C3AED',
      voice: { pitch: 1.28, rate: 1.08 },
      suit: { body: '#1F232C', trim: '#F7B917', boot: '#111111', glove: '#1F232C', cape: null, emblem: 'panther' },
      quote: 'In Wakanda, our XLOOKUP tracks data left or right and calculates true Profit Margin %!',
      lines: [
        'XLOOKUP leaves old column-counting formulas in the dust!',
        'Always compute Profit Margin % as Profit divided by Revenue.',
        'Wakanda tech meets Excel mastery — you are unstoppable!',
      ],
    },
    cyclops: {
      id: 'cyclops', name: 'Cyclops', short: 'CYCLOPS', role: 'Seeker Stone Lead • X-Men',
      unit: 4, bgColor: '#FDE8E9', accent: '#E62429',
      voice: { pitch: 0.94, rate: 1.02 },
      suit: { body: '#1B6CE5', trim: '#F7B917', boot: '#F7B917', glove: '#F7B917', cape: null, emblem: 'xmen' },
      quote: 'Keep your optic visor locked on Column 1 — VLOOKUP hits the exact match every time!',
      lines: [
        'Focus! VLOOKUP scans down column one and slides right to your value.',
        'Always pass exact match so you never grab the wrong row.',
        'My visor spotted a shiny steel faceplate near the Final Exam gates!',
      ],
    },
    magneto: {
      id: 'magneto', name: 'Magneto', short: 'MAGNETO', role: 'Master of Pivots • X-Men',
      unit: 5, bgColor: '#FDE8E9', accent: '#991B1B',
      voice: { pitch: 0.68, rate: 0.9 },
      suit: { body: '#991B1B', trim: '#6B21A8', boot: '#6B21A8', glove: '#6B21A8', cape: '#6B21A8', emblem: 'magneto' },
      quote: 'Pull 10,000 scattered rows together effortlessly into clean magnetic Pivot Buckets!',
      lines: [
        'Watch how one Pivot Table magnetizes thousands of rows into clarity!',
        'Master the data, and you master every decision in the room.',
        'Impressive precision, young recruit.',
      ],
    },
    yelena: {
      id: 'yelena', name: 'Yelena Belova', short: 'YELENA', role: 'Data Cleaner • Thunderbolts',
      unit: 1, bgColor: '#F4F4F5', accent: '#E62429',
      voice: { pitch: 1.18, rate: 1.04 },
      suit: { body: '#F4F4F5', trim: '#171A19', boot: '#171A19', glove: '#171A19', cape: null, emblem: 'yelena' },
      quote: 'Cool vest, clean data. Scrub messy underscores and run HLOOKUP like a pro.',
      lines: [
        'This vest has so many pockets — just like Find & Replace fixes so many typos!',
        'HLOOKUP glides across Row 1 horizontally and drops down cleanly.',
        'You are crushing this mission, seriously.',
      ],
    },
    bucky: {
      id: 'bucky', name: 'Bucky Barnes', short: 'BUCKY', role: 'Duplicate Hunter • Thunderbolts',
      unit: 1, bgColor: '#E2E8F0', accent: '#475569',
      voice: { pitch: 0.82, rate: 0.95 },
      suit: { body: '#1E293B', trim: '#CBD5E1', boot: '#0D1110', glove: '#94A3B8', cape: null, emblem: 'bucky' },
      quote: 'One shot, zero duplicate rows. Keep every city and order counted exactly once.',
      lines: [
        'Remove Duplicates keeps your summary numbers rock-solid.',
        'Stay sharp — that masked hacker left tracks in every unit.',
        'Good work. Move out to the next mission.',
      ],
    },
    shadow: {
      id: 'shadow', name: 'Mystery Boss ???', short: '???', role: 'Classified Final Exam Boss',
      unit: 'boss', bgColor: '#16241E', accent: '#00B86B',
      voice: { pitch: 0.68, rate: 0.9 },
      suit: { body: '#0D1110', trim: '#00B86B', boot: '#0D1110', glove: '#1E2925', cape: '#0A6E41', emblem: 'shadow' },
      quote: 'Follow all 5 clues to the Final Exam… if you dare face Reed Richards’ greatest rival!',
      lines: [
        'You found another clue… wait until you open the Final Exam doors!',
        'Emerald sparks, a green cloak, a metal mask… do you know my name yet?',
        'Master all 5 Data Stones first. I will be waiting in the 100-Mark Final Exam!',
      ],
    },
    doom: {
      id: 'doom', name: 'Doctor Doom', short: 'DOOM', role: 'Secret Final Exam Boss',
      unit: 'boss', bgColor: '#E0F7EC', accent: '#00B86B',
      voice: { pitch: 0.64, rate: 0.86 },
      suit: { body: '#0E7C47', trim: '#94A3B8', boot: '#475569', glove: '#94A3B8', cape: '#0A6E41', emblem: 'doom' },
      quote: 'At last, Richards! Face my 100-Mark Final Exam — if you dare!',
      lines: [
        'FOOLS! My messy CSV files will stop you in your tracks!',
        'Richards thinks Excel can defeat Latverian genius? Prove it!',
        'NOOO! How did you learn XLOOKUP and Pivot Tables in two days?!',
      ],
    },
  };

  const UNIT_HERO = {
    1: 'sam',
    2: 'torch',
    3: 'loki',
    4: 'cyclops',
    5: 'shuri',
    boss: 'doom',
  };

  const LESSON_HERO = {
    'u1-l1': 'reed',
    'u1-l2': 'yelena',
    'u1-l3': 'bucky',
    'u1-l4': 'sue',
    'u2-l1': 'torch',
    'u2-l2': 'torch',
    'u2-l3': 'thor',
    'u2-l4': 'sam',
    'u3-l1': 'loki',
    'u3-l2': 'thor',
    'u3-l3': 'sue',
    'u3-l4': 'thing',
    'u4-l1': 'cyclops',
    'u4-l2': 'yelena',
    'u4-l3': 'shuri',
    'u4-l4': 'reed',
    'u5-l1': 'magneto',
    'u5-l2': 'shuri',
    'u5-l3': 'thing',
    'u5-l4': 'loki',
  };

  const DOOM_CLUES = [
    { unit: 1, finder: 'Sam Wilson', title: 'Clue #1: Earth-828 Emerald Plasma', text: 'When the sky tore open over Earth-828, whoever tampered with Reed’s Incursion vault left crackling EMERALD PLASMA sparks!' },
    { unit: 2, finder: 'Human Torch', title: 'Clue #2: The Cloaked Rift-Crosser', text: 'Flame-on alert! As our ship crossed from Earth-828 to Earth-616, I saw a heavy DARK GREEN CLOAK slip out of the bridge!' },
    { unit: 3, finder: 'Loki', title: 'Clue #3: Latverian Attack on the TVA', text: 'From my World Tree throne, I traced the timeline breach straight to sorcery and science from LATVERIA!' },
    { unit: 4, finder: 'Cyclops', title: 'Clue #4: The Iron Faceplate at Earth-10005', text: 'Earth-10005 is colliding with Earth-616 — and my visor locked onto a brushed-steel METAL FACEPLATE directing the rift!' },
    { unit: 5, finder: 'Shuri', title: 'Clue #5: Reed’s Latverian Colleague', text: 'Green cloak, Latverian science, steel faceplate, targeting the TVA… Reed, your old Earth-828 colleague is trying to stitch a new world behind the Final Exam doors!' },
  ];

  const SQUAD_ORDER = [
    'reed', 'sue', 'torch', 'thing',
    'sam', 'thor', 'loki', 'shuri',
    'cyclops', 'magneto', 'yelena', 'bucky',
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

  function mouth(mood, color = '#FFFFFF', x = 60, y = 70, stroke = '#0D1110') {
    if (mood === 'cheer') {
      return `<path class="hw-mouth" d="M${x - 12},${y - 2} Q${x},${y + 12} ${x + 12},${y - 2} Z" fill="${color}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
    if (mood === 'think') {
      return `<path class="hw-mouth" d="M${x - 9},${y + 3} Q${x},${y - 1} ${x + 9},${y + 1}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
    }
    return `<path class="hw-mouth" d="M${x - 10},${y} Q${x},${y + 7} ${x + 10},${y}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
  }

  function buildHeadInner(id, mood) {
    switch (id) {
      case 'reed':
        return `
          <rect x="35" y="26" width="50" height="56" rx="23" fill="#E8BE9E" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M33,46 C31,20 46,15 60,17 C74,15 89,20 87,46 L82,34 Q60,25 38,34 Z" fill="#3E2723" stroke="#0D1110" stroke-width="2.8"/>
          <path d="M33,46 L40,35 L42,48 Z" fill="#E2E8F0"/>
          <path d="M87,46 L80,35 L78,48 Z" fill="#E2E8F0"/>
          <path d="M43,45 Q49,41 55,45" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M65,45 Q71,${mood === 'think' ? '39' : '41'} 77,45" fill="none" stroke="#3E2723" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="49" cy="52" r="3.4" fill="#0D1110"/>
          <circle cx="71" cy="52" r="3.4" fill="#0D1110"/>
          <path d="M48,69 Q60,64 72,69 L70,76 Q60,81 50,76 Z" fill="#3E2723" opacity="0.28"/>
          ${mouth(mood, '#FFFFFF', 60, 69, '#0D1110')}
        `;

      case 'sue':
        return `
          <path d="M26,56 C24,22 42,14 60,14 C78,14 96,22 94,56 C96,74 92,86 84,88 L36,88 C28,86 24,74 26,56 Z" fill="#F7C948" stroke="#0D1110" stroke-width="3.2"/>
          <rect x="38" y="30" width="44" height="50" rx="22" fill="#F5D0B5" stroke="#0D1110" stroke-width="3"/>
          <path d="M36,44 Q52,22 82,36 L80,44 Q62,32 42,46 Z" fill="#F7C948" stroke="#0D1110" stroke-width="2.2"/>
          <circle cx="49" cy="53" r="3.6" fill="#0284C7" stroke="#0D1110" stroke-width="1.4"/>
          <circle cx="71" cy="53" r="3.6" fill="#0284C7" stroke="#0D1110" stroke-width="1.4"/>
          ${mouth(mood, '#FFFFFF', 60, 67, '#0D1110')}
        `;

      case 'torch':
        return `
          <path d="M28,48 L22,22 L38,30 L48,10 L58,26 L68,8 L76,28 L90,14 L88,36 L98,32 L90,52 Z" fill="#F97316" stroke="#0D1110" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M38,40 L48,22 L58,34 L68,20 L78,38 Z" fill="#FDE047"/>
          <rect x="36" y="32" width="48" height="50" rx="22" fill="#F0C8A0" stroke="#0D1110" stroke-width="3.2"/>
          <circle cx="49" cy="53" r="3.5" fill="#1B6CE5" stroke="#0D1110" stroke-width="1.2"/>
          <circle cx="71" cy="53" r="3.5" fill="#1B6CE5" stroke="#0D1110" stroke-width="1.2"/>
          ${mouth(mood, '#FFFFFF', 60, 68, '#0D1110')}
        `;

      case 'thing':
        return `
          <rect x="28" y="24" width="64" height="62" rx="18" fill="#E67E22" stroke="#0D1110" stroke-width="3.4"/>
          <path d="M30,44 L50,48 L60,40 L70,48 L90,44 L90,34 L30,34 Z" fill="#D35400" stroke="#0D1110" stroke-width="2.4"/>
          <g stroke="#9A3412" stroke-width="2" fill="none" stroke-linecap="round">
            <path d="M34,62 L46,66"/>
            <path d="M86,62 L74,66"/>
            <path d="M52,26 L56,36"/>
            <path d="M72,26 L68,36"/>
          </g>
          <circle cx="47" cy="54" r="4" fill="#FFFFFF" stroke="#0D1110" stroke-width="2"/>
          <circle cx="47" cy="54" r="2" fill="#1B6CE5"/>
          <circle cx="73" cy="54" r="4" fill="#FFFFFF" stroke="#0D1110" stroke-width="2"/>
          <circle cx="73" cy="54" r="2" fill="#1B6CE5"/>
          ${mouth(mood, '#FFFFFF', 60, 72, '#0D1110')}
        `;

      case 'sam':
        return `
          <rect x="34" y="26" width="52" height="56" rx="25" fill="#7D4E34" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M32,48 C30,22 45,16 60,16 C75,16 90,22 88,48 L80,44 L76,34 L44,34 L40,44 Z" fill="#1B6CE5" stroke="#0D1110" stroke-width="3"/>
          <polygon points="60,21 67,36 62,36 60,31 58,36 53,36" fill="#FFFFFF"/>
          <!-- Iconic Sam Wilson Red Visor Goggles -->
          <path d="M37,45 L83,45 L80,57 L64,56 L60,52 L56,56 L40,57 Z" fill="#E62429" stroke="#0D1110" stroke-width="2.6" stroke-linejoin="round"/>
          <line x1="42" y1="50" x2="54" y2="50" stroke="#FECACA" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="66" y1="50" x2="78" y2="50" stroke="#FECACA" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M38,65 Q44,82 60,82 Q76,82 82,65 L78,66 Q72,76 60,76 Q48,76 42,66 Z" fill="#171A19"/>
          ${mouth(mood, '#FFFFFF', 60, 70, '#0D1110')}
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

      case 'loki':
        return `
          <path d="M36,44 C20,38 14,18 24,6 C24,20 34,30 44,32 Z" fill="#F7B917" stroke="#0D1110" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M84,44 C100,38 106,18 96,6 C96,20 86,30 76,32 Z" fill="#F7B917" stroke="#0D1110" stroke-width="2.8" stroke-linejoin="round"/>
          <path d="M30,48 C28,24 42,20 60,20 C78,20 92,24 90,48 L92,84 L82,82 L82,42 L38,42 L38,82 L28,84 Z" fill="#0D1110" stroke="#0D1110" stroke-width="2.8"/>
          <rect x="37" y="34" width="46" height="48" rx="21" fill="#F5D0B5" stroke="#0D1110" stroke-width="3"/>
          <path d="M37,38 Q60,22 83,38 L79,44 L60,36 L41,44 Z" fill="#F7B917" stroke="#0D1110" stroke-width="2.2"/>
          <circle cx="49" cy="53" r="3.4" fill="#0A6E41"/>
          <circle cx="71" cy="53" r="3.4" fill="#0A6E41"/>
          ${mouth(mood, '#FFFFFF', 60, 68, '#0D1110')}
        `;

      case 'shuri':
        return `
          <polygon points="34,38 30,14 48,26" fill="#17181C" stroke="#F7B917" stroke-width="2.6" stroke-linejoin="round"/>
          <polygon points="86,38 90,14 72,26" fill="#17181C" stroke="#F7B917" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M32,54 C30,28 44,22 60,22 C76,22 90,28 88,54 L82,78 Q60,92 38,78 Z" fill="#1F232C" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M60,24 L60,44 M46,32 L54,48 M74,32 L66,48" stroke="#F7B917" stroke-width="2.2" stroke-linecap="round"/>
          <polygon points="40,51 55,54 53,59 42,57" fill="#FFFFFF" stroke="#F7B917" stroke-width="1.4"/>
          <polygon points="80,51 65,54 67,59 78,57" fill="#FFFFFF" stroke="#F7B917" stroke-width="1.4"/>
          <path class="hw-mouth" d="M51,71 Q60,76 69,71" fill="none" stroke="#F7B917" stroke-width="2.4" stroke-linecap="round"/>
        `;

      case 'cyclops':
        return `
          <path d="M34,46 L34,26 C34,18 46,16 60,16 C74,16 86,18 86,26 L86,46 Z" fill="#1B6CE5" stroke="#0D1110" stroke-width="3"/>
          <path d="M34,30 Q48,14 74,20 Q84,22 86,34 L76,28 Q58,24 40,32 Z" fill="#7C4A22" stroke="#0D1110" stroke-width="2.4"/>
          <rect x="35" y="34" width="50" height="50" rx="23" fill="#F0C8A0" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M35,34 L85,34 L85,48 L35,48 Z" fill="#1B6CE5" stroke="#0D1110" stroke-width="2.4"/>
          <!-- Iconic Ruby-Quartz Optic Visor -->
          <rect x="34" y="42" width="52" height="14" rx="5" fill="#F7B917" stroke="#0D1110" stroke-width="2.6"/>
          <rect x="38" y="45" width="44" height="8" rx="3" fill="#E62429"/>
          <line x1="42" y1="49" x2="78" y2="49" stroke="#FECACA" stroke-width="2" stroke-linecap="round"/>
          ${mouth(mood, '#FFFFFF', 60, 70, '#0D1110')}
        `;

      case 'magneto':
        return `
          <rect x="36" y="30" width="48" height="52" rx="22" fill="#E8BE9E" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M28,60 C24,22 42,14 60,14 C78,14 96,22 92,60 L82,58 L78,42 L60,48 L42,42 L38,58 Z" fill="#991B1B" stroke="#0D1110" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M40,42 L60,48 L80,42 L78,34 L60,40 L42,34 Z" fill="#6B21A8" stroke="#0D1110" stroke-width="2"/>
          <path d="M44,53 L55,55" stroke="#0D1110" stroke-width="3" stroke-linecap="round"/>
          <path d="M76,53 L65,55" stroke="#0D1110" stroke-width="3" stroke-linecap="round"/>
          <circle cx="49" cy="59" r="3" fill="#0D1110"/>
          <circle cx="71" cy="59" r="3" fill="#0D1110"/>
          ${mouth(mood, '#FFFFFF', 60, 72, '#0D1110')}
        `;

      case 'yelena':
        return `
          <path d="M28,54 C26,22 42,14 60,14 C78,14 94,22 92,54 L94,82 L82,84 L82,42 L38,42 L38,84 L26,82 Z" fill="#FDE68A" stroke="#0D1110" stroke-width="3.2"/>
          <rect x="38" y="30" width="44" height="50" rx="22" fill="#F5D0B5" stroke="#0D1110" stroke-width="3"/>
          <path d="M36,44 Q52,22 82,36 L80,42 Q62,32 40,46 Z" fill="#FDE68A" stroke="#0D1110" stroke-width="2.2"/>
          <circle cx="49" cy="53" r="3.4" fill="#0B7A3E"/>
          <circle cx="71" cy="53" r="3.4" fill="#0B7A3E"/>
          ${mouth(mood, '#FFFFFF', 60, 68, '#0D1110')}
        `;

      case 'bucky':
        return `
          <path d="M30,52 C26,22 42,14 60,14 C78,14 94,22 90,52 L90,74 L80,72 L80,38 L40,38 L40,72 L30,74 Z" fill="#1F242D" stroke="#0D1110" stroke-width="3.2"/>
          <rect x="36" y="30" width="48" height="52" rx="22" fill="#E8BE9E" stroke="#0D1110" stroke-width="3.2"/>
          <path d="M36,40 Q52,24 84,36 L82,44 Q60,34 40,44 Z" fill="#1F242D"/>
          <circle cx="49" cy="52" r="3.4" fill="#0D1110"/>
          <circle cx="71" cy="52" r="3.4" fill="#0D1110"/>
          <path d="M40,66 Q45,82 60,82 Q75,82 80,66 L76,68 Q71,76 60,76 Q49,76 44,68 Z" fill="#374151" opacity="0.5"/>
          ${mouth(mood, '#FFFFFF', 60, 69, '#0D1110')}
        `;

      case 'shadow':
        return `
          <path d="M22,78 C18,32 34,12 60,12 C86,12 102,32 98,78 L92,90 L28,90 Z" fill="#0D1110" stroke="#00B86B" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M32,78 C30,38 42,22 60,22 C78,22 90,38 88,78 Z" fill="#16241E"/>
          <polygon points="41,49 55,52 53,56 41,55" fill="#00B86B"/>
          <polygon points="79,49 65,52 67,56 79,55" fill="#00B86B"/>
          <path class="hw-mouth" d="M54,67 C54,62 66,62 66,67 C66,70 60,71 60,75" fill="none" stroke="#00B86B" stroke-width="3" stroke-linecap="round"/>
          <circle cx="60" cy="81" r="2.2" fill="#00B86B"/>
        `;

      case 'doom':
      default:
        return `
          <path d="M22,78 C18,32 34,12 60,12 C86,12 102,32 98,78 L92,90 L28,90 Z" fill="#0E7C47" stroke="#0D1110" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M30,78 C28,38 40,22 60,22 C80,22 92,38 90,78 Z" fill="#0D1110"/>
          <path d="M36,46 C36,30 46,26 60,26 C74,26 84,30 84,46 L82,74 L72,86 L48,86 L38,74 Z" fill="#CBD5E1" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>
          <path d="M38,43 L60,48 L82,43 L80,50 L60,55 L40,50 Z" fill="#94A3B8" stroke="#0D1110" stroke-width="2"/>
          <polygon points="41,51 56,53 54,58 41,57" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>
          <polygon points="79,51 64,53 66,58 79,57" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>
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
      case 'reed':
      case 'sue':
      case 'torch':
        return '<circle cx="60" cy="102" r="9.5" fill="#FFFFFF" stroke="#0D1110" stroke-width="2.2"/><path d="M62,96 L56,104 L64,104 M62,96 L62,109" fill="none" stroke="#1B6CE5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
      case 'sam':
        return '<polygon points="60,94 62,100 68,100 63,104 65,110 60,106 55,110 57,104 52,100 58,100" fill="#FFFFFF" stroke="#0D1110" stroke-width="1.4"/>';
      case 'loki':
        return '<polygon points="52,92 68,92 60,112" fill="#F7B917" stroke="#0D1110" stroke-width="2"/>';
      case 'shuri':
        return '<path d="M44,90 Q60,104 76,90" fill="none" stroke="#F7B917" stroke-width="3.6" stroke-linecap="round"/>';
      case 'cyclops':
        return '<circle cx="60" cy="102" r="7" fill="#F7B917" stroke="#0D1110" stroke-width="2"/><path d="M56,98 L64,106 M64,98 L56,106" stroke="#E62429" stroke-width="2.4"/>';
      case 'yelena':
        return '<rect x="46" y="92" width="10" height="14" rx="2" fill="#171A19"/><rect x="64" y="92" width="10" height="14" rx="2" fill="#171A19"/>';
      case 'bucky':
        return '<polygon points="36,88 46,88 42,108 36,108" fill="#94A3B8" stroke="#0D1110" stroke-width="1.6"/>';
      case 'shadow':
        return '<circle cx="60" cy="100" r="6" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>';
      case 'doom':
        return '<circle cx="44" cy="91" r="5" fill="#F7B917" stroke="#0D1110" stroke-width="2"/><circle cx="76" cy="91" r="5" fill="#F7B917" stroke="#0D1110" stroke-width="2"/><line x1="49" y1="91" x2="71" y2="91" stroke="#F7B917" stroke-width="3"/>';
      default:
        return '<rect x="44" y="114" width="32" height="7" rx="3" fill="#F7B917" stroke="#0D1110" stroke-width="2"/>';
    }
  }

  function buildPortraitSvg(id, mood) {
    const h = HEROES[id] || HEROES.reed;
    const sp = sparkles(mood, id === 'doom' ? '#00B86B' : '#F7B917');
    return `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${h.name}">
        <rect width="120" height="120" fill="${h.bgColor}"/>
        <path d="M16,120 L26,88 L94,88 L104,120 Z" fill="${h.suit.body}" stroke="#0D1110" stroke-width="3.2"/>
        ${buildTorsoAccent(id)}
        ${buildHeadInner(id, mood)}
        ${sp}
      </svg>
    `;
  }

  function renderFullBody(heroId, opts = {}) {
    const h = HEROES[heroId] || HEROES.reed;
    const mood = opts.mood || 'idle';
    const facing = opts.facing === 'left' ? 'facing-left' : 'facing-right';
    const st = h.suit;
    const propRight = heroId === 'sam'
      ? '<circle cx="96" cy="108" r="14" fill="#E62429" stroke="#0D1110" stroke-width="2.6"/><circle cx="96" cy="108" r="9.5" fill="#FFFFFF" stroke="#0D1110" stroke-width="1.6"/><circle cx="96" cy="108" r="5.5" fill="#1B6CE5" stroke="#0D1110" stroke-width="1.4"/>'
      : (heroId === 'thor'
        ? '<rect x="86" y="88" width="18" height="12" rx="3" fill="#CBD5E1" stroke="#0D1110" stroke-width="2.2"/><line x1="95" y1="100" x2="95" y2="122" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>'
        : (heroId === 'doom'
          ? '<circle cx="96" cy="116" r="7" fill="#00B86B" stroke="#0D1110" stroke-width="2"/>'
          : (heroId === 'torch' ? '<circle cx="94" cy="116" r="7" fill="#F97316" stroke="#FDE047" stroke-width="2"/>' : '')));

    return `
      <div class="hw-sprite ${facing}" aria-label="${h.name}">
        <svg viewBox="0 0 120 175" xmlns="http://www.w3.org/2000/svg">
          ${st.cape ? `<path class="hw-cape" d="M36,78 L16,158 L104,158 L84,78 Z" fill="${st.cape}" stroke="#0D1110" stroke-width="3" stroke-linejoin="round"/>` : ''}
          <g class="hw-leg-l">
            <rect x="44" y="122" width="14" height="34" rx="6" fill="${heroId === 'thing' ? '#1B6CE5' : st.body}" stroke="#0D1110" stroke-width="3"/>
            <rect x="41" y="148" width="21" height="14" rx="6" fill="${st.boot}" stroke="#0D1110" stroke-width="2.8"/>
          </g>
          <g class="hw-leg-r">
            <rect x="62" y="122" width="14" height="34" rx="6" fill="${heroId === 'thing' ? '#1B6CE5' : st.body}" stroke="#0D1110" stroke-width="3"/>
            <rect x="59" y="148" width="21" height="14" rx="6" fill="${st.boot}" stroke="#0D1110" stroke-width="2.8"/>
          </g>
          <g class="hw-arm-l">
            <rect x="24" y="84" width="15" height="34" rx="7" fill="${heroId === 'bucky' ? '#94A3B8' : st.body}" stroke="#0D1110" stroke-width="3"/>
            <circle cx="31.5" cy="119" r="7.5" fill="${st.glove}" stroke="#0D1110" stroke-width="2.8"/>
          </g>
          <g class="hw-torso">
            <path d="M36,84 L84,84 L80,126 L40,126 Z" fill="${st.body}" stroke="#0D1110" stroke-width="3.2" stroke-linejoin="round"/>
            ${buildTorsoAccent(heroId)}
            <rect x="39" y="119" width="42" height="8" rx="3" fill="${heroId === 'doom' ? '#0D1110' : st.trim}" stroke="#0D1110" stroke-width="2"/>
          </g>
          <g class="hw-arm-r">
            <rect x="81" y="84" width="15" height="34" rx="7" fill="${st.body}" stroke="#0D1110" stroke-width="3"/>
            <circle cx="88.5" cy="119" r="7.5" fill="${st.glove}" stroke="#0D1110" stroke-width="2.8"/>
            ${propRight}
          </g>
          <g class="hw-head" transform="translate(6, 4) scale(0.9)">
            ${buildHeadInner(heroId, mood)}
          </g>
        </svg>
      </div>
    `;
  }

  function getHeroForUnit(unitNum) {
    const id = UNIT_HERO[unitNum] || 'reed';
    return HEROES[id] || HEROES.reed;
  }

  function getHeroForLesson(lessonId) {
    const id = LESSON_HERO[lessonId] || 'reed';
    return HEROES[id] || HEROES.reed;
  }

  function renderAvatar(heroId, opts = {}) {
    const hero = HEROES[heroId] || HEROES.reed;
    const mood = opts.mood || 'idle';
    const size = opts.size || 72;
    return `<div class="hero-avatar-wrap hero-mood-${mood}" style="width:${size}px;height:${size}px;background:${hero.bgColor};" title="${hero.name} — ${hero.role}">${buildPortraitSvg(hero.id, mood)}</div>`;
  }

  function renderSquadStrip(activeHeroId) {
    return `
      <div class="squad-section">
        <div class="squad-lbl">Assemble the Multiverse Squad &bull; Tap any Hero!</div>
        <div class="squad-strip">
          ${SQUAD_ORDER.map((id) => {
            const h = HEROES[id];
            const isAct = activeHeroId === id;
            const click = id === 'reed'
              ? `App.pokeBeep()`
              : `App.selectChapter(${typeof h.unit === 'number' ? h.unit : 1})`;
            return `
              <button class="squad-chip ${isAct ? 'active' : ''}" onclick="${click}" title="${h.name} — ${h.role}">
                ${renderAvatar(id, { size: 42, mood: isAct ? 'cheer' : 'idle' })}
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
