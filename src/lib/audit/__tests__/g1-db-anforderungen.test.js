// ============================================================
//  G1 · PREMIER ÉTAGE (UNITÉ) — LA MATRICE PREUVE CONTRE EXIGENCE DE LA
//  LETTRE DB, ET LES DEUX RÈGLES QUI LA RENDENT HONNÊTE.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① LE COMPTE DES POINTS. Cinq Verpflichtungen et douze Maßnahmen, dix-sept
//      en tout, dans l'ordre de la lettre. Un point qui disparaîtrait au
//      premier remaniement ferait une déclaration incomplète devant la
//      Deutsche Bahn, et personne ne le verrait.
//
//   ② LE PLAFOND (règle ①). Lire TOUTES les sources d'un point déclaré
//      « nicht_vorhanden » ne le fait jamais monter. C'est le garde-fou qui
//      empêche la matrice de fabriquer une conformité à partir de preuves
//      qui ne prouvent pas cette conformité-là.
//
//   ③ LE SILENCE N'EST PAS UNE RÉPONSE (règle ②). Aucune source lue vaut
//      « nicht_bewertet », jamais l'état déclaré, et jamais « erfüllt » ni
//      « nicht erfüllt ». Même clause que le Nachweis-Paket.
//
//   ④ UNE PREUVE NON LUE N'EST PAS UNE PREUVE. Un point déclaré entier dont
//      une source sur plusieurs manque descend à « teilweise ».
//
//   ⑤ LE TITULAIRE. Un point que personne ne porte perd sa phase : une
//      promesse sans quelqu'un derrière ne se date pas. R14, mesuré le 01.10,
//      est ce cas, et le banc le fige pour qu'on ne le date pas par mégarde.
//
//   ⑥ LES DEUX TABLES NE DIVERGENT PAS. `DB_TRAEGER` couvre exactement les
//      dix-sept codes, ni un de moins, ni un code inventé.
//
//   ⑦ LES TÉMOINS POSITIFS. Chaque garde est mesurée aussi dans le sens où
//      elle doit LAISSER PASSER, sinon un banc vert prouverait seulement
//      qu'on refuse tout.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  DB_ANFORDERUNGEN, DB_CODES, DB_STAND, DB_STAND_TEXT, DB_QUELLEN, DB_TRAEGER,
  DB_AUSSAGE, DB_OHNE_TRAEGER, anforderungVon, istQuelle,
  dbBefund, dbBefunde, dbZaehler, dbPhase, dbOhneTraeger,
} from "../db-anforderungen.js";

/** Toutes les sources d'un point, pour le cas « tout lu ». */
const alleQuellenVon = (code) => [...(anforderungVon(code).quellen)];

describe("G1 ① le catalogue porte les dix-sept points de la lettre", () => {
  it("cinq Verpflichtungen et douze Maßnahmen", () => {
    expect(DB_ANFORDERUNGEN.length, "le nombre de points").toBe(17);
    expect(DB_ANFORDERUNGEN.filter((a) => a.art === "verpflichtung").length).toBe(5);
    expect(DB_ANFORDERUNGEN.filter((a) => a.art === "massnahme").length).toBe(12);
  });

  it("les codes sont ceux de la lettre, dans son ordre", () => {
    expect(DB_CODES).toEqual([
      "V1", "V2", "V3", "V4", "V5",
      "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12",
    ]);
  });

  it("chaque point porte un libellé, un état déclaré et au moins une source connue", () => {
    for (const a of DB_ANFORDERUNGEN) {
      expect(a.anforderung.length, `${a.code} a le texte de son exigence`).toBeGreaterThan(20);
      expect(Object.values(DB_STAND), `${a.code} a un état connu`).toContain(a.erklaert);
      expect(a.quellen.length, `${a.code} a une source`).toBeGreaterThan(0);
      for (const q of a.quellen) expect(istQuelle(q), `${a.code}: source ${q}`).toBe(true);
    }
  });

  it("un code que la lettre ne porte pas rend null, même s'il vient d'Object", () => {
    expect(anforderungVon("V9")).toBe(null);
    expect(anforderungVon("")).toBe(null);
    expect(anforderungVon(null)).toBe(null);
    // La leçon du 02.09 : `toString` et `constructor` ne sont pas des codes.
    expect(anforderungVon("toString")).toBe(null);
    expect(anforderungVon("constructor")).toBe(null);
    expect(dbBefund("hasOwnProperty", ["verlauf"])).toBe(null);
  });

  it("témoin positif : un vrai code rend bien son point", () => {
    expect(anforderungVon("M3").code).toBe("M3");
    expect(anforderungVon("M3").erklaert).toBe(DB_STAND.nicht_vorhanden);
  });
});

describe("G1 ② l'état déclaré est un plafond", () => {
  it("M3, déclaré non tenu, reste non tenu même toutes sources lues", () => {
    const b = dbBefund("M3", alleQuellenVon("M3"));
    expect(b.gelesen.length, "toutes les sources sont lues").toBe(b.quellen.length);
    expect(b.ungelesen).toEqual([]);
    expect(b.stand, "la conservation ne devient pas revisionssicher").toBe(DB_STAND.nicht_vorhanden);
  });

  it("M8 et M12, déclarés non tenus, ne montent pas non plus", () => {
    for (const code of ["M8", "M12"]) {
      expect(dbBefund(code, alleQuellenVon(code)).stand, code).toBe(DB_STAND.nicht_vorhanden);
    }
  });

  it("01.10 après-midi : M6, M7 et M11 ont monté parce que S5 est sur la tête", () => {
    // Le registre des non-conformités et la bedienung du Nachweis-Paket sont
    // fusionnés. M7 est tenu (la clôture refuse tant que l'efficacité n'est pas
    // vérifiée) ; M6 et M11 restent partiels pour une raison NOMMÉE, le délai
    // « unverzüglich » d'un côté, l'accès de lecture d'un auditeur de l'autre.
    expect(dbBefund("M7", alleQuellenVon("M7")).stand).toBe(DB_STAND.vorhanden);
    expect(dbBefund("M6", alleQuellenVon("M6")).stand).toBe(DB_STAND.teilweise);
    expect(dbBefund("M11", alleQuellenVon("M11")).stand).toBe(DB_STAND.teilweise);
    expect(DB_TRAEGER.M7, "plus aucune zusage ouverte").toMatch(/keine Zusage offen/);
  });

  it("témoin positif : un point déclaré entier et entièrement lu reste entier", () => {
    const b = dbBefund("M10", alleQuellenVon("M10"));
    expect(b.erklaert).toBe(DB_STAND.vorhanden);
    expect(b.stand).toBe(DB_STAND.vorhanden);
  });
});

describe("G1 ③ aucune source lue vaut « nicht bewertet »", () => {
  it("rien lu, pour les dix-sept, rend « nicht bewertet » et jamais l'état déclaré", () => {
    for (const b of dbBefunde(null)) {
      expect(b.stand, `${b.code} sans source lue`).toBe(DB_STAND.nicht_bewertet);
      expect(b.text).toBe(DB_STAND_TEXT.nicht_bewertet);
      expect(b.gelesen).toEqual([]);
    }
  });

  it("un tableau vide dit la même chose qu'un null : on n'a rien lu", () => {
    expect(dbBefund("M1", []).stand).toBe(DB_STAND.nicht_bewertet);
    expect(dbBefund("M1", new Set()).stand).toBe(DB_STAND.nicht_bewertet);
  });

  it("une source inventée ne compte pas pour une source lue", () => {
    const b = dbBefund("M1", ["quelle-die-es-nicht-gibt", "toString"]);
    expect(b.stand, "une source inconnue ne fait rien lire").toBe(DB_STAND.nicht_bewertet);
    expect(b.gelesen).toEqual([]);
  });

  it("« nicht bewertet » n'est NI tenu NI ouvert, et le texte le dit", () => {
    expect(DB_STAND_TEXT.nicht_bewertet).toMatch(/[Nn]icht bewertet/);
    expect(DB_AUSSAGE.nichtBelegt.join(" ")).toMatch(/nicht bewerteter Punkt/);
  });

  it("témoin positif : une seule vraie source lue suffit à sortir du « nicht bewertet »", () => {
    const b = dbBefund("M1", ["verlauf"]);
    expect(b.stand).not.toBe(DB_STAND.nicht_bewertet);
    expect(b.gelesen).toEqual(["verlauf"]);
  });
});

describe("G1 ④ une preuve non lue n'est pas une preuve", () => {
  it("M10, déclaré entier, descend à « teilweise » si une source manque", () => {
    const quellen = alleQuellenVon("M10").slice(0, -1);
    const b = dbBefund("M10", quellen);
    expect(b.ungelesen.length, "une source reste non lue").toBe(1);
    expect(b.stand).toBe(DB_STAND.teilweise);
  });

  it("le constat nomme ce qui n'a pas été lu, au lieu de se taire", () => {
    const b = dbBefund("M1", ["verlauf"]);
    expect(b.ungelesen).toContain("leistungsnachweis");
    expect(b.ungelesen).toContain("ln_deckung");
  });
});

describe("G1 ⑤ un point que personne ne porte n'a pas de terme", () => {
  it("M8 n'a pas de titulaire, perd sa phase et porte son avertissement", () => {
    const b = dbBefund("M8", alleQuellenVon("M8"));
    expect(b.traeger, "R14 n'est porté par personne au 01.10").toBe(null);
    expect(b.phase, "sans titulaire, aucune phase").toBe(null);
    expect(b.hinweis).toBe(DB_OHNE_TRAEGER);
  });

  it("une phase ne compte jamais un point sans titulaire", () => {
    expect(dbPhase("G")).not.toContain("M8");
    expect(dbPhase("H")).not.toContain("M8");
    expect(dbOhneTraeger()).toEqual(["M8"]);
  });

  it("témoin positif : un point porté garde sa phase et son titulaire", () => {
    const b = dbBefund("M12", alleQuellenVon("M12"));
    expect(b.traeger).toMatch(/R17/);
    expect(b.phase).toBe("H");
    expect(b.hinweis).toBeUndefined();
  });

  it("et un point tenu sans zusage n'a plus de phase, sans être pour autant sans titulaire", () => {
    const b = dbBefund("M7", alleQuellenVon("M7"));
    expect(b.phase, "rien à promettre").toBe(null);
    expect(b.traeger, "mais quelqu'un le porte, donc aucun avertissement").toBeTruthy();
    expect(b.hinweis).toBeUndefined();
    expect(dbOhneTraeger(), "seul M8 n'a personne").toEqual(["M8"]);
  });

  it("les phases G et H ne sont pas vides, sinon la garde prouverait trop", () => {
    expect(dbPhase("G").length).toBeGreaterThan(0);
    expect(dbPhase("H").length).toBeGreaterThan(0);
    expect(dbPhase("Z")).toEqual([]);
  });
});

describe("G1 ⑥ les deux tables ne divergent pas", () => {
  it("DB_TRAEGER couvre exactement les dix-sept codes", () => {
    expect(Object.keys(DB_TRAEGER).sort()).toEqual([...DB_CODES].sort());
  });

  it("chaque titulaire est soit une phrase, soit null, jamais une chaîne vide", () => {
    for (const [code, t] of Object.entries(DB_TRAEGER)) {
      if (t === null) continue;
      expect(typeof t, code).toBe("string");
      expect(t.trim().length, `${code} ne porte pas un titulaire vide`).toBeGreaterThan(3);
    }
  });

  it("chaque source du catalogue est décrite dans DB_QUELLEN", () => {
    const benutzt = new Set(DB_ANFORDERUNGEN.flatMap((a) => [...a.quellen]));
    for (const q of benutzt) expect(DB_QUELLEN[q], `source ${q} décrite`).toBeTruthy();
  });
});

describe("G1 ⑦ le compte et la portée", () => {
  it("les quatre états sont toujours comptés, à zéro s'il n'y en a aucun", () => {
    const z = dbZaehler(null);
    expect(Object.keys(z).sort()).toEqual(
      ["nicht_bewertet", "nicht_vorhanden", "teilweise", "vorhanden"]);
    expect(z.nicht_bewertet, "rien lu : les dix-sept sont non évalués").toBe(17);
    expect(z.vorhanden).toBe(0);
  });

  it("tout lu : le compte retombe sur les états déclarés, sans aucun « nicht bewertet »", () => {
    const alles = Object.keys(DB_QUELLEN);
    const z = dbZaehler(alles);
    expect(z.nicht_bewertet).toBe(0);
    expect(z.vorhanden + z.teilweise + z.nicht_vorhanden).toBe(17);
    // 01.10.2026, après-midi : M6 a monté quand S5 est entrée sur la tête.
    expect(z.nicht_vorhanden, "M3, M8 et M12 restent ouverts").toBe(3);
    expect(z.vorhanden, "M1, M7 et M10").toBe(3);
  });

  it("la matrice dit ce qu'elle ne prouve pas", () => {
    expect(DB_AUSSAGE.belegt.length).toBeGreaterThan(0);
    expect(DB_AUSSAGE.nichtBelegt.join(" ")).toMatch(/Obergrenze/);
  });

  it("le catalogue est gelé : personne ne le corrige à l'exécution", () => {
    expect(Object.isFrozen(DB_ANFORDERUNGEN)).toBe(true);
    expect(Object.isFrozen(DB_ANFORDERUNGEN[0])).toBe(true);
    expect(Object.isFrozen(DB_TRAEGER)).toBe(true);
  });
});

// 08.10.2026 · Wortlaut 455 (inventaire des manques) : le constat recopiait
// `a.titel`, un champ renommé `anforderung` le 01.10. Chaque constat sortait
// avec `anforderung: undefined`, et l'auditeur aurait lu dix-sept lignes sans
// la phrase de la Deutsche Bahn qu'elles mesurent.
describe("G1 le constat porte la phrase de l'exigence", () => {
  it("chaque dbBefund rend le texte de la lettre, jamais undefined", () => {
    for (const a of DB_ANFORDERUNGEN) {
      const b = dbBefund(a.code, alleQuellenVon(a.code));
      expect(b.anforderung, a.code).toBe(a.anforderung);
      expect(typeof b.anforderung, a.code).toBe("string");
      expect(dbBefund(a.code, null).anforderung, a.code).toBe(a.anforderung);
    }
  });
});
