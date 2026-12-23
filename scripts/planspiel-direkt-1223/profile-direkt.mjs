// Jedes Profil in der DIREKTEN Seite: ankommen, Daten kommen neu, fremder Fall, Daten kommen wieder. Bleibt es sein Profil, und bleibt jeder Betrag draußen?
//   node scripts/planspiel-direkt-1223/profile-direkt.mjs <ordner seite/> <ordner-oeffentlich> <ordner mit d1.json d2.json d3.json>
// Die App spielt hier der Prüfstand der Seite (direkt-pruefstand.mjs) ; das Paket jedes Profils kommt aus ich.js und ohneBetraege.js. Nur erfundene Daten.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { ichVon, SEITE_VON } from '../../src/modules/planspielFassung/direkt/ich.js'; import { fuerProfil } from '../../src/modules/planspielFassung/direkt/ohneBetraege.js';
const { chromium } = createRequire(import.meta.url)('playwright'), [SEITE, OEFF, DAT] = process.argv.slice(2).map(p => path.resolve(p));
const { start } = await import(pathToFileURL(path.join(SEITE, 'direkt-pruefstand.mjs')).href), lies = n => JSON.parse(fs.readFileSync(path.join(DAT, n + '.json'), 'utf8')), D = { d1: lies('d1'), d2: lies('d2'), d3: lies('d3') };
const liste = (D.d3.profil && D.d3.profil.liste) || [...Object.values(SEITE_VON), 'mi', 'sa'].map(k => { const l = k === 'lo' ? [] : D.d2.f.filter(f => f.id !== 'lohn-aussen' && f.p.includes(k)); return [k, ((l.find(f => f.wer === k) || l[0]) || { id: null }).id]; });
let gut = 0; const rot = [], ok = (was, w, m = '') => { if (w) gut++; else { rot.push(was); console.log('ROT  ' + was, m); } };
const stand = await start(OEFF), b = await chromium.launch(); let nr = 0;
for (const [app, k] of Object.entries(SEITE_VON)) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const N = `${w} ${app}: `, p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), fehler = []; p.on('pageerror', e => fehler.push(String(e.message).slice(0, 200)));
  const ich = ichVon(app), P = fuerProfil({ ...D, d3: { ...D.d3, profil: { liste } } }, k);
  await p.goto(stand.url); await p.waitForFunction(() => POST.some(m => m.art === 'bereit'));
  const schick = async (q, wartet = true) => { const g = new Date(Date.now() + ++nr * 1000).toISOString(); await p.evaluate(m => schick(m), { art: 'stand', gelesen: g, d1: q.d1, d2: q.d2, d3: q.d3 }); if (wartet) await p.waitForFunction(g => POST.some(m => m.art === 'gezeigt' && m.gelesen === g), g, { timeout: 40000 }); await p.waitForTimeout(400); };
  const js = async (f, a) => { for (const r of p.frames().slice(2)) { try { if (await r.evaluate(() => window.FERTIG === 1 && window.frameElement && window.frameElement.className === '')) return await r.evaluate(f, a); } catch (e) { if (!/detached|destroyed/.test(e.message)) throw e; } } throw new Error('keine Seite'); };
  // eine echte Änderung, sonst tauscht die Seite nicht: ein Fall trägt einen neuen Titel
  const neu = i => { const x = JSON.parse(JSON.stringify(P)); x.d2.f[0].ti += ' (' + i + ')'; return x; };
  const sieht = () => js(tank => { const o = x => (tank ? x.replace(/(Vorschlag|Freigegeben:)\s+\d[\d.]*(,\d+)?\s?€/g, '') : x); return { p: S.profil, marke: window.MARKE || 0, name: (document.querySelector('[data-do="profile"]') || {}).innerText || '', platz: !!document.querySelector('#schilder .s.ich'), geld: /\d[\d.]*(,\d+)?\s?€/.test(o(document.getElementById('tafelR').innerText + document.getElementById('werte').innerText)), daten: /\d[\d.]*(,\d+)?\s?€/.test(o(JSON.stringify([DATEN, REST, ZUSATZ]))) }; }, ich.tank && !ich.geld);
  await schick(P); let s = await sieht(); ok(N + 'beginnt als eigenes Profil', s.p === k, s.p); ok(N + 'eigener Platz in der Stadt', s.platz); if (!ich.geld) { ok(N + 'kein Betrag auf der Seite', !s.geld); ok(N + 'kein Betrag in den Daten', !s.daten); } else ok(N + 'Beträge sind da', s.daten);
  await js(() => { window.MARKE = 1; S.ruhig = true; }); await p.waitForTimeout(1300); await schick(neu(1)); s = await sieht(); ok(N + 'Daten sind neu', s.marke === 0); ok(N + 'nach dem Tausch dasselbe Profil', s.p === k, s.p);
  const f = await js(k => { const x = FALL.find(q => q.id !== 'lohn-aussen' && !faelle().some(e => e.id === q.id)); if (!x) return null; act('fallId:' + x.id); return x.id; }, k); s = await sieht(); ok(N + 'fremder Fall: dasselbe Profil', s.p === k, s.p);
  if (f && !ich.geld) ok(N + 'fremder Fall: kein Betrag', !s.geld);
  await js(() => { window.MARKE = 1; }); await p.waitForTimeout(1300); await schick(neu(2)); s = await sieht(); ok(N + 'fremder Fall, dann neue Daten: dasselbe Profil', s.p === k && s.marke === 0, s.p);
  await js(() => { profil('gf'); act('profil:gf'); }); s = await sieht(); ok(N + 'wird nur mit Recht Geschäftsführung', s.p === (ich.darf.includes('gf') ? 'gf' : k), s.p);
  // wer wählen darf: Die gewählte Ansicht überlebt neue Daten
  if (ich.darf.length > 1) { await js(() => { act('profil:el'); window.MARKE = 1; }); await p.waitForTimeout(1300); await schick(neu(3)); s = await sieht(); ok(N + 'gewählte Ansicht bleibt nach neuen Daten', s.p === 'el' && s.marke === 0, s.p); }
  ok(N + 'keine Seitenfehler', !fehler.length, fehler.join(' | ')); await p.close();
}
await b.close(); if (stand.stop) await stand.stop(); else if (stand.zu) await stand.zu(); console.log(`${gut}/${gut + rot.length}` + (rot.length ? ' · ROT' : ' in Ordnung')); process.exit(rot.length ? 1 : 0);
