// Legt im STAGING zwei klar benannte Probe-Schichten an, über die Tür der App (plan_woche_schreiben). Nur Testpersonen. Liest sonst nur.
//   node st-schicht-anlegen.mjs lesen            → zeigt die Woche
//   node st-schicht-anlegen.mjs anlegen <Funktion> → legt „PROBE-GESTE-1223 offen“ (Do) und „PROBE-GESTE-1223 ersatz“ (Sa) an
import { sql } from './st-oeffnen.mjs';

const TUN = process.argv[2] || 'lesen';
const FN = process.argv[3] || '200 HELFER';
const TAG = '21.12-27.12.26';
const TITEL = 'PROBE-GESTE-1223';

const konto = await sql("select u.id from profiles p join auth.users u on u.id = p.id where p.drole = 'chefin' and u.email like '%.invalid' order by u.email limit 1");
const wer = JSON.stringify({ sub: konto[0].id, role: 'authenticated' });

async function als(frage) {
  const r = await sql("begin; select set_config('request.jwt.claims', '" + wer + "', true); set local role authenticated; " + frage + '; commit;');
  return (Array.isArray(r) ? r : []).map((x) => x.r).find((x) => x !== undefined);
}
const text = (o) => "'" + JSON.stringify(o).replace(/'/g, "''") + "'::jsonb";
const lesen = () => als("select public.plan_woche_lesen('" + TAG + "') r");
const namen = (w) => w.blocks.map((b) => b.t.filter(Boolean).join('/')).join(' | ');

const l = await lesen();
const w = l.woche;
console.log('vorher', w.blocks.length, 'Kasten:', namen(w), '· Version', l.version);

if (TUN === 'anlegen') {
  if (w.blocks.some((b) => b.t.some((t) => String(t).startsWith(TITEL)))) { console.log('schon da, nichts angelegt'); process.exit(0); }
  const sd = await sql("select value from app_state where key = 'app:stammdaten'");
  const v = typeof sd[0].value === 'string' ? JSON.parse(sd[0].value) : sd[0].value;
  // nur Personen, deren Konto ein Testkonto (*.invalid) ist und die der Server für diese Funktion einplanen lässt
  const frei = await sql("select m.source_key k from public.mitarbeiter m where m.aktiv and exists (select 1 from public.profiles p join auth.users u on u.id = p.id where u.email like '%.invalid' and p.mitarbeiter_id::text in (m.id::text, m.source_key)) and not public.plan_sperre_ma_gesperrt(m.id, '" + FN + "', null) and public.funktions_code('" + FN + "') in (select public.funktions_code(x) from unnest(coalesce(m.funktionen, '{}')) x) order by m.source_key");
  const p = v.mitarbeiter.find((m) => frei.some((f) => f.k === m.id));
  if (!p) throw new Error('Keine einplanbare Person mit Testkonto');
  console.log('Personen mit Testkonto, einplanbar als', FN + ':', frei.length);
  const rnd = () => Math.random().toString(36).slice(2, 8);
  const leer = (i) => ['', '', '', '', '', '', '', '', '', '', '', '', '', 's1-probe-' + i + '-' + rnd()];
  const kasten = (titel, tag, zelle) => {
    const t = Array(7).fill('');
    t[tag] = titel;
    const d = Array.from({ length: 7 }, (_, i) => leer(i));
    d[tag][0] = '06:00-14:30';
    d[tag][1] = 'PROBE Kunde';
    d[tag][8] = 'PROBE Treffpunkt, 60311 Frankfurt am Main';
    const zeile = Array.from({ length: 7 }, (_, i) => (i === tag ? zelle : ['', '', '', '']));
    return { a: 'Teststrasse 1, 60311 Frankfurt am Main', rn: '', t, d, p: [zeile], m: [] };
  };
  w.blocks.push(kasten(TITEL + ' offen', 3, [FN, '', '', '']));
  w.blocks.push(kasten(TITEL + ' ersatz', 5, [FN, p.name, '', '', p.id, '']));
  const r = await als("select public.plan_woche_schreiben('" + TAG + "', " + text(w) + ', ' + text(l.gelesen) + ') r');
  console.log('Antwort', JSON.stringify({ ...r, woche: undefined, gelesen: undefined }).slice(0, 1500));
  const n = await lesen();
  console.log('nachher', n.woche.blocks.length, 'Kasten:', namen(n.woche), '· Version', n.version);
}
