/* =========================================================
   js/motionVisualizer.js
   1. Animated Step-by-Step Motion Mini-Lessons (Flow-Style)
   2. Interactive Live Pivot Table Builder + Slicers + Chart
   3. Interactive Power Query ETL Pipeline Simulator
   4. Interactive Goal Seek (What-If) Reverse Calculator
   ========================================================= */

(function (global) {
  'use strict';

  /* ---------- 1. Motion Step Player ---------- */
  const motionState = {};

  function renderMotionLesson(id, steps) {
    motionState[id] = { steps, idx: 0, timer: null };
    return `
      <div class="motion-card" id="motion-${id}">
        <div class="motion-header">
          <div>
            <span class="badge badge-violet">Animated Motion Walkthrough</span>
            <span style="font-size:0.82rem;color:var(--ink-muted);margin-left:8px;" id="motion-counter-${id}">Step 1 of ${steps.length}</span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-outline" onclick="MotionViz.prev('${id}')">&larr; Prev</button>
            <button class="btn btn-sm btn-primary" id="motion-play-${id}" onclick="MotionViz.togglePlay('${id}')">&#9654; Auto-Play</button>
            <button class="btn btn-sm btn-outline" onclick="MotionViz.next('${id}')">Next &rarr;</button>
          </div>
        </div>
        <div class="motion-stage" id="motion-stage-${id}">
          ${buildStageHTML(steps[0])}
        </div>
      </div>
    `;
  }

  function buildStageHTML(step) {
    const blocks = (step.blocks || []).map((b) => {
      if (b.arrow) return `<span class="m-arrow">&rarr;</span>`;
      const cls = b.state ? ` ${b.state}` : '';
      return `<div class="m-block${cls}">${b.label}</div>`;
    }).join('');
    return `
      <div class="motion-blocks">${blocks}</div>
      <div class="motion-step-caption">${step.caption}</div>
    `;
  }

  function updateMotionDOM(id) {
    const st = motionState[id];
    if (!st) return;
    const stage = document.getElementById(`motion-stage-${id}`);
    const counter = document.getElementById(`motion-counter-${id}`);
    if (stage) stage.innerHTML = buildStageHTML(st.steps[st.idx]);
    if (counter) counter.textContent = `Step ${st.idx + 1} of ${st.steps.length}`;
  }

  function stopMotion(id) {
    const st = motionState[id];
    if (!st) return;
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    const btn = document.getElementById(`motion-play-${id}`);
    if (btn) btn.innerHTML = '&#9654; Auto-Play';
  }

  function next(id) {
    const st = motionState[id];
    if (!st) return;
    st.idx = (st.idx + 1) % st.steps.length;
    updateMotionDOM(id);
  }

  function prev(id) {
    const st = motionState[id];
    if (!st) return;
    st.idx = (st.idx - 1 + st.steps.length) % st.steps.length;
    updateMotionDOM(id);
  }

  function togglePlay(id) {
    const st = motionState[id];
    if (!st) return;
    if (st.timer) {
      stopMotion(id);
      return;
    }
    const btn = document.getElementById(`motion-play-${id}`);
    if (btn) btn.innerHTML = '&#9632; Pause';
    st.timer = setInterval(() => {
      st.idx = (st.idx + 1) % st.steps.length;
      updateMotionDOM(id);
    }, 2200);
  }

  /* ---------- 2. Interactive Live Pivot Table Builder ---------- */
  const PIVOT_RAW_DATA = [
    { Month: 'Jan', Region: 'North', Category: 'Snacks',  Channel: 'Store',  Revenue: 4200, Cost: 2500, Units: 140 },
    { Month: 'Jan', Region: 'South', Category: 'Drinks',  Channel: 'Online', Revenue: 5600, Cost: 3100, Units: 200 },
    { Month: 'Jan', Region: 'East',  Category: 'Snacks',  Channel: 'Online', Revenue: 3100, Cost: 1900, Units: 105 },
    { Month: 'Feb', Region: 'North', Category: 'Drinks',  Channel: 'Online', Revenue: 6100, Cost: 3400, Units: 210 },
    { Month: 'Feb', Region: 'South', Category: 'Snacks',  Channel: 'Store',  Revenue: 4800, Cost: 2700, Units: 160 },
    { Month: 'Feb', Region: 'West',  Category: 'Dairy',   Channel: 'Store',  Revenue: 5200, Cost: 3600, Units: 130 },
    { Month: 'Mar', Region: 'North', Category: 'Dairy',   Channel: 'Online', Revenue: 7400, Cost: 4600, Units: 185 },
    { Month: 'Mar', Region: 'East',  Category: 'Drinks',  Channel: 'Store',  Revenue: 4900, Cost: 2800, Units: 175 },
    { Month: 'Mar', Region: 'West',  Category: 'Snacks',  Channel: 'Online', Revenue: 6800, Cost: 3700, Units: 225 },
    { Month: 'Mar', Region: 'South', Category: 'Dairy',   Channel: 'Online', Revenue: 5900, Cost: 3800, Units: 150 },
  ];

  const pivotCfg = {
    rowField: 'Region',
    colField: 'None',
    valField: 'Revenue',
    agg: 'SUM',
    slicerChannel: 'ALL',
    showPct: false,
  };

  function renderPivotLab(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;

    const filtered = PIVOT_RAW_DATA.filter((r) =>
      pivotCfg.slicerChannel === 'ALL' ? true : r.Channel === pivotCfg.slicerChannel
    );

    const rowKeys = [...new Set(filtered.map((r) => r[pivotCfg.rowField]))].sort();
    const colKeys = pivotCfg.colField === 'None'
      ? ['Total']
      : [...new Set(filtered.map((r) => r[pivotCfg.colField]))].sort();

    function calcMetric(rows) {
      if (!rows.length) return 0;
      if (pivotCfg.valField === 'ProfitMargin') {
        const rev = rows.reduce((s, r) => s + r.Revenue, 0);
        const cost = rows.reduce((s, r) => s + r.Cost, 0);
        return rev ? Math.round(((rev - cost) / rev) * 1000) / 10 : 0;
      }
      if (pivotCfg.agg === 'COUNT') return rows.length;
      const sum = rows.reduce((s, r) => s + r[pivotCfg.valField], 0);
      if (pivotCfg.agg === 'AVERAGE') return Math.round(sum / rows.length);
      return sum;
    }

    const grandTotal = calcMetric(filtered);
    const rowTotals = {};
    const matrix = {};
    for (const rk of rowKeys) {
      const rRows = filtered.filter((r) => r[pivotCfg.rowField] === rk);
      rowTotals[rk] = calcMetric(rRows);
      matrix[rk] = {};
      for (const ck of colKeys) {
        const cRows = pivotCfg.colField === 'None'
          ? rRows
          : rRows.filter((r) => r[pivotCfg.colField] === ck);
        matrix[rk][ck] = calcMetric(cRows);
      }
    }

    const maxRow = Math.max(1, ...Object.values(rowTotals));
    const fmt = (v) => {
      if (pivotCfg.valField === 'ProfitMargin') return v + '%';
      if (pivotCfg.showPct && pivotCfg.agg === 'SUM' && grandTotal > 0) {
        return Math.round((v / grandTotal) * 1000) / 10 + '%';
      }
      if (pivotCfg.valField === 'Revenue' || pivotCfg.valField === 'Cost') return '$' + v.toLocaleString();
      return v.toLocaleString();
    };

    el.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="badge badge-emerald">Interactive Live Pivot Table Builder</span>
            <h3 style="margin-top:6px;font-family:var(--font-serif);font-size:1.3rem;">Toy-Bucket Sorter: Slice 10 Sales Rows Instantly</h3>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;font-weight:700;cursor:pointer;">
            <input type="checkbox" ${pivotCfg.showPct ? 'checked' : ''} onchange="MotionViz.updatePivot('${containerId}','showPct',this.checked)" />
            Show as % of Grand Total
          </label>
        </div>

        <div class="pivot-controls">
          <div class="pivot-box">
            <label>Rows (Buckets)</label>
            <select onchange="MotionViz.updatePivot('${containerId}','rowField',this.value)">
              ${['Region', 'Category', 'Month', 'Channel'].map((f) => `<option value="${f}" ${pivotCfg.rowField === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="pivot-box">
            <label>Columns (Split By)</label>
            <select onchange="MotionViz.updatePivot('${containerId}','colField',this.value)">
              ${['None', 'Category', 'Channel', 'Month'].map((f) => `<option value="${f}" ${pivotCfg.colField === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="pivot-box">
            <label>Values (Measure)</label>
            <select onchange="MotionViz.updatePivot('${containerId}','valField',this.value)">
              <option value="Revenue" ${pivotCfg.valField === 'Revenue' ? 'selected' : ''}>Revenue ($)</option>
              <option value="Units" ${pivotCfg.valField === 'Units' ? 'selected' : ''}>Units Sold</option>
              <option value="Cost" ${pivotCfg.valField === 'Cost' ? 'selected' : ''}>Cost ($)</option>
              <option value="ProfitMargin" ${pivotCfg.valField === 'ProfitMargin' ? 'selected' : ''}>Calculated Field: Margin %</option>
            </select>
          </div>
          <div class="pivot-box">
            <label>Summarize By</label>
            <select onchange="MotionViz.updatePivot('${containerId}','agg',this.value)" ${pivotCfg.valField === 'ProfitMargin' ? 'disabled' : ''}>
              <option value="SUM" ${pivotCfg.agg === 'SUM' ? 'selected' : ''}>SUM (Add All)</option>
              <option value="AVERAGE" ${pivotCfg.agg === 'AVERAGE' ? 'selected' : ''}>AVERAGE</option>
              <option value="COUNT" ${pivotCfg.agg === 'COUNT' ? 'selected' : ''}>COUNT (Orders)</option>
            </select>
          </div>
        </div>

        <div class="slicer-row">
          <span style="font-size:0.8rem;font-weight:800;color:var(--ink-subtle);text-transform:uppercase;">Slicer (Channel Filter):</span>
          ${['ALL', 'Online', 'Store'].map((ch) => `
            <button class="slicer-chip ${pivotCfg.slicerChannel === ch ? 'active' : ''}"
              onclick="MotionViz.updatePivot('${containerId}','slicerChannel','${ch}')">
              ${ch === 'ALL' ? 'All Channels' : ch}
            </button>
          `).join('')}
        </div>

        <div class="grid-2" style="align-items:start;">
          <div class="excel-grid-wrap">
            <table class="excel-table">
              <thead>
                <tr>
                  <th>${pivotCfg.rowField}</th>
                  ${colKeys.map((ck) => `<th>${ck}</th>`).join('')}
                  ${pivotCfg.colField !== 'None' ? '<th>Grand Total</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${rowKeys.map((rk) => `
                  <tr>
                    <td class="hdr-cell">${rk}</td>
                    ${colKeys.map((ck) => `<td>${fmt(matrix[rk][ck])}</td>`).join('')}
                    ${pivotCfg.colField !== 'None' ? `<td style="font-weight:800;background:var(--lavender);">${fmt(rowTotals[rk])}</td>` : ''}
                  </tr>
                `).join('')}
                <tr>
                  <td class="hdr-cell" style="background:var(--mint);">Grand Total</td>
                  ${colKeys.map((ck) => {
                    const colRows = pivotCfg.colField === 'None' ? filtered : filtered.filter((r) => r[pivotCfg.colField] === ck);
                    return `<td style="font-weight:800;background:var(--mint);">${fmt(calcMetric(colRows))}</td>`;
                  }).join('')}
                  ${pivotCfg.colField !== 'None' ? `<td style="font-weight:800;background:var(--lavender);">${fmt(grandTotal)}</td>` : ''}
                </tr>
              </tbody>
            </table>
          </div>

          <div class="card-soft">
            <div style="font-size:0.78rem;font-weight:800;text-transform:uppercase;color:var(--ink-subtle);margin-bottom:10px;">
              Instant Executive Bar Chart
            </div>
            ${rowKeys.map((rk) => {
              const pctWidth = Math.max(8, Math.round((rowTotals[rk] / maxRow) * 100));
              return `
                <div class="bar-visual-row">
                  <div class="bar-label">${rk}</div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${pctWidth}%">${fmt(rowTotals[rk])}</div>
                  </div>
                </div>
              `;
            }).join('')}
            <p style="font-size:0.8rem;color:var(--ink-muted);margin-top:10px;">
              <strong>Analyst Insight:</strong> No manual formulas needed! Changing Slicer or Rows recalculates all metrics in 1 click. Try switching Values to <em>Calculated Field: Margin %</em>!
            </p>
          </div>
        </div>
      </div>
    `;
  }

  function updatePivot(containerId, key, value) {
    pivotCfg[key] = value;
    renderPivotLab(containerId);
  }

  /* ---------- 3. Interactive Power Query ETL Simulator ---------- */
  const pqSteps = [
    {
      title: 'Step 0: Raw Messy CSV Drop',
      desc: 'This is how real company data arrives: blank rows, extra spaces, and months stretched across columns (wide format).',
      headers: ['Region', 'Jan_Sales', 'Feb_Sales'],
      rows: [
        ['  north ', '1200', '1500'],
        ['', '', ''],
        ['SOUTH', '900', '1100'],
      ],
    },
    {
      title: 'Step 1: Remove Blank Rows',
      desc: 'Click "Remove Empty" once — Power Query records this step forever like a robot recipe.',
      headers: ['Region', 'Jan_Sales', 'Feb_Sales'],
      rows: [
        ['  north ', '1200', '1500'],
        ['SOUTH', '900', '1100'],
      ],
    },
    {
      title: 'Step 2: Trim & Capitalize Text',
      desc: 'Fixes "  north " and "SOUTH" into clean "North" and "South" so Pivot Tables never split them into duplicates.',
      headers: ['Region', 'Jan_Sales', 'Feb_Sales'],
      rows: [
        ['North', '1200', '1500'],
        ['South', '900', '1100'],
      ],
    },
    {
      title: 'Step 3: Unpivot Month Columns (BA Superpower!)',
      desc: 'Turns wide month columns into a clean tall table (Region | Month | Sales). Now Pivot Tables & Power BI can analyze it effortlessly!',
      headers: ['Region', 'Month', 'Sales'],
      rows: [
        ['North', 'Jan', '1200'],
        ['North', 'Feb', '1500'],
        ['South', 'Jan', '900'],
        ['South', 'Feb', '1100'],
      ],
    },
  ];
  let pqCurrent = 0;

  function renderPowerQueryLab(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const s = pqSteps[pqCurrent];
    el.innerHTML = `
      <div class="card">
        <span class="badge badge-cobalt">Power Query ETL Robot</span>
        <h3 style="margin:6px 0 4px;font-family:var(--font-serif);font-size:1.3rem;">Clean Messy Data Once &rarr; Click Refresh Forever</h3>
        <p style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:14px;">
          Class-1 Analogy: Imagine a LEGO washing machine. You drop dirty bricks in, set 3 buttons once, and next month you just press <strong>Refresh</strong>!
        </p>
        <div class="slicer-row">
          ${pqSteps.map((st, idx) => `
            <button class="slicer-chip ${pqCurrent === idx ? 'active' : ''}"
              onclick="MotionViz.setPQStep('${containerId}', ${idx})">
              ${idx}. ${st.title.split(': ')[1]}
            </button>
          `).join('')}
        </div>
        <div class="motion-step-caption" style="margin-bottom:12px;">
          <strong>${s.title}:</strong> ${s.desc}
        </div>
        <div class="excel-grid-wrap">
          <table class="excel-table">
            <thead><tr>${s.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>
              ${s.rows.map((r) => `<tr>${r.map((c) => `<td>${c === '' ? '<em style="color:var(--pink);">(blank)</em>' : c}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function setPQStep(containerId, idx) {
    pqCurrent = idx;
    renderPowerQueryLab(containerId);
  }

  /* ---------- 4. Interactive Goal Seek Simulator ---------- */
  function renderGoalSeekLab(containerId, targetProfit = 5000) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const price = 50;
    const unitCost = 30;
    const fixedCost = 2000;
    const marginPerUnit = price - unitCost; // 20
    const requiredUnits = Math.ceil((targetProfit + fixedCost) / marginPerUnit);
    const revenue = requiredUnits * price;

    el.innerHTML = `
      <div class="card">
        <span class="badge badge-amber">What-If Analysis: Goal Seek</span>
        <h3 style="margin:6px 0 4px;font-family:var(--font-serif);font-size:1.3rem;">The Reverse Calculator (Boss Asks: "How Many Units to Hit Profit?")</h3>
        <p style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:14px;">
          Price = <strong>$50</strong> | Cost per Toy = <strong>$30</strong> | Shop Rent = <strong>$2,000</strong>. Slide your boss's profit goal and watch Goal Seek solve backward!
        </p>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
          <label style="font-weight:800;font-size:0.9rem;">Target Profit: <span style="color:var(--forest);font-family:var(--font-sans);">$${Number(targetProfit).toLocaleString()}</span></label>
          <input type="range" min="0" max="20000" step="500" value="${targetProfit}" style="flex:1;min-width:200px;accent-color:var(--forest);"
            oninput="MotionViz.renderGoalSeekLab('${containerId}', Number(this.value))" />
        </div>
        <div class="grid-3">
          <div class="card-soft">
            <div style="font-size:0.75rem;font-weight:800;color:var(--ink-subtle);text-transform:uppercase;">Solved Units Needed</div>
            <div style="font-size:1.6rem;font-family:var(--font-sans);font-weight:800;color:var(--forest);">${requiredUnits.toLocaleString()} units</div>
          </div>
          <div class="card-soft">
            <div style="font-size:0.75rem;font-weight:800;color:var(--ink-subtle);text-transform:uppercase;">Required Revenue</div>
            <div style="font-size:1.6rem;font-family:var(--font-sans);font-weight:800;color:var(--ink);">$${revenue.toLocaleString()}</div>
          </div>
          <div class="card-soft">
            <div style="font-size:0.75rem;font-weight:800;color:var(--ink-subtle);text-transform:uppercase;">Break-Even Point ($0 Profit)</div>
            <div style="font-size:1.6rem;font-family:var(--font-sans);font-weight:800;color:var(--signal);">100 units</div>
          </div>
        </div>
      </div>
    `;
  }

  global.MotionViz = {
    renderMotionLesson,
    next,
    prev,
    togglePlay,
    stopMotion,
    renderPivotLab,
    updatePivot,
    renderPowerQueryLab,
    setPQStep,
    renderGoalSeekLab,
  };
})(typeof window !== 'undefined' ? window : globalThis);
