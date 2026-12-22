// C2-VITESSE (22.12.2026) — mesure des RPC lentes dans le monde de banc PGlite (données INVENTÉES, aucun réseau).
//   node scripts/c2-vitesse/zeit.mjs --cles <liste clés an> [--rpc a,b] [--n 7] [--konto chefin] [--gross 1] [--sql <fichier à appliquer après>] [--json <aus>]
// Rend, par RPC : médiane / min / max (ms) de N appels (le 1er, à froid, écarté) et le sha256 du résultat (preuve « même octet »).
import fs from "node:fs";
import crypto from "node:crypto";
import { weltBauen, KONTEN } from "../r33/boot-bank/welt.mjs";
import { weltGross } from "./gross.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const RPC = String(arg("rpc", "zwilling_selbststaendigkeit_lesen,netz_eskalation_lesen,zwilling_autonomie_einheitlich,netz_automatik_heute,zwilling_regler_lesen")).split(",").filter(Boolean);
const N = Number(arg("n", 7));
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
if (arg("cles")) {
  const cles = fs.readFileSync(arg("cles"), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
  const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
  for (const k of cles) rf[k] = "an";
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(rf)]);
  console.error(`[read_from] ${Object.keys(rf).length} clés`);
}
if (Number(arg("gross", 0))) console.error("[gross] " + JSON.stringify(await weltGross(db, Number(arg("gross")))));
const SQLS = String(arg("sql", "")).split(",").filter(Boolean);
const konto = KONTEN.find((k) => k.drole === arg("konto", "chefin")) || KONTEN.find((k) => k.drole === "master");
const als = async (f) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await f(); } finally { await db.exec("reset role"); }
};
async function runde(tag) {
  const aus = {};
  for (const r of RPC) {
    const t = []; let h = null, fehler = null;
    for (let i = 0; i <= N; i++) {
      const t0 = performance.now();
      try {
        const x = await als(() => db.query(`select public.${r}()::text as v`));
        const v = x.rows[0].v.replace(/"(jetzt|tag|am|stand_am|gelesen_am)": ?"[^"]*"/g, '"$1":"…"');
        h = crypto.createHash("sha256").update(v).digest("hex").slice(0, 16); aus[r + ":len"] = v.length;
      } catch (e) { fehler = String(e.message).slice(0, 120); }
      if (i) t.push(performance.now() - t0);
    }
    t.sort((a, b) => a - b);
    aus[r] = fehler ? { fehler } : { med: +t[t.length >> 1].toFixed(1), min: +t[0].toFixed(1), max: +t[t.length - 1].toFixed(1), sha: h };
    console.log(tag, r, JSON.stringify(aus[r]));
  }
  return aus;
}
const vor = await runde("VOR");
let nach = null;
if (SQLS.length) {
  for (const f of SQLS) await db.exec(fs.readFileSync(f, "utf8"));
  const aus1 = await runde("AUS");   // migration posée, clé AUS : doit rendre l'octet d'avant
  for (const r of RPC) console.log("AUS=VOR", r, vor[r].sha && vor[r].sha === aus1[r].sha ? "ja" : "NEIN");
  for (const k of String(arg("nach-an", "")).split(",").filter(Boolean)) await db.query("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [k]);
  nach = await runde("NACH");
  for (const r of RPC) console.log("GLEICH", r, vor[r].sha && vor[r].sha === nach[r].sha ? "ja" : "NEIN");
}
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ konto: konto.drole, n: N, vor, nach }, null, 1));
process.exit(0);
