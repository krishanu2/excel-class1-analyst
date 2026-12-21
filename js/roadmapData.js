/* =========================================================
   js/roadmapData.js
   3-Month Business Analyst Roadmap
   - Days 1-2: Excel Mastery Sprint -> LIVE NOW!
   - SQL, Power BI, Tableau, Statistics, BA Frameworks -> COMING SOON
   ========================================================= */

(function (global) {
  'use strict';

  const ROADMAP_MODULES = [
    {
      id: 'ba-excel',
      phase: 'Days 1–2 (Month 1 Kickoff)',
      status: 'LIVE',
      title: 'Excel for Business Analysts — 2-Day Zero-Fluff Sprint',
      analogy: 'Your first analyst superpower: turning messy tables into crisp answers, Pivot dashboards, and automated models.',
      topics: [
        'Unit 1: Grid, $ Locks, Text-to-Columns, Remove Duplicates, UNIQUE, Data Validation',
        'Unit 2: Text Surgery (LEFT/RIGHT/MID/TRIM/TEXTJOIN), Core KPI Math & Date SLA Math',
        'Unit 3: SUMIFS, COUNTIFS, SORT/FILTER, IF/AND/OR/IFS, Error Hunting & IFERROR',
        'Unit 4: Table Matchmakers — VLOOKUP, HLOOKUP, XLOOKUP & INDEX+MATCH',
        'Unit 5: Pivot Tables, Calculated Fields, Slicers, Power Query ETL & Goal Seek',
        'Day 2 Exam: 100-Mark Mastery Test (25 MCQs + 10 Live Spreadsheet Problems)',
      ],
      videoSource: {
        label: 'Computer Tech Academy — MS Excel Full Course (4hv6R3aUSjs) + BA Upgrades',
        url: 'https://www.youtube.com/watch?v=4hv6R3aUSjs',
      },
      actionLabel: 'Open 5-Unit Excel Studio',
      actionView: 'studio',
    },
    {
      id: 'ba-stats',
      phase: 'Month 1 — Days 3–12',
      status: 'COMING_SOON',
      title: 'Business Statistics, KPIs & Data Storytelling',
      analogy: 'How to tell if a sudden sales drop is a real emergency or just normal Tuesday weather.',
      topics: [
        'Mean vs Median vs Mode (Why Median beats Mean for salaries & order sizes)',
        'Standard Deviation, Outliers & Percentiles (P50, P90, P99 SLA tracking)',
        'Core Business KPIs: CAC, LTV, Churn Rate, Conversion Funnel, YoY & MoM Growth',
        'A/B Testing Intuition & Correlation vs Causation',
      ],
      videoSource: {
        label: 'Planned Video-by-Video Interactive Track (Class-1 Mode + Live Calculators)',
        url: null,
      },
    },
    {
      id: 'ba-sql',
      phase: 'Month 2 — Days 13–40',
      status: 'COMING_SOON',
      title: 'SQL for Business Analysts (MySQL / PostgreSQL)',
      analogy: 'Excel holds 1 million rows; SQL is the giant library robot that pulls exact answers from 100 million rows in 1 second!',
      topics: [
        'SELECT, WHERE, DISTINCT, ORDER BY, LIMIT (Asking your first database questions)',
        'GROUP BY, HAVING & Aggregate KPIs (Pivot Tables in 4 lines of SQL!)',
        'INNER JOIN, LEFT JOIN, SELF JOIN (XLOOKUP for million-row databases)',
        'CASE WHEN, Subqueries, CTEs (WITH clauses) & Window Functions (RANK, ROW_NUMBER, Running Totals)',
      ],
      videoSource: {
        label: 'Curated Track: Alex The Analyst SQL Bootcamp (Interactive SQL Sandbox Coming Soon)',
        url: 'https://www.youtube.com/@AlexTheAnalyst',
      },
    },
    {
      id: 'ba-powerbi',
      phase: 'Month 2 — Days 41–62',
      status: 'COMING_SOON',
      title: 'Power BI, Power Query & DAX Dashboards',
      analogy: 'Upgrade your Excel Pivot Tables into live, auto-refreshing executive mission control panels!',
      topics: [
        'Power Query ETL (Clean, Unpivot, Merge & Append multiple data sources)',
        'Star Schema Data Modeling (Fact Tables vs Dimension Tables, 1-to-Many relationships)',
        'DAX Essentials: Measures vs Calculated Columns, CALCULATE, Time Intelligence (YTD, YoY)',
        'Executive Dashboard Design, Drill-Throughs & Row-Level Security',
      ],
      videoSource: {
        label: 'Curated Track: Luke Barousse & Chandoo Power BI Full Courses (Interactive Lab Coming Soon)',
        url: null,
      },
    },
    {
      id: 'ba-tableau',
      phase: 'Month 3 — Days 63–74',
      status: 'COMING_SOON',
      title: 'Tableau Visual Analytics & Interactive Stories',
      analogy: 'Paint executive-grade visual stories by dragging dimensions and measures onto a live canvas.',
      topics: [
        'Dimensions vs Measures & Blue (Discrete) vs Green (Continuous) Pills',
        'Calculated Fields, Parameters & Level of Detail (LOD) Expressions (FIXED/INCLUDE/EXCLUDE)',
        'Dual-Axis Charts, Filters, Dashboard Actions & Executive Story Points',
      ],
      videoSource: {
        label: 'Planned Interactive Tableau Visual Builder & Quiz Module (Coming Soon)',
        url: null,
      },
    },
    {
      id: 'ba-core',
      phase: 'Month 3 — Days 75–90',
      status: 'COMING_SOON',
      title: 'BA Core Frameworks: BRD, Agile/Jira, BPMN & Capstone Portfolio',
      analogy: 'Being a translator between Business Bosses ("We need more sales!") and Engineers ("Tell us exactly what buttons to code!").',
      topics: [
        'Root Cause Analysis (5 Whys, Fishbone), Gap Analysis & RACI Stakeholder Matrix',
        'Writing Crystal-Clear BRD, FRD & Non-Functional Requirements',
        'Agile/Scrum & Jira: Epics, User Stories ("As a... I want... So that...") & Acceptance Criteria',
        'Process Mapping (BPMN As-Is vs To-Be), UAT Testing & End-to-End Job Portfolio',
      ],
      videoSource: {
        label: 'Planned BA Case-Study Simulator & Interview Prep Module (Coming Soon)',
        url: null,
      },
    },
  ];

  global.RoadmapData = {
    ROADMAP_MODULES,
  };
})(typeof window !== 'undefined' ? window : globalThis);
