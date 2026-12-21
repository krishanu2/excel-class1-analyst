/* =========================================================
   js/cpaGames.js
   Bruner's CPA Framework — Stage 1: CONCRETE Hands-On Games
   20 Zero-Formula Playable Mini-Games (1 per Excel Topic)
   Teaches the intuition FIRST with hands-on toys, BEFORE
   showing a single Excel formula symbol!
   ========================================================= */

(function (global) {
  'use strict';

  const states = {};

  function sfx(name) {
    if (global.SoundFX && typeof SoundFX[name] === 'function') SoundFX[name]();
  }

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getGameState(id) {
    const def = GAMES[id];
    if (!def) return null;
    if (!states[id]) states[id] = def.init();
    return states[id];
  }

  function resetGame(id) {
    if (GAMES[id]) states[id] = GAMES[id].init();
  }

  function isCompleted(id) {
    const st = states[id];
    return !!(st && st.done);
  }

  function act(id, action, arg) {
    const def = GAMES[id];
    if (!def) return;
    const st = getGameState(id);
    const wasDone = !!st.done;
    def.act(st, action, arg);
    if (!wasDone && st.done && global.HeroWalker && typeof HeroWalker.react === 'function') {
      HeroWalker.react(null, 'cheer', 'BAM! Hero gadget mastered! Ready for the secret formula!', true);
    }
    if (global.App && typeof App.rerenderStage === 'function') App.rerenderStage();
  }

  function wrap(def, st, arenaHtml, statusMsg) {
    return `
      <div class="cpa-wrap">
        <div class="cpa-head">
          <div class="cpa-badge">Hands-On Toy &bull; No Typing Needed!</div>
          <h3 class="cpa-title">${esc(def.title)}</h3>
          <p class="cpa-goal">${esc(def.goal)}</p>
        </div>
        <div class="cpa-arena ${st.done ? 'cpa-won' : ''}">${arenaHtml}</div>
        ${statusMsg ? `<div class="cpa-msg ${st.done ? 'ok' : (st.warn ? 'warn' : '')}">${esc(statusMsg)}</div>` : ''}
        ${st.done && def.bridge ? `<div class="cpa-bridge"><strong>Aha! Moment:</strong> ${esc(def.bridge)}</div>` : ''}
      </div>
    `;
  }

  /* =========================================================
     ALL 20 PLAYABLE CONCRETE MINI-GAMES (u1-l1 .. u5-l4)
     ========================================================= */
  const GAMES = {

    /* ---------- UNIT 1: Foundations & Data Hygiene ---------- */
    'u1-l1': {
      title: "Reed's Vault: Lock the Tax Shelf!",
      goal: '1) Tap the 10% Tax Shelf (E1) to padlock it tight. 2) Pull the Copy-Down Lever so every Baxter supply item gets the exact same tax!',
      bridge: 'In Excel, that padlock is the $ sign in =$E$1 — it pins one cell so copying never slides away.',
      init: () => ({ locked: false, copied: false, done: false, warn: false, msg: 'First tap the Tax Jar (E1) to click the padlock shut!' }),
      act(st, a) {
        if (a === 'lock') {
          st.locked = true; st.warn = false; st.msg = 'Padlock snapped shut! Now pull the Copy-Down Lever!'; sfx('snap');
        } else if (a === 'copy') {
          if (!st.locked) {
            st.warn = true; st.msg = 'Uh-oh! The jar slid down to an EMPTY shelf! Tap the Tax Jar to lock it first.'; sfx('boop');
          } else {
            st.copied = true; st.done = true; st.warn = false; st.msg = 'Perfect! Every toy multiplied by the locked 10% jar!'; sfx('coin');
          }
        }
      },
      render(st) {
        const items = [['Robot', '$100', '$10'], ['Blocks', '$200', '$20'], ['Puzzle', '$300', '$30']];
        return wrap(this, st, `
          <div class="cpa-row" style="align-items:stretch;">
            <button class="cpa-jar ${st.locked ? 'locked' : ''}" onclick="CPAGames.act('u1-l1','lock')">
              <span class="cpa-jar-lbl">Shelf E1 (Tax Jar)</span>
              <strong style="font-size:1.6rem;">10%</strong>
              <span class="cpa-pill ${st.locked ? 'ok' : ''}">${st.locked ? 'LOCKED ($E$1)' : 'Tap to Lock'}</span>
            </button>
            <div class="cpa-toy-box" style="flex:1;">
              ${items.map(([name, price, tax]) => `
                <div class="cpa-tbl-row">
                  <span>${name}</span><span class="tabular">${price}</span>
                  <span class="cpa-pill ${st.copied ? 'ok' : ''}">${st.copied ? tax : '?'}</span>
                </div>
              `).join('')}
              <button class="btn btn-orange btn-sm" style="margin-top:8px;width:100%;" onclick="CPAGames.act('u1-l1','copy')">
                Pull Copy-Down Lever &darr;
              </button>
            </div>
          </div>
        `, st.msg);
      },
    },

    'u1-l2': {
      title: "Yelena's Cargo: Scrub the Messy Labels!",
      goal: 'The mystery hacker jammed underscores into our Thunderbolts cargo tags! Tap each messy sticker to scrub IND_ into IND-!',
      bridge: 'In Excel, Find & Replace (or SUBSTITUTE) swaps every messy piece across 10,000 rows in one blink.',
      init: () => ({ fixed: [false, false, false], done: false, warn: false, msg: 'Tap all 3 messy stickers to scrub them clean!' }),
      act(st, a, idx) {
        if (a === 'scrub') {
          st.fixed[idx] = true;
          const cnt = st.fixed.filter(Boolean).length;
          if (cnt === 3) { st.done = true; st.msg = 'Yelena: "Sparkly clean! All 3 cargo codes now match IND-!"'; sfx('coin'); }
          else { st.msg = `${cnt} of 3 scrubbed! Keep going!`; sfx('snap'); }
        }
      },
      render(st) {
        const codes = [['IND_01', 'IND-01'], ['IND_02', 'IND-02'], ['IND_03', 'IND-03']];
        return wrap(this, st, `
          <div class="cpa-grid-3">
            ${codes.map(([bad, good], i) => `
              <button class="cpa-card-btn ${st.fixed[i] ? 'done' : ''}" onclick="CPAGames.act('u1-l2','scrub',${i})">
                <strong class="tabular" style="font-size:1.15rem;">${st.fixed[i] ? good : bad}</strong>
                <span class="cpa-pill ${st.fixed[i] ? 'ok' : 'bad'}">${st.fixed[i] ? 'Clean!' : 'Tap to Scrub'}</span>
              </button>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u1-l3': {
      title: "Bucky's Radar: Board the Unique Cities!",
      goal: 'There are 6 Quinjet supply drops, but only 3 unique cities. Tap each city name ONCE to clear Bucky\'s radar (skip twin copies!).',
      bridge: 'In Excel, Remove Duplicates (or UNIQUE) keeps one copy of every value so totals never double-count.',
      init: () => ({ boarded: [], done: false, warn: false, msg: 'Load Delhi, Mumbai, and Pune once each!' }),
      act(st, a, city) {
        if (a === 'board') {
          if (st.boarded.includes(city)) {
            st.warn = true; st.msg = `${city} is already on the bus! Skip twin copies.`; sfx('boop');
          } else {
            st.boarded.push(city); st.warn = false;
            if (st.boarded.length === 3) { st.done = true; st.msg = 'Bus is ready! 6 orders distilled into 3 unique cities.'; sfx('coin'); }
            else { st.msg = `${city} boarded! (${st.boarded.length}/3 unique cities)`; sfx('snap'); }
          }
        }
      },
      render(st) {
        const orders = ['Delhi', 'Mumbai', 'Delhi', 'Pune', 'Mumbai', 'Pune'];
        return wrap(this, st, `
          <div class="cpa-row" style="justify-content:center;flex-wrap:wrap;">
            ${orders.map((c) => `
              <button class="cpa-chip-btn ${st.boarded.includes(c) ? 'used-soft' : ''}" onclick="CPAGames.act('u1-l3','board','${c}')">
                ${c}
              </button>
            `).join('')}
          </div>
          <div class="cpa-bus">
            <span class="cpa-jar-lbl">Unique Delivery Bus (${st.boarded.length}/3)</span>
            <div class="cpa-row" style="justify-content:center;margin-top:6px;">
              ${st.boarded.length === 0 ? '<span style="color:var(--ink-3);font-weight:700;">Tap a city card above to board!</span>'
                : st.boarded.map((c) => `<span class="cpa-pill ok">${c}</span>`).join('')}
            </div>
          </div>
        `, st.msg);
      },
    },

    'u1-l4': {
      title: 'Be the Door Bouncer!',
      goal: 'Rule: ONLY ages 18 to 65 can enter the Club! Check all 3 visitors and tap Allow or Stop.',
      bridge: 'In Excel, Data Validation guards every cell like a bouncer so typos never sneak into your report.',
      init: () => ({ decisions: {}, done: false, warn: false, msg: 'Check Riya (24), Sam (15), and Kiran (72)!' }),
      act(st, a, payload) {
        if (a === 'decide') {
          const [name, choice] = payload.split(':');
          const rules = { Riya: 'allow', Sam: 'stop', Kiran: 'stop' };
          if (rules[name] === choice) {
            st.decisions[name] = choice; st.warn = false;
            const cnt = Object.keys(st.decisions).length;
            if (cnt === 3) { st.done = true; st.msg = 'Great bouncer work! Bad ages blocked before they entered!'; sfx('coin'); }
            else { st.msg = `Nice call on ${name}! Check the next visitor.`; sfx('snap'); }
          } else {
            st.warn = true; st.msg = `Check the rule again! Only ages 18 to 65 are allowed inside.`; sfx('boop');
          }
        }
      },
      render(st) {
        const visitors = [['Riya', 24], ['Sam', 15], ['Kiran', 72]];
        return wrap(this, st, `
          <div class="cpa-grid-3">
            ${visitors.map(([n, age]) => {
              const dec = st.decisions[n];
              return `
                <div class="cpa-visitor">
                  <strong>${n}</strong>
                  <span class="tabular" style="font-size:1.25rem;font-weight:800;">Age ${age}</span>
                  ${dec
                    ? `<span class="cpa-pill ${dec === 'allow' ? 'ok' : 'bad'}">${dec === 'allow' ? 'Allowed In' : 'Stopped!'}</span>`
                    : `<div class="cpa-row" style="gap:6px;">
                        <button class="btn btn-teal btn-sm" onclick="CPAGames.act('u1-l4','decide','${n}:allow')">Allow</button>
                        <button class="btn btn-soft btn-sm" onclick="CPAGames.act('u1-l4','decide','${n}:stop')">Stop</button>
                      </div>`}
                </div>
              `;
            }).join('')}
          </div>
        `, st.msg);
      },
    },

    /* ---------- UNIT 2: Text Surgery, Math & Dates ---------- */
    'u2-l1': {
      title: 'Snip the Country Train Car!',
      goal: 'The toy code train has 3 cars: SKU - 2026 - IND. Tap the RIGHTMOST car to snip out the country code!',
      bridge: 'In Excel, RIGHT(A2, 3) snips the last 3 letters from the right side of any code.',
      init: () => ({ snipped: null, done: false, warn: false, msg: 'Tap the train car on the far RIGHT!' }),
      act(st, a, part) {
        if (a === 'snip') {
          st.snipped = part;
          if (part === 'IND') { st.done = true; st.warn = false; st.msg = 'Snip! You grabbed "IND" — the rightmost 3 letters!'; sfx('coin'); }
          else { st.warn = true; st.msg = `That is "${part}". Try the car at the far RIGHT end!`; sfx('boop'); }
        }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-train">
            ${[['SKU', 'Left'], ['2026', 'Middle'], ['IND', 'Right']].map(([txt, pos]) => `
              <button class="cpa-car ${st.snipped === txt && txt === 'IND' ? 'picked' : ''}" onclick="CPAGames.act('u2-l1','snip','${txt}')">
                <strong class="tabular" style="font-size:1.25rem;">${txt}</strong>
                <span style="font-size:0.75rem;color:var(--ink-3);">${pos} car</span>
              </button>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u2-l2': {
      title: 'Glue Two Toy Words!',
      goal: 'Tap the two word blocks AND the dash glue bottle to build "North-Laptop".',
      bridge: 'In Excel, =A2&"-"&B2 (or CONCAT) glues text cells together with a separator.',
      init: () => ({ picked: [], done: false, warn: false, msg: 'Tap North, then "-", then Laptop!' }),
      act(st, a, tok) {
        if (a === 'add') {
          if (st.picked.length >= 3) return;
          st.picked.push(tok); st.warn = false; sfx('snap');
          if (st.picked.join('') === 'North-Laptop') {
            st.done = true; st.msg = 'Stuck tight! "North-Laptop" is ready for any report!'; sfx('coin');
          } else if (st.picked.length === 3) {
            st.warn = true; st.msg = `That made "${st.picked.join('')}". Hit Reset and try North, "-", Laptop!`; sfx('boop');
          }
        } else if (a === 'reset') {
          st.picked = []; st.warn = false; st.msg = 'Cleared! Tap North, then "-", then Laptop.'; sfx('pop');
        }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-bus" style="min-height:58px;">
            <strong class="tabular" style="font-size:1.3rem;">${st.picked.length ? esc(st.picked.join('')) : 'Build your glued word here...'}</strong>
          </div>
          <div class="cpa-row" style="justify-content:center;">
            ${['North', '-', 'Laptop'].map((tok) => `
              <button class="cpa-chip-btn" onclick="CPAGames.act('u2-l2','add','${tok}')">${tok === '-' ? 'Glue "-"' : tok}</button>
            `).join('')}
            <button class="btn btn-soft btn-sm" onclick="CPAGames.act('u2-l2','reset')">Reset</button>
          </div>
        `, st.msg);
      },
    },

    'u2-l3': {
      title: 'Share the Coins Equally!',
      goal: '5 toy towers hold 1,000 coins total (unequal!). Tap "Level Them Out" to find the fair AVERAGE share!',
      bridge: 'In Excel, AVERAGE adds all numbers and shares them equally — 1,000 ÷ 5 = 200 each.',
      init: () => ({ leveled: false, done: false, warn: false, msg: 'Notice the towers are uneven. Tap the button to level them!' }),
      act(st, a) {
        if (a === 'level') {
          st.leveled = true; st.done = true; st.warn = false;
          st.msg = 'Fair share! Every tower now holds exactly 200 coins (AVERAGE = 200).'; sfx('coin');
        }
      },
      render(st) {
        const vals = st.leveled ? [200, 200, 200, 200, 200] : [100, 350, 150, 250, 150];
        return wrap(this, st, `
          <div class="cpa-bars">
            ${vals.map((v, i) => `
              <div class="cpa-bar-col">
                <span class="cpa-bar-val tabular">${v}</span>
                <div class="cpa-bar-stick" style="height:${Math.round(v / 3.2)}px;background:${st.leveled ? 'var(--teal)' : 'var(--cobalt)'};"></div>
                <span style="font-size:0.74rem;font-weight:700;">T${i + 1}</span>
              </div>
            `).join('')}
          </div>
          <div style="text-align:center;margin-top:12px;">
            <button class="btn btn-teal btn-sm" onclick="CPAGames.act('u2-l3','level')">Level Them Out (Share Equally!)</button>
          </div>
        `, st.msg);
      },
    },

    'u2-l4': {
      title: 'Hop Along the Calendar!',
      goal: 'A toy ships on Mar 1 and arrives on Mar 9. Tap the "Hop 1 Day" button until you land on Mar 9!',
      bridge: 'In Excel, dates are just hidden day-numbers — so End − Start gives exact shipping days.',
      init: () => ({ day: 1, done: false, warn: false, msg: 'You are on Mar 1 (0 hops). Hop forward to Mar 9!' }),
      act(st, a) {
        if (a === 'hop') {
          if (st.day >= 9) return;
          st.day += 1;
          if (st.day === 9) { st.done = true; st.msg = 'Landed on Mar 9! 9 − 1 = 8 shipping days!'; sfx('coin'); }
          else { st.msg = `Hop! Now on Mar ${st.day} (${st.day - 1} hops so far).`; sfx('snap'); }
        } else if (a === 'jump') {
          st.day = 9; st.done = true; st.msg = 'Zip! Mar 9 − Mar 1 = 8 shipping days!'; sfx('coin');
        }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-cal">
            ${Array.from({ length: 9 }, (_, i) => {
              const d = i + 1;
              const cls = d === st.day ? 'active' : (d < st.day ? 'passed' : '');
              return `<div class="cpa-day ${cls}">Mar ${d}</div>`;
            }).join('')}
          </div>
          <div class="cpa-row" style="justify-content:center;margin-top:12px;">
            <button class="btn btn-orange btn-sm" onclick="CPAGames.act('u2-l4','hop')">Hop +1 Day &rarr;</button>
            <button class="btn btn-soft btn-sm" onclick="CPAGames.act('u2-l4','jump')">Jump to Mar 9</button>
          </div>
        `, st.msg);
      },
    },

    /* ---------- UNIT 3: Logic & Conditional Math ---------- */
    'u3-l1': {
      title: 'Feed the Picky Piggy Bank!',
      goal: 'Feed the piggy bank ONLY orders that are BOTH "North" AND "Snacks" ($500 + $700 = $1,200)!',
      bridge: 'In Excel, SUMIFS only adds rows that pass EVERY rule you give it.',
      init: () => ({ fed: [], sum: 0, done: false, warn: false, msg: 'Pick the orders matching North + Snacks!' }),
      act(st, a, idx) {
        const orders = [
          { zone: 'North', cat: 'Snacks', amt: 500 },
          { zone: 'South', cat: 'Snacks', amt: 400 },
          { zone: 'North', cat: 'Toys', amt: 900 },
          { zone: 'North', cat: 'Snacks', amt: 700 },
        ];
        if (a === 'feed') {
          const o = orders[idx];
          if (st.fed.includes(idx)) return;
          if (o.zone === 'North' && o.cat === 'Snacks') {
            st.fed.push(idx); st.sum += o.amt; st.warn = false;
            if (st.sum === 1200) { st.done = true; st.msg = 'Piggy Bank full! $500 + $700 = $1,200!'; sfx('coin'); }
            else { st.msg = `Yum! +$${o.amt}. Piggy holds $${st.sum}. Find the other one!`; sfx('snap'); }
          } else {
            st.warn = true; st.msg = `Nope! That is ${o.zone} + ${o.cat}. Piggy only wants North + Snacks!`; sfx('boop');
          }
        }
      },
      render(st) {
        const orders = [
          ['North', 'Snacks', '$500'], ['South', 'Snacks', '$400'],
          ['North', 'Toys', '$900'], ['North', 'Snacks', '$700'],
        ];
        return wrap(this, st, `
          <div class="cpa-bank">
            <span>Piggy Bank Total (North + Snacks):</span>
            <strong class="tabular" style="font-size:1.35rem;color:var(--teal-dark);">$${st.sum.toLocaleString()}</strong>
          </div>
          <div class="cpa-grid-3" style="grid-template-columns:repeat(2,minmax(0,1fr));">
            ${orders.map(([z, c, amt], i) => `
              <button class="cpa-card-btn ${st.fed.includes(i) ? 'done' : ''}" onclick="CPAGames.act('u3-l1','feed',${i})">
                <strong>${z} &bull; ${c}</strong>
                <span class="tabular">${amt}</span>
              </button>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u3-l2': {
      title: 'Rocket Countdown Check!',
      goal: 'Tap the sales cards from BIGGEST down to smallest (900 → 700 → 400 → 250) to light the ladder!',
      bridge: 'In Excel, IFS checks rules from top to bottom and stops at the very FIRST match.',
      init: () => ({ step: 0, done: false, warn: false, msg: 'Tap the BIGGEST number first (900)!' }),
      act(st, a, val) {
        const order = [900, 700, 400, 250];
        if (a === 'pick') {
          if (val === order[st.step]) {
            st.step += 1; st.warn = false;
            if (st.step === order.length) { st.done = true; st.msg = 'Blast off! Top-to-bottom IFS ladder matched every tier!'; sfx('coin'); }
            else { st.msg = `Yes! ${val} locked in. Next biggest?`; sfx('snap'); }
          } else {
            st.warn = true; st.msg = `Look for ${order[st.step]} — always check the highest tier first!`; sfx('boop');
          }
        }
      },
      render(st) {
        const nums = [400, 900, 250, 700];
        const doneSet = new Set([900, 700, 400, 250].slice(0, st.step));
        return wrap(this, st, `
          <div class="cpa-row" style="justify-content:center;flex-wrap:wrap;">
            ${nums.map((n) => `
              <button class="cpa-card-btn ${doneSet.has(n) ? 'done' : ''}" style="min-width:96px;" onclick="CPAGames.act('u3-l2','pick',${n})">
                <strong class="tabular" style="font-size:1.3rem;">${n}</strong>
              </button>
            `).join('')}
          </div>
          <div class="cpa-results" style="margin-top:10px;">
            ${['Tier 1: 900', 'Tier 2: 700', 'Tier 3: 400', 'Tier 4: 250'].map((lbl, i) => `
              <span class="cpa-res ${i < st.step ? 'ok' : ''}">${lbl}</span>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u3-l3': {
      title: 'Two-Key Bonus Vault!',
      goal: 'The vault opens ONLY when BOTH switches are ON: Sales >= 500 AND Returns <= 2!',
      bridge: 'In Excel, AND(condition1, condition2) returns TRUE only when every single switch is ON.',
      init: () => ({ sw1: false, sw2: false, done: false, warn: false, msg: 'Flip BOTH switches to unlock the Bonus!' }),
      act(st, a) {
        if (a === 'sw1') st.sw1 = !st.sw1;
        if (a === 'sw2') st.sw2 = !st.sw2;
        if (st.sw1 && st.sw2) { st.done = true; st.warn = false; st.msg = 'Vault OPEN! "Bonus" unlocked because BOTH rules are TRUE!'; sfx('coin'); }
        else { st.done = false; st.msg = 'Flip the other switch too — AND needs both keys!'; sfx('snap'); }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-row" style="justify-content:center;flex-wrap:wrap;">
            <button class="cpa-card-btn ${st.sw1 ? 'done' : ''}" onclick="CPAGames.act('u3-l3','sw1')">
              <strong>Sales &ge; 500</strong>
              <span class="cpa-pill ${st.sw1 ? 'ok' : ''}">${st.sw1 ? 'TRUE (ON)' : 'OFF — Tap'}</span>
            </button>
            <button class="cpa-card-btn ${st.sw2 ? 'done' : ''}" onclick="CPAGames.act('u3-l3','sw2')">
              <strong>Returns &le; 2</strong>
              <span class="cpa-pill ${st.sw2 ? 'ok' : ''}">${st.sw2 ? 'TRUE (ON)' : 'OFF — Tap'}</span>
            </button>
          </div>
          <div class="cpa-bus" style="margin-top:12px;">
            <strong style="font-size:1.15rem;color:${st.done ? 'var(--teal-dark)' : 'var(--ink-3)'};">
              ${st.done ? 'VAULT RESULT: "Bonus"!' : 'Vault Locked — Waiting for BOTH switches'}
            </strong>
          </div>
        `, st.msg);
      },
    },

    'u3-l4': {
      title: 'Catch the Crash with a Pillow!',
      goal: '1) Run 0 ÷ 0 to see the scary #DIV/0! crash. 2) Toss the IFERROR(0) safety pillow underneath!',
      bridge: 'In Excel, IFERROR(formula, 0) wraps risky math in a cushion so dashboards stay clean.',
      init: () => ({ crashed: false, pillow: false, done: false, warn: false, msg: 'First tap "Try 0 ÷ 0" to watch what breaks!' }),
      act(st, a) {
        if (a === 'crash') {
          st.crashed = true; st.warn = true; st.msg = 'Ouch! #DIV/0! crash! Now add the IFERROR(0) Safety Pillow.'; sfx('boop');
        } else if (a === 'pillow') {
          if (!st.crashed) { st.crashed = true; }
          st.pillow = true; st.done = true; st.warn = false; st.msg = 'Soft landing! #DIV/0! turned safely into 0!'; sfx('coin');
        }
      },
      render(st) {
        const res = st.pillow ? '0' : (st.crashed ? '#DIV/0!' : 'Waiting...');
        return wrap(this, st, `
          <div class="cpa-bus">
            <div style="font-size:0.8rem;font-weight:800;color:var(--ink-3);text-transform:uppercase;">Calculator Screen</div>
            <div class="tabular" style="font-size:1.9rem;font-weight:800;margin:6px 0;color:${st.pillow ? 'var(--teal-dark)' : (st.crashed ? 'var(--orange-dark)' : 'var(--ink)')};">${res}</div>
            ${st.pillow ? '<span class="cpa-pill ok">Cushioned by IFERROR(..., 0)!</span>' : ''}
          </div>
          <div class="cpa-row" style="justify-content:center;margin-top:12px;">
            <button class="btn btn-soft btn-sm" onclick="CPAGames.act('u3-l4','crash')">Try 0 &divide; 0</button>
            <button class="btn btn-teal btn-sm" onclick="CPAGames.act('u3-l4','pillow')">Add IFERROR(0) Pillow</button>
          </div>
        `, st.msg);
      },
    },

    /* ---------- UNIT 4: Lookups & Search ---------- */
    'u4-l1': {
      title: 'Slide Right to Find the Price!',
      goal: 'Step 1: Tap P103 in Column 1. Step 2: Slide RIGHT to Column 3 to grab its price ($320)!',
      bridge: 'In Excel, VLOOKUP walks down Column 1 and slides RIGHT to the column number you pick.',
      init: () => ({ foundRow: false, done: false, warn: false, msg: 'Tap P103 in the first column!' }),
      act(st, a, cell) {
        if (a === 'pick') {
          if (cell === 'P103') { st.foundRow = true; st.warn = false; st.msg = 'Found row P103! Now slide RIGHT to tap $320 in Col 3.'; sfx('snap'); }
          else if (cell === '320' && st.foundRow) { st.done = true; st.warn = false; st.msg = 'Bingo! VLOOKUP grabbed $320 from Column 3!'; sfx('coin'); }
          else { st.warn = true; st.msg = st.foundRow ? 'Slide right on the P103 row and tap $320!' : 'Start by tapping P103 in Column 1!'; sfx('boop'); }
        }
      },
      render(st) {
        const rows = [['P101', 'Mouse', '20'], ['P102', 'Keyboard', '50'], ['P103', 'Monitor', '320']];
        return wrap(this, st, `
          <div class="cpa-mini-tbl">
            <div class="cpa-tbl-row hdr"><span>Col 1 (ID)</span><span>Col 2 (Item)</span><span>Col 3 (Price)</span></div>
            ${rows.map(([id, item, pr]) => `
              <div class="cpa-tbl-row">
                <button class="cpa-cell ${st.foundRow && id === 'P103' ? 'hl' : ''}" onclick="CPAGames.act('u4-l1','pick','${id}')">${id}</button>
                <span class="cpa-cell">${item}</span>
                <button class="cpa-cell ${st.done && pr === '320' ? 'win' : ''}" onclick="CPAGames.act('u4-l1','pick','${pr}')">$${pr}</button>
              </div>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u4-l2': {
      title: 'Drop Down Across the Row!',
      goal: 'Step 1: Tap Q3 in the top row. Step 2: Drop straight DOWN to Row 2 to grab $15,000!',
      bridge: 'In Excel, HLOOKUP walks across Row 1 horizontally and drops DOWN to your chosen row.',
      init: () => ({ foundCol: false, done: false, warn: false, msg: 'Tap Q3 across the top row!' }),
      act(st, a, cell) {
        if (a === 'pick') {
          if (cell === 'Q3') { st.foundCol = true; st.warn = false; st.msg = 'Found Q3! Now drop DOWN to tap $15,000!'; sfx('snap'); }
          else if (cell === '15000' && st.foundCol) { st.done = true; st.warn = false; st.msg = 'Awesome! HLOOKUP dropped down to $15,000!'; sfx('coin'); }
          else { st.warn = true; st.msg = st.foundCol ? 'Drop down under Q3 and tap $15,000!' : 'Tap Q3 in Row 1 first!'; sfx('boop'); }
        }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-mini-tbl">
            <div class="cpa-tbl-row" style="grid-template-columns:repeat(3,1fr);">
              ${['Q1', 'Q2', 'Q3'].map((q) => `
                <button class="cpa-cell hdr ${st.foundCol && q === 'Q3' ? 'hl' : ''}" onclick="CPAGames.act('u4-l2','pick','${q}')">${q}</button>
              `).join('')}
            </div>
            <div class="cpa-tbl-row" style="grid-template-columns:repeat(3,1fr);">
              ${['11000', '13000', '15000'].map((v) => `
                <button class="cpa-cell tabular ${st.done && v === '15000' ? 'win' : ''}" onclick="CPAGames.act('u4-l2','pick','${v}')">$${Number(v).toLocaleString()}</button>
              `).join('')}
            </div>
          </div>
        `, st.msg);
      },
    },

    'u4-l3': {
      title: 'Fly LEFT with XLOOKUP!',
      goal: 'Old VLOOKUP can only go right. Tap "Monitor" in Column B, then fly LEFT to grab "P103" in Column A!',
      bridge: 'In Excel, XLOOKUP looks left, right, up, or down — with zero column-counting mistakes.',
      init: () => ({ foundItem: false, done: false, warn: false, msg: 'Tap "Monitor" in Column B!' }),
      act(st, a, cell) {
        if (a === 'pick') {
          if (cell === 'Monitor') { st.foundItem = true; st.warn = false; st.msg = 'Now fly LEFT to grab P103 in Column A!'; sfx('snap'); }
          else if (cell === 'P103' && st.foundItem) { st.done = true; st.warn = false; st.msg = 'Zoom! XLOOKUP flew LEFT and returned P103!'; sfx('coin'); }
          else { st.warn = true; st.msg = st.foundItem ? 'Fly LEFT on Monitor\'s row to tap P103!' : 'Start by tapping Monitor in Column B!'; sfx('boop'); }
        }
      },
      render(st) {
        const rows = [['P101', 'Mouse'], ['P102', 'Keyboard'], ['P103', 'Monitor']];
        return wrap(this, st, `
          <div class="cpa-mini-tbl">
            <div class="cpa-tbl-row hdr" style="grid-template-columns:1fr 1fr;"><span>Col A (ID &larr;)</span><span>Col B (Start Here)</span></div>
            ${rows.map(([id, item]) => `
              <div class="cpa-tbl-row" style="grid-template-columns:1fr 1fr;">
                <button class="cpa-cell ${st.done && id === 'P103' ? 'win' : ''}" onclick="CPAGames.act('u4-l3','pick','${id}')">${id}</button>
                <button class="cpa-cell ${st.foundItem && item === 'Monitor' ? 'hl' : ''}" onclick="CPAGames.act('u4-l3','pick','${item}')">${item}</button>
              </div>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u4-l4': {
      title: 'Team-Up Spies: MATCH + INDEX!',
      goal: 'Spy #1 (MATCH) finds that Tablet is in Locker #4. Spy #2 (INDEX) opens Locker #4 to reveal "P104"!',
      bridge: 'In Excel, INDEX(result_col, MATCH(target, search_col, 0)) works on EVERY Excel version ever made.',
      init: () => ({ matched: false, done: false, warn: false, msg: 'Send Spy #1 (MATCH) to find Tablet\'s locker number!' }),
      act(st, a) {
        if (a === 'match') {
          st.matched = true; st.warn = false; st.msg = 'Spy #1 says: "Tablet is in Locker #4!" Now send Spy #2 (INDEX)!'; sfx('snap');
        } else if (a === 'index') {
          if (!st.matched) { st.warn = true; st.msg = 'Send Spy #1 (MATCH) first to get the locker number!'; sfx('boop'); }
          else { st.done = true; st.warn = false; st.msg = 'Locker #4 popped open! ID is "P104"!'; sfx('coin'); }
        }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-row" style="justify-content:center;flex-wrap:wrap;">
            <button class="cpa-card-btn ${st.matched ? 'done' : ''}" onclick="CPAGames.act('u4-l4','match')">
              <strong>Spy #1: MATCH</strong>
              <span>Find "Tablet"</span>
              <span class="cpa-pill ${st.matched ? 'ok' : ''}">${st.matched ? 'Locker #4!' : 'Tap to Run'}</span>
            </button>
            <button class="cpa-card-btn ${st.done ? 'done' : ''}" onclick="CPAGames.act('u4-l4','index')">
              <strong>Spy #2: INDEX</strong>
              <span>Open Locker #4</span>
              <span class="cpa-pill ${st.done ? 'ok' : ''}">${st.done ? 'Code: P104!' : 'Tap to Open'}</span>
            </button>
          </div>
        `, st.msg);
      },
    },

    /* ---------- UNIT 5: Pivots, Margins, Power Query & Goal Seek ---------- */
    'u5-l1': {
      title: 'Toss Orders into the North Pivot Bucket!',
      goal: 'Tap all 3 North orders to drop them into the North Bucket and total $17,700!',
      bridge: 'A Pivot Table does this sorting for 100,000 rows automatically in half a second!',
      init: () => ({ tossed: [], total: 0, done: false, warn: false, msg: 'Find all 3 North orders and drop them in!' }),
      act(st, a, idx) {
        const rows = [
          { r: 'North', v: 4200 }, { r: 'South', v: 3100 }, { r: 'North', v: 6100 },
          { r: 'West', v: 2900 }, { r: 'North', v: 7400 },
        ];
        if (a === 'toss') {
          if (st.tossed.includes(idx)) return;
          const item = rows[idx];
          if (item.r === 'North') {
            st.tossed.push(idx); st.total += item.v; st.warn = false;
            if (st.total === 17700) { st.done = true; st.msg = 'North Pivot Bucket complete! Total = $17,700!'; sfx('coin'); }
            else { st.msg = `Plunk! +$${item.v.toLocaleString()}. Total so far: $${st.total.toLocaleString()}.`; sfx('snap'); }
          } else {
            st.warn = true; st.msg = `Oops, that order is ${item.r}! Only toss North orders here.`; sfx('boop');
          }
        }
      },
      render(st) {
        const rows = [['North', 4200], ['South', 3100], ['North', 6100], ['West', 2900], ['North', 7400]];
        return wrap(this, st, `
          <div class="cpa-bank">
            <span>North Pivot Bucket:</span>
            <strong class="tabular" style="font-size:1.35rem;color:var(--teal-dark);">$${st.total.toLocaleString()}</strong>
          </div>
          <div class="cpa-row" style="justify-content:center;flex-wrap:wrap;">
            ${rows.map(([r, v], i) => `
              <button class="cpa-chip-btn ${st.tossed.includes(i) ? 'used-soft' : ''}" onclick="CPAGames.act('u5-l1','toss',${i})">
                ${r} $${v.toLocaleString()}
              </button>
            `).join('')}
          </div>
        `, st.msg);
      },
    },

    'u5-l2': {
      title: 'Slice Out the Cost to See Profit!',
      goal: 'You sold a bike for $1,000 and it cost $600 to build. Tap "Slice Out Cost" to see your Profit Margin!',
      bridge: 'In Excel, Margin % = (Revenue − Cost) / Revenue = 400 / 1,000 = 0.40 (40%).',
      init: () => ({ sliced: false, done: false, warn: false, msg: 'Tap the button to cut away the $600 cost bar!' }),
      act(st, a) {
        if (a === 'slice') {
          st.sliced = true; st.done = true; st.warn = false;
          st.msg = 'Nice slice! Profit is $400 out of $1,000 = 40% (0.4)!'; sfx('coin');
        }
      },
      render(st) {
        return wrap(this, st, `
          <div class="cpa-bar-split">
            <div class="cpa-split-cost" style="width:60%;opacity:${st.sliced ? 0.35 : 1};">Cost $600</div>
            <div class="cpa-split-prof" style="width:40%;">${st.sliced ? 'Profit $400 (40%!)' : '$400 left'}</div>
          </div>
          <div style="text-align:center;margin-top:14px;">
            <button class="btn btn-teal btn-sm" onclick="CPAGames.act('u5-l2','slice')">Slice Out Cost ($600)</button>
          </div>
        `, st.msg);
      },
    },

    'u5-l3': {
      title: 'LEGO Washing Machine!',
      goal: 'Wash the messy text "  north  ": 1) Tap TRIM to scrub spaces. 2) Tap PROPER to capitalize the N!',
      bridge: 'In Excel & Power Query, stacking TRIM → PROPER turns messy exports into clean "North" automatically.',
      init: () => ({ trimmed: false, propered: false, done: false, warn: false, msg: 'Step 1: Press TRIM to scrub extra spaces!' }),
      act(st, a) {
        if (a === 'trim') {
          st.trimmed = true; st.warn = false; st.msg = 'Spaces gone! Now press PROPER to fix the capital N!'; sfx('snap');
        } else if (a === 'proper') {
          if (!st.trimmed) { st.warn = true; st.msg = 'Press TRIM first to wash off the spaces!'; sfx('boop'); }
          else { st.propered = true; st.done = true; st.warn = false; st.msg = 'Sparkly clean! "  north  " → "North"!'; sfx('coin'); }
        }
      },
      render(st) {
        const txt = st.propered ? '"North"' : (st.trimmed ? '"north"' : '"  north  "');
        return wrap(this, st, `
          <div class="cpa-bus">
            <div style="font-size:0.76rem;font-weight:800;color:var(--ink-3);text-transform:uppercase;">Washer Drum</div>
            <strong class="tabular" style="font-size:1.75rem;display:block;margin:6px 0;color:${st.done ? 'var(--teal-dark)' : 'var(--ink)'};">${txt}</strong>
          </div>
          <div class="cpa-row" style="justify-content:center;margin-top:12px;">
            <button class="btn ${st.trimmed ? 'btn-soft' : 'btn-orange'} btn-sm" onclick="CPAGames.act('u5-l3','trim')">1. TRIM Spaces</button>
            <button class="btn ${st.propered ? 'btn-teal' : 'btn-soft'} btn-sm" onclick="CPAGames.act('u5-l3','proper')">2. PROPER Case</button>
          </div>
        `, st.msg);
      },
    },

    'u5-l4': {
      title: 'Reverse Profit Slider!',
      goal: 'Each toy earns $20 profit after $2,000 fixed rent. Slide until total Profit hits EXACTLY $5,000!',
      bridge: 'Excel Goal Seek slides the input backward automatically to hit any target number you ask for!',
      init: () => ({ units: 200, done: false, warn: false, msg: 'Slide left or right to reach $5,000 Profit!' }),
      act(st, a, val) {
        if (a === 'slide') {
          st.units = Number(val);
          const profit = 20 * st.units - 2000;
          if (profit === 5000) { st.done = true; st.warn = false; st.msg = 'BULLSEYE! 350 toys × $20 − $2,000 = $5,000 Profit!'; sfx('coin'); }
          else { st.done = false; st.warn = false; st.msg = `At ${st.units} toys, Profit is $${profit.toLocaleString()}. Aim for $5,000!`; }
        }
      },
      render(st) {
        const profit = 20 * st.units - 2000;
        return wrap(this, st, `
          <div class="cpa-bus">
            <div style="font-size:0.86rem;font-weight:700;">Toys Sold: <strong class="tabular" id="cpa-u5l4-u">${st.units}</strong> &rarr; Profit: <strong class="tabular" id="cpa-u5l4-p" style="font-size:1.35rem;color:${profit === 5000 ? 'var(--teal-dark)' : 'var(--orange-dark)'};">$${profit.toLocaleString()}</strong></div>
            <input type="range" min="100" max="450" step="25" value="${st.units}" style="width:100%;margin-top:14px;accent-color:var(--orange);"
              oninput="(function(v){var pr=20*Number(v)-2000;var u=document.getElementById('cpa-u5l4-u');var p=document.getElementById('cpa-u5l4-p');if(u)u.textContent=v;if(p){p.textContent='$'+pr.toLocaleString();p.style.color=pr===5000?'var(--teal-dark)':'var(--orange-dark)';}})(this.value)"
              onchange="CPAGames.act('u5-l4','slide',this.value)" />
            <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--ink-3);font-weight:700;">
              <span>100 toys</span><span>Target: $5,000</span><span>450 toys</span>
            </div>
          </div>
        `, st.msg);
      },
    },
  };

  function renderGame(id) {
    const def = GAMES[id];
    if (!def) return '';
    return def.render(getGameState(id));
  }

  global.CPAGames = { GAMES, renderGame, act, isCompleted, resetGame };
})(typeof window !== 'undefined' ? window : globalThis);
