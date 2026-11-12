// ============================================================
//  Wortlaut 225 (29.09.2026) — LES STAMMDATEN DE PRODUCTION : LE BLOC FAIT
//  FOI, LES DIX DE LA TABLE SONT SORTIS.
//
//  le propriétaire : « le bloc fait foi, les 10 de la table sont sortis ». Deux
//  mécanismes portent cette décision, et ce banc les joue tous deux :
//
//   ① LA LECTURE (src/data/repositories/stammdatenTabellen.js,
//     `stammdatenUeberlagern`) : le blob entier est la base ; une ligne de la
//     table ne fait que POSER par-dessus les champs qu'elle porte vraiment.
//     Rien de ce qui est dans le bloc n'est retiré ; une ligne que le bloc ne
//     connaît pas n'entre pas par cette surcouche ; l'entrée n'est jamais
//     modifiée.
//   ② LA MIGRATION DE DONNÉES (supabase/migrations/20260929003000…) : les
//     lignes de la table que le bloc ne reconnaît pas sont marquées sorties,
//     inactives, SANS date inventée — la date de sortie reste vide. Le banc
//     lit la règle dans le fichier lui-même (jamais un monde), et vérifie
//     qu'elle ne porte aucun nom : la liste nominative reste hors du dépôt.
//
//  Fixtures INVENTÉES. Aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stammdatenUeberlagern } from "../repositories/stammdatenTabellen.js";

const blob = () => ({
  verbrauch: 9,
  mitarbeiter: [
    { id: "ma-1", name: "Zzz Qqq", funktionen: "300 SAS", personalnr: "P-001", sprache: "tr", aktiv: true },
    { id: "ma-2", name: "Yyy Www", funktionen: "100 SI", aktiv: true },
  ],
});

describe("Wortlaut 225 · ① la lecture : le bloc est la base, la ligne ne pose que ce qu'elle porte", () => {
  it("un champ que seule la ligne porte s'ajoute ; un champ que seul le bloc porte reste", () => {
    const satz = { mitarbeiter: [{ ref: "ma-1", funktionen: "150 SA" }] };
    const sd = stammdatenUeberlagern(blob(), satz);
    const m1 = sd.mitarbeiter.find((m) => m.id === "ma-1");
    expect(m1.funktionen, "la ligne porte les fonctions : elle pose").toBe("150 SA");
    expect(m1.personalnr, "la ligne ne porte pas personalnr : le bloc reste").toBe("P-001");
    expect(m1.sprache, "la ligne ne porte pas sprache : le bloc reste").toBe("tr");
    expect(sd.verbrauch, "le reste du bloc voyage tel quel").toBe(9);
  });

  it("une ligne de la table que le bloc ne connaît pas n'entre PAS par la surcouche", () => {
    const satz = { mitarbeiter: [{ ref: "ma-99", name: "Fremd Unbekannt", funktion: "100 SI" }] };
    const sd = stammdatenUeberlagern(blob(), satz);
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["ma-1", "ma-2"]);
    expect(sd.mitarbeiter.some((m) => m.name === "Fremd Unbekannt")).toBe(false);
  });

  it("rien de ce qui est dans le bloc n'est retiré, et l'entrée n'est jamais modifiée", () => {
    const eingang = blob();
    const kopie = JSON.parse(JSON.stringify(eingang));
    const sd = stammdatenUeberlagern(eingang, { mitarbeiter: [{ ref: "ma-2", personalnr: "P-002" }] });
    expect(eingang, "l'entrée est intacte").toEqual(kopie);
    expect(sd.mitarbeiter).toHaveLength(2);
    expect(sd.mitarbeiter.find((m) => m.id === "ma-2").personalnr).toBe("P-002");
    expect(sd.mitarbeiter.find((m) => m.id === "ma-2").funktionen, "le bloc reste").toBe("100 SI");
  });

  it("sans table (ou sans liste), le bloc revient tel quel", () => {
    expect(stammdatenUeberlagern(blob(), null).mitarbeiter).toHaveLength(2);
    expect(stammdatenUeberlagern(blob(), { mitarbeiter: [] }).mitarbeiter).toHaveLength(2);
    const ohne = { verbrauch: 9 };
    expect(stammdatenUeberlagern(ohne, { mitarbeiter: [{ ref: "x" }] })).toBe(ohne);
  });
});

describe("Wortlaut 225 · ② la migration des dix : sorties, inactives, sans date inventée, sans nom", () => {
  const sql = readFileSync(new URL("../../../supabase/migrations/20260929003000_zehn_ausgetretene_in_der_mitarbeitertabelle.sql", import.meta.url), "utf8");
  const code = sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");

  it("elle éteint la ligne (aktiv et planbar à false) et dit d'où vient la décision", () => {
    expect(code).toMatch(/aktiv\s*=\s*false/);
    expect(code).toMatch(/planbar\s*=\s*false/);
    expect(code).toMatch(/migration_status\s*=\s*case/);
    expect(code).toMatch(/'ausgetreten laut le propriétaire 29\.09\.2026 \(Wortlaut 225\), Austrittsdatum unbekannt'/);
  });

  it("elle ne pose AUCUNE date de sortie : austritt n'est jamais écrit", () => {
    expect(code).not.toMatch(/\baustritt\s*=/);
    expect(code).toMatch(/Austrittsdatum unbekannt/);
  });

  it("elle est une règle, pas une liste : aucun nom de personne dans le fichier", () => {
    // Une règle par source_key, nom et nom inversé face au bloc — jamais une
    // énumération de personnes. Un nom propre s'écrirait « Prénom Nom » entre
    // guillemets simples : il n'y en a aucun.
    expect(code).not.toMatch(/'[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+'/);
    expect(code).toMatch(/source_key/);
  });
});
