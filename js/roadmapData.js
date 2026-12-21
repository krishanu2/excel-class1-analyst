/* =========================================================
   js/roadmapData.js
   3-Month Job-Ready Business Analyst Saga (The Stark Solution)
   - Days 1-2: Excel Mastery Sprint -> LIVE NOW!
   - Days 3-90: Stats, SQL, Power BI, Tableau, BA Job Prep -> COMING SOON
   ========================================================= */

(function (global) {
  'use strict';

  const ROADMAP_MODULES = [
    {
      id: 'ba-excel',
      phase: 'ACT I • Days 1–2 (LIVE NOW)',
      status: 'LIVE',
      title: 'Excel for Business Analysts — Survive the First Incursion',
      analogy: 'From Logan, Deadpool & OG Spider-Man’s Earth-10005 collision to Steve Rogers’ Earth-828 secret and Doctor Doom’s Battleworld Exam — master real analyst Excel in 2 days with zero fluff!',
      topics: [
        'Chapter 1 (Earth-828 Vault): $ Locks, SUBSTITUTE, UNIQUE & Steve/Peggy Family Guardrails',
        'Chapter 2 (Multiverse Rift 828→616): RIGHT/MID/LEFT, TEXTJOIN, AVERAGE & DATEDIF',
        'Chapter 3 (God Loki’s TVA World Tree): SUMIFS, SORT, IF/AND & IFERROR Crash Shields',
        'Chapter 4 (Earth-10005 & Stark Blueprints): VLOOKUP, HLOOKUP, XLOOKUP & INDEX+MATCH',
        'Chapter 5 (Wakanda Coalition): Pivot Tables, Profit Margin %, Power Query ETL & Goal Seek',
        'Day 2 Final Exam (Battleworld Throne): 100-Mark Doctor Doom Gauntlet (80+ = Certified!)',
      ],
      videoSource: {
        label: 'Computer Tech Academy — MS Excel Full Course (4hv6R3aUSjs) + BA Upgrades',
        url: 'https://www.youtube.com/watch?v=4hv6R3aUSjs',
      },
      actionLabel: 'Continue 2-Day Excel Saga',
      actionView: 'world',
    },
    {
      id: 'ba-stats',
      phase: 'ACT II • Month 1 (Days 3–12) • COMING SOON',
      status: 'COMING_SOON',
      title: 'Business Statistics & KPIs — Protecting Steve’s Family Signal',
      analogy: 'Use Steve Rogers & Reed Richards’ signal math to tell a real Multiverse Incursion emergency apart from normal Tuesday noise!',
      topics: [
        'Mean vs Median vs Mode (Why Median beats Mean for salaries & order sizes)',
        'Standard Deviation, Outliers & Percentiles (P50, P90, P99 SLA tracking)',
        'Core Business KPIs: CAC, LTV, Churn Rate, Conversion Funnel, YoY & MoM Growth',
        'A/B Testing Intuition & Correlation vs Causation',
      ],
      videoSource: {
        label: 'Planned 3D Interactive Track (Class-1 Mode + Live KPI Simulators)',
        url: null,
      },
    },
    {
      id: 'ba-sql',
      phase: 'ACT III • Month 2 (Days 13–40) • COMING SOON',
      status: 'COMING_SOON',
      title: 'SQL Databases — Rescuing Logan, Deadpool & OG Spider-Man',
      analogy: 'Excel holds 1 million rows; SQL is the Stark Solution database engine that pulls exact answers from 100 million Battleworld rows in 1 second!',
      topics: [
        'SELECT, WHERE, DISTINCT, ORDER BY, LIMIT (Asking your first database questions)',
        'GROUP BY, HAVING & Aggregate KPIs (Pivot Tables in 4 lines of SQL!)',
        'INNER JOIN, LEFT JOIN, SELF JOIN (XLOOKUP for 100-million-row databases)',
        'CASE WHEN, Subqueries, CTEs (WITH) & Window Functions (RANK, ROW_NUMBER, Running Totals)',
      ],
      videoSource: {
        label: 'Curated Track: Alex The Analyst SQL Bootcamp (Interactive SQL Lab Coming Soon)',
        url: 'https://www.youtube.com/@AlexTheAnalyst',
      },
    },
    {
      id: 'ba-powerbi',
      phase: 'ACT IV • Month 2 (Days 41–62) • COMING SOON',
      status: 'COMING_SOON',
      title: 'Power BI & DAX — Rebuilding Loki’s TVA World Tree',
      analogy: 'Upgrade your Excel Pivot Tables into live, auto-refreshing Yggdrasil command dashboards that executives love!',
      topics: [
        'Power Query ETL (Clean, Unpivot, Merge & Append multiple data sources)',
        'Star Schema Data Modeling (Fact Tables vs Dimension Tables, 1-to-Many relationships)',
        'DAX Essentials: Measures vs Calculated Columns, CALCULATE, Time Intelligence (YTD, YoY)',
        'Executive Dashboard Design, Drill-Throughs & Row-Level Security',
      ],
      videoSource: {
        label: 'Curated Track: Luke Barousse & Chandoo Power BI Full Courses (Coming Soon)',
        url: null,
      },
    },
    {
      id: 'ba-tableau',
      phase: 'ACT V • Month 3 (Days 63–74) • COMING SOON',
      status: 'COMING_SOON',
      title: 'Tableau Visual Stories — Activating the Stark Solution',
      analogy: 'Present the Stark Solution to the Multiverse Council with crystal-clear interactive visual stories that win every boardroom!',
      topics: [
        'Dimensions vs Measures & Blue (Discrete) vs Green (Continuous) Pills',
        'Calculated Fields, Parameters & Level of Detail (LOD) Expressions (FIXED/INCLUDE/EXCLUDE)',
        'Dual-Axis Charts, Filters, Dashboard Actions & Executive Story Points',
      ],
      videoSource: {
        label: 'Planned Interactive Tableau Visual Builder & Story Module (Coming Soon)',
        url: null,
      },
    },
    {
      id: 'ba-core',
      phase: 'ACT VI • Month 3 (Days 75–90) • COMING SOON',
      status: 'COMING_SOON',
      title: 'BA Core Frameworks, Portfolio & Landing Your Job in 3 Months',
      analogy: 'Restore the Multiverse and walk into Business Analyst interviews with a real portfolio: BRDs, Agile/Jira stories, BPMN flows, and live case-study proof!',
      topics: [
        'Root Cause Analysis (5 Whys, Fishbone), Gap Analysis & RACI Stakeholder Matrix',
        'Writing Crystal-Clear BRD, FRD & Non-Functional Requirements',
        'Agile/Scrum & Jira: Epics, User Stories ("As a... I want... So that...") & Acceptance Criteria',
        'Process Mapping (BPMN As-Is vs To-Be), UAT Testing, Resume & Mock Job Interviews',
      ],
      videoSource: {
        label: 'Planned End-to-End BA Capstone & 3-Month Job-Ready Interview Simulator',
        url: null,
      },
    },
  ];

  global.RoadmapData = {
    ROADMAP_MODULES,
  };
})(typeof window !== 'undefined' ? window : globalThis);
