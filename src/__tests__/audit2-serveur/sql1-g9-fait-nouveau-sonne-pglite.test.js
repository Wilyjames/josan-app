// ============================================================
//  AUDIT2 SERVEUR · SQL-1 (10.11.2026) — LA GARDE G9 AVALAIT UN FAIT NOUVEAU.
//
//  G9 (20261109110300) bloque le doublon d'un avis serveur : même type, même
//  objet, non lu. Elle ne regardait pas le CONTENU : un LN refusé une deuxième
//  fois avec un autre motif, « läuft in 7 Tagen ab » après « in 30 Tagen »,
//  un Tankbeleg corrigé à un autre montant — rien ne sonnait tant que le
//  premier avis n'était pas lu, et la cloche restante disait l'ancien fait.
//
//  20261110110200 : « le même fait » = même type, même objet ET même titre /
//  même texte. Base PGlite, toutes les migrations ; `AUDIT2_OHNE=1` rejoue le
//  banc SANS la migration (rouge attendu sur ①).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261110110200_audit2_g9_dublette_nur_gleicher_inhalt.sql";
const OHNE = process.env.AUDIT2_OHNE === "1";
const REF = "00000000-0000-4000-8000-0000000a2901";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const sonne = (emp, typ, titel, text, ref = REF, tab = "leistungsnachweise") =>
  q("select public.benachrichtige_profil($1, $2, 'wichtig', $3, $4, $5, $6) id", [emp, typ, titel, text, tab, ref]);
const texte = async (emp, typ) =>
  (await q("select text from public.notifications where empfaenger_id = $1 and typ = $2 order by created_at, text", [emp, typ])).map((r) => r.text);

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("audit2 SQL-1 · un fait nouveau sonne, le même fait reste bloqué", () => {
  it("① un deuxième refus avec un AUTRE motif sonne, le premier non lu restant en place", async () => {
    const a = (await sonne(U.chefin, "a2_ln_abgelehnt", "Leistungsnachweis abgelehnt", "Datum fehlt — Korrigieren & neu hochladen."))[0].id;
    const b = (await sonne(U.chefin, "a2_ln_abgelehnt", "Leistungsnachweis abgelehnt", "Unterschrift fehlt — Korrigieren & neu hochladen."))[0].id;
    expect(b, "un autre motif est un autre avis").not.toBe(a);
    expect(await texte(U.chefin, "a2_ln_abgelehnt")).toEqual(
      ["Datum fehlt — Korrigieren & neu hochladen.", "Unterschrift fehlt — Korrigieren & neu hochladen."].sort());
  });

  it("② le MÊME fait rejoué (même titre, même texte) ne sonne toujours qu'une fois — G9 tient", async () => {
    const a = (await sonne(U.chefin, "a2_gleich", "Dokument läuft ab", "Ein Nachweis läuft in 30 Tagen ab."))[0].id;
    const b = (await sonne(U.chefin, "a2_gleich", "Dokument läuft ab", "Ein Nachweis läuft in 30 Tagen ab."))[0].id;
    expect(b).toBe(a);
    expect((await texte(U.chefin, "a2_gleich")).length).toBe(1);
  });

  it("③ texte absent des deux côtés : même fait (null = null)", async () => {
    const a = (await sonne(U.chefin, "a2_ohne_text", "Titel", null))[0].id;
    const b = (await sonne(U.chefin, "a2_ohne_text", "Titel", null))[0].id;
    expect(b).toBe(a);
  });

  it("④ l'échéance qui approche : « 7 Tagen » sonne après « 30 Tagen » non lu", async () => {
    await sonne(U.master, "a2_ablauf", "Dokument läuft ab", "Ein Nachweis läuft in 30 Tagen ab.", REF, "ma_dokumente");
    await sonne(U.master, "a2_ablauf", "Dokument läuft ab", "Ein Nachweis läuft in 7 Tagen ab.", REF, "ma_dokumente");
    expect((await texte(U.master, "a2_ablauf")).length).toBe(2);
  });

  it("⑤ la fonction reste fermée aux sessions : service_role seul", async () => {
    const r = await q(`select has_function_privilege('authenticated', p.oid, 'EXECUTE') a, has_function_privilege('anon', p.oid, 'EXECUTE') n,
                              has_function_privilege('service_role', p.oid, 'EXECUTE') s
                         from pg_proc p where p.proname = 'benachrichtige_profil'`);
    expect(r).toEqual([{ a: false, n: false, s: true }]);
  });
});
