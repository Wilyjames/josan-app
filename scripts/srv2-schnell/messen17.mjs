// SRV2-SCHNELL — mesure dans un vrai PostgreSQL 17.6 (celui de la production), comme l'API : une transaction par appel, rôle authenticated.
//   PG_MODUL=<…/pg/lib/index.js> node scripts/srv2-schnell/messen17.mjs --db vor,nach [--konto chefin] [--nur regex] [--n 12] [--kalt 4]
// froid = une connexion neuve (le serveur d'API ferme les siennes au repos) ; chaud = médiane et pire de n appels ; sha = même réponse ?
import crypto from "node:crypto";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const N = Number(arg("n", 12)), KALT = Number(arg("kalt", 4)), nur = new RegExp(arg("nur", "."));
const neu = async (db) => { const c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: db }); await c.connect(); return c; };
const K = "array(select 'state:'||k from unnest(array['msgs','antraege','ln','wa','buero','fuhrpark','praesenz','notation','ist','verf','qualis','finanzen','chatindex','hinweise','dispoprofiles','dispomsgs','psaq','route','material','unterkunft']) k)";
export const RUFE = {
  "plan_wochen_lesen 4": "select public.plan_wochen_lesen(array(select tag from public.plan_wochen order by id limit 4))::text v",
  "plan_wochen_lesen 26": "select public.plan_wochen_lesen(array(select tag from public.plan_wochen order by id))::text v",
  "kv_zeilen_lesen 1": "select t::text v from public.kv_zeilen_lesen(array['state:msgs']) t",
  "kv_zeilen_lesen 20": `select t::text v from public.kv_zeilen_lesen(${K}) t`,
  "kv_zeilen_lesen dokumente": "select t::text v from public.kv_zeilen_lesen(array['state:dokumente']) t",
  "kv_zeilen_lesen stammdaten": "select t::text v from public.kv_zeilen_lesen(array['app:stammdaten']) t",
  "kv_tabellen_lesen 1": "select t::text v from public.kv_tabellen_lesen(array['state:msgs']) t",
  "kv_tabellen_lesen 20": `select t::text v from public.kv_tabellen_lesen(${K}) t`,
  "app_state 20 (RLS)": `select key || version v from public.app_state where key = any (${K}) order by key`,
  "zwilling_fakten_lesen": "select public.zwilling_fakten_lesen()::text v",
  "zwilling_fakten_melden 150": "select public.zwilling_fakten_melden('kompass', array(select 'regel_'||g from generate_series(0,9) g), (select jsonb_agg(jsonb_build_object('id','regel_'||i%10||':o-'||i,'herkunft','regel_'||i%10,'regel','regel_'||i%10,'titel','Fakt '||i,'daten',jsonb_build_object('text',repeat('x',80),'anzahl',i),'frist','2026-12-30','schwere','orange','inhaber',array['chefin','einsatzleiter'])) from generate_series(1,150) i))::text v",
  "zwilling_autonomie_lesen": "select public.zwilling_autonomie_lesen()::text v", "zwilling_regler_lesen": "select public.zwilling_regler_lesen()::text v",
  "netz_eskalation_lesen": "select public.netz_eskalation_lesen()::text v", "netz_zwilling_verlauf": "select public.netz_zwilling_verlauf()::text v",
  "zwilling_kette_woche_lesen": "select public.zwilling_kette_woche_lesen()::text v", "netz_dossier_profil_lesen": "select public.netz_dossier_profil_lesen(null)::text v",
  "dokumente_ma_koepfe_lesen": "select public.dokumente_ma_koepfe_lesen()::text v", "tagesbericht_vertretungsplan": "select public.tagesbericht_vertretungsplan(current_date - 7, current_date + 21)::text v",
  "tagesbericht_netz_ereignisse_plan": "select public.tagesbericht_netz_ereignisse_plan()::text v",
  "zwilling_mein_zwilling_profil_lesen": "select public.zwilling_mein_zwilling_profil_lesen()::text v", "zwilling_mein_zwilling_spiegeln": "select public.zwilling_mein_zwilling_spiegeln()::text v",
  "planspiel_lese_sicht_1223": "select public.planspiel_lese_sicht_1223(array['event_log','chat_kv_nachrichten','antraege_kv_eintraege','app_state','ist_zeiten','schicht_zeilen','notifications'], array['state:msgs','state:ln','state:wa'])::text v",
  "event_log 1000 (RLS)": "select count(*)::text v from (select 1 from public.event_log limit 1000) x", "chat_kv (RLS)": "select count(*)::text v from public.chat_kv_nachrichten", "netz_automatik_heute": "select public.netz_automatik_heute()::text v",
};
const ruf = async (c, sub, sql) => {
  await c.query("begin"); await c.query("select set_config('role','authenticated',true), set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub, role: "authenticated" })]);
  const a = performance.now();
  try { const r = await c.query(sql); const ms = performance.now() - a; await c.query("commit"); return { ms, v: r.rows.map((x) => x.v).join("\n") }; }
  catch (e) { await c.query("rollback"); return { ms: performance.now() - a, f: e.message.slice(0, 90) }; }
};
const sha = (v) => crypto.createHash("sha256").update(v.replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:[\d:.]+([+-]\d{2}(:?\d{2})?|Z)?/g, "…")).digest("hex").slice(0, 10);
const med = (t) => t.sort((a, b) => a - b)[t.length >> 1];
for (const konto of arg("konto", "chefin").split(",")) {
  const sub = KONTEN.find((k) => k.drole === konto).id;
  for (const [name, sql] of Object.entries(RUFE)) {
    if (!nur.test(name)) continue;
    let zeile = `${konto.slice(0, 8).padEnd(9)}${name.padEnd(37)}`; const shas = [];
    for (const db of arg("db", "monde").split(",")) {
      const kalt = []; let r;
      for (let i = 0; i < KALT; i++) { const c = await neu(db); r = await ruf(c, sub, sql); kalt.push(r.ms); await c.end(); }
      if (r.f) { zeile += ` | ${db}: ${r.f}`; continue; }
      const c = await neu(db); await ruf(c, sub, sql); const t = []; for (let i = 0; i < N; i++) { r = await ruf(c, sub, sql); t.push(r.ms); } await c.end();
      shas.push(sha(r.v)); zeile += ` | ${db}: froid ${med(kalt).toFixed(0).padStart(5)}  chaud ${med(t).toFixed(1).padStart(7)}  pire ${Math.max(...t).toFixed(0).padStart(5)}`;
    }
    console.log(zeile, shas.length > 1 ? (new Set(shas).size === 1 ? " = égal" : " ≠ DIFFÉRENT") : "");
  }
}
process.exit(0);
