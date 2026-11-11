// ROUGE VOULU : une Rückgabe de 5,5 Absperrgitter (unité « Stk ») est acceptée — à verdir par la correction dans
// src/modules/material/repository.js (rueckgabeEinreichen, l. 1816-1831) et src/modules/material/logic.js (règle neuve).
// ============================================================
//  PARCOURS 004 (11.11.2026) · P004-01 — LA DEMI-BARRIÈRE.
//  Mesuré à l'écran (Mitarbeiter, 390 × 844) : « Ins Lager zurückbringen »,
//  Menge « 5,5 », photo jointe → « ✓ Rückgabe zur Prüfung eingereicht », la
//  carte affiche « 5.5 zur Prüfung eingereicht ». Le magasin porte
//  `menge: 5.5` ; acceptée par le Lager, il resterait 0,5 Absperrgitter au
//  nom du MA, pour toujours. Le juge est la porte du repository (même règle
//  que la porte serveur material_rueckgabe_einreichen, qui ne la connaît pas
//  non plus). Une unité « Meter » garde ses décimales.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = "Erfunden Person";
const welt = () => ({
  inventar: [
    { id: "art-gitter", name: "Absperrgitter", kategorie: "absperrung", einheit: "Stk", bestand: 50, mindest: 1, preis: 60 },
    { id: "art-kabel", name: "Erdungskabel", kategorie: "werkzeug", einheit: "m", bestand: 100, mindest: 1, preis: 2 },
  ],
  bewegungen: [
    { id: "a1", typ: "ausgabe", artikelId: "art-gitter", name: "Absperrgitter", menge: 6, einheit: "Stk", baustelle: "BS Nord", empfaenger: MA, empfaengerId: "ma-x", wer: "Lager", ts: "2026-11-09T07:00:00.000Z" },
    { id: "a2", typ: "ausgabe", artikelId: "art-kabel", name: "Erdungskabel", menge: 20, einheit: "m", baustelle: "BS Nord", empfaenger: MA, empfaengerId: "ma-x", wer: "Lager", ts: "2026-11-09T07:00:00.000Z" },
  ],
  rueckgaben: [], verbrauch: [], audit: [],
});
const einreichen = (artikelId, menge) => materialRepository.rueckgabeEinreichen({ artikelId, baustelle: "BS Nord", menge, maId: "ma-x", maName: MA,
  fotoId: "foto-1", fotoName: "r.jpg", notiz: null, zustand: "einsatzbereit", einheitNr: null });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: MA, rolle: "Mitarbeiter" });
  await sSet("state:material", welt());
});

describe("P004-01 · une pièce se rend entière", () => {
  it("5,5 Absperrgitter (Stk) : refusé, rien n'est écrit", async () => {
    let fehler = null;
    try { await einreichen("art-gitter", "5,5"); } catch (e) { fehler = e; }
    const rg = ((await sGet("state:material", null)) || {}).rueckgaben || [];
    expect({ refus: !!fehler, geschrieben: rg.map((r) => r.menge) }).toEqual({ refus: true, geschrieben: [] });
  });
  it("témoin : 5 Absperrgitter passent", async () => {
    await einreichen("art-gitter", "5");
    expect((((await sGet("state:material", null)) || {}).rueckgaben || []).map((r) => r.menge)).toEqual([5]);
  });
  it("témoin : 5,5 m d'Erdungskabel passent (une longueur garde ses décimales)", async () => {
    await einreichen("art-kabel", "5,5");
    expect((((await sGet("state:material", null)) || {}).rueckgaben || []).map((r) => r.menge)).toEqual([5.5]);
  });
});
