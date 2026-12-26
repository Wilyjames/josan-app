import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const S=process.env.S, K=S+'/seite/docs/plan-1217/planspiel-direkt-1223/seite';
const { start } = await import(K+'/direkt-pruefstand.mjs'); const { P, D3, K0 } = await import(K+'/abnahme/beweis-welt.mjs'); const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const srv = await start(path.resolve(process.env.OO)), b = await chromium.launch(), ms = K0.jetzt * 6e4, B=+(process.env.B||1440);
let p, r = null; const neueSeite = async () => { if (p) await p.close(); p = await b.newPage({ viewport: { width: B, height: B<700?844:900 } });
await p.addInitScript(t0 => { const D = Date, v = t0 - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v); } static now() { return D.now() + v; } }; }, ms + 3000);
await p.goto(srv.url); await p.waitForFunction(() => window.POST && POST.some(m => m.art === 'bereit'));
await p.evaluate(m => schick(m), { art: 'stand', gelesen: new Date(ms).toISOString(), quelle: 'direkt', d1: P.d1, d2: P.d2, d3: JSON.stringify({ ...D3, dossier1225: true, vorab: {} }), nichtGelesen: [] });
r = null; for (let k = 0; k < 3000 && !r; k++) { for (const q of p.frames()) if (/\/stadt\.html$/.test(q.url().split('?')[0])) try { if (await q.evaluate(() => window.FERTIG === 1)) r = q; } catch (x) {} if (!r) await p.waitForTimeout(20); }
await p.waitForTimeout(2500); }; await neueSeite();

const F = [ // [Motor, Name, Griff]  Griff: 'do:…' = Druck, 'feld:selektor:wert' = Feld
 [0,'Ziel: nächste 3 Tage','do:zielA:1'],[0,'Ziel: morgen','do:zielA:8'],[0,'Welches Ziel (Liste)','feld:#wZiel:@1'],[0,'Stunden (Regler)','feld:[data-zielh]:@halb'],[0,'Annahme: Person fällt aus','do:anSetz:aus:9'],[0,'Annahme: Fahrzeug fällt aus','do:anSetz:fz:835'],[0,'Kostengrenze','feld:[data-deckel]:50'],[0,'Fahrzeit einer Strecke','feld:[data-geld^="min:"]:600'],[0,'Preis je Wechsel','feld:[data-geld="wechsel"]:25'],[0,'Tempo','do:kmh:@anders'],
 [1,'Fahrzeit einer Strecke','feld:[data-geld^="min:"]:600'],[1,'Tempo','do:kmh:@anders'],
 [3,'Plan B','do:wert:1'],[3,'Plan C','do:wert:2'],[3,'Fahrzeit einer Strecke','feld:[data-geld^="min:"]:600'],[3,'Tempo','do:kmh:@anders'],[3,'Vorliebe Fahrzeug','vorl'],
 [4,'Mehrere zugleich','do:art4:2'],[4,'Ganze Ereignisse','do:art4:1'],[4,'Anderer Ausfall','do:schock:3'],[4,'Als Annahme','do:anSetz:aus:@erst'],
 [5,'7 Tage','do:hor:2'],[5,'30 Tage','do:hor:3'],[5,'90 Tage','do:hor:4'],
 [6,'Kilometer einer Strecke','feld:[data-geld^="km:"]:500'],[6,'Bettpreis','feld:[data-geld="bett"]:55'],[6,'Kostengrenze','feld:[data-deckel]:50'],[6,'Preis je Wechsel','feld:[data-geld="wechsel"]:25'],[6,'Tempo','do:kmh:@anders'],[6,'Preis: ohne Preis','feld:[data-do-check="ohnePreis"]:@um'],[6,'Vergleich Nächte','feld:[data-gwf="naechte"]:4'],
 [7,'Entscheidungen','do:gv:1'],[7,'Antworten','do:gv:2'],
 [8,'Nächster Durchgang','do:apLauf'],[8,'Uhr 24 Std. weiter','do:apTag'],[8,'Störung','do:apStoer'],
];
const ruhig = async () => { let v = null; for (let k = 0; k < 60; k++) { await p.waitForTimeout(250); const t = await r.evaluate(() => (R.laeuft ? 'l' : '') + document.querySelector('#tafelR').innerText); if (t === v && !t.startsWith('l') && k > 2) return; v = t; } };
const lies = () => r.evaluate(() => { const T = document.querySelector('#tafelR'); T.querySelectorAll('details').forEach(d => { d.open = true; }); const q = s => (T.querySelector(s) || { innerText: '' }).innerText.replace(/\s+/g, ' ').trim(); return { antwort: q('.mk-a,.zp-p,h2'), vorn: q('.zp').split(' Mehr ')[0].slice(0, 900), alles: T.innerText.replace(/\s+/g, ' '), schild: document.querySelector('#motoren').innerText.replace(/\s+/g, ' '), knopf: [...T.querySelectorAll('button')].map(b => b.innerText.replace(/\s+/g, ' ').trim() + ' ⟨' + (b.dataset.do || '') + '⟩') }; });
const unter = (a, b) => { const A = new Set(a.split(/(?<=[.·]) | (?=\d)/)), l = b.split(/(?<=[.·]) | (?=\d)/).filter(x => !A.has(x)); return l.slice(0, 3).join(' / ').slice(0, 160); };
const NUR = process.env.NUR ? new Set(process.env.NUR.split(',').map(Number)) : null, aus = [];
for (const [i, n, g] of F) { if (NUR && !NUR.has(i)) continue;
  await r.evaluate(i => { act('motor:' + i); }, i); await ruhig(); if (i === 0 && !g.startsWith('do:zielA') && !g.includes('wZiel')) { await r.evaluate(() => act('zielA:0')); await ruhig(); } const v = await lies();
  const ok = await r.evaluate(g => { const T = document.querySelector('#tafelR'), feuer = (e, w) => { if (e.type === 'checkbox') { e.click(); return 1; } e.focus(); if (e.tagName === 'SELECT') e.selectedIndex = Math.min(1, e.options.length - 1); else e.value = w === '@halb' ? String(Math.round((+e.min + +e.max) / 2 / (+e.step || 1)) * (+e.step || 1)) : w; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return 1; };
    if (g === 'vorl') { const e = T.querySelector('#vorl-name'); if (!e) return 0; e.selectedIndex = 1; e.dispatchEvent(new Event('change', { bubbles: true })); const k = T.querySelector('[data-do="vorlNeu"]'); if (!k) return 0; k.click(); return 1; }
    if (g.startsWith('do:')) { const d = g.slice(3), e = d === "kmh:@anders" ? [...T.querySelectorAll("[data-do^=\"kmh:\"]")].find(x => !x.disabled && !/an/.test(x.className) && x.getAttribute("aria-pressed") !== "true") : d.endsWith("@erst") ? T.querySelector(`[data-do^="${d.slice(0, -5)}"]`) : T.querySelector(`[data-do="${d}"]`); if (!e || e.disabled) return 0; e.click(); return 1; }
    const [, s, w] = /^feld:(.*):([^:]*)$/.exec(g), e = T.querySelector(s); if (!e || e.disabled) return 0; return feuer(e, w); }, g);
  if (!ok) { aus.push([i, n, 'FEHLT', '', '']); console.log(i, n, '| FEHLT'); continue; }
  await ruhig(); const h = await lies(); const vorn = v.vorn !== h.vorn, alles = v.alles !== h.alles, schild = v.schild !== h.schild;
  const zk = await r.evaluate(() => { const e = document.querySelector('#tafelR [data-do="rgZur:alle"]'); if (!e) return ''; e.click(); return e.dataset.do; }); let zurueck = 'KEIN KNOPF'; if (zk) { await ruhig(); const z = await lies(); zurueck = z.vorn === v.vorn && z.schild === v.schild ? 'ganz zurück mit ' + zk : 'NICHT GLEICH mit ' + zk + ' :: ' + unter(v.alles, z.alles); }
  const zur = h.knopf.filter(x => !v.knopf.includes(x)).filter(x => /zurück|Rückgäng|Standard|ohne|weg|entfern|Annahme|lösch/i.test(x)).slice(0, 4);
  /* zurück: derselbe Weg, den die Seite anbietet */
  console.log(i, n, '| vorn', vorn ? 'JA' : 'nein', '| Mehr', alles ? 'JA' : 'nein', '| Leiste', schild ? 'JA' : 'nein', '| neu:', unter(v.alles, h.alles), '| zurück:', zurueck);
  if (process.env.BILD) await p.screenshot({ path: `${S}/regler-${i}-${n.replace(/\W+/g, '_')}.png` });
  await p.evaluate(() => {}); await r.evaluate(() => { try { act('anLeer'); } catch (e) {} });
  if (process.env.NEU !== '0') { /* frische Seite je Regler, damit nichts hängen bleibt */ await neueSeite(); }
}
await b.close(); srv.zu(); process.exit(0);
