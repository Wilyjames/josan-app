// Eine frische Lesung in den eigenen Platz JEDES Kontos der Leitung legen: „<code>.<konto>.<rechte>“ (planspiel_fassung_platz, h96c).
//   node hochladen-platz.mjs <ref> <daten-chefin.json> <daten-master.json> [--trocken] [--alte-weg <code>[,<code>…]]
// Welcher Platz: Der Server rechnet ihn (Kennung ohne Namen). Wer „master“ ist, bekommt die Lesung des Administrators, alle anderen der Leitung die der Geschäftsführung.
// Jeder Platz wird in EINER Anweisung getauscht. Danach Länge und Prüfsumme verglichen. Kein Inhalt, kein Konto, kein Schlüssel in der Ausgabe.
import fs from 'node:fs'; import crypto from 'node:crypto';
const a = process.argv.slice(2), TROCKEN = a.includes('--trocken'), wegI = a.indexOf('--alte-weg'), WEG = wegI >= 0 ? a[wegI + 1].split(',') : [], [ref, fChefin, fMaster] = a;
if (!ref || !fChefin || !fMaster) { console.log('Aufruf: node hochladen-platz.mjs <ref> <daten-chefin.json> <daten-master.json> [--trocken] [--alte-weg code,code]'); process.exit(2); }
const seitI = a.indexOf('--seit'), SEIT = seitI >= 0 ? a[seitI + 1] : ''; if (SEIT && !/^\d{4}-\d\d-\d\dT[\d:]+Z$/.test(SEIT)) { console.log('--seit: Zeit in UTC, z. B. 2026-12-23T11:16:00Z'); process.exit(2); }   // eine Lesung, die ein Konto danach selbst abgelegt hat, bleibt
const TEILE = ['d1', 'd2', 'd3'], lies = f => { const P = JSON.parse(fs.readFileSync(f, 'utf8')); if (!/^[0-9a-f]{8}$/.test(P.code) || TEILE.some(t => !/^[A-Za-z0-9+/=]+$/.test(P[t] || ''))) { console.log('ABBRUCH: ' + f.split('/').pop() + ' hat nicht die erwartete Form.'); process.exit(2); } return P; };
const D = { chefin: lies(fChefin), master: lies(fMaster) }; if (D.chefin.code !== D.master.code) { console.log('ABBRUCH: zwei verschiedene Fassungen.'); process.exit(2); }
const CODE = D.chefin.code, md5 = s => crypto.createHash('md5').update(s).digest('hex');
const sql = async q => { const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q }) }); const t = await r.text(); if (r.status >= 300) { console.log('FEHLER', r.status, t.slice(0, 300)); process.exit(1); } try { return JSON.parse(t); } catch { return []; } };
const plaetze = await sql(`create or replace function pg_temp.pp() returns table(rolle text, platz text) language plpgsql as $$ declare r record; begin
  for r in select p.id, p.drole::text as d from public.profiles p where public.zwilling_darf_regeln(p.id) order by p.id loop
    perform set_config('request.jwt.claims', json_build_object('sub', r.id, 'role', 'authenticated')::text, true); rolle := r.d; platz := public.planspiel_fassung_platz(); return next; end loop; end $$; select * from pg_temp.pp();`);
console.log('Konten der Leitung: ' + plaetze.length + ' (' + Object.entries(plaetze.reduce((m, q) => ({ ...m, [q.rolle]: (m[q.rolle] || 0) + 1 }), {})).map(q => q.join(' ')).join(', ') + ')');
const STUECK = 120000; let gut = plaetze.length > 0;
for (const [i, z] of plaetze.entries()) {
  const P = z.rolle === 'master' ? D.master : D.chefin, ziel = CODE + '.' + z.platz, neu = ziel + '.neu'; if (!/^[0-9a-f]{8}\.[0-9a-f]{12}\.[0-9a-f]{16}$/.test(ziel)) { console.log('Platz ' + (i + 1) + ': unerwartete Form'); gut = false; continue; }
  if (TROCKEN) { console.log('Platz ' + (i + 1) + ' (' + z.rolle + '): würde ' + TEILE.map(t => P[t].length).join(' + ') + ' Zeichen legen'); continue; }
  if (SEIT) { const j = await sql(`select count(*)::int as n from public.planspiel_fassung where fassung = '${ziel}' and hinterlegt_am > '${SEIT}'::timestamptz`); if (j[0].n) { console.log('Platz ' + (i + 1) + ' (' + z.rolle + '): dort liegt schon eine jüngere Lesung, sie bleibt'); continue; } }
  await sql(`delete from public.planspiel_fassung where fassung = '${neu}'`);
  for (const t of TEILE) { const s = P[t]; await sql(`insert into public.planspiel_fassung (fassung, teil, inhalt) values ('${neu}', '${t}', '${s.slice(0, STUECK)}')`); for (let k = STUECK; k < s.length; k += STUECK) await sql(`update public.planspiel_fassung set inhalt = inhalt || '${s.slice(k, k + STUECK)}' where fassung = '${neu}' and teil = '${t}'`); }
  await sql(`begin; delete from public.planspiel_fassung where fassung = '${ziel}'; update public.planspiel_fassung set fassung = '${ziel}', hinterlegt_am = now() where fassung = '${neu}'; commit;`);
  const da = await sql(`select teil, length(inhalt) as n, md5(inhalt) as h from public.planspiel_fassung where fassung = '${ziel}'`), ok = da.length === 3 && TEILE.every(t => { const q = da.find(x => x.teil === t); return q && +q.n === P[t].length && q.h === md5(P[t]); }); gut = gut && ok; console.log('Platz ' + (i + 1) + ' (' + z.rolle + '): ' + (ok ? 'vollständig' : 'NICHT vollständig'));
}
if (gut && !TROCKEN) for (const c of WEG) { if (!/^[0-9a-f]{8}$/.test(c) || c === CODE) continue; const n = await sql(`with w as (delete from public.planspiel_fassung where fassung = '${c}' or fassung like '${c}.%' returning 1) select count(*)::int as n from w`); console.log('alte Fassung ' + c + ': ' + (n[0] ? n[0].n : 0) + ' Teile entfernt'); }
console.log((TROCKEN ? 'TROCKEN (nichts geschrieben) · ' : '') + 'Fassung ' + CODE + ' · ' + (gut ? 'gut' : 'NICHT gut')); process.exit(gut ? 0 : 1);
