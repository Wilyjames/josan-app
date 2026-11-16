// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — BANC DES GARDES : team_reaktionen
//  (migration 20261108203100). La porte d'une réaction est CELLE DU FIL :
//  lire = app_state_lesbar(key), poser = app_state_schreibbar(key), sur un
//  message qui est dans le fil, par un compte ACTIF, jamais un Testkonto,
//  jamais anon. Chacun ne touche que SA réaction. Tout INVENTÉ.
//  ① aucune lecture ni écriture directe de la table (Dispo, MA, anon) ;
//     ①bis : vide aussi quand des réactions existent, aucun delete ne mord
//  ② anon n'appelle rien ; la porte interne ne s'appelle pas du client
//  ③ une réaction par personne et par message : la seconde remplace
//  ④ retirer ne retire que la sienne
//  ⑤ un MA hors du fil ne lit ni ne pose
//  ⑥ la Dispo lit et pose sur le fil ; « meine » est à elle
//  ⑦ compte désactivé, Testkonto : refusés
//  ⑧ emoji hors liste, message absent, clé hors chat : refusés
//  ⑨ m-E1 : les quatre helpers de 20261108203000 ne sont plus à anon
//  ⑩ la table dit sa classe (wache1)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";       // anna et ben y ont écrit
const NUR_ANNA = "chat:konv:a_lohn_anna-arndt"; // seule anna y a écrit
const DEMO = "demo:chat:konv:w44-baustelle";
const faden = (msgs) => JSON.stringify({ messages: msgs });

const setzen = (name, k, n, e) => als(db, name, () => code(db.query("select public.team_reaktion_setzen($1, $2, $3)", [k, n, e])));
const lesen = (name, k) => als(db, name, async () => {
  try { return (await db.query("select * from public.team_reaktionen_lesen($1)", [k])).rows; } catch (e) { return e.code || String(e.message); }
});
const zeilen = async () => (await db.query("select schluessel, nachricht_id, profil, emoji from public.team_reaktionen order by schluessel, nachricht_id, profil")).rows;

beforeAll(async () => {
  db = await weltAufbauen();
  if (process.env.REAKT_MUTANT === "1") {   // ROUGE prouvé : sans la porte d'écriture du fil, ⑤ doit tomber
    const src = (await eins(db, "select pg_get_functiondef('public.team_reaktion_setzen(text,text,text)'::regprocedure) as d")).d;
    await db.exec(src.replace("if not public.app_state_schreibbar(p_schluessel) then", "if false then"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $4), ($5, $6)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]),
    NUR_ANNA, faden([{ id: "l1", vonId: "anna-a", text: "Frage zur Abrechnung" }]),
    DEMO, faden([{ id: "d1", vonId: "anna-a", text: "Demo" }]),
  ]);
  await db.query("insert into public.app_state (key, value) values ('state:projekte', '{}')  on conflict (key) do nothing");
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("team_reaktionen · la porte est celle du fil", () => {
  it("① la table ne se lit ni ne s'écrit en direct", async () => {
    for (const n of ["anna", "tom", null]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.team_reaktionen")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), String(n)).toBe(true);
      expect(await als(db, n, () => code(db.query("insert into public.team_reaktionen (schluessel, nachricht_id, profil, emoji) values ($1, 'n1', $2, '👍')", [FADEN, KONTEN.anna.sub]))), String(n)).toBe("42501");
    }
  });

  it("② anon n'appelle rien ; la porte interne reste fermée au client", async () => {
    expect(await setzen(null, FADEN, "n1", "👍")).toBe("42501");
    expect(await lesen(null, FADEN)).toBe("42501");
    expect(await als(db, "anna", () => code(db.query("select public.team_reaktion_nachricht_da($1, 'n1')", [FADEN])))).toBe("42501");
  });

  it("③ une réaction par personne et par message : la seconde remplace la première", async () => {
    expect(await setzen("anna", FADEN, "n2", "👍")).toBe("ok");
    expect(await setzen("anna", FADEN, "n2", "❤️")).toBe("ok");
    const z = (await zeilen()).filter((r) => r.profil === KONTEN.anna.sub);
    expect(z).toEqual([{ schluessel: FADEN, nachricht_id: "n2", profil: KONTEN.anna.sub, emoji: "❤️" }]);
    const l = await lesen("anna", FADEN);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ nachricht_id: "n2", emoji: "❤️", anzahl: 1, meine: true });
    expect(l[0].namen.join(" ")).toContain("Anna");
  });

  it("④ retirer ne retire que la sienne", async () => {
    expect(await setzen("ben", FADEN, "n2", "❤️")).toBe("ok");
    expect(await setzen("anna", FADEN, "n2", null)).toBe("ok");
    expect(await setzen("anna", FADEN, "n2", "")).toBe("ok");
    const z = (await zeilen()).filter((r) => r.nachricht_id === "n2");
    expect(z.map((r) => r.profil)).toEqual([KONTEN.ben.sub]);
    const l = await lesen("anna", FADEN);
    expect(l).toEqual([expect.objectContaining({ nachricht_id: "n2", emoji: "❤️", anzahl: 1, meine: false })]);
  });

  it("⑤ un Mitarbeiter hors du fil ne lit ni ne pose", async () => {
    expect(await setzen("anna", NUR_ANNA, "l1", "🙏")).toBe("ok");
    expect(await lesen("ben", NUR_ANNA)).toBe("42501");
    expect(await setzen("ben", NUR_ANNA, "l1", "👍")).toBe("42501");
    expect((await zeilen()).filter((r) => r.schluessel === NUR_ANNA).map((r) => r.profil)).toEqual([KONTEN.anna.sub]);
  });

  it("⑥ la Dispo lit le fil et y pose la sienne", async () => {
    expect(await setzen("tom", FADEN, "n1", "👍")).toBe("ok");
    expect(await setzen("eva", FADEN, "n1", "👍")).toBe("ok");
    const l = await lesen("tom", FADEN);
    expect(l.find((r) => r.nachricht_id === "n1")).toMatchObject({ emoji: "👍", anzahl: 2, meine: true });
    expect((await lesen("anna", FADEN)).find((r) => r.nachricht_id === "n1")).toMatchObject({ anzahl: 2, meine: false });
    expect(await setzen("tom", DEMO, "d1", "😂")).toBe("ok");
  });

  it("⑦ compte désactivé et Testkonto : refusés", async () => {
    for (const n of ["alt", "probe", "cem"]) {
      expect(await setzen(n, FADEN, "n1", "👍"), n).toBe("42501");
      expect(await lesen(n, FADEN), n).toBe("42501");
    }
  });

  it("⑧ emoji hors liste, message absent, clé hors chat : refusés", async () => {
    for (const e of ["🔥", "ok", "👍👍", "<b>x</b>"]) expect(await setzen("anna", FADEN, "n1", e), e).toBe("22023");
    expect(await setzen("anna", FADEN, "n-gibt-es-nicht", "👍")).toBe("22023");
    expect(await setzen("anna", "state:projekte", "n1", "👍")).toBe("22023");
    expect(await lesen("anna", "state:projekte")).toBe("22023");
    expect(await lesen("tom", "chat:konv:gibt-es-nicht")).toBe("42501");
  });

  it("⑨ m-E1 : les quatre helpers ne s'exécutent plus pour anon", async () => {
    for (const f of ["team_anforderung_titel(text)", "team_anforderung_fluss(text)", "team_frist_text(timestamptz)", "team_faelligkeit(timestamptz,timestamptz)"]) {
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
      expect((await eins(db, "select has_function_privilege('authenticated', $1, 'execute') a", ["public." + f])).a, f).toBe(true);
    }
    for (const f of ["team_reaktion_setzen(text,text,text)", "team_reaktionen_lesen(text)", "team_reaktion_nachricht_da(text,text)"])
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
  });

  it("①bis une fois les réactions posées, la lecture directe reste vide (RLS sans policy)", async () => {
    expect((await zeilen()).length).toBeGreaterThan(0);
    for (const n of ["anna", "ben", "tom", null]) {
      const r = await als(db, n, async () => { try { return (await db.query("select * from public.team_reaktionen")).rows; } catch (e) { return e.code; } });
      expect(r === "42501" || (Array.isArray(r) && r.length === 0), String(n)).toBe(true);
      expect(await als(db, n, () => code(db.query("delete from public.team_reaktionen"))), String(n)).not.toBe("ok_mit_zeilen");
    }
    expect((await zeilen()).length).toBeGreaterThan(0);   // aucun delete direct n'a mordu
  });

  it("⑩ la table dit sa classe", async () => {
    expect(await eins(db, "select klasse, ordnung from public.tabellen_klassen where tabelle = 'team_reaktionen'")).toEqual({ klasse: "betrieb", ordnung: 1 });
  });
});
