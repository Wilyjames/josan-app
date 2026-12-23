/* Alle Baustellen, alle Mitarbeiter, alle Fahrzeuge: jedes hat seinen festen Platz */
function leute() {
  const B = ALLEBS.filter((_, i) => !BS[i].j).sort((a, b) => O[a].y - O[b].y).map(k => { const o = O[k]; return `<use href="#sbau" x="${o.x}" y="${o.y}"/>`; }).join(''), M = MA.map((m, i) => [m, i]).sort((a, b) => a[0].y - b[0].y).map(([m]) => `<use href="#p${m.st === 'abwesend' ? 'a' : m.z}" x="${m.x}" y="${m.y}"/>`).join('');
  const V = DATEN.fz.map(q => { const o = O['fz.' + q.k]; return `<use href="#fz${OBJ[q.i].z}" x="${o.x}" y="${o.y}"/>`; }).join('');
  $('leute').innerHTML = S.eb.leute ? `<defs><g id="sbau"><ellipse rx="8" ry="3.6" fill="#03101a" opacity=".6"/><path d="M-5 0V-9M5 0V-9" stroke="#dfe9f2" stroke-width="1.8"/><rect x="-8.500" y="-18" width="17" height="9.500" rx="1.500" fill="#ffb547" stroke="#3a2a10" stroke-width="1"/><path d="M-5.500 -9L-1.500 -18M.500 -9L4.500 -18" stroke="#24344a" stroke-width="2.600"/></g>${[['ok', C.mint], ['w', C.gelb], ['x', C.rot], ['s', '#9db4c6'], ['a', '#5f7688'], ['b', C.blau]].map(([k, c]) => `<g id="p${k}"><ellipse rx="5" ry="2.300" fill="#03101a" opacity=".65"/><path d="M-3.600 0V-7.500Q-3.600 -11 0 -11T3.600 -7.500V0Z" fill="${c}" stroke="#0a1d2a" stroke-width="1"/><circle cy="-14" r="3.200" fill="${k === 'a' ? '#8a99a5' : '#f0c39a'}" stroke="#0a1d2a" stroke-width=".9"/></g>`).join('')}${[['ok', C.mint], ['w', C.gelb], ['x', C.rot], ['s', '#9db4c6'], ['b', C.blau]].map(([k, c]) => `<g id="fz${k}"><ellipse rx="11" ry="5" fill="#03101a" opacity=".65"/><path d="M-10 -7L2 -13 10 -9 -2 -3Z" fill="#dfeaf1"/><path d="M-10 -7L-2 -3V4L-10 0Z" fill="${c}"/><path d="M-2 -3L10 -9V-2L-2 4Z" fill="#8fb0c2"/><circle cx="-7" cy="1.500" r="2" fill="#081622"/><circle cx="1" cy="3" r="2" fill="#081622"/><circle cx="8" cy="-1" r="2" fill="#081622"/></g>`).join('')}</defs>${V}${B}${M}` : '';
}
DATEN.fz.forEach(q => { const r = Math.floor(q.k / 7), s = q.k % 7; O['fz.' + q.k] = { id: 'fz.' + q.k, x: 754 - 78 + s * 26 - r * 26 + 26, y: 780 + 22 + s * 13 + r * 13 - 26, aa: 9, hh: 13, f: '#FFB36B', art: 'fahrzeug', name: OBJ[q.i].n, d: q.i }; });
let AKT = [];
/* Was unterwegs ist, wird von keinem Schild verdeckt: Die Figuren ziehen in eine eigene Ebene über den Schildern um. Sie liegt genau wie die Karte (weltStellen in teile/a3-karte.js). */
{ const d = document.createElement('div'); d.id = 'welt2'; d.innerHTML = '<svg viewBox="0 0 2600 1700" aria-hidden="true"></svg>'; d.firstChild.appendChild($('akteure')); $('schilder').after(d); d.style.transform = $('welt').style.transform; }
/* Figuren unterwegs. Jede Art hat ihren eigenen Gang: gehen, fahren, schieben, gleiten, melden.
   u = Anteil der Fahrzeit (0…1) → Anteil des Weges. Die Strecke wird nach der Länge gemessen (Wege.bei), nicht nach Ecken. */
const weich = x => x * x * (3 - 2 * x);
const GANG = { mensch: 'gang', helm: 'gang', wagen: 'fahrt', bus: 'fahrt', paket: 'schub', funk: 'schub', werkzeug: 'schub', blatt: 'blatt', blattx: 'blatt', beleg: 'blatt', rechnung: 'blatt', brief: 'blatt', mappe: 'blatt', foto: 'blatt' };
const GAENGE = {
  gang: u => u,                                                                                                                 /* Mensch: gleichmäßig, Schritt für Schritt */
  fahrt: weich,                                                                                                                 /* Fahrzeug: anfahren, rollen, bremsen */
  schub: u => { const n = 3, k = Math.min(n - 1e-6, u * n), i = Math.floor(k), f = Math.min(1, (k - i) / .7); return (i + weich(f)) / n; },   /* Palette und Kiste: drei Schübe, dazwischen kurz stehen */
  blatt: u => weich(Math.min(1, u / .84)),                                                                                      /* Nachweis, Brief, Beleg: gleitet, ist früher da und liegt dann still */
  zeichen: u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,                                                       /* Warnung, Hand, Uhr: ein kurzer Sprung */
  weich,                                                                                                                        /* Bezugsminute: u² × (3 − 2u) für alles, was rollt oder gleitet */
};
function akteure() {
  $('welt2').classList.toggle('flug', $('welt').classList.contains('flug'));   /* nach einem Flug der Karte: beide Ebenen wieder ohne Übergang */
  const Z = SZ(), sz = Math.min(1.8, Math.max(1.05, .5 / S.scale)); AKT = Z.w.filter(w => !w.ohne).map(w => Object.assign({ sz }, w));   /* ohne: ein Weg, auf dem nichts unterwegs ist (er wartet nur) */ $('akteure').innerHTML = AKT.map(() => '<g></g>').join('');
  AKT.forEach((w, i) => { w.g = $('akteure').children[i]; w.g.innerHTML = `<g>${Figur(w.fig, w.c)}</g>`; w.m = w.fig === 'mensch' || w.fig === 'helm'; w.pl = Z.plan || (w.st && w.st[0] === 'probe'); w.gang = w.gang || GANG[w.fig] || 'zeichen'; w.g.dataset.fig = w.fig; w.g.dataset.gang = w.gang; if (w.t0 != null) { w.g.dataset.von = w.t0; w.g.dataset.bis = w.t1; }   /* zum Nachmessen: welche Sache, welche Gangart, welcher Fahrplan */ w.haupt = w.haupt != null ? w.haupt : !i; if (w.m) { w.b1 = w.g.querySelector('.b1'); w.b2 = w.g.querySelector('.b2'); } });
  stellen(true);
}
/* Zeit der Szene in Sekunden: dieselbe Uhr für Abspielen, Tour und Bezugsminute */
const szZeit = () => S.qmw ? S.qmw.z /* Weg einer Sache des QM (qm-stadt.js) */ : S.bezug ? S.bezug.t : S.tour && S.tour.uz ? S.tour.uz() : S.live ? S.live.ph * 1.7 : S.modus === 0 ? (S.folgen ? S.fz || 0 : S.t - stufe() * DAU) : S.ph;
function stellen(neu) {
  const zeit = szZeit(), qz = Math.max(0, Math.min(1, zeit / FAHRT)), kette = !S.bezug && (S.live || S.modus === 1) && AKT.length > 1; let lebt = false;
  AKT.forEach((w, i) => {
    let u, da = true;
    if (w.t0 != null) { u = (zeit - w.t0) / ((w.t1 - w.t0) || 1); da = zeit >= (w.ab == null ? w.t0 : w.ab) && (w.weg == null || zeit < w.weg); if (zeit < w.t1 && da) lebt = true; }   /* eigener Fahrplan (Bezugsminute, Rundgang) */
    else { u = kette ? qz * 2 - i : qz; if (kette && i && qz < .5) da = false; if (w.a === 'd') u = 1; if (w.a === 'w') u = 0; if (u < 1 && w.a !== 'w') lebt = true; }
    u = Math.max(0, Math.min(1, u)); if (S.ruhig && w.a !== 'w') { u = w.t0 != null && zeit < w.t0 ? 0 : 1; lebt = false; }                                 /* ohne Bewegung: der Zustand der Ankunft */
    const q = GAENGE[w.gang](u), geht = da && u > 0 && u < 1; let [x, y, d] = Wege.bei(w.r, q), gr = w.sz;
    if (geht && w.gang === 'gang') y -= Math.abs(Math.sin(zeit * 11)) * 1.3; if (geht && w.gang === 'blatt') y -= Math.sin(u * 11) * 2.6 * (1 - u); if (geht && w.gang === 'zeichen') gr *= 1 + .05 * Math.sin(zeit * 7);
    const dreh = w.fig === 'wagen' || w.fig === 'bus' ? d : 1; w.x = x; w.y = y; w.da = da; w.unterwegs = geht;
    w.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - (u >= 1 ? 2 : 0)).toFixed(1)}) scale(${(gr * dreh).toFixed(3)} ${gr.toFixed(3)})`); w.g.setAttribute('opacity', !da ? 0 : w.a === 'w' ? .8 : w.pl ? .86 : 1);
    /* Beine: abwechselnd, Ausschlag 4, nach sin(11 t). Am Ziel stehen sie still. */
    if (w.m && w.b1) { const s = geht ? 4 * Math.sin(zeit * 11) : 0; if (w.bs !== s) { w.bs = s; w.b1.setAttribute('d', `M-4 -16L${(-5 + s).toFixed(1)} 0`); w.b2.setAttribute('d', `M4 -16L${(5 - s).toFixed(1)} 0`); } }
  }); if (S.bezug && BEZUG.nach && BEZUG.nach(zeit)) lebt = true;   /* Kran der Bezugsminute: läuft mit derselben Uhr */
  return lebt;
}
