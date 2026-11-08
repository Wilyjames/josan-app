// ============================================================
//  08.11.2026 · LAUF 4 · B.ks2 — lot komm-serveur-2 (A jin9, B10) — 20261108270300 :
//  « dringend non lu » par groupe Team, sous un vrai Postgres (PGlite), monde team-t2k.
//  ① dringend_ungelesen : d'autrui, non retirés, après mon repère et mon entrée, dringend
//  ② team_gruppe_dringend_senden : Verwalter seul ; idempotent ; team_gruppe_senden inchangée
//  ③ contrat : on AJOUTE un champ, on n'en retire aucun (meine ET lesen)
//  Mutants à la fin (chacun tué). Rouge sans 270300 (KS2_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import * as V from "../team-dispo-server-k7/_vertrag.js";

export const DRINGEND = "20261108270300_team_gruppen_dringend.sql";
const ROT = process.env.KS2_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const meine = async (wer) => (await r1(wer, "select public.team_gruppen_meine() r")).gruppen.find((x) => x.id === g);
const dringend = (wer, mid, text = "Sofort Tor 2 sperren") =>
  r1(wer, "select public.team_gruppe_dringend_senden($1, $2, $3) r", [g, mid, text]).then((x) => (x === null || x === "" ? "ok" : x));
const normal = (wer, mid, text = "Normale Info") => r1(wer, "select public.team_gruppe_senden($1, $2, $3) r", [g, mid, text]).then((x) => (x === null || x === "" ? "ok" : x));
const keys = (o) => Object.keys(o).sort();

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(DRINGEND);
  db = await weltAufbauen({ ohne: ROT ? [DRINGEND] : [] });
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Einsatzleitung Nord', 'allgemein', $1) r", [[id("anna"), id("ben")]]))).rows[0].r;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① dringend_ungelesen", () => {
  it("zéro au départ ; un dringend du Verwalter : 1 chez Anna, compté AUSSI dans ungelesen ; pas chez Tom (le sien)", async () => {
    expect((await meine("anna")).dringend_ungelesen).toBe(0);
    expect(await dringend("tom", "dr_000001")).toBe("ok");
    await normal("ben", "nm_000001");
    const a = await meine("anna");
    expect([a.dringend_ungelesen, a.ungelesen]).toEqual([1, 2]);
    expect((await meine("tom")).dringend_ungelesen).toBe(0);
  });
  it("lu → 0 ; un nouveau dringend → 1 ; retiré → ne compte plus", async () => {
    await als(db, "anna", () => db.query("select public.team_gruppe_gelesen_setzen($1)", [g]));
    expect((await meine("anna")).dringend_ungelesen).toBe(0);
    await dringend("tom", "dr_000002");
    expect((await meine("anna")).dringend_ungelesen).toBe(1);
    await als(db, "tom", () => db.query("select public.team_gruppe_zurueckziehen('dr_000002')"));
    expect((await meine("anna")).dringend_ungelesen).toBe(0);
  });
  it("un membre entré après : les dringend d'avant ne comptent pas", async () => {
    await dringend("tom", "dr_000003");
    await als(db, "tom", () => db.query("select public.team_gruppe_mitglieder_setzen($1, $2)", [g, [id("eva")]]));
    expect((await meine("eva")).dringend_ungelesen).toBe(0);
    expect((await meine("anna")).dringend_ungelesen).toBe(1);
  });
});

describe("② team_gruppe_dringend_senden", () => {
  it("Verwalter seul : Anna (membre) 42501, Cem (inactif) 42501, anon 42501 ; texte vide 22023", async () => {
    expect(await dringend("anna", "dr_m00001")).toBe("42501");
    expect(await dringend("cem", "dr_m00002")).toBe("42501");
    expect(await dringend(null, "dr_m00003")).toBe("42501");
    expect(await dringend("tom", "dr_m00004", "   ")).toBe("22023");
  });
  it("rejeu de la même id : rien ; l'id d'autrui : refus ; team_gruppe_senden pose dringend = false", async () => {
    expect(await dringend("tom", "dr_000003")).toBe("ok");
    expect((await eins(db, "select count(*)::int n from public.team_gruppen_nachrichten where id = 'dr_000003'")).n).toBe(1);
    expect(await dringend("tom", "nm_000001")).toBe("42501");
    expect((await eins(db, "select dringend from public.team_gruppen_nachrichten where id = 'nm_000001'")).dringend).toBe(false);
    expect(await eins(db, `select has_function_privilege('anon', 'public.${V.GRUPPEN_DRINGEND.RPC[0]}', 'execute') n,
      has_function_privilege('authenticated', 'public.${V.GRUPPEN_DRINGEND.RPC[0]}', 'execute') a`)).toEqual({ n: false, a: true });
  });
});

describe("③ contrat : un champ de plus, aucun de moins", () => {
  it("team_gruppen_meine : la ligne = GRUPPE_ZEILE ; toutes les clés d'avant 270300 y sont", async () => {
    const z = await meine("anna");
    expect(keys(z)).toEqual([...V.GRUPPE_ZEILE]);
    for (const k of V.GRUPPE_ZEILE_VOR_270300) expect(z, k).toHaveProperty(k);
    expect(V.GRUPPE_ZEILE.filter((k) => !V.GRUPPE_ZEILE_VOR_270300.includes(k))).toEqual(["dringend_ungelesen"]);
    expect(Number.isInteger(z.dringend_ungelesen)).toBe(true);            // contrat A 98kp : integer ≥ 0, jamais un bool
    expect(z.dringend_ungelesen).toBeGreaterThanOrEqual(0);
    expect(typeof z.dringend_ungelesen).not.toBe("boolean");
  });
  it("team_gruppe_lesen : chaque message = GRUPPE_NACHRICHT ; dringend vrai/faux selon l'envoi", async () => {
    const l = await r1("anna", "select public.team_gruppe_lesen($1) r", [g]);
    for (const n of l.nachrichten) expect(keys(n), n.id).toEqual([...V.GRUPPE_NACHRICHT]);
    const by = Object.fromEntries(l.nachrichten.map((n) => [n.id, n.dringend]));
    expect(by).toMatchObject({ dr_000001: true, nm_000001: false, dr_000003: true });
  });
});

const mutant = async (fn, alt, neu, wer, sql, p) => {
  const def = (await eins(db, `select pg_get_functiondef('${fn}'::regprocedure) as d`)).d;
  expect(def).toContain(alt);
  await db.exec("begin");
  try {
    await db.exec(def.replace(alt, neu));
    await db.query("savepoint s");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id(wer), role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let r;
    try { r = (await db.query(sql, p)).rows[0].r; } catch (e) { r = e.code; await db.query("rollback to savepoint s"); }
    await db.exec("reset role");
    return r;
  } finally { await db.exec("rollback"); }
};
const MEINE = "public.team_gruppen_meine()";
const M_SQL = "select public.team_gruppen_meine() r";
const zeile = (r) => r.gruppen.find((x) => x.id === g);

describe("mutants (chacun tué)", () => {
  it("M1 sans « n.dringend » : tous les non-lus comptent comme dringend", async () => {
    await normal("ben", "nm_000002");
    expect((await meine("anna")).dringend_ungelesen).toBe(1);
    const r = await mutant(MEINE, "where n.gruppe = g.id and n.dringend and n.zurueckgezogen is null", "where n.gruppe = g.id and n.zurueckgezogen is null",
      "anna", M_SQL);
    expect(zeile(r).dringend_ungelesen).toBe(2);
  });
  it("M2 sans le repère : un dringend déjà lu compte encore", async () => {
    const def = (await eins(db, `select pg_get_functiondef('${MEINE}'::regprocedure) as d`)).d;
    const i = def.indexOf("'dringend_ungelesen'");
    const alt = def.slice(i, def.indexOf("'offen'", i));
    expect(alt).toContain("and n.am > greatest(");
    const neu = alt.replace(/\n\s*and n\.am > greatest\([^\n]*\)\),/, "),");
    expect(neu).not.toContain("greatest");
    const r = await mutant(MEINE, alt, neu, "anna", M_SQL);
    expect(zeile(r).dringend_ungelesen).toBeGreaterThan(1);
  });
  it("M3 sans « d'autrui » : Tom compte ses propres dringend", async () => {
    const r = await mutant(MEINE, "where n.gruppe = g.id and n.dringend and n.zurueckgezogen is null and n.von is distinct from ich",
      "where n.gruppe = g.id and n.dringend and n.zurueckgezogen is null", "tom", M_SQL);
    expect(zeile(r).dringend_ungelesen).toBeGreaterThan(0);
  });
  it("M4 sans la porte Verwalter : Anna envoie un dringend", async () => {
    const r = await mutant("public.team_gruppe_dringend_senden(uuid, text, text)", " or not public.team_gruppe_darf_verwalten(p_gruppe, ich)", "",
      "anna", "select public.team_gruppe_dringend_senden($1, 'dr_mu0004', 'Anna dringend') r", [g]);
    expect(r === null || r === "").toBe(true);
  });
});
