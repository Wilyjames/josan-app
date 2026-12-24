// STAGING: trägt für die Person der Probe-Schicht „PROBE-GESTE-1223 ersatz“ (Testkonto) eine genehmigte Abwesenheit am 26.12.2026 ein, oder storniert sie wieder.
//   node st-abwesend.mjs lesen | an | storniert | heilen
// Die Spalte app_state.value ist Text mit JSON darin: EINMAL kodiert schreiben. (Erster Versuch war doppelt kodiert, die App las dann keinen Array mehr ; „heilen“ schreibt denselben Inhalt richtig.)
import { sql } from './st-oeffnen.mjs';

const TUN = process.argv[2] || 'lesen';
const ID = 'probe-geste-1223-abwesend';
const r = await sql("select value::text as t, version, pg_typeof(value)::text as art from app_state where key = 'state:antraege'");
let liste = JSON.parse(r[0].t);
let doppelt = 0;
while (typeof liste === 'string') { liste = JSON.parse(liste); doppelt += 1; }
if (!Array.isArray(liste)) throw new Error('keine Liste');
console.log('vorher', liste.length, 'Anträge, Version', r[0].version, 'Spalte', r[0].art, 'zu oft kodiert:', doppelt, '· Probe-Antrag:', (liste.find((x) => x.id === ID) || {}).status || 'keiner');
let neu = null;
if (TUN === 'heilen') neu = liste;
if (TUN === 'an') {
  const z = await sql("select z.gemeldet_name n from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where s.typ = 'PROBE-GESTE-1223 ersatz' and coalesce(z.gemeldet_name, '') <> ''");
  if (z.length !== 1) throw new Error('Probe-Schicht nicht eindeutig: ' + z.length);
  const jetzt = new Date().toISOString();
  neu = liste.some((x) => x.id === ID) ? liste.map((x) => (x.id === ID ? { ...x, status: 'genehmigt', entschieden: jetzt } : x))
    : [...liste, { id: ID, bis: '2026-12-26', typ: 'krank', von: '2026-12-26', name: z[0].n, detail: 'PROBE-GESTE-1223 Abwesenheit zur Probe', status: 'genehmigt', erstellt: jetzt, entschieden: jetzt }];
} else if (TUN === 'storniert') {
  neu = liste.map((x) => (x.id === ID ? { ...x, status: 'storniert', entschieden: new Date().toISOString() } : x));
}
if (neu) {
  const text = "'" + JSON.stringify(neu).replace(/'/g, "''") + "'" + (r[0].art === 'jsonb' ? '::jsonb' : '');
  const u = await sql('update app_state set value = ' + text + ", version = version + 1, updated_at = now() where key = 'state:antraege' and version = " + r[0].version + ' returning version, left(value::text, 3) anfang');
  console.log(u.length ? 'geschrieben, Version ' + u[0].version + ', beginnt mit ' + u[0].anfang.slice(0, 2) : 'NICHT geschrieben: jemand anders war schneller');
}
