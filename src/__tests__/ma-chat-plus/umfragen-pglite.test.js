// ============================================================
//  07.11.2026 · B.ma2 · t-2 — BANC DES GARDES : ma_chat_umfragen
//  (migration 20261108220100). L'Umfrage dans un fil du chat MA : la porte
//  est CELLE DU FIL. Tout INVENTÉ (monde team-t2k).
//  ① aucune lecture ni écriture directe des deux tables (MA, Dispo, anon)
//  ② anon n'appelle rien ; la porte interne reste fermée au client
//  ③ un membre pose une Umfrage ; les membres la lisent ; le rejeu rend la même
//  ④ un MA hors du fil ne pose, ne lit, ne vote ni ne clôt rien
//     (MUTANT UMFRAGE_MUTANT=anlegen|abstimmen|lesen : sans le contrôle de membre, ④ tombe)
//  ⑤ voter : SA voix, une seule réponse sauf mehrfach ; changer ; retirer (la ligne reste)
//  ⑥ clore : l'auteur seul ; ensuite plus de voix, la lecture reste
//  ⑦ Dispo, compte désactivé, Testkonto : refusés
//  ⑧ entrées hors borne : refusées ; 20 Umfragen par 24 h au plus
//  ⑨ les tables disent leur classe ; RLS active
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";            // anna et ben y ont écrit
const NUR_ANNA = "chat:konv:a_lohn_anna-arndt";  // seule anna y a écrit
const DEMO = "demo:chat:konv:w44-baustelle";
const faden = (msgs) => JSON.stringify({ messages: msgs });

const anlegen = (n, k, id, frage, opts, mehrfach = false) =>
  als(db, n, () => code(db.query("select public.ma_chat_umfrage_anlegen($1, $2, $3, $4, $5)", [k, id, frage, opts, mehrfach])));
const abstimmen = (n, id, opts) => als(db, n, () => code(db.query("select public.ma_chat_umfrage_abstimmen($1, $2)", [id, opts])));
const schliessen = (n, id) => als(db, n, () => code(db.query("select public.ma_chat_umfrage_schliessen($1)", [id])));
const lesen = (n, k) => als(db, n, async () => { try { return (await db.query("select * from public.ma_chat_umfragen_lesen($1)", [k])).rows; } catch (e) { return e.code; } });

const MUTANTEN = {
  anlegen: ["public.ma_chat_umfrage_anlegen(text,text,text,text[],boolean)", "if not public.ma_chat_umfrage_faden_schreibbar(p_schluessel) then"],
  abstimmen: ["public.ma_chat_umfrage_abstimmen(text,integer[])", "if not public.ma_chat_umfrage_faden_schreibbar(u.schluessel) then"],
  lesen: ["public.ma_chat_umfragen_lesen(text)", "or not public.app_state_lesbar(p_schluessel) then"],
};

beforeAll(async () => {
  db = await weltAufbauen();
  const m = MUTANTEN[process.env.UMFRAGE_MUTANT || ""];
  if (m) {   // ROUGE prouvé : sans le contrôle de membre du fil, ④ doit tomber
    const src = (await eins(db, "select pg_get_functiondef($1::regprocedure) as d", [m[0]])).d;
    if (!src.includes(m[1])) throw new Error("mutant introuvable : " + m[1]);
    await db.exec(src.replace(m[1], m[1].startsWith("or ") ? "or false then" : "if false then"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $4), ($5, $6)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]),
    NUR_ANNA, faden([{ id: "l1", vonId: "anna-a", text: "Frage zur Abrechnung" }]),
    DEMO, faden([{ id: "d1", vonId: "anna-a", text: "Demo" }]),
  ]);
  await db.query("insert into public.app_state (key, value) values ('state:projekte', '{}') on conflict (key) do nothing");
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_chat_umfragen · la porte est celle du fil", () => {
  it("① les tables ne se lisent ni ne s'écrivent en direct", async () => {
    for (const n of ["anna", "tom", null]) {
      for (const t of ["ma_chat_umfragen", "ma_chat_umfrage_stimmen"]) {
        const r = await als(db, n, async () => { try { return (await db.query(`select * from public.${t}`)).rows; } catch (e) { return e.code; } });
        expect(r === "42501" || (Array.isArray(r) && r.length === 0), `${n} ${t}`).toBe(true);
      }
      expect(await als(db, n, () => code(db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('direkt1', $1, 'x', '{a,b}', $2)", [FADEN, KONTEN.anna.sub]))), String(n)).toBe("42501");
    }
  });

  it("② anon n'appelle rien ; la porte interne reste fermée", async () => {
    expect(await anlegen(null, FADEN, "anon01", "Frage", ["a", "b"])).toBe("42501");
    expect(await lesen(null, FADEN)).toBe("42501");
    expect(await als(db, "anna", () => code(db.query("select public.ma_chat_umfrage_faden_schreibbar($1)", [FADEN])))).toBe("42501");
    for (const f of ["ma_chat_umfrage_anlegen(text,text,text,text[],boolean)", "ma_chat_umfrage_abstimmen(text,integer[])",
      "ma_chat_umfrage_schliessen(text)", "ma_chat_umfragen_lesen(text)", "ma_chat_umfrage_faden_schreibbar(text)"])
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
  });

  it("③ un membre pose ; les membres lisent ; le rejeu rend la même", async () => {
    expect(await anlegen("anna", FADEN, "umf-0001", "  Wann   treffen wir uns? ", [" 6 Uhr", "7 Uhr ", "  "])).toBe("ok");
    expect(await anlegen("anna", FADEN, "umf-0001", "Wann treffen wir uns?", ["6 Uhr", "7 Uhr"])).toBe("ok");
    const l = await lesen("ben", FADEN);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: "umf-0001", frage: "Wann treffen wir uns?", optionen: ["6 Uhr", "7 Uhr"], mehrfach: false,
      eigene: false, geschlossen: false, stimmen: [0, 0], meine: [], waehler: 0 });
    expect(l[0].von_name).toContain("Anna");
    expect((await lesen("anna", FADEN))[0].eigene).toBe(true);
    expect(await anlegen("ben", FADEN, "umf-0001", "Andere", ["a", "b"])).toBe("22023");   // id d'un autre
  });

  it("④ un Mitarbeiter hors du fil ne pose, ne lit, ne vote ni ne clôt rien", async () => {
    expect(await anlegen("anna", NUR_ANNA, "umf-lohn", "Abrechnung klar?", ["ja", "nein"])).toBe("ok");
    expect(await anlegen("ben", NUR_ANNA, "umf-ben1", "Eingeschlichen?", ["ja", "nein"])).toBe("42501");
    expect(await lesen("ben", NUR_ANNA)).toBe("42501");
    expect(await abstimmen("ben", "umf-lohn", [0])).toBe("42501");
    expect(await schliessen("ben", "umf-lohn")).toBe("42501");
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_umfrage_stimmen where umfrage = 'umf-lohn'")).n)).toBe(0);
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_umfragen where id = 'umf-ben1'")).n)).toBe(0);
    expect(await lesen("anna", "chat:konv:gibt-es-nicht")).toBe("42501");
    expect(await anlegen("anna", "chat:konv:gibt-es-nicht", "umf-leer", "x?", ["a", "b"])).toBe("42501");
  });

  it("⑤ voter : sa voix, une réponse ; changer ; retirer ; mehrfach", async () => {
    expect(await abstimmen("ben", "umf-0001", [0, 1])).toBe("22023");   // pas mehrfach
    expect(await abstimmen("ben", "umf-0001", [5])).toBe("22023");
    expect(await abstimmen("ben", "umf-0001", [1])).toBe("ok");
    expect(await abstimmen("anna", "umf-0001", [1])).toBe("ok");
    expect(await abstimmen("ben", "umf-0001", [0])).toBe("ok");
    let l = (await lesen("ben", FADEN))[0];
    expect(l).toMatchObject({ stimmen: [1, 1], meine: [0], waehler: 2 });
    expect(l.namen[0].join(" ")).toContain("Ben");
    expect(l.namen[1].join(" ")).toContain("Anna");
    expect(await abstimmen("ben", "umf-0001", [])).toBe("ok");
    l = (await lesen("ben", FADEN))[0];
    expect(l).toMatchObject({ stimmen: [0, 1], meine: [], waehler: 1 });
    expect(Number((await eins(db, "select count(*) n from public.ma_chat_umfrage_stimmen where umfrage = 'umf-0001'")).n)).toBe(2);   // la ligne reste
    expect(await anlegen("ben", FADEN, "umf-mehr", "Was mitbringen?", ["Helm", "Weste", "Handschuhe"], true)).toBe("ok");
    expect(await abstimmen("anna", "umf-mehr", [2, 0, 2])).toBe("ok");
    expect((await lesen("anna", FADEN)).find((u) => u.id === "umf-mehr")).toMatchObject({ stimmen: [1, 0, 1], meine: [0, 2], waehler: 1 });
    expect(await abstimmen("anna", "gibt-es-nicht", [0])).toBe("22023");
  });

  it("⑥ clore : l'auteur seul ; ensuite plus de voix, la lecture reste", async () => {
    expect(await schliessen("ben", "umf-0001")).toBe("42501");
    expect(await schliessen("anna", "umf-0001")).toBe("ok");
    expect(await abstimmen("ben", "umf-0001", [0])).toBe("22023");
    expect((await lesen("ben", FADEN)).find((u) => u.id === "umf-0001")).toMatchObject({ geschlossen: true, stimmen: [0, 1] });
  });

  it("⑦ Dispo, compte désactivé, Testkonto : refusés", async () => {
    for (const n of ["tom", "eva", "alt", "probe", "cem"]) {
      expect(await anlegen(n, FADEN, "umf-" + n + "-x", "Frage?", ["a", "b"]), n).toBe("42501");
      expect(await abstimmen(n, "umf-mehr", [0]), n).toBe("42501");
      expect(await lesen(n, FADEN), n).toBe("42501");
    }
  });

  it("⑧ entrées hors borne : refusées ; 20 par 24 h", async () => {
    expect(await anlegen("anna", FADEN, "kurz", "Frage?", ["a", "b"])).toBe("22023");
    expect(await anlegen("anna", FADEN, "umf-blank", "   ", ["a", "b"])).toBe("22023");
    expect(await anlegen("anna", FADEN, "umf-lang1", "x".repeat(201), ["a", "b"])).toBe("22023");
    expect(await anlegen("anna", FADEN, "umf-eins1", "Frage?", ["a", "  "])).toBe("22023");
    expect(await anlegen("anna", FADEN, "umf-elf11", "Frage?", Array.from({ length: 11 }, (_, i) => "o" + i))).toBe("22023");
    expect(await anlegen("anna", FADEN, "umf-opt81", "Frage?", ["a", "y".repeat(81)])).toBe("22023");
    expect(await anlegen("anna", FADEN, "umf-dopp1", "Frage?", ["Ja", "ja"])).toBe("22023");
    expect(await anlegen("anna", "state:projekte", "umf-proj1", "Frage?", ["a", "b"])).toBe("22023");
    expect(await lesen("anna", "state:projekte")).toBe("22023");
    expect(await anlegen("anna", DEMO, "umf-demo1", "Demo?", ["a", "b"])).toBe("ok");
    const schon = Number((await eins(db, "select count(*) n from public.ma_chat_umfragen where von = $1", [KONTEN.anna.sub])).n);
    for (let i = schon; i < 20; i++) expect(await anlegen("anna", FADEN, "umf-viel-" + i, "Frage " + i + "?", ["a", "b"])).toBe("ok");
    expect(await anlegen("anna", FADEN, "umf-viel-x", "Eine zu viel?", ["a", "b"])).toBe("54000");
  });

  it("⑨ les tables disent leur classe ; RLS active", async () => {
    expect(await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'ma_chat_umfragen'")).toEqual({ klasse: "betrieb" });
    expect(await eins(db, "select klasse from public.tabellen_klassen where tabelle = 'ma_chat_umfrage_stimmen'")).toEqual({ klasse: "betrieb" });
    for (const t of ["ma_chat_umfragen", "ma_chat_umfrage_stimmen"])
      expect((await eins(db, "select relrowsecurity r from pg_class where oid = $1::regclass", ["public." + t])).r, t).toBe(true);
  });
});
