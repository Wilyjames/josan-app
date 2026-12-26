// Abnahme 60 · R32: Was nur in der Probe übernommen ist, verändert „Jetzt“ und „Verlauf“ nicht. In der Simulation bleibt die Probe sichtbar.
// R34: Steht der Autopilot ganz still, verspricht das Wissen nicht „danach läuft es von allein“. Dazu fall und weg für die App, und „vom Büro“.
import { probe } from './lib.mjs';
const FERTIG = 'MOTV.fertig&&!document.querySelector(\'#motoren [data-z="rechnet"]\')';
const SCH = () => [...document.querySelectorAll('#motoren [data-motor]')].map(e => e.innerText.replace(/\s+/g, ' ').trim());
await probe('test-60-probe-jetzt', process.argv[2], async T => {
  const ruhig = async () => { await T.rechnet(); await T.p.waitForTimeout(500); await T.warte(FERTIG, 90000); await T.p.waitForTimeout(400); };
  await T.tu('profil:gf'); await T.tu('modus:0'); await ruhig(); const vor = await T.js(SCH);
  await T.tu('modus:2'); await T.tu('sim:0'); await T.rechnet(); await T.tu('opt:0'); await T.rechnet();
  const B = await T.js(() => { const V = opts()[S.opt]; const b = INAPP.botschaft(V, 'Vorschlag A', S.fall, 'einsatzleiter'), f = FALL.find(q => q.id === S.fall); return { fall: b.fall, weg: b.weg, id: f.id, ti: f.ti, titel: b.titel }; });
  T.pruefe('Die App bekommt den Fall mit seiner Kennung', B.fall === B.id && B.fall.length <= 200);
  const getan = t => String(t).replace(/könnte einspringen/g, 'springt ein').replace(/könnten einspringen/g, 'springen ein').replace(/würde wechseln/g, 'wechselt').replace(/würden wechseln/g, 'wechseln');
  T.pruefe('Der Weg ist der Titel des Vorschlags allein, nicht der des Falls', !!B.weg && B.weg.length <= 160 && getan(B.titel).includes(B.weg) /* der Titel sagt „könnte einspringen“, was die App nach dem Ja festhält „springt ein“ (Ordnung des Chefs, 26.12.2026) */ && B.weg !== B.ti && !/^Vorschlag/.test(B.weg), B.weg);
  await T.tu('nehmen'); await T.tu('ja', 600); await ruhig();
  T.pruefe('Der Vorschlag steht in der Probe', await T.js(() => AN.genommen.length === 1));
  await T.tu('modus:0'); await ruhig(); const nach = await T.js(SCH); const anders = vor.map((x, i) => [x, nach[i]]).filter(([a, b]) => a !== b && !/mit deiner Probe:/.test(b));
  T.pruefe('„Jetzt“: Alle neun Schilder sagen dasselbe wie vor der Probe', anders.length === 0 && !nach.some(x => /mit deiner Probe/.test(x)), JSON.stringify(anders).slice(0, 300)); await T.bild('jetzt-nach-probe');
  await T.tu('modus:1'); await ruhig(); const verl = await T.js(SCH); T.pruefe('„Verlauf“ zeigt dieselben Zahlen', verl.every((x, i) => x === vor[i]), JSON.stringify(verl.filter((x, i) => x !== vor[i])).slice(0, 200));
  await T.tu('modus:2'); await T.tu('sim:0'); await ruhig(); const sim = await T.js(SCH); T.pruefe('In der Simulation rechnen die Schilder mit der Probe', sim.some((x, i) => x !== vor[i]), JSON.stringify(sim.filter((x, i) => x !== vor[i])).slice(0, 300)); await T.bild('simulation-mit-probe');
  /* ein anderes Profil sieht nie die gemerkten Zahlen eines anderen */
  await T.tu('profil:einsatz'); await T.tu('modus:0'); await ruhig(); const el = await T.js(SCH); await T.tu('profil:gf');
  T.pruefe('Nach dem Wechsel des Profils: gelesen, keine leeren Schilder', el.length === 9 && el.every(Boolean));
  /* R34 */
  const w = await T.js(() => { const Z = ZUSATZ.ged.auto, alt = Z.schalter.meister, an = Z.uhr && Z.uhr.anSeit, lies = () => WISSEN.block(8).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), r = {}; r.vor = lies(); Z.schalter.meister = 'aus'; if (Z.uhr) Z.uhr.anSeit = 'nicht gelesen'; r.aus = lies(); Z.schalter.meister = 'an'; r.ngl = lies(); Z.schalter.meister = alt; if (Z.uhr) Z.uhr.anSeit = an; r.b = [VONW('das Büro'), VONW('die Disposition'), VONW('Berta Muster')]; return r; });
  T.pruefe('Hauptschalter aus: nichts läuft von allein', /Nichts läuft von allein: Der Hauptschalter ist aus/.test(w.aus) && !/danach läuft es von allein/.test(w.aus), w.aus.slice(0, 260));
  T.pruefe('Eine nicht gelesene Zeit steht nie als Uhrzeit da', !/nicht gelesen Uhr/.test(w.aus + w.ngl + w.vor), w.ngl.slice(0, 200));
  T.pruefe('„vom Büro“, „von der Disposition“, „von Berta Muster“', w.b.join('|') === 'vom Büro|von der Disposition|von Berta Muster');
});
