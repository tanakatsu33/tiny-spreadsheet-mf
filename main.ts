// Tiny spreadsheet evaluator: SPEC.md's grammar, coercions, errors, cycles and functions.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const TOK = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at = (s) => [s.charCodeAt(0) - 64, +s.slice(1)];
const ERR = (c) => ({ e: c });
const ECV = '#VALUE!', ECD = '#DIV/0!', ECR = '#REF!', ECN = '#NAME?', ECA = '#N/A', ECU = '#NUM!', ECC = '#CIRC!';
const isE = (v) => v != null && typeof v === 'object' && 'e' in v;
const SMIN = 61, SMAX = 2958465;

function parse(src) {
  const ts = [];
  let m;
  TOK.lastIndex = 0;
  while (TOK.lastIndex < src.length && (m = TOK.exec(src))) ts.push([...m]);
  let i = 0;
  const op = (v) => ts[i]?.[5] === v;
  const bin = (next, ops) => () => {
    let a = next();
    while (ts[i] && ops.includes(ts[i][5])) a = ['b', ts[i++][5], a, next()];
    return a;
  };
  const prim = () => {
    const t = ts[i++];
    if (t[1]) return ['l', +t[1]];
    if (t[2]) return ['l', t[2].slice(1, -1).replaceAll('""', '"')];
    if (t[3]) {
      const [p, q = p] = t[3].replaceAll('$', '').split(':').map(at);
      return ['g', { c1: Math.min(p[0], q[0]), r1: Math.min(p[1], q[1]), c2: Math.max(p[0], q[0]), r2: Math.max(p[1], q[1]) }, p === q];
    }
    if (t[4]) {
      const w = t[4].toUpperCase(), args = [];
      if (!op('(')) return w === 'TRUE' ? ['l', true] : w === 'FALSE' ? ['l', false] : ['l', ERR(ECN)];
      for (i++; !op(')'); op(',') && i++) args.push(cmp());
      i++;
      return ['f', w, args];
    }
    const e = cmp();
    i++;
    return e;
  };
  const un = () => (op('-') || op('+') ? ['n', ts[i++][5], un()] : prim());
  const pct = () => {
    let a = un();
    for (; op('%'); i++) a = ['p', a];
    return a;
  };
  const cmp = bin(bin(bin(bin(bin(pct, ['^']), ['*', '/']), ['+', '-']), ['&']), ['=', '<>', '<', '>', '<=', '>=']);
  return cmp();
}

const EPOCH = Date.UTC(1899, 11, 30);

const rk = (v) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
const NUMRE = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const numText = (n) => (n === 0 ? '0' : String(Number(n.toPrecision(15))));
const CO = (v, k) => {
  if (isE(v)) throw v;
  const t = typeof v;
  if (v === null) return k === 1 ? '' : k === 2 ? false : 0;
  if (t === 'boolean') return k === 0 ? (v ? 1 : 0) : k === 1 ? (v ? 'TRUE' : 'FALSE') : v;
  if (t === 'number') return k === 1 ? numText(v) : k === 2 ? v !== 0 : v;
  if (k === 1) return v;
  if (k === 2) {
    const u = v.toUpperCase();
    if (u === 'TRUE') return true;
    if (u === 'FALSE') return false;
    throw ERR(ECV);
  }
  const m = NUMRE.exec(v);
  if (!m) throw ERR(ECV);
  return m[2] ? +m[1] / 100 : +m[1];
};
const toNum = (v) => CO(v, 0), toText = (v) => CO(v, 1), toBool = (v) => CO(v, 2);
const ord = (a, b) => {
  if (a === null || b === null) {
    if (a === null && b === null) return 0;
    if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
    else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
  }
  const ra = rk(a), rb = rk(b);
  if (ra !== rb) return ra < rb ? -1 : 1;
  if (ra === 1) {
    const la = a.toLowerCase(), lb = b.toLowerCase();
    return la < lb ? -1 : la > lb ? 1 : 0;
  }
  const x = +a, y = +b;
  return x < y ? -1 : x > y ? 1 : 0;
};
const sameType = (a, b) => a !== null && b !== null && !isE(a) && !isE(b) && rk(a) === rk(b);
const fin = (x) => (Number.isFinite(x) ? x : ERR(ECU));
function BIN(op, a, b) {
  if (op === '&') return toText(a) + toText(b);
  if (op === '=' || op === '<>' || op === '<' || op === '>' || op === '<=' || op === '>=') {
    const o = ord(a, b);
    return op === '=' ? o === 0 : op === '<>' ? o !== 0 : op === '<' ? o < 0 : op === '>' ? o > 0 : op === '<=' ? o <= 0 : o >= 0;
  }
  const x = toNum(a), y = toNum(b);
  if (op === '+') return fin(x + y);
  if (op === '-') return fin(x - y);
  if (op === '*') return fin(x * y);
  if (op === '/') return y === 0 ? ERR(ECD) : fin(x / y);
  if (x === 0 && y === 0) return ERR(ECU);
  if (x === 0 && y < 0) return ERR(ECD);
  const p = Math.pow(x, y);
  return Number.isNaN(p) ? ERR(ECU) : fin(p);
}

function workbook(text) {
  const cells = {}, order = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    const tab = line.indexOf('\t'), ref = line.slice(0, tab), s = line.slice(tab + 1);
    const [c, r] = at(ref);
    const x = {};
    if (s[0] === '=') {
      x.ast = parse(s.slice(1));
      Object.assign(x, { ref, c, r });
      order.push(x);
    } else {
      x.v = s[0] === "'" ? s.slice(1) : s === 'TRUE' ? true : s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(s) ? +s : s;
    }
    cells[r * 32 + c] = x;
  }
  function get(c, r) {
    const x = cells[r * 32 + c];
    if (!x) return null;
    if (!('ast' in x)) return x.v;
    if (x.busy) return ERR(ECC);
    if (!('v' in x)) {
      x.busy = true;
      let v;
      try {
        v = ev(x.ast);
      } catch (e) {
        v = e;
      }
      x.busy = false;
      x.v = v === null ? 0 : v;
    }
    return x.v;
  }
  const rect = (n) => (n[0] === 'g' ? n[1] : null);
  const cellsOf = (q) => {
    const out = [];
    for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) out.push(get(c, r));
    return out;
  };
  const numbers = (args) => {
    const out = [];
    for (const a of args) {
      const q = rect(a);
      if (q) {
        for (const v of cellsOf(q)) {
          if (isE(v)) throw v;
          if (typeof v === 'number') out.push(v);
        }
      } else {
        out.push(toNum(ev(a)));
      }
    }
    return out;
  };
  const lookup = (v, list, t) => {
    let f = -1;
    for (let k = 0; k < list.length; k++) {
      const x = list[k];
      if (!sameType(x, v)) continue;
      const o = ord(x, v);
      if (t === 0) {
        if (o === 0) return k;
      }
      else if (t > 0 ? o <= 0 : o >= 0) f = k;
      else break;
    }
    return f;
  };
  const wi = (x) => Math.trunc(toNum(ev(x)));
  const lv = (a) => {
    const v = ev(a);
    if (v === null) throw ERR(ECA);
    return v;
  };
  const rq = (a) => {
    const q = rect(a);
    if (!q) throw ERR(ECV);
    return q;
  };
  const pick = (q, row, col) => {
    if (row < 1 || col < 1) throw ERR(ECV);
    if (row > q.r2 - q.r1 + 1 || col > q.c2 - q.c1 + 1) throw ERR(ECR);
    return get(q.c1 + col - 1, q.r1 + row - 1);
  };
  const total = (xs) => xs.reduce((s, x) => s + x, 0);
  function side(args, left) {
    const t = toText(ev(args[0]));
    const n = args.length === 2 ? wi(args[1]) : 1;
    if (n < 0) throw ERR(ECV);
    return left ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  }
  function part(args, k) {
    const n = Math.floor(toNum(ev(args[0])));
    if (n < SMIN || n > SMAX) throw ERR(ECU);
    const dt = new Date(n * 86400000 + EPOCH);
    return k === 0 ? dt.getUTCFullYear() : k === 1 ? dt.getUTCMonth() + 1 : dt.getUTCDate();
  }
  const F = {
    SUM: (a) => fin(total(numbers(a))),
    AVERAGE: (a) => {
      const xs = numbers(a);
      if (!xs.length) throw ERR(ECD);
      return fin(total(xs) / xs.length);
    },
    MIN: (a) => { const xs = numbers(a); return xs.length ? xs.reduce((m, x) => (x < m ? x : m)) : 0; },
    MAX: (a) => { const xs = numbers(a); return xs.length ? xs.reduce((m, x) => (x > m ? x : m)) : 0; },
    COUNT: (a) => {
      let n = 0;
      for (const x of a) {
        const q = rect(x);
        if (q) {
          for (const v of cellsOf(q)) {
            if (typeof v === 'number') n++;
          }
          continue;
        }
        try {
          const v = ev(x);
          if (typeof v === 'number' || typeof v === 'boolean') n++;
          else if (typeof v === 'string') {
            toNum(v);
            n++;
          }
        } catch {}
      }
      return n;
    },
    IF: (a) => (toBool(ev(a[0])) ? ev(a[1]) : a.length === 3 ? ev(a[2]) : false),
    VLOOKUP: (a) => {
      const v = lv(a[0]);
      const q = rq(a[1]);
      const col = wi(a[2]);
      const ap = a.length === 4 ? toBool(ev(a[3])) : true;
      if (col < 1) throw ERR(ECV);
      if (col > q.c2 - q.c1 + 1) throw ERR(ECR);
      const keys = cellsOf({ c1: q.c1, r1: q.r1, c2: q.c1, r2: q.r2 });
      const k = lookup(v, keys, ap ? 1 : 0);
      if (k < 0) throw ERR(ECA);
      return get(q.c1 + col - 1, q.r1 + k);
    },
    INDEX: (a) => {
      const q = rq(a[0]);
      let row = wi(a[1]);
      let col = 1;
      if (a.length === 3) {
        col = wi(a[2]);
      } else if (q.r1 === q.r2 && q.c2 > q.c1) {
        col = row;
        row = 1;
      }
      return pick(q, row, col);
    },
    MATCH: (a) => {
      const v = lv(a[0]);
      const q = rq(a[1]);
      let t = 1;
      if (a.length === 3) t = Math.sign(wi(a[2]));
      if (q.r1 !== q.r2 && q.c1 !== q.c2) throw ERR(ECA);
      const k = lookup(v, cellsOf(q), t);
      if (k < 0) throw ERR(ECA);
      return k + 1;
    },
    CONCAT: (a) => {
      let s = '';
      for (const x of a) {
        const q = rect(x);
        for (const v of q ? cellsOf(q) : [ev(x)]) s += toText(v);
      }
      return s;
    },
    LEFT: (a) => side(a, true),
    RIGHT: (a) => side(a, false),
    LEN: (a) => toText(ev(a[0])).length,
    DATE: (a) => {
      const [y, m, d] = a.map(wi);
      if (y < 1900 || y > 9999) throw ERR(ECU);
      const s = Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 86400000);
      if (s < SMIN || s > SMAX) throw ERR(ECU);
      return s;
    },
    YEAR: (a) => part(a, 0),
    MONTH: (a) => part(a, 1),
    DAY: (a) => part(a, 2),
  };
  const ck = (v) => {
    if (isE(v)) throw v;
    return v;
  };
  function ev(n) {
    const k = n[0];
    if (k === 'l') return ck(n[1]);
    if (k === 'g') {
      if (!n[2]) throw ERR(ECV);
      return ck(get(n[1].c1, n[1].r1));
    }
    if (k === 'n') {
      const v = ev(n[2]);
      if (n[1] === '+') return v;
      const x = toNum(v);
      return x === 0 ? 0 : -x;
    }
    if (k === 'p') return toNum(ev(n[1])) / 100;
    if (k === 'f') {
      const f = F[n[1]];
      if (!f) throw ERR(ECN);
      return ck(f(n[2]));
    }
    return ck(BIN(n[1], ev(n[2]), ev(n[3])));
  }
  const fmt = (v) => (isE(v) ? v.e : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'string' ? JSON.stringify(v) : v === null ? '0' : String(v === 0 ? 0 : v));
  return order.map((x) => `${x.ref}\t${fmt(get(x.c, x.r))}\n`).join('');
}

for (const id of readdirSync(I).sort()) {
  mkdirSync(`${O}/${id}`, { recursive: true });
  writeFileSync(`${O}/${id}/values.txt`, workbook(readFileSync(`${I}/${id}/workbook.txt`, 'utf8')));
}
