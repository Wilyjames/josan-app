// ============================================================
//  W5 · 30.09.2026 — « Wortlaut 245 » : LE NOM DE TOUS LES GABARITS VIENT DE
//  LA COLONNE « abgerechnet als ».
//
//  le propriétaire (Wortlaut 245) : « les noms des mitarbeiter pour tout les template
//  ( leistungsnachweise , checkliste , baustellenkontrole ) se prend dans le
//  spalte abgerechnet als ».
//  le propriétaire (Wortlaut 242) : « oui abgerechnet vide = wie gemeldet ».
//
//  LES DEUX CLAUSES ENSEMBLE font UNE règle : la personne effective d'une
//  ligne est `abgerechnet` quand la colonne est remplie, `gemeldet` sinon —
//  la colonne vide est son placeholder, pas une absence de personne. C'est
//  exactement ce que `effektiveZelle` (lib/woche.js) écrit, et elle seule.
//
//  POURQUOI CE BANC EXISTE ALORS QUE LE CODE EST DÉJÀ JUSTE. Les trois
//  gabarits lisent `e.name` de `weekEinsaetze`, qui applique la règle. Rien
//  n'est à corriger — mais rien ne l'ÉPINGLAIT : un jour où quelqu'un
//  écrirait `pd.gemeldet` dans l'un des trois, le Leistungsnachweis porterait
//  le nom du déclaré et la paie celui du facturé, sans qu'une ligne rougisse.
//  Une règle que le propriétaire a dite deux fois mérite un banc qui la cite.
//
//  Deux étages : UNIT (la règle elle-même, sur la cellule) et KETTE (les
//  gabarits, sur une semaine inventée). Fixtures inventées, aucune donnée
//  personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { effektiveZelle, weekEinsaetze } from "../lib/woche.js";
import { leereZelle, leereZeile } from "../modules/einsatzsteuerung/logic.js";
import { effektivePerson } from "../modules/einsatzsteuerung/personen.js";
import { kontrolleVorbereiten, UMFANG_SCHICHT } from "../lib/kontrolle.js";

// ---- LE MONDE INVENTÉ ----------------------------------------------------
// Deux noms qui n'existent nulle part et ne ressemblent à personne.
const X = "Xaver Musterfall";     // celui qui est DÉCLARÉ
const Y = "Yolanda Beispielweg";  // celle qui est FACTURÉE — donc celle qui y va
const ID_X = "ma-x-245";
const ID_Y = "ma-y-245";

const SD = {
  mitarbeiter: [
    { id: ID_X, name: X, funktion: "100 SI" },
    { id: ID_Y, name: Y, funktion: "100 SI" },
  ],
  kunden: ["Musterkunde GmbH"],
};

/** Une semaine d'un Kasten, un jour actif, une ligne de personne. */
function welt({ gemeldet, abgerechnet, maId = "", abMaId = "" }) {
  const zeile = leereZeile();
  zeile.perDay[0] = { ...leereZelle(), funktion: "100 SI", gemeldet, abgerechnet, maId, abMaId };
  return {
    tag: "2026-KW40",
    monday: "2026-09-28",
    blocks: [{
      titles: ["Muster-Nord", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-15:00", kunde: "Musterkunde GmbH", anr: "A-245" },
        {}, {}, {}, {}, {}, {}],
      pers: [zeile],
      mat: [],
      addr: "Musterweg 1, 00000 Musterort",
    }],
  };
}

describe("Wortlaut 245 · UNIT — la personne effective d'une cellule", () => {
  it("① « gemeldet X · abgerechnet Y » désigne Y, et le dit", () => {
    const e = effektiveZelle({ gemeldet: X, abgerechnet: Y, maId: ID_X, abMaId: ID_Y });
    expect(e.name).toBe(Y);
    expect(e.maId).toBe(ID_Y);
    expect(e.quelle).toBe("abgerechnet");
  });

  it("② « abgerechnet » VIDE veut dire « wie gemeldet » — donc X (Wortlaut 242)", () => {
    const e = effektiveZelle({ gemeldet: X, abgerechnet: "", maId: ID_X, abMaId: "" });
    expect(e.name).toBe(X);
    expect(e.maId).toBe(ID_X);
    expect(e.quelle).toBe("gemeldet");
  });

  it("③ une ligne vide ne désigne PERSONNE — et `quelle` vaut null, jamais \"\"", () => {
    const e = effektiveZelle(leereZelle());
    expect(e.name).toBe("");
    expect(e.quelle).toBeNull();
  });

  it("④ `effektivePerson` compose la règle et la résolution sans en recopier aucune", () => {
    const p = effektivePerson({ gemeldet: X, abgerechnet: Y }, SD);
    expect(p.name).toBe(Y);
    expect(p.maId).toBe(ID_Y);   // résolu par le NOM, la cellule n'ayant pas d'identifiant
    expect(p.quelle).toBe("abgerechnet");
  });
});

describe("Wortlaut 245 · KETTE — les gabarits portent Y, jamais X", () => {
  it("⑤ l'Einsatz de la semaine porte Y et l'identifiant de Y", () => {
    const eins = weekEinsaetze(welt({ gemeldet: X, abgerechnet: Y, maId: ID_X, abMaId: ID_Y }));
    expect(eins).toHaveLength(1);
    expect(eins[0].name).toBe(Y);
    expect(eins[0].maId).toBe(ID_Y);
    expect(eins[0].personQuelle).toBe("abgerechnet");
  });

  it("⑥ la BAUSTELLENKONTROLLE écrit Y dans son Personal, et X n'y paraît nulle part", () => {
    const r = kontrolleVorbereiten({
      week: welt({ gemeldet: X, abgerechnet: Y, maId: ID_X, abMaId: ID_Y }),
      bi: 0, tage: [0], umfang: UMFANG_SCHICHT, sd: SD, vorbereitetVon: "Prüfstelle",
    });
    expect(r.refus, "la préparation ne doit pas refuser sur un monde complet").toBeFalsy();
    const personal = (r.entwurf && r.entwurf.tabellen && r.entwurf.tabellen.personal) || [];
    expect(personal.map((p) => p.name)).toEqual([Y]);
    // Et la preuve NÉGATIVE : le déclaré n'apparaît dans AUCUN champ du
    // document. Un nom juste à un endroit et faux à un autre est pire qu'un
    // nom absent — il a l'air vrai.
    expect(JSON.stringify(r)).not.toContain(X);
  });

  it("⑦ « abgerechnet » vide : la Kontrolle écrit X — wie gemeldet", () => {
    const r = kontrolleVorbereiten({
      week: welt({ gemeldet: X, abgerechnet: "", maId: ID_X }),
      bi: 0, tage: [0], umfang: UMFANG_SCHICHT, sd: SD, vorbereitetVon: "Prüfstelle",
    });
    expect(r.refus).toBeFalsy();
    expect(((r.entwurf && r.entwurf.tabellen && r.entwurf.tabellen.personal) || []).map((p) => p.name)).toEqual([X]);
  });

  it("⑧ TÉMOIN NÉGATIF : lire la colonne « gemeldet als » seule donnerait X — c'est bien deux lectures différentes", () => {
    const w = welt({ gemeldet: X, abgerechnet: Y, maId: ID_X, abMaId: ID_Y });
    const brut = w.blocks[0].pers[0].perDay[0].gemeldet;
    expect(brut, "la cellule porte bien les deux colonnes").toBe(X);
    expect(weekEinsaetze(w)[0].name, "et le gabarit, lui, lit l'autre").toBe(Y);
  });
});
