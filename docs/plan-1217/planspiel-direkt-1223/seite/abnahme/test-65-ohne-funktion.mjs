// Schichten ohne Person und ohne Funktion: Der Rechenkern kann sie nicht besetzen und zählte sie mit 0 Std. Die Stadt nennt sie jetzt überall mit den Worten des Wochenplans und sagt nie „nichts offen“, solange es sie gibt.
//   (mit daten-verlauf.json läuft auch das Fenster „Bleibt offen“)  PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-65-ohne-funktion.mjs      Die Schichten hier sind erfunden und stehen nur im Speicher dieser Probe.
import { probe } from './lib.mjs';
const gut = await probe('test-65-ohne-funktion', process.argv[2], async T => {
  const w = ms => T.p.waitForTimeout(ms), blatt = async i => { await T.js(i => { act('modus:2'); act('sim:' + i); }, i); await w(700); return T.js(() => document.querySelector('#tafelR').innerText.replace(/\s+/g, ' ')); };
  for (let i = 0; i < 60 && !(await T.js(() => { try { const w = R.woche(), z = R.ziel('woche'); return !!w && !!z && !(w.gelesen && w.lage.d.off && !KOMB().length && !w.ohne); } catch (e) { return false; } })); i++) await w(500);
  const vorher = await T.js(() => STUNDEN.ohneFn().n), SATZ = n => `Nicht mitgerechnet: ${n} Schichten ohne Person und ohne Funktion.`;
  if (!vorher) T.pruefe('ohne solche Schichten steht kein Wort davon da', !/ohne Funktion/.test(await blatt(3)));
  /* zwei kommende, eine schon vorbei, eine mit Person: Nur die zwei zählen */
  await T.js(() => { const W = ZUSATZ.kern.welt, j = ZUSATZ.kern.jetzt, neu = (n, von) => ({ engagementId: `${ZUSATZ.kern.wk}|9${n}|6`, baustelle: 'Leerstadt Rbf', segment: { von, bis: von + 600 }, posten: [], geschuetzt: true }); W.engagements.push(neu(1, j + 60), neu(2, j + 1500), neu(3, j - 700), neu(4, j + 60)); (W.personal.zuteilungen = W.personal.zuteilungen || []).push({ engagementId: `${ZUSATZ.kern.wk}|94|6`, ressourceId: 'p000' }); });
  const n = vorher + 2, q = await T.js(() => STUNDEN.ohneFn()); T.pruefe('gezählt sind nur kommende Schichten ohne Person', q.n === n, `${q.n} statt ${n}`);
  for (const i of [1, 2, 3]) { const t = await blatt(i); T.pruefe(`Ansicht ${i}: Satz des Wochenplans, Baustelle und nächster Handgriff`, t.includes(SATZ(n)) && /Leerstadt Rbf|Zuerst „/.test(t) && /Erst die Funktion eintragen/.test(t), t.slice(0, 260)); T.pruefe(`Ansicht ${i}: Die Funktion steht unter dem, was fehlt`, !/Das fehlt mir/.test(t) || new RegExp(`Funktion von ${n} Schichten`).test(t), t.slice(0, 700)); }
  await T.js(() => { act('modus:0'); act('uebHin:w'); }); await w(700); const u = await T.js(() => { const e = document.querySelector('#ueb-w'); return e ? e.innerText.replace(/\s+/g, ' ') : null; });
  if (u && /offen/.test(u)) T.pruefe('„Die Woche in Zahlen“ nennt sie auch', u.includes(`Nicht mitgerechnet: ${n} Schichten ohne Person und ohne Funktion`), u.slice(0, 300));
  /* „So ist das gerechnet“: Die Zeilen je Baustelle ergeben zusammen genau, was der Satz darüber sagt (COORD2: 128 + 48 + 24 unter 120) */
  const E = await T.js(() => { const w = R.woche(), e = R.einzeln(); return e && e.l ? { s: e.l.reduce((n, x) => n + x.off, 0), p: STUNDEN.offenPlan(w) } : null; }); if (E) T.pruefe('je Baustelle zusammen = offen ab jetzt', E.s === E.p, `${E.s} statt ${E.p}`);
  /* sonst ist nichts offen: genau hier stand „nichts offen“, „Es ist nichts zu tun“ und „Dein Ziel hält“ */
  await T.js(() => { const w0 = R.woche(), z0 = R.ziel('woche'), W0 = R.woche, Z0 = R.ziel; const wl = { ...w0, opt: [], plaene: [], komb: null, kombK: null, lage: { ...w0.lage, d: { ...w0.lage.d, off: 0, no: 0 } }, woche: (w0.woche || []).map(x => ({ ...x, off: 0 })) }, z = { ...z0, stunden: [], s: [], nicht: [], fehlt: [], haelt: true, off: 0, min: { ...z0.min, offen: 0 }, ziele: z0.ziele.map(y => ({ ...y, off: 0 })) }; R.woche = () => wl; R.ziel = () => z; window.__zurueck = () => { R.woche = W0; R.ziel = Z0; }; });
  for (const i of [1, 2, 3]) { const t = await blatt(i), f = /nichts zu tun|Es ist nichts offen|Nichts ist offen|es geht auf:|geht es auf:|Dieses Ziel hält|Das Ziel hält schon|Kein Plan ist nötig|jede Schicht ist besetzt|Jede Schicht ist besetzt|Ganze Woche · hält/.exec(t); T.pruefe(`Ansicht ${i}, sonst nichts offen: kein falsches „alles gut“`, !f && t.includes(SATZ(n)), f ? f[0] : t.slice(0, 260)); }
  const M = await T.js(() => [...document.querySelectorAll('[data-do="sim:1"],[data-do="sim:2"],[data-do="sim:3"]')].map(e => e.innerText.replace(/\s+/g, ' ')).filter(t => /hält|nötig|besetzt|Funktion|offen/.test(t))); T.pruefe('auch die Kacheln der Motoren sagen es', !M.some(t => /Dein Ziel hält|Kein Plan ist nötig|jede Schicht ist besetzt/.test(t)), M.join(' | '));
  /* Das Fenster „Bleibt offen“: Solange solche Schichten warten, steht dort nie nur „nichts“ (COORD2, 25.12.2026) */
  const luecke = i => T.js(async i => { const alt = STUNDEN.rechne; STUNDEN.rechne = (...a) => ({ ...alt(...a), off: 0, mach: 0, wartet: 0, nWartet: 0, l: [] }); act('uebK:luecke:' + i); await new Promise(r => setTimeout(r, 500)); const e = document.querySelector('.fenster,dialog,[role=dialog]'), t = (e || document.body).innerText.replace(/\s+/g, ' '); act('zu'); STUNDEN.rechne = alt; return t; }, i);
  const a = await luecke(0);
  if (/Bleibt offen|Offen bis Sonntag/.test(a)) {
    const b = await luecke(1); T.pruefe('das Fenster zeigt zuerst die Schichten ohne Funktion', /Leerstadt Rbf/.test(a) && !/: nichts\./.test(a), a.slice(0, 420)); T.pruefe('und daneben, dass sie noch warten', b.includes(`Sonst bleibt nichts offen. ${n} Schichten ohne Funktion warten noch.`), b.slice(0, 420)); }
  await T.js(() => window.__zurueck());
});
process.exit(gut ? 0 : 1);
