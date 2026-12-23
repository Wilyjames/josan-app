// Probe 32 (Wunsch A11b): Eine offene Schicht bleibt offen, wenn nur ihre Uhrzeit sich ändert. Nur an der direkten Seite, mit zwei Lesungen wie in der App.
//   PS_DIREKT=<ordner-oeffentlich> node abnahme/test-32-schicht-offen.mjs <ordner mit d1.json d2.json d3.json>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { start } from '../direkt-pruefstand.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , DAT] = process.argv, NUR = +(process.env.PS_NUR || 0), D = Object.fromEntries(['d1', 'd2', 'd3'].map(k => [k, JSON.parse(fs.readFileSync(path.join(DAT, k + '.json'), 'utf8'))]));
let gut = 0; const rot = [], ok = (was, w, m = '') => { if (w) gut++; else rot.push(was); if (!w || process.env.PS_LAUT) console.log((w ? 'gut  ' : 'ROT  ') + was, w ? '' : m); }, klon = o => JSON.parse(JSON.stringify(o));
/* Die App schreibt die Uhrzeit in die Zeile („24.12.2026, 07:00–15:00“), das Muster das Wort der Schicht: Hier bekommt jede Schicht die Schreibweise der App. */
const A = klon(D.d1), sch = A.o.map((o, i) => [o, i]).filter(([o]) => o.a === 'schicht'); sch.forEach(([o]) => { const z = /\d\d:\d\d–\d\d:\d\d/.exec((o.q || []).join(' ')); o.u = o.f + ', ' + (z ? z[0] : '06:00–14:30'); });
const mal = {}; sch.forEach(([o]) => { const k = o.n + '|' + o.f; mal[k] = (mal[k] || 0) + 1; }); const EINE = sch.find(([o]) => mal[o.n + '|' + o.f] === 1)[1], ZWEI = (sch.find(([o]) => mal[o.n + '|' + o.f] === 2) || [])[1];
const neu = (i, u) => { const B = klon(A); B.o[i].u = B.o[i].f + ', ' + u; B.o[i].q = B.o[i].q.map(t => t.replace(/\d\d:\d\d–\d\d:\d\d/, u)); return B; };
const S = await start(path.resolve(process.env.PS_DIREKT)), b = await chromium.launch();
await Promise.all([[1440, 900], [390, 844], [360, 780]].filter(g => !NUR || g[0] === NUR).map(async ([w, h]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: 'reduce' }), p = await c.newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.setDefaultTimeout(60000);
  await p.goto(S.url); await p.waitForFunction(() => POST.some(m => m.art === 'bereit')); let n = 0;
  const lies = async d1 => { const g = new Date(Date.now() + 1000 * n++).toISOString(); await p.evaluate(m => schick(m), { art: 'stand', gelesen: g, d1, d2: D.d2, d3: D.d3 }); await p.waitForFunction(g => POST.some(m => m.art === 'gezeigt' && m.gelesen === g), g); await p.waitForTimeout(1500); };
  const js = async (f, a) => { for (let i = 0; i < 100; i++) { for (const r of p.frames().slice(2)) { try { if (await r.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '')) return await r.evaluate(f, a); } catch (e) { if (!/detached|destroyed|navigation/i.test(e.message)) throw e; } } await p.waitForTimeout(100); } throw new Error('keine Seite'); };
  const auf = (i, art) => js(([i, art]) => { S.karte = -1; S.ding = ''; if (art === 'Karte') S.karte = i; else for (const k in HAUS) { const r = HAUS[k].r.findIndex(r => r[3].includes(i)); if (r >= 0) { S.haus = k; S.raum = r; S.ding = r + ':' + HAUS[k].r[r][3].indexOf(i); break; } } malen({ alles: true }); }, [i, art]);
  const offen = art => js(art => { let i = S.karte; if (art === 'Haus') { const d = /^(\d+):(\d+)$/.exec(S.ding || ''); i = d ? HAUS[S.haus].r[d[1]][3][d[2]] : -1; } return { u: i >= 0 && OBJ[i] ? OBJ[i].n + ' ' + OBJ[i].u : '', t: document.body.innerText }; }, art);
  await lies(A);
  for (const art of ['Haus', 'Karte']) for (const [was, i] of [['eine Schicht am Tag', EINE], ['zwei Schichten am selben Tag', ZWEI]]) {
    if (i == null) { ok(`${w}: Muster ohne ${was}`, false); continue; }
    const N = `${w}, ${art}, ${was}: `; await lies(A); await auf(i, art); const v = await offen(art); ok(N + 'ist offen', v.u === A.o[i].n + ' ' + A.o[i].u, v.u);
    await lies(neu(i, '09:15–17:45')); const z = await offen(art); ok(N + 'bleibt offen, mit der neuen Uhrzeit', z.u === `${A.o[i].n} ${A.o[i].f}, 09:15–17:45`, z.u || 'zu'); ok(N + 'die neue Uhrzeit ist zu lesen', z.t.includes('09:15–17:45'));
    if (process.env.PS_BILDER) await p.screenshot({ path: path.join(process.env.PS_BILDER, `32-${w}-${art}.png`) });
  }
  ok(w + ': keine Fehler der Seite', !fehler.length, fehler[0]); await c.close();
}));
await b.close(); S.zu(); console.log(`${gut}/${gut + rot.length} erfüllt`); process.exit(rot.length ? 1 : 0);
