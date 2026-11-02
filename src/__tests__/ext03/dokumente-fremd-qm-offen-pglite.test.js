// ============================================================
//  EXT-03 · 28.10.2026 — BEFUND : state:dokumente hatte serverseitig KEINE
//  Schreibregel (migration 20261030030200_ext03_dokumente_teilrecht_je_tuer).
//
//  MESURÉ : la clé des documents de sortie (Kontrollbögen, LN, Lohn…) n'avait
//  ni ligne de matrice, ni Teilrecht. Le QM — comme Lohn, Statistik,
//  Einsatzleitung — retirait ou réécrivait par l'API le document d'un autre,
//  Kontrollbogen signé compris.
//  28.10.2026 (Koordinator → EXT-03, PR #18, 03:18Z) : « EXT-03 baut es » —
//  une part par porte, même mécanisme que les Akten. Le banc était `it.fails`
//  (le défaut pinné) ; il est désormais `it` : rouge sans la migration.
//  Les gestes permis, profil par profil : dokumente-je-tuer-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, abgewiesen } from "../w4/_r32.js";

const D = () => [
  { id: "d-lohn", vorlage: "lohnzettel", akte: "AKTE-2026-0001", erstelltVon: "Lohn", felder: { a: 1 } },
  { id: "d-kon", vorlage: "interne-baustellenkontrolle", akte: "AKTE-2026-0001", erstelltVon: "Einsatzleitung",
    zustand: "Unterschrieben", felder: { ok: true } },
];
let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-03 · le QM ne retire ni ne réécrit le document d'un autre", () => {
  it("QM retire un document étranger → doit être refusé", async () => {
    await setzen(db, "state:dokumente", D());
    abgewiesen(await aendern(db, "qm", "state:dokumente", (l) => l.filter((d) => d.id !== "d-lohn")), "qm");
    expect((await lesen(db, "state:dokumente")).value).toEqual(D());
  });
  it("QM réécrit un Kontrollbogen signé d'un autre → doit être refusé", async () => {
    await setzen(db, "state:dokumente", D());
    abgewiesen(await aendern(db, "qm", "state:dokumente", (l) => l.map((d) => (d.id === "d-kon" ? { ...d, felder: { ok: false } } : d))), "qm");
    expect((await lesen(db, "state:dokumente")).value).toEqual(D());
  });
});
