// ============================================================
//  08.11.2026 · LAUF 4 · B.ks2 — lot komm-serveur-2 (A jin9, B5) — 20261108270200 :
//  Markierte Nachrichten, sous un vrai Postgres (PGlite), monde team-t2k.
//  ① marquer (groupe, Alle, Dispo-Gruppe) ; lister ; retirer ; re-marquer ; idempotent
//  ② chacun ne voit que les siennes (RPC ET lecture directe de la table, RLS)
//  ③ on ne marque que ce qu'on peut lire ; un message devenu illisible ou retiré ne se
//    montre plus (verfuegbar:false) ; aucun DELETE, aucune écriture de table
//  Mutants à la fin (chacun tué). Rouge sans 270200 (KS2_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen, MIG } from "../bugs947/l15/_pglite-dekor.js";
import { MARKIERT } from "../team-dispo-server-k7/_vertrag.js";

export const MARK = "20261108270200_team_markierte_nachrichten.sql";
const ROT = process.env.KS2_ROT === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const mark = (wer, q, mid) => r1(wer, "select public.team_nachricht_markieren($1, $2) r", [q, mid]);
const ent = (wer, q, mid) => r1(wer, "select public.team_nachricht_entmarkieren($1, $2) r", [q, mid]);
const liste = (wer) => r1(wer, "select public.team_markierte_lesen() r");

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MARK);
  // en contre-preuve, le delta DM (270400) part avec 270200 : il en dépend (ALTER de team_markierungen)
  db = await weltAufbauen({ ohne: ROT ? [MARK, "20261108270400_team_markierte_dm.sql"] : [] });
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Kolonne Nord', 'allgemein', $1) r", [[id("anna")]]))).rows[0].r;
  await db.query("insert into public.team_gruppen_nachrichten (id, gruppe, von, text) values ('grp_000001', $1, $2, 'Morgen 6 Uhr Tor 2'), ('grp_000002', $1, $3, 'Material ist da')", [g, id("tom"), id("anna")]);
  await db.query("insert into public.team_alle_nachrichten (id, von, text) values ('alle_0001', $1, 'Betriebsversammlung Freitag')", [id("eva")]);
  await db.query("insert into public.dispo_gruppe_nachrichten (id, von, inhalt) values ('dg_00001', $1, '{\"text\": \"Nur fürs Büro\"}')", [id("eva")]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① marquer, lister, retirer", () => {
  it("Anna marque un message de groupe et un d'Alle ; la liste suit le contrat, la plus récente d'abord", async () => {
    const a = await mark("anna", "gruppe", "grp_000001");
    expect(Object.keys(a).sort()).toEqual(MARKIERT.MARKIEREN);
    expect(a).toMatchObject({ quelle: "gruppe", id: "grp_000001", markiert: true });
    await mark("anna", "alle", "alle_0001");
    const l = await liste("anna");
    expect(l.map((x) => x.id)).toEqual(["alle_0001", "grp_000001"]);
    expect(Object.keys(l[0]).sort()).toEqual(MARKIERT.ZEILE);
    expect(Object.keys(l[1].nachricht).sort()).toEqual(MARKIERT.NACHRICHT);
    expect(l[1]).toMatchObject({ verfuegbar: true, nachricht: { text: "Morgen 6 Uhr Tor 2", wer: "Tom Leiter", ort: { gruppe: g, name: "Kolonne Nord" } } });
    expect(l[0].nachricht).toMatchObject({ text: "Betriebsversammlung Freitag", ort: null });
  });
  it("re-marquer : rien ne double ; retirer : hors liste ; retirer deux fois : idempotent ; re-marquer : de retour", async () => {
    const a = await mark("anna", "gruppe", "grp_000001");
    expect(a.markiert).toBe(true);
    expect((await eins(db, "select count(*)::int n from public.team_markierungen where profil = $1", [id("anna")])).n).toBe(2);
    expect(await ent("anna", "gruppe", "grp_000001")).toEqual({ quelle: "gruppe", id: "grp_000001", markiert: false });
    expect(await ent("anna", "gruppe", "grp_000001")).toEqual({ quelle: "gruppe", id: "grp_000001", markiert: false });
    expect((await liste("anna")).map((x) => x.id)).toEqual(["alle_0001"]);
    expect((await eins(db, "select count(*)::int n from public.team_markierungen where profil = $1", [id("anna")])).n).toBe(2);  // archivée, pas effacée
    await mark("anna", "gruppe", "grp_000001");
    expect((await liste("anna")).map((x) => x.id)).toEqual(["grp_000001", "alle_0001"]);
  });
  it("Eva (Dispo) marque dans la Dispo-Gruppe", async () => {
    expect((await mark("eva", "dispo_gruppe", "dg_00001")).markiert).toBe(true);
    expect((await liste("eva"))[0].nachricht).toMatchObject({ text: "Nur fürs Büro" });
  });
});

describe("② chacun ne voit que les siennes", () => {
  it("par la RPC : Tom ne voit ni celles d'Anna ni celles d'Eva", async () => {
    expect(await liste("tom")).toEqual([]);
    expect((await liste("eva")).map((x) => x.id)).toEqual(["dg_00001"]);
  });
  it("par la table (RLS) : chacun lit ses lignes seulement ; personne n'écrit ni n'efface en direct", async () => {
    const roh = (wer) => als(db, wer, () => db.query("select profil from public.team_markierungen")).then((x) => x.rows.map((r) => r.profil), (e) => e.code);
    expect(new Set(await roh("anna"))).toEqual(new Set([id("anna")]));
    expect(await roh("tom")).toEqual([]);
    expect(await roh(null)).toBe("42501");
    for (const sql of ["delete from public.team_markierungen", "update public.team_markierungen set entfernt_am = null",
      `insert into public.team_markierungen (profil, quelle, nachricht_id) values ('${id("tom")}', 'alle', 'alle_0001')`]) {
      // le décor rend les droits par défaut APRÈS les migrations : refus (42501) ou zéro ligne touchée (RLS sans policy d'écriture)
      const r = await als(db, "anna", () => db.query(sql)).then((x) => x.affectedRows ?? 0, (e) => e.code);
      expect([0, "42501"], sql).toContain(r);
    }
    expect((await eins(db, "select count(*)::int n, count(entfernt_am)::int e from public.team_markierungen")).n).toBe(3);
  });
  it("droits : rejouée après les droits par défaut, seul SELECT reste à authenticated ; anon rien ; classe betrieb", async () => {
    if (!ROT) await spielen(db, MARK);
    const d = await eins(db, `select has_table_privilege('authenticated', 'public.team_markierungen', 'select') s,
      has_table_privilege('authenticated', 'public.team_markierungen', 'insert, update, delete') w,
      has_table_privilege('anon', 'public.team_markierungen', 'select, insert, update, delete') a`);
    expect(d).toEqual({ s: true, w: false, a: false });
    expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'team_markierungen'")).klasse).toBe("betrieb");
    expect((await eins(db, "select has_function_privilege('authenticated', 'public.team_markierung_lesbar(text, text, uuid)', 'execute') a")).a).toBe(false);
    for (const f of MARKIERT.RPC) {
      expect(await eins(db, `select has_function_privilege('anon', 'public.${f}', 'execute') n, has_function_privilege('authenticated', 'public.${f}', 'execute') a`), f)
        .toEqual({ n: false, a: true });
    }
  });
});

describe("③ on ne marque que ce qu'on lit", () => {
  it("refus : Ben hors du groupe, Anna dans la Dispo-Gruppe, message inconnu (même code), quelle inconnue, Testkonto, inactif, anon", async () => {
    expect(await mark("ben", "gruppe", "grp_000001")).toBe("22023");
    expect(await mark("anna", "dispo_gruppe", "dg_00001")).toBe("22023");
    expect(await mark("anna", "gruppe", "grp_inconnu")).toBe("22023");
    expect(await mark("anna", "dm", "grp_000001")).toBe("22023");
    for (const n of ["probe", "cem", "alt", null]) expect(await mark(n, "alle", "alle_0001"), String(n)).toBe("42501");
    expect(await liste("cem")).toBe("42501");
  });
  it("un message retiré, ou un groupe quitté : la marque reste, le message ne se montre plus", async () => {
    await mark("anna", "gruppe", "grp_000002");
    await db.query("update public.team_alle_nachrichten set zurueckgezogen_am = now() where id = 'alle_0001'");
    await als(db, "anna", () => db.query("select public.team_gruppe_verlassen($1)", [g]));
    const l = await liste("anna");
    expect(l.map((x) => [x.id, x.verfuegbar, x.nachricht])).toEqual([["grp_000002", false, null], ["grp_000001", false, null], ["alle_0001", false, null]]);
    expect(await mark("anna", "gruppe", "grp_000002")).toBe("22023");                   // plus lisible : plus de marque neuve
  });
});

describe("③bis démarquer ne touche que la sienne (C.aud-droits 3sig, M-entm-autre)", () => {
  it("Tom et Anna marquent le même message ; Tom démarque ; la marque d'Anna reste", async () => {
    expect((await mark("tom", "gruppe", "grp_000001")).markiert).toBe(true);
    const anna = () => eins(db, "select entfernt_am from public.team_markierungen where profil = $1 and quelle = 'gruppe' and nachricht_id = 'grp_000001'", [id("anna")]);
    expect((await anna()).entfernt_am).toBeNull();
    expect((await ent("tom", "gruppe", "grp_000001")).markiert).toBe(false);
    expect((await anna()).entfernt_am).toBeNull();
    expect((await eins(db, "select entfernt_am is not null e from public.team_markierungen where profil = $1 and nachricht_id = 'grp_000001'", [id("tom")])).e).toBe(true);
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
const LESBAR = "public.team_markierung_lesbar(text, text, uuid)";

describe("mutants (chacun tué)", () => {
  it("M-entm-autre sans « profil = ich » dans l'UPDATE : démarquer chez Tom retire aussi la marque d'Anna", async () => {
    const def = (await eins(db, "select pg_get_functiondef('public.team_nachricht_entmarkieren(text, text)'::regprocedure) as d")).d;
    const alt = "where profil = ich and quelle = p_quelle";
    expect(def).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(def.replace(alt, "where quelle = p_quelle"));
      await db.query("update public.team_markierungen set entfernt_am = null where profil = $1 and nachricht_id = 'grp_000001'", [id("tom")]);
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id("tom"), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      await db.query("select public.team_nachricht_entmarkieren('gruppe', 'grp_000001')");
      await db.exec("reset role");
      const e = (await db.query("select entfernt_am from public.team_markierungen where profil = $1 and nachricht_id = 'grp_000001'", [id("anna")])).rows[0].entfernt_am;
      expect(e).not.toBeNull();
    } finally { await db.exec("rollback"); }
  });
  it("M1 sans la porte de membre du groupe : Ben marque un message d'un groupe qui n'est pas le sien", async () => {
    const r = await mutant(LESBAR, "and public.team_gruppe_mitglied(n.gruppe, p_profil)", "",
      "ben", "select public.team_nachricht_markieren('gruppe', 'grp_000001') r");
    expect(r.markiert).toBe(true);
  });
  it("M2 sans la porte Dispo-Gruppe : Anna (MA) marque — et lit — un message du bureau", async () => {
    const r = await mutant(LESBAR, "if not public.dispo_gruppe_mitglied(p_profil) then return null; end if;", "",
      "anna", "select public.team_nachricht_markieren('dispo_gruppe', 'dg_00001') r");
    expect(r.markiert).toBe(true);
  });
  it("M3 la liste sans « m.profil = ich » : Tom voit les marques d'Anna et d'Eva", async () => {
    const r = await mutant("public.team_markierte_lesen()", "where m.profil = ich and m.entfernt_am is null", "where m.entfernt_am is null",
      "tom", "select public.team_markierte_lesen() r");
    expect(r.length).toBeGreaterThan(0);
  });
  it("M4 sans le filtre « retiré » : le texte d'un message retiré reste lisible dans la liste", async () => {
    const r = await mutant(LESBAR, "from public.team_alle_nachrichten n where n.id = p_id and n.zurueckgezogen_am is null",
      "from public.team_alle_nachrichten n where n.id = p_id", "anna", "select public.team_markierte_lesen() r");
    expect(r.find((x) => x.id === "alle_0001").nachricht.text).toBe("Betriebsversammlung Freitag");
  });
  it("M5 la marque retirée encore listée (filtre entfernt_am)", async () => {
    await ent("eva", "dispo_gruppe", "dg_00001");
    expect(await liste("eva")).toEqual([]);
    const r = await mutant("public.team_markierte_lesen()", "where m.profil = ich and m.entfernt_am is null", "where m.profil = ich",
      "eva", "select public.team_markierte_lesen() r");
    expect(r.length).toBe(1);
  });
  it("M6 la policy sans « profil = auth.uid() » : la lecture directe montre les marques d'autrui", async () => {
    const sql = fs.readFileSync(path.join(MIG, MARK), "utf8");
    const alt = "using (profil = (select auth.uid()));";
    expect(sql).toContain(alt);
    await db.exec("begin");
    try {
      await db.exec(sql.replace(alt, "using (true);"));
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id("tom"), role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const n = (await db.query("select count(*)::int n from public.team_markierungen")).rows[0].n;
      await db.exec("reset role");
      expect(n).toBeGreaterThan(0);
    } finally { await db.exec("rollback"); }
  });
});
