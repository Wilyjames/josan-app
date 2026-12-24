// Liest nur: was in der Staging-Basis steht (Plan der Probe-Schichten, Versand, Aufgaben, Verlauf, Stopp). Namen nur, wenn Testname, sonst „Person mit Testkonto“.
import { sql } from './st-oeffnen.mjs';

const seit = process.argv[2] || new Date(Date.now() - 10 * 60000).toISOString();
const T = /test|probe|muster|beispiel|essai/i;
const nenne = (n) => (!n ? '(niemand)' : T.test(n) ? n : '(Person mit Testkonto)');
const obj = (r) => { const v = r.length ? r[0].value : null; return typeof v === 'string' ? JSON.parse(v) : v; };

const z = await sql("select b.block_index k, s.wochentag t, z.funktion, z.gemeldet_name g, z.abgerechnet_name a, z.updated_at u, s.uhrzeit_text uhr, s.typ from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.tag = '21.12-27.12.26' and coalesce(z.funktion, '') <> '' order by 1, 2");
console.log('PLAN'); for (const x of z) console.log(`  Kasten ${x.k} Tag ${x.t} ${x.typ} ${x.uhr} ${x.funktion}: gemeldet ${nenne(x.g)} · abgerechnet ${nenne(x.a)} · ${x.u}`);
const w = await sql("select version, updated_at from public.plan_wochen where tag = '21.12-27.12.26'"); console.log('  Version', w[0].version, w[0].updated_at);

const wa = obj(await sql("select value from app_state where key = 'state:wa'")) || {};
console.log('VERSAND', JSON.stringify(Object.entries(wa).filter(([k]) => k.startsWith('21.12-27.12.26')).map(([k, v]) => [nenne(k.split('_').slice(1).join('_')), typeof v === 'string' ? v : JSON.stringify(v).slice(0, 80)])));
const m = obj(await sql("select value from app_state where key = 'state:msgs'")) || [];
const neu = m.filter((x) => String(x.ts || x.at || x.am || '') >= seit); console.log('MITTEILUNGEN seit', seit, neu.length, JSON.stringify(neu.map((x) => [x.from, nenne(x.name), String(x.text || x.t || '').slice(0, 160)])));
const ko = obj(await sql("select value from app_state where key = 'state:koordination'")) || {};
const todos = (ko.todos || []).filter((x) => JSON.stringify(x).includes('Weg ') && String(x.erstellt || x.am || x.ts || x.created || '') >= seit.slice(0, 10)); console.log('AUFGABEN', (ko.todos || []).length, JSON.stringify(todos.slice(-3)).slice(0, 700));
const e = await sql(`select to_char(created_at at time zone 'Europe/Berlin', 'HH24:MI:SS') t, * from public.event_log where created_at > '${seit}' order by created_at desc limit 14`).catch(() => []);
console.log('EREIGNISSE', e.length); for (const x of e) { const { t, id, created_at, ...r } = x; console.log('  ', t, JSON.stringify(r).replace(/"[a-z_]+":null,?/g, '').slice(0, 260)); }
const n = await sql(`select typ, count(*) n, count(distinct empfaenger) wer from public.notifications where created_at > '${seit}' group by 1`).catch(async (x) => [{ fehler: String(x.message).slice(0, 160) }]); console.log('GLOCKE', JSON.stringify(n));
const st = await sql('select * from public.zwilling_bereich_stopp').catch(() => []); console.log('STOPP', JSON.stringify(st).slice(0, 400));
const vl = await sql('select * from public.zwilling_regler_verlauf order by 1 desc limit 4').catch(() => []); console.log('REGLER-VERLAUF', JSON.stringify(vl).slice(0, 700));
