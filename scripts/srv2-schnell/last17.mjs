// SRV2-SCHNELL — l'ouverture de l'app par plusieurs comptes à la fois, dans un vrai PostgreSQL 17.6, à travers un bassin de connexions comme l'API.
//   PG_MODUL=<…> node scripts/srv2-schnell/last17.mjs --db vor,nach [--becken 10] [--leute 8] [--sekunden 12]
// Le temps mesuré est celui que l'app sent : attente d'une connexion libre + exécution. Moitié, 95 %, pire, par fonction.
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const K = (l) => `array(select 'state:'||k from unnest(array[${l.map((x) => `'${x}'`).join(",")}]) k)`;
const A = ["msgs", "antraege", "ln", "wa", "buero", "fuhrpark", "praesenz", "notation", "ist", "verf"], B = ["qualis", "finanzen", "chatindex", "hinweise", "dispoprofiles", "dispomsgs", "psaq", "route", "material", "unterkunft"];
const OEFFNEN = [   // ce que l'app demande à l'ouverture, dans l'ordre où elle le demande (relevé docs/plan-1217/compte2/VITESSE-1221.md)
  ["plan_wochen_lesen 4", "select public.plan_wochen_lesen(array(select tag from public.plan_wochen order by id limit 4))::text v"],
  ["kv_tabellen_lesen", `select value v from public.kv_tabellen_lesen(${K(A)})`], ["kv_tabellen_lesen", `select value v from public.kv_tabellen_lesen(${K(B)})`],
  ["kv_zeilen_lesen", `select value v from public.kv_zeilen_lesen(${K(A)})`], ["kv_zeilen_lesen", "select value v from public.kv_zeilen_lesen(array['app:stammdaten'])"], ["kv_zeilen_lesen dokumente", "select value v from public.kv_zeilen_lesen(array['state:dokumente'])"],
  ["app_state (RLS)", `select value v from public.app_state where key = any (${K(B)})`], ["chat (RLS)", "select count(*) v from public.chat_kv_nachrichten"], ["journal (RLS)", "select count(*) v from (select 1 from public.event_log order by erstellt_am desc limit 300) x"],
  ["zwilling_fakten_lesen", "select public.zwilling_fakten_lesen()::text v"], ["plan_wochen_lesen 26", "select public.plan_wochen_lesen(array(select tag from public.plan_wochen order by id))::text v"],
  ["zwilling_regler_lesen", "select public.zwilling_regler_lesen()::text v"], ["zwilling_autonomie_lesen", "select public.zwilling_autonomie_lesen()::text v"],
  ["zwilling_fakten_melden 150", "select public.zwilling_fakten_melden('kompass', array(select 'regel_'||g from generate_series(0,9) g), (select jsonb_agg(jsonb_build_object('id','regel_'||i%10||':o-'||i,'herkunft','regel_'||i%10,'regel','regel_'||i%10,'titel','Fakt '||i,'daten',jsonb_build_object('text',repeat('x',80)),'frist','2026-12-30','inhaber',array['chefin'])) from generate_series(1,150) i))::text v"],
];
const quant = (t, p) => t[Math.min(t.length - 1, Math.floor(t.length * p))];
for (const db of arg("db", "monde").split(",")) {
  const pool = new pg.Pool({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: db, max: Number(arg("becken", 10)) });
  const zeiten = {}; const fehler = {}; let runden = 0; const ende = performance.now() + Number(arg("sekunden", 12)) * 1000;
  const ruf = async (sub, [name, sql]) => {
    const a = performance.now(); const c = await pool.connect();
    try { await c.query("begin"); await c.query("select set_config('role','authenticated',true), set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub, role: "authenticated" })]); await c.query(sql); await c.query("commit"); (zeiten[name] ||= []).push(performance.now() - a); }
    catch (e) { await c.query("rollback"); fehler[name + " : " + e.message.slice(0, 60)] = (fehler[name + " : " + e.message.slice(0, 60)] || 0) + 1; } finally { c.release(); }
  };
  const mensch = async (i) => { const k = KONTEN.filter((x) => x.drole !== "mitarbeiter")[i % 12]; while (performance.now() < ende) { const offen = [...OEFFNEN]; await Promise.all(Array.from({ length: 6 }, async () => { while (offen.length) await ruf(k.id, offen.shift()); })); runden++; await new Promise((r) => setTimeout(r, 300)); } };
  await Promise.all(Array.from({ length: Number(arg("leute", 8)) }, (_, i) => mensch(i)));
  await pool.end();
  console.log(`\n== ${db} : ${runden} ouvertures`);
  const alle = [];
  for (const [n, t] of Object.entries(zeiten)) { t.sort((a, b) => a - b); alle.push(...t); console.log(n.padEnd(30), String(t.length).padStart(5), "moitié", quant(t, 0.5).toFixed(0).padStart(6), " 95 %", quant(t, 0.95).toFixed(0).padStart(6), " pire", t.at(-1).toFixed(0).padStart(6)); }
  alle.sort((a, b) => a - b); console.log("TOUT".padEnd(30), String(alle.length).padStart(5), "moitié", quant(alle, 0.5).toFixed(0).padStart(6), " 95 %", quant(alle, 0.95).toFixed(0).padStart(6), " pire", alle.at(-1).toFixed(0).padStart(6));
  if (Object.keys(fehler).length) console.log("erreurs", fehler);
}
process.exit(0);
