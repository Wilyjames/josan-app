// ============================================================
//  TAGESBERICHT · G1 — audit lot G (28.11.2026) : la Leitung qui PORTE elle-même une fonction (20261128160000).
//  Monde : toutes les migrations avec les droits de PRODUCTION (m2-s-droits/_welt.js), SANS 20261128160000 pour
//  mesurer avant, puis la migration jouée. Données INVENTÉES, rôles seulement.
//   AVANT (rouge) : un Administrator (master, sonder.vollzugriff = leitung) titulaire de « Buch » lit dans son bloc
//     « Aufträge » (tagesbericht_auftraege_lesen) l'Auftrag de « Post », sans `als` comme le sien : le bloc ne peut pas
//     les distinguer, et « Übernehmen » sur celui de « Post » refuse (42501).
//   APRÈS : la branche leitung pose `als` (règle ⑥) sur les SIENS seulement, `von_mir` dans l'empfang ; tout le reste
//     de la forme leitung est celle d'hier (mêmes Aufträge, mêmes clés, Abteilungen) ; un compte bureau : à l'octet.
//   Client : AuftraegeBlock ne montre que les Aufträge où `als` est posé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const D = vi.hoisted(() => ({ laden: null }));
vi.mock("../auftragDienst.js", () => ({ auftraegeLaden: (...a) => D.laden(...a), auftragQuittieren: async () => ({}) }));

const MIG = "20261128160000_tagesbericht_auftrag_leitung_eigene.sql";
const uid = (i) => `00000000-0000-4000-8000-0000112816${String(i).padStart(2, "0")}`;
const K = {
  gf:    { sub: uid(1), drole: "chefin" },
  admin: { sub: uid(2), drole: "master" },
  dora:  { sub: uid(4), drole: "verwaltung" },
  egon:  { sub: uid(5), drole: "material" },
};
const FRIST = new Date(Date.now() + 10 * 86_400_000).toISOString();
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const eins = async (s, p) => (await q(s, p))[0];
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const rpc = (wer, s, p) => als(wer, () => eins(s, p)).then((r) => r && r.r);
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code; } };
const lesen = (wer) => rpc(wer, "select public.tagesbericht_auftraege_lesen(null) r");
const ohne = (r, ...weg) => ({ ...r, auftraege: r.auftraege.map((a) => { const x = { ...a }; for (const k of weg) delete x[k]; if (x.empfang) { x.empfang = { ...x.empfang }; delete x.empfang.von_mir; } return x; }) });

let vorher;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  for (const [n, k] of Object.entries(K)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${n}@g-leitung.test`]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, `${n}@g-leitung.test`, k.drole, n]);
  }
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:auftrag": "an" })]);
  await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e18_01'");
  await q(`insert into public.tagesbericht_funktionen (id, name, position, geteilt) values ('buch', 'Buch', 1, false), ('post', 'Post', 2, false)`);
  const z = (i, wer, f, art, rang = null) => q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang)
    values ($1, $2, $3, $4, '2026-01-01', $5)`, [uid(20 + i), K[wer].sub, f, art, rang]);
  await z(1, "admin", "buch", "haupt");
  await z(3, "dora", "post", "haupt"); await z(4, "egon", "post", "vertretung", 1);
  expect((await eins("select public.tagesbericht_schreibt($1) s", [K.admin.sub])).s, "l'Administrator écrit son Tagesbericht").toBe(true);
  await rpc("gf", "select public.tagesbericht_auftrag_abteilung_setzen('buch', 'master') r");
  await rpc("gf", "select public.tagesbericht_auftrag_abteilung_setzen('post', 'verwaltung') r");
  await rpc("gf", "select public.tagesbericht_auftrag_anlegen('tba-gleitung-buch', 'buch', $1::timestamptz) r", [FRIST]);
  await rpc("gf", "select public.tagesbericht_auftrag_anlegen('tba-gleitung-post', 'post', $1::timestamptz) r", [FRIST]);
  vorher = { admin: await lesen("admin"), gf: await lesen("gf"), dora: await lesen("dora"), egon: await lesen("egon") };
}, 900_000);
afterAll(async () => { await db?.close?.(); });

describe("G1 · la Leitung qui porte une fonction (20261128160000)", () => {
  it("AVANT (rouge) : l'Administrator reçoit l'Auftrag d'une autre fonction, indiscernable du sien ; Übernehmen y refuse (42501)", async () => {
    const ids = vorher.admin.auftraege.map((a) => a.id);
    expect(ids).toEqual(["tba-gleitung-buch", "tba-gleitung-post"]);
    expect(vorher.admin.auftraege.map((a) => a.als)).toEqual([null, null]);
    expect(await code(rpc("admin", "select public.tagesbericht_auftrag_uebernehmen('tba-gleitung-post') r"))).toBe("42501");
  });

  it("APRÈS : `als` sur le sien seulement ; Übernehmen du sien passe, `von_mir` dans l'empfang ; le reste de la forme leitung inchangé", async () => {
    await spielen(db, MIG);
    await spielen(db, MIG);   // rejouable
    const a = await lesen("admin");
    expect(a.auftraege.map((x) => [x.id, x.als])).toEqual([["tba-gleitung-buch", "haupt"], ["tba-gleitung-post", null]]);
    expect(ohne(a, "als")).toEqual(ohne(vorher.admin, "als"));
    // la GF ne porte rien : sa forme est celle d'hier, à l'octet
    expect(await lesen("gf")).toEqual(vorher.gf);
    // les comptes bureau : à l'octet
    expect(await lesen("dora")).toEqual(vorher.dora);
    expect(await lesen("egon")).toEqual(vorher.egon);
    expect((await rpc("admin", "select public.tagesbericht_auftrag_uebernehmen('tba-gleitung-buch') r")).als).toBe("haupt");
    const b = (await lesen("admin")).auftraege.find((x) => x.id === "tba-gleitung-buch");
    expect(b.empfang).toMatchObject({ art: "haupt", grund: "haupt", profil_id: K.admin.sub, von_mir: true });
    const g = (await lesen("gf")).auftraege.find((x) => x.id === "tba-gleitung-buch");
    expect(g.empfang).toMatchObject({ profil_id: K.admin.sub, von_mir: false });
    expect(g.als).toBeNull();
  });

  it("droits identiques : EXECUTE à authenticated et service_role, jamais anon ni public ; SECURITY DEFINER, search_path vide", async () => {
    const r = await eins(`select p.prosecdef d, p.proconfig c,
        has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr,
        has_function_privilege('anon', p.oid, 'execute') an from pg_proc p where p.oid = 'public.tagesbericht_auftraege_lesen(date)'::regprocedure`);
    expect(r).toMatchObject({ d: true, au: true, sr: true, an: false });
    expect(r.c).toContain('search_path=""');
  });
});

describe("G1 · AuftraegeBlock ne montre que les Aufträge où `als` est posé", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: AuftraegeBlock } = await import("../components/AuftraegeBlock.jsx");
  const { berlinTag } = await import("../../../lib/dates.js");
  const HEUTE = berlinTag(new Date());
  const A = { funktion: "Buch", frist: FRIST, ohne_quittung: false, empfang: null, titel: "T", zustand: "offen" };
  it("forme leitung : seul celui de l'Administrator, avec son « Übernehmen » ; aucun : rien n'est rendu", async () => {
    zuruecksetzen();
    D.laden = async () => ({ datum: HEUTE, auftraege: [{ ...A, id: "tba-gleitung-buch", als: "haupt" }, { ...A, id: "tba-gleitung-post", funktion: "Post", als: null }], abteilungen: [] });
    const b = await rendern(<AuftraegeBlock datum={HEUTE} heute={HEUTE} />, R);
    expect(finden(b, "data-auftrag", "tba-gleitung-buch")).toHaveLength(1);
    expect(finden(b, "data-auftrag", "tba-gleitung-post")).toHaveLength(0);
    zuruecksetzen();
    D.laden = async () => ({ datum: HEUTE, auftraege: [{ ...A, id: "tba-gleitung-post", als: null }], abteilungen: [] });
    expect(await rendern(<AuftraegeBlock datum={HEUTE} heute={HEUTE} />, R)).toBeNull();
  });
});
