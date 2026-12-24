// Dieselbe erfundene Welt, zwei Bildschirme: Was sagt die Stadt, was sagen Lage und Wochenplan der App? Nur lesen, nichts drücken, was schreibt.
//   node abnahme/gleiche-zahlen-lage.mjs <ordner der app> <gebaute app> [schalterkarte.tsv]        (Ausgabe: eine Tabelle, Ausgang 1 bei einer Abweichung)
// Es zählt nur, was dasselbe Wort und dieselbe Zeit meint. Andere Wörter stehen in „anders gezählt“ mit dem Grund, damit niemand sie für gleich hält.
import { pathToFileURL } from 'node:url'; import path from 'node:path'; import { sammle, vergleiche, std } from './gleiche-zahlen.mjs';
/** Aus dem Text von Lage und Wochenplan: [Name, Ort, Muster] */
const S = '(\\d[\\d.]*(?:,\\d+)?(?::\\d\\d)? Std\\.)', BUERO = [
  ['gearbeitet, seit Montag', 'lage', 'Durchgeführt\\s*' + S], ['geplant, seit Montag', 'lage', 'Geplant\\s*' + S],
  ['geplant, ganze Woche', 'plan', S + ' geplant'], ['fällt aus, ganze Woche', 'plan', S + ' fallen aus'], ['beauftragt, ganze Woche (mit stornierten Schichten)', 'lage', 'Ganze Woche: ' + S + ' beauftragt'], ['bestätigt, ganze Woche', 'lage', 'beauftragt, ' + S + ' bestätigt\\.(?!\\s*Ganze)'], ['Abstand zum Soll von „Bestätigt“', 'lage', S + ' unter dem Soll von „Bestätigt“'],
], STADT = [
  ['gearbeitet, seit Montag', '#ueb-w', 'ob gearbeitet wurde\\s*' + S], ['geplant, seit Montag', '#ueb-w', 'von ' + S + ' geplant'], ['Abstand zum Soll von „Bestätigt“', '#werte', S + ' fehlen'],
];
const lies = (t, m) => { const q = new RegExp(m).exec(t); return q ? std(q[1].replace(/:00 Std/, ' Std').replace(/:(\d\d) Std/, (_x, a) => ',' + Math.round(+a / 6) + ' Std')) : null; };
/** `stadt`: { js, warte } der offenen Stadt ; `lage`, `plan`: der Text der beiden Bildschirme */
export async function gegenLage({ js, warte }, { lage, plan }) {
  const zeilen = vergleiche(await sammle(js, warte)).map(q => ({ ...q, wo: 'Stadt' })), T = {}; for (const w of ['#ueb-w', '#werte']) { await js(() => { act('modus:0'); act('uebHin:w'); }); await warte(300); T[w] = await js(w => (document.querySelector(w) || { innerText: '' }).innerText, w); }
  const B = new Map(BUERO.map(([n, o, m]) => [n, { ort: o === 'lage' ? 'Lage' : 'Wochenplan', wert: lies({ lage, plan }[o], m) }]));
  for (const [n, w, m] of STADT) { const a = lies(T[w], m), b = B.get(n); zeilen.push({ name: n, wo: 'Stadt gegen ' + b.ort, gleich: a != null && b.wert != null && Math.abs(a - b.wert) < .06, orte: [{ ort: 'Stadt', wert: a }, b] }); }
  const w = n => ((zeilen.find(q => q.name === n) || { orte: [] }).orte[0] || {}).wert, g = B.get('geplant, ganze Woche').wert, f = B.get('fällt aus, ganze Woche').wert || 0;
  return { zeilen, anders: [{ name: 'Stunden der Woche', stadt: w('Stunden der Woche'), buero: g == null ? null : g + f, grund: 'Die Stadt zählt jeden verlangten Platz, auch den ohne Namen ; der Wochenplan zählt nur Plätze mit Namen („geplant“ und „fallen aus“).' }, { name: 'beauftragt', stadt: null, buero: B.get('beauftragt, ganze Woche (mit stornierten Schichten)').wert, grund: 'Die Lage zählt hier auch stornierte Schichten.' }] };
}
export const tabelle = r => r.zeilen.map(q => `${q.gleich ? 'gleich      ' : 'VERSCHIEDEN '}${q.name}\n${q.orte.map(o => `      ${o.wert}  ${o.ort}`).join('\n')}`).join('\n') + '\n' + r.anders.map(q => `anders gezählt  ${q.name}: Stadt ${q.stadt}, Büro ${q.buero}. ${q.grund}`).join('\n');
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [app, dist, karte] = process.argv.slice(2).map(x => path.resolve(x)); if (!app || !dist) { console.error('node gleiche-zahlen-lage.mjs <ordner der app> <gebaute app> [schalterkarte.tsv]'); process.exit(2); }
  const { bankStarten } = await import(pathToFileURL(path.join(app, 'scripts/planspiel-abnahme-1222/bank.mjs')).href), bank = await bankStarten({ dist, bauen: false, ...(karte ? { karte } : {}) }), s = await bank.sitzung({ drole: 'chefin', breite: 1440, planspiel: false }), p = s.page, text = async u => { await s.geh(u); await s.ruhig(8000); await p.waitForTimeout(1200); return p.evaluate(() => (document.querySelector('main') || document.body).innerText); };
  const lage = await text('/lage'), plan = await text('/plan'); await s.geh('/mein_zwilling'); await s.ruhig(15000); await p.click('[data-anker="zentrale.zwilling.mein_zwilling.stadt"]');
  const st = () => p.frames().find(f => /stadt\.html/.test(f.url())); for (let i = 0; i < 240; i++) { try { if (await st().evaluate(() => window.FERTIG === 1 && !!REST.kz && !!R.woche() && (KOMB().length || !R.woche().lage.d.off))) break; } catch { /* der Rahmen kommt noch */ } await p.waitForTimeout(500); }
  const r = await gegenLage({ js: (f, a) => st().evaluate(f, a), warte: ms => p.waitForTimeout(ms) }, { lage, plan }); console.log(tabelle(r)); process.exit(r.zeilen.every(q => q.gleich) ? 0 : 1);
}
