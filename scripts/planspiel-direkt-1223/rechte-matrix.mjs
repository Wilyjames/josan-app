// C2-PROFILE13 · 23.12.2026 — ce que le SERVEUR ouvre à chaque profil : app_state_lesbar pour chaque clé que le Planspiel lit,
// avec la vraie table des droits (supabase/baseline/rollenrechte-produktion.json) et la vraie carte des clés. Base inventée, lecture seule.
//   node scripts/planspiel-direkt-1223/rechte-matrix.mjs <CLES-PROD.tsv> [sortie.json]
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
/** Les droits de la prod à la place de ceux du monde inventé. → nombre de lignes posées. */
export async function rechtePosen(db, zeilen = JSON.parse(fs.readFileSync(path.join(W, "supabase/baseline/rollenrechte-produktion.json"), "utf8")).zeilen) {
  await db.exec("alter table public.role_permissions disable trigger user; delete from public.role_permissions");
  let n = 0; const fremd = [];
  for (const [r, p] of zeilen) await db.query("insert into public.role_permissions(rolle, permission) values ($1,$2) on conflict do nothing", [r, p]).then(() => { n += 1; }, (e) => fremd.push(`${r} ${p} : ${e.message.slice(0, 80)}`));
  if (fremd.length) console.error(`[droits] ${fremd.length} lignes refusées par le monde : ${fremd.slice(0, 3).join(" · ")}`);
  if (n < 200) throw new Error(`droits de la prod : ${n} lignes posées seulement ; le banc ne prouverait rien`);
  return n;
}
/** Les clés que la page lit, relevées dans son code (jamais une liste tenue à la main). */
export function gelesen() {
  const t = execFileSync("grep", ["-rhoE", "['\"`#](state:[a-z_0-9]+|app:stammdaten|plan:index)['\"`]", "src/modules/planspielFassung/direkt"], { cwd: W, encoding: "utf8" });
  return [...new Set(t.split("\n").filter(Boolean).map((z) => z.slice(1, -1)))].sort();
}
export async function matrix(db, konten, keys) {
  const aus = {};
  for (const k of konten) aus[k.drole] = await db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims',$1,true), set_config('request.jwt.claim.sub',$2,true)", [JSON.stringify({ sub: k.id, role: "authenticated" }), k.id]);
    await tx.exec("set local role authenticated");
    const o = {}; for (const z of (await tx.query("select k, public.app_state_lesbar(k) as d from unnest($1::text[]) k", [keys])).rows) o[z.k] = z.d; return o;
  });
  return aus;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , karte, ziel] = process.argv; const { bankStarten, KONTEN } = await import("../planspiel-abnahme-1222/bank.mjs");
  const bank = await bankStarten({ karte, dist: "/tmp" }); console.error("droits :", await rechtePosen(bank.db));
  const keys = gelesen(), m = await matrix(bank.db, KONTEN, keys), pr = Object.keys(m);
  for (const k of keys) { const zu = pr.filter((p) => m[p][k] !== true); if (zu.length) console.log(k.padEnd(40), String(zu.length).padStart(2), zu.join(" ")); }
  console.log(`${keys.length} clés × ${pr.length} profils`); if (ziel) fs.writeFileSync(ziel, JSON.stringify(m, null, 1));
  await bank.zu(); process.exit(0);
}
