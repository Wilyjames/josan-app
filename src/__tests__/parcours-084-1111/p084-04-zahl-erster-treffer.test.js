// ROUGE VOULU : une saisie qui n'est pas un nombre (« −5 », « 2-3 », « 1e3 ») est lue comme son premier chiffre et acceptée — à verdir par la correction dans
// src/modules/material/miete.js (zahlOderNull, l. 244-248) et src/modules/material/logic.js (inventarZahlFehler, l. 692-699).
// ============================================================
//  PARCOURS 084 (11.11.2026) · P084-04 — LE PREMIER CHIFFRE VENU.
//  Mesuré au navigateur (profil Material / Lager, « + Mietmaterial erfassen ») :
//  Preis « −5 » (signe moins typographique, copié d'un devis PDF/Excel) →
//  aucun motif, le bouton « Speichern » s'arme, la location est écrite à
//  5,00 € ; Preis « 2-3 » → 2 € ; « 1e3 » → 1 € ; Menge « 2-3 » → 2. Même
//  lecture pour Bestand / Mindestbestand / Preis d'un article d'inventaire
//  (« −5 » devient un Bestand de 5). Cause : `mengeZahl` (logic.js l. 118)
//  rend le premier nombre trouvé dans le texte ; les juges des formulaires
//  s'y fient. Attendu : le motif « … keine (gültige) Zahl » tant que le
//  champ contient autre chose qu'un nombre allemand (« 12,50 », « 1.250 »,
//  « 1.250,50 », « 45 € » restent lus comme aujourd'hui).
// ============================================================
import { describe, it, expect } from "vitest";
import { mieteNormieren, mieteFehler, MIETE_FEHLER } from "../../modules/material/miete.js";
import { inventarArtikelFehler } from "../../modules/material/logic.js";

const entwurf = (mehr) => ({ bezeichnung: "Rüttelplatte", menge: "1", vermieter: { name: "Verleih Erfunden" }, baustelle: "BS Nord",
  beginn: "2026-11-02", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "12,50", nebenkosten: [], ...mehr });
const urteil = (mehr) => mieteFehler(mieteNormieren(entwurf(mehr)));

describe("P084-04 · Mietmaterial : un prix ou une Menge illisible est refusé", () => {
  for (const preis of ["−5", "2-3", "1e3", "5 bis 7"]) {
    it(`Preis « ${preis} » → motif Preis`, () => { expect(urteil({ preis })).toBe(MIETE_FEHLER.preis); });
  }
  it("Menge « 2-3 » → motif Menge", () => { expect(urteil({ menge: "2-3" })).toBe(MIETE_FEHLER.menge); });
  it("Nebenkosten « −80 » → motif Nebenkosten", () => {
    expect(urteil({ nebenkosten: [{ id: "n1", art: "lieferung", betrag: "−80" }] })).toBe(MIETE_FEHLER.neben);
  });
  it("témoin : les écritures allemandes valides passent", () => {
    for (const preis of ["12,50", "1.250", "1.250,50", "45 €", "0"]) expect(urteil({ preis }), preis).toBe(null);
  });
});

describe("P084-04 · Inventar : un Bestand illisible est refusé", () => {
  for (const bestand of ["−5", "2-3", "1e3"]) {
    it(`Bestand « ${bestand} » → motif`, () => { expect(inventarArtikelFehler({ name: "Absperrgitter", bestand })).toMatch(/Zahl|negativ/); });
  }
  it("témoin : « 1.250 » et « 12,5 » passent", () => {
    expect(inventarArtikelFehler({ name: "Kabel", bestand: "1.250", preis: "12,5" })).toBe(null);
  });
});
