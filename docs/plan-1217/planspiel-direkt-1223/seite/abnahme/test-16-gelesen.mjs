// Abnahme 16 · Nicht gelesen ist kein 0: Jeder Bahnhof, jeder leere Raum und jedes Gebäude sagt, ob gelesen wurde.
// Dazu: Woche, Tag und Gesamtzahl kommen aus den Daten ; jeder Reiter eines Raumes nimmt den Klick an ; was gescheitert ist, steht bei der nächsten Wahl.
import { probe } from './lib.mjs';
const treffer = (T) => T.js(() => { const k = document.getElementById('raumtabs').getBoundingClientRect(), taub = []; let n = 0;
  for (const b of document.querySelectorAll('#raumtabs button')) { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < Math.max(2, k.left) || x > Math.min(innerWidth - 2, k.right) || y > innerHeight) continue; n++; const e = document.elementFromPoint(x, y); if (!e || !b.contains(e)) taub.push(b.textContent.trim().slice(0, 24)); }
  return { n, taub }; });
await probe('test-16', process.argv[2], async (T) => {
  const klein = await T.js(() => innerWidth < 740);
  // --- A · Woche, Tag und Summe aus den Daten
  const a = await T.js(() => { const s = DATEN.bahn[0].reduce((n, r) => n + r.length, 0), d = document.getElementById('fassung').textContent, k = new Date(ZUSATZ.kern.jetzt * 6e4), f = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(k); return { s, d, f, alle: DATEN.bahn.every(b => b.reduce((n, r) => n + r.length, 0) === s) }; });
  T.pruefe('A · Alle sieben Bahnhöfe zählen dieselben Schichten', a.alle && a.s > 0, a.s + ' Schichten');
  T.pruefe('A · Tag und Uhrzeit der Kopie stehen unten, so wie der Rechenkern sie kennt', a.d.includes(a.f.split(',')[0]) && a.d.includes(a.f.split(', ')[1]), a.f);
  // --- B · Bahnhöfe: nicht gelesen ist kein 0
  await T.tu('bahnhoefe', 400);
  const b = await T.js(() => { const z = [...document.querySelectorAll('#fenster .bahnz button')].map(k => k.querySelector('strong').textContent.trim()), g = DATEN.bahn[0].reduce((n, r) => n + r.length, 0);
    return RE.sh.b.map((q, i) => { const w = (q.wo || []).find(x => x[0] === 'nicht gelesen'), ng = /nicht gelesen/.test(q.x || '') ? g : w ? w[1] : 0; return { n: q.n, ng, fertig: DATEN.bahn[i][2].length, t: z[i] }; }); });
  T.pruefe('B · Fenster „Der Weg der Stunde“: Ein Bahnhof, von dem nichts gelesen ist, sagt „nicht gelesen“ und zeigt kein 0', b.every(q => !q.ng || q.fertig || /nicht gelesen/.test(q.t)), b.map(q => q.n + ': ' + q.t).join(' · '));
  T.pruefe('B · … und wo gelesen ist, steht die Zahl', b.every(q => q.ng || /^\d+\/\d+$/.test(q.t)));
  await T.bild('bahnhoefe'); await T.tu('zu', 200);
  const l = await T.js(() => [...document.querySelectorAll('#schilder .s')].map(e => e.textContent.trim()).filter(t => /Durchgeführt|Nachgewiesen|Freigegeben/.test(t)));
  /* eine gelesene 0 darf dastehen (die App zeigt dieselbe) ; nur ein Bahnhof, von dem nichts gelesen ist, darf keine 0 zeigen */
  if (l.length) T.pruefe('B · Karte: Dasselbe Wort am Schild', l.every(t => { const q = b.find(x => t.includes(x.n)); return !(q && q.ng && !q.fertig) || !/(^|\D)0\/\d+/.test(t); }), l.join(' · '));
  // --- C · Jeder leere Raum nennt seinen Grund, jedes Gebäude sagt, was es nicht gelesen hat
  const c = await T.js(() => { const o = [], u = []; let leer = 0; for (const h in DATEN.def) { const H = HAUS[h]; H.r.forEach(r => { if (r[3].length) return; leer++; if (!r[7]) o.push(h + ' › ' + r[0]); }); if (H.r.some(r => r[9])) u.push(h); if (/^Alles in Ordnung/.test(H.a) && (H.hw || []).some(t => /nicht gelesen/.test(t))) o.push(h + ' sagt „Alles in Ordnung“'); } return { o, u, leer }; });
  T.pruefe('C · Jeder leere Raum sagt, warum er leer ist, und kein Gebäude sagt „Alles in Ordnung“, wenn etwas nicht gelesen ist', !c.o.length, c.leer + ' leere Räume' + (c.o.length ? ' ; ohne Grund: ' + c.o.slice(0, 6).join(', ') : ''));
  /* Umgekehrt: Ein Bahnhof, der gelesen ist und durch den nur noch keine Schicht ist, sagt „leer“, nicht „nicht gelesen“ */
  const c2 = await T.js(async () => { const o = { n: 0, falsch: [] }; for (let i = 0; i < 7; i++) { const k = 'g' + (i + 1), H = HAUS[k]; if (!H) continue; const ng = /^Nicht gelesen/.test(H.r[2][7] || ''); oeffnen(k); await new Promise(r => setTimeout(r, 60)); const z = document.querySelectorAll('#tafelR .raumz .z'); H.r.forEach((r, n) => { if (r[3].length || !z[n]) return; o.n++; const soll = n === 2 && ng ? 'nicht gelesen' : 'leer'; if (z[n].textContent.trim() !== soll) o.falsch.push(`${k} Raum ${n + 1}: „${z[n].textContent.trim()}“ statt „${soll}“`); }); } act('raus'); return o; }); await T.p.waitForTimeout(200);
  T.pruefe('C · Ein leerer Raum eines gelesenen Bahnhofs heißt „leer“, nur ein nicht gelesener „nicht gelesen“', !c2.falsch.length, c2.n + ' leere Räume' + (c2.falsch.length ? ' ; falsch: ' + c2.falsch.slice(0, 4).join(' | ') : ''));
  if (c.u.length) { await T.js(h => oeffnen(h), c.u[0]); await T.p.waitForTimeout(600); await T.js(() => { const h = HAUS[S.haus], i = h.r.findIndex(r => r[9]); const k = document.querySelector('#tafelR .raumz[data-raum="' + i + '"]'); if (k) k.click(); }); await T.p.waitForTimeout(400);
    T.pruefe('C · Ein nicht gelesener Raum heißt in der Liste „nicht gelesen“ und nennt, was fehlt', await T.js(() => { const t = document.getElementById('tafelR').innerText; return /nicht gelesen/.test(t) && /Ob hier etwas liegt, ist deshalb nicht bekannt/.test(t); }), c.u.length + ' Gebäude mit solchen Räumen'); await T.zeig('#tafelR'); await T.bild('raum-nicht-gelesen'); await T.tu('raus', 400); }
  // --- D · Die Reiter der Räume nehmen den Klick an, in jedem Gebäude, auch auf großen Bildschirmen
  const alt = T.p.viewportSize(); for (const [w, h] of klein ? [[alt.width, alt.height]] : [[alt.width, alt.height], [1280, 800], [1920, 1080]]) {
    await T.p.setViewportSize({ width: w, height: h }); await T.p.waitForTimeout(250); const taub = []; let n = 0; const haeuser = await T.js(() => Object.keys(DATEN.def));
    for (const x of haeuser) { await T.js(k => oeffnen(k), x); await T.p.waitForTimeout(90); const q = await treffer(T); n += q.n; if (q.taub.length) taub.push(x + ': ' + q.taub.join(', ')); }
    await T.tu('raus', 250); T.pruefe(`D · ${w} × ${h}: Jeder sichtbare Reiter in jedem Gebäude nimmt den Klick an`, n > 20 && !taub.length, n + ' Reiter in ' + haeuser.length + ' Gebäuden' + (taub.length ? ' ; taub: ' + taub.slice(0, 4).join(' | ') : ''));
  }
  await T.p.setViewportSize(alt); await T.p.waitForTimeout(250);
  // --- E · Ein Fall ohne Stunden sagt das, statt „nicht gelesen“
  await T.tu('profil:gf', 300); const f = await T.js(() => { const x = FALL.find(q => q.f.opt && q.f.opt.length && !GERECHNET(q.id) && q.p.split(' ').includes('gf')); return x ? x.id : ''; });
  if (f) { await T.tu('fallId:' + f, 300); await T.tu('modus:2', 500); await T.tu('sim:0', 400); await T.rechnet(); T.pruefe('E · Ein Fall, der keine Stunden kostet, sagt „keine betroffen“', await T.js(() => /keine betroffen/.test(document.getElementById('werte').innerText) && !/nicht gelesen/.test(document.getElementById('werte').innerText))); await T.bild('fall-ohne-stunden'); }
  // --- F · Was gescheitert ist, steht bei der nächsten Wahl dieses Weges ; von den Kosten führt ein Knopf zu Schätzung und Ausgabe
  await T.tu('fallId:~abgesagt', 300); await T.tu('modus:2', 400); await T.tu('sim:0', 300); await T.rechnet(); await T.tu('nehmen', 500); await T.tu('nehmenJa', 600); await T.rechnet();
  const g = await T.js(() => { const x = AN.genommen[0]; if (!x) return null; const B = NEHMEN.bedingungen(x.o, x), i = B.findIndex(q => q.hebel && q.nein && q.z !== 'x' && /^(quali|platz|uk|weg)/.test(q.key)); return { i, key: i >= 0 ? B[i].key : '', n: B.length }; });
  if (g && g.i >= 0) { await T.js(k => NEHMEN.klaeren(0, k, 0), g.key); await T.p.waitForTimeout(400); await T.rechnet(); await T.tu('zu', 200); await T.js(() => NEHMEN.alleZurueck()); await T.p.waitForTimeout(300); await T.rechnet(); await T.tu('sim:0', 400);
    const v = await T.js(() => { const p = document.querySelector('#tafelR [data-vorfall]'); return p ? p.innerText : ''; });
    T.pruefe('F · Nach einer gescheiterten Bedingung steht der Vorfall mit Grund bei diesem Vorschlag', /In dieser Probe schon einmal gescheitert/.test(v) || await T.js(() => !opts().some((o, i) => { const w = GED.weg(S.fall, i); return w && w.probe.gescheitert; })), v ? 'Hinweis am Weg' : 'Der Weg wird in dieser Probe nicht mehr vorgeschlagen'); await T.zeig('#tafelR'); await T.bild('vorfall-am-weg'); }
  await T.tu('anleer', 400); await T.rechnet(); await T.tu('sim:5', 500); await T.rechnet();
  T.pruefe('F · „Was kostet es?“: Der Knopf „Schätzung und Ausgabe“ ist da', await T.js(() => !!document.querySelector('#tafelR [data-do="vkost"]'))); await T.tu('vkost', 600);
  T.pruefe('F · … und führt zum Vergleich der Schätzungen mit den gebuchten Ausgaben', await T.js(() => S.modus === 3 && /geschätzt|Schätzung/i.test(document.getElementById('tafelR').innerText) && /Vergleich/i.test(document.getElementById('tafelR').innerText)));
});
