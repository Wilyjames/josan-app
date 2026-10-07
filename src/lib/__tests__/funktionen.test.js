// ============================================================
//  LE CATALOGUE DES FONCTIONS — Wortlaut 25.07
//
//  « toutes les fonctions qui sont dans l app doivent etre selon le model du
//    pdf .. donc toutes les fonctions doivent avoir les numero comme dans ce
//    pdf »
//
//  Deux fonctions n'avaient aucun code (« ATWS-BED », « HFE »), et trois
//  n'existaient nulle part dans le Nachweis officiel. Or c'est le CODE qui
//  portera le Funktionszusatz : sans identifiant stable, « +2 € pour l'ATWS »
//  ne désigne rien.
//
//  Le vrai risque de cette reprise, c'est le PASSÉ : des mois de planification
//  portent les anciennes orthographes. Une Schicht de mars ne doit pas se
//  réveiller avec une « fonction inconnue ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FUNKTIONS_KATALOG, FUNKTIONEN, funktionsCode, funktionsLabel,
  normFunktion, istSakra, funktionsZusatz, katalogMitZusatz,
  ZEIT_KATEGORIEN, zeitKategorie, nurGrundlohn,
} from "../funktionen.js";

describe("Le catalogue officiel", () => {
  it("porte les treize fonctions du Nachweis, avec leur numéro", () => {
    expect(FUNKTIONS_KATALOG).toHaveLength(13);
    expect(FUNKTIONS_KATALOG.map((f) => f.code)).toEqual(
      ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425"]);
  });

  it("chaque fonction s'écrit « code + kürzel », comme sur le papier", () => {
    expect(funktionsLabel("100")).toBe("100 SI");
    expect(funktionsLabel("150")).toBe("150 SA");
    expect(funktionsLabel("400"), "celle-ci n'avait aucun code avant").toBe("400 ATWS BED");
    expect(funktionsLabel("425"), "celle-là non plus").toBe("425 WS HFE");
  });

  it("aucune fonction ne reste sans numéro — c'était tout le problème", () => {
    for (const f of FUNKTIONS_KATALOG) {
      expect(f.code, `${f.kuerzel} a un code`).toMatch(/^\d{3}$/);
      expect(f.name, `${f.code} a un nom lisible`).toBeTruthy();
    }
    expect(FUNKTIONEN.every((s) => /^\d{3} /.test(s)), "la liste des menus aussi").toBe(true);
  });
});

describe("Lire une fonction, quelle que soit son écriture", () => {
  it("l'écriture officielle est reconnue", () => {
    expect(funktionsCode("150 SA")).toBe("150");
    expect(funktionsCode("400 ATWS BED")).toBe("400");
  });

  it("LE PASSÉ EST RECONNU — sinon des mois de planning perdraient leur sens", () => {
    // Ces chaînes-là sont dans les vraies données depuis des mois.
    expect(funktionsCode("100 SiPO"), "l'ancienne graphie de la 100").toBe("100");
    expect(funktionsCode("375 HIBa"), "le « a » de trop").toBe("375");
    expect(funktionsCode("ATWS-BED"), "sans aucun code").toBe("400");
    expect(funktionsCode("HFE"), "sans aucun code non plus").toBe("425");
  });

  it("les trois fonctions hors Nachweis sont rattachées, pas jetées", () => {
    // Elles vivaient dans l'app sans figurer au document officiel. Les effacer
    // ferait disparaître les Schichten qui les portent.
    expect(funktionsCode("Helfer FA")).toBe("375");
    expect(funktionsCode("SA-UV")).toBe("150");
    expect(funktionsCode("Koordinator")).toBe("275");
  });

  it("le numéro en tête fait foi, même mal espacé", () => {
    expect(funktionsCode("250")).toBe("250");
    expect(funktionsCode("  325   BÜP ")).toBe("325");
  });

  it("une fonction INVENTÉE n'est pas absorbée en silence", () => {
    // La faire ressembler à une fonction connue cacherait une faute de saisie.
    expect(funktionsCode("999 XY")).toBeNull();
    expect(funktionsCode("Chef de chantier")).toBeNull();
    expect(funktionsCode(""), "rien du tout").toBeNull();
    expect(funktionsCode(null)).toBeNull();
  });

  it("normFunktion réécrit en fonction codée — et EFFACE ce qui n'a pas de code", () => {
    // Wortlaut 04.08 : « je ne veux que les fonctions avec numero de code..
    // c est ca qui remontera au lohn..pas de fonction sans code..les anciennes
    // fonctions sans code doivent etre effacées ».
    expect(normFunktion("ATWS-BED"), "l'ancienne devient l'officielle").toBe("400 ATWS BED");
    expect(normFunktion("100 SiPO")).toBe("100 SI");
    expect(normFunktion("Chef de chantier"),
      "une chaîne sans code est effacée — rien sans code ne remonte au Lohn").toBe("");
    expect(normFunktion(""), "le vide reste vide").toBe("");
  });
});

describe("Le Sakra — la fonction qui porte la sécurité", () => {
  it("les trois formes de Sakra sont reconnues", () => {
    expect(istSakra("150 SA"), "Sakra").toBe(true);
    expect(istSakra("175 SA W"), "Sakra Weiche").toBe(true);
    expect(istSakra("300 SAS"), "Sakra Selbstsicherung").toBe(true);
    expect(istSakra("SA-UV"), "l'ancienne graphie aussi").toBe(true);
  });

  it("et rien d'autre ne se fait passer pour un Sakra", () => {
    expect(istSakra("200 ARB")).toBe(false);
    expect(istSakra("325 BÜP")).toBe(false);
    expect(istSakra("100 SI"), "le Sicherungsposten n'est pas le Sakra").toBe(false);
    expect(istSakra("")).toBe(false);
  });
});

describe("Le Funktionszusatz — la clé du calcul de paie", () => {
  const zusaetze = { "250": 1, "400": 2 };

  it("le supplément se règle PAR CODE, comme le demande le cahier", () => {
    // « Bahnerder : Grundlohn + 1 € · ATWS-Bediener : Grundlohn + 2 € »
    expect(funktionsZusatz("250 BAE", zusaetze), "Bahnerder +1 €").toBe(1);
    expect(funktionsZusatz("400 ATWS BED", zusaetze), "ATWS +2 €").toBe(2);
    expect(funktionsZusatz("150 SA", zusaetze), "rien de réglé pour le Sakra").toBe(0);
  });

  it("l'ancienne écriture touche le MÊME supplément", () => {
    // Sinon une Schicht de mars serait payée moins qu'une de juillet, pour le
    // même travail.
    expect(funktionsZusatz("ATWS-BED", zusaetze)).toBe(2);
  });

  it("sans réglage, aucun supplément inventé", () => {
    expect(funktionsZusatz("250 BAE", {})).toBe(0);
    expect(funktionsZusatz("250 BAE")).toBe(0);
    expect(funktionsZusatz("999 XY", zusaetze), "fonction inconnue : zéro").toBe(0);
  });

  it("une valeur illisible vaut zéro, pas NaN", () => {
    expect(funktionsZusatz("250 BAE", { "250": "abc" })).toBe(0);
    expect(funktionsZusatz("250 BAE", { "250": "" })).toBe(0);
  });

  it("le catalogue enrichi sert l'écran de réglage", () => {
    const k = katalogMitZusatz(zusaetze);
    expect(k).toHaveLength(13);
    expect(k.find((f) => f.code === "400").zusatz).toBe(2);
    expect(k.find((f) => f.code === "100").zusatz, "non réglée : zéro").toBe(0);
    expect(k[0].label, "chaque ligne porte son écriture officielle").toBe("100 SI");
  });
});

describe("La seconde famille : les catégories SANS code", () => {
  it("les catégories du document sont là — Büro incluse (n°71)", () => {
    expect(ZEIT_KATEGORIEN.map((z) => z.kuerzel))
      .toEqual(["UP", "Krank", "Urlaub", "Feiertag", "Büro", "AZK Auf", "AZK Ab"]);
  });

  it("n°71 : les heures Büro se paient au Grundlohn NU — jamais de Zusatz", () => {
    expect(zeitKategorie("Büro").id).toBe("buero");
    expect(zeitKategorie("BUERO").id, "graphie sans tréma acceptée").toBe("buero");
    expect(zeitKategorie("Büro").bezahlt).toBe(true);
    expect(nurGrundlohn("Büro")).toBe(true);
  });

  it("UP veut dire Schulung — et se paie au Grundlohn", () => {
    // « UP est mis pour unproduktiv, c'est-à-dire les heures qu'on met quand
    //   ils vont au Schulung, et cela se calcule avec le Grundlohn. »
    expect(zeitKategorie("UP").id).toBe("up");
    expect(zeitKategorie("Schulung").id, "le mot même mène à UP").toBe("up");
    expect(nurGrundlohn("UP"), "payée, mais au Grundlohn nu").toBe(true);
  });

  it("AUCUN supplément de fonction sur ces heures-là", () => {
    // C'est l'interdit du cahier. Une heure de maladie payée « ATWS +2 € »
    // serait une erreur qu'aucun contrôle ne rattraperait ensuite.
    for (const k of ["UP", "Krank", "Urlaub", "Feiertag"]) {
      expect(nurGrundlohn(k), `${k} : Grundlohn nu`).toBe(true);
      expect(ZEIT_KATEGORIEN.find((z) => z.kuerzel === k).zusatz).toBe(false);
    }
  });

  it("AZK Auf et AZK Ab ne paient rien — elles déplacent le compteur", () => {
    expect(zeitKategorie("AZK Auf").bezahlt, "un mouvement, pas un paiement").toBe(false);
    expect(zeitKategorie("AZK Ab").bezahlt).toBe(false);
    expect(nurGrundlohn("AZK Auf"), "…donc pas de Grundlohn non plus").toBe(false);
  });

  it("une catégorie n'est jamais confondue avec une fonction", () => {
    // Les mélanger ouvrirait la porte au Funktionszusatz sur une heure de
    // maladie — précisément ce que le cahier interdit.
    expect(funktionsCode("Krank"), "Krank n'est pas une fonction").toBeNull();
    expect(zeitKategorie("150 SA"), "et le Sakra n'est pas une catégorie").toBeNull();
  });

  it("les écritures courantes sont acceptées", () => {
    expect(zeitKategorie("unproduktiv").id).toBe("up");
    expect(zeitKategorie("AZK AUFBAU").id).toBe("azk_auf");
    expect(zeitKategorie("n'importe quoi")).toBeNull();
  });
});
