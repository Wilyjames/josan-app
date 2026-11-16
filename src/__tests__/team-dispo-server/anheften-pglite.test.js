// ============================================================
//  08.11.2026 · B.k5 · Team DISPO, part serveur — point 1 : épingler un message
//  (migration 20261108240000_team_dispo_anheften.sql), sous un vrai Postgres (PGlite).
//  ① la table ne se lit ni ne s'écrit en direct
//  ② anon, Mitarbeiter, compte désactivé, Testkonto, et un membre SANS
//     schreiben.chat_anheften (Eva, einsatzleiter) : refusés
//  ③ DM : Tom épingle un message de SA conversation ; les participants le lisent
//     (prénom, jamais l'e-mail), un tiers non ; le message d'autrui et le message
//     absent reçoivent la MÊME réponse 42501 — MUTANT ANHEFTEN_MUTANT=1
//     (vérif. « beteiligt » ôtée) : ③ tombe
//  ④ 3 épingles vivantes par conversation : un DM « to » sans toIds est la même
//     conversation ; une autre conversation a les siennes
//  ⑤ loslösen : la ligne reste (pas de DELETE) ; re-épingler en fait une neuve
//  ⑥ message retiré : son épingle ne se lit plus ni ne compte ; il ne s'épingle pas
//  ⑦ groupe Dispo : épingler, lire, limite de 3, retrait
//  ⑧ le droit : catalogue, semis aux trois rôles, rien rendu au second passage ;
//     la table dit sa classe ; anon n'exécute rien
//  ⑨ un compte HORS Dispo qui PORTE le droit (Anna, Mitarbeiter, via role_permissions) :
//     42501 partout, id existant comme absent — MUTANT ANHEFTEN_MUTANT=2 (porte
//     « dispo_gruppe_mitglied » ôtée, M2 de C.aud-droits yk3t) : ⑨ tombe
//  Tout INVENTÉ (monde team-t2k, plus Ina, Dispo).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const MIG = "20261108240000_team_dispo_anheften.sql";
const INA = "00000000-0000-4000-8000-00000000a1a1";
const ich = (n) => (n === "ina" ? { sub: INA, email: "ina.innen@t2k.test" } : KONTEN[n]);
const alsX = async (n, fn) => {
  if (n !== "ina") return als(db, n, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: INA, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const rpc = (n, sql, args = []) => alsX(n, async () => { try { return (await db.query(sql, args)).rows[0].r; } catch (e) { return e.code; } });
const dmPin = (n, id, an = true) => rpc(n, "select public.dispo_nachricht_anheften($1, $2) r", [id, an]);
const dgPin = (n, id, an = true) => rpc(n, "select public.dispo_gruppe_anheften($1, $2) r", [id, an]);
const lesen = (n) => rpc(n, "select public.dispo_chat_angeheftet_lesen() r");
const hat = (liste, id) => Array.isArray(liste) && liste.some((x) => x.id === id);
let seq = 0;
let tomEvaPin = null;   // le message Tom → Eva épinglé en ③
const fehler = (x) => typeof x === "string" && /^[0-9A-Z]{5}$/.test(x);
const dm = async (von, an, { nurMail = false } = {}) => {
  const id = "dm-pin-" + (++seq);
  const msg = { id, to: [ich(an).email], text: "Nachricht " + seq };
  if (!nurMail) msg.toIds = [ich(an).sub];
  const r = await rpc(von, "select public.dispo_nachricht_senden($1::jsonb) r", [JSON.stringify(msg)]);
  expect(typeof r, "DM " + id).toBe("object");
  return id;
};
const dg = async (von) => {
  const id = "dg-pin-" + (++seq);
  expect(typeof (await rpc(von, "select public.dispo_gruppe_senden($1, $2::jsonb) r", [id, JSON.stringify({ text: "Gruppe " + seq })]))).toBe("object");
  return id;
};
const lebend = async (id) => Number((await eins(db, "select count(*)::int n from public.dispo_chat_angeheftet where nachricht_id = $1 and geloest_am is null", [id])).n);

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, 'ina.innen@t2k.test')", [INA]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'ina.innen@t2k.test', 'disposition', 'verwaltung', 'Ina Innen', true)", [INA]);
  await mutantSetzen();
}, 180000);
afterAll(async () => { if (db) await db.close(); });

/** Les mutants : posés au départ, et de nouveau après le second passage de la migration (⑧),
 *  qui sinon rendrait la fonction d'origine aux cas suivants. */
async function mutantSetzen() {
  if (process.env.ANHEFTEN_MUTANT === "1") {   // ROUGE prouvé : sans la vérification « beteiligt », ③ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public._dispo_anheften(text,text,boolean)'::regprocedure) as d")).d;
    await db.exec(src.replace("if v_m is null or not public._dispo_nachricht_beteiligt(v_m, ich, (select o_email from public._dispo_nachricht_ich()), 'beide') then", "if v_m is null then"));
  }
  if (process.env.ANHEFTEN_MUTANT === "2") {   // ROUGE prouvé (M2, yk3t) : sans la porte « membre de la Dispo », ⑨ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public._dispo_anheften(text,text,boolean)'::regprocedure) as d")).d;
    const neu = src.replace("if ich is null or not public.dispo_gruppe_mitglied(ich)\n     or not public.hat_recht_fuer", "if ich is null\n     or not public.hat_recht_fuer");
    if (neu === src) throw new Error("M2 : motif introuvable");
    await db.exec(neu);
  }
}

describe("dispo · épingler un message (schreiben.chat_anheften)", () => {
  it("① la table ne se lit ni ne s'écrit en direct", async () => {
    for (const n of ["tom", "anna", null]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.dispo_chat_angeheftet")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), String(n)).toBe(true);
    }
    expect(await als(db, "tom", () => code(db.query("insert into public.dispo_chat_angeheftet (quelle, nachricht_id, faden, angeheftet_von) values ('gruppe', 'x', 'gruppe', $1)", [KONTEN.tom.sub])))).toBe("42501");
  });

  it("② anon, MA, désactivé, Testkonto, et un membre sans le droit : refusés", async () => {
    const id = await dm("eva", "tom");
    for (const n of [null, "anna", "alt", "probe", "eva"]) {
      expect(await dmPin(n, id), String(n)).toBe("42501");
      expect(await dgPin(n, "dg-egal"), String(n)).toBe("42501");
    }
    for (const n of [null, "anna", "alt", "probe"]) expect(await lesen(n), String(n)).toBe("42501");
    expect(await lebend(id)).toBe(0);
  });

  it("③ DM : sa conversation seulement ; autrui et absent → la même réponse", async () => {
    const id = await dm("tom", "eva");
    tomEvaPin = id;
    const r = await dmPin("tom", id);
    expect(r).toMatchObject({ id, angeheftet: { von: "Tom" } });
    expect(await dmPin("tom", id)).toMatchObject({ id, angeheftet: { von: "Tom" } });   // rejoué : sans effet
    expect(await lebend(id)).toBe(1);
    const e = await lesen("eva");
    expect(hat(e, id)).toBe(true);
    expect(e.find((x) => x.id === id)).toMatchObject({ quelle: "dm", von: "Tom" });
    expect(JSON.stringify(e)).not.toContain("@");
    expect(hat(await lesen("ina"), id), "un tiers ne voit pas l'épingle").toBe(false);
    const fremd = await dm("eva", "ina");                                       // Tom n'y est pas
    expect(await dmPin("tom", fremd)).toBe("42501");
    expect(await dmPin("tom", "dm-gibts-nicht")).toBe("42501");
    expect(await lebend(fremd)).toBe(0);
    expect(await dmPin("tom", id, null)).toBe("22023");
    expect(await dmPin("tom", "  ")).toBe("22023");
  });

  it("④ 3 épingles vivantes par conversation (DM)", async () => {
    // la conversation Tom ↔ Eva a déjà une épingle (③) ; un message « to » sans toIds en fait partie
    const a = await dm("eva", "tom", { nurMail: true });
    const b = await dm("tom", "eva");
    const c = await dm("tom", "eva");
    expect(await dmPin("tom", a)).toMatchObject({ id: a });
    expect(await dmPin("tom", b)).toMatchObject({ id: b });
    expect(await dmPin("tom", c)).toBe("22023");
    const andere = await dm("tom", "ina");                                      // une autre conversation
    expect(await dmPin("tom", andere)).toMatchObject({ id: andere });
  });

  it("⑤ loslösen : la ligne reste ; re-épingler en fait une neuve", async () => {
    const id = await dm("tom", "ina");
    expect(await dmPin("tom", id)).toMatchObject({ id });
    expect(await dmPin("tom", id, false)).toEqual({ id, angeheftet: null });
    expect(await dmPin("tom", id, false)).toEqual({ id, angeheftet: null });  // rejoué
    expect(hat(await lesen("ina"), id)).toBe(false);
    expect(await dmPin("tom", id)).toMatchObject({ id });
    const z = (await db.query("select geloest_am, geloest_von from public.dispo_chat_angeheftet where nachricht_id = $1 order by nr", [id])).rows;
    expect(z.length).toBe(2);
    expect(z[0].geloest_von).toBe(KONTEN.tom.sub);
    expect(z[1].geloest_am).toBeNull();
  });

  it("⑥ message retiré : ne se lit plus, ne compte plus, ne s'épingle pas", async () => {
    // ③/④ : Tom ↔ Eva a 3 épingles ; on retire le message de Tom épinglé en ③
    const alt = tomEvaPin;
    expect(fehler(await rpc("tom", "select public.dispo_nachricht_feld($1, 'zuruecknehmen') r", [alt]))).toBe(false);
    expect(hat(await lesen("eva"), alt)).toBe(false);
    expect(await dmPin("tom", alt)).toBe("22023");
    const neu = await dm("tom", "eva");
    expect(await dmPin("tom", neu), "la place du retiré est libre").toMatchObject({ id: neu });
  });

  it("⑦ groupe Dispo : épingler, lire, limite de 3, retrait", async () => {
    const g = [await dg("eva"), await dg("tom"), await dg("ina"), await dg("tom")];
    for (const id of g.slice(0, 3)) expect(await dgPin("tom", id)).toMatchObject({ id, angeheftet: { von: "Tom" } });
    expect(await dgPin("tom", g[3])).toBe("22023");
    expect(await dgPin("tom", "dg-gibts-nicht")).toBe("42501");
    for (const n of ["eva", "ina"]) expect((await lesen(n)).filter((x) => x.quelle === "gruppe").length, n).toBe(3);
    expect(fehler(await rpc("tom", "select public.dispo_gruppe_zurueckziehen($1) r", [g[1]]))).toBe(false);
    expect(hat(await lesen("eva"), g[1])).toBe(false);
    expect(await dgPin("tom", g[1])).toBe("22023");
    expect(await dgPin("tom", g[3])).toMatchObject({ id: g[3] });
  });

  it("⑧ le droit, sa classe, rien pour anon", async () => {
    const k = await eins(db, "select art, gruppe, standard, unentziehbar from public.rechte_katalog where recht = 'schreiben.chat_anheften'");
    expect(k).toMatchObject({ art: "schreiben", gruppe: "Kommunikation", standard: ["master", "chefin", "teamleiter"], unentziehbar: ["master"] });
    const rollen = async () => (await db.query("select rolle::text r from public.role_permissions where permission = 'schreiben.chat_anheften' order by 1")).rows.map((x) => x.r);
    expect(await rollen()).toEqual(["administrator", "geschaeftsfuehrung", "teamleiter"]);
    await db.query("delete from public.role_permissions where permission = 'schreiben.chat_anheften' and rolle::text = 'teamleiter'");
    await spielen(db, MIG);                                                      // second passage : rien n'est rendu
    await mutantSetzen();
    expect(await rollen()).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect(await dmPin("tom", await dm("tom", "eva"))).toBe("42501");          // Tom a perdu le droit
    expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'dispo_chat_angeheftet'")).klasse).toBe("betrieb");
    const fn = (await eins(db, "select string_agg(p.proname, ',') f from pg_proc p where (p.proname like '%anheft%' or p.proname = 'dispo_chat_angeheftet_lesen') and has_function_privilege('anon', p.oid, 'execute')")).f;
    expect(fn).toBeNull();
    const intern = (await eins(db, "select string_agg(p.proname, ',') f from pg_proc p where p.proname in ('_dispo_anheften', '_dispo_anheft_faden') and has_function_privilege('authenticated', p.oid, 'execute')")).f;
    expect(intern).toBeNull();
  });

  it("⑨ un compte hors Dispo qui porte le droit : refusé partout, id existant comme absent", async () => {
    const rollen = (await db.query("select unnest(public.rollen_von($1))::text r", [KONTEN.anna.sub])).rows.map((x) => x.r);
    expect(rollen.length, "Anna a un rôle").toBeGreaterThan(0);
    for (const ro of rollen) await db.query("insert into public.role_permissions (rolle, permission) values ($1, 'schreiben.chat_anheften') on conflict do nothing", [ro]);
    try {
      expect((await eins(db, "select public.hat_recht_fuer($1, 'schreiben.chat_anheften') b", [KONTEN.anna.sub])).b, "Anna PORTE le droit").toBe(true);
      const g = await dg("tom");
      const d = await dm("tom", "eva");
      expect(await dgPin("anna", g), "groupe, id existant").toBe("42501");
      expect(await dgPin("anna", "dg-gibts-nicht"), "groupe, id absent").toBe("42501");
      expect(await dmPin("anna", d), "DM, id existant").toBe("42501");
      expect(await dmPin("anna", "dm-gibts-nicht"), "DM, id absent").toBe("42501");
      expect(await lebend(g)).toBe(0);
      expect(await lesen("anna")).toBe("42501");
    } finally {
      for (const ro of rollen) await db.query("delete from public.role_permissions where rolle::text = $1 and permission = 'schreiben.chat_anheften'", [ro]);
    }
  });
});
