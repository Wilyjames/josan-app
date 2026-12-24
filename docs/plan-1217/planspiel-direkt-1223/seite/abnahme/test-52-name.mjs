// Der Name (name.py, Auftrag vom 23.12.2026, 17:42): Das alte Wort ist nirgends mehr zu lesen, nicht im Programm, nicht in einer Ansicht, nicht in einem Fenster, nicht im Hinweis unter dem Zeiger, nicht in Texten der App.
//   PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/test-52-name.mjs        In der Ausgabe steht nie ein Text aus den Daten, nur die Ansicht und die Stelle.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { probe, direktDa, NAME, WURZEL } from './lib.mjs';
const ALT = 'Plan' + 'spiel', aus = t => { if (t && typeof t === 'object') return t; const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
await probe('test-52-name', process.argv[2], async T => {
  const { js, pruefe } = T, neu = NAME[0], ruhe = (ms = 200) => T.p.waitForTimeout(ms); await js(() => { S.spielt = false; S.ruhig = true; });
  /* 1 · was gebaut ist: kein Programm, kein Stil und keine Seite trägt das alte Wort */
  const ordner = process.env.PS_DIREKT || path.join(WURZEL, 'oeff'), D = fs.existsSync(ordner) ? fs.readdirSync(ordner).filter(f => /\.(js|css|html|json)$/.test(f)) : [], mit = D.filter(f => fs.readFileSync(path.join(ordner, f), 'utf8').includes(ALT)).map(f => f.replace(/-[0-9a-f]{8}/, ''));
  pruefe(`Kein Programm und keine Seite trägt das alte Wort (${D.length} Dateien)`, D.length > 5 && !mit.length, mit.join()); pruefe('Der neue Name steht an seinem Ort', neu && neu !== ALT, 'name.py');
  /* 2 · Texte der App: Ein alter Eintrag trägt beim Lesen den neuen Namen, Schlüssel und Adressen bleiben */
  if (direktDa) {
    const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), k = ['d1', 'd2', 'd3'].find(k => aus(P[k]).f && aus(P[k]).f.length), b = aus(P[k]); b.f[0] = { ...b.f[0], z: `Kein Schritt im ${ALT}, nach dem Stand des ${ALT}s, planspiel:probe` }; const t0 = await js(() => Date.now()), g = new Date(t0 + 6e5).toISOString();
    await js(() => { window.NAMVOR = 1; }); await T.app({ art: 'stand', quelle: 'direkt', gelesen: g, d1: P.d1, d2: P.d2, d3: P.d3, [k]: JSON.stringify(b), nichtGelesen: [] }, 400); let da = false; for (let i = 0; i < 120 && !da; i++) { da = await js(() => window.NAMVOR !== 1 && window.FERTIG === 1).catch(() => false); if (!da) { await ruhe(250); if (i === 12) await js(() => { const e = document.querySelector('[data-do="dneu"]'); if (e) act('dneu'); }).catch(() => 0); } }
    await js(() => { S.spielt = false; S.ruhig = true; });
    const Z = await js(n => { const z = (RE.f[0] || {}).z || ''; return { satz: z.includes(`im ${n[1].replace(/s$/, '')}, nach dem Stand des ${n[1]}, planspiel:probe`), }; }, NAME); pruefe('Ein alter Text der App trägt beim Lesen den neuen Namen, ein Schlüssel bleibt', da && Z.satz, JSON.stringify({ da, ...Z }));
  }
  /* 3 · was man sieht und hört: Titel, Kopf, jede Stelle mit Text oder Hinweis */
  await js(alt => { window.NAMALT = alt; window.NAMROT = new Set(); window.NAMZ = 0; window.namlies = wo => { window.NAMZ++; if (document.title.includes(alt)) window.NAMROT.add(wo + ': Titel'); if (!document.documentElement.innerHTML.includes(alt)) return; const g = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); for (let n = g.nextNode(); n; n = g.nextNode()) { if (n.nodeType === 3) { if (n.data.includes(alt)) window.NAMROT.add(wo + ': Text in ' + n.parentElement.tagName.toLowerCase()); } else for (const a of n.attributes) if (a.value.includes(alt)) window.NAMROT.add(wo + ': ' + a.name + ' an ' + n.tagName.toLowerCase()); } }; }, ALT);
  const kopf = await js(n => ({ titel: document.title.includes(n), kopf: [...document.querySelectorAll('header *')].some(e => !e.children.length && e.textContent.includes(n)), rahmen: (() => { try { return !window.frameElement || window.frameElement.title.includes(n); } catch (e) { return false; } })() }), neu); pruefe('Titel, Kopf und Rahmen tragen den neuen Namen', kopf.titel && kopf.kopf && (kopf.rahmen || !direktDa), JSON.stringify(kopf));
  const rot = () => js(() => [...window.NAMROT].slice(0, 8).join(' | ')), zaehl = () => js(() => window.NAMZ);
  /* „Leitwerk“ ist die Seite mit Übersicht, Kalender und Berichten: Die Suche führt dorthin, nie in die Stadt selbst (Chef, 24.12.2026) */
  const lw = await js(() => SUCHL.filter(q => q[0] === 'Leitwerk').map(q => q[2])); pruefe('„Leitwerk“ in der Suche führt zu den Berichten', lw.length > 0 && lw.every(z => !/zwilling/.test(z)), lw.join());
  /* jedes Profil, jede der vier Ansichten, jeder der neun Motoren */
  await js(() => { const p0 = S.profil; for (const p of Object.keys(PROFIL)) { profil(p); namlies('Profil ' + p); } profil(p0); });
  for (const m of [0, 1, 2, 3]) { await T.tu('modus:' + m, 500); await js(m => namlies('Ansicht ' + m), m); } await T.tu('modus:0', 300);
  pruefe('Jedes Profil und jede Ansicht', !(await rot()), await rot());
  /* jedes Gebäude mit jedem Raum */
  const H = await js(async () => { let n = 0; for (const h of Object.keys(HAUS)) { act('haus:' + h); namlies('Gebäude ' + h.split('.')[0]); n++; const r = (HAUS[h].r || []).length; if (!/\./.test(h)) for (let i = 1; i < Math.min(r, 12); i++) { try { act('raum:' + i); namlies('Raum in ' + h); } catch (e) { /* dieses Gebäude wechselt Räume anders */ } } if (n % 12 === 0) await new Promise(r => setTimeout(r)); } act('raus'); return n; });
  pruefe(`Jedes Gebäude und jeder Raum (${H})`, H > 40 && !(await rot()), await rot());
  /* jeder Befehl, den eine Ansicht anbietet, einmal: Er öffnet sein Fenster, sein Blatt oder seine Tafel */
  const NICHT = /^(modulZu|zurApp|dneu|voll|tour|tourAb|geste|gesteHin|neuLaden)(:|$)/, B = await js(async nicht => {
    const N = new RegExp(nicht), tat = new Set(), offen = [], art = d => d.split(':')[0] + (/^(einst|zahl|seite|verl|kal|fenster|kom|ein)/.test(d) ? ':' + (d.split(':')[1] || '').replace(/\d+/g, '#') : ''), sammle = () => document.querySelectorAll('[data-do]').forEach(e => { const d = e.dataset.do, a = art(d); if (!d || tat.has(a) || N.test(d)) return; tat.add(a); offen.push([d, S.modus, S.haus]); });
    const grund = async (m, h) => { try { act('zu'); } catch (e) { /* kein Fenster offen */ } if (S.modus !== m) act('modus:' + m); if (h && S.haus !== h) act('haus:' + h); await new Promise(r => setTimeout(r)); };
    for (const m of [0, 1, 2, 3]) { await grund(m, ''); await new Promise(r => setTimeout(r, 250)); if (!m) { act('ueberblick'); sammle(); } sammle(); } await grund(0, ''); for (const d of ['menue', 'suche', 'ebenen', 'glocke', 'legende', 'info', 'mehr', 'einstAlle:0', 'autopilot', 'haus:zwilling', 'haus:einsatzleitung', 'haus:administrator']) { try { act(d); namlies(d); sammle(); } catch (e) { /* gibt es hier nicht */ } }
    let n = 0, f = 0; const t0 = performance.now(); while (offen.length && n < 420 && performance.now() - t0 < 75000) { const [d, m, h] = offen.shift(); try { await grund(m, h); act(d); await new Promise(r => setTimeout(r, 12)); namlies('Befehl ' + d.split(':')[0]); if (document.getElementById('fenster').open) f++; sammle(); } catch (e) { /* ein Befehl ohne seine Vorgeschichte */ } n++; } await grund(0, ''); return { n, f, rest: offen.length };
  }, NICHT.source);
  pruefe(`Jeder Befehl der Ansichten einmal (${B.n}, davon ${B.f} mit Fenster)`, B.n > 60 && B.f > 15 && !(await rot()), JSON.stringify(B) + ' ' + await rot()); T.p.on && 0;
  await T.bild('kopf');
});
