import { VIDY, list, slovo } from './listy.js';
const $ = s => document.querySelector(s), RODIT = { primery: 'примеров', tablica: 'таблицы умножения', stolbik: 'примеров в столбик', propisi: 'прописей', russkij: 'русского языка', labirint: 'лабиринтов', sudoku: 'судоку' }, SHRIFT = { golos: 'Golos-Regular', golosb: 'Golos-SemiBold', golosx: 'Golos-ExtraBold', bad: 'BadScript-Regular' };
const S = { vid: 'primery', klass: 2, u: 1, otv: true, nomer: novyj(), n: {} }; let L, trogal = false;
function novyj() { return 1000 + Math.floor(Math.random() * 9000); }
const poUmolch = () => { S.n = poryadok(VIDY[S.vid].po(S.klass, S.u)); };
function poryadok(o) { return Object.fromEntries(VIDY[S.vid].polya.map(([k]) => [k, String(o[k] ?? '')])); }
/* адрес хранит всё, поэтому ссылка открывает тот же самый лист */
const vAdres = () => history.replaceState(null, '', '#' + new URLSearchParams({ v: S.vid, k: S.klass, u: S.u, o: +S.otv, nomer: S.nomer, ...Object.fromEntries(Object.entries(S.n).map(([k, v]) => ['_' + k, v])) }));
function izAdresa() { const q = new URLSearchParams(location.hash.slice(1)); if (!VIDY[q.get('v')]) return false; S.vid = q.get('v'); S.klass = Math.min(4, Math.max(1, +q.get('k') || 2)); S.u = Math.min(2, Math.max(0, +q.get('u') || 0)); S.otv = q.get('o') !== '0'; S.nomer = Math.min(9999, Math.max(1000, +q.get('nomer') || 1000)); const d = poryadok(VIDY[S.vid].po(S.klass, S.u));
  for (const [k, , tip, v] of VIDY[S.vid].polya) { const z = q.get('_' + k); if (z === null) continue; if (tip === 'tekst') d[k] = z.slice(0, 24); else if (tip === 'odin' ? v[z] : z && [...z].every(c => v[c])) d[k] = z; } S.n = d; return true; }
/* экран */
const E = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), N = x => +x.toFixed(3);
function svg(str) { let h = ''; for (const f of str) { if (f.t === 'T') h += `<text x="${N(f.x)}" y="${N(f.y)}" font-size="${N(f.h)}" class="${f.f}"${f.a === 'start' ? '' : ` text-anchor="${f.a}"`} fill="${f.c}">${E(f.s)}</text>`;
  else if (f.t === 'L') h += `<path d="M${N(f.x1)} ${N(f.y1)}L${N(f.x2)} ${N(f.y2)}" stroke="${f.c}" stroke-width="${N(f.w)}" stroke-linecap="square"/>`;
  else if (f.t === 'R') h += `<rect x="${N(f.x)}" y="${N(f.y)}" width="${N(f.w)}" height="${N(f.h)}" fill="none" stroke="${f.s}" stroke-width="${f.w0 ?? .3}"/>`;
  else h += `<path d="M${f.p.map(([x, y]) => `${N(x)} ${N(y)}`).join('L')}${f.z ? 'Z' : ''}" fill="${f.z || 'none'}" ${f.s ? `stroke="${f.s}" stroke-width="${N(f.w)}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`; }
  return `<svg viewBox="0 0 210 297" role="img" aria-label="Лист А4">${h}</svg>`; }
function risovat(anim) { L = list(S.vid, S.klass, S.n, S.nomer); const str = S.otv ? L.str : L.str.slice(0, 1), k = $('#listy'); k.innerHTML = str.map(svg).join(''); if (anim) { k.classList.remove('nov'); void k.offsetWidth; k.classList.add('nov'); }
  $('#dlya').textContent = RODIT[S.vid]; $('#kl').textContent = S.klass; vAdres(); zametka(L.nado > L.sp.length ? `Без повторов при таких настройках получается только ${slovo(L.sp.length, 'задание', 'задания', 'заданий')}. Расширьте диапазон, и лист заполнится.` : ''); }
function zametka(t, knopka, delo) { const z = $('#zamet'); z.hidden = !t; z.textContent = t; if (knopka) { const b = document.createElement('button'); b.type = 'button'; b.textContent = knopka; b.onclick = delo; z.append(b); } }
/* настройки */
const vybor = (k, im, tip, v, zn) => `<fieldset><legend>${im}</legend><div class="vybor">${Object.entries(v).map(([z, t]) => `<label><input type="${tip === 'mnogo' ? 'checkbox' : 'radio'}" name="${k}" value="${z}"${(tip === 'mnogo' ? String(zn).includes(z) : String(zn) === z) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;

function forma() { $('#vidy').innerHTML = Object.entries(VIDY).map(([k, v]) => `<button type="button" role="radio" aria-checked="${k === S.vid}" data-v="${k}">${v.im}</button>`).join('');
  $('#nastr').innerHTML = vybor('@k', 'Класс', 'odin', { 1: '1', 2: '2', 3: '3', 4: '4' }, S.klass) + vybor('@u', 'Уровень', 'odin', { 0: 'лёгкий', 1: 'средний', 2: 'трудный' }, S.u) + VIDY[S.vid].polya.map(([k, im, tip, v]) => tip === 'tekst' ? `<fieldset class="pole"><label class="pod" for="t">${im}</label><input id="t" type="text" name="${k}" maxlength="24" value="${E(S.n[k])}"><small>Имя никуда не отправляется, лист собирается в браузере.</small></fieldset>` : vybor(k, im, tip, v, S.n[k])).join('') + (VIDY[S.vid].bezOtv ? '' : `<label class="otv"><input type="checkbox" name="@o"${S.otv ? ' checked' : ''}>Вторая страница с ответами</label>`); }
$('#vidy').addEventListener('click', e => { const v = e.target.dataset.v; if (!v) return; S.vid = v; poUmolch(); S.nomer = novyj(); forma(); $(`[data-v=${v}]`).focus(); risovat(1); });
$('#vidy').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = [...e.currentTarget.children]; b[(b.indexOf(document.activeElement) + d + b.length) % b.length].click(); });
$('#nastr').addEventListener('submit', e => e.preventDefault());
$('#nastr').addEventListener('input', e => { const { name: k, value: z, type } = e.target; if (k === '@o') { S.otv = e.target.checked; return risovat(); }
  if (k === '@k' || k === '@u') { S[k === '@k' ? 'klass' : 'u'] = +z; const s = S.n.slovo; poUmolch(); if (S.vid === 'propisi' && trogal) S.n.slovo = s; forma(); $(`[name="${k}"][value="${z}"]`).focus(); return risovat(1); }
  if (type === 'checkbox') { const v = [...document.getElementsByName(k)].filter(x => x.checked).map(x => x.value).join(''); if (!v) { e.target.checked = true; return; } S.n[k] = v; } else { S.n[k] = z; if (type === 'text') trogal = true; } risovat(); });
$('#novyj').onclick = () => { S.nomer = novyj(); risovat(1); };
$('#ssylka').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = 'Скопировано'; } catch { b.textContent = 'Скопируйте из адресной строки'; } setTimeout(() => b.textContent = 'Ссылка на этот лист', 2000); };
/* дневной лимит: в образце живёт в браузере, на сайте считать будет сервер */
const DEN = 10, den = () => new Date().toLocaleDateString('sv'), schet = () => { try { const d = JSON.parse(localStorage.listy || '{}'); return d.d === den() ? d.n : 0; } catch { return 0; } }, zapis = n => { try { localStorage.listy = JSON.stringify({ d: den(), n }); } catch {} skolko(); };
const skolko = () => { const n = Math.max(0, DEN - schet()); $('#skolko').textContent = n ? `Сегодня бесплатно ещё ${slovo(n, 'лист', 'листа', 'листов')}` : 'Бесплатные листы на сегодня закончились'; };
/* PDF по тому же списку фигур */
let gotov; const skript = u => new Promise((r, x) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = x; document.head.append(s); });
const b64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
export async function sobratPdf(str) { gotov ??= Promise.all([skript('f/jspdf.umd.min.js'), ...Object.entries(SHRIFT).map(async ([k, f]) => [k, b64(await (await fetch(`f/${f}.ttf`)).arrayBuffer())])]).then(a => a.slice(1)); const shr = await gotov.catch(e => { gotov = null; throw e; }), d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), nado = new Set(str.flat().filter(f => f.t === 'T').map(f => f.f));
  for (const [k, b] of shr) if (nado.has(k)) d.addFileToVFS(k + '.ttf', b), d.addFont(k + '.ttf', k, 'normal'); d.setProperties({ title: `${VIDY[S.vid].im}, ${S.klass} класс, вариант ${S.nomer}` });
  str.forEach((s, i) => { if (i) d.addPage(); for (const f of s) { if (f.t === 'T') { d.setFont(f.f, 'normal'); d.setFontSize(f.h * 72 / 25.4); const align = { start: 'left', middle: 'center', end: 'right' }[f.a]; d.setTextColor(f.c); d.text(f.s, f.x, f.y, { align }); }
    else if (f.t === 'L') { d.setLineCap('square'); d.setDrawColor(f.c); d.setLineWidth(f.w); d.line(f.x1, f.y1, f.x2, f.y2); } else if (f.t === 'R') { d.setDrawColor(f.s); d.setLineWidth(f.w0 ?? .3); d.rect(f.x, f.y, f.w, f.h, 'S'); }
    else if (f.z) { d.setFillColor(f.z); d.triangle(...f.p.flat(), 'F'); } else { d.setLineCap('round'); d.setLineJoin('round'); d.setDrawColor(f.s); d.setLineWidth(f.w); d.lines(f.p.slice(1).map(([x, y], j) => [x - f.p[j][0], y - f.p[j][1]]), ...f.p[0], [1, 1], 'S'); } } });
  return d; }
$('#pdf').onclick = async e => { const b = e.currentTarget; if (schet() >= DEN) return zametka('На сайте здесь появится предложение оформить подписку.', 'В образце можно продолжить', () => { zapis(0); zametka(''); }); b.disabled = true; b.textContent = 'Готовлю PDF'; try { const d = await sobratPdf(S.otv ? L.str : L.str.slice(0, 1)); d.save(`${VIDY[S.vid].im}, ${S.klass} класс, вариант ${S.nomer}.pdf`); zapis(schet() + 1); } catch (x) { console.error(x); zametka('PDF не собрался: не загрузились шрифты. Проверьте интернет и нажмите ещё раз.'); } b.disabled = false; b.textContent = 'Скачать PDF'; };
addEventListener('hashchange', () => { if (izAdresa()) forma(), risovat(); });
await Promise.all(['400 20px golos', '600 20px golos', '800 20px golos', '20px bad'].map(f => document.fonts.load(f, 'Мж'))); if (!izAdresa()) poUmolch(); forma(); risovat(); skolko(); window.__L = () => ({ S, L }); window.__pdf = sobratPdf;
