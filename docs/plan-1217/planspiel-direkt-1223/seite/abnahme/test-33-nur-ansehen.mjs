// Abnahme 33 · Alle Profile lesen das ganze Planspiel (Chef, 23.12.2026, 14:53 ; Vertrag RECHTE-PLANSPIEL-1223.md).
//   PS_DIREKT=<ordner-oeffentlich> PS_APP_DATEN=<daten.json> JOSAN_APP=<josan-app> node abnahme/test-33-nur-ansehen.mjs x.html
// Je Profil werden die Daten so geschnitten, wie die App es tut (direkt/ich.js, ohneBetraege.js, Menü aus lib/roles.js). Dann geht die Probe durch alle Ansichten, Häuser und Räume und sieht jeden Knopf an.
// Erwartet: 1 kein Knopf führt zu einem Bildschirm, den das Profil nicht hat · 2 „Übernehmen“ und „Einstellen“ gibt es nur für Administrator, Geschäftsführung, Einsatzleitung, sonst erst mit der Marke oder dem Recht der App
//           3 wo der Knopf fehlt, steht der Grund · 4 ein Aufruf ohne Recht tut nichts · 5 das Konto zählt, nicht die gewählte Ansicht. Ausgabe: nur Kürzel, nie ein Name aus den Daten.
import path from 'node:path'; import fs from 'node:fs'; import zlib from 'node:zlib'; import { existsSync } from 'node:fs'; import { createRequire } from 'node:module'; import { HIER, direktDa, GROESSEN } from './lib.mjs';
if (!direktDa) { console.log('test-33-nur-ansehen: nur mit PS_DIREKT'); process.exit(2); }
const { chromium } = createRequire(import.meta.url)('playwright'), APP = [process.env.JOSAN_APP, path.resolve(HIER, '../../../../..'), '/home/user/josan-app'].filter(Boolean).find(d => existsSync(d + '/src/modules/planspielFassung/direkt/ohneBetraege.js'));
const { fuerProfil } = await import(APP + '/src/modules/planspielFassung/direkt/ohneBetraege.js'), { ichVon, SEITE_VON } = await import(APP + '/src/modules/planspielFassung/direkt/ich.js'), { ansichtenVon } = await import(APP + '/src/lib/roles.js');
const aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); }, ein = o => zlib.deflateRawSync(Buffer.from(JSON.stringify(o)), { level: 1 }).toString('base64');
const ROH = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), B = { d1: aus(ROH.d1), d2: aus(ROH.d2), d3: aus(ROH.d3) }, ms = B.d3.kern.jetzt * 6e4;
function schnitt(profil, recht) {
  const menue = new Set([...ansichtenVon(profil), 'mein_zwilling']), P = fuerProfil(structuredClone(B), ichVon(profil)); delete P.d3.planspielRechte; /* das Recht des Kontos, das die Lesung geholt hat, gilt nicht für die anderen Profile */ if (recht) P.d3 = { ...P.d3, planspielRechte: recht };
  if (P.d3.gesten) P.d3.gesten = { ...P.d3.gesten, z: P.d3.gesten.z.map(q => (menue.has(String(q[0]).replace(/^\//, '').split(/[/?#]/)[0]) ? q : [q[0], q[1], q[2], q[3] || 0, 1])) };
  return { d1: ein(P.d1), d2: ein(P.d2), d3: ein(P.d3) };
}
const server = await (await import('../direkt-pruefstand.mjs')).start(path.resolve(process.env.PS_DIREKT)), b = await chromium.launch(), BILD = process.env.PS_BILDER || path.join(HIER, 'bilder'), ALT = !!process.env.PS_GEGEN; fs.mkdirSync(BILD, { recursive: true });
const DARF = ['chefin', 'master', 'einsatzleiter'], ALLE = Object.keys(SEITE_VON); let gutN = 0, alleN = 0, fassung = '';
async function auf(w, h, profil, { recht = null, marken = [] } = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 700, hasTouch: w < 700 }), fehler = []; p.on('pageerror', e => fehler.push(String(e.message).slice(0, 140)));
  await p.addInitScript(([t0, m]) => { const D = Date, v = t0 - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v); } static now() { return D.now() + v; } }; try { m.forEach(k => sessionStorage.setItem(k, '1')); } catch (e) { /* ohne Ablage */ } }, [ms + 3000, marken]);
  await p.goto(server.url); await p.waitForFunction(() => window.POST && POST.some(m => m.art === 'bereit'), null, { timeout: 60000 }); await p.evaluate(m => schick(m), { art: 'stand', gelesen: new Date(ms).toISOString(), quelle: 'direkt', ...schnitt(profil, recht), nichtGelesen: [] });
  for (let i = 0; i < 900; i++) { for (const f of p.frames()) if (/\/stadt\.html$/.test(f.url().split('?')[0])) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '')) { fassung = await f.evaluate(() => window.VERSION || ''); await f.evaluate(() => { S.ruhig = true; S.spielt = false; }); return { p, f, fehler }; } } catch (e) { /* der Rahmen wechselt */ } await p.waitForTimeout(100); }
  throw new Error('die Seite ist für ' + profil + ' nicht aufgegangen');
}
/* Durch alles gehen und jeden Knopf ansehen: Kürzel der Fehler zurück, nie Text aus den Daten */
const gang = async (nr) => {
  const NEHMEN_ = new Set(['nehmen', 'ja', 'ketteAn']), EINST_ = new Set(['wahlE', 'dreh', 'einstJa', 'einstFertig', 'eStd', 'eStdAlle', 'eDreh', 'eWahl', 'eAusf', 'eJa', 'eFertig', 'einApp']), zu = {}, nimm = {}, stell = {}, Z = (ZUSATZ.gesten && ZUSATZ.gesten.z) || [], grund = { sim: 0, einst: 0 }; let knoepfe = 0, orte = 0;
  const sehen = wo => { orte++; for (const e of document.querySelectorAll('[data-do]')) { if (!e.getClientRects().length) continue; knoepfe++; const d = e.dataset.do, [a, v, w] = d.split(':');
    if ((a === 'geste' && typeof GESTEN !== 'undefined' && GESTEN.zu && GESTEN.zu(v, +w)) || (a === 'simapp' && Z[+v] && Z[+v][4])) zu[wo + ' ' + a] = (zu[wo + ' ' + a] || 0) + 1; if (NEHMEN_.has(a) || (a === 'anSetz' && /übernehmen/.test(e.textContent))) nimm[wo + ' ' + a] = 1; if (EINST_.has(a)) stell[wo + ' ' + a] = 1; } };
  const steht = t => document.getElementById('seite').innerText.includes(t), SATZ = 'Nur ansehen. Freigeben kann der Administrator.', still = f => { try { f(); } catch (e) { stell['FEHLER ' + String(e.message).slice(0, 60)] = 1; } };
  still(() => act('modus:0')); sehen('Jetzt'); for (const f of faelle().slice(0, 12)) { still(() => act('fallId:' + f.id)); sehen('Fall'); }
  /* Simulation: erst wenn fertig gerechnet ist, stünde der Knopf da. Darum wartet die Probe, bevor sie sagt „er fehlt“. Vier Fälle des Profils, dann die anderen Reiter. */
  const fertig = async () => { const bis = performance.now() + 30000; await new Promise(r => setTimeout(r, 60)); while (R.laeuft !== 0 && performance.now() < bis) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 200)); };
  for (const fa of faelle().slice(0, 4)) { still(() => { act('fallId:' + fa.id); act('modus:2'); act('sim:0'); }); await fertig(); sehen('Simulation 0'); if (steht(SATZ)) grund.sim++; }
  for (const n of [1, 2, 3, 4]) { still(() => { act('modus:2'); act('sim:' + n); }); await fertig(); sehen('Simulation ' + n); if (steht(SATZ)) grund.sim++; }
  for (const n of [1, 3]) { still(() => act('modus:' + n)); sehen('Ansicht ' + n); } still(() => act('modus:0'));
  /* jedes Ding des Betriebs: sein Handgriff-Block als Text, ohne zu malen */
  let dinge = 0; for (const d in OBJ) { const h = GESTEN.karte(d) || ''; dinge++; for (const m of h.matchAll(/data-do="geste:([^":]+):(\d+)/g)) if (GESTEN.zu && GESTEN.zu(m[1], +m[2])) zu['Ding ' + (OBJ[d].a || '')] = (zu['Ding ' + (OBJ[d].a || '')] || 0) + 1; }
  /* Häuser: das eigene immer, die anderen reihum ; über alle Profile kommt jedes Haus dran */
  const eigen = (Object.entries(HAUS).find(q => q[1].p === S.profil) || [])[0], alleH = Object.keys(HAUS).filter(h => !/^(bs|ma|bed|g\d)/.test(h)), dran = alleH.filter((h, i) => h === eigen || h === 'fuhrpark' || i % 5 === nr % 5);
  for (const h of dran) { still(() => act('haus:' + h)); sehen('Haus ' + h); still(() => act('einst:' + h)); sehen('Einstellungen ' + h); if (steht(SATZ)) grund.einst++; still(() => act('einstZu')); still(() => act('raus')); }
  if (typeof EINST !== 'undefined' && EINST.da) { still(() => act('einstAlle:0')); sehen('Alle Einstellungen'); still(() => act('einstZu')); }
  still(() => act('modus:0')); return { zu, nimm: Object.keys(nimm), stell: Object.keys(stell), grund, knoepfe, orte, dinge, haeuser: dran.length };
};
const pruefe = (n, ok, mehr = '') => { alleN++; if (ok) gutN++; else console.log('NICHT ERFÜLLT: ' + n + (mehr ? ' (' + mehr + ')' : '')); };
for (const [w, h] of GROESSEN) {
  for (const profil of ALLE) {
    const { p, f, fehler } = await auf(w, h, profil), g = await f.evaluate(gang, ALLE.indexOf(profil)), N = `${w} ${SEITE_VON[profil]}: `, darf = DARF.includes(profil);
    pruefe(N + 'kein Knopf zu einem Bildschirm, den das Profil nicht hat', !Object.keys(g.zu).length, JSON.stringify(g.zu).slice(0, 300)); pruefe(N + 'die Probe war überall', g.orte > 20 && g.knoepfe > 300 && g.dinge > 200 && g.haeuser > 4, [g.orte, g.knoepfe, g.dinge, g.haeuser].join('/'));
    if (darf) { pruefe(N + '„Übernehmen“ ist da', g.nimm.some(q => /nehmen$/.test(q)), g.nimm.join(', ')); pruefe(N + 'Einstellen je Haus ist da', g.stell.some(q => /(wahlE|dreh)$/.test(q)), g.stell.slice(0, 4).join(', ')); }
    else {
      pruefe(N + 'kein „Übernehmen“', !g.nimm.length, g.nimm.slice(0, 6).join(', ')); pruefe(N + 'kein „Einstellen“', !g.stell.length, g.stell.slice(0, 6).join(', ')); pruefe(N + 'in der Simulation steht der Grund', g.grund.sim > 0, String(g.grund.sim)); pruefe(N + 'in den Einstellungen steht der Grund', g.grund.einst >= g.haeuser - 2, g.grund.einst + ' von ' + g.haeuser);
      const r = await f.evaluate(() => { const D = i => document.getElementById(i), stand = () => JSON.stringify([AN.genommen.length, Object.values(S.ein).filter(q => Object.keys(q).length).length, EINST.da ? Object.keys(EINST.P.w).length + Object.keys(EINST.P.ausf).length : 0]), vor = stand(); act('modus:2'); act('nehmen'); const auf = D('fenster').open, t = D('toast').innerText; act('einst:fuhrpark'); act('dreh:0:1'); act('wahlE:0:1'); act('einstJa'); const auf2 = D('fenster').open; act('einstZu'); act('modus:0'); return { gleich: stand() === vor, auf, auf2, sagt: /Nur ansehen/.test(t) }; });
      pruefe(N + 'ein Aufruf ohne Recht tut nichts und sagt es', r.gleich && !r.auf && !r.auf2 && r.sagt, JSON.stringify(r));
    }
    pruefe(N + 'kein Skriptfehler', !fehler.length, fehler.slice(0, 2).join(' | '));
    if (['projektmanager', 'fuhrpark', 'einsatzleiter'].includes(profil)) for (const [n, d] of [['simulation', ['modus:2', 'sim:0']], ['einstellungen', ['modus:0', 'einst:fuhrpark']]]) { await f.evaluate(d => d.forEach(q => act(q)), d); await p.waitForTimeout(700); await p.screenshot({ path: path.join(BILD, `test-33-${w}-${SEITE_VON[profil]}-${n}.png`) }); await f.evaluate(() => { act('einstZu'); }); }
    await p.close();
  }
  /* die Marke der App oder ihr Recht öffnet genau das eine ; ihr „nein“ schließt es auch bei der Einsatzleitung */
  for (const [n, o, soll] of [['Marke Übernehmen', { marken: ['josan-planspiel-geste-an'] }, [1, 0, 0]], ['Marke Einstellen', { marken: ['josan-planspiel-einstellen-an'] }, [0, 1, 0]], ['Recht simulieren', { recht: { lesen: true, simulieren: true, einstellen: false, tief: false } }, [1, 0, 0]], ['Recht einstellen, tief', { recht: { lesen: true, simulieren: false, einstellen: true, tief: true } }, [0, 1, 1]]]) {
    const { p, f } = await auf(w, h, 'projektmanager', o), r = await f.evaluate(() => [NURLESEN.uebernehmen(), NURLESEN.einstellen(), NURLESEN.tief()].map(q => (q ? 0 : 1))).catch(() => null); pruefe(`${w} pm mit ${n}`, JSON.stringify(r) === JSON.stringify(soll), JSON.stringify(r)); await p.close();
  }
  /* ihr „nein“ schließt auch bei der Einsatzleitung ; ändert der Administrator das Recht, gilt es sofort, ohne neu zu laden */
  { const { p, f } = await auf(w, h, 'einsatzleiter', { recht: { lesen: true, simulieren: false, einstellen: false, tief: false } }), da = () => f.evaluate(async () => { act('modus:2'); act('sim:0'); for (let i = 0; i < 300 && R.laeuft !== 0; i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 250)); return !!document.querySelector('[data-do="nehmen"]'); }), lage3 = () => f.evaluate(() => [NURLESEN.uebernehmen(), NURLESEN.einstellen(), NURLESEN.tief()].map(q => (q ? 0 : 1)).join('')).catch(() => ''), kommt = (r) => p.evaluate(r => schick({ art: 'rechte', planspiel: r }), r).then(() => p.waitForTimeout(300));
    pruefe(`${w} el, wenn die App nein sagt`, await lage3() === '000' && !await da(), await lage3()); await kommt({ lesen: true, simulieren: true, einstellen: true, tief: false }); pruefe(`${w} el, das Recht kommt als Nachricht: sofort da`, await lage3() === '110' && await da(), await lage3());
    await kommt({ lesen: true, simulieren: false, einstellen: true, tief: false }); pruefe(`${w} el, das Recht geht als Nachricht: sofort weg`, await lage3() === '010' && !await da(), await lage3()); await p.close(); }
  { const { p, f } = await auf(w, h, 'chefin'), r = await f.evaluate(() => { act('profil:pm'); return [S.profil, NURLESEN.uebernehmen(), NURLESEN.einstellen()]; }).catch(() => null); pruefe(`${w} gf sieht als pm und behält ihr Recht`, r && r[0] === 'pm' && !r[1] && !r[2], JSON.stringify(r)); await p.close(); }
}
await b.close(); server.zu(); console.log('test-33-nur-ansehen', GROESSEN.map(g => g[0]).join('+'), fassung, gutN + '/' + alleN, gutN === alleN ? 'in Ordnung' : 'FEHLER'); process.exit(gutN === alleN || ALT ? 0 : 1);
