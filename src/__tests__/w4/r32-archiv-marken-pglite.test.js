// ============================================================
//  R3.2 (27.10.2026) — la recherche dans l'archive du Verlauf sans regex
//  (migration 20261029150000). Staging : `key like 'state:eventlog_archiv%'
//  and value ~ '<jetons>'` 109 appels, Ø 808 ms (getPraefixMit, marque de
//  rectification du Wochenplan).
//   ① les marques suivent le KV (écriture, réécriture, effacement, reprise) ;
//   ② pour les 16 rôles, la RPC rend un sur-ensemble des tranches retenues :
//     filtré au jeton près (comme verlauf.js), le même résultat que la regex ;
//   ③ les droits ne bougent pas : la RPC ne rend que des clés que le rôle lit
//     déjà dans app_state, les marques suivent app_state_lesbar ;
//   ④ le client appelle la RPC, et retombe sur la regex si elle manque.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const ROLLEN = [...DISPO, "mitarbeiter"];
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, `00000000-0000-4000-8000-0000005${String(i + 1).padStart(5, "0")}`]));
const P = "state:eventlog_archiv";
const R = "eintrag_richtiggestellt";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
let v = 7000;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, typeof wert === "string" ? wert : JSON.stringify(wert), v]); };
const marken = async (key) => (await q("select marke from public.eventlog_archiv_marken where quelle = $1 order by 1", [key])).map((z) => z.marke);

const eintrag = (i, extra = {}) => ({ id: `e-${i}`, aktion: i % 37 ? "schicht_geaendert" : R, ts: `2026-10-0${1 + (i % 9)}T0${i % 10}:00:00Z`,
  ref: i % 37 ? null : { korrigiert: `e-${i - 3}` }, details: "x".repeat(40), ...extra });
const scheibe = (t) => `${P}_tag_2026-10-${String(1 + (t % 28)).padStart(2, "0")}__${String(t % 24).padStart(2, "0")}`;

// Ce que fait verlauf.js de la réponse : les entrées des tableaux dont l'aktion ou l'id est un jeton.
const passt = (jetons) => (zeilen) => zeilen.flatMap((z) => { try { const w = JSON.parse(z.value); return Array.isArray(w) ? w : []; } catch { return []; } })
  .filter((e) => e && (jetons.includes(e.aktion) || (e.id != null && jetons.includes(String(e.id)))))
  .map((e) => e.id).sort();

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // la reprise : une tranche déjà là AVANT la migration
  const alle = migrationsListe();
  const i = alle.findIndex((f) => f.startsWith("20261029150000"));
  expect(i).toBeGreaterThan(0);
  for (const f of alle.slice(0, i)) await spielen(db, f);
  await kv(`${P}_tag_2026-09-30__23`, [eintrag(7), eintrag(8)]);
  for (const f of alle.slice(i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'r32-am')`);
  for (const r of ROLLEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@r32am.test"]);
    if (r === "mitarbeiter")
      await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'r32-am', 'Rolle Probe')", [SUB[r], r + "@r32am.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@r32am.test", r]);
  }
  let n = 0;
  for (let t = 0; t < 40; t += 1) await kv(scheibe(t), Array.from({ length: 5 }, () => eintrag(n++)));
  await kv(P, [eintrag(1000), eintrag(1001, { aktion: R })]);   // l'ancienne clé unique
  await kv(`${P}_stand`, { n: 42 });                           // le compteur (objet)
  await kv(`${P}_tag_2026-10-30__01`, [eintrag(2000, { details: `voir ${R} et e-3` })]);   // le jeton hors aktion/id
  await kv(`${P}_tag_2026-10-30__02`, "pas du json");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R3.2 · l'archive se cherche par marques", () => {
  it("① les marques suivent le KV ; la reprise a marqué l'existant", async () => {
    expect(await marken(`${P}_tag_2026-09-30__23`)).toEqual(["", "e-7", "e-8", "schicht_geaendert"]);
    expect(await marken(`${P}_stand`)).toEqual(["", "*"]);
    expect(await marken(`${P}_tag_2026-10-30__02`)).toEqual(["", "*"]);
    const k = scheibe(3);
    await kv(k, [eintrag(5000, { aktion: "neu_x" })]);
    expect(await marken(k)).toEqual(["", "e-5000", "neu_x"]);
    await q("delete from public.app_state where key = $1", [k]);
    expect(await marken(k)).toEqual([]);
    expect((await q("select count(*)::int n from public.eventlog_archiv_marken where quelle not like '%eventlog_archiv%'"))[0].n).toBe(0);
    await kv(k, [eintrag(15), eintrag(16), eintrag(17)]);
  });

  for (const rolle of ROLLEN) {
    it(`② ③ ${rolle} : même résultat que la regex, jamais une clé de plus`, async () => {
      for (const jetons of [[R], [R, "e-3", "e-11", "e-1000"], ["gibt-es-nicht"]]) {
        const regex = await als(rolle, () => q(`select key, value from public.app_state
          where key like $1 and value ~ $2 order by key limit 20000`, [P + "%", jetons.join("|")]));
        const rpc = await als(rolle, () => q("select key, value from public.app_state_praefix_marken($1, $2::text[], null, 20000)", [P, jetons]));
        expect(passt(jetons)(rpc), `${rolle} ${jetons}`).toEqual(passt(jetons)(regex));
        const sichtbar = new Set((await als(rolle, () => q("select key from public.app_state where key like $1", [P + "%"]))).map((z) => z.key));
        for (const z of rpc) expect(sichtbar.has(z.key), `${rolle} ${z.key}`).toBe(true);
        expect(rpc.length).toBeLessThanOrEqual(sichtbar.size);
      }
      const m = await als(rolle, () => q("select distinct quelle from public.eventlog_archiv_marken"));
      const sichtbar = new Set((await als(rolle, () => q("select key from public.app_state where key like $1", [P + "%"]))).map((z) => z.key));
      for (const z of m) expect(sichtbar.has(z.quelle), `${rolle} marque de ${z.quelle}`).toBe(true);
    });
  }

  it("② la RPC ne détoaste que les tranches marquées", async () => {
    const rpc = await als("master", () => q("select key from public.app_state_praefix_marken($1, $2::text[], null, 20000)", [P, [R]]));
    const alle = await als("master", () => q("select key from public.app_state where key like $1", [P + "%"]));
    expect(rpc.length).toBeGreaterThan(0);
    expect(rpc.length).toBeLessThan(alle.length / 2);
    // pagination : après la dernière clé rendue, la suite seulement
    const erste = await als("master", () => q("select key from public.app_state_praefix_marken($1, $2::text[], null, 2)", [P, [R]]));
    const rest = await als("master", () => q("select key from public.app_state_praefix_marken($1, $2::text[], $3, 20000)", [P, [R], erste[1].key]));
    expect([...erste, ...rest].map((z) => z.key)).toEqual(rpc.map((z) => z.key));
  });

  it("③ anon n'appelle pas la RPC, ne lit pas les marques ; personne ne les écrit", async () => {
    await db.exec("set role anon");
    try {
      await expect(q("select * from public.app_state_praefix_marken('state:', array['x'])")).rejects.toThrow(/permission/);
      await expect(q("select * from public.eventlog_archiv_marken")).rejects.toThrow(/permission/);
    } finally { await db.exec("reset role"); }
    await als("master", async () => {
      await expect(q("insert into public.eventlog_archiv_marken values ('state:eventlog_archiv_x', 'y')")).rejects.toThrow(/permission|row-level/);
    });
  });
});

describe("R3.2 · le client (fin de src/supabase.js)", () => {
  const SUPA = fs.readFileSync("src/supabase.js", "utf8");
  const block = SUPA.slice(SUPA.indexOf("const praefixMitRegex"));
  function mitRpc(antwort) {
    const aufrufe = [];
    const S = { PRAEFIX_MAX: 20000, SEITE_MIN: 1000, SEITEN_MAX: 50 };
    S.getPraefixMit = async (p, j) => ({ zeilen: [{ key: p + "_regex", value: "[]" }], abgeschnitten: false, ueber: j });
    const supabase = { rpc: async (name, args) => { aufrufe.push({ name, args }); return antwort(args); } };
    new Function("supabase", "mitStatus", "SUPABASE_SPEICHER", "fehlerZaehlerSenderSetzen", block)(supabase, (e) => e, S, () => {}); // 30.11 : la fin de supabase.js branche aussi le compteur (fehler-zaehler)
    return { S, aufrufe };
  }
  it("④ appelle app_state_praefix_marken avec les jetons", async () => {
    const { S, aufrufe } = mitRpc(() => ({ data: [{ key: P + "_tag_a", value: "[]" }, { key: "autre", value: "[]" }], error: null, status: 200 }));
    const r = await S.getPraefixMit(P, [R, "e-1", R]);
    expect(aufrufe).toEqual([{ name: "app_state_praefix_marken", args: { p_praefix: P, p_jetons: [R, "e-1"], p_nach: null, p_limit: 20000 } }]);
    expect(r).toEqual({ zeilen: [{ key: P + "_tag_a", value: "[]" }], abgeschnitten: false });
  });
  it("④ RPC absente (PGRST202) → la regex d'avant ; jeton illisible → la regex d'avant (qui lève)", async () => {
    const { S } = mitRpc(() => ({ data: null, error: { code: "PGRST202" }, status: 404 }));
    expect((await S.getPraefixMit(P, [R])).zeilen[0].key).toBe(P + "_regex");
    const { S: S2, aufrufe } = mitRpc(() => ({ data: [], error: null, status: 200 }));
    expect((await S2.getPraefixMit(P, ["a.b"])).ueber).toEqual(["a.b"]);
    expect(aufrufe).toEqual([]);
  });
  it("④ pages pleines : reprend après la dernière clé ; une autre erreur remonte", async () => {
    const seite = (von) => Array.from({ length: 1000 }, (_, i) => ({ key: `${P}_tag_${String(von + i).padStart(5, "0")}`, value: "[]" }));
    const { S, aufrufe } = mitRpc((a) => ({ data: a.p_nach ? seite(1000).slice(0, 10) : seite(0), error: null, status: 200 }));
    const r = await S.getPraefixMit(P, [R]);
    expect(r.zeilen.length).toBe(1010);
    expect(aufrufe[1].args.p_nach).toBe(`${P}_tag_00999`);
    const { S: S3 } = mitRpc(() => ({ data: null, error: { code: "57014", message: "timeout" }, status: 500 }));
    await expect(S3.getPraefixMit(P, [R])).rejects.toMatchObject({ code: "57014" });
  });
});
