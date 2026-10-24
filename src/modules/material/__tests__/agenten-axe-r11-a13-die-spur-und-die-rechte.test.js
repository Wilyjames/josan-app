// ============================================================
//  R11 · BATTERIE V10 — A13 (LA TRACE) + A1 (LES DROITS DU LIEU)
//                                                     · 03.09.2026
//
//  CE QUE LE DOSSIER DEMANDE (DOSSIERS/R11.md, III) :
//   A13 — « Chaque sortie, chaque retour, chaque storno : qui, quoi,
//         combien, motif ; on ecrit a QUI PORTE (n294) ; le journal du
//         magasin complet. »
//   A1  — « Qui sort, qui rend, qui storne (et la GF a ses pleins pouvoirs,
//         entree 161 jouee en R6, VERIFIEE ici sur Material-QR) ; le scan
//         du Mitarbeiter en son nom seul ; ecran ET reseau. »
//
//  A13 se relit par `verlaufListe("material")` — le lecteur REEL de l'ecran
//  Verlauf, jamais le journal prive `audit`. La garde n158 exige qu'aucun
//  acte n'y manque ; ce banc verifie en plus que la ligne PORTE ce qu'un
//  magasinier vient y chercher : la personne, la quantite, le motif,
//  l'ancien et le nouveau.
//
//  A1 se joue au NIVEAU MACHINE : la matrice des droits (`SCHREIB_BEREICHE`,
//  domaine `material`) est lue telle qu'elle est, et le domaine est joue
//  AVEC ses surcharges — le geste a l'ecran par les cinq comptes de role
//  reste au registre (K-0108). La frontiere R6 est nommee : `src/lib/roles.js`
//  se LIT ici, il ne s'ecrit pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import {
  darfSchreiben, schreibRollen, unentziehbar, schreibRechteFehler, SCHREIB_BEREICHE,
} from "../../../lib/roles.js";
import { positionsTraeger, meinMaterial } from "../logic.js";

const ID = "p-r11-funk";
const BAU = "P-R11-BAU";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-R11 Funkgerät", kategorie: "werkzeug",
      einheit: "Stück", bestand: 6, mindest: 1, preis: 240 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

const state = () => MEM[MATERIAL_KEY];
const bew = () => state().bewegungen;
const spur = async (aktion) =>
  (await verlaufListe("material")).filter((e) => e.aktion === aktion);

describe("R11 · A13 — le journal du magasin est complet et il NOMME", () => {
  it("le storno d'une sortie laisse QUI, QUOI, COMBIEN, POURQUOI, et l'ancien -> le nouveau", async () => {
    const aus = await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: "Alex Nguefack", empfaengerId: "alex-nguefack",
    });
    // Le motif est PFLICHT — un storno muet n'existe pas.
    await expect(materialRepository.ausgabeStornieren(aus.id, "Anna", "", { rolle: "material" }))
      .rejects.toThrow("Der Grund des Stornos ist Pflicht");

    await materialRepository.ausgabeStornieren(aus.id, "Anna", "Schicht abgesagt", { rolle: "material" });
    const [e] = await spur("ausgabe_storniert");
    expect(e, "le storno atteint le Verlauf").toBeTruthy();
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur, "QUI").toBe("Anna");
    expect(e.grund, "POURQUOI").toBe("Schicht abgesagt");
    expect(e.vorher).toBe("auf Baustelle");
    expect(e.nachher).toBe("storniert");
    expect(e.details.artikel, "QUOI").toBe("P-R11 Funkgerät");
    expect(e.details.menge, "COMBIEN").toBe(2);
    expect(e.details.baustelle).toBe(BAU);
    // Et le magasin a vraiment rendu : l'ecriture d'origine reste, marquee.
    expect(bew().find((b) => b.id === aus.id).storniert).toBe(true);
    expect(bew().filter((b) => b.quelle === "storno")).toHaveLength(1);
  });

  it("la decharge d'un homme — la seule porte qui lui retire le materiel du dos — est ecrite avec son motif", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: "Alex Nguefack", empfaengerId: "alex-nguefack",
    });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 2, maId: "alex-nguefack", maName: "Alex Nguefack",
      fotoId: "file:demo-mat-rueckgabe-foto", fotoName: "R11.jpg",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material",
      id: r.id, status: "akzeptiert", wer: "Anna", notiz: "Vollständig, Zustand ok",
    });
    const [e] = await spur("rueckgabe_freigegeben");
    expect(e.akteur).toBe("Anna");
    expect(e.vorher).toBe("pruefung");
    expect(e.nachher).toBe("akzeptiert");
    expect(e.grund).toBe("Vollständig, Zustand ok");
    expect(e.details.maName, "la ligne dit QUI est decharge").toBe("Alex Nguefack");
    expect(e.details.menge).toBe(2);
    expect(e.dateien, "la photo de la remise voyage avec la trace")
      .toEqual(["file:demo-mat-rueckgabe-foto"]);
    // La decharge est REELLE : l'homme ne porte plus rien.
    expect(meinMaterial(state().inventar, bew(), "Alex Nguefack")).toEqual([]);
  });

  it("le transfert trace ses DEUX bouts et son motif ; le rejeu ne double pas la ligne", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 4,
      wer: "Lager", empfaenger: "Alex Nguefack", empfaengerId: "alex-nguefack",
    });
    await materialRepository.transferBuchen({
      artikelId: ID, vonBaustelle: BAU, nachBaustelle: "P-R11-BAU-2", menge: 2,
      wer: "Anna", grund: "Kolonne umgesetzt", empfaenger: "Dorian Hellmann",
      empfaengerId: "dorian-hellmann",
    });
    const [e] = await spur("transfer");
    expect(e.vorher).toBe(BAU);
    expect(e.nachher).toBe("P-R11-BAU-2");
    expect(e.grund).toBe("Kolonne umgesetzt");
    expect(e.details.empfaenger, "on ecrit a QUI PORTE (n294), pas au precedent").toBe("Dorian Hellmann");
    expect(e.details.menge).toBe(2);
    // Le motif du transfert est Pflicht : sans lui, rien n'est ecrit.
    await expect(materialRepository.transferBuchen({
      artikelId: ID, vonBaustelle: BAU, nachBaustelle: "P-R11-BAU-3", menge: 1,
      wer: "Anna", grund: "", empfaenger: "Dorian Hellmann",
    })).rejects.toThrow("Der Grund des Transfers ist Pflicht");
    expect(await spur("transfer")).toHaveLength(1);
  });

  it("la position nomme TOUS ses porteurs, pas seulement le dernier servi (n294/n265)", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: "Alex Nguefack", empfaengerId: "alex-nguefack",
    });
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
    });
    const { traeger, ohneTraeger } = positionsTraeger(bew(), { artikelId: ID, baustelle: BAU, menge: 5 });
    expect(traeger.map((t) => t.name).sort()).toEqual(["Alex Nguefack", "Dorian Hellmann"]);
    expect(traeger.reduce((s, t) => s + t.menge, 0)).toBe(5);
    expect(ohneTraeger, "aucune piece anonyme").toBe(0);
    // Chacun porte SA quantite, jamais celle de tous.
    expect(traeger.find((t) => t.name === "Alex Nguefack").menge).toBe(2);
    expect(traeger.find((t) => t.name === "Dorian Hellmann").menge).toBe(3);
  });

  it("l'article lui-meme est un acte : creer, corriger, supprimer laissent leur ligne", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-A13 Warnleuchte", kategorie: "signalmittel", bestand: 5, preis: 30,
    });
    expect((await spur("artikel_angelegt"))[0].nachher).toContain("P-A13 Warnleuchte");
    await materialRepository.inventarFeld(a.id, "bestand", "7");
    const geaendert = (await spur("artikel_geaendert")).pop();
    expect(geaendert.vorher).toBe("bestand: 5");
    expect(geaendert.nachher).toBe("bestand: 7");
    await materialRepository.inventarLoeschen(a.id, "Artikel wird nicht mehr geführt");
    const [weg] = await spur("artikel_geloescht");
    expect(weg.nachher).toBeNull();
    expect(weg.details.name).toBe("P-A13 Warnleuchte");
  });
});

describe("R11 · A1 — les droits du lieu, lus dans la matrice (frontiere R6)", () => {
  it("le domaine material existe dans la matrice, et la Geschaeftsfuehrung y a ses pleins pouvoirs (entree 161)", () => {
    expect(SCHREIB_BEREICHE.material, "le magasin est un domaine LISIBLE").toBeTruthy();
    expect(SCHREIB_BEREICHE.material.label).toBe("Material");
    expect(darfSchreiben("material", "master")).toBe(true);
    expect(darfSchreiben("material", "chefin"), "la GF ecrit au magasin").toBe(true);
    expect(darfSchreiben("material", "material")).toBe(true);
    expect(darfSchreiben("material", "einsatzleiter")).toBe(true);
    // 24.10.2026, RE-VISEE T11 (Q1 du lot t10, tranchee par la coordination sous mandat) : le Teamleiter EST RENDU a MATERIAL_SCHREIBT (roles.js l.930) — le Wortlaut du 19.07 le NOMME titulaire du geste (l.924-927), et un ordre nomme bat la regle generale du 24.10. `DISPO_PLAN_SCHREIBT` (l.922) reste SANS lui : la l ordre du 24.10 nomme l Einsatztabelle en propre. Clause re-visee 1:1.
    expect(darfSchreiben("material", "teamleiter"), "le Wortlaut du 19.07 le NOMME au magasin").toBe(true);
    // Et personne d'autre par defaut : le magasin n'est pas une place publique.
    for (const fremd of ["lohn", "kraftstoff", "fuhrpark", "verwaltung", "statistiker", "lnb", "unterkunft"])
      expect(darfSchreiben("material", fremd), `${fremd} n'ecrit pas au magasin`).toBe(false);
  });

  it("une surcharge ne peut pas fermer la porte a ceux qui la reglent, ni retomber sur personne", () => {
    // La GF et l'Administrator sont indecochables sur ce domaine (Q9).
    // 24.10.2026, ORDRE DE WILFRID (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter ») — `unentziehbar` filtre `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
    expect(unentziehbar("material").sort()).toEqual(["chefin", "master"]);
    expect(schreibRechteFehler("material", []),
      "une liste vide ne change rien — et ne se laisse plus enregistrer en silence").toBeTruthy();
    expect(schreibRechteFehler("material", ["lohn"])).toBeTruthy();
    // Une surcharge VALABLE ouvre la porte a un profil de plus, sans perdre
    // l'Administrator.
    const over = { material: ["master", "chefin", "teamleiter", "material", "lohn"] };
    expect(darfSchreiben("material", "lohn", over)).toBe(true);
    expect(darfSchreiben("material", "master", over)).toBe(true);
    expect(schreibRollen("material", over)).toContain("lohn");
    // La liste standard sort en COPIE : la muter ne salit pas la matrice.
    const kopie = schreibRollen("material");
    kopie.push("fremd");
    expect(schreibRollen("material")).not.toContain("fremd");
  });

  it("le scan du Mitarbeiter est en son nom seul : la porte du retour exige SA quantite et SA photo", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: "Alex Nguefack", empfaengerId: "alex-nguefack",
    });
    // Un autre homme ne rend pas ce qu'il ne porte pas.
    await expect(materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 1, maId: "dorian-hellmann", maName: "Dorian Hellmann",
      fotoId: "file:demo-mat-rueckgabe-foto",
    })).rejects.toThrow("Rückgabemenge ist höher als die noch zugeordnete Menge");
    // Le porteur ne rend pas plus que ce qu'il porte.
    await expect(materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 3, maId: "alex-nguefack", maName: "Alex Nguefack",
      fotoId: "file:demo-mat-rueckgabe-foto",
    })).rejects.toThrow("Rückgabemenge ist höher als die noch zugeordnete Menge");
    // Et sans photo, rien ne part au controle.
    await expect(materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 1, maId: "alex-nguefack", maName: "Alex Nguefack",
    })).rejects.toThrow("Foto der Rückgabe ist Pflicht");
    expect(state().rueckgaben, "aucun refus n'a rien ecrit").toEqual([]);
  });

  it("une sortie sans destinataire est refusee : le materiel ne part jamais sans responsable", async () => {
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 1, wer: "Lager",
    })).rejects.toThrow("Empfänger ist Pflicht");
    // Et un destinataire NON prevu sur ce chantier exige un motif ecrit.
    await expect(materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 1, wer: "Lager",
      empfaenger: "Fremder Mann", empfaengerGeplant: false,
    })).rejects.toThrow("ein Grund ist Pflicht");
    expect(bew()).toEqual([]);
  });
});
