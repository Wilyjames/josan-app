// ============================================================
//  EXT-03 · 28.10.2026 — BEFUND OFFEN (FRAGE an den Koordinator) :
//  state:dokumente hat serverseitig KEINE Schreibregel.
//
//  MESURÉ : la clé des documents de sortie (Kontrollbögen, LN, Lohn…) n'a ni
//  ligne de matrice, ni Teilrecht, ni Feldprojektion. Le QM — comme Lohn,
//  Statistik, Einsatzleitung — retire ou réécrit par l'API le document d'un
//  autre, Kontrollbogen signé compris. La porte du client (dokumentAblage,
//  torWache("dateien") + six portes `ohneWache` pour le destinataire) n'a pas
//  d'équivalent au serveur.
//  PAS CORRIGÉ ICI : une ligne de matrice (`dateien`) fermerait les six
//  portes sans domaine (unterschreiben, geoeffnet, heruntergeladen,
//  korrekturAnfordern, anManagerZurueck, kontrolleErfassen) aux profils qui
//  les tiennent par destination ; il faut une règle par porte — décision du
//  Koordinator. Ce banc est `it.fails` : il passe tant que le défaut existe,
//  et rougit le jour de la correction (on retire alors `.fails`).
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

describe("EXT-03 · offen : le QM ne retire ni ne réécrit le document d'un autre", () => {
  it.fails("QM retire un document étranger → doit être refusé", async () => {
    await setzen(db, "state:dokumente", D());
    abgewiesen(await aendern(db, "qm", "state:dokumente", (l) => l.filter((d) => d.id !== "d-lohn")), "qm");
    expect((await lesen(db, "state:dokumente")).value).toEqual(D());
  });
  it.fails("QM réécrit un Kontrollbogen signé d'un autre → doit être refusé", async () => {
    await setzen(db, "state:dokumente", D());
    abgewiesen(await aendern(db, "qm", "state:dokumente", (l) => l.map((d) => (d.id === "d-kon" ? { ...d, felder: { ok: false } } : d))), "qm");
    expect((await lesen(db, "state:dokumente")).value).toEqual(D());
  });
});
