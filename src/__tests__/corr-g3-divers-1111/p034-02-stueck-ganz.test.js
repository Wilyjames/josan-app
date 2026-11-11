// P034-02 (parcours 034, banc repris de origin/a/parcours-034-1111 p034-02-stueck-ganz.rouge.test.js, + 3 cas) : une unité comptée à la pièce
// ne se coupe pas — Ausgabe, Rückgabe directe, Transfer (material/repository.js bewegungBuchen, transferBuchen ; juge pur logic.js mengeGanzFehler).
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
import { artikelStand, mengeGanzFehler, rueckgabeFehler } from "../../modules/material/logic.js";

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

describe("P034-02 · le juge pur, et le reste d'une ancienne demi-pièce", () => {
  it("mengeGanzFehler : Stk, Stück, Paar, Satz, Set se comptent entiers ; Meter, kg, Liter et l'article sans unité (n394 ③) non", () => {
    for (const e of ["Stk", "Stück", "stueck", "Paar", "Satz", "Set"]) expect(mengeGanzFehler(e, "5,5")).toMatch(/ganze Zahl/);
    for (const e of ["", undefined, null]) expect(mengeGanzFehler(e, "5,5")).toBeNull();
    for (const e of ["Stk", "Paar"]) expect(mengeGanzFehler(e, 5)).toBeNull();
    for (const e of ["Meter", "m", "kg", "Liter"]) expect(mengeGanzFehler(e, "5,5")).toBeNull();
    expect(mengeGanzFehler("Stk", "")).toBeNull();
  });

  it("l'écran et la porte ont le même mot : rueckgabeFehler refuse 0,5 Stück de 2", async () => {
    await ausgabe(lampe.id, 2);
    expect(rueckgabeFehler({ artikel: lampe, baustelle: BAU, menge: "0,5" }, S().bewegungen, S().rueckgaben)).toMatch(/ganze Zahl/);
    expect(rueckgabeFehler({ artikel: lampe, baustelle: BAU, menge: 1 }, S().bewegungen, S().rueckgaben)).toBeNull();
  });

  it("une demi-pièce sortie AVANT la règle se rend et se transfère encore, mais seulement en entier (tout le reste)", async () => {
    const alt = (baustelle, id) => ({ id, artikelId: lampe.id, typ: "ausgabe", baustelle, menge: 2.5, ts: "2026-11-01T08:00:00.000Z", wer: "Einsatzleitung", empfaenger: MA, empfaengerId: "dorian-hellmann" });
    S().bewegungen.push(alt(BAU, "p034-alt-1"), alt(BAU2, "p034-alt-2"));
    await expect(materialRepository.bewegungBuchen({ artikelId: lampe.id, typ: "rueckgabe", baustelle: BAU, menge: "1,5", wer: "Einsatzleitung" })).rejects.toThrow(/ganze Zahl/);
    await materialRepository.bewegungBuchen({ artikelId: lampe.id, typ: "rueckgabe", baustelle: BAU, menge: "2,5", wer: "Einsatzleitung" });
    expect(S().bewegungen.filter((b) => b.typ === "rueckgabe").map((b) => b.menge)).toEqual([2.5]);
    const transfer = (menge) => materialRepository.transferBuchen({ artikelId: lampe.id, vonBaustelle: BAU2, nachBaustelle: BAU, menge,
      wer: "Einsatzleitung", grund: "Bedarf Nord", empfaenger: MA, empfaengerId: "dorian-hellmann", zustand: "einsatzbereit", gueltigeBaustellen: [BAU, BAU2] });
    await expect(transfer("0,5")).rejects.toThrow(/ganze Zahl/);
    await transfer("2,5");
  });
});
