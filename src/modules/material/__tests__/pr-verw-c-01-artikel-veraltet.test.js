// ============================================================
//  11.11.2026 · PR-verw-c-01 (bus …p-verw-c…0bvp ; même cause que P024-05) —
//  UNE FICHE D'ARTICLE PÉRIMÉE ÉCRASAIT LE STOCK.
//  A ouvre la fiche « Leitkegel » (Gesamtbestand 10) ; B enregistre une
//  livraison (25) ; A n'enregistre qu'une Notiz → 10, « ✓ Artikel gespeichert »,
//  15 pièces perdues sans refus.
//  LA RÈGLE : la fiche lue par l'écran (`uebersicht`, le chemin de
//  `mat.inventar`, que le formulaire recopie entière : App.jsx `{...a}`) porte
//  `_fp`, l'empreinte des champs du formulaire AU MOMENT DE LA LECTURE (jamais
//  persistée). `inventarSpeichern` refuse « Der Artikel wurde inzwischen
//  geändert — bitte neu öffnen » si le magasin a changé un de ces champs
//  depuis ; le double clic (le magasin porte déjà exactement la saisie) rend
//  l'existant. Une fiche sans `_fp` (import, ancien client) passe comme avant.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";

const ID = "kegel-1";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lagerist A", rolle: "Materialwirtschaft" });
  MEM[MATERIAL_KEY] = { inventar: [{ id: ID, name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 2, preis: 12.5, notiz: null }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
const lesen = async () => (await materialRepository.uebersicht()).inventar.find((a) => a.id === ID);
const stand = () => MEM[MATERIAL_KEY].inventar.find((a) => a.id === ID);
const R = { rolle: "material" };

describe("PR-verw-c-01 · la fiche périmée n'écrase plus la livraison", () => {
  it("A (fiche ouverte avant la livraison de B) est refusé ; le Gesamtbestand reste 25", async () => {
    const formA = { ...(await lesen()) };
    const formB = { ...(await lesen()) };
    await materialRepository.inventarSpeichern({ ...formB, bestand: 25, ...R });
    expect(stand().bestand).toBe(25);
    await expect(materialRepository.inventarSpeichern({ ...formA, notiz: "Regal 3", ...R })).rejects.toThrow(/inzwischen geändert — bitte neu öffnen/);
    expect(stand()).toMatchObject({ bestand: 25, notiz: null });
  });
  it("rouverte, la fiche passe", async () => {
    await materialRepository.inventarSpeichern({ ...(await lesen()), bestand: 25, ...R });
    await materialRepository.inventarSpeichern({ ...(await lesen()), notiz: "Regal 3", ...R });
    expect(stand()).toMatchObject({ bestand: 25, notiz: "Regal 3" });
  });
  it("le double clic (même fiche, même saisie) rend l'existant, sans refus", async () => {
    const form = { ...(await lesen()), bestand: 25, ...R };
    await materialRepository.inventarSpeichern(form);
    await expect(materialRepository.inventarSpeichern(form)).resolves.toMatchObject({ bestand: 25 });
  });
  it("une écriture d'une autre porte (édition rapide du Bestand) compte aussi", async () => {
    const formA = { ...(await lesen()) };
    await materialRepository.inventarFeld(ID, "bestand", 30);
    await expect(materialRepository.inventarSpeichern({ ...formA, notiz: "x", ...R })).rejects.toThrow(/inzwischen geändert/);
    expect(stand().bestand).toBe(30);
  });
  it("l'empreinte n'est jamais écrite au magasin ; une fiche sans empreinte passe comme avant", async () => {
    await materialRepository.inventarSpeichern({ ...(await lesen()), notiz: "a", ...R });
    expect(JSON.stringify(await sGet(MATERIAL_KEY, null))).not.toContain("_fp");
    await materialRepository.inventarSpeichern({ ...stand(), notiz: "b", ...R });
    expect(stand().notiz).toBe("b");
  });
});

describe("PR-verw-c-01 · garde : une fiche lue qui reviendrait entière au magasin perd son empreinte", () => {
  it("un import de la liste lue (objets avec `_fp`) n'écrit pas `_fp`", async () => {
    const liste = (await materialRepository.uebersicht()).inventar;
    expect(liste[0]._fp).toBeTruthy();
    await materialRepository.inventarSpeichern({ ...liste[0], notiz: "c", ...R });
    expect(Object.keys(stand())).not.toContain("_fp");
  });
});
