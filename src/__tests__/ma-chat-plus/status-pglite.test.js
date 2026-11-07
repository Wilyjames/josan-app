// ============================================================
//  07.11.2026 · B.ma2 · t-1 — BANC DES GARDES : ma_chat_status
//  (migration 20261108220000). Le statut personnel du Mitarbeiter dans le chat.
//  ① aucune lecture ni écriture directe de la table (MA, Dispo, anon)
//  ② anon n'appelle rien
//  ③ chacun pose SON statut ; un membre du fil le lit à côté du nom
//  ④ un MA hors du fil ne lit rien (MUTANT STATUS_MUTANT=1 : sans la porte du fil, ④ tombe)
//  ⑤ fil absent : refusé ; clé hors chat : refusée
//  ⑥ Dispo, compte désactivé, Testkonto : refusés (côté MA seulement)
//  ⑦ emoji hors liste (🤒 compris, t-1b), texte trop long ou à caractère de contrôle, échéance hors borne : refusés
//  ⑧ tout vide = statut retiré ; un statut échu ne se lit plus
//  ⑨ la table dit sa classe
//  Tout INVENTÉ (monde team-t2k).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";            // anna et ben y ont écrit
const NUR_ANNA = "chat:konv:a_lohn_anna-arndt";  // seule anna y a écrit
const faden = (msgs) => JSON.stringify({ messages: msgs });

const setzen = (n, e, t, bis = null) => als(db, n, () => code(db.query("select public.ma_chat_status_setzen($1, $2, $3)", [e, t, bis])));
const meiner = (n) => als(db, n, async () => { try { return (await db.query("select public.ma_chat_status_meiner() s")).rows[0].s; } catch (e) { return e.code; } });
const lesen = (n, k) => als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_status_lesen($1)", [k])).rows; } catch (e) { return e.code; } });

beforeAll(async () => {
  db = await weltAufbauen();
  if (process.env.STATUS_MUTANT === "1") {   // ROUGE prouvé : sans le contrôle de membre du fil, ④ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public.ma_chat_status_lesen(text)'::regprocedure) as d")).d;
    await db.exec(src.replace("or not public.app_state_lesbar(p_schluessel) then", "or false then"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $4)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]),
    NUR_ANNA, faden([{ id: "l1", vonId: "anna-a", text: "Frage zur Abrechnung" }]),
  ]);
  await db.query("insert into public.app_state (key, value) values ('state:projekte', '{}') on conflict (key) do nothing");
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_chat_status · le statut se lit dans le fil, par ses membres", () => {
  it("① la table ne se lit ni ne s'écrit en direct", async () => {
    for (const n of ["anna", "tom", null]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_status")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), String(n)).toBe(true);
      expect(await als(db, n, () => code(db.query("insert into public.ma_chat_status (profil, emoji) values ($1, '👍')", [KONTEN.anna.sub]))), String(n)).toBe("42501");
    }
  });

  it("② anon n'appelle rien", async () => {
    expect(await setzen(null, "👍", "x")).toBe("42501");
    expect(await meiner(null)).toBe("42501");
    expect(await lesen(null, FADEN)).toBe("42501");
    for (const f of ["ma_chat_status_setzen(text,text,timestamptz)", "ma_chat_status_meiner()", "ma_chat_status_lesen(text)"]) {
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
      expect((await eins(db, "select has_function_privilege('authenticated', $1, 'execute') a", ["public." + f])).a, f).toBe(true);
    }
  });

  it("③ chacun pose SON statut ; un membre du fil le lit", async () => {
    expect(await setzen("anna", "🚧", "  Auf der   Baustelle  ")).toBe("ok");
    expect(await meiner("anna")).toEqual({ emoji: "🚧", text: "Auf der Baustelle", bis: null });
    expect(await meiner("ben")).toBe(null);
    const l = await lesen("ben", FADEN);
    expect(l).toEqual([{ ma_id: "anna-a", emoji: "🚧", status_text: "Auf der Baustelle", bis: null }]);
    expect(await setzen("ben", "☕", null)).toBe("ok");
    expect((await lesen("anna", FADEN)).map((r) => r.ma_id)).toEqual(["anna-a", "ben-b"]);
    expect(await meiner("anna")).toEqual({ emoji: "🚧", text: "Auf der Baustelle", bis: null });   // celui de ben n'a rien touché
  });

  it("④ un Mitarbeiter hors du fil ne lit rien", async () => {
    expect(await lesen("anna", NUR_ANNA)).toEqual([{ ma_id: "anna-a", emoji: "🚧", status_text: "Auf der Baustelle", bis: null }]);
    expect(await lesen("ben", NUR_ANNA)).toBe("42501");
  });

  it("⑤ fil absent ou clé hors chat : refusés", async () => {
    expect(await lesen("anna", "chat:konv:gibt-es-nicht")).toBe("42501");
    expect(await lesen("anna", "state:projekte")).toBe("22023");
    expect(await lesen("anna", null)).toBe("22023");
  });

  it("⑥ Dispo, compte désactivé, Testkonto : refusés", async () => {
    for (const n of ["tom", "eva", "alt", "probe", "cem"]) {
      expect(await setzen(n, "👍", null), n).toBe("42501");
      expect(await meiner(n), n).toBe("42501");
      expect(await lesen(n, FADEN), n).toBe("42501");
    }
  });

  it("⑦ emoji hors liste, texte trop long ou de contrôle, échéance hors borne : refusés", async () => {
    for (const e of ["🔥", "ok", "👍👍", "<b>", "🤒"]) expect(await setzen("anna", e, null), e).toBe("22023");   // 🤒 : t-1b, pas de donnée de santé
    await db.query("insert into public.ma_chat_status (profil, emoji) values ($1, '🤒') on conflict do nothing", [KONTEN.cem.sub]).then(() => { throw new Error("CHECK manquant"); }, (e) => expect(e.code).toBe("23514"));
    expect(await setzen("anna", null, "x".repeat(61))).toBe("22023");
    expect(await setzen("anna", null, "a\u0007b")).toBe("22023");
    expect(await setzen("anna", "👍", null, new Date(Date.now() - 60000).toISOString())).toBe("22023");
    expect(await setzen("anna", "👍", null, new Date(Date.now() + 9 * 86400000).toISOString())).toBe("22023");
    expect(await setzen("anna", null, "x".repeat(60), new Date(Date.now() + 3600000).toISOString())).toBe("ok");
  });

  it("⑧ tout vide = retiré ; un statut échu ne se lit plus", async () => {
    expect(await setzen("anna", "", "  ")).toBe("ok");
    expect(await meiner("anna")).toBe(null);
    expect((await lesen("ben", FADEN)).map((r) => r.ma_id)).toEqual(["ben-b"]);
    expect(await setzen("anna", "🟢", "Da", new Date(Date.now() + 3600000).toISOString())).toBe("ok");
    expect((await lesen("ben", FADEN)).map((r) => r.ma_id)).toEqual(["anna-a", "ben-b"]);
    await db.query("update public.ma_chat_status set bis = now() - interval '1 minute' where profil = $1", [KONTEN.anna.sub]);
    expect(await meiner("anna")).toBe(null);
    expect((await lesen("ben", FADEN)).map((r) => r.ma_id)).toEqual(["ben-b"]);
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_status")).n)).toBe(2);   // retirer n'efface pas la ligne
  });

  it("⑨ la table dit sa classe ; RLS active", async () => {
    expect(await eins(db, "select klasse, ordnung from public.tabellen_klassen where tabelle = 'ma_chat_status'")).toEqual({ klasse: "betrieb", ordnung: 1 });
    expect((await eins(db, "select relrowsecurity r from pg_class where oid = 'public.ma_chat_status'::regclass")).r).toBe(true);
    // t-1b : UNE seule contrainte sur l'emoji (l'ancienne, qui portait 🤒, est bien remplacée)
    const c = (await db.query("select pg_get_constraintdef(oid) d from pg_constraint where conrelid = 'public.ma_chat_status'::regclass and contype = 'c'")).rows.filter((x) => x.d.includes("emoji"));
    expect(c).toHaveLength(1);
    expect(c[0].d).not.toContain("🤒");
  });
});
