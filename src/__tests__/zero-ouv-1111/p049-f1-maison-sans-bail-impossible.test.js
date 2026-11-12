// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : « Anlegen » d'une Unterkunft avec Vertrag bis < von crée QUAND MÊME la maison (fiche aux dates impossibles), seul le bail est refusé — à verdir par la correction dans src/modules/unterkunft/logic.js (unterkunftFehler, l.1006-1011)
// ============================================================
//  PARCOURS 049 (Verwaltung · Unterkunft), 11.11.2026.
//  Joué au navigateur (monde de banc local, 1366×768) : Unterkünfte ›
//  « + Neue Unterkunft », Name « Haus Test 🏠 », 3 Plätze, 5,5 €/Monat,
//  Vertrag von 20.11.2026, bis 10.11.2026 → toast « Unterkunft angelegt —
//  Vertrag NICHT angelegt: Vertragsende liegt vor dem Beginn ». La carte
//  apparaît (« 📄 Vertrag 2026-11-20 → 2026-11-10 », Soll 5,50 € offen), le
//  formulaire reste rempli. Corriger la date et recliquer rend la maison
//  JUMELLE (même nom + adresse) sans réécrire la fiche : `vertragsEnde`
//  reste « 2026-11-10 » dans state:unterkunft pour toujours.
//  Attendu : le refus arrive AVANT toute écriture (rien n'est créé), comme
//  pour « Name ist Pflicht ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { unterkunftFehler } from "../../modules/unterkunft/logic.js";
import { unterkunftMitVertragAnlegen } from "../../modules/unterkunft/anlegenMitVertrag.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../../modules/unterkunft/repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const FICHE = { name: "Haus Banc", adresse: "Bahnhofstr. 1, 69168 Wiesloch", plaetze: 3, kostenMonat: 5.5,   // ZahlFeld rend « 5,5 » en 5.5 avant la porte
  vertragsBeginn: "2099-11-20", vertragsEnde: "2099-11-10" };

describe("P049-F1 · une fiche au bail impossible ne crée rien", () => {
  it("unterkunftFehler refuse Vertragsende vor Beginn", () => {
    expect(unterkunftFehler(FICHE)).toBeTruthy();
    expect(unterkunftFehler({ ...FICHE, vertragsEnde: "2099-12-31" })).toBeNull();
    expect(unterkunftFehler({ ...FICHE, vertragsEnde: "" })).toBeNull();
  });

  it("le geste « Anlegen » refuse sans écrire ni maison ni bail", async () => {
    let fehler;
    try {
      const r = await unterkunftMitVertragAnlegen(FICHE, "banc");
      fehler = r && r.vertragFehler;
    } catch (e) { fehler = String(e.message || e); }
    expect(fehler).toBeTruthy();
    expect(await unterkunftRepository.liste(), "une maison a été créée malgré le refus du bail").toHaveLength(0);
    expect(await unterkunftVertragRepository.liste()).toHaveLength(0);
  });
});
