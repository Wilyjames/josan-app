// Dieselben Texte vorher und nachher? Alle Zeichenketten der Exemplare durch die alte und die neue umlaute.js, Zeichen für Zeichen verglichen. Ausgabe nur Zahlen.
import fs from 'node:fs'; import zlib from 'node:zlib'; const S = '/tmp/claude-0/s/431028195639/scratchpad';
const lade = f => new Function('DATEN', 'REST', 'ZUSATZ', fs.readFileSync(f, 'utf8') + ';return UMLAUT'), alt = lade(S + '/sinn/umlaute-alt.js'), neu = lade(S + '/sinn/bau-eins/umlaute.js');
const aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
for (const n of ['daten-h96im', 'daten-h96i', 'daten-h96chef', 'daten-muster']) {
  const P = JSON.parse(fs.readFileSync(`${S}/prod/abn96/${n}.json`, 'utf8')); let ketten = 0, geaendert = 0, ungleich = 0;
  const A = ['d1', 'd2', 'd3'].map(k => aus(P[k])), B = ['d1', 'd2', 'd3'].map(k => aus(P[k])), roh = ['d1', 'd2', 'd3'].map(k => aus(P[k])); alt(...A); neu(...B);
  const geh = (a, b, r) => { if (typeof a === 'string') { ketten++; if (a !== r) geaendert++; if (a !== b) ungleich++; } else if (a && typeof a === 'object') for (const k in a) geh(a[k], b[k], r[k]); };
  A.forEach((a, i) => geh(a, B[i], roh[i])); console.log(n, 'Zeichenketten', ketten, '· geändert', geaendert, '· ungleich', ungleich, '· Byte für Byte gleich:', A.every((a, i) => JSON.stringify(a) === JSON.stringify(B[i])));
}
const T = ['Buero Klaerung', 'Buero, Klaerung.', 'x.Buero y', 'Buero_a b', 'fuer fuer fuer', '„Buero“ (Pruefung)', 'Buero\nPruefung ue', '1Buero a', 'a Buero1', 'TUEV Tuev buero', 'Paie-Signal ss'], ua = alt({}, {}, {}), un = neu({}, {}, {}); console.log('Sonderfälle ungleich:', T.filter(t => ua.text(t) !== un.text(t)).length, 'von', T.length);
