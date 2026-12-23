// SRV2-SCHNELL — mesure des lectures dans le monde rechargé.  node scripts/srv2-schnell/messen.mjs --monde <tar> [--n 7] [--sql a.sql,b.sql] [--nur regex]
import fs from "node:fs";
import { mondeLaden } from "./monde.mjs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const N = Number(arg("n", 7)); const nur = new RegExp(arg("nur", "."));
const db = await mondeLaden(arg("monde"));
const konto = async (d) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === d).id, role: "authenticated" })]); await db.exec("set role authenticated"); };
await db.exec("reset role");
const tags = (await db.query("select tag from public.plan_wochen where deleted_at is null order by id")).rows.map((r) => r.tag);
const keys = (await db.query("select key from public.app_state order by key")).rows.map((r) => r.key);
const st = keys.filter((k) => k.startsWith("state:"));
const fakten = JSON.stringify(Array.from({ length: 150 }, (_, i) => ({ id: `regel_${i % 10}:objekt-${i}`, herkunft: `regel_${i % 10}`, regel: `regel_${i % 10}`, titel: `Fakt ${i}`, daten: { text: "x".repeat(80), anzahl: i }, frist: "2026-12-30", schwere: "orange", inhaber: ["chefin", "einsatzleiter"] })));
const her = Array.from({ length: 10 }, (_, i) => `regel_${i}`);
const F = [
  ["plan_wochen 1", "select public.plan_wochen_lesen($1)::text v", [tags.slice(0, 1)]],
  ["plan_wochen 4", "select public.plan_wochen_lesen($1)::text v", [tags.slice(0, 4)]],
  ["plan_wochen 25", "select public.plan_wochen_lesen($1)::text v", [tags]],
  ["kv_zeilen dokumente", "select sum(length(value))::text v from public.kv_zeilen_lesen($1)", [["state:dokumente"]]],
  ["kv_zeilen alle state", "select sum(length(value))::text v from public.kv_zeilen_lesen($1)", [st.slice(0, 60)]],
  ["kv_zeilen stammdaten", "select sum(length(value))::text v from public.kv_zeilen_lesen($1)", [["app:stammdaten"]]],
  ["kv_tabellen alle state", "select sum(length(value))::text v from public.kv_tabellen_lesen($1)", [st.slice(0, 60)]],
  ["fakten_melden 150", "select public.zwilling_fakten_melden('kompass', $1, $2::jsonb)::text v", [her, fakten]],
  ["fakten_lesen", "select length(public.zwilling_fakten_lesen()::text)::text v", []],
  ["planspiel_lese_sicht", null], ["", null],
  ...["zwilling_autonomie_lesen", "zwilling_regler_lesen", "netz_eskalation_lesen", "netz_zwilling_verlauf"].map((f) => [f, `select length(public.${f}()::text)::text v`, []]),
].filter((x) => x[1] && nur.test(x[0]));
for (const f of String(arg("sql", "")).split(",").filter(Boolean)) { await db.exec("reset role"); await db.exec(fs.readFileSync(f, "utf8")); }
for (const d of String(arg("konto", "chefin,einsatzleiter,mitarbeiter")).split(",")) for (const [n, sql, p] of F) {
  await konto(d); const t = []; let v;
  try { for (let i = 0; i <= N; i++) { const a = performance.now(); v = (await db.query(sql, p)).rows[0].v; t.push(performance.now() - a); } } catch (e) { console.log(d, n, "FEHLER", String(e.message).slice(0, 110)); continue; }
  const kalt = t.shift(); t.sort((a, b) => a - b);
  console.log(d.padEnd(14), n.padEnd(26), "kalt", kalt.toFixed(0).padStart(5), "med", t[t.length >> 1].toFixed(1).padStart(7), "max", t.at(-1).toFixed(0).padStart(5), " octets", (v || "").length < 12 ? v : v.length);
}
await db.exec("reset role");
if (arg("q")) console.log((await db.query(arg("q"))).rows);
process.exit(0);
