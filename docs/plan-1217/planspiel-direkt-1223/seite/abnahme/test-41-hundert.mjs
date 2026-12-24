// Abnahme 41 · Hundert Ereignisse auf einmal (887-L2.2). Nur an der direkten Seite, nur erfundene Daten.
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-41-hundert.mjs
//   H1  Hundert Wechsel in EINER Nachricht: ein Weg, der schwerste, „Dazu 99 weitere Änderungen“ ; nie zwei Figuren zugleich.
//   H2  Dieselben hundert noch einmal: Es zählt nichts doppelt.
//   H3  Hundert neue Einträge im Verlauf, in einer Lesung: genau hundert mehr, keiner doppelt, keiner verloren ; dieselbe Lesung noch einmal ändert nichts.
//   H4  Hundert Lesungen dicht hintereinander: Am Ende steht die letzte da, die Seite antwortet.
//   H5  Die Seite steht dabei nie lange: die längste Pause zwischen zwei Bildern ; das Bedienen bleibt schnell.
import { probe, direktDa } from './lib.mjs';
import fs from 'node:fs'; import zlib from 'node:zlib';
if (!direktDa) { console.log('Diese Probe braucht die direkte Seite (PS_DIREKT).'); process.exit(1); }
const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); }, D2 = aus(P.d2), D3 = [P.d1, P.d2, P.d3].map(aus).find(b => b.kern && b.kern.jetzt), t0 = D3.kern.jetzt * 6e4;
const gut = await probe('test-41-hundert', process.argv[2], async (T) => {
  const warte = ms => T.p.waitForTimeout(ms), iso = min => new Date(t0 + min * 6e4).toISOString(), stand = (d2, min) => T.app({ art: 'stand', quelle: 'direkt', gelesen: iso(min), d1: P.d1, d2: JSON.stringify(d2), d3: P.d3, nichtGelesen: [] }, 0);
  const uhr = () => T.js(() => { if (window.PAUSE) { window.PAUSE.max = 0; return; } const q = window.PAUSE = { max: 0, vor: performance.now() }; const f = t => { q.max = Math.max(q.max, t - q.vor); q.vor = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }), pause = () => T.js(() => Math.round(window.PAUSE.max));
  const orte = await T.js(() => BS.map((b, i) => [b.n, i]).filter(q => O['bs.' + q[1]]).slice(0, 12).map(q => q[0]));
  const L = Array.from({ length: 100 }, (_, i) => ({ id: 'h' + i, von: ['unterkunft', 'fuhrpark', 'material'][i % 3], name: 'Übung', bruecken: [['unterkunft'], ['fahrzeug'], ['material']][i % 3], orte: [{ name: orte[i % orte.length], n: 1 }], text: 'Übung ' + i, art: i === 57 ? 'zu' : 'anders', schwer: i === 57 ? 2 : 0, schichten: 1 }));
  await T.js(() => { window.FIG = 0; window.FIGN = 0; new MutationObserver(l => { l.forEach(m => m.addedNodes.forEach(n => { if (n.dataset && n.dataset.weg) window.FIGN++; })); window.FIG = Math.max(window.FIG, document.querySelectorAll('[data-weg]').length); }).observe(document.body, { childList: true, subtree: true }); });
  await warte(800); await uhr(); await warte(100); await uhr(); await T.app({ art: 'wege', wege: { um: iso(1), l: L } }, 1500);
  const a = await T.js(() => ({ toast: document.getElementById('toast').textContent, fig: window.FIG, n: window.FIGN, offen: WEG.offen() })), pa = await pause();
  T.pruefe('H1 ein Weg, der schwerste, und 99 weitere genannt', /Übung 57 /.test(a.toast) && /Dazu 99 weitere/.test(a.toast), a.toast.slice(-40)); T.pruefe('H1 nie zwei Figuren zugleich, nichts bleibt liegen', a.fig <= 1 && a.n <= 1 && a.offen === 0, `${a.fig} / ${a.n} / ${a.offen}`); await T.bild('hundert-wechsel');
  await T.app({ art: 'wege', wege: { um: iso(1), l: L } }, 14500); const b = await T.js(() => ({ n: window.FIGN, offen: WEG.offen() })); T.pruefe('H2 dieselben hundert noch einmal: kein zweiter Weg', b.n === a.n && b.offen === 0, `${b.n} gegen ${a.n}`);
  /* Verlauf: hundert neue Einträge */
  // Vorlage sind nur Einträge, die ein Mensch sieht: „saat“ macht die App nur für sich, die Seite zählt es nicht (echt.js, EVT).
  const vor = await T.js(() => FAKT.length), e = D2.e, sicht = e.filter(q => !/saat/i.test(D2.ar[q[6]] || '')), letzte = e[e.length - 1], bis = Math.floor((t0 + 5 * 6e4 - D2.t0) / 1000), neu = Array.from({ length: 100 }, (_, i) => { const q = sicht[sicht.length - 1 - (i % 50)].slice(); q[0] = Math.max(letzte[0], bis - 100) + i; return q; }), D2n = { ...D2, e: [...e, ...neu] };
  const da = async n => { for (let i = 0; i < 100; i++) { const k = await T.js(() => FAKT.length).catch(() => -1); if (k === n) return k; await warte(150); } return T.js(() => FAKT.length); };
  const s0 = Date.now(); await stand(D2n, 5); const n1 = await da(vor + 100), ms = Date.now() - s0; T.pruefe('H3 genau hundert Einträge mehr', n1 === vor + 100, `${vor} → ${n1}, nach ${ms} ms`);
  const ein = await T.js(() => new Set(FAKT.map(q => q.i)).size === FAKT.length); T.pruefe('H3 keiner doppelt', ein); await stand(D2n, 6); await warte(2500); T.pruefe('H3 dieselbe Lesung noch einmal ändert nichts', (await T.js(() => FAKT.length)) === vor + 100);
  /* hundert Lesungen dicht hintereinander */
  const s1 = Date.now(); for (let i = 1; i <= 100; i++) await stand({ ...D2, e: [...e, ...neu.slice(0, 101 - i)], um: '14:' + String(i % 60).padStart(2, '0') }, 6 + i / 10); const geschickt = Date.now() - s1; const n2 = await da(vor + 1); T.pruefe('H4 am Ende steht die letzte Lesung da, mit genau einem neuen Eintrag', n2 === vor + 1, `${n2 - vor} neu, geschickt in ${geschickt} ms`);
  await warte(1500); const bed = await T.js(async () => { const l = []; for (const p of ['el', 'fp', 'gf']) { const t = performance.now(); act('profil:' + p); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); l.push(Math.round(performance.now() - t)); } return l; });
  T.pruefe('H5 Bedienen bleibt schnell', Math.max(...bed) < 1000, bed.join(', ') + ' ms'); T.pruefe('H5 keine lange Pause bei hundert Wechseln', pa < 500, pa + ' ms zwischen zwei Bildern');
});
process.exit(gut ? 0 : 1);
