// B3 · Material (MT-01 / MT-03 / MT-05) — bancs ALLER-RETOUR au niveau des dépôts, mode démo/local, sans SQL :
// l'écrivant (Lager ou MA) passe par materialRepository ; l'autre côté (vue material / MA) relit le même magasin.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../../material/repository.js";
import { artikelStand, meinMaterial } from "../../material/logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const MANN = "M01 Jonas Weber";
const BAUSTELLE = "B3-BS Hafenblock";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "B3-MAT", rolle: "Material" });
});

const artikel = (bestand = 20) => materialRepository.inventarSpeichern(
  { rolle: "material", name: "B3 Lampe", kategorie: "absperrung", einheit: "Stück", bestand, preis: 9 });
const stand = async (artId) => { const u = await materialRepository.uebersicht(); return artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen); };

describe("MT-01 · Übergabe confirmée en « Nur teilweise » avec photo : la vue material voit « Teilannahme »", () => {
  it("Lager dépose 4, le MA confirme 3 avec photo → annahme teilweise, 3 reçus, photo gardée", async () => {
    const art = await artikel();
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4, baustelle: BAUSTELLE,
      wer: "Lager", empfaenger: MANN, empfaengerId: "ma-m01", uebergabeArt: "depot" });
    await materialRepository.uebergabeBestaetigen(b.id, MANN, { annahme: "teilweise", mengeErhalten: 3, notiz: "eine Kiste fehlt", fotoId: "foto-1", fotoName: "foto.jpg" });
    const u = await materialRepository.uebersicht();
    const z = u.bewegungen.find((x) => x.id === b.id);
    expect(z.annahme).toBe("teilweise");
    expect(z.mengeErhalten).toBe(3);
    expect(JSON.stringify(z)).toContain("foto-1");
  });
});

describe("MT-03 · Rückgabe avec photo : in Prüfung → akzeptiert, le stock se met à jour", () => {
  it("le MA ramène 2 ; la Materialwirtschaft accepte ; le stock remonte de 2 et la charge du MA baisse", async () => {
    const art = await artikel();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 5, baustelle: BAUSTELLE,
      wer: MANN, empfaenger: MANN, empfaengerId: "ma-m01" });
    const nachNehmen = await stand(art.id);
    const rg = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BAUSTELLE, menge: 2,
      maId: "ma-m01", maName: MANN, fotoId: "foto-r", fotoName: "r.jpg" });
    const id = (rg.rueckgabe || rg).id;
    let u = await materialRepository.uebersicht();
    expect(u.rueckgaben.find((r) => r.id === id).status).toBe("pruefung");
    expect((await stand(art.id)).imLager).toBe(nachNehmen.imLager);   // en Prüfung : le stock ne bouge pas
    await materialRepository.rueckgabeEntscheiden({ id, status: "akzeptiert", wer: "B3-MAT", notiz: "ok", ...RECHT });
    u = await materialRepository.uebersicht();
    expect(u.rueckgaben.find((r) => r.id === id).status).toBe("akzeptiert");
    const nach = await stand(art.id);
    expect(nach.imLager).toBe(nachNehmen.imLager + 2);
    expect(nach.draussen).toBe(nachNehmen.draussen - 2);
    const rest = meinMaterial(u.inventar, u.bewegungen, MANN).find((x) => x.artikelId === art.id);
    expect(rest.menge).toBe(3);
  });
});

describe("MT-05 · Mitnehmen par QR : le stock baisse de la quantité prise, par bewegungBuchen", () => {
  it("prendre 2 lampes → le stock baisse de 2 ; le MA les porte", async () => {
    const art = await artikel(20);
    const vor = await stand(art.id);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: BAUSTELLE, menge: 2,
      wer: MANN, empfaenger: MANN, empfaengerId: "ma-m01", zustand: "einsatzbereit", notiz: "" });
    const nach = await stand(art.id);
    expect(nach.imLager).toBe(vor.imLager - 2);
    expect(nach.draussen).toBe(vor.draussen + 2);
    const u = await materialRepository.uebersicht();
    expect(meinMaterial(u.inventar, u.bewegungen, MANN).find((x) => x.artikelId === art.id).menge).toBe(2);
  });
});
