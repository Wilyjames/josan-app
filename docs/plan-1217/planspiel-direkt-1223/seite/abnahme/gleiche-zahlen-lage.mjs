// Dieselbe erfundene Welt, zwei Bildschirme: Was sagt die Stadt, was sagen Lage und Wochenplan der App? Nur lesen, nichts drücken, was schreibt.
//   node abnahme/gleiche-zahlen-lage.mjs <ordner der app> <gebaute app> [schalterkarte.tsv]        (Ausgabe: eine Tabelle, Ausgang 1 bei einer Abweichung)
// Es zählt nur, was dasselbe Wort und dieselbe Zeit meint. Andere Wörter stehen in „anders gezählt“ mit dem Grund, damit niemand sie für gleich hält.
import { pathToFileURL } from 'node:url'; import path from 'node:path'; import { sammle, vergleiche, std } from './gleiche-zahlen.mjs';
/** Aus dem Text von Lage und Wochenplan: [Name, Ort, Muster] */
const S = '(\\d[\\d.]*(?:,\\d+)?(?::\\d\\d)? Std\\.)', BUERO = [
  ['gearbeitet, seit Montag', 'lage', 'Durchgeführt\\s*' + S], ['geplant, seit Montag', 'lage', 'Geplant\\s*' + S],
  ['geplant, ganze Woche', 'plan', S + ' geplant'], ['fällt aus, ganze Woche', 'plan', S + ' fallen aus'], ['beauftragt, ganze Woche (mit stornierten Schichten)', 'lage', 'Ganze Woche: ' + S + ' beauftragt'], ['bestätigt, ganze Woche', 'lage', 'beauftragt, ' + S + ' bestätigt\\.(?!\\s*Ganze)'], ['Abstand zum Soll von „Bestätigt“', 'lage', S + ' unter dem Soll von „Bestätigt“'],
  ['Personen heute im Einsatz', 'lage', 'Heute im Einsatz[\\s\\S]*?(\\d+)\\s*Leute'], ['Baustellen heute', 'lage', 'Heute im Einsatz[\\s\\S]*?(\\d+)\\s*Baustellen?'], ['zugesagt, seit Montag', 'lage', 'Bestätigt\\s*' + S], ['zugesagt, ganze Woche', 'plan', 'Leute bestätigt · ' + S],
], STADT = [
  ['Personen heute im Einsatz', '#ueb-b', 'von (\\d+) heute'], ['Baustellen heute', '#ueb-b', 'Baustellen heute\\s*(\\d+)'], ['zugesagt, seit Montag', '#werte', 'Zugesagt seit Montag\\s*' + S], ['zugesagt, ganze Woche', '#werte', 'Bestätigt, KW \\d+\\s*(\\d[\\d.,]*)\\s*von'],
  ['gearbeitet, seit Montag', '#ueb-w', 'ob gearbeitet wurde\\s*' + S], ['geplant, seit Montag', '#ueb-w', 'von ' + S + ' geplant'], ['Abstand zum Soll von „Bestätigt“', '#werte', S + ' fehlen'],
];
/* Jedes Profil gegen seinen eigenen Bildschirm: [Profil, Adresse, Name, Zahl aus dem Text des Bildschirms, Gesten in der Stadt, wo dort, Muster dort] */
const z1 = m => t => { const q = new RegExp(m).exec(t); return q ? +q[1] : null; }, plus = (...m) => t => { const l = m.map(x => z1(x)(t)); return l.some(x => x == null) ? null : l.reduce((a, b) => a + b, 0); }, BETRIEB = ['modus:0', 'uebHin:b'];
const faehrtAm = (t, tag) => { const iso = d => d.split('.').reverse().join('-'), k = new Set(); if (!/Fahrzeugbedarf aus dem Wochenplan/.test(t)) return null; for (const m of t.matchAll(/(\d\d\.\d\d\.\d{4})–(\d\d\.\d\d\.\d{4}) · \d+ Pl[^\n\t]*[\n\t]+(\S+ \S+ \d+|\S+ \d+)/g /* am Telefon steht jede Zelle auf einer eigenen Zeile */)) if (iso(m[1]) <= tag && tag <= iso(m[2])) k.add(m[3]); return k.size; };
export const SCHIRME = [
  ['verwaltung', '/antr', 'Anträge warten', plus('OFFEN \\((\\d+)\\)', '(\\d+)\\s*Tausch offen'), BETRIEB, '#ueb-b', '(\\d+) Antr[aä]ge? warte'],
  ['verwaltung', '/abwesenheiten', 'Heute abwesend', z1('Heute abwesend \\((\\d+)\\)'), BETRIEB, '#ueb-b', 'Abwesend\\s*(\\d+)'],
  ['verwaltung', '/dokumente', 'Nachweise abgelaufen oder bald', z1('ABGELAUFEN ODER BALD ABLAUFEND \\((\\d+)\\)'), ['modus:0', 'haus:verwaltung'], '#tafelR', 'Alle (\\d+) nach Ursache'],
  ['fuhrpark', '/fzzuord', 'Fahrzeuge, die heute fahren', faehrtAm, BETRIEB, '#ueb-b', 'Fahrzeuge heute\\s*(\\d+)'],
  ['fuhrpark', '/fzwartung', 'Fahrzeuge mit TÜV-Frist', z1('TÜV FÄLLIG / DEMNÄCHST \\((\\d+)\\)'), BETRIEB, '#ueb-b', '(\\d+) mit Frist oder Mangel'],
  ['fuhrpark', '/fzwartung', 'Fahrzeuge in der Werkstatt', t => (/ALLE TÜV-TERMINE/.test(t) ? (t.match(/[\t\n]Werkstatt[\t\n]/g) || []).length : null), BETRIEB, '#ueb-b', '(\\d+) in der Werkstatt'],
  ['material', '/material', 'Artikel unter Minimum', z1('(\\d+)\\s*unter Minimum'), ['modus:0', 'haus:material'], '#tafelR', '(\\d+) Artikel warte[nt]*: Bestand'],
  ['material', '/material', 'Artikel, die einer Baustelle fehlen', t => (/Material-Postfach/.test(t) ? (t.match(/FEHLT \d+ STÜCK/gi) || []).length : null), BETRIEB, '#ueb-b', 'Material zu klären\\s*(\\d+)'],
];
const lies = (t, m) => { const q = new RegExp(m).exec(t); return q ? /Std/.test(q[1]) ? std(q[1].replace(/:00 Std/, ' Std').replace(/:(\d\d) Std/, (_x, a) => ',' + Math.round(+a / 6) + ' Std')) : parseFloat(q[1].replace(/\./g, '').replace(',', '.')) : null; };
/** `stadt`: { js, warte } der offenen Stadt ; `lage`, `plan`: der Text der beiden Bildschirme */
export async function gegenLage({ js, warte }, { lage, plan }) {
  const zeilen = vergleiche(await sammle(js, warte)).map(q => ({ ...q, wo: 'Stadt' })), T = {}; for (const w of ['#ueb-w', '#werte', '#ueb-b']) { await js(w => { act('modus:0'); act(w === '#ueb-b' ? 'uebHin:b' : 'uebHin:w'); }, w); await warte(300); T[w] = await js(w => (document.querySelector(w) || { innerText: '' }).innerText, w); }
  const B = new Map(BUERO.map(([n, o, m]) => [n, { ort: o === 'lage' ? 'Lage' : 'Wochenplan', wert: lies({ lage, plan }[o], m) }]));
  for (const [n, w, m] of STADT) { const a = lies(T[w], m), b = B.get(n), da = a != null && b.wert != null; /* ein Profil sieht nicht jede Zahl: dann wird sie nicht verglichen, und das steht da */ zeilen.push({ name: n, wo: 'Stadt gegen ' + b.ort, fehlt: !da, gleich: !da || Math.abs(a - b.wert) < .06, orte: [{ ort: 'Stadt', wert: a }, b] }); }
  const w = n => ((zeilen.find(q => q.name === n) || { orte: [] }).orte[0] || {}).wert, g = B.get('geplant, ganze Woche').wert, f = B.get('fällt aus, ganze Woche').wert || 0;
  return { zeilen, anders: [{ name: 'Stunden der Woche', stadt: w('Stunden der Woche'), buero: g == null ? null : g + f, grund: 'Die Stadt zählt jeden verlangten Platz, auch den ohne Namen ; der Wochenplan zählt nur Plätze mit Namen („geplant“ und „fallen aus“).' }, { name: 'beauftragt', stadt: null, buero: B.get('beauftragt, ganze Woche (mit stornierten Schichten)').wert, grund: 'Die Lage zählt hier auch stornierte Schichten.' }] };
}
export const tabelle = r => r.zeilen.map(q => `${q.fehlt ? 'nicht beide ' : q.gleich ? 'gleich      ' : 'VERSCHIEDEN '}${q.name}\n${q.orte.map(o => `      ${o.wert}  ${o.ort}`).join('\n')}`).join('\n') + '\n' + r.anders.map(q => `anders gezählt  ${q.name}: Stadt ${q.stadt}, Büro ${q.buero}. ${q.grund}`).join('\n');
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [app, dist, karte] = process.argv.slice(2).map(x => path.resolve(x)); if (!app || !dist) { console.error('node gleiche-zahlen-lage.mjs <ordner der app> <gebaute app> [schalterkarte.tsv]'); process.exit(2); }
  const DROLE = process.env.DROLE || 'chefin', BREITE = +process.env.BREITE || 1440;
  const { bankStarten } = await import(pathToFileURL(path.join(app, 'scripts/planspiel-abnahme-1222/bank.mjs')).href), bank = await bankStarten({ dist, bauen: false, ...(karte ? { karte } : {}), ...(process.env.WELT ? { welt: (await import(pathToFileURL(path.resolve(process.env.WELT)).href)).default } : {}) }), s = await bank.sitzung({ drole: DROLE, breite: BREITE, planspiel: false }), p = s.page, text = async u => { await s.geh(u); await s.ruhig(8000); await p.waitForTimeout(1200); return p.evaluate(() => (document.querySelector('main') || document.body).innerText); };
  const lage = await text('/lage'), plan = await text('/plan'), TAG = await p.evaluate(() => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })), SOLL = new Map(), GELESEN = new Map(); for (const [pr, u, name, f] of SCHIRME) if (pr === DROLE) { if (!GELESEN.has(u)) GELESEN.set(u, await text(u)); SOLL.set(name, f(GELESEN.get(u), TAG)); } await s.geh('/mein_zwilling'); await s.ruhig(15000); await p.click('[data-anker="zentrale.zwilling.mein_zwilling.stadt"]');
  const st = () => p.frames().find(f => /stadt\.html/.test(f.url())); for (let i = 0; i < 240; i++) { try { if (await st().evaluate(() => window.FERTIG === 1 && !!REST.kz && !!R.woche() && (KOMB().length || !R.woche().lage.d.off))) break; } catch { /* der Rahmen kommt noch */ } await p.waitForTimeout(500); }
  const eigen = []; for (const [pr, , name, , gehe, wo, m] of SCHIRME) if (pr === DROLE) { for (const g of gehe) await st().evaluate(g => act(g), g); await p.waitForTimeout(900); const w = z1(m)(await st().evaluate(w => (document.querySelector(w) || { innerText: '' }).innerText, wo)), b = SOLL.get(name); eigen.push({ name, wo: 'Stadt gegen den eigenen Bildschirm', fehlt: w == null || b == null, gleich: w != null && w === b, orte: [{ ort: 'Stadt', wert: w }, { ort: 'Bildschirm', wert: b }] }); }
  const r = await gegenLage({ js: (f, a) => st().evaluate(f, a), warte: ms => p.waitForTimeout(ms) }, { lage, plan }); r.zeilen.push(...eigen); console.log(tabelle(r)); process.exit(r.zeilen.every(q => q.gleich) ? 0 : 1);
}
