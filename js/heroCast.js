/* =========================================================
   js/heroCast.js
   Avengers Excel Academy — 11 Bespoke Comic-Book Characters
   Main Guide: Director Nick Fury
   Heroes: Iron Man, Spider-Man, Doctor Strange, Hawkeye,
           Captain America, Hulk, Thor, Black Widow, Black Panther
   Endgame Boss: Thanos
   Moods: 'idle' | 'cheer' | 'think'
   ========================================================= */

(function (global) {
  'use strict';

  const HEROES = {
    fury: {
      id: 'fury', name: 'Nick Fury', short: 'FURY', role: 'S.H.I.E.L.D. Director',
      unit: null, bgColor: '#2A2D34', accent: '#E62429',
      quote: 'Focus, recruit! Every big spreadsheet bows to one clean formula.',
    },
    ironman: {
      id: 'ironman', name: 'Iron Man', short: 'IRON MAN', role: 'Lock Stone Lead',
      unit: 1, bgColor: '#FDE8E9', accent: '#E62429',
      quote: 'Lock that cell tight with $ signs — just like locking an arc reactor!',
    },
    spiderman: {
      id: 'spiderman', name: 'Spider-Man', short: 'SPIDEY', role: 'Slicer Stone Lead',
      unit: 2, bgColor: '#E6F0FD', accent: '#E62429',
      quote: 'Web-snip text codes and swing through dates faster than a subway train!',
    },
    strange: {
      id: 'strange', name: 'Doctor Strange', short: 'STRANGE', role: 'Logic Stone Lead',
      unit: 3, bgColor: '#FEF6DC', accent: '#BA8700',
      quote: 'Open a portal of logic with IF, SUMIFS, and IFERROR shields!',
    },
    hawkeye: {
      id: 'hawkeye', name: 'Hawkeye', short: 'HAWKEYE', role: 'Seeker Stone Lead',
      unit: 4, bgColor: '#EFE6FD', accent: '#6B21A8',
      quote: 'Never miss a row! Hit the exact match across 10,000 lines on the first shot.',
    },
    cap: {
      id: 'cap', name: 'Captain America', short: 'CAP', role: 'Pivot Stone Lead',
      unit: 5, bgColor: '#E6F0FD', accent: '#1B6CE5',
      quote: 'Assemble messy mission logs into one clean Pivot report, soldier!',
    },
    hulk: {
      id: 'hulk', name: 'Hulk', short: 'HULK', role: 'Data Smasher',
      unit: 1, bgColor: '#E4F8EC', accent: '#12A858',
      quote: 'HULK SMASH bad inputs, blank rows, and #DIV/0! crashes!',
    },
    thor: {
      id: 'thor', name: 'Thor', short: 'THOR', role: 'Thunder Analyst',
      unit: 2, bgColor: '#FEF6DC', accent: '#1B6CE5',
      quote: 'Bring the thunder with fair AVERAGE totals and bold tier rankings!',
    },
    widow: {
      id: 'widow', name: 'Black Widow', short: 'WIDOW', role: 'Stealth Cleaner',
      unit: 1, bgColor: '#FDE8E9', accent: '#111111',
      quote: 'Spot hidden underscores and track secret horizontal lookups with precision.',
    },
    panther: {
      id: 'panther', name: 'Black Panther', short: 'PANTHER', role: 'Vibranium Seeker',
      unit: 4, bgColor: '#ECE8F8', accent: '#5B21B6',
      quote: 'In Wakanda, our XLOOKUP tracks data left or right with silent speed.',
    },
    thanos: {
      id: 'thanos', name: 'Thanos', short: 'THANOS', role: 'Endgame Boss',
      unit: 'boss', bgColor: '#EFE4FA', accent: '#F7B917',
      quote: 'Bring me your cleanest Excel formulas… if you dare challenge the Endgame!',
    },
  };

  const UNIT_HERO = {
    1: 'ironman',
    2: 'spiderman',
    3: 'strange',
    4: 'hawkeye',
    5: 'cap',
    boss: 'thanos',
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

  const SQUAD_ORDER = [
    'fury', 'ironman', 'spiderman', 'strange', 'hawkeye',
    'cap', 'hulk', 'thor', 'widow', 'panther',
  ];

  function sparkles(mood) {
    if (mood !== 'cheer') return '';
    return `
      <g fill="#F7B917" stroke="#111111" stroke-width="1.6">
        <polygon points="16,20 19,26 26,27 20,31 22,38 16,34 10,38 12,31 6,27 13,26"/>
        <polygon points="103,18 105,23 111,24 106,27 108,32 103,29 98,32 100,27 95,24 101,23"/>
        <circle cx="96" cy="96" r="4"/>
        <circle cx="22" cy="92" r="3.5"/>
      </g>
    `;
  }

  function mouth(mood, color = '#FFFFFF', x = 60, y = 78, stroke = '#111111') {
    if (mood === 'cheer') {
      return `<path d="M${x - 13},${y - 2} Q${x},${y + 13} ${x + 13},${y - 2} Z" fill="${color}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
    if (mood === 'think') {
      return `<path d="M${x - 9},${y + 3} Q${x},${y - 1} ${x + 9},${y + 1}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
    }
    return `<path d="M${x - 10},${y} Q${x},${y + 7} ${x + 10},${y}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
  }

  function buildSvg(id, mood) {
    const sp = sparkles(mood);
    switch (id) {
      case 'fury':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Director Nick Fury">
            <rect width="120" height="120" fill="#2A2D34"/>
            <circle cx="60" cy="60" r="48" fill="#3B3F4A" opacity="0.65"/>
            <!-- Black Trench Coat & Collar -->
            <path d="M18,120 L28,90 L46,84 L74,84 L92,90 L102,120 Z" fill="#17181C" stroke="#111111" stroke-width="3.2"/>
            <polygon points="34,86 48,104 38,120 26,94" fill="#2C2F38" stroke="#111111" stroke-width="2.4"/>
            <polygon points="86,86 72,104 82,120 94,94" fill="#2C2F38" stroke="#111111" stroke-width="2.4"/>
            <!-- Neck -->
            <rect x="49" y="75" width="22" height="18" rx="4" fill="#6E442D" stroke="#111111" stroke-width="2.8"/>
            <!-- Head -->
            <rect x="33" y="24" width="54" height="58" rx="26" fill="#7D4E34" stroke="#111111" stroke-width="3.2"/>
            <!-- Ears -->
            <circle cx="32" cy="54" r="6" fill="#6E442D" stroke="#111111" stroke-width="2.8"/>
            <circle cx="88" cy="54" r="6" fill="#6E442D" stroke="#111111" stroke-width="2.8"/>
            <!-- Shine highlight -->
            <path d="M46,32 Q60,28 73,33" fill="none" stroke="#A67052" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
            <!-- Eyepatch Strap -->
            <path d="M32,42 L88,60" stroke="#111111" stroke-width="4.5"/>
            <path d="M34,54 L54,36" stroke="#111111" stroke-width="4"/>
            <!-- Iconic Black Eyepatch (left eye) -->
            <ellipse cx="47" cy="51" rx="11" ry="9" fill="#111111" stroke="#000000" stroke-width="2"/>
            <path d="M42,47 Q47,44 52,47" fill="none" stroke="#4B5563" stroke-width="2" stroke-linecap="round"/>
            <!-- Right Eye & Brow -->
            <path d="M65,43 Q74,${mood === 'think' ? '37' : '40'} 81,43" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round"/>
            <ellipse cx="73" cy="51" rx="5.5" ry="${mood === 'cheer' ? '6' : '4.8'}" fill="#FFFFFF" stroke="#111111" stroke-width="2.2"/>
            <circle cx="73" cy="51.5" r="2.7" fill="#111111"/>
            <!-- Nose -->
            <path d="M60,55 L58,64 Q61,66 64,63" fill="none" stroke="#4E2E1D" stroke-width="2.6" stroke-linecap="round"/>
            <!-- Goatee & Beard -->
            <path d="M36,68 Q40,86 60,86 Q80,86 84,68 L79,68 Q75,78 60,79 Q45,78 41,68 Z" fill="#17181C" stroke="#111111" stroke-width="2.4"/>
            <path d="M47,68 Q60,64 73,68 L70,72 Q60,69 50,72 Z" fill="#17181C"/>
            ${mouth(mood, '#FFFFFF', 60, 74, '#E5E7EB')}
            <!-- Silver S.H.I.E.L.D. Eagle Pin -->
            <circle cx="78" cy="103" r="6.5" fill="#CBD5E1" stroke="#111111" stroke-width="2"/>
            <polygon points="78,99 81,105 75,105" fill="#111111"/>
            ${sp}
          </svg>
        `;

      case 'ironman':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Iron Man">
            <rect width="120" height="120" fill="#FDE8E9"/>
            <!-- Shoulders -->
            <path d="M16,120 L26,90 L94,90 L104,120 Z" fill="#E62429" stroke="#111111" stroke-width="3.2"/>
            <circle cx="60" cy="105" r="9" fill="#38BDF8" stroke="#111111" stroke-width="2.8"/>
            <circle cx="60" cy="105" r="4.5" fill="#FFFFFF"/>
            <!-- Helmet Base (Crimson) -->
            <path d="M30,48 C30,22 44,16 60,16 C76,16 90,22 90,48 L88,74 C86,86 74,93 60,93 C46,93 34,86 32,74 Z" fill="#E62429" stroke="#111111" stroke-width="3.2"/>
            <!-- Gold Faceplate -->
            <path d="M40,28 L52,28 L55,36 L65,36 L68,28 L80,28 L84,54 L78,76 L70,84 L50,84 L42,76 L36,54 Z" fill="#F7B917" stroke="#111111" stroke-width="2.8" stroke-linejoin="round"/>
            <!-- Glowing Arc Eyes -->
            <polygon points="41,49 55,51 54,${mood === 'cheer' ? '59' : '56'} 41,56" fill="#7DD3FC" stroke="#111111" stroke-width="2.4"/>
            <polygon points="79,49 65,51 66,${mood === 'cheer' ? '59' : '56'} 79,56" fill="#7DD3FC" stroke="#111111" stroke-width="2.4"/>
            <line x1="43" y1="53" x2="52" y2="54" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
            <line x1="77" y1="53" x2="68" y2="54" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
            <!-- Chin Vent / Smile -->
            <rect x="49" y="72" width="22" height="${mood === 'cheer' ? '7' : '5'}" rx="2" fill="${mood === 'cheer' ? '#7DD3FC' : '#111111'}"/>
            <path d="M42,28 L38,44 M78,28 L82,44" stroke="#111111" stroke-width="2" opacity="0.4"/>
            ${sp}
          </svg>
        `;

      case 'spiderman':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Spider-Man">
            <rect width="120" height="120" fill="#E6F0FD"/>
            <!-- Suit Shoulders -->
            <path d="M16,120 L28,90 L92,90 L104,120 Z" fill="#1B6CE5" stroke="#111111" stroke-width="3.2"/>
            <path d="M42,90 L60,120 L78,90 Z" fill="#E62429" stroke="#111111" stroke-width="2.8"/>
            <!-- Mask Head -->
            <ellipse cx="60" cy="56" rx="30" ry="36" fill="#E62429" stroke="#111111" stroke-width="3.2"/>
            <!-- Comic Web Lines -->
            <g stroke="#111111" stroke-width="1.6" fill="none" opacity="0.85">
              <line x1="60" y1="20" x2="60" y2="92"/>
              <line x1="34" y1="44" x2="86" y2="68"/>
              <line x1="86" y1="44" x2="34" y2="68"/>
              <line x1="30" y1="58" x2="90" y2="58"/>
              <path d="M38,34 Q60,46 82,34"/>
              <path d="M33,71 Q60,60 87,71"/>
              <path d="M44,84 Q60,76 76,84"/>
            </g>
            <!-- Expressive White Spider-Man Lenses -->
            <path d="M37,43 Q46,39 56,55 Q46,66 35,58 Q34,50 37,43 Z" fill="#FFFFFF" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
            <path d="M83,43 Q74,39 64,55 Q74,66 85,58 Q86,50 83,43 Z" fill="#FFFFFF" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
            ${mood === 'think' ? '<path d="M64,46 L82,42" stroke="#111111" stroke-width="4"/>' : ''}
            ${sp}
          </svg>
        `;

      case 'strange':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Doctor Strange">
            <rect width="120" height="120" fill="#FEF6DC"/>
            <!-- High Crimson Cloak of Levitation Collar -->
            <path d="M16,120 L22,52 L38,68 L82,68 L98,52 L104,120 Z" fill="#E62429" stroke="#111111" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M28,120 L38,88 L82,88 L92,120 Z" fill="#1B6CE5" stroke="#111111" stroke-width="2.8"/>
            <!-- Eye of Agamotto -->
            <ellipse cx="60" cy="102" rx="13" ry="8" fill="#F7B917" stroke="#111111" stroke-width="2.6"/>
            <circle cx="60" cy="102" r="4.5" fill="#12A858" stroke="#111111" stroke-width="1.8"/>
            <!-- Face -->
            <rect x="36" y="28" width="48" height="54" rx="22" fill="#F0C8A0" stroke="#111111" stroke-width="3.2"/>
            <!-- Dark Hair + Iconic Silver Temples -->
            <path d="M33,48 C30,22 46,16 60,18 C74,16 90,22 87,48 L82,36 Q60,26 38,36 Z" fill="#1F242D" stroke="#111111" stroke-width="2.8"/>
            <path d="M33,46 L39,34 L42,46 Z" fill="#CBD5E1"/>
            <path d="M87,46 L81,34 L78,46 Z" fill="#CBD5E1"/>
            <!-- Eyes & Brows -->
            <path d="M43,46 Q49,42 55,46" fill="none" stroke="#111111" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M65,46 Q71,${mood === 'think' ? '40' : '42'} 77,46" fill="none" stroke="#111111" stroke-width="2.8" stroke-linecap="round"/>
            <circle cx="49" cy="53" r="3.4" fill="#111111"/>
            <circle cx="71" cy="53" r="3.4" fill="#111111"/>
            <!-- Goatee -->
            <path d="M51,69 Q60,66 69,69 L65,78 Q60,82 55,78 Z" fill="#1F242D"/>
            ${mouth(mood, '#FFFFFF', 60, 70, '#111111')}
            ${sp}
          </svg>
        `;

      case 'hawkeye':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hawkeye">
            <rect width="120" height="120" fill="#EFE6FD"/>
            <!-- Suit Shoulders -->
            <path d="M18,120 L28,90 L92,90 L102,120 Z" fill="#2B1948" stroke="#111111" stroke-width="3.2"/>
            <polygon points="48,90 60,114 72,90" fill="#7C3AED" stroke="#111111" stroke-width="2.4"/>
            <!-- Head -->
            <rect x="35" y="28" width="50" height="54" rx="23" fill="#F0C8A0" stroke="#111111" stroke-width="3.2"/>
            <!-- Hair -->
            <path d="M33,44 Q42,16 66,20 Q84,22 87,44 L80,35 Q60,28 40,36 Z" fill="#9A6B3E" stroke="#111111" stroke-width="2.8"/>
            <!-- Tactical Purple Visor / Shades -->
            <path d="M36,44 L84,44 L81,58 L64,56 L60,51 L56,56 L39,58 Z" fill="#6B21A8" stroke="#111111" stroke-width="2.8" stroke-linejoin="round"/>
            <line x1="42" y1="49" x2="54" y2="49" stroke="#E9D5FF" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="66" y1="49" x2="78" y2="49" stroke="#E9D5FF" stroke-width="2.5" stroke-linecap="round"/>
            <!-- Bullseye Emblem -->
            <circle cx="88" cy="105" r="7" fill="#F7B917" stroke="#111111" stroke-width="2"/>
            <circle cx="88" cy="105" r="3" fill="#E62429"/>
            ${mouth(mood, '#FFFFFF', 60, 69, '#111111')}
            ${sp}
          </svg>
        `;

      case 'cap':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Captain America">
            <rect width="120" height="120" fill="#E6F0FD"/>
            <!-- Shield peeking at bottom-right -->
            <circle cx="88" cy="102" r="22" fill="#E62429" stroke="#111111" stroke-width="3"/>
            <circle cx="88" cy="102" r="15" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
            <circle cx="88" cy="102" r="9" fill="#1B6CE5" stroke="#111111" stroke-width="2"/>
            <polygon points="88,96 90,101 95,101 91,104 92,109 88,106 84,109 85,104 81,101 86,101" fill="#FFFFFF"/>
            <!-- Blue Suit Shoulders -->
            <path d="M16,120 L26,90 L82,90 L88,120 Z" fill="#1B6CE5" stroke="#111111" stroke-width="3.2"/>
            <!-- Lower Face -->
            <rect x="35" y="28" width="50" height="54" rx="23" fill="#F0C8A0" stroke="#111111" stroke-width="3.2"/>
            <!-- Classic Blue Winged Helmet -->
            <path d="M32,56 C29,24 44,16 60,16 C76,16 91,24 88,56 L80,56 L77,48 L43,48 L40,56 Z" fill="#1B6CE5" stroke="#111111" stroke-width="3.2" stroke-linejoin="round"/>
            <!-- White 'A' Crest (paths, no font!) -->
            <polygon points="60,21 69,41 64,41 62,36 58,36 56,41 51,41" fill="#FFFFFF" stroke="#111111" stroke-width="1.6"/>
            <polygon points="60,28 58.6,33 61.4,33" fill="#1B6CE5"/>
            <!-- Tiny Side Helmet Wings -->
            <path d="M33,44 L23,36 L30,50 Z" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
            <path d="M87,44 L97,36 L90,50 Z" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
            <!-- Eyes & Smile -->
            <circle cx="49" cy="54" r="3.4" fill="#111111"/>
            <circle cx="71" cy="54" r="3.4" fill="#111111"/>
            <!-- Chin strap -->
            <path d="M38,60 L44,82 L50,82 L44,58 Z" fill="#104AA3" stroke="#111111" stroke-width="2"/>
            <path d="M82,60 L76,82 L70,82 L76,58 Z" fill="#104AA3" stroke="#111111" stroke-width="2"/>
            ${mouth(mood, '#FFFFFF', 60, 69, '#111111')}
            ${sp}
          </svg>
        `;

      case 'hulk':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hulk">
            <rect width="120" height="120" fill="#E4F8EC"/>
            <!-- Giant Green Shoulders -->
            <path d="M8,120 L18,86 L102,86 L112,120 Z" fill="#12A858" stroke="#111111" stroke-width="3.4"/>
            <!-- Square Jaw Head -->
            <rect x="28" y="26" width="64" height="62" rx="18" fill="#16A34A" stroke="#111111" stroke-width="3.4"/>
            <!-- Wild Black Comic Hair -->
            <path d="M26,44 L22,26 L36,30 L42,16 L54,26 L64,14 L74,26 L86,18 L92,32 L98,28 L92,46 L82,38 L60,34 L38,38 Z" fill="#111111" stroke="#111111" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Big Expressive Brows -->
            <path d="M38,48 L54,${mood === 'cheer' ? '46' : '52'}" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M82,48 L66,${mood === 'cheer' ? '46' : '52'}" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
            <circle cx="46" cy="56" r="4" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
            <circle cx="46" cy="56" r="2" fill="#111111"/>
            <circle cx="74" cy="56" r="4" fill="#FFFFFF" stroke="#111111" stroke-width="2"/>
            <circle cx="74" cy="56" r="2" fill="#111111"/>
            <!-- Playful Big Grin -->
            ${mood === 'think'
              ? '<line x1="46" y1="74" x2="74" y2="72" stroke="#111111" stroke-width="3.8" stroke-linecap="round"/>'
              : '<path d="M41,70 Q60,84 79,70 Z" fill="#FFFFFF" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>'}
            ${sp}
          </svg>
        `;

      case 'thor':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Thor">
            <rect width="120" height="120" fill="#FEF6DC"/>
            <!-- Crimson Cape & Armor -->
            <path d="M12,120 L22,86 L98,86 L108,120 Z" fill="#E62429" stroke="#111111" stroke-width="3.2"/>
            <path d="M30,120 L38,88 L82,88 L90,120 Z" fill="#334155" stroke="#111111" stroke-width="2.8"/>
            <circle cx="46" cy="100" r="6" fill="#CBD5E1" stroke="#111111" stroke-width="2"/>
            <circle cx="74" cy="100" r="6" fill="#CBD5E1" stroke="#111111" stroke-width="2"/>
            <!-- Golden Flowing Hair -->
            <path d="M26,48 C24,20 42,14 60,14 C78,14 96,20 94,48 L96,86 L82,84 L82,42 L38,42 L38,84 L24,86 Z" fill="#F7B917" stroke="#111111" stroke-width="3"/>
            <!-- Face -->
            <rect x="37" y="34" width="46" height="48" rx="20" fill="#F0C8A0" stroke="#111111" stroke-width="3"/>
            <!-- Silver Winged Helmet -->
            <path d="M35,44 C35,24 46,18 60,18 C74,18 85,24 85,44 Z" fill="#CBD5E1" stroke="#111111" stroke-width="3"/>
            <polygon points="35,40 16,24 28,46" fill="#FFFFFF" stroke="#111111" stroke-width="2.4" stroke-linejoin="round"/>
            <polygon points="85,40 104,24 92,46" fill="#FFFFFF" stroke="#111111" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Lightning Bolt Accent -->
            <polygon points="94,74 87,88 94,88 90,100 102,84 95,84" fill="#38BDF8" stroke="#111111" stroke-width="1.8"/>
            <!-- Eyes & Smile -->
            <circle cx="49" cy="54" r="3.4" fill="#1B6CE5"/>
            <circle cx="71" cy="54" r="3.4" fill="#1B6CE5"/>
            ${mouth(mood, '#FFFFFF', 60, 68, '#111111')}
            ${sp}
          </svg>
        `;

      case 'widow':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Black Widow">
            <rect width="120" height="120" fill="#FDE8E9"/>
            <!-- Sleek Black Suit -->
            <path d="M18,120 L30,88 L90,88 L102,120 Z" fill="#17181C" stroke="#111111" stroke-width="3.2"/>
            <!-- Red Hourglass Emblem -->
            <polygon points="53,96 67,96 60,104 67,112 53,112 60,104" fill="#E62429" stroke="#111111" stroke-width="1.5"/>
            <!-- Fiery Red Wavy Hair (back) -->
            <path d="M26,56 C24,24 42,16 60,16 C78,16 96,24 94,56 C96,74 92,86 84,88 L36,88 C28,86 24,74 26,56 Z" fill="#C2410C" stroke="#111111" stroke-width="3.2"/>
            <!-- Face -->
            <rect x="38" y="32" width="44" height="50" rx="22" fill="#F5D0B5" stroke="#111111" stroke-width="3"/>
            <!-- Side-swept bangs -->
            <path d="M36,44 Q48,24 80,34 L82,42 Q64,36 42,46 Z" fill="#C2410C" stroke="#111111" stroke-width="2.4"/>
            <!-- Sharp Green Eyes -->
            <ellipse cx="49" cy="54" rx="4" ry="3.5" fill="#12A858" stroke="#111111" stroke-width="1.8"/>
            <ellipse cx="71" cy="54" rx="4" ry="3.5" fill="#12A858" stroke="#111111" stroke-width="1.8"/>
            <circle cx="49" cy="54" r="1.7" fill="#111111"/>
            <circle cx="71" cy="54" r="1.7" fill="#111111"/>
            ${mouth(mood, '#FFFFFF', 60, 68, '#111111')}
            ${sp}
          </svg>
        `;

      case 'panther':
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Black Panther">
            <rect width="120" height="120" fill="#ECE8F8"/>
            <!-- Vibranium Suit Shoulders -->
            <path d="M16,120 L26,88 L94,88 L104,120 Z" fill="#17181C" stroke="#111111" stroke-width="3.2"/>
            <!-- Silver Vibranium Tooth Necklace -->
            <path d="M36,92 Q60,108 84,92" fill="none" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
            <polygon points="48,99 52,107 55,100" fill="#A855F7" stroke="#111111" stroke-width="1.4"/>
            <polygon points="60,101 60,111 65,101" fill="#E2E8F0" stroke="#111111" stroke-width="1.4"/>
            <polygon points="72,99 68,107 65,100" fill="#A855F7" stroke="#111111" stroke-width="1.4"/>
            <!-- Sleek Cat Ears -->
            <polygon points="34,38 30,14 48,26" fill="#17181C" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
            <polygon points="86,38 90,14 72,26" fill="#17181C" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
            <!-- Mask Head -->
            <path d="M32,54 C30,28 44,22 60,22 C76,22 90,28 88,54 L82,78 Q60,92 38,78 Z" fill="#1F232C" stroke="#111111" stroke-width="3.2"/>
            <!-- Silver Tribal Lines -->
            <path d="M60,24 L60,44 M46,32 L54,48 M74,32 L66,48 M42,72 L52,64 M78,72 L68,64" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>
            <!-- Glowing White Mask Eyes -->
            <polygon points="40,51 55,54 53,59 42,57" fill="#FFFFFF" stroke="#A855F7" stroke-width="1.4"/>
            <polygon points="80,51 65,54 67,59 78,57" fill="#FFFFFF" stroke="#A855F7" stroke-width="1.4"/>
            ${mood === 'cheer' ? '<path d="M51,71 Q60,78 69,71" fill="none" stroke="#A855F7" stroke-width="2.5" stroke-linecap="round"/>' : ''}
            ${sp}
          </svg>
        `;

      case 'thanos':
      default:
        return `
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Thanos">
            <rect width="120" height="120" fill="#EFE4FA"/>
            <!-- Gold Armor Shoulders -->
            <path d="M12,120 L22,86 L98,86 L108,120 Z" fill="#1E293B" stroke="#111111" stroke-width="3.4"/>
            <path d="M26,88 L42,102 L78,102 L94,88 Z" fill="#F7B917" stroke="#111111" stroke-width="2.8"/>
            <!-- Mini Infinity Stones on Chest Collar -->
            <circle cx="44" cy="95" r="3" fill="#1B6CE5" stroke="#111111" stroke-width="1.2"/>
            <circle cx="52" cy="97" r="3" fill="#E62429" stroke="#111111" stroke-width="1.2"/>
            <circle cx="60" cy="98" r="3.4" fill="#F7B917" stroke="#111111" stroke-width="1.2"/>
            <circle cx="68" cy="97" r="3" fill="#9333EA" stroke="#111111" stroke-width="1.2"/>
            <circle cx="76" cy="95" r="3" fill="#12A858" stroke="#111111" stroke-width="1.2"/>
            <!-- Purple Titan Head -->
            <rect x="30" y="24" width="60" height="62" rx="22" fill="#8B5CF6" stroke="#111111" stroke-width="3.4"/>
            <!-- Golden Crest Helmet -->
            <path d="M28,50 C28,22 42,15 60,15 C78,15 92,22 92,50 L85,48 L80,32 L60,38 L40,32 L35,48 Z" fill="#F7B917" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
            <!-- Titan Eyes -->
            <path d="M40,49 L54,52" stroke="#111111" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M80,49 L66,52" stroke="#111111" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="47" cy="56" r="3.4" fill="#FFFFFF" stroke="#111111" stroke-width="1.6"/>
            <circle cx="47" cy="56" r="1.7" fill="#111111"/>
            <circle cx="73" cy="56" r="3.4" fill="#FFFFFF" stroke="#111111" stroke-width="1.6"/>
            <circle cx="73" cy="56" r="1.7" fill="#111111"/>
            <!-- Signature Chin Grooves -->
            <g stroke="#5B21B6" stroke-width="2" stroke-linecap="round">
              <line x1="48" y1="76" x2="48" y2="84"/>
              <line x1="56" y1="77" x2="56" y2="85"/>
              <line x1="64" y1="77" x2="64" y2="85"/>
              <line x1="72" y1="76" x2="72" y2="84"/>
            </g>
            ${mood === 'think'
              ? '<path d="M47,72 Q60,67 73,72" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round"/>'
              : '<path d="M45,68 Q60,77 75,68" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round"/>'}
            ${sp}
          </svg>
        `;
    }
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
    return `<div class="hero-avatar-wrap hero-mood-${mood}" style="width:${size}px;height:${size}px;background:${hero.bgColor};" title="${hero.name} — ${hero.role}">${buildSvg(hero.id, mood)}</div>`;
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
    getHeroForUnit,
    getHeroForLesson,
    renderAvatar,
    renderSquadStrip,
  };
})(typeof window !== 'undefined' ? window : globalThis);
