// ============================================================
//  08.11.2026 · B.k5 · Team DISPO, part serveur — points 3 et 7 : Weitergeleitet,
//  carte Kontakt, Erwähnung (migration 20261108240300_team_dispo_senden_inhalt.sql),
//  sous un vrai Postgres (PGlite), avec 20261108210000 (aufgabe_geben) sous elle.
//  ① un « weitergeleitet » forgé par le client est jeté ; sans source, rien
//  ② weitergeleitet_von : la source doit exister ET être lue par l'appelant
//     (DM d'autrui refusé) — MUTANT SENDEN_MUTANT=1 (vérif. de la source DM ôtée) : ② tombe
//  ③ kontakt : un membre actif de la Disposition → instantané {id, vorname, rolle},
//     jamais d'e-mail ; un Mitarbeiter, un Testkonto, un compte désactivé → refusés
//  ④ erwaehnt (DM) : seulement des destinataires ; la cloche « dispo_erwaehnung »
//     part, et sonne MÊME si le mentionné a mis l'expéditeur en sourdine (P2-11)
//  ⑤ groupe Dispo : les mêmes champs ; un mentionné reçoit l'Erwähnung À LA PLACE
//     de la cloche ordinaire, même si le groupe est en sourdine ; non-membre refusé
//  ⑥ ce que 210000 garde reste gardé (Aufgabe sans droit, Art inconnue) ;
//     la cloche ne porte jamais le texte
//  Tout INVENTÉ (monde team-t2k, plus Ina, Dispo).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const INA = "00000000-0000-4000-8000-00000000a1a1";
const ich = (n) => (n === "ina" ? { sub: INA, email: "ina.innen@t2k.test" } : KONTEN[n]);
const alsX = async (n, fn) => {
  if (n !== "ina") return als(db, n, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: INA, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
let seq = 0;
const dm = (von, an, extra = {}) => {
  const id = "dm-k5-" + (++seq);
  return alsX(von, async () => {
    try { return (await db.query("select public.dispo_nachricht_senden($1::jsonb) r", [JSON.stringify({ id, to: [ich(an).email], toIds: [ich(an).sub], text: "Hallo " + seq, ...extra })])).rows[0].r; }
    catch (e) { return e.code; }
  });
};
const gruppe = (von, inhalt) => {
  const id = "dg-k5-" + (++seq);
  return alsX(von, async () => { try { return { id, r: (await db.query("select public.dispo_gruppe_senden($1, $2::jsonb) r", [id, JSON.stringify(inhalt)])).rows[0].r }; } catch (e) { return e.code; } });
};
const gespeichert = async (id) => {
  const v = (await eins(db, "select value v from public.app_state where key = 'state:dispomsgs'")).v;
  const arr = typeof v === "string" ? JSON.parse(v) : v;
  return arr.find((m) => m.id === id);
};
const glocken = async (sub, typ) => (await db.query("select quelle_id, titel, text from public.notifications where empfaenger_id = $1 and typ = $2 order by created_at", [sub, typ])).rows;

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, 'ina.innen@t2k.test')", [INA]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'ina.innen@t2k.test', 'disposition', 'verwaltung', 'Ina Innen', true)", [INA]);
  if (process.env.SENDEN_MUTANT === "1") {   // ROUGE prouvé : sans la vérification de la source DM, ② doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public.dispo_nachricht_senden(jsonb)'::regprocedure) as d")).d;
    await db.exec(src.replace("if v_q is null or not public._dispo_nachricht_beteiligt(v_q, ich.o_id, ich.o_email, 'beide') then", "if false then"));
  }
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("dispo · Weitergeleitet, Kontakt, Erwähnung", () => {
  it("① un « weitergeleitet » forgé par le client est jeté", async () => {
    const r = await dm("tom", "eva", { weitergeleitet: true });
    expect(typeof r).toBe("object");
    expect(r.weitergeleitet).toBeUndefined();
    expect((await gespeichert(r.id)).weitergeleitet).toBeUndefined();
  });

  it("② la source d'une Weiterleitung doit exister et être lue par l'appelant", async () => {
    const quelle = await dm("tom", "eva");                       // Tom → Eva : Ina n'y est pas
    expect(await dm("ina", "tom", { weitergeleitet_von: { quelle: "dm", id: quelle.id } })).toBe("42501");
    expect(await dm("eva", "ina", { weitergeleitet_von: { quelle: "dm", id: "gibts-nicht" } })).toBe("42501");
    expect(await dm("eva", "ina", { weitergeleitet_von: { quelle: "irgendwo", id: quelle.id } })).toBe("22023");
    const ok = await dm("eva", "ina", { weitergeleitet_von: { quelle: "dm", id: quelle.id } });
    expect(ok.weitergeleitet).toBe(true);
    expect(JSON.stringify(ok)).not.toContain(quelle.id);       // la référence n'est pas recopiée
  });

  it("③ kontakt : un membre actif de la Disposition, en instantané sans e-mail", async () => {
    const r = await dm("tom", "eva", { kontakt: INA });
    expect(r.kontakt).toEqual({ id: INA, vorname: "Ina", rolle: "verwaltung" });
    expect(JSON.stringify(r.kontakt)).not.toContain("@");
    for (const p of ["anna", "probe", "alt"]) expect(await dm("tom", "eva", { kontakt: KONTEN[p].sub }), p).toBe("42501");
    expect(await dm("tom", "eva", { kontakt: "kein-uuid" })).toBe("22023");
  });

  it("④ erwaehnt (DM) : destinataires seulement ; la cloche sonne même en sourdine", async () => {
    expect(await dm("tom", "eva", { erwaehnt: [INA] })).toBe("42501");             // Ina n'est pas destinataire
    expect(await dm("tom", "eva", { erwaehnt: [KONTEN.tom.sub] })).toBe("42501");  // soi-même
    expect(await als(db, "eva", () => code(db.query("select public.dispo_dm_stumm_setzen($1, true)", [KONTEN.tom.sub])))).toBe("ok");
    const r = await dm("tom", "eva", { erwaehnt: [KONTEN.eva.sub], text: "@Eva kannst du das übernehmen?" });
    expect(r.erwaehnt).toEqual([KONTEN.eva.sub]);
    const g = await glocken(KONTEN.eva.sub, "dispo_erwaehnung");
    expect(g.map((x) => x.quelle_id)).toContain("dm:" + r.id + ":erw:konto:" + KONTEN.eva.sub);
    expect(g[g.length - 1].titel).toBe("Erwähnung von Tom");
    expect(JSON.stringify(g)).not.toContain("übernehmen");                        // jamais le texte
  });

  it("⑤ groupe Dispo : mêmes champs ; l'Erwähnung remplace la cloche ordinaire, même en sourdine", async () => {
    expect(await als(db, "eva", () => code(db.query("select public.dispo_gruppe_stumm_setzen(true)")))).toBe("ok");
    const a = await gruppe("tom", { text: "@Eva @Ina bitte schauen", erwaehnt: [KONTEN.eva.sub], kontakt: INA });
    expect(a.r.neu).toBe(true);
    const inhalt = (await eins(db, "select inhalt from public.dispo_gruppe_nachrichten where id = $1", [a.id])).inhalt;
    expect(inhalt.erwaehnt).toEqual([KONTEN.eva.sub]);
    expect(inhalt.kontakt.vorname).toBe("Ina");
    const evaN = await glocken(KONTEN.eva.sub, "dispo_nachricht");
    expect(evaN.some((x) => x.quelle_id.startsWith("dg:" + a.id))).toBe(false);   // pas la cloche ordinaire
    expect((await glocken(KONTEN.eva.sub, "dispo_erwaehnung")).some((x) => x.quelle_id === "dg:" + a.id + ":erw:konto:" + KONTEN.eva.sub)).toBe(true);
    expect((await glocken(INA, "dispo_nachricht")).some((x) => x.quelle_id === "dg:" + a.id + ":konto:" + INA)).toBe(true);   // Ina : la cloche ordinaire
    expect(await gruppe("tom", { text: "x", erwaehnt: [KONTEN.anna.sub] })).toBe("42501");
    const fw = await gruppe("ina", { text: "weiter", weitergeleitet_von: { quelle: "gruppe", id: a.id } });
    expect((await eins(db, "select inhalt from public.dispo_gruppe_nachrichten where id = $1", [fw.id])).inhalt.weitergeleitet).toBe(true);
    expect(await gruppe("ina", { text: "weiter", weitergeleitet_von: { quelle: "dm", id: "dm-k5-1" } })).toBe("42501");   // DM Tom→Eva : Ina n'y est pas
  });

  it("⑥ ce que 210000 garde reste gardé", async () => {
    expect(await dm("eva", "tom", { art: "aufgabe" })).toBe("42501");   // einsatzleiter : pas sonder.aufgabe_geben
    expect(await dm("tom", "eva", { art: "zauber" })).toBe("22023");
    expect(await gruppe("tom", { art: "frage", text: "?" })).toBe("22023");
  });
});
