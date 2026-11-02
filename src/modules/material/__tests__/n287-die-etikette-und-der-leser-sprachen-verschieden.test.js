// ============================================================
//  n°287 — L'ÉTIQUETTE ET LE LECTEUR NE PARLAIENT PAS LA MÊME LANGUE.
//
//  MESURÉ EN PRODUCTION le 20.08 (chunk `index-B2n9kXbV.js`, profil
//  Administrator), en jouant le TEST 60 « QR ET ÉTIQUETTES ».
//
//  ① DEUX ARTICLES, UNE SEULE ÉTIQUETTE LISIBLE.
//     « Material-QR ▸ 📦 Artikel ▸ 🖨 Etiketten drucken » (Alle Artikel,
//     Baustellen-Lager) sort 17 étiquettes. DEUX portent le MÊME code :
//         🚧 FA Magnet               · FA · Absperrung        · M-MAGNET
//         🚩 Gleismagnet bis 1000 Hz · Signalisierung         · M-MAGNET
//     Puis, dans « 📷 Scannen », le champ dont le libellé dit lui-même
//     « steht unter dem QR » : la saisie de « M-MAGNET » ouvre
//         « 📦 FA Magnet · Absperrung · 0 im Lager »
//     sans un mot. L'homme qui tient le Gleismagnet et tape le code
//     imprimé sur SON étiquette book sur l'autre article — et son
//     étiquette à lui n'ouvre jamais son article.
//     Ce n'est pas un accident de saisie : les deux articles sont livrés
//     dans `MATERIAL_STAMMDATEN` (`std-fa-magnet`, `std-gleismagnet`) et
//     leurs six derniers caractères sont les mêmes. Toute installation de
//     JOSAN porte la collision dès le premier jour.
//
//  ② LE CODE QUE L'APP IMPRIME, L'APP LE REFUSE.
//     Einzel-QR activé sur la catégorie « Sonstiges », l'article
//     P-TEST40-Kegel (Bestand 10) sort 10 étiquettes :
//         M-DAFD86-001 … M-DAFD86-010
//     Saisi tel quel dans le même champ : toast rouge
//         « Kein Artikel zu diesem Code gefunden »
//     alors que « M-DAFD86 » — le code SANS le suffixe que l'app vient
//     d'imprimer — ouvre bien « 📦 P-TEST40-Kegel · 4 im Lager ·
//     6 draußen · Bestand gesamt: 10 ».
//
//  LA CAUSE — famille (ii), une valeur que personne ne lit.
//  `scanArtikel` résolvait par `list.find(...)` : le SECOND candidat était
//  jeté sans être vu, donc l'ambiguïté n'existait pour personne. Et le
//  suffixe d'unité, écrit par `etikettenDrucken`, n'était lu par aucune
//  des trois portes de résolution.
//
//  LE SOLL n'est PAS tiré du code corrigé :
//   · il vient de l'étiquette elle-même — ce qu'une étiquette porte doit
//     désigner UN objet, et le code qu'une machine imprime, la même
//     machine doit le lire ;
//   · et de la loi de campagne du 09.08 : un refus exige son motif — on
//     nomme les articles qui se disputent le code, on n'en choisit pas un.
//
//  DEUX ÉTAGES :
//   UNIT  — la règle par la surface exportée du module, sur les
//           Stammdaten LIVRÉES (pas un inventaire inventé pour l'occasion).
//   KETTE — les vrais modules voisins, dans les deux sens :
//           · AMONT   `materialRepository` (magasin réel, ensemencement
//             réel des Stammdaten) → `scanArtikel` ;
//           · AVAL    `lib/qr.js` + `qrEinheiten` + `matArtikelCode` (la
//             chaîne d'impression réelle) → `scanArtikel` : ce que
//             l'imprimeuse écrit, le lecteur le rend.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { matDeepLink } from "../../../lib/qr.js";
import {
  MATERIAL_STAMMDATEN, matArtikelCode, scanArtikel, scanArtikelId,
  matCodeMehrdeutig, matCodeKollisionen, qrEinheiten,
} from "../logic.js";

/** Les deux articles LIVRÉS qui se disputent « M-MAGNET », mesurés à
 *  l'écran le 20.08. */
const FA_MAGNET = MATERIAL_STAMMDATEN.find((a) => a.id === "std-fa-magnet");
const GLEISMAGNET = MATERIAL_STAMMDATEN.find((a) => a.id === "std-gleismagnet");

/** L'article de campagne dont les 10 étiquettes ont été imprimées. */
const KEGEL = { id: "mat-9f2c1dafd86", name: "P-TEST40-Kegel", kategorie: "sonstiges",
  gruppe: "Sonstiges", einheit: "Stück", bestand: 10, mindest: 0 };

// ============================================================
//  UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n287 UNIT — un code qui désigne deux articles est refusé en les nommant", () => {
  it("la collision des Stammdaten LIVRÉES existe et est reconnue comme telle", () => {
    // Le constat d'écran, rejoué sur la source : deux articles, un code.
    expect(FA_MAGNET, "FA Magnet est bien livré").toBeTruthy();
    expect(GLEISMAGNET, "Gleismagnet bis 1000 Hz est bien livré").toBeTruthy();
    expect(matArtikelCode(FA_MAGNET)).toBe("M-MAGNET");
    expect(matArtikelCode(GLEISMAGNET)).toBe("M-MAGNET");

    const kollisionen = matCodeKollisionen(MATERIAL_STAMMDATEN);
    expect(kollisionen.has("M-MAGNET"), "l'inventaire livré porte la collision").toBe(true);
    expect(kollisionen.get("M-MAGNET").map((a) => a.id).sort())
      .toEqual(["std-fa-magnet", "std-gleismagnet"]);
  });

  it("chaque article nomme celui qui lui vole son code", () => {
    expect(matCodeMehrdeutig(GLEISMAGNET, MATERIAL_STAMMDATEN)).toEqual(["FA Magnet"]);
    expect(matCodeMehrdeutig(FA_MAGNET, MATERIAL_STAMMDATEN)).toEqual(["Gleismagnet bis 1000 Hz"]);
    // Un article dont le code est unique ne porte AUCUNE alerte.
    const gmsr = MATERIAL_STAMMDATEN.find((a) => a.id === "std-gmsr");
    expect(matCodeMehrdeutig(gmsr, MATERIAL_STAMMDATEN)).toEqual([]);
  });

  it("« M-MAGNET » n'ouvre plus un article au hasard — il nomme les deux", () => {
    const hit = scanArtikel("M-MAGNET", MATERIAL_STAMMDATEN);
    expect(hit, "le code est reconnu, mais pas résolu").toBeTruthy();
    expect(hit.artikelId, "AUCUN article n'est choisi à la place de l'homme").toBe(null);
    expect(hit.mehrdeutig.sort()).toEqual(["FA Magnet", "Gleismagnet bis 1000 Hz"]);
    // `scanArtikelId` — la porte courte utilisée ailleurs — ne rend rien non plus.
    expect(scanArtikelId("M-MAGNET", MATERIAL_STAMMDATEN)).toBe(null);
  });

  it("le deep-link du QR, lui, reste EXACT : chaque étiquette ouvre SON article", () => {
    // La matrice QR encode l'id complet : elle n'a jamais été ambiguë.
    // C'est cela qui doit continuer de marcher, collision ou pas.
    expect(scanArtikelId(matDeepLink("std-gleismagnet", "https://josan-cockpit.de"),
      MATERIAL_STAMMDATEN)).toBe("std-gleismagnet");
    expect(scanArtikelId(matDeepLink("std-fa-magnet", "https://josan-cockpit.de"),
      MATERIAL_STAMMDATEN)).toBe("std-fa-magnet");
  });

  it("un code unique continue d'ouvrir son article, avec et sans casse", () => {
    expect(scanArtikelId("M-TDGMSR", MATERIAL_STAMMDATEN)).toBe("std-gmsr");
    expect(scanArtikelId("m-tdgmsr", MATERIAL_STAMMDATEN)).toBe("std-gmsr");
    expect(scanArtikelId("std-gmsr", MATERIAL_STAMMDATEN)).toBe("std-gmsr");
    expect(scanArtikelId("inexistant-xyz", MATERIAL_STAMMDATEN)).toBe(null);
  });
});

describe("n287 UNIT — le code d'unité imprimé est LU par celui qui l'a écrit", () => {
  it("« M-DAFD86-007 » ouvre l'article ET désigne l'unité 7", () => {
    const hit = scanArtikel("M-DAFD86-007", [KEGEL]);
    expect(hit, "le code imprimé sous le QR individuel est reconnu").toBeTruthy();
    expect(hit.artikelId).toBe(KEGEL.id);
    expect(hit.einheitNr, "le numéro d'unité voyage avec le code").toBe(7);
    expect(hit.mehrdeutig).toEqual([]);
  });

  it("les DIX codes réellement imprimés le 20.08 rendent tous leur unité", () => {
    // Les 10 étiquettes mesurées à l'écran : M-DAFD86-001 … M-DAFD86-010.
    const gedruckt = qrEinheiten(KEGEL, { sonstiges: true })
      .map((nr) => matArtikelCode(KEGEL) + "-" + String(nr).padStart(3, "0"));
    expect(gedruckt).toHaveLength(10);
    expect(gedruckt[0]).toBe("M-DAFD86-001");
    expect(gedruckt[9]).toBe("M-DAFD86-010");
    for (let i = 0; i < gedruckt.length; i += 1) {
      const hit = scanArtikel(gedruckt[i], [KEGEL]);
      expect(hit && hit.artikelId, gedruckt[i] + " doit ouvrir son article").toBe(KEGEL.id);
      expect(hit.einheitNr, gedruckt[i] + " doit désigner l'unité " + (i + 1)).toBe(i + 1);
    }
  });

  it("un id qui finit VRAIMENT par des chiffres garde la priorité sur cette lecture", () => {
    // Contre-épreuve : le suffixe n'est essayé qu'en dernier recours, donc il
    // ne peut pas voler un article dont l'id se termine par « -001 ».
    const echt = { id: "mat-charge-001", name: "Ladegerät", bestand: 1 };
    const hit = scanArtikel("mat-charge-001", [echt]);
    expect(hit.artikelId).toBe("mat-charge-001");
    expect(hit.einheitNr, "aucune unité inventée").toBe(null);
  });

  it("le code d'unité d'un code AMBIGU reste refusé, et nomme les deux", () => {
    const hit = scanArtikel("M-MAGNET-003", MATERIAL_STAMMDATEN);
    expect(hit.artikelId).toBe(null);
    expect(hit.mehrdeutig.sort()).toEqual(["FA Magnet", "Gleismagnet bis 1000 Hz"]);
  });

  it("le deep-link ?unit= n'a pas changé de sens", () => {
    const hit = scanArtikel("https://josan-cockpit.de/?mat=std-gmsr&unit=4", MATERIAL_STAMMDATEN);
    expect(hit.artikelId).toBe("std-gmsr");
    expect(hit.einheitNr).toBe(4);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n287 KETTE — du magasin réel jusqu'à l'étiquette et retour", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
  });

  it("AMONT · repository → logic : l'inventaire que le magasin SERT porte la collision, et le lecteur la refuse", async () => {
    // Aucun article inventé : on lit ce que le vrai magasin ensemence.
    const { inventar } = await materialRepository.uebersicht();
    const magnet = inventar.filter((a) => matArtikelCode(a) === "M-MAGNET");
    expect(magnet.map((a) => a.name).sort(), "les deux articles livrés sont bien là")
      .toEqual(["FA Magnet", "Gleismagnet bis 1000 Hz"]);

    const hit = scanArtikel("M-MAGNET", inventar);
    expect(hit.artikelId, "sur l'inventaire RÉEL, aucun article n'est choisi en silence").toBe(null);
    expect(hit.mehrdeutig.sort()).toEqual(["FA Magnet", "Gleismagnet bis 1000 Hz"]);
  });

  // r35 M1 (27.10.2026, décision de la coordination) : l'écran ne PEUT plus
  // créer la collision — la porte refuse un article dont le code est déjà
  // porté, en le nommant (logic.js#matCodeVergebenFehler, serveur trg_18).
  // Ce qui reste vrai et reste mesuré : la collision des Stammdaten livrées est
  // vue, et le lecteur refuse de trancher (cas voisins).
  it("AMONT · un article ajouté par l'écran ne peut plus créer la collision — refusé avec son motif", async () => {
    await expect(materialRepository.inventarSpeichern({ rolle: "material",
      id: "eigen-gleismagnet", name: "Gleismagnet Reserve", kategorie: "signalmittel", bestand: 2 }))
      .rejects.toThrow(/Artikel-Code M-MAGNET ist schon vergeben/);
    const { inventar } = await materialRepository.uebersicht();
    expect(matArtikelCode({ id: "eigen-gleismagnet" })).toBe("M-MAGNET");
    expect(inventar.map((a) => a.id)).not.toContain("eigen-gleismagnet");
    expect(matCodeMehrdeutig({ id: "eigen-gleismagnet" }, inventar).sort())
      .toEqual(["FA Magnet", "Gleismagnet bis 1000 Hz"]);
    expect(scanArtikel("M-MAGNET", inventar).artikelId).toBe(null);
  });

  it("AVAL · chaîne d'impression réelle → logic : ce que l'étiquette porte, le lecteur le rend", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N287-Kegel", kategorie: "sonstiges", bestand: 3, mindest: 0 });
    await materialRepository.qrEinzelKategorieSetzen("sonstiges", true, "banc-n287");
    const { inventar, qrEinzelKategorien } = await materialRepository.uebersicht();
    const gespeichert = inventar.find((a) => a.id === artikel.id);

    // La chaîne d'impression, telle qu'elle tourne dans MaterialVerfolgung :
    // `qrEinheiten` donne les numéros, `matArtikelCode`+suffixe le code lisible,
    // `matDeepLink` la valeur de la matrice QR.
    const etiketten = qrEinheiten(gespeichert, qrEinzelKategorien).map((nr) => ({
      code: matArtikelCode(gespeichert) + (nr ? "-" + String(nr).padStart(3, "0") : ""),
      wert: matDeepLink(gespeichert.id, "https://josan-cockpit.de", nr), nr,
    }));
    expect(etiketten, "3 pièces → 3 étiquettes numérotées").toHaveLength(3);

    for (const et of etiketten) {
      // ① la matrice QR — le chemin de l'appareil photo
      const parQr = scanArtikel(et.wert, inventar);
      expect(parQr.artikelId, et.code + " · QR").toBe(gespeichert.id);
      expect(parQr.einheitNr).toBe(et.nr);
      // ② le code lisible sous le QR — le chemin de la saisie manuelle
      const parHand = scanArtikel(et.code, inventar);
      expect(parHand.artikelId, et.code + " · saisie manuelle").toBe(gespeichert.id);
      expect(parHand.einheitNr, et.code + " · l'unité imprimée est rendue").toBe(et.nr);
    }
  });

  it("AVAL · le magasin refuse toujours la double sortie de la MÊME unité — la correction n'a rien desserré", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-N287-Scheibe", kategorie: "signalmittel", bestand: 5, mindest: 0 });
    await materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N287-BAU", menge: 1, wer: "banc-n287", einheitNr: 1, empfaenger: "P-N287-MA" });
    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N287-BAU", menge: 1, wer: "banc-n287", einheitNr: 1, empfaenger: "P-N287-MA" }))
      .rejects.toThrow(/bereits ausgegeben/);
    // et l'unité 2, elle, sort sans peine : la règle raisonne par UNITÉ.
    await expect(materialRepository.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe",
      baustelle: "P-N287-BAU", menge: 1, wer: "banc-n287", einheitNr: 2, empfaenger: "P-N287-MA" }))
      .resolves.toBeTruthy();
  });
});
