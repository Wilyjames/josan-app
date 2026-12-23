// Z5-SERVER · 23.12.2026 — durée et taille de chaque lecture, compte par compte, sur la base inventée du banc (jamais la vraie base).
//   node scripts/zwilling-neu-1223/messen.mjs --welt <welt-….tar> --karte <CLES….tsv> [--mig a.sql,b.sql] [--gross 1] [--rpc "f()","g(28)"] [--konten chefin,lohn] [--runden 3]
import fs from "node:fs"; import { PGlite } from "@electric-sql/pglite"; import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { kartelesen, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
export const ALT = ["tagesbericht_mein_zwilling_lesen()", "zwilling_mein_zwilling_spiegeln()", "zwilling_mein_zwilling_profil_lesen()", "zwilling_fakten_lesen()", "zwilling_regler_lesen()", "zwilling_autonomie_lesen()", "zwilling_katalog_lesen()", "zwilling_eine_hand_lesen()",
  "zwilling_kette_woche_lesen()", "netz_zwilling_verlauf(28)", "netz_eskalation_lesen()", "zwilling_schutz_regler_lesen()", "zwilling_ablauf_stufen_lesen()", "zwilling_bereich_stopp_lesen()", "zwilling_auftraege_lesen(null)", "zwilling_buero_offen_lesen()", "zwilling_entscheidungen_lesen(null)", "zwilling_entscheidungen_meine()", "zwilling_ueberwachung_stand()", "zwilling_selbststaendigkeit_lesen()", "planspiel_regler_zahlen()", "zwilling_automatik_alle_heute()", "netz_automatik_heute()", "zwilling_meine_ablaeufe()", "netz_schritt_ende_meine()", "netz_leitstand(null)", "netz_messung(30)", "tagesbericht_ablaeufe_lesen()", "tagesbericht_draehte_lesen()", "netz_motor_lesen()", "zwilling_soll_lesen()"];
export async function oeffnen({ welt, karte, mig = [], gross = 0, extra = {} }) {
  const gt = gross && welt.replace(/\.tar$/, `-gross${gross}.tar`), da = gt && fs.existsSync(gt); if (da) welt = gt;
  const db = new PGlite({ extensions: { pgcrypto }, parsers: { 1082: (v) => v }, loadDataDir: new Blob([fs.readFileSync(welt)]) });
  const k = { ...(await db.query("select value from public.app_config where key='read_from'")).rows[0].value, ...kartelesen(karte), verlauf: "tables", ...extra };
  await db.query("update public.app_config set value=$1::jsonb where key='read_from'", [JSON.stringify(k)]);
  if (gross && !da) { await (await import("./gross.mjs")).grossMachen(db, gross); fs.writeFileSync(gt + ".teil", Buffer.from(await (await db.dumpDataDir("none")).arrayBuffer())); fs.renameSync(gt + ".teil", gt); }
  for (const m of mig) await db.exec(fs.readFileSync(m, "utf8"));
  return db;
}
export async function lesen(db, konto, ruf) {
  const k = KONTEN.find((x) => x.drole === konto); await db.exec("begin");
  try { await db.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated");
    const t = performance.now(), r = (await db.query(`select public.${ruf}::text r`)).rows[0].r, ms = performance.now() - t; await db.exec("rollback"); return { ms, r };
  } catch (e) { await db.exec("rollback"); return { ms: null, fehler: `${e.code} ${e.message}`.slice(0, 110) }; }
}
if ((process.argv[1] || "").endsWith("messen.mjs")) {
  const db = await oeffnen({ welt: arg("welt"), karte: arg("karte"), mig: (arg("mig") || "").split(",").filter(Boolean), gross: +arg("gross", 0), extra: Object.fromEntries((arg("an") || "").split(",").filter(Boolean).map((x) => [x, "an"])) });
  for (const konto of arg("konten", "chefin,einsatzleiter").split(",")) { console.log("\n## " + konto);
    for (const f of arg("rpc") ? arg("rpc").split(";") : ALT) { const l = []; let z; for (let i = 0; i < +arg("runden", 3); i++) { z = await lesen(db, konto, f); if (z.ms == null) break; l.push(z.ms); }
      console.log(f.padEnd(44), z.ms == null ? "— " + z.fehler : `erst ${l[0].toFixed(0)} · dann ${Math.min(...l).toFixed(0)} ms · ${((z.r || "").length / 1024).toFixed(1)} kB`); } }
  await db.close(); process.exit(0);
}
