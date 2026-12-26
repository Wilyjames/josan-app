// MA-TELEFON (26.12.2026) · 20261226011300 (PGlite, arbre entier, données inventées) : la cloche-liste garde son nombre chez qui n'a pas le droit médical, sans nommer personne ;
//  un seul papier médical ou inconnu reste muet ; qui a le droit lit comme hier ; Vertretung, titre étranger, garde et retour.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const N = "20261226011300_liste_behaelt_die_zahl_1226", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const DARF = ["chefin", "master", "verwaltung"], GEHEIM = /Ada|Beispiel|Bruno|Namen/, NAMEN = "2 Personen: Ada Beispiel (3), Bruno Muster (1) · dazu 1 weitere, Namen in der Verwaltung";
const L = "dokument_ablauf_liste", E = "eskalation_dokument_ablauf_liste";
let db; const q = async (s, p) => (await db.query(s, p)).rows, id = (w) => KONTEN[w].sub;
const glocke = async (wer, typ, titel, text, quelle = "dok-ablauf-liste:probe") => { await q("delete from public.notifications where empfaenger_id = $1", [id(wer)]);
  return (await q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, daten, ziel, quelle_id) values ($1, $2, $3, 'wichtig', $4, $5, '{\"anzahl\":5,\"personen\":2}', '{\"view\":\"dokumente\",\"dok\":\"d-1\"}', $6) returning titel, text, daten, ziel", [id(wer), "konto:" + id(wer), typ, titel, text, quelle]))[0]; };
const koerper = async () => (await q("select md5(replace(prosrc, chr(13), '')) m, proacl::text a, prosecdef d, proconfig::text c from pg_proc where oid = 'public.nachweis_glocke_ohne_gesundheit_1224()'::regprocedure"))[0];

beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("20261226011300 · die Liste behält ihre Zahl", () => {
  it("vorher ging die Zahl verloren ; jetzt liest jedes Profil sie, und nur wer darf, die Namen", async () => {
    await db.exec(INV); expect((await glocke("einsatzleiter", L, "5 Dokumente laufen ab", `Ablauf am 31.12.2026 · ${NAMEN}`)).titel).toBe("Ein Nachweis läuft ab"); await db.exec(MIG);
    for (const w of DROLES) { const g = await glocke(w, L, "5 Dokumente laufen ab", `Ablauf am 31.12.2026 · ${NAMEN}`); expect(g.titel, w).toBe("5 Dokumente laufen ab");
      if (DARF.includes(w)) expect(g.text, w).toBe(`Ablauf am 31.12.2026 · ${NAMEN}`); else { expect(g, w).toEqual({ titel: "5 Dokumente laufen ab", text: "Ablauf am 31.12.2026", daten: null, ziel: { view: "dokumente" } }); } }
  });
  it("jede Form des Titels und des Textes, die der Server schreibt", async () => {
    for (const t of ["1 Dokument läuft ab", "1 Dokument abgelaufen", "292 Dokumente laufen ab", "3 Dokumente abgelaufen", "7 Dokumente laufen ab oder sind abgelaufen"]) expect((await glocke("einsatzleiter", L, t, null))).toMatchObject({ titel: t, text: null });
    for (const [von, zu] of [["Nachweise der Mitarbeiter laufen ab.", "Nachweise der Mitarbeiter laufen ab."], [`Ablauf vom 01.12.2026 bis 31.12.2026 · ${NAMEN}`, "Ablauf vom 01.12.2026 bis 31.12.2026"], [NAMEN, null], ["Ablauf am 31.12.2026 Ada Beispiel", null]]) expect((await glocke("einsatzleiter", L, "5 Dokumente laufen ab", von)).text).toBe(zu);
  });
  it("die Eskalation als Liste : ohne medizinisches Wort wie gestern ; mit einem bleibt die Zahl, kein Name", async () => {
    const T = "Eskalation: 8 Dokumente laufen ab", Q = "dok-ablauf-eskalation:2026-12-31", X = "Bitte erneuern lassen · 2 davon sperren die Person nach dem Ablauf · Ablauf am 31.12.2026 · 1 Person: ";
    await db.exec(INV); const alt = await glocke("qm", E, T, X + "Ada Beispiel (8)", Q); expect(alt.text).toContain("Ada"); expect((await glocke("qm", E, T, X + "Arztmann Beispiel (8)", Q)).titel).toBe("Ein Nachweis läuft ab");
    await db.exec(MIG); expect(await glocke("qm", E, T, X + "Ada Beispiel (8)", Q)).toEqual(alt);
    expect(await glocke("qm", E, T, X + "Arztmann Beispiel (8)", Q)).toMatchObject({ titel: T, text: "Bitte erneuern lassen · 2 davon sperren die Person nach dem Ablauf · Ablauf am 31.12.2026" });
  });
  it("die Kopie der Vertretung behält « In Vertretung für … », keinen Namen", async () => {
    const g = await glocke("qm", L, "5 Dokumente laufen ab", `In Vertretung für Verwaltung · Ablauf am 31.12.2026 · ${NAMEN}`, "vertretung:verwaltung:00000000-0000-4000-8000-000012261300"); expect(g).toMatchObject({ titel: "5 Dokumente laufen ab", text: "In Vertretung für Verwaltung · Ablauf am 31.12.2026" });
    expect((await glocke("qm", L, "5 Dokumente laufen ab", "In Vertretung für Verwaltung · x")).text).toBe(null);   // keine Kopie : der Satz zählt nicht
  });
  it("ein einzelnes medizinisches oder unbekanntes Papier und ein fremder Titel : still wie gestern", async () => {
    for (const [typ, titel] of [["dokument_ablauf", "Dokument läuft ab"], [L, "Dokument läuft ab · Ada Beispiel"], [L, "5 Dokumente laufen ab · Ada Beispiel"], [L, "Ada Beispiel\n5 Dokumente laufen ab"]]) { const g = await glocke("einsatzleiter", typ, titel, "Ada Beispiel · Bahnarzt-Untersuchung", "dok-ablauf:d-weg:2026-12-30:14"); expect(g).toMatchObject({ titel: "Ein Nachweis läuft ab", text: null, daten: null }); expect(JSON.stringify(g)).not.toMatch(GEHEIM); }
  });
  it("die Liste wird erneuert : die neue Zahl kommt an", async () => {
    await glocke("einsatzleiter", L, "5 Dokumente laufen ab", `Ablauf am 31.12.2026 · ${NAMEN}`); await q("update public.notifications set titel = '6 Dokumente laufen ab', text = $2 where empfaenger_id = $1", [id("einsatzleiter"), `Ablauf am 31.12.2026 · ${NAMEN}`]);
    expect((await q("select titel, text from public.notifications where empfaenger_id = $1", [id("einsatzleiter")]))[0]).toEqual({ titel: "6 Dokumente laufen ab", text: "Ablauf am 31.12.2026" });
  });
});

describe("20261226011300 · Garde und Rückweg", () => {
  it("zweimal dasselbe ; der Rückweg gibt den Körper von gestern ; Rechte bleiben ; Windows-Zeilenenden stören nicht ; ein fremder Körper hält alles an", async () => {
    const neu = await koerper(); await db.exec(MIG); expect(await koerper()).toEqual(neu); await db.exec(INV); const alt = await koerper(); expect(alt.m).toBe("a1be142ec211efdc15fa700448ce1623"); expect({ ...alt, m: 0 }).toEqual({ ...neu, m: 0 }); await db.exec(INV); expect(await koerper()).toEqual(alt);
    await db.exec("do $w$ declare d text := pg_get_functiondef('public.nachweis_glocke_ohne_gesundheit_1224()'::regprocedure); i int := position('AS $function$' in d); begin execute left(d, i - 1) || replace(substr(d, i), E'\\n', E'\\r\\n'); end $w$"); await db.exec(MIG); expect(await koerper()).toEqual(neu);
    for (const s of [MIG, INV]) { await db.exec("begin"); await db.exec("create or replace function public.nachweis_glocke_ohne_gesundheit_1224() returns trigger language plpgsql security definer set search_path = '' as $$ begin return new; end $$"); await expect(db.exec(s)).rejects.toMatchObject({ code: "P0001" }); await db.exec("rollback"); }
    expect(await koerper()).toEqual(neu); expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_03_nachweis_ohne_gesundheit'"))[0].n).toBe(1);
  });
});
