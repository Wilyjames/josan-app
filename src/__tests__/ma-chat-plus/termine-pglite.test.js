// ============================================================
//  07.11.2026 · B.ma2 · t-4 — BANC DES GARDES : ma_chat_termine
//  (migration 20261108220300). Le Termin (RSVP) dans un fil du chat MA : la
//  porte est CELLE DU FIL. Tout INVENTÉ (monde team-t2k).
//  ① aucune lecture ni écriture directe des deux tables (MA, Dispo, anon)
//  ② anon n'appelle rien
//  ③ un membre pose un Termin ; les membres le lisent ; le rejeu rend le même
//  ④ un MA hors du fil ne pose, ne lit, ne répond ni n'annule rien
//     (MUTANT TERMIN_MUTANT=anlegen|zusagen|lesen : sans le contrôle de membre, ④ tombe)
//  ⑤ zusagen : SA réponse ; retirer garde la ligne ; noms dans l'ordre
//  ⑥ absagen : l'auteur seul ; ensuite plus de réponse, la lecture reste
//  ⑦ pas d'oracle : id inconnu et Termin d'un fil étranger répondent 42501
//  ⑧ Dispo, compte désactivé, Testkonto : refusés
//  ⑨ bornes : nom, lieu, temps, clé ; 20 par 24 h
//  ⑩ les tables disent leur classe ; RLS active
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";            // anna et ben y ont écrit
const NUR_ANNA = "chat:konv:a_lohn_anna-arndt";  // seule anna y a écrit
const faden = (msgs) => JSON.stringify({ messages: msgs });
const IN = (h) => new Date(Date.now() + h * 3600000).toISOString();

const anlegen = (n, k, id, titel, beginn = IN(20), ort = null) =>
  als(db, n, () => code(db.query("select public.ma_chat_termin_anlegen($1, $2, $3, $4, $5)", [k, id, titel, beginn, ort])));
const zusagen = (n, id, ja = true) => als(db, n, () => code(db.query("select public.ma_chat_termin_zusagen($1, $2)", [id, ja])));
const absagen = (n, id) => als(db, n, () => code(db.query("select public.ma_chat_termin_absagen($1)", [id])));
const lesen = (n, k) => als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_termine_lesen($1)", [k])).rows; } catch (e) { return e.code; } });

const MUTANTEN = {
  anlegen: ["public.ma_chat_termin_anlegen(text,text,text,timestamptz,text)", "or not public.app_state_schreibbar(p_schluessel) then"],
  zusagen: ["public.ma_chat_termin_zusagen(text,boolean)", "or not public.app_state_schreibbar(x.schluessel) then"],
  lesen: ["public.ma_chat_termine_lesen(text)", "or not public.app_state_lesbar(p_schluessel) then"],
};

beforeAll(async () => {
  db = await weltAufbauen();
  const m = MUTANTEN[process.env.TERMIN_MUTANT || ""];
  if (m) {   // ROUGE prouvé : sans le contrôle de membre du fil, ④ doit tomber
    const src = (await eins(db, "select pg_get_functiondef($1::regprocedure) as d", [m[0]])).d;
    if (!src.includes(m[1])) throw new Error("mutant introuvable : " + m[1]);
    await db.exec(src.replace(m[1], "or false then"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $4)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]),
    NUR_ANNA, faden([{ id: "l1", vonId: "anna-a", text: "Frage zur Abrechnung" }]),
  ]);
  await db.query("insert into public.app_state (key, value) values ('state:projekte', '{}') on conflict (key) do nothing");
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_chat_termine · la porte est celle du fil", () => {
  it("① les tables ne se lisent ni ne s'écrivent en direct", async () => {
    for (const n of ["anna", "tom", null]) {
      for (const t of ["ma_chat_termine", "ma_chat_termin_zusagen"]) {
        const r = await als(db, n, async () => { try { return (await db.query(`select * from public.${t}`)).rows; } catch (e) { return e.code; } });
        expect(r === "42501" || (Array.isArray(r) && r.length === 0), `${n} ${t}`).toBe(true);
      }
      expect(await als(db, n, () => code(db.query("insert into public.ma_chat_termine (id, schluessel, titel, beginn, von) values ('direkt1', $1, 'x', now(), $2)", [FADEN, KONTEN.anna.sub]))), String(n)).toBe("42501");
    }
  });

  it("② anon n'appelle rien", async () => {
    expect(await anlegen(null, FADEN, "ter-anon1", "Termin")).toBe("42501");
    expect(await lesen(null, FADEN)).toBe("42501");
    for (const f of ["ma_chat_termin_anlegen(text,text,text,timestamptz,text)", "ma_chat_termin_zusagen(text,boolean)",
      "ma_chat_termin_absagen(text)", "ma_chat_termine_lesen(text)"])
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
  });

  it("③ un membre pose ; les membres lisent ; le rejeu rend le même", async () => {
    const b = IN(20);
    expect(await anlegen("anna", FADEN, "ter-0001", "  Sicherheits-  unterweisung ", b, " BS-021  Tor 3 ")).toBe("ok");
    expect(await anlegen("anna", FADEN, "ter-0001", "Sicherheits- unterweisung", b, "BS-021 Tor 3")).toBe("ok");
    const l = await lesen("ben", FADEN);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: "ter-0001", titel: "Sicherheits- unterweisung", ort: "BS-021 Tor 3", eigene: false, abgesagt: false, zusagen: 0, meine: false });
    expect(new Date(l[0].beginn).toISOString()).toBe(b);
    expect(l[0].von_name).toContain("Anna");
    expect(await anlegen("ben", FADEN, "ter-0001", "Andere")).toBe("22023");   // l'id d'un autre
  });

  it("④ un Mitarbeiter hors du fil ne pose, ne lit, ne répond ni n'annule rien", async () => {
    expect(await anlegen("anna", NUR_ANNA, "ter-lohn1", "Termin Lohnbüro")).toBe("ok");
    expect(await anlegen("ben", NUR_ANNA, "ter-ben01", "Eingeschlichen")).toBe("42501");
    expect(await lesen("ben", NUR_ANNA)).toBe("42501");
    expect(await zusagen("ben", "ter-lohn1")).toBe("42501");
    expect(await absagen("ben", "ter-lohn1")).toBe("42501");
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_termin_zusagen where termin = 'ter-lohn1'")).n)).toBe(0);
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_termine where id = 'ter-ben01'")).n)).toBe(0);
    expect(await anlegen("anna", "chat:konv:gibt-es-nicht", "ter-leer1", "x")).toBe("42501");
    expect(await lesen("anna", "chat:konv:gibt-es-nicht")).toBe("42501");
  });

  it("⑤ zusagen : sa réponse ; retirer garde la ligne", async () => {
    expect(await zusagen("ben", "ter-0001")).toBe("ok");
    expect(await zusagen("anna", "ter-0001")).toBe("ok");
    let l = (await lesen("ben", FADEN))[0];
    expect(l).toMatchObject({ zusagen: 2, meine: true });
    expect(l.namen.join(" ")).toMatch(/Ben.*Anna/);
    expect(await zusagen("ben", "ter-0001", false)).toBe("ok");
    l = (await lesen("ben", FADEN))[0];
    expect(l).toMatchObject({ zusagen: 1, meine: false });
    expect(l.namen.join(" ")).not.toContain("Ben");
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_termin_zusagen where termin = 'ter-0001'")).n)).toBe(2);
  });

  it("⑥ absagen : l'auteur seul ; plus de réponse, la lecture reste", async () => {
    expect(await absagen("ben", "ter-0001")).toBe("42501");
    expect(await absagen("anna", "ter-0001")).toBe("ok");
    expect(await zusagen("ben", "ter-0001")).toBe("22023");
    expect((await lesen("ben", FADEN))[0]).toMatchObject({ abgesagt: true, zusagen: 1 });
    expect(await absagen("anna", "ter-0001")).toBe("ok");
  });

  it("⑦ pas d'oracle : id inconnu et Termin d'un fil étranger répondent pareil", async () => {
    expect(await zusagen("ben", "ter-gibt-es-nicht")).toBe("42501");
    expect(await zusagen("ben", "ter-lohn1")).toBe("42501");
    expect(await absagen("ben", "ter-gibt-es-nicht")).toBe("42501");
  });

  it("⑧ Dispo, compte désactivé, Testkonto : refusés", async () => {
    for (const n of ["tom", "eva", "alt", "probe", "cem"]) {
      expect(await anlegen(n, FADEN, "ter-" + n + "-x", "Termin"), n).toBe("42501");
      expect(await zusagen(n, "ter-lohn1"), n).toBe("42501");
      expect(await lesen(n, FADEN), n).toBe("42501");
    }
  });

  it("⑨ bornes ; 20 par 24 h", async () => {
    expect(await anlegen("anna", FADEN, "kurz", "Termin")).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-blank", "   ")).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-lang1", "x".repeat(81))).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-ort61", "Termin", IN(5), "y".repeat(61))).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-ctrl1", "a\u0007b")).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-alt01", "Termin", IN(-25))).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-fern1", "Termin", IN(24 * 366))).toBe("22023");
    expect(await anlegen("anna", FADEN, "ter-null1", "Termin", null)).toBe("22023");
    expect(await anlegen("anna", "state:projekte", "ter-proj1", "Termin")).toBe("22023");
    expect(await lesen("anna", "state:projekte")).toBe("22023");
    const schon = Number((await eins(db, "select count(*) n from public.ma_chat_termine where von = $1", [KONTEN.anna.sub])).n);
    for (let i = schon; i < 20; i++) expect(await anlegen("anna", FADEN, "ter-viel-" + i, "Termin " + i), String(i)).toBe("ok");
    expect(await anlegen("anna", FADEN, "ter-viel-x", "Einer zu viel")).toBe("54000");
  });

  it("⑩ les tables disent leur classe ; RLS active", async () => {
    expect(await eins(db, "select klasse, ordnung from public.tabellen_klassen where tabelle = 'ma_chat_termine'")).toEqual({ klasse: "betrieb", ordnung: 1 });
    expect(await eins(db, "select klasse, ordnung from public.tabellen_klassen where tabelle = 'ma_chat_termin_zusagen'")).toEqual({ klasse: "betrieb", ordnung: 2 });
    for (const t of ["ma_chat_termine", "ma_chat_termin_zusagen"])
      expect((await eins(db, "select relrowsecurity r from pg_class where oid = $1::regclass", ["public." + t])).r, t).toBe(true);
  });
});
