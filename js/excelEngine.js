/* =========================================================
   js/excelEngine.js
   Real Excel Formula Parser & Evaluator for Class-1 Sandbox
   Supports 35+ Business Analyst functions + real Excel errors
   ========================================================= */

(function (global) {
  'use strict';

  const ERRORS = new Set(['#DIV/0!', '#N/A', '#VALUE!', '#NAME?', '#REF!', '#NUM!', '#ERROR!']);

  function isExcelError(v) {
    return typeof v === 'string' && ERRORS.has(v);
  }

  function colLettersToIndex(letters) {
    let idx = 0;
    const up = letters.toUpperCase();
    for (let i = 0; i < up.length; i++) {
      idx = idx * 26 + (up.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function indexToColLetters(idx) {
    let s = '';
    let n = idx + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function parseCellRef(ref) {
    const m = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(ref.trim());
    if (!m) return null;
    return {
      col: colLettersToIndex(m[1]),
      row: parseInt(m[2], 10) - 1,
      id: m[1].toUpperCase() + m[2],
    };
  }

  function toNum(v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (v === '' || v === null || v === undefined) return 0;
    const cleaned = String(v).replace(/[$,%\s]/g, '');
    if (cleaned === '') return NaN;
    const n = Number(cleaned);
    if (!isNaN(n)) {
      if (String(v).trim().endsWith('%')) return n / 100;
      return n;
    }
    return NaN;
  }

  function isNumericValue(v) {
    if (typeof v === 'number' && !isNaN(v)) return true;
    if (typeof v === 'string' && v.trim() !== '') {
      const cleaned = v.replace(/[$,\s]/g, '');
      if (cleaned.endsWith('%')) return !isNaN(Number(cleaned.slice(0, -1)));
      return !isNaN(Number(cleaned));
    }
    return false;
  }

  function toBool(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') {
      const u = v.trim().toUpperCase();
      if (u === 'TRUE') return true;
      if (u === 'FALSE' || u === '') return false;
      const n = Number(u);
      if (!isNaN(n)) return n !== 0;
    }
    return Boolean(v);
  }

  function toStr(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return String(v);
  }

  function parseDateVal(v) {
    if (v instanceof Date && !isNaN(v.getTime())) return v;
    const s = toStr(v).trim();
    if (!s) return null;
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }

  function formatDateISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function matchesCriteria(cellVal, criteria) {
    if (criteria === null || criteria === undefined) return cellVal === '' || cellVal === null;
    const critStr = String(criteria);
    const opMatch = /^(<=|>=|<>|<|>|=)(.*)$/.exec(critStr);
    if (opMatch) {
      const op = opMatch[1];
      const rhsRaw = opMatch[2].trim();
      const rhsNum = Number(rhsRaw);
      const lhsNum = isNumericValue(cellVal) ? toNum(cellVal) : NaN;
      if (!isNaN(rhsNum) && rhsRaw !== '' && !isNaN(lhsNum)) {
        if (op === '<=') return lhsNum <= rhsNum;
        if (op === '>=') return lhsNum >= rhsNum;
        if (op === '<>') return lhsNum !== rhsNum;
        if (op === '<') return lhsNum < rhsNum;
        if (op === '>') return lhsNum > rhsNum;
        if (op === '=') return lhsNum === rhsNum;
      } else {
        const l = toStr(cellVal).toLowerCase();
        const r = rhsRaw.toLowerCase();
        if (op === '<>') return l !== r;
        if (op === '=') return l === r;
        if (op === '<') return l < r;
        if (op === '>') return l > r;
        if (op === '<=') return l <= r;
        if (op === '>=') return l >= r;
      }
    }
    // Wildcards * and ?
    if (typeof criteria === 'string' && (criteria.includes('*') || criteria.includes('?'))) {
      const escaped = criteria.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.');
      return new RegExp('^' + escaped + '$', 'i').test(toStr(cellVal));
    }
    if (isNumericValue(cellVal) && isNumericValue(criteria)) {
      return toNum(cellVal) === toNum(criteria);
    }
    return toStr(cellVal).trim().toLowerCase() === critStr.trim().toLowerCase();
  }

  /* ---------- Tokenizer ---------- */
  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    const len = expr.length;
    while (i < len) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }

      if (ch === '"') {
        let str = '';
        i++;
        while (i < len) {
          if (expr[i] === '"' && expr[i + 1] === '"') {
            str += '"';
            i += 2;
          } else if (expr[i] === '"') {
            i++;
            break;
          } else {
            str += expr[i++];
          }
        }
        tokens.push({ type: 'STRING', value: str });
        continue;
      }

      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(expr[i + 1] || ''))) {
        let num = '';
        while (i < len && /[0-9.]/.test(expr[i])) num += expr[i++];
        if (expr[i] === '%') {
          i++;
          tokens.push({ type: 'NUMBER', value: parseFloat(num) / 100 });
        } else {
          tokens.push({ type: 'NUMBER', value: parseFloat(num) });
        }
        continue;
      }

      // Two-char operators
      const two = expr.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '<>') {
        tokens.push({ type: 'OP', value: two });
        i += 2;
        continue;
      }

      if ('+-*/^&=<>,():'.includes(ch)) {
        const map = { ',': 'COMMA', '(': 'LPAREN', ')': 'RPAREN', ':': 'COLON' };
        tokens.push({ type: map[ch] || 'OP', value: ch });
        i++;
        continue;
      }

      // Error literals like #DIV/0!, #N/A, #VALUE!, #NAME?
      if (ch === '#') {
        let err = '#';
        i++;
        while (i < len && /[A-Za-z0-9/!?]/.test(expr[i])) err += expr[i++];
        tokens.push({ type: 'IDENT', value: err.toUpperCase() });
        continue;
      }

      // Identifiers, Cell Refs ($A$1), Function names
      if (/[A-Za-z_$]/.test(ch)) {
        let id = '';
        while (i < len && /[A-Za-z0-9_$.]/.test(expr[i])) id += expr[i++];
        const upper = id.toUpperCase();
        if (upper === 'TRUE' || upper === 'FALSE') {
          tokens.push({ type: 'BOOL', value: upper === 'TRUE' });
        } else {
          tokens.push({ type: 'IDENT', value: id });
        }
        continue;
      }

      throw new Error('#ERROR!');
    }
    return tokens;
  }

  /* ---------- Parser ---------- */
  function parse(tokens) {
    let pos = 0;
    function peek() { return tokens[pos]; }
    function consume() { return tokens[pos++]; }

    function parseComparison() {
      let left = parseConcat();
      while (peek() && peek().type === 'OP' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().value)) {
        const op = consume().value;
        const right = parseConcat();
        left = { type: 'BIN', op, left, right };
      }
      return left;
    }

    function parseConcat() {
      let left = parseAddSub();
      while (peek() && peek().type === 'OP' && peek().value === '&') {
        const op = consume().value;
        const right = parseAddSub();
        left = { type: 'BIN', op, left, right };
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = { type: 'BIN', op, left, right };
      }
      return left;
    }

    function parseMulDiv() {
      let left = parsePower();
      while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePower();
        left = { type: 'BIN', op, left, right };
      }
      return left;
    }

    function parsePower() {
      let left = parseUnary();
      while (peek() && peek().type === 'OP' && peek().value === '^') {
        const op = consume().value;
        const right = parseUnary();
        left = { type: 'BIN', op, left, right };
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        return { type: 'UNARY', op, arg: parseUnary() };
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error('#ERROR!');
      if (t.type === 'NUMBER' || t.type === 'STRING' || t.type === 'BOOL') {
        consume();
        return { type: 'LIT', value: t.value };
      }
      if (t.type === 'LPAREN') {
        consume();
        const node = parseComparison();
        if (!peek() || peek().type !== 'RPAREN') throw new Error('#ERROR!');
        consume();
        return node;
      }
      if (t.type === 'IDENT') {
        consume();
        if (peek() && peek().type === 'LPAREN') {
          consume();
          const args = [];
          if (peek() && peek().type !== 'RPAREN') {
            while (true) {
              if (peek() && (peek().type === 'COMMA' || peek().type === 'RPAREN')) {
                args.push({ type: 'EMPTY' });
              } else {
                args.push(parseComparison());
              }
              if (peek() && peek().type === 'COMMA') {
                consume();
              } else {
                break;
              }
            }
          }
          if (!peek() || peek().type !== 'RPAREN') throw new Error('#ERROR!');
          consume();
          return { type: 'CALL', name: t.value.toUpperCase(), args };
        }
        if (peek() && peek().type === 'COLON') {
          consume();
          const endTok = consume();
          if (!endTok || endTok.type !== 'IDENT') throw new Error('#REF!');
          return { type: 'RANGE', start: t.value, end: endTok.value };
        }
        return { type: 'REF', ref: t.value };
      }
      throw new Error('#ERROR!');
    }

    const ast = parseComparison();
    if (pos < tokens.length) throw new Error('#ERROR!');
    return ast;
  }

  /* ---------- Grid Evaluator ---------- */
  function createEvaluator(gridObj) {
    // gridObj: { "A1": rawValueOrFormula, ... }
    const cache = {};
    const visiting = new Set();

    function getCellValue(refStr) {
      const parsed = parseCellRef(refStr);
      if (!parsed) return '#NAME?';
      const id = parsed.id;
      if (id in cache) return cache[id];
      if (visiting.has(id)) return '#REF!';
      const raw = gridObj[id];
      if (raw === undefined || raw === null || raw === '') return '';
      if (typeof raw === 'number' || typeof raw === 'boolean') {
        cache[id] = raw;
        return raw;
      }
      const s = String(raw);
      if (s.startsWith('=')) {
        visiting.add(id);
        const res = evaluateFormulaString(s);
        visiting.delete(id);
        cache[id] = res;
        return res;
      }
      if (isNumericValue(s) && !s.startsWith('0') || s === '0') {
        // Preserve leading-zero codes like "001" as string, numbers as number
        const cleaned = s.replace(/[$,\s]/g, '');
        if (!cleaned.endsWith('%') && !/^0\d+/.test(cleaned)) {
          const n = Number(cleaned);
          if (!isNaN(n)) {
            cache[id] = n;
            return n;
          }
        }
      }
      cache[id] = s;
      return s;
    }

    function getRangeMatrix(startRef, endRef) {
      const s = parseCellRef(startRef);
      const e = parseCellRef(endRef);
      if (!s || !e) throw new Error('#REF!');
      const r1 = Math.min(s.row, e.row), r2 = Math.max(s.row, e.row);
      const c1 = Math.min(s.col, e.col), c2 = Math.max(s.col, e.col);
      const matrix = [];
      for (let r = r1; r <= r2; r++) {
        const rowArr = [];
        for (let c = c1; c <= c2; c++) {
          const id = indexToColLetters(c) + (r + 1);
          rowArr.push(getCellValue(id));
        }
        matrix.push(rowArr);
      }
      return matrix;
    }

    function evalRangeFlat(node) {
      if (node.type === 'RANGE') {
        return getRangeMatrix(node.start, node.end).flat();
      }
      const v = evalNode(node);
      if (Array.isArray(v)) return v.flat();
      return [v];
    }

    function evalRangeMatrix(node) {
      if (node.type === 'RANGE') return getRangeMatrix(node.start, node.end);
      const v = evalNode(node);
      if (Array.isArray(v)) {
        if (Array.isArray(v[0])) return v;
        return v.map((x) => [x]);
      }
      return [[v]];
    }

    function unwrapScalar(v) {
      if (Array.isArray(v)) {
        const flat = v.flat();
        return flat.length ? flat[0] : '';
      }
      return v;
    }

    function evalNode(node) {
      if (!node || node.type === 'EMPTY') return '';
      if (node.type === 'LIT') return node.value;

      if (node.type === 'REF') {
        if (isExcelError(node.ref.toUpperCase())) return node.ref.toUpperCase();
        return getCellValue(node.ref);
      }

      if (node.type === 'RANGE') {
        return getRangeMatrix(node.start, node.end);
      }

      if (node.type === 'UNARY') {
        const v = unwrapScalar(evalNode(node.arg));
        if (isExcelError(v)) return v;
        const n = toNum(v);
        if (isNaN(n)) return '#VALUE!';
        return node.op === '-' ? -n : +n;
      }

      if (node.type === 'BIN') {
        const lv = unwrapScalar(evalNode(node.left));
        const rv = unwrapScalar(evalNode(node.right));
        if (isExcelError(lv)) return lv;
        if (isExcelError(rv)) return rv;

        if (node.op === '&') return toStr(lv) + toStr(rv);

        if (['+', '-', '*', '/', '^'].includes(node.op)) {
          const ln = toNum(lv), rn = toNum(rv);
          if (isNaN(ln) || isNaN(rn)) return '#VALUE!';
          if (node.op === '+') return ln + rn;
          if (node.op === '-') return ln - rn;
          if (node.op === '*') return ln * rn;
          if (node.op === '/') {
            if (rn === 0) return '#DIV/0!';
            return ln / rn;
          }
          if (node.op === '^') return Math.pow(ln, rn);
        }

        // Comparisons
        const bothNum = isNumericValue(lv) && isNumericValue(rv);
        const a = bothNum ? toNum(lv) : toStr(lv).toLowerCase();
        const b = bothNum ? toNum(rv) : toStr(rv).toLowerCase();
        if (node.op === '=') return a === b;
        if (node.op === '<>') return a !== b;
        if (node.op === '<') return a < b;
        if (node.op === '>') return a > b;
        if (node.op === '<=') return a <= b;
        if (node.op === '>=') return a >= b;
      }

      if (node.type === 'CALL') {
        return callFunction(node.name, node.args);
      }

      return '#ERROR!';
    }

    function callFunction(name, args) {
      const a = (i) => (args[i] ? unwrapScalar(evalNode(args[i])) : '');
      const numsFromArgs = () => {
        const out = [];
        for (const arg of args) {
          const vals = evalRangeFlat(arg);
          for (const v of vals) {
            if (isExcelError(v)) return v;
            if (typeof v === 'number' && !isNaN(v)) out.push(v);
            else if (typeof v === 'string' && v.trim() !== '' && isNumericValue(v)) out.push(toNum(v));
          }
        }
        return out;
      };

      switch (name) {
        /* --- Core Math & Aggregation --- */
        case 'SUM': {
          const ns = numsFromArgs();
          if (isExcelError(ns)) return ns;
          return ns.reduce((s, x) => s + x, 0);
        }
        case 'AVERAGE': {
          const ns = numsFromArgs();
          if (isExcelError(ns)) return ns;
          if (!ns.length) return '#DIV/0!';
          return ns.reduce((s, x) => s + x, 0) / ns.length;
        }
        case 'MEDIAN': {
          const ns = numsFromArgs();
          if (isExcelError(ns)) return ns;
          if (!ns.length) return '#NUM!';
          ns.sort((x, y) => x - y);
          const mid = Math.floor(ns.length / 2);
          return ns.length % 2 ? ns[mid] : (ns[mid - 1] + ns[mid]) / 2;
        }
        case 'MAX': {
          const ns = numsFromArgs();
          if (isExcelError(ns)) return ns;
          return ns.length ? Math.max(...ns) : 0;
        }
        case 'MIN': {
          const ns = numsFromArgs();
          if (isExcelError(ns)) return ns;
          return ns.length ? Math.min(...ns) : 0;
        }
        case 'COUNT': {
          const ns = numsFromArgs();
          if (isExcelError(ns)) return ns;
          return ns.length;
        }
        case 'COUNTA': {
          let c = 0;
          for (const arg of args) {
            for (const v of evalRangeFlat(arg)) {
              if (v !== '' && v !== null && v !== undefined) c++;
            }
          }
          return c;
        }
        case 'ROUND': {
          const v = toNum(a(0));
          const digits = args[1] ? toNum(a(1)) : 0;
          if (isNaN(v) || isNaN(digits)) return '#VALUE!';
          const factor = Math.pow(10, digits);
          return Math.round(v * factor) / factor;
        }
        case 'ABS': {
          const v = toNum(a(0));
          return isNaN(v) ? '#VALUE!' : Math.abs(v);
        }

        /* --- Conditional Aggregation --- */
        case 'COUNTIF': {
          if (args.length < 2) return '#VALUE!';
          const range = evalRangeFlat(args[0]);
          const crit = a(1);
          return range.filter((v) => matchesCriteria(v, crit)).length;
        }
        case 'SUMIF': {
          if (args.length < 2) return '#VALUE!';
          const range = evalRangeFlat(args[0]);
          const crit = a(1);
          const sumRange = args[2] ? evalRangeFlat(args[2]) : range;
          let total = 0;
          for (let i = 0; i < range.length; i++) {
            if (matchesCriteria(range[i], crit) && isNumericValue(sumRange[i])) {
              total += toNum(sumRange[i]);
            }
          }
          return total;
        }
        case 'AVERAGEIF': {
          if (args.length < 2) return '#VALUE!';
          const range = evalRangeFlat(args[0]);
          const crit = a(1);
          const avgRange = args[2] ? evalRangeFlat(args[2]) : range;
          let total = 0, cnt = 0;
          for (let i = 0; i < range.length; i++) {
            if (matchesCriteria(range[i], crit) && isNumericValue(avgRange[i])) {
              total += toNum(avgRange[i]);
              cnt++;
            }
          }
          return cnt ? total / cnt : '#DIV/0!';
        }
        case 'COUNTIFS': {
          if (args.length < 2 || args.length % 2 !== 0) return '#VALUE!';
          const pairs = [];
          for (let i = 0; i < args.length; i += 2) {
            pairs.push({ range: evalRangeFlat(args[i]), crit: a(i + 1) });
          }
          const len = pairs[0].range.length;
          let cnt = 0;
          for (let idx = 0; idx < len; idx++) {
            if (pairs.every((p) => matchesCriteria(p.range[idx], p.crit))) cnt++;
          }
          return cnt;
        }
        case 'SUMIFS': {
          if (args.length < 3 || (args.length - 1) % 2 !== 0) return '#VALUE!';
          const sumRange = evalRangeFlat(args[0]);
          const pairs = [];
          for (let i = 1; i < args.length; i += 2) {
            pairs.push({ range: evalRangeFlat(args[i]), crit: a(i + 1) });
          }
          let total = 0;
          for (let idx = 0; idx < sumRange.length; idx++) {
            if (pairs.every((p) => matchesCriteria(p.range[idx], p.crit)) && isNumericValue(sumRange[idx])) {
              total += toNum(sumRange[idx]);
            }
          }
          return total;
        }
        case 'AVERAGEIFS': {
          if (args.length < 3 || (args.length - 1) % 2 !== 0) return '#VALUE!';
          const avgRange = evalRangeFlat(args[0]);
          const pairs = [];
          for (let i = 1; i < args.length; i += 2) {
            pairs.push({ range: evalRangeFlat(args[i]), crit: a(i + 1) });
          }
          let total = 0, cnt = 0;
          for (let idx = 0; idx < avgRange.length; idx++) {
            if (pairs.every((p) => matchesCriteria(p.range[idx], p.crit)) && isNumericValue(avgRange[idx])) {
              total += toNum(avgRange[idx]);
              cnt++;
            }
          }
          return cnt ? total / cnt : '#DIV/0!';
        }

        /* --- Logic & Error Handling --- */
        case 'IF': {
          const cond = a(0);
          if (isExcelError(cond)) return cond;
          if (toBool(cond)) return args[1] ? unwrapScalar(evalNode(args[1])) : true;
          return args[2] ? unwrapScalar(evalNode(args[2])) : false;
        }
        case 'IFS': {
          for (let i = 0; i < args.length - 1; i += 2) {
            const cond = a(i);
            if (isExcelError(cond)) return cond;
            if (toBool(cond)) return unwrapScalar(evalNode(args[i + 1]));
          }
          return '#N/A';
        }
        case 'AND': {
          if (!args.length) return '#VALUE!';
          for (const arg of args) {
            const v = unwrapScalar(evalNode(arg));
            if (isExcelError(v)) return v;
            if (!toBool(v)) return false;
          }
          return true;
        }
        case 'OR': {
          if (!args.length) return '#VALUE!';
          for (const arg of args) {
            const v = unwrapScalar(evalNode(arg));
            if (isExcelError(v)) return v;
            if (toBool(v)) return true;
          }
          return false;
        }
        case 'NOT': {
          const v = a(0);
          if (isExcelError(v)) return v;
          return !toBool(v);
        }
        case 'IFERROR': {
          const v = a(0);
          if (isExcelError(v)) return args[1] ? a(1) : '';
          return v;
        }
        case 'ISERROR': return isExcelError(a(0));
        case 'ISBLANK': return a(0) === '' || a(0) === null || a(0) === undefined;
        case 'ISNUMBER': return isNumericValue(a(0));

        /* --- Text Surgery --- */
        case 'LEFT': {
          const s = toStr(a(0));
          const n = args[1] ? toNum(a(1)) : 1;
          return isNaN(n) ? '#VALUE!' : s.slice(0, Math.max(0, n));
        }
        case 'RIGHT': {
          const s = toStr(a(0));
          const n = args[1] ? toNum(a(1)) : 1;
          return isNaN(n) ? '#VALUE!' : (n <= 0 ? '' : s.slice(-n));
        }
        case 'MID': {
          const s = toStr(a(0));
          const start = toNum(a(1));
          const count = toNum(a(2));
          if (isNaN(start) || isNaN(count) || start < 1) return '#VALUE!';
          return s.slice(start - 1, start - 1 + Math.max(0, count));
        }
        case 'LEN': return toStr(a(0)).length;
        case 'TRIM': return toStr(a(0)).trim().replace(/\s+/g, ' ');
        case 'UPPER': return toStr(a(0)).toUpperCase();
        case 'LOWER': return toStr(a(0)).toLowerCase();
        case 'PROPER': return toStr(a(0)).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
        case 'CONCAT':
        case 'CONCATENATE': {
          let out = '';
          for (const arg of args) {
            for (const v of evalRangeFlat(arg)) {
              if (isExcelError(v)) return v;
              out += toStr(v);
            }
          }
          return out;
        }
        case 'TEXTJOIN': {
          const delim = toStr(a(0));
          const ignoreEmpty = toBool(a(1));
          const parts = [];
          for (let i = 2; i < args.length; i++) {
            for (const v of evalRangeFlat(args[i])) {
              if (isExcelError(v)) return v;
              const s = toStr(v);
              if (!ignoreEmpty || s !== '') parts.push(s);
            }
          }
          return parts.join(delim);
        }
        case 'FIND': {
          const needle = toStr(a(0)), hay = toStr(a(1));
          const start = args[2] ? toNum(a(2)) - 1 : 0;
          const idx = hay.indexOf(needle, Math.max(0, start));
          return idx === -1 ? '#VALUE!' : idx + 1;
        }
        case 'SEARCH': {
          const needle = toStr(a(0)).toLowerCase(), hay = toStr(a(1)).toLowerCase();
          const start = args[2] ? toNum(a(2)) - 1 : 0;
          const idx = hay.indexOf(needle, Math.max(0, start));
          return idx === -1 ? '#VALUE!' : idx + 1;
        }
        case 'SUBSTITUTE': {
          const text = toStr(a(0)), oldTxt = toStr(a(1)), newTxt = toStr(a(2));
          return text.split(oldTxt).join(newTxt);
        }

        /* --- Lookups --- */
        case 'VLOOKUP': {
          if (args.length < 3) return '#VALUE!';
          const lookup = a(0);
          const table = evalRangeMatrix(args[1]);
          const colIdx = toNum(a(2));
          const approx = args[3] ? toBool(a(3)) : true;
          if (isNaN(colIdx) || colIdx < 1 || colIdx > (table[0] ? table[0].length : 0)) return '#REF!';
          if (!approx) {
            for (const row of table) {
              if (matchesCriteria(row[0], lookup)) return row[colIdx - 1];
            }
            return '#N/A';
          } else {
            let best = null;
            const target = toNum(lookup);
            for (const row of table) {
              const rv = toNum(row[0]);
              if (!isNaN(rv) && rv <= target) best = row[colIdx - 1];
            }
            return best === null ? '#N/A' : best;
          }
        }
        case 'HLOOKUP': {
          if (args.length < 3) return '#VALUE!';
          const lookup = a(0);
          const table = evalRangeMatrix(args[1]);
          const rowIdx = toNum(a(2));
          if (isNaN(rowIdx) || rowIdx < 1 || rowIdx > table.length) return '#REF!';
          const topRow = table[0] || [];
          for (let c = 0; c < topRow.length; c++) {
            if (matchesCriteria(topRow[c], lookup)) return table[rowIdx - 1][c];
          }
          return '#N/A';
        }
        case 'XLOOKUP': {
          if (args.length < 3) return '#VALUE!';
          const lookup = a(0);
          const lookupArr = evalRangeFlat(args[1]);
          const returnArr = evalRangeFlat(args[2]);
          const ifNotFound = args[3] && args[3].type !== 'EMPTY' ? a(3) : '#N/A';
          for (let i = 0; i < lookupArr.length; i++) {
            if (matchesCriteria(lookupArr[i], lookup)) {
              return i < returnArr.length ? returnArr[i] : '#REF!';
            }
          }
          return ifNotFound;
        }
        case 'MATCH': {
          if (args.length < 2) return '#VALUE!';
          const lookup = a(0);
          const arr = evalRangeFlat(args[1]);
          for (let i = 0; i < arr.length; i++) {
            if (matchesCriteria(arr[i], lookup)) return i + 1;
          }
          return '#N/A';
        }
        case 'INDEX': {
          if (args.length < 2) return '#VALUE!';
          const mat = evalRangeMatrix(args[0]);
          const r = toNum(a(1));
          const c = args[2] ? toNum(a(2)) : 1;
          if (isNaN(r) || isNaN(c) || r < 1 || c < 1 || r > mat.length || c > (mat[0] ? mat[0].length : 0)) {
            return '#REF!';
          }
          return mat[r - 1][c - 1];
        }

        /* --- Dynamic Arrays --- */
        case 'UNIQUE': {
          const vals = evalRangeFlat(args[0]).filter((v) => v !== '' && v !== null && v !== undefined);
          const seen = new Set();
          const out = [];
          for (const v of vals) {
            const k = toStr(v).toLowerCase();
            if (!seen.has(k)) { seen.add(k); out.push(v); }
          }
          return out;
        }
        case 'SORT': {
          const vals = evalRangeFlat(args[0]).filter((v) => v !== '' && v !== null);
          const order = args[2] ? toNum(a(2)) : 1;
          const sorted = [...vals].sort((x, y) => {
            if (isNumericValue(x) && isNumericValue(y)) return (toNum(x) - toNum(y)) * order;
            return toStr(x).localeCompare(toStr(y)) * order;
          });
          return sorted;
        }
        case 'FILTER': {
          if (args.length < 2) return '#VALUE!';
          const vals = evalRangeFlat(args[0]);
          const cond = evalRangeFlat(args[1]);
          const ifEmpty = args[2] ? a(2) : '#CALC!';
          const out = vals.filter((_, i) => toBool(cond[i]));
          return out.length ? out : ifEmpty;
        }

        /* --- Date & Time --- */
        case 'TODAY': return formatDateISO(new Date());
        case 'DATE': {
          const d = new Date(toNum(a(0)), toNum(a(1)) - 1, toNum(a(2)));
          return isNaN(d.getTime()) ? '#VALUE!' : formatDateISO(d);
        }
        case 'YEAR': {
          const d = parseDateVal(a(0));
          return d ? d.getFullYear() : '#VALUE!';
        }
        case 'MONTH': {
          const d = parseDateVal(a(0));
          return d ? d.getMonth() + 1 : '#VALUE!';
        }
        case 'DAY': {
          const d = parseDateVal(a(0));
          return d ? d.getDate() : '#VALUE!';
        }
        case 'DATEDIF': {
          const d1 = parseDateVal(a(0));
          const d2 = parseDateVal(a(1));
          const unit = toStr(a(2)).toUpperCase();
          if (!d1 || !d2 || d2 < d1) return '#NUM!';
          if (unit === 'D') return Math.round((d2 - d1) / 86400000);
          if (unit === 'M') return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
          if (unit === 'Y') {
            let y = d2.getFullYear() - d1.getFullYear();
            if (d2.getMonth() < d1.getMonth() || (d2.getMonth() === d1.getMonth() && d2.getDate() < d1.getDate())) y--;
            return y;
          }
          return '#NUM!';
        }
        case 'EOMONTH': {
          const d = parseDateVal(a(0));
          const months = toNum(a(1));
          if (!d || isNaN(months)) return '#VALUE!';
          const end = new Date(d.getFullYear(), d.getMonth() + months + 1, 0);
          return formatDateISO(end);
        }
        case 'NETWORKDAYS': {
          const d1 = parseDateVal(a(0));
          const d2 = parseDateVal(a(1));
          if (!d1 || !d2) return '#VALUE!';
          let count = 0;
          const cur = new Date(d1.getTime());
          const step = d2 >= d1 ? 1 : -1;
          while ((step === 1 && cur <= d2) || (step === -1 && cur >= d2)) {
            const dow = cur.getDay();
            if (dow !== 0 && dow !== 6) count += step;
            cur.setDate(cur.getDate() + step);
          }
          return count;
        }

        default:
          return '#NAME?';
      }
    }

    function evaluateFormulaString(formula) {
      const trimmed = String(formula).trim();
      if (!trimmed.startsWith('=')) return trimmed;
      try {
        const tokens = tokenize(trimmed.slice(1));
        const ast = parse(tokens);
        const result = evalNode(ast);
        if (Array.isArray(result)) {
          return result.flat().join(', ');
        }
        if (typeof result === 'number') {
          if (!isFinite(result)) return '#DIV/0!';
          return Math.round(result * 10000) / 10000;
        }
        return result;
      } catch (e) {
        if (e && ERRORS.has(e.message)) return e.message;
        return '#ERROR!';
      }
    }

    return {
      evaluateCell: getCellValue,
      evaluateFormula: evaluateFormulaString,
    };
  }

  function evaluateSheet(gridObj) {
    const ev = createEvaluator(gridObj);
    const out = {};
    for (const k of Object.keys(gridObj)) {
      out[k] = ev.evaluateCell(k);
    }
    return out;
  }

  function formatDisplay(val) {
    if (val === null || val === undefined || val === '') return '';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (typeof val === 'number') {
      if (Number.isInteger(val)) return String(val);
      return String(Math.round(val * 100) / 100);
    }
    return String(val);
  }

  global.ExcelEngine = {
    evaluateSheet,
    evaluateFormula(gridObj, formula) {
      return createEvaluator(gridObj).evaluateFormula(formula);
    },
    formatDisplay,
    isExcelError,
    indexToColLetters,
  };
})(typeof window !== 'undefined' ? window : globalThis);
