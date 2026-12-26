/* ---------- Karte ---------- */
const UNTEN = new Set(['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'prof.einsatzleiter', 'prof.lnb', 'rk.stoerung', 'bs']);
const RANG = ['zw.tuerme', 'prof.einsatzleiter', 'bs', 'prof.fuhrpark', 'prof.unterkunft', 'prof.material', 'prof.lnb', 'prof.mitarbeiter', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'prof.chefin', 'prof.projektmanager', 'prof.statistiker', 'prof.fahrgemeinschaft', 'prof.qm', 'prof.verwaltung', 'prof.kraftstoff', 'prof.teamleiter', 'ort.kanal', 'prof.sakra', 'prof.master', 'rk.stoerung', 'org.voraus', 'org.sim', 'org.vorschlag', 'org.sinne', 'org.haende', 'org.stimme', 'org.gedaechtnis', 'prof.lohn', 'netz', 'kat', 'ort.fenster', 'ort.zeit', 'ort.umsetzung'];
const DEIN = () => oid(S.profil), kett = k => ({ n: +(k || '0')[0], a: (k || '')[1] || '' }), AKTIV = BS.map((b, i) => i).filter(i => BS[i].j), durch = i => i === 2 && (S.live || S.modus === 1) ? zugesagt(S.live ? S.live.i : S.vf) : DATEN.bahn[i][2].length, GES = DATEN.bahn[0].reduce((n, r) => n + r.length, 0), /* Schichten, von denen dieser Bahnhof nichts gelesen hat (sagt die App selbst, dass sie ihn nicht liest: alle) */ ungelesen = i => { const b = RE.sh.b[i] || {}; return /(nicht|wird) gelesen/.test(b.x || '') || (UNGELESEN.has('stunde') && !durch(i)) /* ohne die Stunde ist eine 0 keine gezählte 0 */ ? GES : ((b.wo || []).find(q => q[0] === 'nicht gelesen') || [0, 0])[1]; };
/* Was in einem Gebäude still steht, mit der größten Ursache: jede Sache einmal, Meldungen und Hinweise zählen nicht mit (stau.js) */
const zahlHaus = {}, wartHaus = {}; for (const h in HAUS) if (HAUSVON[HAUS[h].o] && !/^(bs|ma|g\d|bed|mod|ort|netz|kat)/.test(h) && !(h === 'finanzen' && HAUS[h].o === 'prof.chefin')) { const H = STAU.haus(h), n = H.kl.steht.length, k = HAUS[h].o; if (!n && H.kl.wartet.length) wartHaus[k] = Math.max(wartHaus[k] || 0, H.kl.wartet.length); if (n && n > (zahlHaus[k] ? zahlHaus[k].n : 0)) zahlHaus[k] = { n, t: `${STAU.sache(n, 'steht')}, zuerst: ${STAU.U[H.u[0].u][0]}` }; }
/* BEW: was meine Dateien erst ganz am Ende anmelden können (ACT, LEGX und PRUEF entstehen in späteren Dateien). teile/d4-eingabe.js ruft sie. */
const BEW = [];
/* Die Szene der Karte. Die Bezugsminute und die Tour „Alle Gebäude“ stellen ihre eigene ; sonst gilt szene(). */
const SZ = () => S.bezug ? BEZUG.szene() : S.tour && S.tour.sz ? S.tour.sz() : szene();
/* ---------- Kamera: folgt dem, was gerade unterwegs ist ----------
   KAM.an = die Kamera folgt ; KAM.hand = du hast die Karte selbst gezogen oder gezoomt (dann erscheint „Wieder folgen“). */
const KAM = { an: 0, hand: 0, vor: null };
let LAGE0 = [0, 0];
/* Die Ebene der Figuren (#welt2, teile/a4-akteure.js) liegt über den Schildern und bewegt sich genau wie die Karte, auch im Flug. */
const weltStellen = t => { const a = $('welt'), b = $('welt2'); a.style.transform = t; if (b) { b.classList.toggle('flug', a.classList.contains('flug')); b.style.transform = t; } };
/* KARTE: was man auf einen Blick sehen muss. Breite von Projektmanager bis Statistiker, Höhe vom Zwillingsturm bis zur letzten Baustelle, y = die Mitte davon.
   Ringsum geht die Stadt weiter (umland.webp): Ist der Bildschirm breiter oder höher, füllt sie ihn, statt schwarze Streifen zu lassen. */
const KARTE = { x: 1300, y: 712, b: 2184, h: 1104 };
/* Am Telefon (hoch) steht die ganze Stadt auf dunklem Grund, mit weichem Rand rundum: kein Umland, keine Wand aus Häusern (stil-w1-karte.css nimmt das Umland weg). Darum ist die Karte dort ein wenig kleiner. */
const KARTE_T = { b: 2430, h: 1290 };
/* Die freie Fläche ist die Karte ohne das, was darüber liegt: oben Kopf und Zahlen, unten die Zeitleiste, im Vollbild rechts (am Telefon unten) die Tafel.
   mx, my = die Mitte der freien Fläche ; ob = Höhe des schwebenden Kopfes im Vollbild ; rechts, blatt = Platz der Tafel. */
const KOPFZ = document.querySelector('header');
/* Das Umland reicht nach links und rechts je 2600 Einheiten von der Mitte der Karte. Kleiner als so, dass es den Bildschirm füllt, wird die Karte nie: sonst stünden dunkle Streifen am Rand (Telefon quer). */
const UMLAND_X = 2600, randlos = (mx, breit) => Math.max(mx, breit - mx) / UMLAND_X;
/* Die Zeile der Zeitleiste. Steht dort am Telefon nur der kleine Knopf „Letzte 5 Stunden“ (fuenf-alt.js), nimmt er der Stadt keinen Platz weg: Er liegt in der Ecke darüber. */
const zeitH = () => { const z = $('zeit'), h = z.offsetHeight, b = h && $('fuenfAlt'); return b && b.offsetHeight >= h - 2 && z.offsetWidth < 220 ? 0 : h; };
const lageMass = () => {
  const w = $('szene').clientWidth, h = $('szene').clientHeight, kl = w < 620, v = !!S.voll, flach = v && h < 520, p = v && !S.blp && VOLL.offen() ? $('seite') : null, rechts = p && p.offsetWidth < w * .8 ? p.offsetWidth + 24 : 0, blatt = S.blp || (p && !rechts ? p.offsetHeight : 0);   /* S.blp: Telefon, blatt.js */
  const mv = v && document.getElementById('motoren'), ob = v ? KOPFZ.offsetHeight + (mv ? mv.offsetHeight : 0) : 0, oben = ob + (S.blp ? RUHE.oben() : kl ? (v ? 112 : 46) : flach ? 24 : v ? 64 : 76), unten = blatt ? blatt + 14 + (zeitH() ? zeitH() + 8 : 0) : kl ? 82 : flach ? 76 : 102, f = w - rechts;
  const m = kl ? KARTE_T : KARTE, rand = kl ? 0 : 124, luft = S.blp && h - oben - unten - 34 > f / KARTE_T.b * KARTE_T.h ? 34 : 0 /* Telefon: Platz für die Meldung, solange die Stadt dafür nicht kleiner wird */, frei = Math.max(120, h - oben - unten - luft);
  return { w: f, h, kl, ob, rechts, blatt, mx: f / 2, my: oben + Math.max(60, h - oben - unten - luft) / 2, k: Math.max(.08, randlos(f / 2, w), Math.min((f - rand) / m.b, frei / m.h) * RUHE.karte()) };
};
/* Wie weit man die Karte ziehen kann: bis zum Rand der Stadt und ein Stück ins Umland */
const lageGrenze = ({ mx, my, w, rechts }) => [Math.max(0, Math.min(Math.max(0, 1300 * S.scale - mx) + 60, UMLAND_X * (S.scale - randlos(mx, w + rechts)))), Math.max(0, 860 * S.scale - my) + 60];
/* Wie weit man herausgehen kann: 0,9-fach, aber nie so weit, dass der Rand der Stadt ins Bild kommt */
const zoomKlein = () => { const M = lageMass(); return Math.max(.9, randlos(M.mx, M.w + M.rechts) / M.k); };
/* Ein Weg bleibt auf jedem Bildschirm sichtbar: --wz macht den Strich in der ganzen Stadt breiter (sonst war er am Telefon keinen Punkt breit), --wr ist der dunkle Saum, der ihn von den Häusern trennt (stil-w5-a5-stadt.css). */
const wegMass = () => { const w = $('boden').style, z = Math.max(1, Math.min(4.4, .77 / S.scale)).toFixed(2), r = (5 / S.scale).toFixed(1) + 'px'; if (wegMass.v === z + r) return; wegMass.v = z + r; w.setProperty('--wz', z); w.setProperty('--wr', r); };   /* am Boden, nicht an der ganzen Welt: Sonst rechnet der Browser beim Zoomen jedes Haus neu */
function lage() {
  if (MAL.wartet) return;
  const M = lageMass(), { w, h, kl, k } = M; if (!w || !h) return; S.scale = k * S.zoom;
  const [mx, my] = lageGrenze(M); S.px = Math.max(-mx, Math.min(mx, S.px)); S.py = Math.max(-my, Math.min(my, S.py));
  S.ox = M.mx - KARTE.x * S.scale + S.px; S.oy = M.my - KARTE.y * S.scale + S.py; weltStellen(`translate(${S.ox}px,${S.oy}px) scale(${S.scale})`); wegMass(); LAGE0 = [S.ox, S.oy]; $('schilder').style.transform = ''; folgKnopf(); schilder(w, h, kl, M);
}
/* Nur schieben (jedes Bild, wenn die Kamera folgt): Die Schilder wandern mit. Neu gesetzt werden sie erst nach 60 px, sonst flackern sie. */
function lageLeicht() {
  const M = lageMass(); if (!M.w || !M.h) return; const [mx, my] = lageGrenze(M); S.px = Math.max(-mx, Math.min(mx, S.px)); S.py = Math.max(-my, Math.min(my, S.py));
  S.ox = M.mx - KARTE.x * S.scale + S.px; S.oy = M.my - KARTE.y * S.scale + S.py; const dx = S.ox - LAGE0[0], dy = S.oy - LAGE0[1]; if (Math.hypot(dx, dy) > 60) return lage();
  weltStellen(`translate(${S.ox}px,${S.oy}px) scale(${S.scale})`); $('schilder').style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`;
}
/* Wem folgt die Kamera? Der Hauptfigur, wenn sie unterwegs ist ; sonst der ersten Figur, die unterwegs ist ; steht alles, der Hauptfigur ; sonst dem Ort der Szene.
   Z.nurHaupt: Die Szene hat mehrere Dinge zugleich unterwegs, die Kamera bleibt bei der Hauptsache. Z.kam(): ein Punkt, an dem die Kamera schon warten soll. */
function kamZiel() { const Z = SZ(), l = typeof AKT === 'undefined' ? [] : AKT.filter(w => w.x != null && w.da !== false), u = l.find(w => w.unterwegs && w.haupt) || (!Z.nurHaupt && l.find(w => w.unterwegs)) || l.find(w => w.haupt) || (!Z.nurHaupt && l[0]); if (u) return [u.x, u.y - 14]; const k = Z.kam && Z.kam(); if (k) return k; const o = O[Z.o]; return o ? [o.x, o.y - o.hh / 2] : null; }
/* Der Ausschnitt beim Folgen: nah genug, um die Figur zu sehen, weit genug, um Start und Ziel zu ahnen. */
const kamZoom = () => { const { kl, k } = lageMass(); return Math.max(1.5, Math.min(4.4, (kl ? .5 : .74) / (k || .4))); };
/* px, py so, dass der Punkt p in der Mitte der freien Fläche steht (oben die Zahlen, unten Zeitleiste und Tour-Leiste) */
const kamPunkt = p => { const { h, kl, my, ob, blatt } = lageMass(), oben = ob + (kl ? 64 : 30), unten = blatt ? blatt + 24 : kl ? 146 : 150, mitte = oben + (h - oben - unten) / 2; return [(KARTE.x - p[0]) * S.scale, (KARTE.y - p[1]) * S.scale + mitte - my]; };
function kamAn(weich = true) {
  if (!KAM.vor) KAM.vor = { zoom: S.zoom, px: S.px, py: S.py }; KAM.an = 1; KAM.hand = 0; const p = kamZiel(); S.zoom = kamZoom(); const { k } = lageMass(); S.scale = k * S.zoom;
  if (weich && !S.ruhig) { $('welt').classList.add('flug'); $('schilder').classList.add('weg'); clearTimeout(kamAn.t); kamAn.t = setTimeout(() => { $('welt').classList.remove('flug'); $('schilder').classList.remove('weg'); akteure(); }, 580); }
  if (p) [S.px, S.py] = kamPunkt(p); lage(); akteure(); wecken();
}
/* hand = 1: du hast selbst gezogen oder gezoomt. Die Kamera lässt los und bietet „Wieder folgen“ an. */
function kamAus(hand = 0) { const war = KAM.an; KAM.an = 0; KAM.hand = hand && (war || KAM.hand) ? 1 : 0; folgKnopf(); }
/* ohne Bewegung: die Kamera springt einmal zum Ziel */
function kamSprung() { const p = kamZiel(); if (!KAM.an || !p) return; [S.px, S.py] = kamPunkt(p); lage(); }
/* Am Ende einer Tour: den Ausschnitt von vorher zurückgeben. */
function kamZurueck() { const v = KAM.vor; KAM.vor = null; KAM.an = 0; KAM.hand = 0; if (v) { S.zoom = v.zoom; S.px = v.px; S.py = v.py; } folgKnopf(); }
/* Die Kamera als Ganzes merken und zurückgeben (Tour, Bezugsminute): Ausschnitt UND ob sie gerade folgt. */
const kamMerken = () => ({ zoom: S.zoom, px: S.px, py: S.py, an: KAM.an, hand: KAM.hand, vor: KAM.vor });
const kamSetzen = k => { if (!k) return kamZurueck(); S.zoom = k.zoom; S.px = k.px; S.py = k.py; KAM.an = k.an; KAM.hand = k.hand; KAM.vor = k.vor; folgKnopf(); };
const kamNeu = () => { KAM.an = 0; KAM.hand = 0; KAM.vor = null; };
/* Die Ansicht wechselt (anderer Fall, andere Ansicht, anderes Profil): Folgt die Kamera noch, gibt sie den Ausschnitt von vorher zurück ; hast du die Karte selbst geführt, bleibt dein Ausschnitt. */
const kamEnde = () => { if (KAM.an) kamZurueck(); else if (KAM.hand || KAM.vor) { kamNeu(); folgKnopf(); } };
function kamTakt(dt) {
  if (!KAM.an || S.haus || S.ruhig || $('welt').classList.contains('flug')) return false; const p = kamZiel(); if (!p) return false;
  /* Das Ziel liegt nie außerhalb der Karte: dieselben Grenzen wie beim Ziehen von Hand. */
  const [mx, my] = lageGrenze(lageMass()); let [zx, zy] = kamPunkt(p); zx = Math.max(-mx, Math.min(mx, zx)); zy = Math.max(-my, Math.min(my, zy));
  const k = 1 - Math.exp(-dt * 3.2), dx = zx - S.px, dy = zy - S.py;
  /* angekommen: Die Schilder sind bis hierher nur mitgeschoben worden, jetzt werden sie einmal sauber gesetzt (keins steht halb im Rand). */
  if (Math.hypot(dx, dy) < .4) { if (Math.hypot(S.ox - LAGE0[0], S.oy - LAGE0[1]) > 1) lage(); return false; }
  S.px += dx * k; S.py += dy * k; lageLeicht(); return true;
}
/* Der Knopf „Wieder folgen“ (oder „Folgen“, solange die Kamera noch nie gefolgt ist und ein Weg zu sehen ist) */
function folgKnopf() {
  let b = $('folgK'); if (!b) { b = document.createElement('button'); b.id = 'folgK'; b.className = 'glas'; b.dataset.do = 'kamFolgen'; $('stadt').appendChild(b); }
  const weg = S.eb.wege && SZ().w.length > 0 && !S.haus && !S.ruhig, zeig = weg && !KAM.an && (KAM.hand || S.tour || S.bezug || S.spielt || S.live); b.hidden = !zeig; if (zeig) { const t = KAM.hand ? 'Wieder folgen' : 'Folgen'; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = ico('focus') + `<span>${t}</span>`; b.title = 'Die Kamera folgt dem, was unterwegs ist. Ziehen oder Zoomen gibt dir die Karte zurück.'; } }
  $('rahmen').classList.toggle('kamfolgt', !!KAM.an);
}
/* ---------- Was auf einem Schild steht ----------
   Nur der Name. Keine Zahl: Eine Zahl ohne Einheit sagt nichts. Die Farbe sagt den Stand, und die volle Angabe („Bestätigt: 74 von 121 Schichten“) steht im Hinweis und für die Vorlesehilfe.
   „705 Abläufe“ heißt auf dem Schild „Abläufe“. */
const ohneZahl = t => t.replace(/^\d[\d.]*\s+(?=\p{L})/u, '');
/* Am Telefon tragen höchstens sieben Orte ihren Namen: der Fall, seine Baustelle, sein Bahnhof und die vier großen Häuser. Ein paar weitere stehen als Zeichen da, der Rest kommt beim Heranholen. */
const TEL_NAME = ['zw.tuerme', 'prof.einsatzleiter', 'prof.fuhrpark', 'prof.unterkunft', 'bs'], TEL_ZEICHEN = new Set(['prof.material', 'prof.lnb', 'prof.mitarbeiter']), TEL_MAX = 7;
const MODVONALLE = Object.keys(HAUS).filter(h => HAUS[h].modul), ALLEBS = BS.map((b, i) => 'bs.' + i), ALLEMA = MA.map((b, i) => 'ma.' + i);
const PLAETZE = [[0, 0], [1, 0], [2, 0], [0, 1], [0, -1], [3, 0], [2, 1], [2, -1], [1, 1], [1, -1], [4, 0], [4, 1], [4, -1], [6, 0], [5, 0], [6, 1], [6, -1], [5, 1], [5, -1], [7, 0]], PLAETZE_W = [...PLAETZE, [9, 0], [9, 1], [8, 1], [8, -1], [11, 0], [11, 1]];   /* für den Ort des Falls und deinen Platz: auch weiter weg, damit ihr Name nie fehlt */
/* Jedes Gebäude trägt seinen Namen, immer (Ordre du Chef, 24.12.2026, 23:16): Ist am Haus kein Platz, rückt das Schild weiter weg und eine Linie führt hin. Nur Brücken, Module, Baustellen und Personen dürfen ohne Namen sein. */
const MUSS = k => /^(prof\.|zw\.|org\.|rk\.|ort\.(kanal|zeit|fenster|umsetzung)$|netz$|kat$|bs$|g\d$)/.test(k), RINGE = (() => { const l = []; for (let r = 30; r <= 330; r += 12) for (let i = 0; i < 24; i++) { const w = (i % 2 ? -1 : 1) * Math.ceil(i / 2) / 24 * 2 * Math.PI - Math.PI / 2; l.push([Math.cos(w) * r * 1.25, Math.sin(w) * r]); } return l; })();
function schilder(w, h, kl, M = lageMass()) {
  const ob = M.ob;   /* im Vollbild schwebt der Kopf über der Karte: Dort sitzt kein Schild */
  const Z = SZ(), dein = DEIN(), z = kett(Z.k), nutz = [], out = [], fokus = Z.o, zi = Z.ziel ? oid(Z.ziel) : '', org = Z.org != null ? Z.org : ORGANE[phase() - 1] || '', weit = S.scale;
  /* Ist ein Weg zu sehen, tritt alles andere zurück (kein Schild verschwindet): wichtig bleiben Ort, Ziel, Anfang und Ende jedes Weges, dein Platz. */
  const tel = kl && S.zoom < 1.38, fb = tel && !S.live && S.modus !== 1 && hatFall() && F().f.b >= 0 ? 'bs.' + F().f.b : ''; let namen = 0;   /* Telefon, ganze Stadt: wenige Namen ; fb = die Baustelle des Falls, sie steht mit ihrem Namen da statt „Baustellen“ */
  const leise = !!(S.eb.wege && Z.w.length), wichtig = new Set([fokus, zi, dein, org, ...Z.w.flatMap(q => [oid(q.von), oid(q.nach)]), ...(Z.hell || []), ...Object.keys(Z.b).map(b => 'bed.' + b)]);
  const keys = [...new Set([fokus, zi, ...(Z.wandel ? Z.hell : []), dein, ...(tel ? [...TEL_NAME.slice(0, 1), 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', ...TEL_NAME.map(k => (k === 'bs' && fb ? fb : k))] : []), ...Z.w.flatMap(q => [oid(q.nach), oid(q.von)]), org, ...Object.keys(Z.b).map(b => 'bed.' + b), ...RANG, ...(weit > .82 ? AKTIV.map(i => 'bs.' + i) : []), ...(weit > 1.5 ? ALLEBS : []), ...(S.eb.leute && weit > 1.75 ? ALLEMA : []), ...(S.eb.module || weit > 1.35 ? MODVONALLE : []), ...(Z.alleB || weit > .95 ? Object.keys(BRK).map(b => 'bed.' + b) : [])])].filter(k => O[k]);
  if (!tel) { const br = k => k.startsWith('bed.') && k !== fokus && k !== zi; keys.push(...keys.filter(br).map(k => '~' + k)); for (let i = keys.length; i--;) if (br(keys[i])) keys.splice(i, 1); else if (keys[i][0] === '~') keys[i] = keys[i].slice(1); }   /* die Gebäude zuerst, die Brücken bekommen den Rest */
  const wW = $('werte'), wZ = $('werkzeug'), unR = M.blatt ? M.blatt + 10 + (zeitH() ? zeitH() + 6 : 0) + (S.blp && $('meldung').offsetHeight ? $('meldung').offsetHeight + 6 : 0) : (S.modus === 2 && !S.bezug ? 18 : kl ? 82 : 102) + ($('meldung').offsetHeight || 32) + 7; const obenL = Math.max(kl ? 0 : 372, wW.offsetLeft + wW.offsetWidth + 8), obenR = w - wZ.offsetLeft + 8, obenLh = kl || innerWidth <= 950 ? wW.offsetTop + wW.offsetHeight + 6 : Math.max(wW.offsetTop + wW.offsetHeight, $('legL').offsetTop < h / 2 ? $('legL').offsetTop + $('legL').offsetHeight : 0) + 5, obenRh = wZ.offsetTop + wZ.offsetHeight + 6; let n = 0;
  /* Im Vollbild liegen die Farben unten links auf der Karte: Auch dort sitzt kein Schild. */
  { const l = $('legL'); if (l.offsetParent && l.offsetTop > h / 2) nutz.push([l.offsetLeft, l.offsetLeft + l.offsetWidth, l.offsetTop, l.offsetTop + l.offsetHeight]); }
  /* „n Änderungen ansehen“ und „Neue Daten sind da“ liegen auf der Stadt: Unter ihnen sitzt kein Schild. */
  { const l = document.querySelector('#zband .dwas, #zband .dda'); if (l && l.offsetWidth) { const a = l.getBoundingClientRect(), b = $('szene').getBoundingClientRect(); nutz.push([a.left - b.left, a.right - b.left, a.top - b.top, a.bottom - b.top]); } }
  { const l = document.getElementById('wandel'); if (l && !l.hidden && l.offsetWidth) nutz.push([l.offsetLeft - 4, l.offsetLeft + l.offsetWidth + 4, l.offsetTop - 4, l.offsetTop + l.offsetHeight + 4]); }   /* Jetzt | Danach (dossier-stadt.js) */
  { const l = document.getElementById('rgEin'); if (l) nutz.push([l.offsetLeft, l.offsetLeft + l.offsetWidth, l.offsetTop, l.offsetTop + l.offsetHeight]); }   /* die Einladung zum Rundgang (rundgang.js) */
  { const l = $('folgK'); if (l && !l.hidden && l.offsetWidth) nutz.push([l.offsetLeft, l.offsetLeft + l.offsetWidth, l.offsetTop, l.offsetTop + l.offsetHeight]); }
  /* Zuerst das Wort am Weg (es hat Vorrang vor den Schildern). Es sagt, was der Strich bedeutet: Jetzt, Passiert, Wiedergabe (durchgezogen) ; Probe, Vorschau, Kommt noch (gestrichelt) ; wartet (gepunktet).
     Es steht NEBEN dem Weg, unterhalb, mit einem kurzen Stiel: So verdeckt es weder den Strich noch die Figur, die darauf fährt (sie steht über ihrem Bodenpunkt). */
  /* Wo eine Figur losgeht und wo sie ankommt, bleibt Platz für sie: Dort sitzt kein Schild (es rückt ein Stück zur Seite). */
  if (leise) { const f = Math.min(1.8, Math.max(1.05, .5 / S.scale)) * S.scale; Z.w.forEach(q => { if (q.ohne || q.da === false) return; const b = (q.fig === 'wagen' || q.fig === 'bus' ? 40 : 21) * f; [0, 1].forEach(u => { const [x, y] = Wege.bei(q.r, u), X = S.ox + x * S.scale, Y = S.oy + y * S.scale; nutz.push([X - b, X + b, Y - 54 * f, Y + 9 * f]); }); }); }
  if (leise) { const schon = new Set(); Z.w.forEach(q => { if (q.da === false) return; const [stil, wort] = wegStil(q, Z); if (!wort || schon.has(wort) || (tel && stil === 'fest' && wort !== 'Jetzt')) return;   /* am Telefon steht nur, was NICHT schon passiert: Jetzt, als Nächstes, wartet, Probe, Vorschau */ const b = wort.length * (kl ? 6.1 : 6.9) + 31, bh = kl ? 19 : 22;
    for (const u of q.r.ges < 120 ? [.5] : [.42, .6, .27, .76]) { const [x, y] = Wege.bei(q.r, u), [xa, ya] = Wege.bei(q.r, Math.max(0, u - .02)), [xb, yb] = Wege.bei(q.r, Math.min(1, u + .02)), ll = Math.hypot(xb - xa, yb - ya) || 1, tx = (xb - xa) / ll, ty = (yb - ya) / ll; let nx = -ty, ny = tx; if (ny < 0) { nx = -nx; ny = -ny; }
      const X0 = S.ox + x * S.scale, Y0 = S.oy + y * S.scale, d = b / 2 * Math.abs(ty) + Math.abs(tx) * (bh / 2 + 10); let ok = false;
      for (const [sx, sy, dd] of [[nx, ny, d], [-nx, -ny, d + (kl ? 34 : 44)]]) { const X = X0 + sx * dd, Y = Y0 + sy * dd; if (X < b / 2 + 6 || X > w - b / 2 - 6 || Y - bh / 2 < obenLh + 4 || Y + bh / 2 > h - unR - 4) continue; if ((Y - bh / 2 < obenRh && X + b / 2 > w - obenR) || (Y - bh / 2 < obenLh + 4 && X - b / 2 < obenL)) continue; if (nutz.some(([l, r, t, e]) => l < X + b / 2 + 2 && r > X - b / 2 - 2 && t < Y + bh / 2 + 2 && e > Y - bh / 2 - 2)) continue;
        schon.add(wort); nutz.push([X - b / 2, X + b / 2, Y - bh / 2, Y + bh / 2, 1]); out.push(`<i class="wls" style="left:${X0.toFixed(1)}px;top:${Y0.toFixed(1)}px;width:${dd.toFixed(1)}px;transform:rotate(${(Math.atan2(sy, sx) * 180 / Math.PI).toFixed(1)}deg);--t:${q.c}"></i><span class="wl ${stil}${wort === 'Jetzt' ? ' jz' : q.naechst ? ' nx' : ''}" style="left:${X.toFixed(1)}px;top:${Y.toFixed(1)}px;--t:${q.c}"><i></i>${wort}</span>`); ok = true; break; }
      if (ok) break; } }); }
  const spaet = new Set(); let profN = 0;   /* Telefon: Profile ohne Platz am Haus kommen am Ende noch einmal dran, bis acht Namen dastehen */
  for (const k of keys) {
    if (spaet.has(k) && profN >= 8) continue;
    const o = O[k], X0 = S.ox + o.x * S.scale, Y0 = S.oy + o.y * S.scale; if (X0 < -40 || X0 > w + 40 || Y0 < -80 || Y0 > h + 80) continue; if (n > (kl ? 60 : 130)) break;
    const st = /^g\d$/.test(k), bed = k.startsWith('bed.'), mod = o.art === 'modul', ma = o.art === 'person', bau = o.art === 'baustelle', hot = k === fokus || k === zi || !!(Z.wandel && Z.hell.includes(k)), nr = st ? +k[1] : 0; if (tel && !hot && !st && !wichtig.has(k) && !TEL_NAME.includes(k) && !TEL_ZEICHEN.has(k) && k !== fb && !k.startsWith('prof.')) continue; if (!S.eb.alle && !hot && !st && RANG.indexOf(k) > 14 && !(tel ? k.startsWith('prof.') : MUSS(k))) continue; if (st && !S.eb.kette) continue; if (k === 'bs' && (tel ? weit > .82 || fb || zi.startsWith('bs.') || fokus.startsWith('bs.') : weit > 1.35)) continue;
    if (RUHE.weg(k, { hot, dein: k === dein, rot: st && nr === z.n && z.a === '!', steht: !!zahlHaus[k] })) continue;   /* ruhe-grund.js, ruhe-telefon.js */
    let c = hot ? (k === fokus ? Z.c : Z.wandel && Z.hell.includes(k) ? Z.wc : C.gelb) : o.f, zus = '', rotp = 0; const dran = k === org; if (dran && !hot) c = MODI[S.modus][2];
    if (st) { const d = durch(nr - 1), a = d / GES, ng = nr === 3 && (S.live || S.modus === 1) ? 0 : ungelesen(nr - 1); /* nicht gelesen ist kein 0 */ zus = ng && !d ? (ng < GES ? ng + ' von ' + GES + ' Schichten ' : '') + NGW : d + ' von ' + GES + ' Schichten'; c = a > .94 ? C.mint : a > 0 ? C.gelb : '#8fa9bb'; if (nr === z.n && z.a === '!') c = C.rot; }
    if (bed) { const v = Z.b[k.slice(4)], r = DATEN.bruecke[k.slice(4)].r; c = v ? TC[v] : r[1].length ? C.gelb : r[2].length ? C.mint : C.soft; if (r[1].length) zus = zahl(r[1].length, 'Schicht wartet', 'Schichten warten'); }
    if (bau) { c = hot ? c : BS[+k.slice(3)].j ? TC[BS[+k.slice(3)].z] : C.soft; } if (k === 'bs') zus = AKTIV.length + ' von ' + BS.length + ' arbeiten diese Woche';
    if (!st && !bed && !mod && !ma && !bau && zahlHaus[k] && k !== 'zw.tuerme' && k !== 'bs') { zus = zahlHaus[k].t; rotp = 1; }
    const muss = !tel && MUSS(k), telP = tel && !hot && !st && k.startsWith('prof.'), gelbp = !rotp && !st && !bed && !mod && !ma && !bau && wartHaus[k] && MUSS(k);
    const unten = UNTEN.has(k) || bau && !BS[+k.slice(3)].j, X = X0, Y = S.oy + (unten ? o.y + o.aa / 2 + (k === 'bs' ? 34 : 6) : o.y - o.hh - o.aa / 2 - 6) * S.scale; if (X < 6 || X > w - 6 || Y < ob + 10 || Y > h - 60) continue;
    const ohneN = LEITKN(l => l.still(k, hot)), rolN = LEITKN(l => l.breite(k)) /* zwei Zeilen: Name und Rolle im Fall ; so breit ist das Schild */, text = ohneZahl(o.name), kurz = text.length > (kl ? 20 : 26) ? text.slice(0, kl ? 19 : 25) + '…' : text, lang = ohneN ? 26 : rolN ? rolN(kurz.length) : muss || telP ? Math.ceil(kurz.length * (kl ? 5.9 : 6.4) + (rotp || gelbp ? 52 : 40)) : kurz.length * (kl ? 5.9 : 6.9) + (st ? 40 : ma ? 30 : 42), qu = tel && st && !(nr === z.n && z.a === '!'), bh = rolN ? 42 : qu ? 17 : kl ? 24 : 28; let nurP = (!S.eb.namen || (mod && weit < 1.6) || (tel && !hot && (namen >= TEL_MAX || (st ? !(nr === z.n && z.a === '!') : !TEL_NAME.includes(k) && k !== fb)))) && !hot && !muss && !telP, pos = null, linie = '', seite = unten, stiel = kl ? 6 : ma ? 5 : 11;
    for (let a = 0; a < 2 && !pos; a++) { const b = nurP ? (qu ? 17 : kl ? 24 : 26) : lang, kopf = k === dein ? 17 : 0, br = kopf && !tel ? Math.max(b, 64) : b; for (const [d, sx] of muss && !nurP ? PLAETZE_W : nurP && k !== dein ? [[0, 0], [1, 0], [2, 0], [3, 0]] : ma || bau ? PLAETZE.slice(0, 10) : hot || k === dein ? PLAETZE_W : PLAETZE) { const u = d % 2 ? !unten : unten, li = stiel + (d >= 10 ? 100 : d >= 8 ? 74 : d >= 6 ? 50 : d >= 4 ? 34 : d >= 2 ? 18 : 0), xx = Math.max(b / 2 + 6, Math.min(w - 6 - b / 2, X + sx * (b / 2 - 13))), yy = Y + (u ? li : -li), top = u ? yy : yy - bh; if (top < ob + 8 || top + bh + (u && k === dein ? 18 : 0) > h - unR) continue; { const t0 = top - (u ? 0 : kopf); if ((t0 < obenLh && xx - br / 2 < obenL) || (t0 < obenRh && xx + br / 2 > w - obenR)) continue; } if (k === dein && !u && top < ob + 26) continue;
      if (!nutz.some(([l, r, t, e]) => l < xx + br / 2 + 4 && r > xx - br / 2 - 4 && t < top + bh + 4 + (u ? kopf : 0) && e > top - 4 - (u ? 0 : kopf))) { pos = [xx, yy, li, Math.max(-b / 2 + 8, Math.min(b / 2 - 8, X - xx))]; seite = u; nutz.push([xx - br / 2, xx + br / 2, top - (u ? 0 : kopf), top + bh + (u ? kopf : 0)]); if (!nurP && li > stiel) nutz.push([X - 3, X + 3, u ? Y : yy, u ? yy : Y]); break; } } if (!pos) { if (ma || (telP && k !== dein) || muss || (bau && !hot)) break; nurP = true; } }
    if (!pos && muss && !(kl && Y > h - unR + 24)) { let beste = null; for (const [dx, dy] of RINGE) { const xx = X + dx, yy = Y + dy, t0 = yy - bh / 2, t1 = yy + bh / 2; if (xx - lang / 2 < 6 || xx + lang / 2 > w - 6 || t0 < ob + 8 || t1 > h - unR || (t0 < obenLh && xx - lang / 2 < obenL) || (t0 < obenRh && xx + lang / 2 > w - obenR)) continue;
        let deck = 0; for (const [l, q, t, e] of nutz) deck += Math.max(0, Math.min(q, xx + lang / 2 + 3) - Math.max(l, xx - lang / 2 - 3)) * Math.max(0, Math.min(e, t1 + 3) - Math.max(t, t0 - 3)); { const zx = Math.max(xx - lang / 2, Math.min(xx + lang / 2, X)), zy = yy < Y ? t1 : t0; for (let i = 1; i < 12; i++) { const px = X + (zx - X) * i / 12, py = Y + (zy - Y) * i / 12; if (nutz.some(([l, q, t, e]) => q - l > 8 && px > l && px < q && py > t && py < e)) deck += 1; } }   /* die Linie läuft durch kein anderes Schild */
        if (!beste || deck < beste[0]) beste = [deck, xx, yy]; if (!deck) break; }
      if (beste) { const [, xx, yy] = beste, zx = Math.max(xx - lang / 2, Math.min(xx + lang / 2, X)), zy = yy < Y ? yy + bh / 2 : yy - bh / 2, ll = Math.hypot(zx - X, zy - Y); seite = yy > Y; pos = [xx, seite ? yy - bh / 2 : yy + bh / 2, 0, 0]; nutz.push([xx - lang / 2, xx + lang / 2, yy - bh / 2, yy + bh / 2]); linie = `<i class="ost" style="left:${X.toFixed(1)}px;top:${Y.toFixed(1)}px;width:${ll.toFixed(1)}px;transform:rotate(${(Math.atan2(zy - Y, zx - X) * 180 / Math.PI).toFixed(1)}deg);--p:${o.f}"></i>`; } }
    /* Telefon: Am Haus war kein Platz. Jetzt sucht der Name in der Nähe eine freie Stelle, mit Linie ; er deckt nie etwas zu, sonst bleibt er weg. */
    if (!pos && telP && !ohneN && k !== dein) {
      if (!spaet.has(k)) { spaet.add(k); keys.push(k); continue; }
      const frei = (l, q, t, e) => !nutz.some(z => z[0] < q && z[1] > l && z[2] < e && z[3] > t);
      for (const [dx, dy] of RINGE) { if (Math.hypot(dx, dy) > 150) continue; const xx = X + dx, yy = Y + dy, t0 = yy - bh / 2, t1 = yy + bh / 2, l = xx - lang / 2, q = xx + lang / 2; if (l < 6 || q > w - 6 || t0 < ob + 8 || t1 > h - unR || (t0 < obenLh && l < obenL) || (t0 < obenRh && q > w - obenR) || !frei(l - 4, q + 4, t0 - 4, t1 + 4)) continue;
        const zx = Math.max(l, Math.min(q, X)), zy = yy < Y ? t1 : t0; let quer = false; for (let i = 1; i < 12 && !quer; i++) { const px = X + (zx - X) * i / 12, py = Y + (zy - Y) * i / 12; quer = !frei(px, px + .1, py, py + .1); } if (quer) continue;
        seite = yy > Y; pos = [xx, seite ? t0 : t1, 0, 0]; nutz.push([l, q, t0, t1]); linie = `<i class="ost" style="left:${X.toFixed(1)}px;top:${Y.toFixed(1)}px;width:${Math.hypot(zx - X, zy - Y).toFixed(1)}px;transform:rotate(${(Math.atan2(zy - Y, zx - X) * 180 / Math.PI).toFixed(1)}deg);--p:${o.f}"></i>`; break; }
    }
    /* Dein Platz fehlt nie: Ist nirgends Raum, sitzt sein Zeichen direkt am Haus. */
    if (!pos && k === dein) { const ra = rolN && hot ? lang / 2 + 6 : 18, xx = Math.max(ra, Math.min(w - ra, X)), dach = xx - 32 < obenL ? Math.max(ob + 8, obenLh) : xx + 32 > w - obenR ? Math.max(ob + 8, obenRh) : ob + 8, oben = Y - stiel - bh - 17 > dach, nah = [0, -6, 6, -12, 12, -18, 18, -24, 24], frei = nurW => ([o, d]) => xx + d > 18 && xx + d < w - 18 && !nutz.some(([l, r, t, e, wort]) => (wort || !nurW) && l < xx + d + 14 && r > xx + d - 14 && t < (o ? Y - stiel : Y + stiel + bh) && e > (o ? Y - stiel - bh : Y + stiel)), wohin = nah.map(d => [oben, d]).concat(oben && Y + stiel + bh + 17 < h - unR ? nah.map(d => [false, d]) : []), [hoch, ruck] = wohin.find(frei(0)) || wohin.find(frei(1)) || [oben, 0]; seite = !hoch; nurP = !hot;   /* liegt dort schon ein Wort, rückt das Zeichen ein Stück zur Seite, sonst sitzt es unter dem Haus ; ist es überall eng, weicht es wenigstens dem Wort aus */
      pos = [xx + ruck, Y + (hoch ? -stiel : stiel), stiel, -ruck]; nutz.push([xx - 32, xx + 32, hoch ? Y - stiel - bh - 17 : Y + stiel, hoch ? Y - stiel : Y + stiel + bh + 17]); }
    if (!pos) continue; n++; if (!nurP) { namen++; if (k.startsWith('prof.') && !ohneN) profN++; }
    if (linie) out.push(linie);
    out.push(`<button data-ort="${k}" class="s${muss || telP ? ' nm' : ''}${MUSS(k) && !st ? ' ort' : ''}${linie ? ' fern' : ''}${seite ? ' u' : ''}${hot ? ' h' : ''}${nurP ? ' p' : ''}${k === dein ? ' ich' : ''}${dran && !hot ? ' organ' : ''}${ma || bau ? ' kl' : ''}${qu ? ' g' : ''}${ohneN && !nurP ? ' still' : ''}${leise && !wichtig.has(k) && !(st && nr === z.n && z.a) ? ' neb' : ''}" style="left:${pos[0].toFixed(1)}px;top:${pos[1].toFixed(1)}px;--t:${c};--p:${o.f};--l:${pos[2]}px;--sx:${(pos[3] || 0).toFixed(1)}px" title="${text}${zus ? ': ' + zus : ''}${k === dein ? ' · dein Platz' : ''}" aria-label="${text}${zus ? ': ' + zus : ''}${k === dein ? ', dein Platz' : ''}">${st ? `<span class="nr">${nr}</span>` : ico(icV(k))}<span class="n">${kurz}</span>${rotp && !hot ? `<i class="zs oz" style="--t:${C.rot}"></i>` : gelbp && !hot ? `<i class="oz" style="--t:${C.gelb}"></i>` : ''}</button>`);
  }
  /* Wer mit der Tastatur auf einem Haus steht, bleibt dort, auch wenn die Karte neu malt (wie fokusOrt in teile/c2-malen.js) */
  const E = $('schilder'), a = document.activeElement, fo = a && E.contains(a) && a.matches(':focus-visible') ? a.dataset.ort : ''; E.innerHTML = baldW(out.join(''));
  if (fo) { const b = E.querySelector(`[data-ort="${CSS.escape(fo)}"]`); if (b) b.focus({ preventScroll: true }); }
}
/* Ein Weg sagt, ob er schon passiert ist. → [Strich, Wort]
   fest = durchgezogen: passiert oder passiert gerade ; probe = gestrichelt, läuft: noch nicht passiert (Plan, Probe, Vorschau) ; wartet = gepunktet, steht.
   Die Szene kann es selbst sagen (w.st), sonst folgt es aus Modus, Art des Schrittes und Feld a des Weges (m, w, d, v). */
const wegStil = (q, Z) => {
  if (q.st) return q.st; if (q.a === 'w') return ['wartet', 'wartet']; if (S.live) return ['fest', WDG]; if (S.modus === 1) return ['fest', 'Passiert']; if (S.modus === 2) return ['probe', 'Probe']; if (S.modus === 3 || q.a === 'v') return ['probe', 'Vorschau'];
  if (Z.folgen) return ['fest', 'Hängt daran']; if (Z.rund) return ['fest', 'Rundgang']; const s = hatFall() ? schritt() : null; if (!s) return ['fest', '']; return s.art === 'danach' ? ['probe', 'Probe'] : s.art === 'plan' ? ['probe', 'Kommt noch'] : s.art === 'jetzt' ? ['fest', 'Jetzt'] : ['fest', 'Passiert'];
};
/* Breite des Strichs nach dem, was unterwegs ist: Fahrzeug 7, Nachweis und Papier 6, Bett und Material 4, sonst 5 */
const wegBreite = q => q.b || ({ wagen: 7, bus: 7, blatt: 6, blattx: 6, beleg: 6, rechnung: 6, brief: 6, mappe: 6, foto: 6, bett: 4, schluessel: 4, paket: 4, funk: 4, werkzeug: 4 }[q.fig] || 5);
/* Ein Strich hat drei Lagen: dunkler Saum (trennt ihn von den Häusern), Farbe, heller Kern. Den Kern hat nur, was JETZT läuft oder schon passiert ist ; er steht auch in der Pause da.
   jz = der Schritt, der gerade dran ist: der breiteste Strich auf der Karte ; nx = als Nächstes: gestrichelt, ohne Kern. Breiten in --b, der Maßstab kommt dazu (wegMass). */
const spur = (q, Z) => { if (q.da === false) return ''; const d = Wege.pfad(q.r, q.bis == null ? 1 : q.bis), c = q.c, [st, wort] = wegStil(q, Z), b = st === 'wartet' ? Math.min(4, wegBreite(q)) : wegBreite(q); if (!d) return '';
  const art = q.matt ? '' : wort === 'Jetzt' ? ' jz' : q.naechst ? ' nx' : '', p = (kl, br, x) => `<path d="${d}" class="wk${kl}${art}" style="--b:${br}" stroke-width="${br}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const h = p(' saum', b, 'stroke="#020b13"') + p(' hof', b, `stroke="${c}" stroke-opacity=".16"`) + p(st === 'wartet' ? ' wart' : st === 'probe' ? ' fliess' : ' voll', b, `stroke="${c}"`) + (st === 'fest' && !q.matt && q.a !== 'd' ? p(' kern', b, 'stroke="#fff"') + (q.still ? '' : p(' zieht', Math.max(1.6, b * .3), 'stroke="#fff"')) : '');
  return q.matt ? `<g opacity=".46">${h}</g>` : h; };   /* matt: Dieser Weg ist gerade nicht die Hauptsache und tritt zurück */
const schein = (x, y, c, g, ruhig) => `<g transform="translate(${x} ${y})"><ellipse rx="${g}" ry="${g * .5}" fill="${c}" opacity=".2" filter="url(#licht)"/><ellipse rx="${g * .82}" ry="${g * .41}" fill="none" stroke="${c}" stroke-width="4"/>${ruhig ? '' : `<ellipse class="puls" rx="${g * 1.35}" ry="${g * .68}" fill="none" stroke="${c}" stroke-width="5"/>`}</g>`;
/* Jedes Haus eines Profils leuchtet in seiner Farbe: Schein am Boden, Dach und Kante. Der Zustand steht am Schild, nicht am Haus. */
const HAUSLICHT = () => Object.values(O).filter(o => /^prof\./.test(o.id)).map(o => { const b = o.aa, y = o.y - o.hh; return `<g class="hlicht" style="--p:${o.f}"><ellipse cx="${o.x}" cy="${o.y}" rx="${b * 3.4}" ry="${b * 1.7}"/><path d="M${o.x} ${y - b / 2}L${o.x + b} ${y} ${o.x} ${y + b / 2} ${o.x - b} ${y}Z"/></g>`; }).join('');
function boden() {
  const Z = SZ(), z = kett(Z.k); let a = HAUSLICHT();
  if (S.eb.bruecken) for (const k in BRK) { const o = O['bed.' + k], rr = DATEN.bruecke[k].r, v = Z.b[k] || (rr[1].length ? 'w' : ''), c = v ? TC[v] : rr[2].length ? C.mint : '#7f9bb0', q = o.links ? [Wege.pt(19.2, o.reihe), Wege.pt(23.9, o.reihe)] : [Wege.pt(o.reihe, 19.2), Wege.pt(o.reihe, 23.9)], [p1, p2] = q, dx = o.links ? 1 : -1; a += `<path d="M${p1} L${p2}" stroke="#0a1d2a" stroke-width="20" stroke-linecap="round"/><path d="M${p1} L${p2}" stroke="#7fa0b8" stroke-width="16"/><path d="M${p1} L${p2}" stroke="#12293a" stroke-width="12"/><path d="M${p1} L${p2}" stroke="#7fa0b8" stroke-width="1.6" stroke-dasharray="7 8" opacity=".7"/><g transform="translate(${o.x + dx * -14} ${o.y + 4})"><path d="M0 4V-26" stroke="#c5d8e4" stroke-width="5"/><path d="M0 -24L${v ? dx * 40 + ' ' + -4 : dx * 12 + ' -58'}" stroke="${c}" stroke-width="5" stroke-linecap="round" ${v ? 'stroke-dasharray="9 5"' : ''}/><circle cy="-26" r="6" fill="${c}" stroke="#0a1d2a" stroke-width="2"/></g>${Z.b[k] ? `<ellipse cx="${o.x}" cy="${o.y}" rx="50" ry="25" fill="none" stroke="${c}" stroke-width="3" opacity=".7"/>` : ''}`; }
  if (S.eb.kette) { const g = [1, 2, 3, 4, 5, 6, 7].map(n => O['g' + n]), D = g.map((_, i) => durch(i) / GES), L = 'M' + g.map(o => o.x + ' ' + o.y).join('L'); a += `<path d="${L}" fill="none" stroke="#081722" stroke-width="22" stroke-linejoin="round"/><path d="${L}" fill="none" stroke="#5f7d92" stroke-width="12" stroke-linejoin="round"/><path d="${L}" fill="none" stroke="#0d2230" stroke-width="8" stroke-linejoin="round"/>`;
    for (let i = 1; i < 7; i++) if (D[i] > 0) { const [p, q] = [g[i - 1], g[i]]; a += `<path d="M${p.x} ${p.y}L${q.x} ${q.y}" stroke="${C.mint}" stroke-width="${(3 + 6 * D[i]).toFixed(1)}" stroke-opacity="${(.35 + .65 * D[i]).toFixed(2)}" ${i === 2 || i === 3 ? 'class="fliess"' : ''} fill="none"/>`; } if (z.a && z.n > 1) { const c = z.a === '!' ? C.rot : C.gelb; a += `<path d="M${g[z.n - 2].x} ${g[z.n - 2].y}L${g[z.n - 1].x} ${g[z.n - 1].y}" stroke="${c}" stroke-width="7" stroke-dasharray="14 12"/>`; } if (Z.um) a += `<path d="M${[3, 2, 1, 0].map(i => g[i].x + ' ' + g[i].y).join('L')}" fill="none" stroke="${C.lila}" stroke-width="7" class="fliess"/>`;
    g.forEach((o, i) => { const n = i + 1, d = D[i], hot = n === z.n && z.a, c = hot ? (z.a === '!' ? C.rot : C.gelb) : d > .94 ? C.mint : d > 0 ? C.mint : '#5d7b90', y = o.y, q = Math.sqrt(d); a += `<path d="M${o.x - 42} ${y}L${o.x} ${y + 21}V${y + 9}L${o.x - 42} ${y - 12}Z" fill="#0c2a36"/><path d="M${o.x + 42} ${y}L${o.x} ${y + 21}V${y + 9}L${o.x + 42} ${y - 12}Z" fill="#081e29"/><path d="M${o.x} ${y - 33}L${o.x + 42} ${y - 12} ${o.x} ${y + 9} ${o.x - 42} ${y - 12}Z" fill="#35566c" stroke="${c}" stroke-width="${hot ? 5 : 2.5}"/>${q ? `<path d="M${o.x} ${y - 12 - 21 * q}L${o.x + 42 * q} ${y - 12} ${o.x} ${y - 12 + 21 * q} ${o.x - 42 * q} ${y - 12}Z" fill="${C.mint}" fill-opacity=".92"/>` : ''}`; }); }
  const fo = O[Z.o] || O.bs, gr = Z.o === 'zw.tuerme' ? 105 : Z.o === 'prof.mitarbeiter' ? 96 : fo.art === 'baustelle' ? (fo.j ? 40 : 20) : fo.art === 'person' ? 16 : fo.art === 'gruppe' ? 143 : 68; if (S.eb.wege) Z.w.forEach(w => { a += spur(w, Z); });
  a += schein(fo.x, fo.y, Z.c, gr, S.ruhig); if (Z.ziel && oid(Z.ziel) !== Z.o) { const o = ort(Z.ziel); a += schein(o.x, o.y, C.gelb, o.art === 'baustelle' ? (o.j ? 36 : 18) : 50, true); } { const g = O[Z.org != null ? Z.org : ORGANE[phase() - 1]]; if (g && g.id !== Z.o) a += schein(g.x, g.y, MODI[S.modus][2], 46, true); } (Z.ringe || []).forEach(([k, c, g]) => { const o = O[k]; if (o) a += schein(o.x, o.y, c, g, true); });
  if (S.eb.leute) { const l = S.live ? S.live.i : S.modus === 1 ? S.vf : -1; if (l >= 0 && FAKT[l].m >= 0) { const o = O['ma.' + FAKT[l].m]; a += schein(o.x, o.y, C[FAKT[l].c], 13, true); } }
  $('boden').innerHTML = a;
  if (S.live && Z.plus && !S.ruhig) { const o = ort(Z.plus); $('boden').insertAdjacentHTML('beforeend', `<g transform="translate(${o.x} ${o.y - o.hh - 40})"><g class="plus"><rect x="-26" y="-26" width="52" height="34" rx="9" fill="#0a1a29" stroke="${Z.c}" stroke-width="3"/><text y="-2" text-anchor="middle" font-size="24" font-weight="700" fill="${Z.c}">+1</text></g></g>`); }
  /* Kräne: Licht und Bewegung nur, wo diese Woche gearbeitet wird */
  const jetzt = Z.kran ? new Set(Z.kran) : new Set(MA.filter(m => m.h).map(m => m.b)); if (!Z.kran && Z.an && F().f.b >= 0) jetzt.add(F().f.b);
  $('kraene').innerHTML = AKTIV.slice().sort((p, q) => BS[p].y - BS[q].y).map(i => { const o = O['bs.' + i], an = jetzt.has(i), c = an ? '#ffb547' : '#8a7447'; return `<g transform="translate(${o.x} ${o.y - 34})">${an ? '<ellipse cy="40" rx="42" ry="20" fill="url(#warm)" opacity=".75"/>' : ''}<path d="M10 4V-62M10 -62L-26 -44M10 -62L40 -47M10 -74L-26 -44M10 -74L40 -47M10 -74V-62" stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"/><g class="last${an ? (Z.kran ? ' js' : ' an') : ''}" data-bs="${i}"><path d="M-18 -47V-26" stroke="#dfe9f2" stroke-width="1.8"/><path d="M-25 -26L-18 -30 -11 -26V-18L-18 -14 -25 -18Z" fill="#d18e40" stroke="#152435"/></g><circle cx="10" cy="-78" r="5" fill="${TC[BS[i].z]}" stroke="#0a1d2a" stroke-width="1.5"/></g>`; }).join('');
}
