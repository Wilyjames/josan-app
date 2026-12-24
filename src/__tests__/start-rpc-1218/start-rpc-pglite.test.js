// ============================================================
//  START-RPC 1218 — chaque appel zwilling_* / autopilot_* / netz_* que le DÉMARRAGE envoie (relevé par profil,
//  start-rpc.json, scripts/vitesse-1218/start-rpc.mjs) est rejoué tel quel (mêmes arguments) dans le monde PGlite
//  (toutes les migrations, droits de prod), avec les clés de prod (PROD-STAND-1218), au nom du profil qui l'a envoyé.
//  ROUGE si un appel du démarrage :
//   · part vers un profil sans droit (42501 → 403) ;
//   · part alors que sa clé serveur est AUS (55000 « Ausgeschaltet ») — un appel qui ne peut que perdre une requête.
//  Chaque appel dans une transaction annulée (aucune écriture ne reste). Contre-épreuves : une clé AUS, un profil sans droit.
//  Tableau : docs/plan-1217/vitesse/START-RPC.md.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const FIX = JSON.parse(fs.readFileSync(new URL("./start-rpc.json", import.meta.url), "utf8"));
const VERBOTEN = new Set(["42501", "55000"]);
let db;

async function schluesselSetzen(k) {
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(k)]);
}
const qi = (s) => '"' + String(s).replace(/"/g, '""') + '"';
/** L'appel tel que PostgREST le fait : arguments nommés, pris dans le corps JSON. */
async function aufrufSql(name, body) {
  const ov = (await db.query(`select p.proargnames as namen, coalesce(array(select format_type(t, null) from unnest(p.proargtypes) t), '{}') as typen
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1 order by p.pronargs desc`, [name])).rows;
  if (!ov.length) return null;
  const j = JSON.parse(body || "{}"); const keys = Object.keys(j);
  const f = ov.find((o) => keys.every((k) => (o.namen || []).includes(k))) || ov[0];
  const teile = keys.map((k) => {
    const t = f.typen[(f.namen || []).indexOf(k)];
    if (/^jsonb?$/.test(t)) return `${qi(k)} => (($1::jsonb) -> '${k.replace(/'/g, "''")}')::${t}`;
    if (/\[\]$/.test(t)) return `${qi(k)} => array(select jsonb_array_elements_text(($1::jsonb) -> '${k.replace(/'/g, "''")}'))::${t}`;
    return `${qi(k)} => (($1::jsonb) ->> '${k.replace(/'/g, "''")}')::${t}`;
  });
  return `select public.${qi(name)}(${teile.join(", ")})`;
}
async function codeVon(profil, name, body) {
  // la prévision se note pour une semaine À VENIR : la semaine figée le 18.12. est passée depuis ; on garde l'écart d'alors, le lundi qui vient
  if (name === "zwilling_prognose_schreiben") body = JSON.stringify({ ...JSON.parse(body), p_montag: (await db.query("select (public.zwilling_montag_heute() + 7)::text m")).rows[0].m });
  const sql = await aufrufSql(name, body);
  if (!sql) return "fehlt";
  // Rôle et identité posés en LOCAL dans la transaction : l'erreur de l'appel est lue telle quelle (un reset après une
  // erreur dans la transaction rendrait 25P02 et cacherait le 42501), et le rollback défait tout.
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[profil].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.query(sql, sql.includes("$1") ? [body || "{}"] : []);
    return "ok";
  } catch (e) { return e.code || String(e.message || e); }
  finally { await db.exec("rollback"); }
}

beforeAll(async () => { db = await weltAufbauen(); await schluesselSetzen(FIX.schluessel); }, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("START-RPC 1218 · le démarrage n'appelle rien qu'il ne peut pas lire", () => {
  it("la liste figée couvre les profils mesurés et la famille zwilling_*", () => {
    expect(FIX.aufrufe.length).toBeGreaterThan(20);
    expect(new Set(FIX.aufrufe.map((a) => a.profil)).has("chefin")).toBe(true);
    for (const a of FIX.aufrufe) { expect(a.profil in KONTEN, a.profil).toBe(true); expect(a.name).toMatch(/^(zwilling|autopilot|netz|vernetzung)_/); }
  });

  it("chaque appel du démarrage : ni 42501 (profil sans droit) ni 55000 (clé AUS), clés de prod", async () => {
    const rot = [];
    const codes = {};
    for (const a of FIX.aufrufe) { const c = await codeVon(a.profil, a.name, a.body); codes[c] = (codes[c] || 0) + 1; if (VERBOTEN.has(c) || c === "fehlt") rot.push(`${a.profil} ${a.name} → ${c}`); else if (c !== "ok") rot.push(`${a.profil} ${a.name} → ${c} (autre code : à juger)`); }
    if (process.env.START_RPC_CODES) console.log(JSON.stringify(codes));
    expect(rot).toEqual([]);
  }, 600000);

  it("contre-épreuve : la même lecture, clé AUS → 55000 (le banc la verrait)", async () => {
    const a = FIX.aufrufe.find((x) => x.name === "zwilling_kette_woche_spanne");
    expect(a, "zwilling_kette_woche_spanne au démarrage").toBeTruthy();
    await schluesselSetzen({ ...FIX.schluessel, "zwilling:q6_konzept_1213": "aus" });
    try { expect(await codeVon(a.profil, a.name, a.body)).toBe("55000"); }
    finally { await schluesselSetzen(FIX.schluessel); }
  });

  it("contre-épreuve : un profil sans droit → 42501 (le banc le verrait)", async () => {
    const a = FIX.aufrufe.find((x) => x.name === "zwilling_schutz_regler_lesen");
    expect(a).toBeTruthy();
    expect(await codeVon("ma", a.name, a.body)).toBe("42501");
  });
});
