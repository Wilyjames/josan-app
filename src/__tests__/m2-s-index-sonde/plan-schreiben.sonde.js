// SONDE (hors suite : pas de « .test. » dans le nom) — a servi à trouver S-INDEX-26. Pour la rejouer : copier en *.sonde.test.js, npx vitest run, supprimer la copie.
import { it } from "vitest";
import { packWeek } from "../../lib/woche.js";
import { demoData } from "../../lib/demoData.js";
import { basisOhnePlage, gonfler, als, KONTEN } from "../m2-s-index/_welt.js";

const stamp = (week, am) => { const w = JSON.parse(JSON.stringify(week)); for (const b of (w.blocks || [])) for (const d of (b.days || [])) if (d) d.stand = { am, von: "Banc" }; return w; };
const stat = async (db) => { await db.exec("select pg_stat_force_next_flush()").catch(() => {});
  return new Map((await db.query("select relname, coalesce(seq_scan,0) s, coalesce(seq_tup_read,0) t, coalesce(idx_scan,0) i from pg_stat_user_tables where schemaname='public'")).rows.map((r) => [r.relname, [Number(r.s), Number(r.t), Number(r.i)]])); };
const delta = (a, b, seuil) => [...b].map(([k, v]) => { const o = a.get(k) || [0, 0, 0]; return [k, v[0] - o[0], v[1] - o[1], v[2] - o[2]]; }).filter((x) => x[2] >= seuil).sort((x, y) => y[2] - x[2]);

it("sonde plan_woche_schreiben", async () => {
  const db = await basisOhnePlage();
  const data = demoData();
  const ecrire = async (w, am) => { const t0 = performance.now(); const r = await als(db, KONTEN.master, async () => (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [w.tag, JSON.stringify(packWeek(stamp(w, am)))])).rows[0].r); return { ms: performance.now() - t0, r }; };
  for (const w of data.weeks) await ecrire(w, "2026-10-29T08:00:00.000Z");
  const avant = {}; for (const t of ["schichten", "zuweisungen", "schicht_zeilen", "plan_bloecke", "plan_wochen"]) avant[t] = Number((await db.query(`select count(*) n from public.${t}`)).rows[0].n);
  console.log("après démo", JSON.stringify(avant));
  // gonfler : d'autres semaines (lignes étrangères aux semaines de démo)
  const n = {};
  for (const [t, k] of [["plan_wochen", 200], ["plan_bloecke", 2000], ["schichten", 30000], ["zuweisungen", 60000], ["schicht_zeilen", 60000], ["planungs_faelle", 20000], ["schicht_bestaetigungen", 30000], ["whatsapp_rueckmeldungen", 10000], ["ist_zeiten", 20000], ["einsatz_kontrollen", 10000]])
    n[t] = await gonfler(db, t, k, t === "schichten" ? { ln_status: "null", source_key: "'gonfle:' || i" } : {}).catch((e) => "échec " + String(e.message).slice(0, 80));
  console.log("gonflé", JSON.stringify(n));
  // 1) réécriture identique (le geste le plus fréquent : un champ change)
  const w0 = JSON.parse(JSON.stringify(data.weeks[0]));
  let a = await stat(db); let r = await ecrire(w0, "2026-10-29T12:00:00.000Z"); let b = await stat(db);
  console.log("RÉÉCRITURE", r.ms.toFixed(0), "ms", JSON.stringify(r.r).slice(0, 120)); console.log(delta(a, b, 500).map((x) => x.join(":")).join("  "));
  // 2) un Kasten retiré
  const w1 = JSON.parse(JSON.stringify(data.weeks[0])); w1.blocks = w1.blocks.slice(0, Math.max(1, w1.blocks.length - 1));
  a = await stat(db); r = await ecrire(w1, "2026-10-29T16:00:00.000Z"); b = await stat(db);
  console.log("KASTEN RETIRÉ", r.ms.toFixed(0), "ms", JSON.stringify(r.r).slice(0, 120)); console.log(delta(a, b, 500).map((x) => x.join(":")).join("  "));
  await db.close();
}, 600000);
