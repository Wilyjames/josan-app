// ============================================================
//  BANC C5 · PREMIER ÉTAGE (UNITÉ) — LA PORTE DES ÉCRANS DE LA PHASE C.
//  29.09.2026, mission C5 (Wortlaut 219, phase C).
//
//  CE QUI EST JOUÉ ICI, SANS FAUX ET SANS MOCK : `lib/phasec.js` tel quel.
//  C'est un module à état de fichier (un abonné, une file, un descripteur
//  courant) — donc exactement le genre de pièce où deux tests d'affilée se
//  contaminent. `phaseCZuruecksetzen()` passe avant chacun, et le banc le
//  PROUVE plutôt que de l'espérer.
//
//  CE QU'IL NE PROUVE PAS : que l'écran ouvert affiche quoi que ce soit. Ce
//  banc est celui de la PORTE. L'étage du dessus
//  (`modules/phasec/__tests__/c5-die-kette-der-integration.test.js`) montre
//  que six appelants la franchissent vraiment et que l'hôte est monté.
//
//  FIXTURES INVENTÉES, ET DITES TELLES : « 2026-W40|0 », « P-dok-0001 ».
//  Rien ne vient du classeur de la Dispo ni des pièces D1 à D11.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import {
  phaseCOeffnen, phaseCSchliessen, phaseCHostSetzen, phaseCStand, phaseCZuruecksetzen,
  PHASEC_SCHIRME, PHASEC_PFLICHT, PHASEC_REFUS, PHASEC_REFUS_TEXT,
} from "../phasec.js";

const BAUSTELLE = "2026-W40|0";   // inventé
const DOKUMENT = "P-dok-0001";    // inventé

beforeEach(() => phaseCZuruecksetzen());

describe("C5 · UNITÉ — un refus porte son motif", () => {
  it("un écran inconnu est REFUSÉ, avec son code et son texte", () => {
    const r = phaseCOeffnen({ schirm: "un-ecran-qui-n-existe-pas" });
    expect(r).not.toBeNull();
    expect(r.refus.code).toBe(PHASEC_REFUS.UNBEKANNT);
    expect(r.refus.text).toBe(PHASEC_REFUS_TEXT[PHASEC_REFUS.UNBEKANNT]);
    // Et RIEN ne s'est ouvert : un refus qui laisserait l'état courant
    // changé serait le pire des deux mondes.
    expect(phaseCStand()).toBeNull();
  });

  it("un écran sans sa clé est REFUSÉ — pour chacun des quatre", () => {
    for (const schirm of Object.values(PHASEC_SCHIRME)) {
      const r = phaseCOeffnen({ schirm });
      expect(r, schirm).not.toBeNull();
      expect(r.refus.code, schirm).toBe(PHASEC_REFUS.OHNE_ZIEL);
      expect(phaseCStand(), schirm).toBeNull();
    }
  });

  it("une clé VIDE vaut une clé absente — elle n'ouvre pas un écran muet", () => {
    expect(phaseCOeffnen({ schirm: PHASEC_SCHIRME.AKTE, baustelleKey: "   " }).refus.code)
      .toBe(PHASEC_REFUS.OHNE_ZIEL);
    expect(phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: "" }).refus.code)
      .toBe(PHASEC_REFUS.OHNE_ZIEL);
  });

  it("SAIN — chaque écran de la table exige quelque chose, et rien n'est laissé libre", () => {
    // Un écran ajouté plus tard sans sa ligne dans PHASEC_PFLICHT s'ouvrirait
    // sur n'importe quoi : `PHASEC_PFLICHT[schirm]` serait `undefined`, et la
    // porte le prendrait pour un écran inconnu. Le dire ici évite d'avoir à
    // le découvrir à l'écran.
    for (const schirm of Object.values(PHASEC_SCHIRME)) {
      expect(PHASEC_PFLICHT[schirm], schirm).toBeInstanceOf(Array);
      expect(PHASEC_PFLICHT[schirm].length, schirm).toBeGreaterThan(0);
    }
    expect(Object.keys(PHASEC_PFLICHT).sort()).toEqual(Object.values(PHASEC_SCHIRME).sort());
  });
});

describe("C5 · UNITÉ — ce qui voyage, et ce qui ne voyage pas", () => {
  it("l'index ZÉRO survit : `tag: 0` n'est pas effacé par un `|| null`", () => {
    // LE PIÈGE, ET POURQUOI IL EST ICI. `0` est une valeur — le LUNDI. Un
    // `Number(x) || null` l'aurait transformé en `null`, et la Kontrolle
    // ouverte depuis la Schicht du lundi aurait perdu son jour sans que rien
    // ne le dise. C'est le garde-fou `x || {}` sous une autre forme, et il
    // ment de la même façon.
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    expect(phaseCOeffnen({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: BAUSTELLE, tag: 0 }))
      .toBeNull();
    expect(recu).toHaveLength(1);
    expect(recu[0].tag).toBe(0);
  });

  it("un `tag` absent reste `null` — la porte ne choisit pas un jour à la place de qui a cliqué", () => {
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: BAUSTELLE });
    expect(recu[0].tag).toBeNull();
  });

  it("un `tag` qui n'est pas un jour reste `null` — jamais un NaN déguisé", () => {
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: BAUSTELLE, tag: "Montag" });
    expect(recu[0].tag).toBeNull();
  });

  it("le descripteur ne porte que des CLÉS — jamais un objet de données", () => {
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    phaseCOeffnen({
      schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE,
      // Ce que quelqu'un pourrait être tenté d'ajouter un jour : une copie du
      // chantier. Elle montrerait l'état d'AVANT dès que le plan bouge.
      kasten: { title: "P-Baustelle Musterfeld" },
    });
    // QUATRE CHAMPS, PAS UN DE PLUS. Ce compte a déjà servi : au premier jet
    // le descripteur portait aussi `weekTag` et `bi`, que PERSONNE ne lisait
    // — `baustelleKey` s'écrit `${week.tag}|${bi}` et les contenait déjà.
    // Une seconde identité du même fait est ce qui diverge au premier
    // correctif (F1) ; c'est cette assertion qui les a trouvés.
    expect(Object.keys(recu[0]).sort())
      .toEqual(["baustelleKey", "dokumentId", "schirm", "tag"]);
    expect(recu[0].kasten).toBeUndefined();
  });
});

describe("C5 · UNITÉ — la file, l'hôte et la fermeture", () => {
  it("une demande posée AVANT le montage de l'hôte n'est pas perdue", () => {
    // Le morceau de l'hôte est chargé à la demande : entre le clic et son
    // arrivée, il n'y a personne pour écouter. Sans file, ce clic tomberait
    // dans le vide — et un clic qui ne fait rien est le défaut le plus
    // silencieux qui soit.
    expect(phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: DOKUMENT })).toBeNull();
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    expect(recu).toHaveLength(1);
    expect(recu[0].dokumentId).toBe(DOKUMENT);
  });

  it("fermer envoie `null`, jamais `{}` — un objet vide serait un écran ouvert sur rien", () => {
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE });
    phaseCSchliessen();
    expect(recu).toHaveLength(2);
    expect(recu[1]).toBeNull();
    expect(phaseCStand()).toBeNull();
  });

  it("l'hôte démonté cesse de recevoir, et le suivant reçoit à sa place", () => {
    const a = [], b = [];
    const retirer = phaseCHostSetzen((d) => a.push(d));
    retirer();
    phaseCHostSetzen((d) => b.push(d));
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE });
    expect(a).toHaveLength(0);
    expect(b).toHaveLength(1);
  });

  it("fermer VIDE la file : une demande fermée avant l'arrivée de l'hôte ne ressurgit pas", () => {
    // Sans cela, ouvrir puis fermer pendant le chargement ferait apparaître le
    // panneau APRÈS coup, sur un geste que la personne a déjà annulé.
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE });
    phaseCSchliessen();
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    expect(recu).toHaveLength(0);
  });

  it("TÉMOIN POSITIF — la remise à zéro du banc remet vraiment tout à zéro", () => {
    // Sans ce témoin, un `phaseCZuruecksetzen` qui ne ferait rien laisserait
    // tous les tests d'au-dessus passer par héritage, et le banc serait vert
    // sans rien mesurer.
    const recu = [];
    phaseCHostSetzen((d) => recu.push(d));
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE });
    expect(phaseCStand()).not.toBeNull();
    phaseCZuruecksetzen();
    expect(phaseCStand()).toBeNull();
    // L'abonné est parti aussi : la porte n'écrit plus dans `recu`.
    phaseCOeffnen({ schirm: PHASEC_SCHIRME.AKTE, baustelleKey: BAUSTELLE });
    expect(recu).toHaveLength(1);
  });
});
