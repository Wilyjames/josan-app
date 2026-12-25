// LEBEN (leben-*.js): Figuren und Fahrzeuge als reine Rechnung. node abnahme/test-90-leben.mjs          PS_BILDER=<ordner> legt vier Bilder ab
// Geprüft: gleiche Zeit = gleiches Bild (auch rückwärts), Füße stehen fest, kein Sprung, Fahrzeuge bremsen und drehen, Sonne über Berlin, Zeit je Bild mit 60 Menschen und 25 Fahrzeugen.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), W = path.dirname(path.dirname(fileURLToPath(import.meta.url))), NUR = +(process.env.PS_NUR || 0);
const js = ['wege', 'leben-grund', 'leben-bahn', 'leben-mensch', 'leben-fahrzeug', 'leben-bild', 'leben-probe'].map(n => fs.readFileSync(path.join(W, n + '.js'), 'utf8')).join('\n');
let gut = 0, alle = 0; const pruefe = (n, ok, w = '') => { alle++; if (ok) gut++; console.log((ok ? 'gut    ' : 'FEHLER ') + n + (w === '' ? '' : ' · ' + (typeof w === 'string' ? w : JSON.stringify(w)))); };
const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]].filter(g => !NUR || g[0] === NUR)) {
  const p = await b.newPage({ viewport: { width: w, height: h } }), fehler = []; p.on('pageerror', e => fehler.push(e.message));
  await p.setContent(`<body style="margin:0;background:#17242e"><canvas id=c width=${w} height=${h}></canvas>`); await p.addScriptTag({ content: js + ';Object.assign(window,{LEBEN,PROBE,Wege})' });
  const r = await p.evaluate(async ([w, h]) => {
    const L = LEBEN, c = document.getElementById('c').getContext('2d', { willReadFrequently: false }), k = 3, K = { x: w / 2 - 1600 * k, y: h / 2 - 952 * k, k }, R = {};
    const mal = (t, std = 12, kk = K) => { c.clearRect(0, 0, w, h); return L.bild(c, kk, L.licht(Date.UTC(2026, 3, 25, std)), PROBE.welt(t), w, h); }, summe = () => { const d = c.getImageData(0, 0, w, h).data; let s = 2166136261; for (let i = 0; i < d.length; i++) s = Math.imul(s ^ d[i], 16777619); return s >>> 0; };
    /* 1 rein: hin, weit weg, zurück */
    R.rein = [7.3, 13.1, 26.9, 31.4].map(t => { mal(t); const a = summe(); mal(41); mal(2); mal(t, 20); mal(t); return a === summe(); }); mal(7.3); const x = summe(); mal(7.31); R.lebt = x !== summe();
    /* 2 der Fuß steht: Fußspitze + Weg bleibt gleich, solange er am Boden ist (0,6 des Schrittes) */
    let rutsch = 0; for (let f = 0; f < .599; f += .01) rutsch = Math.max(rutsch, Math.abs(L.fuss(f)[0] + f * L.SCHRITT - L.fuss(0)[0])); R.rutsch = rutsch;
    /* 3 kein Sprung, an 40 echten Straßen */
    const O = [[884, 780], [1066, 942], [1820, 1050], [1300, 1130], [1860, 700], [700, 1100], [1040, 1300], [2100, 980]]; R.sprung = 0; R.dreh = 0; R.tempo = []; R.enden = 0; R.kurve = 0; R.bremse = true;
    for (let i = 0; i < 40; i++) { const a = O[i % 8], z = O[(i * 3 + 1 + (i >> 3)) % 8]; if (a === z) continue; const art = ['wagen', 'bus', 'mensch'][i % 3], pts = Wege.route({ x: a[0], y: a[1] }, { x: z[0], y: z[1] }).pts, B = L.bahn(pts.length > 3 ? pts.slice(1, -1) : pts, art), n = Math.ceil(B.dauer * 60); let v = null, max = 0, vk = 0, br = 0;
      for (let j = 0; j <= n; j++) { const q = L.bei(B, j / n), g = L.boden(q.x, q.y); if (v) { const d = Math.hypot(g[0] - v.g[0], g[1] - v.g[1]); R.sprung = Math.max(R.sprung, d / (B.K.v / 60)); let e = Math.abs(q.blick - v.blick); if (e > Math.PI) e = 2 * Math.PI - e; if (art !== 'mensch') R.dreh = Math.max(R.dreh, e * 57.3); } max = Math.max(max, q.tempo); if (Math.abs(q.lenk) > .25) vk = Math.max(vk, q.tempo); if (j > n - 40) br = Math.max(br, q.bremst); v = { g, blick: q.blick }; }
      R.enden = Math.max(R.enden, L.bei(B, 0).tempo, L.bei(B, 1).tempo); if (art !== 'mensch') { R.kurve = Math.max(R.kurve, vk); if (br < .8) R.bremse = false; } }
    /* 4 Haltungen gehen ineinander über: Hände und Kopf der sieben auf der Baustelle, in Metern je Bild ; das Werkzeug zählt mit */
    let ruck = 0, wo = 0; const vor = {}; for (let t = 0; t < 44; t += 1 / 60) for (const z of PROBE.welt(t)) if (z.keim >= 20 && z.keim < 27) { const J = L.gelenke(Object.assign({ tempo: 0, meter: 0 }, z)), q = [J.kopf, J.al[2], J.ar[2], J.hu]; if (vor[z.keim]) q.forEach((a, i) => { const e = vor[z.keim][i], d = Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2]); if (d > ruck) { ruck = d; wo = +t.toFixed(2); } }); vor[z.keim] = q; } R.ruck = ruck; R.wo = wo;
    /* 5 Sonne über Berlin: Auf- und Untergang (-0,83°) am 25.12.2026 und am 21.6.2026, Mittagshöhe */
    const unter = (von, bis) => { const f = m => L.sonne(m).h + .833; let a = von, z = bis; for (let i = 0; i < 40; i++) { const m = (a + z) / 2; if ((f(a) < 0) === (f(m) < 0)) a = m; else z = m; } return new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(a); }, d = (m, t, s) => Date.UTC(2026, m - 1, t, s);
    R.sonne = [unter(d(12, 25, 4), d(12, 25, 11)), unter(d(12, 25, 11), d(12, 25, 20)), unter(d(6, 21, 0), d(6, 21, 11)), unter(d(6, 21, 12), d(6, 21, 23))]; R.nacht = [L.licht(d(12, 25, 11)).nacht, L.licht(d(12, 25, 20)).nacht];
    /* 6 Treffer */
    const D = PROBE.welt(12), q = D.find(z => z.art === 'bus' && z.keim === 1); R.treffer = L.treffer(D, q.x, q.y - 6) === q;
    /* 7 Zeit je Bild, im echten Takt des Browsers: alles auf dem Schirm */
    const kk = Math.max(.5, w / 2600), weit = { x: w / 2 - 1300 * kk, y: h / 2 - 850 * kk, k: kk }; R.lauf = {}; for (const std of [12, 20]) { const T = [], F = []; let v = 0; await new Promise(f => { let i = 0; const g = n => { if (v) F.push(n - v); v = n; const a = performance.now(); R.lauf.zahl = mal(5 + i / 60, std, weit); T.push(performance.now() - a); ++i < 240 ? requestAnimationFrame(g) : f(); }; requestAnimationFrame(g); }); T.sort((a, z) => a - z); F.sort((a, z) => a - z); R.lauf[std] = { rechnen: +T[120].toFixed(1), rechnen95: +T[228].toFixed(1), bild: +F[120].toFixed(1), bild95: +F[227].toFixed(1) }; }
    return R;
  }, [w, h]);
  const g = ' @' + w; pruefe('gleiche Zeit, gleiches Bild, auch rückwärts' + g, r.rein.every(Boolean) && r.lebt, r.rein); pruefe('der Fuß am Boden steht fest' + g, r.rutsch < .001, r.rutsch.toFixed(5) + ' m'); pruefe('kein Sprung auf 40 Straßen (Schritt je Bild ÷ höchstes Tempo)' + g, r.sprung < 1.06, r.sprung.toFixed(3)); pruefe('Fahrzeuge drehen stetig' + g, r.dreh < 4, r.dreh.toFixed(2) + '° je Bild'); pruefe('Abfahrt und Ankunft im Stand' + g, r.enden < .01, r.enden); pruefe('in der Kurve langsamer' + g, r.kurve < .75, r.kurve.toFixed(2)); pruefe('Bremslicht vor dem Ziel' + g, r.bremse); pruefe('Haltungen ohne Ruck' + g, r.ruck < .09, r.ruck.toFixed(3) + ' m je Bild bei ' + r.wo + ' s');
  const min = t => +t.slice(0, 2) * 60 + +t.slice(3), soll = ['08:17', '15:58', '04:43', '21:33']; pruefe('Sonne über Berlin auf 4 Minuten genau' + g, r.sonne.every((t, i) => Math.abs(min(t) - min(soll[i])) <= 4), r.sonne); pruefe('mittags Tag, 21 Uhr Nacht' + g, r.nacht[0] < .02 && r.nacht[1] > .98, r.nacht); pruefe('antippen trifft das Fahrzeug' + g, r.treffer); pruefe('Rechnen je Bild unter 8 ms' + g, r.lauf[12].rechnen95 < 8 && r.lauf[20].rechnen95 < 8, r.lauf); pruefe('keine Fehler' + g, !fehler.length, fehler.join(' | '));
  await p.close();
}
await b.close(); console.log(`${gut}/${alle} erfüllt`); process.exit(gut === alle ? 0 : 1);
