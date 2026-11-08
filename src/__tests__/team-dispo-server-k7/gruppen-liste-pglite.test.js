// ============================================================
//  08.11.2026 · LAUF 4 · B.k7-s — lot y6dp (A), point f — 20261108260950 :
//  la ligne de liste d'un groupe Team (team_gruppen_meine), sous un vrai
//  Postgres (PGlite), monde team-t2k.
//  ① letzte.wer (« Tom ») et letzte.mein
//  ② ungelesen : messages d'autrui, non retirés, après mon repère ; offen inchangé (confirmations)
//  ③ team_gruppe_gelesen_setzen : membre seulement ; le repère n'avance que ; un nouveau
//    membre ne voit pas l'histoire comme non lue
//  ④ table fermée, classe betrieb ; anon jamais
//  Mutants à la fin (chacun tué). Rouge sans 260950. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import fs from "node:fs";
import path from "node:path";
import { migrationsListe, spielen, MIG } from "../bugs947/l15/_pglite-dekor.js";

export const LISTE = "20261108260950_team_gruppen_liste.sql";
const id = (n) => KONTEN[n].sub;
let db, g, h;   // h = groupe de Tom avec Anna seule (Eva n'y est pas)
const rpc = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));
const zeile = async (wer, sql, p) => (await rpc(wer, sql, p)).rows[0];
const meine = async (wer) => (await zeile(wer, "select public.team_gruppen_meine() r")).r.gruppen.find((x) => x.id === g);
const senden = (wer, mid, text, best = false) => rpc(wer, "select public.team_gruppe_senden($1, $2, $3, $4)", [g, mid, text, best]);
const gelesen = (wer) => rpc(wer, "select public.team_gruppe_gelesen_setzen($1) r", [g]).then((x) => x.rows[0].r, (e) => e.code);

beforeAll(async () => {
  expect(migrationsListe()).toContain(LISTE);
  db = await weltAufbauen();
  g = (await zeile("tom", "select public.team_gruppe_anlegen('Kolonne Nord', 'unterweisung', $1) r", [[id("eva"), id("anna")]])).r;
  h = (await zeile("tom", "select public.team_gruppe_anlegen('Kolonne Süd', 'allgemein', $1) r", [[id("anna")]])).r;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("groupes Team · la ligne de liste", () => {
  it("① letzte.wer et letzte.mein", async () => {
    await senden("tom", "tom_li_0001", "Morgen 6 Uhr Tor 2");
    expect((await meine("anna")).letzte).toMatchObject({ text: "Morgen 6 Uhr Tor 2", wer: "Tom Leiter", mein: false });
    expect((await meine("tom")).letzte).toMatchObject({ wer: "Tom Leiter", mein: true });
  });

  it("② ungelesen ≠ offen : deux d'autrui, puis une confirmation ; le mien ne compte pas", async () => {
    await senden("eva", "eva_li_0001", "Material ist da");
    await senden("tom", "tom_li_0002", "Bitte bestätigen", true);
    await senden("anna", "anna_li_001", "Ok");
    const a = await meine("anna");
    expect(a.ungelesen).toBe(3);
    expect(a.offen).toBe(1);
    expect((await meine("tom")).ungelesen).toBe(2);           // Eva + Anna
  });

  it("③ le repère : lu → 0 ; un nouveau message → 1 ; retiré → ne compte pas ; ne recule jamais", async () => {
    const t1 = await gelesen("anna");
    expect(t1 instanceof Date).toBe(true);
    expect((await meine("anna")).ungelesen).toBe(0);
    expect((await meine("anna")).offen).toBe(1);               // la confirmation reste due
    await senden("eva", "eva_li_0002", "Noch was");
    expect((await meine("anna")).ungelesen).toBe(1);
    await rpc("eva", "select public.team_gruppe_zurueckziehen($1)", ["eva_li_0002"]).catch(() => null);
    const retire = (await eins(db, "select zurueckgezogen is not null z from public.team_gruppen_nachrichten where id = 'eva_li_0002'")).z;
    expect((await meine("anna")).ungelesen).toBe(retire ? 0 : 1);
    await db.query("update public.team_gruppen_gelesen set bis = bis + interval '1 hour' where profil = $1", [id("anna")]);
    const vorne = (await eins(db, "select bis from public.team_gruppen_gelesen where profil = $1", [id("anna")])).bis;
    await gelesen("anna");
    expect((await eins(db, "select bis from public.team_gruppen_gelesen where profil = $1", [id("anna")])).bis).toEqual(vorne);
  });

  it("③ membre seulement ; un nouveau membre ne voit pas l'histoire comme non lue", async () => {
    for (const n of ["ben", "alt", "probe", "cem"]) expect(await gelesen(n), n).toBe("42501");
    await rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, $2)", [g, [id("ben")]]);
    expect((await meine("ben")).ungelesen).toBe(0);
    await senden("tom", "tom_li_0003", "Willkommen Ben");
    expect((await meine("ben")).ungelesen).toBe(1);
  });

  it("③ membre revenu avec un ancien repère : les messages de son absence ne comptent pas (remarque C 9p9o)", async () => {
    await gelesen("ben");                                                     // repère ancien
    expect((await meine("ben")).ungelesen).toBe(0);
    await rpc("ben", "select public.team_gruppe_verlassen($1)", [g]);
    await senden("tom", "tom_li_0004", "Während Ben weg ist (1)");
    await senden("eva", "eva_li_0003", "Während Ben weg ist (2)");
    await rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, $2)", [g, [id("ben")]]);   // seit = maintenant
    expect((await meine("ben")).ungelesen).toBe(0);
    await senden("tom", "tom_li_0005", "Wieder da");
    expect((await meine("ben")).ungelesen).toBe(1);
  });

  it("④ f-table-grant : la migration retire tout droit de table à authenticated (rejouée après les droits par défaut de Supabase)", async () => {
    // Le décor (supabaseTischrechte) rend les droits par défaut APRÈS les migrations ; en prod ils sont posés AVANT
    // (default privileges). On rejoue donc la migration après eux : c'est l'ordre de la prod.
    await spielen(db, LISTE);
    expect((await eins(db, "select has_table_privilege('authenticated', 'public.team_gruppen_gelesen', 'select, insert, update, delete') a")).a).toBe(false);
    expect((await eins(db, "select has_table_privilege('anon', 'public.team_gruppen_gelesen', 'select, insert, update, delete') a")).a).toBe(false);
  });

  it("④ table fermée, classe betrieb ; anon jamais", async () => {
    const r = await eins(db, "select c.relrowsecurity rls, (select count(*) from pg_policy p where p.polrelid = c.oid)::int pol from pg_class c where c.oid = 'public.team_gruppen_gelesen'::regclass");
    expect(r).toEqual({ rls: true, pol: 0 });
    // comme team-gruppen ① : RLS sans policy = rien de lisible en direct, même avec un droit de table.
    for (const wer of [null, "anna"]) {
      const n = await rpc(wer, "select count(*)::int n from public.team_gruppen_gelesen").then((x) => x.rows[0].n, (e) => e.code);
      expect([0, "42501"]).toContain(n);
    }
    expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'team_gruppen_gelesen'")).klasse).toBe("betrieb");
    expect(await eins(db, `select has_function_privilege('anon', 'public.team_gruppe_gelesen_setzen(uuid)', 'execute') n,
      has_function_privilege('authenticated', 'public.team_gruppe_gelesen_setzen(uuid)', 'execute') a`)).toEqual({ n: false, a: true });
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

describe("mutants (chacun tué)", () => {
  it("F4 coalesce au lieu de greatest : le membre revenu compte les messages de son absence", async () => {
    const r = await mutant("public.team_gruppen_meine()", "and n.am > greatest((select l.bis", "and n.am > coalesce((select l.bis",
      "ben", "select public.team_gruppen_meine() r");
    expect(r.gruppen.find((x) => x.id === g).ungelesen).toBe(3);
  });
  it("F5 un « grant select … to authenticated » dans la migration : le droit de table revient", async () => {
    const sql = fs.readFileSync(path.join(MIG, LISTE), "utf8");
    const alt = "revoke all on public.team_gruppen_gelesen from public, anon, authenticated;";
    expect(sql).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(sql.replace(alt, alt + "\ngrant select on public.team_gruppen_gelesen to authenticated;"));
      expect((await eins(db, "select has_table_privilege('authenticated', 'public.team_gruppen_gelesen', 'select, insert, update, delete') a")).a).toBe(true);
    } finally { await db.exec("rollback"); }
  });
  it("F1 sans la porte de membre : Eva pose un repère dans un groupe dont elle n'est pas membre", async () => {
    expect(await rpc("eva", "select public.team_gruppe_gelesen_setzen($1)", [h]).then(() => "ok", (e) => e.code)).toBe("42501");
    const r = await mutant("public.team_gruppe_gelesen_setzen(uuid)", "if ich is null or not public.team_gruppe_mitglied(p_gruppe, ich) then", "if ich is null then",
      "eva", "select public.team_gruppe_gelesen_setzen($1) r", [h]);
    expect(r instanceof Date).toBe(true);
  });
  it("F2 sans « d'autrui » : mon propre message me compte comme non lu", async () => {
    const r = await mutant("public.team_gruppen_meine()", "and n.von is distinct from ich\n                                and n.am >", "and n.am >",
      "tom", "select public.team_gruppen_meine() r");
    const avant = (await meine("tom")).ungelesen;
    expect(r.gruppen.find((x) => x.id === g).ungelesen).toBeGreaterThan(avant);
  });
  it("F3 le repère qui recule : un rejeu ramène bis en arrière", async () => {
    await db.query("update public.team_gruppen_gelesen set bis = bis + interval '1 hour' where profil = $1", [id("eva")]).catch(() => null);
    await gelesen("eva");
    await db.query("update public.team_gruppen_gelesen set bis = bis + interval '1 hour' where profil = $1", [id("eva")]);
    const vorne = (await eins(db, "select bis from public.team_gruppen_gelesen where profil = $1", [id("eva")])).bis;
    const r = await mutant("public.team_gruppe_gelesen_setzen(uuid)", "set bis = greatest(public.team_gruppen_gelesen.bis, excluded.bis)", "set bis = excluded.bis",
      "eva", "select public.team_gruppe_gelesen_setzen($1) r", [g]);
    expect(new Date(r).getTime()).toBeLessThan(new Date(vorne).getTime());
  });
});
