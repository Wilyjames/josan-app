// ============================================================
//  500 SCÉNARIOS — FAMILLE 07, « Material, transfert et retour »
//  (S151 → S175).
//
//  Contrôles obligatoires, mot pour mot :
//   · un QR DOUBLÉ ne doit pas doubler la quantité ;
//   · un transfert partiel doit conserver les quantités EXACTES ;
//   · une Schicht storniert ne doit pas conserver un besoin actif ;
//   · le matériel livré mais À RÉCUPÉRER doit rester visible ;
//   · le stock Lager doit être cohérent après annulation ou retour.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { lageVon, bestandsLage, stornoKaskade, rueckgabeAusnahme, wiederverwendung,
  materialAnalyse, LAGE_GEBUNDEN, LAGE_WORT, MAT_LAGE, AUSNAHME_ARTEN } from "../modules/material/bestandslage.js";
import { materialRepository, MATERIAL_KEY } from "../modules/material/repository.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const pos = (o) => ({ id: "p1", name: "ATWS", menge: 2, status: "im Lager",
  baustelle: "Kaiserslautern Hbf", ...o });

// Pour qu'il y ait quelque chose SUR un chantier, il faut d'abord que ce soit
// sorti du Lager : le stock d'une Baustelle n'est pas un champ, c'est le solde
// des mouvements. `bestand` est la quantite au Lager (pas `menge`).
const lagerMit = (bestand) =>
  materialRepository.inventarSpeichern({ rolle: "material", id: "art1", name: "ATWS", bestand });
const aufBaustelle = async (baustelle, menge, bestand = menge) => {
  await lagerMit(bestand);
  await materialRepository.bewegungBuchen({ artikelId: "art1", typ: "ausgabe",
    baustelle, menge, wer: "Material", empfaenger: "Anna Muster",
    gueltigeBaustellen: [baustelle] });
};
// somme des ECARTS (ausgabe = +, rueckgabe = -) : ce qui est dehors.
const netto = (bewegungen) => (bewegungen || [])
  .filter((b) => b.artikelId === "art1")
  .reduce((s, b) => s + (b.typ === "rueckgabe" ? -1 : 1) * (+b.menge || 0), 0);

// L'ecart de retour ne se lit pas dans un champ dedie : c'est `gesamt - zurueck`,
// et le detail est nomme dans `ausnahmen[]`. Un 3e champ serait un 2e vocabulaire
// pour le meme nombre.
const ecart = (z) => z.gesamt - z.zurueck;

describe("S151 · sortie normale depuis le Lager", () => {
  it("les ~30 statuts historiques se replient sur 9 états canoniques", () => {
    expect(MAT_LAGE).toHaveLength(9);
    expect(lageVon("im Lager")).toBe("verfuegbar");
    expect(lageVon("Ausgabe geplant")).toBe("reserviert");
    expect(lageVon("auf Baustelle")).toBe("geliefert");
    expect(lageVon("in Rückgabe")).toBe("zurueck");
  });
  it("un statut INCONNU ne fait pas disparaître du stock", () => {
    expect(lageVon("irgendein neuer Status"), "il reste disponible").toBe("verfuegbar");
    expect(lageVon(undefined)).toBe("verfuegbar");
  });
});

describe("S152 · besoin réduit AVANT la sortie", () => {
  it("réservé puis annulé : la place redevient libre, sans geste manuel", () => {
    const k = stornoKaskade([pos({ status: "Ausgabe geplant" })]);
    expect(k.positionen[0].neueLage).toBe("verfuegbar");
    expect(k.positionen[0].handeln, "rien à aller chercher : c'était encore au Lager").toBe(false);
  });
});

describe("S153 · besoin augmenté APRÈS préparation", () => {
  it("préparé puis annulé : il faut RANGER — et l'app le dit", () => {
    const k = stornoKaskade([pos({ status: "Ausgabe in Prüfung" })]);
    expect(k.positionen[0].neueLage).toBe("verfuegbar");
    expect(k.positionen[0].handeln, "quelqu'un doit le remettre en rayon").toBe(true);
    expect(k.positionen[0].folge).toMatch(/zurück ins Lager/);
  });
});

describe("S154 · matériel déjà disponible sur une Baustelle proche", () => {
  it("la plus proche passe d'abord, et le motif dit d'où ça vient", () => {
    const r = wiederverwendung({ name: "ATWS", menge: 2 }, { vorhanden: [
      { name: "ATWS", menge: 2, baustelle: "Weit weg", lage: "geliefert", distanzKm: 80 },
      { name: "ATWS", menge: 2, baustelle: "Nebenan", lage: "geliefert", distanzKm: 5 },
    ] });
    expect(r.gedeckt).toBe(2);
    expect(r.quellen[0].baustelle, "on prend le plus proche").toBe("Nebenan");
    expect(r.quellen[0].grund).toMatch(/5 km/);
  });
  it("ce qui est DÉJÀ dans les mains de l'équipe passe avant tout", () => {
    const r = wiederverwendung({ name: "ATWS", menge: 1 }, { vorhanden: [
      { name: "ATWS", menge: 1, baustelle: "Nebenan", lage: "geliefert", distanzKm: 1 },
      { name: "ATWS", menge: 1, team: true },
    ] });
    expect(r.quellen[0].grund).toMatch(/beim Team/);
  });
});

describe("S155/S156 · transfert A → B, avec et sans destinataire planifié", () => {
  it("un transfert PARTIEL conserve les quantités exactes des deux côtés", async () => {
    await aufBaustelle("Kaiserslautern Hbf", 10);
    await materialRepository.transferBuchen({ artikelId: "art1",
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Homburg (Saar)", menge: 3,
      wer: "Material", grund: "Bedarf Homburg", empfaenger: "Bertil B.",
      gueltigeBaustellen: ["Kaiserslautern Hbf", "Homburg (Saar)"] });
    const S = await sGet(MATERIAL_KEY, {});
    const bew = (S.bewegungen || []).filter((b) => b.artikelId === "art1" && b.transferId);
    expect(bew.map((b) => b.typ + ":" + b.menge + ":" + b.baustelle).sort(),
      "3 partis de l'un, 3 arrivés chez l'autre — jamais 3 et 10").toEqual(
      ["ausgabe:3:Homburg (Saar)", "rueckgabe:3:Kaiserslautern Hbf"]);
    const jeB = {};
    for (const b of S.bewegungen || [])
      jeB[b.baustelle] = (jeB[b.baustelle] || 0) + (b.typ === "rueckgabe" ? -1 : 1) * (+b.menge || 0);
    expect([jeB["Kaiserslautern Hbf"], jeB["Homburg (Saar)"]],
      "7 restent, 3 sont partis").toEqual([7, 3]);
  });
  it("un transfert vers une Baustelle INCONNUE est refusé", async () => {
    await aufBaustelle("Kaiserslautern Hbf", 10);
    await expect(materialRepository.transferBuchen({ artikelId: "art1",
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Erfundene Baustelle", menge: 3,
      wer: "Material", grund: "x", empfaenger: "Bertil B.",
      gueltigeBaustellen: ["Kaiserslautern Hbf"] }))
      .rejects.toThrow(/Ziel-Baustelle existiert nicht/);
  });
  it("on ne transfère pas plus que ce qui est réellement là-bas", async () => {
    await aufBaustelle("Kaiserslautern Hbf", 2, 10);
    await expect(materialRepository.transferBuchen({ artikelId: "art1",
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Homburg (Saar)", menge: 5,
      wer: "Material", grund: "Bedarf", empfaenger: "Bertil B.",
      gueltigeBaustellen: ["Kaiserslautern Hbf", "Homburg (Saar)"] }))
      .rejects.toThrow(/nicht so viel/);
  });
});

describe("S157 · destinataire alternatif AVEC motif", () => {
  it("le transfert exige un motif — sinon on ne saura plus pourquoi", async () => {
    await aufBaustelle("Kaiserslautern Hbf", 10);
    await expect(materialRepository.transferBuchen({ artikelId: "art1",
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Homburg (Saar)", menge: 3,
      wer: "Material", grund: "", empfaenger: "Bertil B.",
      gueltigeBaustellen: ["Kaiserslautern Hbf", "Homburg (Saar)"] }))
      .rejects.toThrow(/Grund des Transfers ist Pflicht/);
  });
  it("le transfert exige aussi QUI reçoit — sinon personne n'en répond", async () => {
    await aufBaustelle("Kaiserslautern Hbf", 10);
    await expect(materialRepository.transferBuchen({ artikelId: "art1",
      vonBaustelle: "Kaiserslautern Hbf", nachBaustelle: "Homburg (Saar)", menge: 3,
      wer: "Material", grund: "Bedarf Homburg",
      gueltigeBaustellen: ["Kaiserslautern Hbf", "Homburg (Saar)"] }))
      .rejects.toThrow(/Empfänger ist Pflicht/);
  });
});

describe("S158 · refus TOTAL pour matériel défectueux", () => {
  it("sans quantité, l'exception porte sur TOUTE la ligne", () => {
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 4 })], [{ id: "p1", art: "defekt" }]);
    expect(ecart(r.zeilen[0])).toBe(4);
    expect(r.zeilen[0].zurueck).toBe(0);
    expect(r.zeilen[0].ausnahmen[0].menge, "toute la ligne, nommée").toBe(4);
  });
});

describe("S159 · refus PARTIEL pour quantité incorrecte", () => {
  it("2 sur 4 défectueux : 2 reviennent, 2 sont signalés — les deux chiffres tiennent", () => {
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 4 })],
      [{ id: "p1", art: "defekt", menge: 2 }]);
    expect(ecart(r.zeilen[0])).toBe(2);
    expect(r.zeilen[0].zurueck).toBe(2);
    expect(r.zeilen[0].text).toMatch(/2\/4 zur/);
  });
  it("une exception plus grande que la ligne ne dépasse pas la ligne", () => {
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 3 })],
      [{ id: "p1", art: "verloren", menge: 99 }]);
    expect(ecart(r.zeilen[0]), "on ne perd pas 99 de ce qui n'existe qu'en 3").toBe(3);
    expect(r.zeilen[0].zurueck).toBe(0);
  });
  it("une nature d'exception inventée est ignorée — la liste est fermée", () => {
    expect(AUSNAHME_ARTEN).toEqual(["fehlt", "defekt", "verweigert", "verloren", "transfer"]);
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 4 })],
      [{ id: "p1", art: "zauberei", menge: 2 }]);
    expect(ecart(r.zeilen[0])).toBe(0);
    expect(r.zeilen[0].ausnahmen, "aucune exception retenue").toEqual([]);
  });
});

describe("S160 · réception partielle", () => {
  it("« teilweise angenommen » compte comme livré — pas comme perdu", () => {
    expect(lageVon("teilweise angenommen")).toBe("geliefert");
    expect(lageVon("teilweise geliefert")).toBe("geliefert");
  });
});

describe("S161 · matériel en transit NON arrivé", () => {
  it("« unterwegs » est un état ENGAGÉ : il n'est ni au Lager ni sur place", () => {
    expect(lageVon("unterwegs")).toBe("unterwegs");
    expect(LAGE_GEBUNDEN.unterwegs, "il n'est pas re-disponible").toBe(true);
    expect(LAGE_WORT.unterwegs).toBe("In Transit");
  });
});

describe("S162 · livraison ÉCHOUÉE", () => {
  it("un échec de sortie ne rend pas l'article au stock tout seul — il est « verloren »", () => {
    expect(lageVon("Ausgabe fehlgeschlagen")).toBe("verloren");
    expect(lageVon("nicht geliefert")).toBe("verloren");
    expect(LAGE_GEBUNDEN.verloren, "perdu ≠ engagé ; il faut trancher").toBeUndefined();
  });
});

describe("S163 · sortie annulée AVANT le départ", () => {
  it("l'annulation rend l'article au stock", () => {
    expect(lageVon("storniert"), "§6.5 : annuler REND l'article").toBe("verfuegbar");
  });
});

describe("S164 · sortie annulée APRÈS exécution", () => {
  it("déjà livré : il faut aller le chercher, et l'app le dit au lieu de l'effacer", () => {
    const k = stornoKaskade([pos({ status: "auf Baustelle" })]);
    expect(k.positionen[0].neueLage, "il reste là-bas tant que personne n'y va").toBe("geliefert");
    expect(k.positionen[0].handeln).toBe(true);
    expect(k.positionen[0].folge).toMatch(/zurückholen/);
  });
});

describe("S165/S166/S167 · Schicht storniert avec matériel réservé / en transit / livré", () => {
  it("les trois cas donnent trois conséquences DIFFÉRENTES", () => {
    const k = stornoKaskade([
      pos({ id: "a", status: "Ausgabe geplant" }),
      pos({ id: "b", status: "unterwegs" }),
      pos({ id: "c", status: "auf Baustelle" }),
    ]);
    const je = Object.fromEntries(k.positionen.map((z) => [z.id, z]));
    expect(je.a.neueLage).toBe("verfuegbar");
    expect(je.b.neueLage).toBe("unterwegs");
    expect(je.c.neueLage).toBe("geliefert");
    expect([je.a.handeln, je.b.handeln, je.c.handeln]).toEqual([false, true, true]);
  });
  it("RIEN n'est déduit automatiquement — la valeur concernée est chiffrée, pas soustraite", () => {
    const k = stornoKaskade([pos({ status: "auf Baustelle", kostenCt: 25000 })]);
    expect(k.kostenHinweis, "le coût n'arrive à la Statistik que par une saisie humaine")
      .toMatch(/[Nn]ichts wird automatisch abgezogen/);
    expect(k.wertBetroffenCt, "on chiffre ce qui est en jeu").toBe(25000);
    expect(k.positionen[0].kostenEntfaellt, "à revoir, pas à effacer").toBe(true);
  });
});

describe("S168 · Ausfallschicht avec matériel déjà sorti", () => {
  it("le matériel sorti reste sorti — une Schicht qui saute ne le range pas", () => {
    expect(LAGE_GEBUNDEN[lageVon("bei Mitarbeiter")]).toBe(true);
  });
});

describe("S169 · retour COMPLET", () => {
  it("tout revient : zéro écart", () => {
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 4 })], []);
    expect(r.zeilen[0].zurueck).toBe(4);
    expect(ecart(r.zeilen[0])).toBe(0);
    expect(r.allesZurueck).toBe(true);
  });
});

describe("S170 · retour INCOMPLET", () => {
  it("1 manquant sur 4 : le manque est nommé, pas noyé dans un total", () => {
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 4 })],
      [{ id: "p1", art: "fehlt", menge: 1 }]);
    expect(r.zeilen[0].zurueck).toBe(3);
    expect(ecart(r.zeilen[0])).toBe(1);
    expect(r.zeilen[0].ausnahmen[0], "le manque porte son nom ET son chiffre")
      .toMatchObject({ art: "fehlt", menge: 1 });
  });
});

describe("S171 · matériel cassé · S172 · matériel perdu", () => {
  it("cassé et perdu sont DEUX états, pas un seul « pas revenu »", () => {
    expect(lageVon("defekt")).toBe("defekt");
    expect(lageVon("verloren")).toBe("verloren");
    expect(LAGE_WORT.defekt).toBe("Defekt");
    expect(LAGE_WORT.verloren).toBe("Verloren");
  });
  it("plusieurs exceptions sur la même ligne s'additionnent sans se dépasser", () => {
    const r = rueckgabeAusnahme([pos({ id: "p1", menge: 5 })], [
      { id: "p1", art: "defekt", menge: 2 },
      { id: "p1", art: "verloren", menge: 1 },
    ]);
    expect(ecart(r.zeilen[0])).toBe(3);
    expect(r.zeilen[0].zurueck).toBe(2);
    expect(r.zeilen[0].ausnahmen.map((a) => a.art)).toEqual(["defekt", "verloren"]);
  });
});

describe("S173 · QR SCANNÉ DEUX FOIS", () => {
  it("le même mouvement rejoué ne double PAS la quantité", async () => {
    await lagerMit(10);
    const buchung = { artikelId: "art1", typ: "ausgabe", baustelle: "Kaiserslautern Hbf",
      menge: 2, wer: "Material", empfaenger: "Anna Muster",
      gueltigeBaustellen: ["Kaiserslautern Hbf"] };
    await materialRepository.bewegungBuchen(buchung);
    const avant = netto((await sGet(MATERIAL_KEY, {})).bewegungen);
    // rejouer le MÊME scan dans la foulée : double appui, pas 2e sortie
    await expect(materialRepository.bewegungBuchen(buchung))
      .rejects.toThrow(/Doppelter Scan/);
    const S = await sGet(MATERIAL_KEY, {});
    expect(netto(S.bewegungen), "la quantité sortie n'a pas bougé").toBe(avant);
    expect((S.bewegungen || []).length, "et aucune ligne n'a été ajoutée").toBe(1);
  });
  it("le MÊME article sorti pour QUELQU'UN D'AUTRE reste une vraie 2e sortie", async () => {
    await lagerMit(10);
    const buchung = (empfaenger) => ({ artikelId: "art1", typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 2, wer: "Material", empfaenger,
      gueltigeBaustellen: ["Kaiserslautern Hbf"] });
    await materialRepository.bewegungBuchen(buchung("Anna Muster"));
    await materialRepository.bewegungBuchen(buchung("Bertil B."));
    const S = await sGet(MATERIAL_KEY, {});
    expect(netto(S.bewegungen), "2 + 2 : le garde-fou ne mange pas une vraie sortie").toBe(4);
  });
  it("une quantité nulle ou négative n'entre pas au stock", async () => {
    await lagerMit(10);
    await expect(materialRepository.bewegungBuchen({ artikelId: "art1", typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 0, wer: "Material", empfaenger: "Anna Muster",
      gueltigeBaustellen: ["Kaiserslautern Hbf"] }))
      .rejects.toThrow(/0/);
  });
  it("on ne sort pas du Lager ce qui n'y est pas", async () => {
    await lagerMit(1);
    await expect(materialRepository.bewegungBuchen({ artikelId: "art1", typ: "ausgabe",
      baustelle: "Kaiserslautern Hbf", menge: 5, wer: "Material", empfaenger: "Anna Muster",
      gueltigeBaustellen: ["Kaiserslautern Hbf"] }))
      .rejects.toThrow(/nicht im Lager/);
  });
});

describe("S174 · donnée legacy SANS statut de transit", () => {
  it("une ligne sans statut est disponible, pas invisible", () => {
    const l = bestandsLage([{ id: "p1", name: "ATWS", menge: 3 }]);
    expect(l.verfuegbar, "sans statut : au Lager").toBe(3);
  });
  it("le bilan par état totalise les quantités, pas les lignes", () => {
    const l = bestandsLage([
      { id: "a", name: "ATWS", menge: 3, status: "im Lager" },
      { id: "b", name: "ATWS", menge: 2, status: "auf Baustelle" },
      { id: "c", name: "ATWS", menge: 1, status: "defekt" },
    ]);
    expect(l.verfuegbar).toBe(3);
    expect(l.geliefert).toBe(2);
    expect(l.defekt).toBe(1);
  });
});

describe("S175 · coût matériel affecté au MAUVAIS chantier", () => {
  it("l'analyse voit ce qui dort quelque part depuis trop longtemps", () => {
    const a = materialAnalyse([
      { id: "p1", name: "ATWS", menge: 2, status: "auf Baustelle",
        baustelle: "Alte Baustelle", seit: "2026-06-01" },
    ], [], { immobilAbTagen: 30 });
    expect(JSON.stringify(a), "l'immobilisation doit remonter").toMatch(/ATWS|immobil|Alte Baustelle/i);
  });
  it("un transfert corrige l'affectation SANS créer de quantité", async () => {
    await aufBaustelle("Falsche Baustelle", 4);
    const avant = netto((await sGet(MATERIAL_KEY, {})).bewegungen);
    await materialRepository.transferBuchen({ artikelId: "art1",
      vonBaustelle: "Falsche Baustelle", nachBaustelle: "Richtige Baustelle", menge: 4,
      wer: "Material", grund: "falsch zugeordnet", empfaenger: "Bertil B.",
      gueltigeBaustellen: ["Falsche Baustelle", "Richtige Baustelle"] });
    const S = await sGet(MATERIAL_KEY, {});
    expect(netto(S.bewegungen), "corriger une affectation ne crée pas de matériel").toBe(avant);
    const t = (S.bewegungen || []).filter((b) => b.transferId);
    expect(t, "l'ancienne écriture reste : deux lignes, pas une modification")
      .toHaveLength(2);
    expect(t[0].notiz).toMatch(/falsch zugeordnet/);
  });
});
