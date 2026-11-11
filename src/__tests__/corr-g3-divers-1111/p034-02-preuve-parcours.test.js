// ROUGE VOULU : « 5,5 » Stück d'un article compté à la pièce est accepté et écrit (Ausgabe, Rückgabe, Transfer) — à verdir par la correction dans
// src/modules/material/repository.js (bewegungBuchen l. 930, transferBuchen l. 1624 ; règle pure dans src/modules/material/logic.js l. 148).
// ============================================================
//  PARCOURS 034 (11.11.2026) · P034-02 — LA DEMI-LAMPE.
//  Mesuré au navigateur (Disposition, profil Einsatzleitung, 1366 × 768) :
//  Material › Material-QR › « Handlampe LED » (Einheit « Stk ») ›
//  « ↩ Zurücknehmen / Details » › « ➡ Materialausgabe starten » ›
//  Baustelle « Karlsruhe Gbf », Empfänger, Menge « 5,5 » : le bouton
//  s'arme, toast « ✓ Ausgegeben an Karlsruhe Gbf · 5,5 », le journal porte
//  `menge: 5.5`, le Lager compte 12,5 lampes. Aucune règle de la maison ne
//  dit qu'une unité « Stück » se compte en entiers (logic.js : normEinheit
//  connaît la famille « stück », personne ne s'en sert pour la Menge).
//  Attendu : refus nommé (« … ganze Zahl … ») ; Meter / Kilo / Liter
//  gardent leurs décimales (témoin).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { _resetDemo as resetNotifications } from "../../modules/notifications/repository.js";
import { artikelStand } from "../../modules/material/logic.js";

const BAU = "P034-Baustelle Nord";
const BAU2 = "P034-Baustelle Süd";
const MA = "Dorian Hellmann";
const lampe = { id: "p034-lampe", name: "P034 Handlampe LED", kategorie: "signalmittel", einheit: "Stk", bestand: 20, mindest: 1, preis: 10, qrAnzahl: 0 };
const kabel = { id: "p034-kabel", name: "P034 Erdungskabel", kategorie: "werkzeug", einheit: "Meter", bestand: 100, mindest: 1, preis: 2, qrAnzahl: 0 };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = { inventar: [lampe, kabel], bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
const S = () => MEM[MATERIAL_KEY];
const ausgabe = (artikelId, menge, baustelle = BAU) => materialRepository.bewegungBuchen({ artikelId, typ: "ausgabe", baustelle, menge,
  wer: "Einsatzleitung", empfaenger: MA, empfaengerId: "dorian-hellmann", gueltigeBaustellen: [BAU, BAU2] });

describe("P034-02 · une unité comptée à la pièce ne se coupe pas", () => {
  it("Ausgabe de 5,5 Stück : refusée, rien n'est écrit", async () => {
    await expect(ausgabe(lampe.id, "5,5")).rejects.toThrow(/ganz/i);
    expect(S().bewegungen).toHaveLength(0);
    expect(artikelStand(S().inventar[0], S().bewegungen).imLager).toBe(20);
  });

  it("Rückgabe de 0,5 Stück d'une sortie entière : refusée", async () => {
    await ausgabe(lampe.id, 2);
    await expect(materialRepository.bewegungBuchen({ artikelId: lampe.id, typ: "rueckgabe", baustelle: BAU, menge: "0,5", wer: "Einsatzleitung" }))
      .rejects.toThrow(/ganz/i);
    expect(S().bewegungen.filter((b) => b.typ === "rueckgabe")).toHaveLength(0);
  });

  it("Transfer de 1,5 Stück : refusé", async () => {
    await ausgabe(lampe.id, 2);
    await expect(materialRepository.transferBuchen({ artikelId: lampe.id, vonBaustelle: BAU, nachBaustelle: BAU2, menge: "1,5",
      wer: "Einsatzleitung", grund: "Bedarf Süd", empfaenger: MA, empfaengerId: "dorian-hellmann", zustand: "einsatzbereit",
      gueltigeBaustellen: [BAU, BAU2] })).rejects.toThrow(/ganz/i);
  });

  it("témoin : 5,5 Meter restent permis, et 2 Stück passent", async () => {
    await ausgabe(kabel.id, "5,5");
    await ausgabe(lampe.id, 2);
    expect(S().bewegungen.map((b) => b.menge)).toEqual([5.5, 2]);
  });
});
