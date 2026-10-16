// ============================================================
//  R11 · BATTERIE V10 — A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT)
//                     + A3 (LE CYCLE DE VIE)   ·   03.09.2026
//
//  CE QUE LE DOSSIER DEMANDE (DOSSIERS/R11.md, III) :
//   A2 — « Une unite suivie : etiquetee, sortie, portee, transferee,
//        rendue ; le compteur draussen a chaque pas, et jamais deux fois
//        (n264). »
//   A3 — « Un article : cree, etiquete, sorti, rendu, inventorie, supprime
//        (la boite nomme sa cible, l.222) ; une position : ouverte, portee,
//        soldee. »
//
//  METHODE. Aucune supposition, aucun etat fabrique a la main : chaque pas
//  passe par `materialRepository` sur le magasin en memoire (le chemin de la
//  recette), et chaque nombre est RELU sur l'etat reellement stocke, par les
//  lecteurs que les ecrans utilisent (`artikelStand`, `echtzeitUebersicht`,
//  `meinMaterial`, `einheitHalter`, `lagerInventar`).
//
//  « Jamais deux fois » (n264) se mesure la ou le defaut vivait : l'apercu
//  temps reel — un porteur qui compte pour deux se voit en additionnant les
//  parts des porteurs d'une position et en les comparant a ce qui est dehors.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import {
  artikelStand, matEinheitCode, scanArtikel, qrEinheiten, einheitHalter,
  einheitDraussen, einheitFehler, echtzeitUebersicht, positionsTraeger,
  traegerAnteile, meinMaterial, lagerInventar, artikelLoeschreichweite,
} from "../logic.js";

const ID = "p-r11-laptop";
const BAU = "P-R11-BAU";
const MA = "Dorian Hellmann";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = {
    inventar: [{
      id: ID, name: "P-R11 Laptop", kategorie: "buero_it", einheit: "Stück",
      bestand: 3, mindest: 0, preis: 900, qrAnzahl: 3,
    }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

const state = () => MEM[MATERIAL_KEY];
const artikel = () => state().inventar.find((a) => a.id === ID);
const bew = () => state().bewegungen;

describe("R11 · A2 — une unite numerotee suivie de bout en bout", () => {
  it("etiquetee, scannee, sortie, portee, rendue : le compteur dit le meme nombre a chaque pas", async () => {
    // ① ETIQUETEE — l'imprimeuse ne tire que ce que le magasin possede
    //    (Q56 : le Bestand est le plafond des DEUX branches).
    expect(qrEinheiten(artikel())).toEqual([1, 2, 3]);
    const code = matEinheitCode(artikel(), 2);
    expect(code).toBe("M-LAPTOP-002");

    // ② LA LOUPE TROUVE CE QUE L'IMPRIMEUSE ECRIT (n300).
    const gelesen = scanArtikel(code, state().inventar);
    expect(gelesen).toMatchObject({ artikelId: ID, einheitNr: 2 });

    // ③ AVANT LE GESTE : le juge pur ne refuse rien (l'unite est au Lager).
    expect(einheitFehler({ artikel: artikel(), artikelId: ID, einheitNr: 2, typ: "ausgabe" }, bew())).toBeNull();

    // Pas 0 — rien dehors.
    expect(artikelStand(artikel(), bew())).toMatchObject({ bestand: 3, draussen: 0, imLager: 3 });

    // ④ SORTIE de l'unite n° 2 (menge forcee a 1 par le magasin).
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, einheitNr: 2,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    const nach1 = artikelStand(artikel(), bew());
    expect(nach1.draussen, "une unite sortie = UN dehors, jamais deux").toBe(1);
    expect(nach1.imLager).toBe(2);
    expect(nach1.jeBaustelle[BAU]).toBe(1);

    // ⑤ PORTEE — l'objet est chez son dernier destinataire, et chez lui SEUL.
    expect(einheitDraussen(ID, 2, bew())).toBe(true);
    expect(einheitHalter(ID, 2, bew())).toMatchObject({ empfaenger: MA, baustelle: BAU });
    expect(einheitHalter(ID, 1, bew()), "l'unite n° 1 n'a jamais bouge").toBeNull();

    // ⑥ L'APERCU TEMPS REEL NE COMPTE JAMAIS POUR DEUX (n264).
    const uebersicht = echtzeitUebersicht({
      inventar: state().inventar, bewegungen: bew(), weeks: [], rueckgaben: state().rueckgaben,
    });
    const gesamtDraussen = uebersicht
      .filter((p) => p.material === "P-R11 Laptop" && p.baustelle === BAU)
      .reduce((s, p) => s + (p.menge || 0), 0);
    expect(gesamtDraussen, "l'apercu montre exactement ce qui est dehors").toBe(1);
    const traeger = positionsTraeger(bew(), { artikelId: ID, baustelle: BAU, menge: 1 });
    expect(traeger.traeger.map((t) => t.name)).toEqual([MA]);
    expect(traeger.ohneTraeger, "aucune piece dehors sans porteur").toBe(0);
    const { anteile } = traegerAnteile(bew(), { artikelId: ID, baustelle: BAU, menge: 1 });
    expect(anteile.reduce((s, t) => s + (t.menge || 0), 0),
      "la somme des parts des porteurs ne depasse jamais ce qui est dehors").toBe(1);

    // ⑦ CHEZ L'HOMME : une seule ligne, une seule piece.
    const beiIhm = meinMaterial(state().inventar, bew(), MA);
    expect(beiIhm.filter((x) => x.artikelId === ID).map((x) => x.menge)).toEqual([1]);

    // ⑧ RENDUE — par la porte du controle (photo obligatoire), puis freigabe.
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, einheitNr: 2, maId: "dorian-hellmann", maName: MA,
      fotoId: "file:demo-mat-rueckgabe-foto", fotoName: "R11.jpg",
    });
    expect(artikelStand(artikel(), bew()).draussen,
      "une Ruckgabe en PRUFUNG ne bouge pas encore le comptoir").toBe(1);
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Lager" });

    const nach2 = artikelStand(artikel(), bew());
    expect(nach2.draussen, "l'unite est rentree : plus rien dehors").toBe(0);
    expect(nach2.imLager).toBe(3);
    expect(einheitHalter(ID, 2, bew()), "rentree = chez PERSONNE (n293)").toBeNull();
    expect(meinMaterial(state().inventar, bew(), MA).filter((x) => x.artikelId === ID)).toEqual([]);

    // ⑨ ET LE TABLEAU DU LAGER DIT LE MEME NOMBRE QUE LE COMPTOIR.
    const zeile = lagerInventar(state().inventar, [], { bewegungen: bew() })[0];
    expect(zeile.verfuegbar).toBe(nach2.imLager);
    expect(zeile.draussen).toBe(0);
  });

  it("le transfert d'une position deplace le nombre sans jamais l'inventer", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 2,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    expect(artikelStand(artikel(), bew()).jeBaustelle).toEqual({ [BAU]: 2 });

    await materialRepository.transferBuchen({
      artikelId: ID, vonBaustelle: BAU, nachBaustelle: "P-R11-BAU-2", menge: 2,
      wer: "Lager", grund: "Umzug der Kolonne", empfaenger: "Alex Nguefack",
      empfaengerId: "alex-nguefack",
    });
    const st = artikelStand(artikel(), bew());
    expect(st.jeBaustelle, "le transfert solde la source et ouvre la cible").toEqual({ "P-R11-BAU-2": 2 });
    expect(st.draussen, "le total dehors est INCHANGE — un transfert ne cree rien").toBe(2);
    expect(st.imLager).toBe(1);
  });
});

describe("R11 · A3 — le cycle de vie de l'article et celui de la position", () => {
  it("cree, etiquete, sorti, rendu, inventorie, supprime — et la boite NOMME sa cible", async () => {
    // CREE — par la porte du formulaire.
    const neu = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-A3 Kabeltrommel", kategorie: "werkzeug", einheit: "Stück",
      bestand: 4, mindest: 1, preis: 55,
    });
    expect(neu.id).toBeTruthy();
    expect(artikelStand(neu, bew())).toMatchObject({ bestand: 4, draussen: 0, imLager: 4 });

    // ETIQUETE — un code lisible, sans unite (article groupe).
    expect(qrEinheiten(neu)).toEqual([null]);

    // SORTI — la position s'ouvre.
    await materialRepository.bewegungBuchen({
      artikelId: neu.id, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: MA, empfaengerId: "dorian-hellmann",
    });
    const nach = state().inventar.find((a) => a.id === neu.id);
    expect(artikelStand(nach, bew()).jeBaustelle[BAU]).toBe(3);

    // RENDU en partie — la position reste OUVERTE (2 rendus, 1 dehors).
    await materialRepository.bewegungBuchen({
      artikelId: neu.id, typ: "rueckgabe", baustelle: BAU, menge: 2, wer: "Lager",
    });
    expect(artikelStand(nach, bew()).jeBaustelle[BAU], "position portee, pas soldee").toBe(1);

    // INVENTORIE — la reprise a la table passe par la porte discrete, qui
    // juge desormais avec le juge du formulaire (Q57 : la virgule DE se lit).
    await materialRepository.inventarFeld(neu.id, "preis", "12,50");
    expect(state().inventar.find((a) => a.id === neu.id).preis).toBe(12.5);

    // SOLDEE — le dernier retour ferme la position.
    await materialRepository.bewegungBuchen({
      artikelId: neu.id, typ: "rueckgabe", baustelle: BAU, menge: 1, wer: "Lager",
    });
    expect(artikelStand(state().inventar.find((a) => a.id === neu.id), bew()).jeBaustelle).toEqual({});

    // SUPPRIME — la boite NOMME sa cible et le prix du geste (l.222, n391).
    const ziel = state().inventar.find((a) => a.id === neu.id);
    const portee = artikelLoeschreichweite(ziel, { bewegungen: bew(), rueckgaben: state().rueckgaben });
    expect(portee.name, "la boite dit LAQUELLE des lignes elle efface").toBe("P-A3 Kabeltrommel");
    expect(portee.bewegungen, "elle dit combien d ecritures partent avec l article").toBe(3);
    expect(portee.draussen).toBe(0);
    await materialRepository.inventarLoeschen(neu.id, "Artikel wird nicht mehr geführt");
    expect(state().inventar.find((a) => a.id === neu.id)).toBeUndefined();
    expect(bew().filter((b) => b.artikelId === neu.id), "aucun orphelin au suivi").toEqual([]);
  });
});
