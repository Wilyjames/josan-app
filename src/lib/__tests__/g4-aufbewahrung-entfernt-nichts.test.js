// ============================================================
//  G4 · LA CONSERVATION — LA PORTE DE RETOUR AVANT CELLE DE L'ALLER.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① CE MODULE N'EFFACE RIEN, et c'est mesuré sur ses exports et non promis
//      dans un commentaire. Ce qu'une suppression emporte ne revient pas, et
//      c'est le seul endroit de la maison où un défaut serait définitif.
//
//   ② AUCUNE DURÉE N'A DE DÉFAUT. Non fixée, l'état est `nicht_festgelegt`,
//      qui n'est ni « à conserver jusqu'à » ni « échue ». Une valeur illisible
//      ne devient pas zéro : zéro année voudrait dire échue le jour même, soit
//      l'inverse exact de ce qu'une absence de règle doit produire.
//
//   ③ UNE CATÉGORIE INCONNUE NE REÇOIT JAMAIS DE DURÉE. C'est la leçon de la
//      fiche condamnée par une catégorie inconnue ; ici elle coûterait une
//      pièce, et non un affichage.
//
//   ④ LE DÉPART PENCHE DU CÔTÉ QUI CONSERVE. Le défaut compte à partir de la
//      fin de l'année civile, donc une pièce n'est jamais déclarée échue plus
//      tôt que l'autre règle ne le dirait. Garder trop longtemps est une
//      maladresse ; avoir jeté trop tôt est un manquement.
//
//   ⑤ « ÉCHUE » NE VEUT PAS DIRE « À SUPPRIMER », et le texte le dit.
//
//   ⑥ UNE SAUVEGARDE D'ÂGE INCONNU N'EST PAS UNE SAUVEGARDE À JOUR.
//
//   ⑦ LES LIBELLÉS SONT TRADUISIBLES et ne citent aucun paragraphe.
//
//   ⑧ LES TÉMOINS POSITIFS pour chaque garde.
//
//  CONTRE-ESSAI : ① tombe si une fonction d'effacement entre dans ce module ;
//  ② tombe si une durée absente devient zéro ; ④ tombe si le défaut passe à
//  la date de la pièce ; ⑥ tombe si un âge inconnu se lit comme frais.
// ============================================================
import { describe, it, expect } from "vitest";
import { KATEGORIEN } from "../../modules/datencenter/logic.js";
import * as modul from "../aufbewahrung.js";
import {
  AUFBEWAHRUNG_KATEGORIEN, AUFBEWAHRUNG_STAND, AUFBEWAHRUNG_TEXT,
  AUFBEWAHRUNG_BEGINN, AUFBEWAHRUNG_BEGINN_STANDARD, AUFBEWAHRUNG_AUSSAGE,
  istKategorie, aufbewahrungEinstellungen, aufbewahrungFrist,
  aufbewahrungStand, aufbewahrungOffen, sicherungStand,
} from "../aufbewahrung.js";

const JETZT = new Date("2026-10-01T12:00:00");
const sd = (aufbewahrung) => (aufbewahrung ? { aufbewahrung } : {});

describe("G4 ① ce module n'efface rien", () => {
  it("aucun export ne porte un nom d'effacement, d'archivage ou de masquage", () => {
    const verboten = /l(oe|ö)sch|entfern|remove|delete|archivier|verwerf|purge|bereinig/i;
    for (const name of Object.keys(modul)) {
      expect(verboten.test(name), `export interdit : ${name}`).toBe(false);
    }
  });

  it("et toutes ses fonctions sont des lectures : appelées deux fois, elles rendent la même chose", () => {
    const doc = { kategorie: "ln", datum: "2015-03-04" };
    const e = sd({ jahre: { ln: 10 } });
    expect(aufbewahrungStand(doc, e, JETZT)).toEqual(aufbewahrungStand(doc, e, JETZT));
    expect(aufbewahrungOffen(e)).toEqual(aufbewahrungOffen(e));
  });

  it("le texte de la maison le dit en toutes lettres", () => {
    expect(AUFBEWAHRUNG_TEXT.nichts_wird_entfernt).toMatch(/entfernt keine Unterlage/);
    expect(AUFBEWAHRUNG_AUSSAGE.nichtBelegt.join(" ")).toMatch(/darüber entscheidet ein Mensch/);
  });
});

describe("G4 ② aucune durée n'a de défaut", () => {
  it("non fixée, chaque catégorie rend null et l'état est « nicht festgelegt »", () => {
    const r = aufbewahrungEinstellungen(null);
    for (const k of AUFBEWAHRUNG_KATEGORIEN) expect(r.jahre[k], k).toBe(null);
    const s = aufbewahrungStand({ kategorie: "ln", datum: "2010-01-01" }, null, JETZT);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.nicht_festgelegt);
    expect(s.bis, "aucune date de fin inventée").toBe(null);
    expect(s.text).toBe(AUFBEWAHRUNG_TEXT.nicht_festgelegt);
  });

  it("une valeur illisible ne devient jamais zéro année", () => {
    for (const mauvais of [0, -3, "dix", null, 2.5, true, {}]) {
      const r = aufbewahrungEinstellungen(sd({ jahre: { ln: mauvais } }));
      expect(r.jahre.ln, `valeur ${JSON.stringify(mauvais)}`).toBe(null);
    }
    // Et la conséquence : la pièce la plus ancienne reste conservée.
    const s = aufbewahrungStand({ kategorie: "ln", datum: "1999-01-01" },
      sd({ jahre: { ln: 0 } }), JETZT);
    expect(s.stand, "zéro ne doit pas déclarer échue une pièce de 1999")
      .toBe(AUFBEWAHRUNG_STAND.nicht_festgelegt);
  });

  it("ce qui reste à fixer est nommé, catégorie par catégorie", () => {
    expect(aufbewahrungOffen(null)).toEqual(AUFBEWAHRUNG_KATEGORIEN);
    const offen = aufbewahrungOffen(sd({ jahre: { ln: 10, rechnung: 10 } }));
    expect(offen).not.toContain("ln");
    expect(offen).not.toContain("rechnung");
    expect(offen.length).toBe(AUFBEWAHRUNG_KATEGORIEN.length - 2);
  });

  it("témoin positif : toutes fixées, il ne reste rien à fixer", () => {
    const jahre = {};
    for (const k of AUFBEWAHRUNG_KATEGORIEN) jahre[k] = 10;
    expect(aufbewahrungOffen(sd({ jahre }))).toEqual([]);
  });
});

describe("G4 ③ une catégorie inconnue ne reçoit jamais de durée", () => {
  it("les catégories sont celles du Datencenter, lues là où elles vivent", () => {
    expect(AUFBEWAHRUNG_KATEGORIEN).toEqual(KATEGORIEN.map((k) => k.id));
    expect(istKategorie("ln")).toBe(true);
    expect(istKategorie("aufenthalt"), "le piège de la catégorie inconnue").toBe(false);
    expect(istKategorie("toString")).toBe(false);
    expect(istKategorie("")).toBe(false);
  });

  it("une pièce de catégorie inconnue est conservée, et le motif le dit", () => {
    const s = aufbewahrungStand({ kategorie: "aufenthalt", datum: "1990-01-01" },
      sd({ jahre: { ln: 10 } }), JETZT);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.nicht_festgelegt);
    expect(s.text).toBe(AUFBEWAHRUNG_TEXT.unbekannte_kategorie);
    expect(aufbewahrungFrist("aufenthalt", null).bekannt).toBe(false);
  });

  it("une pièce sans date n'est pas évaluée, et elle n'est pas échue pour autant", () => {
    const s = aufbewahrungStand({ kategorie: "ln", datum: "" }, sd({ jahre: { ln: 10 } }), JETZT);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.nicht_bewertet);
    expect(s.text).toBe(AUFBEWAHRUNG_TEXT.ohne_datum);
    expect(s.bis).toBe(null);
    expect(aufbewahrungStand({ kategorie: "ln", datum: "pas une date" },
      sd({ jahre: { ln: 10 } }), JETZT).stand).toBe(AUFBEWAHRUNG_STAND.nicht_bewertet);
  });
});

describe("G4 ④ le départ penche du côté qui conserve", () => {
  it("le défaut compte à partir de la fin de l'année civile", () => {
    expect(AUFBEWAHRUNG_BEGINN_STANDARD).toBe("jahresende");
    expect(AUFBEWAHRUNG_BEGINN).toEqual(["dokumentdatum", "jahresende"]);
    const s = aufbewahrungStand({ kategorie: "ln", datum: "2016-03-04" },
      sd({ jahre: { ln: 10 } }), JETZT);
    expect(s.bis).toBe("2026-12-31");
    expect(s.stand, "au 01.10.2026, elle court encore").toBe(AUFBEWAHRUNG_STAND.laufend);
  });

  it("et l'autre règle l'aurait déclarée échue sept mois plus tôt", () => {
    const s = aufbewahrungStand({ kategorie: "ln", datum: "2016-03-04" },
      sd({ jahre: { ln: 10 }, beginn: "dokumentdatum" }), JETZT);
    expect(s.bis).toBe("2026-03-04");
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.abgelaufen);
  });

  it("un point de départ inconnu retombe sur celui qui conserve", () => {
    for (const mauvais of ["mondatum", "", null, 7]) {
      expect(aufbewahrungEinstellungen(sd({ beginn: mauvais })).beginn)
        .toBe(AUFBEWAHRUNG_BEGINN_STANDARD);
    }
  });
});

describe("G4 ⑤ « échue » ne veut pas dire « à supprimer »", () => {
  it("une pièce échue le dit, et dit aussi que personne ne l'enlève d'elle-même", () => {
    const s = aufbewahrungStand({ kategorie: "lohn", datum: "2000-06-30" },
      sd({ jahre: { lohn: 10 } }), JETZT);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.abgelaufen);
    expect(s.bis).toBe("2010-12-31");
    expect(s.text).toMatch(/entscheidet ein Mensch/);
    expect(s.text).toMatch(/nichts wird von selbst entfernt/);
  });

  it("témoin positif : une pièce dans sa durée le dit simplement", () => {
    const s = aufbewahrungStand({ kategorie: "lohn", datum: "2024-06-30" },
      sd({ jahre: { lohn: 10 } }), JETZT);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.laufend);
    expect(s.text).toBe(AUFBEWAHRUNG_TEXT.laufend);
  });
});

describe("G4 ⑥ une sauvegarde d'âge inconnu n'est pas à jour", () => {
  it("sans date de dernière sauvegarde, rien n'est mesuré", () => {
    for (const v of [null, undefined, "", "pas une date"]) {
      const s = sicherungStand({ letzteSicherung: v, hoechstalterTage: 1, jetzt: JETZT });
      expect(s.gemessen).toBe(false);
      expect(s.alterTage, "surtout pas 0").toBe(null);
      expect(s.stand).toBe(AUFBEWAHRUNG_STAND.nicht_bewertet);
      expect(s.text).toBe(AUFBEWAHRUNG_TEXT.sicherung_unbekannt);
    }
  });

  it("sans âge permis, l'âge se montre et ne se juge pas", () => {
    const s = sicherungStand({ letzteSicherung: "2026-09-01", jetzt: JETZT });
    expect(s.gemessen).toBe(true);
    expect(s.alterTage).toBe(30);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.nicht_festgelegt);
    expect(s.text).toBe(AUFBEWAHRUNG_TEXT.sicherung_ohne_grenze);
  });

  it("au-delà de l'âge permis, elle le dit", () => {
    const s = sicherungStand({ letzteSicherung: "2026-09-01", hoechstalterTage: 2, jetzt: JETZT });
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.abgelaufen);
    expect(s.text).toBe(AUFBEWAHRUNG_TEXT.sicherung_alt);
  });

  it("témoin positif : une sauvegarde fraîche dans sa limite est fraîche", () => {
    const s = sicherungStand({ letzteSicherung: "2026-09-30", hoechstalterTage: 2, jetzt: JETZT });
    expect(s.gemessen).toBe(true);
    expect(s.alterTage).toBe(1);
    expect(s.stand).toBe(AUFBEWAHRUNG_STAND.laufend);
  });
});

describe("G4 ⑦ les libellés sont traduisibles et n'affirment aucun droit", () => {
  it("aucun texte ne porte de chiffre ni ne cite un paragraphe", () => {
    for (const [code, t] of Object.entries(AUFBEWAHRUNG_TEXT)) {
      expect(t, `${code} doit trouver sa clé`).not.toMatch(/\d/);
      expect(t, `${code} ne cite pas la loi`).not.toMatch(/§|AO\b|HGB/);
    }
  });
});
