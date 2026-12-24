// Die Daten einer Fassung in die geschützte Tabelle planspiel_fassung legen (als Eigentümer, über die Verwaltungs-Schnittstelle).
//   node hochladen.mjs <ref> <daten.json> [--trocken]
// Erst unter „<code>.neu“, dann in EINER Anweisung umbenannt: Die Seite sieht nie halbe Daten. Danach Länge und Prüfsumme je Teil verglichen.
// Kein Inhalt und kein Schlüssel in der Ausgabe.
import fs from 'node:fs'; import crypto from 'node:crypto';
const [,, ref, pfad, ...rest] = process.argv, TROCKEN = rest.includes('--trocken');
if (!ref || !pfad) { console.log('Aufruf: node hochladen.mjs <ref> <daten.json> [--trocken]'); process.exit(2); }
const P = JSON.parse(fs.readFileSync(pfad, 'utf8')), code = P.code, TEILE = ['d1', 'd2', 'd3'];
if (!/^[0-9a-f]{8}$/.test(code) || TEILE.some(t => !/^[A-Za-z0-9+/=]+$/.test(P[t] || ''))) { console.log('ABBRUCH: Die Datei hat nicht die erwartete Form.'); process.exit(2); }
const md5 = s => crypto.createHash('md5').update(s).digest('hex');
const sql = async q => { if (TROCKEN) return [];
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q }) });
  const t = await r.text(); if (r.status >= 300) { console.log('FEHLER', r.status, t.slice(0, 300)); process.exit(1); } try { return JSON.parse(t); } catch { return []; } };
const STUECK = 120000, neu = code + '.neu';
await sql(`delete from public.planspiel_fassung where fassung = '${neu}'`);
let n = 0;
for (const t of TEILE) { const s = P[t];
  await sql(`insert into public.planspiel_fassung (fassung, teil, inhalt) values ('${neu}', '${t}', '${s.slice(0, STUECK)}')`); n++;
  for (let i = STUECK; i < s.length; i += STUECK) { await sql(`update public.planspiel_fassung set inhalt = inhalt || '${s.slice(i, i + STUECK)}' where fassung = '${neu}' and teil = '${t}'`); n++; } }
await sql(`begin; delete from public.planspiel_fassung where fassung = '${code}'; update public.planspiel_fassung set fassung = '${code}', hinterlegt_am = now() where fassung = '${neu}'; commit;`);
const da = TROCKEN ? TEILE.map(t => ({ teil: t, n: P[t].length, h: md5(P[t]) })) : await sql(`select teil, length(inhalt) as n, md5(inhalt) as h from public.planspiel_fassung where fassung = '${code}' order by teil`);
let gut = da.length === 3;
for (const t of TEILE) { const z = da.find(x => x.teil === t); const ok = !!z && +z.n === P[t].length && z.h === md5(P[t]); gut = gut && ok; console.log(t, P[t].length, 'Zeichen', ok ? 'gleich' : 'NICHT GLEICH'); }
console.log((TROCKEN ? 'TROCKEN (nichts geschrieben) · ' : '') + 'Fassung ' + code + ' · ' + n + ' Anweisungen · ' + (gut ? 'vollständig hinterlegt' : 'NICHT vollständig'));
process.exit(gut ? 0 : 1);
