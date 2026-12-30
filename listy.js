// Генераторы листов. Каждый возвращает список фигур в миллиметрах: по нему рисуются и экран, и PDF, поэтому они не могут разойтись.
import { SLOVARNYE, ZHISHI, BEZUDARNYE, RAZDEL } from './slova.js';
export const SINIJ = '#1f4e9e', SER = '#6d7680', KLETKA = '#c6d8e6', CHERN = '#15191d';
const rng = s => { let h = 1779033703 ^ s.length; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const cel = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const mesh = (r, a) => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const X0 = 15, X1 = 195, Y0 = 40, Y1 = 281; // рабочее поле А4
const T = (s, x, y, h, o = {}) => ({ t: 'T', s: String(s), x, y, h, f: 'golos', a: 'start', c: CHERN, ...o });
const L = (x1, y1, x2, y2, w = .3, c = CHERN) => ({ t: 'L', x1, y1, x2, y2, w, c });
const R = (x, y, w, h, o = {}) => ({ t: 'R', x, y, w, h, ...o });
export const slovo = (n, a, b, c) => { const d = n % 100, e = n % 10; return `${n} ${d > 10 && d < 20 ? c : e === 1 ? a : e > 1 && e < 5 ? b : c}`; };

/* ---------- примеры ---------- */
const ZNAK = { '+': '+', '-': '−', '*': '×', '/': ':' };
function primer(r, op, M) {
  if (op === '+') { const s = cel(r, Math.max(2, Math.ceil(M * .25)), M), a = cel(r, 1, s - 1); return [a, s - a, s]; }
  if (op === '-') { const a = cel(r, Math.max(2, Math.ceil(M * .25)), M), b = cel(r, 1, a - 1); return [a, b, a - b]; }
  const big = M > 100; let a, b; do { a = cel(r, 2, 9); b = big ? cel(r, 11, 99) : cel(r, 2, 9); } while (a * b > M); if (r() < .5) [a, b] = [b, a];
  return op === '*' ? [a, b, a * b] : [a * b, a, b];
}
const klyuch = (op, a, b) => op === '+' || op === '*' ? op + Math.min(a, b) + '_' + Math.max(a, b) : op + a + '_' + b;
function nabor(n, delat) { const est = new Set(), out = []; for (let i = 0; out.length < n && i < n * 400; i++) { const [k, v] = delat(out.length); if (!est.has(k)) est.add(k), out.push(v); } return out; }
function stroki(sp, otv, okno) { // примеры в столбцах, знаки стоят ровно друг под другом; okno: пропущено одно из чисел
  const n = sp.length, zn = q => Math.max(...sp.map(p => String(p[q]).length)), D = [zn('a'), zn('b'), zn('c')], k = n <= 16 ? 2 : n <= 36 || D[0] + D[1] > 5 ? 3 : 4, rows = Math.ceil(n / k), w = (X1 - X0) / k, sh = Math.min(25, (Y1 - Y0 - 4) / rows), o = okno ? 1.5 : 0, ed = [Math.max(D[0] * .62, o), 1.05, Math.max(D[1] * .62, o), 1.05, okno ? Math.max(D[2] * .62, o) : Math.max(D[2] * .62, 1.6) + .3], h = Math.min(7, sh * .5, (w - 5) / ed.reduce((a, b) => a + b)), F = [];
  sp.forEach((p, i) => { let x = X0 + (i % k) * w; const y = Y0 + sh * .3 + h * .75 + Math.floor(i / k) * sh;
    [p.a, ZNAK[p.op], p.b, '=', p.c].forEach((v, j) => { const l = ed[j] * h, pust = j === (okno ? p.p : 4);
      if (j % 2) F.push(T(v, x + l / 2, y, h, { a: 'middle' }));
      else if (!pust) F.push(j === 4 ? T(v, x + .1 * h, y, h) : T(v, x + l - .05 * h, y, h, { a: 'end' }));
      else { if (okno) F.push(R(x + .08 * h, y - h * .95, l - .16 * h, h * 1.25, { s: SER })); else F.push(L(x + .2 * h, y + 1.1, x + l, y + 1.1, .25, SER)); if (otv) F.push(T(v, x + l / 2 + (okno ? 0 : .1 * h), y, h, { a: 'middle', c: SINIJ, f: 'golosb' })); }
      x += l; }); });
  return F;
}
const primery = {
  im: 'Примеры', polya: [['ops', 'Действия', 'mnogo', { '+': 'сложение', '-': 'вычитание', '*': 'умножение', '/': 'деление' }], ['max', 'Числа до', 'odin', { 10: '10', 20: '20', 50: '50', 100: '100', 1000: '1000' }], ['n', 'Примеров', 'odin', { 16: '16', 24: '24', 36: '36', 48: '48' }], ['okno', 'Вид', 'odin', { 0: 'обычные', 1: 'с окошком' }]],
  po: (k, u) => [{ ops: '+-', max: 10, n: 16, okno: 0 }, { ops: '+-', max: 20, n: 24, okno: 0 }, { ops: '+-', max: 20, n: 24, okno: 1 }, { ops: '+-', max: 50, n: 24, okno: 0 }, { ops: '+-', max: 100, n: 36, okno: 0 }, { ops: '+-*/', max: 100, n: 36, okno: 1 }, { ops: '*/', max: 100, n: 24, okno: 0 }, { ops: '+-*/', max: 100, n: 36, okno: 0 }, { ops: '+-*/', max: 1000, n: 36, okno: 0 }, { ops: '+-*/', max: 100, n: 36, okno: 0 }, { ops: '+-*/', max: 1000, n: 36, okno: 0 }, { ops: '+-*/', max: 1000, n: 48, okno: 1 }][(k - 1) * 3 + u],
  list(s, r) { const ops = s.ops || '+', M = +s.max, sp = nabor(+s.n, i => { const op = ops[i % ops.length], [a, b, c] = primer(r, op, M); return [klyuch(op, a, b), { op, a, b, c, p: r() < .5 ? 0 : 2 }]; });
    return { zag: 'Реши примеры', pod: `${[...ops].map(o => primery.polya[0][3][o]).join(', ')}, числа до ${M}`, sp: mesh(r, sp), nado: +s.n, ris(otv) { return stroki(this.sp, otv, +s.okno); } }; },
};
/* ---------- таблица ---------- */
const tablica = {
  im: 'Таблица умножения', polya: [['na', 'На какие числа', 'mnogo', { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9' }], ['vid', 'Вид', 'odin', { u: 'умножение', d: 'и деление', o: 'с окошком' }], ['n', 'Примеров', 'odin', { 16: '16', 24: '24', 36: '36' }]],
  po: (k, u) => ({ na: [['23', '234', '2345'], ['23', '2345', '23456'], ['3456', '456789', '23456789'], ['6789', '23456789', '23456789']][k - 1][u], vid: ['u', k > 2 ? 'd' : 'u', 'o'][u], n: [16, 24, 24][u] }),
  list(s, r) { const na = [...(s.na || '2')].map(Number), n = +s.n, um = {}, del = []; for (const a of na) for (let b = 2; b <= 10; b++) { um[klyuch('*', a, b)] ??= [a, b]; del.push({ op: '/', a: a * b, b: a, c: b, p: 0 }); }
    const u = mesh(r, Object.values(um)).map(([a, b]) => ({ op: '*', ...(r() < .5 ? { a, b } : { a: b, b: a }), c: a * b, p: r() < .5 ? 0 : 2 })), d = s.vid === 'd' ? mesh(r, del).slice(0, n >> 1) : [], sp = [...u.slice(0, n - d.length), ...d];
    return { zag: 'Таблица умножения', pod: `на ${[...na].join(', ')}`, sp: mesh(r, sp), nado: +s.n, ris(otv) { return stroki(this.sp, otv, s.vid === 'o'); } }; },
};
/* ---------- столбик ---------- */
const stolbik = {
  im: 'В столбик', polya: [['ops', 'Действия', 'mnogo', { '+': 'сложение', '-': 'вычитание', '*': 'умножение' }], ['zn', 'Знаков в числе', 'odin', { 2: '2', 3: '3', 4: '4' }], ['m', 'Множитель', 'odin', { 1: 'одна цифра', 2: 'две цифры' }], ['n', 'Примеров', 'odin', { 6: '6', 9: '9', 12: '12' }]],
  po: (k, u) => ({ ops: k < 3 ? '+-' : u ? '+-*' : '+-', zn: k < 3 ? 2 : k === 3 ? [2, 3, 3][u] : [3, 3, 4][u], m: k === 4 && u ? 2 : 1, n: [6, 9, 12][u] }),
  list(s, r, klass) { const ops = s.ops || '+', z = +s.zn, lo = 10 ** (z - 1), hi = 10 ** z - 1;
    const sp = nabor(+s.n, i => { const op = ops[i % ops.length]; let a, b; if (op === '*') { a = cel(r, lo + 1, hi); b = +s.m === 1 ? cel(r, 2, 9) : cel(r, 12, 99); if (b % 10 === 0) b++; } else if (op === '-') { a = cel(r, lo + Math.ceil((hi - lo) * .3), hi); b = cel(r, 11, a - 11); } else { a = cel(r, z === 2 && klass < 3 ? 21 : lo, z === 2 && klass < 3 ? 85 : hi); b = cel(r, 11, z === 2 && klass < 3 ? 99 - a > 11 ? 99 - a : 11 : hi); if (b > a) [a, b] = [b, a]; } return [klyuch(op, a, b), { op, a, b, c: op === '+' ? a + b : op === '-' ? a - b : a * b }]; });
    return { zag: 'Реши в столбик', pod: `${[...ops].map(o => stolbik.polya[0][3][o]).join(', ')}, числа из ${{ 2: 'двух', 3: 'трёх', 4: 'четырёх' }[z]} цифр`, sp, nado: +s.n, ris(otv) {
      const c = 7, nx = 25, ny = 34, x0 = X0 + 2.5, y0 = Y0 + 1, F = []; for (let i = 0; i <= nx; i++) F.push(L(x0 + i * c, y0, x0 + i * c, y0 + ny * c, .15, KLETKA)); for (let j = 0; j <= ny; j++) F.push(L(x0, y0 + j * c, x0 + nx * c, y0 + j * c, .15, KLETKA));
      const k = 3, rows = Math.ceil(this.sp.length / k), px = 8, py = Math.floor((ny - 1) / rows), cif = (v, xr, y, col) => [...String(v)].reverse().forEach((d, i) => F.push(T(d, x0 + (xr - i) * c + c / 2, y0 + y * c + 5.35, 5.6, { a: 'middle', c: col, f: col === SINIJ ? 'golosb' : 'golos' })));
      this.sp.forEach((p, i) => { const W = z + 1 + (p.op === '*' && p.b > 9 ? 1 : 0), X = 1 + (i % k) * px, Y = 2 + Math.floor(i / k) * py, xr = X + W - 1, dl = p.op === '*' && p.b > 9;
        cif(p.a, xr, Y, CHERN); cif(p.b, xr, Y + 1, CHERN); F.push(T(ZNAK[p.op], x0 + X * c + c / 2 , y0 + (Y + 1) * c + 1.7, 5.4, { a: 'middle' }), L(x0 + X * c, y0 + (Y + 2) * c, x0 + (xr + 1) * c, y0 + (Y + 2) * c, .5));
        if (dl) { F.push(L(x0 + X * c, y0 + (Y + 4) * c, x0 + (xr + 1) * c, y0 + (Y + 4) * c, .5)); if (otv) cif(p.a * (p.b % 10), xr, Y + 2, SINIJ), cif(p.a * (p.b / 10 | 0), xr - 1, Y + 3, SINIJ), cif(p.c, xr, Y + 4, SINIJ); } else if (otv) cif(p.c, xr, Y + 2, SINIJ); });
      return F; } }; },
};
/* ---------- прописи ---------- */
let izm; const shir = (s, h) => { izm ??= document.createElement('canvas').getContext('2d'); izm.font = '100px bad'; izm.fontKerning = 'none'; return izm.measureText(s).width * h / 100; };
const propisi = {
  im: 'Прописи', bezOtv: 1, polya: [['slovo', 'Имя или слово', 'tekst', 'Миша'], ['h', 'Строка', 'odin', { 20: 'широкая', 14: 'узкая' }], ['obv', 'Обводить', 'odin', { 2: 'две строки', 4: 'четыре', 9: 'весь лист' }]],
  po: (k, u) => ({ slovo: ['Миша', 'Дружба', 'Моя семья', 'Белый снег'][k - 1], h: k === 1 && u < 2 ? 20 : 14, obv: [9, 4, 2][u] }),
  list(s) { const w = (s.slovo || 'Миша').trim().slice(0, 24) || 'Миша'; return { zag: 'Прописи', pod: 'обведи серые буквы, потом напиши сам', sp: [], nado: 0, ris() {
    let h = +s.h; const F = []; while (shir(w, h) > X1 - X0 - 4) h *= .94; const sh = h * 1.62, n = Math.floor((Y1 - Y0 - 2) / sh), hx = h * .5, dl = shir(w, h), gap = h * .55;
    for (let i = 0; i < n; i++) { const y = Y0 + h * 1.06 + i * sh; for (let x = X0 - sh * .3; x < X1; x += h * .9) { const a = [x, y + h * .42], b = [x + h * 1.42 * .42, y - h], t0 = Math.max(0, (X0 - a[0]) / (b[0] - a[0])), t1 = Math.min(1, (X1 - a[0]) / (b[0] - a[0])); if (t1 > t0) F.push(L(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, .12, KLETKA)); }
      F.push(L(X0, y, X1, y, .28, '#8fb0c9'), L(X0, y - hx, X1, y - hx, .2, '#8fb0c9'));
      const obv = i > 0 && i <= +s.obv; if (i === 0) F.push(T(w, X0 + 2, y, h, { f: 'bad' })); else if (obv) for (let x = X0 + 2; x + dl <= X1 + .5; x += dl + gap) F.push(T(w, x, y, h, { f: 'bad', c: '#b3bec7' })); }
    return F; } }; },
};
/* ---------- русский ---------- */
const TEMY = { slov: ['словарные слова', 'Словарные слова', 'вставь пропущенные буквы'], zhi: ['жи-ши, ча-ща, чу-щу', 'Жи-ши, ча-ща, чу-щу', 'вставь пропущенные буквы'], bez: ['безударные гласные', 'Безударные гласные', 'вставь букву и напиши рядом проверочное слово'], raz: ['ь и ъ', 'Разделительные ь и ъ', 'вставь нужный знак'] };
const russkij = {
  im: 'Пропущенные буквы', polya: [['tema', 'Правило', 'odin', Object.fromEntries(Object.entries(TEMY).map(([k, v]) => [k, v[0]]))], ['n', 'Слов', 'odin', { 12: '12', 18: '18', 24: '24', 30: '30' }]],
  po: (k, u) => ({ tema: [['zhi', 'zhi', 'slov'], ['zhi', 'bez', 'slov'], ['bez', 'raz', 'slov'], ['raz', 'slov', 'slov']][k - 1][u], n: [12, 18, 24][u] }),
  list(s, r, klass) { const t = TEMY[s.tema], src = s.tema === 'slov' ? SLOVARNYE[klass] : { zhi: ZHISHI, bez: BEZUDARNYE, raz: RAZDEL }[s.tema], sp = mesh(r, src.split(' ')).slice(0, +s.n).map(w => w.split('-'));
    return { zag: t[1], pod: t[2] + (s.tema === 'slov' ? `, ${klass} класс` : ''), sp, nado: +s.n, ris(otv) {
      const pr = s.tema === 'bez', k = pr ? 2 : sp.length <= 12 ? 2 : 3, rows = Math.ceil(sp.length / k), sh = Math.min(24, (Y1 - Y0 - 6) / rows), h = Math.min(6.8, sh * .5), w = (X1 - X0) / k, F = [];
      sp.forEach(([v, p], i) => { let x = X0 + (i % k) * w + 1; const y = Y0 + sh * .3 + h * .75 + Math.floor(i / k) * sh; for (const [, a, b] of v.matchAll(/([^()]+)|\(([^)]+)\)/g)) { if (a) { F.push(T(a, x, y, h)); x += shirG(a, h); } else { const l = Math.max(h * .78, shirG(b, h) + 1.4) * (b.length > 1 ? 1.12 : 1); F.push(L(x + .5, y + 1, x + l - .3, y + 1, .35, SER)); if (otv) F.push(T(b, x + l / 2 + .1, y, h, { a: 'middle', c: SINIJ, f: 'golosb' })); x += l; } }
        if (pr) { F.push(L(X0 + (i % k) * w + 42, y + 1, X0 + (i % k) * w + w - 8, y + 1, .25, SER)); if (otv) F.push(T(p, X0 + (i % k) * w + 43, y, h, { c: SINIJ, f: 'golosb' })); } });
      return F; } }; },
};
const shirG = (s, h) => { izm ??= document.createElement('canvas').getContext('2d'); izm.font = '400 100px golos'; izm.fontKerning = 'none'; return izm.measureText(s).width * h / 100; };
/* ---------- лабиринт ---------- */
const labirint = {
  im: 'Лабиринт', polya: [['r', 'Размер', 'odin', { 10: 'простой', 16: 'средний', 24: 'большой', 34: 'огромный' }]], po: (k, u) => ({ r: [[10, 16, 24], [16, 16, 24], [16, 24, 34], [24, 24, 34]][k - 1][u] }),
  list(s, r) { const X = +s.r, Y = Math.floor(X * 1.27), id = (x, y) => y * X + x, st = Array(X * Y).fill(0), D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]], vid = new Set([0]), st0 = [[0, 0]], ot = {};
    while (st0.length) { const [x, y] = st0.at(-1), v = D.filter(([a, b]) => x + a >= 0 && x + a < X && y + b >= 0 && y + b < Y && !vid.has(id(x + a, y + b))); if (!v.length) { st0.pop(); continue; } const [a, b, m, n] = v[Math.floor(r() * v.length)], q = id(x + a, y + b); st[id(x, y)] |= m; st[q] |= n; vid.add(q); ot[q] = id(x, y); st0.push([x + a, y + b]); }
    const put = []; for (let q = X * Y - 1; q !== undefined; q = ot[q]) put.unshift(q);
    return { zag: 'Найди дорогу', pod: `дорога одна, поворачивать придётся`, sp: put, nado: 0, st, ris(otv) { const c = Math.min((X1 - X0) / X, (Y1 - Y0 - 22) / Y), x0 = 105 - c * X / 2, y0 = Y0 + 11, F = [], w = Math.min(.8, c * .1);
      for (let y = 0; y <= Y; y++) for (let x = 0, a = -1; x <= X; x++) { const est = x < X && !(y > 0 && y < Y && st[id(x, y)] & 1) && !(y === 0 && x === 0) && !(y === Y && x === X - 1); if (est && a < 0) a = x; if (!est && a >= 0) F.push(L(x0 + a * c, y0 + y * c, x0 + x * c, y0 + y * c, w)), a = -1; }
      for (let x = 0; x <= X; x++) for (let y = 0, a = -1; y <= Y; y++) { const est = y < Y && !(x > 0 && x < X && st[id(x, y)] & 8); if (est && a < 0) a = y; if (!est && a >= 0) F.push(L(x0 + x * c, y0 + a * c, x0 + x * c, y0 + y * c, w)), a = -1; }
      const ctr = q => [x0 + (q % X + .5) * c, y0 + (Math.floor(q / X) + .5) * c], xs = x0 + c / 2, xf = x0 + (X - .5) * c, yf = y0 + Y * c, str = (x, y) => F.push({ t: 'P', p: [[x - 1.6, y], [x + 1.6, y], [x, y + 3]], z: CHERN }); F.push(T('старт', xs + 3.4, y0 - 2.6, 4.2), T('финиш', xf - 3.4, yf + 6, 4.2, { a: 'end' })); str(xs, y0 - 4.6); str(xf, yf + 3);
      if (otv) { const p = [[xs, y0 - .4], ...put.map(ctr), [xf, yf + 1.6]]; F.push({ t: 'P', p, s: SINIJ, w: Math.min(1.3, c * .22) }); } return F; } }; },
};
/* ---------- судоку ---------- */
function reshit(g, N, bw, bh, lim, r) { // число решений (до lim); с r решает в случайном порядке и заполняет g
  const row = Array(N).fill(0), col = Array(N).fill(0), box = Array(N).fill(0), bx = i => Math.floor(Math.floor(i / N) / bh) * (N / bw) + Math.floor(i % N / bw), all = (1 << N) - 1; for (let i = 0; i < N * N; i++) if (g[i]) { const b = 1 << g[i] - 1; row[i / N | 0] |= b; col[i % N] |= b; box[bx(i)] |= b; }
  let n = 0; const shag = () => { let best = -1, bm = 0, bc = 99; for (let i = 0; i < N * N; i++) if (!g[i]) { const m = all & ~(row[i / N | 0] | col[i % N] | box[bx(i)]); let c = 0; for (let q = m; q; q &= q - 1) c++; if (c < bc) { bc = c; best = i; bm = m; if (c < 2) break; } } if (best < 0) return ++n >= lim; const v = []; for (let d = 0; d < N; d++) if (bm >> d & 1) v.push(d); for (const d of r ? mesh(r, v) : v) { const b = 1 << d, y = best / N | 0, x = best % N, q = bx(best); g[best] = d + 1; row[y] |= b; col[x] |= b; box[q] |= b; if (shag()) return true; g[best] = 0; row[y] &= ~b; col[x] &= ~b; box[q] &= ~b; } return false; }; shag(); return n;
}
const sudoku = {
  im: 'Судоку', polya: [['N', 'Поле', 'odin', { 4: '4 на 4', 6: '6 на 6', 9: '9 на 9' }], ['u', 'Сложность', 'odin', { 0: 'лёгкие', 1: 'средние', 2: 'сложные' }]], po: (k, u) => ({ N: [[4, 4, 6], [4, 6, 6], [6, 6, 9], [6, 9, 9]][k - 1][u], u }),
  list(s, r) { const N = +s.N, [bw, bh] = { 4: [2, 2], 6: [3, 2], 9: [3, 3] }[N], n = { 4: 6, 6: 4, 9: 2 }[N], ost = { 4: [9, 7, 5], 6: [22, 17, 13], 9: [42, 34, 28] }[N][+s.u];
    const sp = nabor(n, () => { const polno = Array(N * N).fill(0); reshit(polno, N, bw, bh, 1, r); const g = [...polno]; let k = N * N; for (const i of mesh(r, [...g.keys()])) { if (k <= ost) break; const v = g[i]; g[i] = 0; if (reshit([...g], N, bw, bh, 2) !== 1) g[i] = v; else k--; } return [g.join(''), { g, polno }]; });
    return { zag: 'Судоку', pod: `в каждой строке, столбце и блоке цифры от 1 до ${N}`, sp, nado: n, N, ris(otv) { const k = N === 9 ? 1 : 2, rows = n / k, ph = (Y1 - Y0) / rows, S = Math.min((X1 - X0) / k - 14, ph - 9), c = S / N, F = [];
      sp.forEach((q, i) => { const x0 = X0 + (X1 - X0) / k * (i % k + .5) - S / 2, y0 = Y0 + 2 + ph * Math.floor(i / k) + (ph - 4 - S) / 2; for (let j = 0; j <= N; j++) F.push(L(x0, y0 + j * c, x0 + S, y0 + j * c, j % bh ? .22 : .75), L(x0 + j * c, y0, x0 + j * c, y0 + S, j % bw ? .22 : .75)); q.g.forEach((v, m) => { if (v || otv) F.push(T(q.polno[m], x0 + (m % N + .5) * c, y0 + (Math.floor(m / N) + .5) * c + c * .2, c * .56, { a: 'middle', c: v ? CHERN : SINIJ, f: v ? 'golos' : 'golosb' })); }); }); return F; } }; },
};
export const VIDY = { primery, tablica, stolbik, propisi, russkij, labirint, sudoku };
/** Две страницы: задание и ответы. Одинаковые вид, класс, настройки и номер дают один и тот же лист на любом устройстве. */
export function list(vid, klass, nastr, nomer) {
  const V = VIDY[vid], r = rng([vid, klass, JSON.stringify(nastr), nomer].join('|')), z = V.list(nastr, r, klass), nom = `Вариант ${nomer}`;
  const shapka = otv => [T(z.zag, X0, 21, 7.4, { f: 'golosx' }), T(z.pod, X0, 27.4, 3.7, { c: SER }), T(nom, X1, 21, 4, { a: 'end', c: SER }), ...(otv ? [T('Ответы', X1, 27.4, 4.4, { a: 'end', c: SINIJ, f: 'golosb' })] : [T('Имя', X0, 36, 3.7, { c: SER }), L(X0 + 9, 36.4, 118, 36.4, .25, SER), T('Дата', 126, 36, 3.7, { c: SER }), L(136, 36.4, X1, 36.4, .25, SER)])];
  return { ...z, str: [[...shapka(0), ...z.ris(0)], ...(V.bezOtv ? [] : [[...shapka(1), ...z.ris(1)]])] };
}
