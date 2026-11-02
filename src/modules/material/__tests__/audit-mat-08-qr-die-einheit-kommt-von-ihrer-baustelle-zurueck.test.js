// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°8 (QR) — LES FLUX QR AUDITÉS, ET LES TROIS
//  DÉFAUTS PROUVÉS.
//
//  Ce qui a été rejoué, flux par flux, sur les portes réelles : scan d'une
//  étiquette pour sortir et rendre, numérotation et impression, catégories
//  QR, unité scannée sur le mauvais chantier ou par la mauvaise personne,
//  double scan, unité d'un article supprimé. Trois scénarios sont ROUGES sur
//  le code du 27.10 ; ce banc les épingle.
//
//  ① L'UNITÉ RENDUE DEPUIS LE MAUVAIS CHANTIER. Le GMSR n° 3 est chez Chris
//     sur « Süd » ; Bertil tient 2 GMSR sans numéro sur « Nord ». La feuille
//     du comptoir présélectionne la PREMIÈRE Baustelle qui a du stock
//     (`draussenListe[0]`), et la porte ne demandait pas où était l'unité :
//     le retour du n° 3 se bookait sur « Nord ». Le registre de l'unité la
//     disait rentrée, « Nord » perdait une pièce que Bertil tient, et « Süd »
//     gardait pour toujours une pièce que personne ne porte. Même chose par
//     la Rückgabe du Mitarbeiter (`rueckgabeEinreichen`), qui ne consultait
//     même pas le registre de l'unité.
//  ② L'UNITÉ DEHORS QUI NE PEUT PLUS RENTRER. Le plafond « numéro ≤ Bestand »
//     (`einheitFehler`) vaut pour SORTIR une unité ; il s'appliquait aussi au
//     RETOUR. 4 GMSR, le n° 4 est dehors, on déclare un AUTRE GMSR perdu
//     (Bestand 4 → 3) : le n° 4, bien réel, était refusé au retour —
//     « QR-Einheit liegt außerhalb des Bestands ».
//  ③ L'UNITÉ PERDUE RESTAIT « BEI MIR ». `verlustBuchen` écrivait
//     `einheitNr: null` en dur : déclarer perdu le n° 2 soldait le stock, mais
//     le registre de l'unité — que `meinMaterial` lit pour les unités (n°293)
//     — la laissait chez Bertil, dehors, pour toujours.
//
//  CE QUI A ÉTÉ AUDITÉ ET N'EST PAS UN DÉFAUT (rien n'a été changé) :
//   · le retour d'une unité par QUELQU'UN D'AUTRE que son porteur, sur le
//     même chantier, décharge son porteur : c'est la règle n°293 (« une unité
//     numérotée est un OBJET … chez PERSONNE dès qu'une Rückgabe la ramène —
//     quel que soit l'auteur de l'écriture ») ;
//   · le double scan d'une unité est refusé par le juge d'unité, et le
//     lecteur ignore le même code relu en 5 s (MaterialScan) ;
//   · le QR d'un article supprimé ne résout plus rien (« Kein Artikel ») : la
//     suppression emporte ses mouvements (`inventarLoeschen`).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, einheitDraussen, einheitFehler, meinMaterial } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const SHEET = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const NORD = "AUDIT-QR-NORD";
const SUED = "AUDIT-QR-SUED";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

const gmsr = (bestand = 6) => materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-GMSR-QR",
  kategorie: "atws", einheit: "Stück", bestand, mindest: 0, preis: 3200, qrAnzahl: bestand });
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, art, stand: artikelStand(art, u.bewegungen) };
};
async function zweiChantiers() {
  const art = await gmsr();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2, baustelle: NORD,
    wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", einheitNr: 3, baustelle: SUED,
    wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
  return art.id;
}

describe("Audit n°8 · QR ① — une unité rentre depuis LE chantier où elle est", () => {
  it("le retour du n° 3 déclaré sur « Nord » est refusé ; sur « Süd », il passe", async () => {
    const artId = await zweiChantiers();
    await expect(materialRepository.bewegungBuchen({ artikelId: artId, typ: "rueckgabe", einheitNr: 3,
      baustelle: NORD, wer: "Nadja Lager" })).rejects.toThrow("Auf dieser Baustelle liegt nicht so viel");
    const { stand: vorher } = await lage(artId);
    expect(vorher.jeBaustelle).toEqual({ [NORD]: 2, [SUED]: 1 });
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "rueckgabe", einheitNr: 3,
      baustelle: SUED, wer: "Nadja Lager" });
    const { u, stand } = await lage(artId);
    expect(stand.jeBaustelle).toEqual({ [NORD]: 2 });
    expect(einheitDraussen(artId, 3, u.bewegungen)).toBe(false);
  });

  it("la Rückgabe du Mitarbeiter pour le n° 3 depuis « Nord » est refusée dès le dépôt", async () => {
    const artId = await zweiChantiers();
    await expect(materialRepository.rueckgabeEinreichen({ artikelId: artId, baustelle: NORD, einheitNr: 3,
      maId: "p-bertil", maName: "Bertil", fotoId: "foto-audit-08" }))
      .rejects.toThrow("Auf dieser Baustelle liegt nicht so viel");
  });

  it("le juge pur dit la même chose à l'écran, AVANT le clic", async () => {
    const artId = await zweiChantiers();
    const { u, art } = await lage(artId);
    expect(einheitFehler({ artikel: art, einheitNr: 3, typ: "rueckgabe", baustelle: NORD }, u.bewegungen))
      .toBe("Auf dieser Baustelle liegt nicht so viel");
    expect(einheitFehler({ artikel: art, einheitNr: 3, typ: "rueckgabe", baustelle: SUED }, u.bewegungen)).toBeNull();
    expect(einheitFehler({ artikel: art, einheitNr: 3, typ: "rueckgabe" }, u.bewegungen),
      "sans Baustelle, le juge ne devine pas").toBeNull();
  });

  it("la feuille du comptoir ouvre le retour d'une unité sur SON chantier, et juge le chantier choisi", () => {
    expect(SHEET).toContain("setBaustelle(einheitNr && einheitHalter(artikel.id, einheitNr, bewegungen) ? einheitHalter(artikel.id, einheitNr, bewegungen).baustelle");
    expect(SHEET).toContain('einheitFehler({ artikel, artikelId: artikel.id, einheitNr, typ: "rueckgabe", baustelle }, bewegungen)');
  });
});

describe("Audit n°8 · QR ② — une unité dehors rentre même si le Bestand a baissé", () => {
  it("4 GMSR, n° 4 dehors, un autre perdu (Bestand 3) : le n° 4 rentre", async () => {
    const art = await gmsr(4);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 1, baustelle: NORD,
      wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    await warten();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", einheitNr: 4, baustelle: SUED,
      wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
    await materialRepository.verlustBuchen({ artikelId: art.id, art: "verlust", baustelle: NORD, menge: 1,
      grund: "vom Zug erfasst", wer: "Nadja Lager", empfaenger: "Bertil", ...RECHT });
    expect((await lage(art.id)).art.bestand).toBe(3);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", einheitNr: 4,
      baustelle: SUED, wer: "Nadja Lager" });
    const { u, stand } = await lage(art.id);
    expect(einheitDraussen(art.id, 4, u.bewegungen)).toBe(false);
    expect(stand.draussen).toBe(0);
  });

  it("témoin : SORTIR un numéro au-dessus du Bestand reste refusé", async () => {
    const art = await gmsr(3);
    await expect(materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", einheitNr: 4,
      baustelle: NORD, wer: "Lager", empfaenger: "Bertil" })).rejects.toThrow("QR-Einheit liegt außerhalb des Bestands");
  });
});

describe("Audit n°8 · QR ③ — l'unité déclarée perdue quitte son porteur", () => {
  it("Verlust du n° 2 : le registre de l'unité la solde, et elle n'est plus « bei mir »", async () => {
    const art = await gmsr(4);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", einheitNr: 2, baustelle: NORD,
      wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const v = await materialRepository.verlustBuchen({ artikelId: art.id, art: "verlust", baustelle: NORD,
      einheitNr: 2, menge: 1, grund: "nicht auffindbar", wer: "Nadja Lager", empfaenger: "Bertil", ...RECHT });
    expect(v.einheitNr).toBe(2);
    const { u, art: a, stand } = await lage(art.id);
    expect(a.bestand).toBe(3);
    expect(stand.draussen).toBe(0);
    expect(einheitDraussen(art.id, 2, u.bewegungen)).toBe(false);
    expect(meinMaterial(u.inventar, u.bewegungen, "Bertil")).toEqual([]);
  });

  it("la perte d'une unité qui n'est pas sur ce chantier est refusée", async () => {
    const artId = await zweiChantiers();
    await expect(materialRepository.verlustBuchen({ artikelId: artId, art: "verlust", baustelle: NORD,
      einheitNr: 3, menge: 1, grund: "weg", wer: "Nadja Lager", ...RECHT }))
      .rejects.toThrow("Auf dieser Baustelle liegt nicht so viel");
  });

  it("l'écran passe le numéro d'unité de la ligne à la perte", () => {
    expect(VERFOLGUNG).toContain("menge: a.menge, grund: a.grund, wer, rolle: drole, einheitNr: b.einheitNr ?? null,");
  });
});
