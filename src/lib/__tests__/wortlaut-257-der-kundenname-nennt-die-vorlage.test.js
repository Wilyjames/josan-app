// ============================================================
//  WORTLAUT 257 — LE NOM DU KUNDE DESIGNE SON GABARIT.
//
//  le propriétaire (30.09.2026, 07h54) : « Un chantier InfraGO produit le
//  Leistungsnachweis InfraGO, un chantier FWD le Leistungsnachweis FWD, un
//  chantier FSG le Leistungsnachweis FSG (le gabarit FWD au nom de FSG GmbH,
//  clause 230). Pour tout autre Kunde, le planificateur choisit parmi ces
//  trois gabarits, et seulement ces trois. […] Le nom du Kunde decide donc du
//  gabarit, ce qui remplace la regle inverse ecrite dans kunden.js. »
//
//  DEUX FENETRES ONT ECRIT LA MEME CLAUSE. Celle de v2-socle (51a8b0ed) a ete
//  gardee : `lnwTypAusName(name)`, `lnwTypFuerKunde(kunde)` -> { typ, quelle,
//  wahl } et `kundeEntscheidung(sd, name)` -> { geregelt, kunde, quelle, wahl,
//  refus }. Le present banc est la MOITIE QUE L AUTRE N AVAIT PAS, reecrite
//  sur cette porte-la : les noms composes, les mots qui RESSEMBLENT sans etre
//  le mot, la precedence FSG, la purete, et la CHAINE (un chantier InfraGO
//  ouvre un LNW InfraGO sans un clic). Il n affaiblit rien du banc voisin
//  (wortlaut-257-lnw-typ-aus-dem-kunden.test.js) : il s ajoute a lui.
//
//  ET IL GARDE CE QUI NE DEVAIT PAS TOMBER AVEC LA REGLE D AVANT : un reglage
//  humain prime sur le nom, et la provenance se DIT (`quelle`), pour qu un
//  gabarit deduit ne se montre jamais comme une decision que personne n a
//  prise. Un inconnu reste inconnu : `null` n est pas un type (n°450).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  lnwTypAusName, lnwTypFuerKunde, kundeEntscheidung,
  LNW_FWD, LNW_FSG, LNW_INFRAGO, LNW_ANDERE, LNW_MANUELL,
  LNW_TYPEN, LNW_TYPEN_MIT_MUSTER, vordruckVon,
} from "../kunden.js";

const sdMit = (...kunden) => ({ kundenStammdaten: kunden });

describe("Wortlaut 257 · UNIT — les trois noms designent leurs trois gabarits", () => {
  it("« InfraGO » designe le Leistungsnachweis InfraGO", () => {
    expect(lnwTypAusName("InfraGO")).toBe(LNW_INFRAGO);
  });

  it("« FWD » designe le Tagesnachweis FWD", () => {
    expect(lnwTypAusName("FWD")).toBe(LNW_FWD);
  });

  it("« FSG » designe le FSG — et FSG emprunte le formulaire du FWD (clause 230)", () => {
    expect(lnwTypAusName("FSG GmbH")).toBe(LNW_FSG);
    expect(vordruckVon(LNW_FSG)).toBe(LNW_FWD);
  });

  it("FSG reste FSG quand le nom cite aussi le metier : sinon la feuille sortirait au nom d une autre societe", () => {
    // « Fahrwegdienste » ecrit en toutes lettres n est pas le sigle « FWD » :
    // le mot entier decide, et ici c est FSG qui est nomme.
    expect(lnwTypAusName("FSG GmbH (Fahrwegdienste)")).toBe(LNW_FSG);
  });

  it("la casse et les espaces ne changent rien", () => {
    for (const n of ["  infrago  ", "INFRAGO", "InFrAgO", " infra go "])
      expect(lnwTypAusName(n), n).toBe(LNW_INFRAGO);
    for (const n of [" fwd ", "Fwd", "FWD GmbH"])
      expect(lnwTypAusName(n), n).toBe(LNW_FWD);
  });

  it("un nom COMPOSE se lit encore : « InfraGo Bau Süd » est un chantier InfraGO", () => {
    expect(lnwTypAusName("InfraGo Bau Süd")).toBe(LNW_INFRAGO);
    expect(lnwTypAusName("DB InfraGO AG")).toBe(LNW_INFRAGO);
  });

  it("LE MOT DOIT ETRE ENTIER — « Infragosch GmbH » ne designe rien", () => {
    // La garde qui separe une liste ecrite d une ressemblance de chaines.
    expect(lnwTypAusName("Infragosch GmbH")).toBeNull();
    expect(lnwTypAusName("FWDL Systeme")).toBeNull();
    expect(lnwTypAusName("FSGT Nord")).toBeNull();
  });

  it("un Kunde inconnu rend `null` — et `null` n est pas un type", () => {
    for (const n of ["Muster Bahn AG", "", null, undefined, "   "])
      expect(lnwTypAusName(n), String(n)).toBeNull();
    expect(lnwTypFuerKunde({ name: "Muster Bahn AG" }).quelle).toBeNull();
  });

  it("la provenance se DIT : « name » pour une deduction, « stammdaten » pour un reglage", () => {
    expect(lnwTypFuerKunde({ name: "InfraGO" }).quelle).toBe("name");
    expect(lnwTypFuerKunde({ name: "Muster Bahn AG", lnwTyp: LNW_INFRAGO }).quelle).toBe("stammdaten");
  });

  it("UN REGLAGE HUMAIN PRIME SUR LE NOM — une fiche reglee ne se rouvre pas", () => {
    const fiche = { name: "InfraGO Bau Süd", lnwTyp: LNW_FWD };
    expect(lnwTypFuerKunde(fiche).typ).toBe(LNW_FWD);
    expect(lnwTypFuerKunde(fiche).quelle).toBe("stammdaten");
  });

  it("un reglage HORS des trois gabarits ne bloque pas la deduction du nom", () => {
    // « andere » ne compose aucune feuille : le nom peut encore designer un
    // imprime. Ce n est pas un ecrasement — c est un reglage qui ne dit rien
    // du gabarit a tirer.
    expect(lnwTypFuerKunde({ name: "InfraGO", lnwTyp: LNW_ANDERE }).typ).toBe(LNW_INFRAGO);
    expect(lnwTypFuerKunde({ name: "InfraGO", lnwTyp: LNW_ANDERE }).quelle).toBe("name");
  });

  it("une entree qui n est pas une fiche ne fait pas tomber la porte", () => {
    for (const x of [null, undefined, "InfraGO", 7])
      expect(lnwTypFuerKunde(x).typ, String(x)).toBeNull();
  });

  it("FONCTION PURE : l entree n est jamais touchee", () => {
    const fiche = { name: "InfraGO", lnwTyp: null };
    const vorher = JSON.stringify(fiche);
    lnwTypFuerKunde(fiche);
    expect(JSON.stringify(fiche)).toBe(vorher);
  });
});

describe("Wortlaut 257 · UNIT — le choix se reduit a TROIS", () => {
  it("`kundeEntscheidung` ne propose plus que les trois gabarits", () => {
    const e = kundeEntscheidung(sdMit(), "Muster Bahn AG");
    expect(e.wahl).toEqual(LNW_TYPEN_MIT_MUSTER);
    expect(e.wahl).not.toContain(LNW_ANDERE);
    expect(e.wahl).not.toContain(LNW_MANUELL);
  });

  it("le catalogue de ce qu une fiche peut PORTER reste a cinq — une fiche ancienne se relit", () => {
    // Ce qu on PROPOSE se reduit ; ce qu on ACCEPTE de relire, non. Retirer
    // « andere » de `LNW_TYPEN` aurait efface le reglage de tous les Kunden
    // deja regles ainsi, en silence.
    expect(LNW_TYPEN).toContain(LNW_ANDERE);
    expect(LNW_TYPEN).toContain(LNW_MANUELL);
    const e = kundeEntscheidung(sdMit({ name: "Muster Bahn AG", lnwTyp: LNW_ANDERE }), "Muster Bahn AG");
    // La fiche garde son reglage ancien, la decision ne le prend pas pour un
    // gabarit, et le refus le NOMME.
    expect(e.kunde && e.kunde.lnwTyp).toBe(LNW_ANDERE);
    expect(e.geregelt).toBe(false);
    expect(e.refus && e.refus.code).toBe("kein_muster");
  });
});

describe("Wortlaut 257 · KETTE — un chantier InfraGO ouvre un LNW InfraGO sans un clic", () => {
  it("sans fiche, le nom suffit : la decision est REGLEE, et elle dit d ou elle vient", () => {
    const e = kundeEntscheidung(sdMit(), "InfraGO Bau Süd");
    expect(e.geregelt).toBe(true);
    expect(e.refus).toBeNull();
    expect(e.quelle).toBe("name");
    // La fiche rendue porte le gabarit, pour que le moteur du Nachweis n ait
    // pas deux chemins a connaitre.
    expect(e.kunde && e.kunde.lnwTyp).toBe(LNW_INFRAGO);
  });

  it("la fiche deduite n INVENTE PAS la table des codes de role : `null`, jamais `{}`", () => {
    // Le nom designe un imprime ; il ne remplit pas la table des codes. Un
    // `{}` dirait « on a regarde, il n y a rien » — c est faux.
    const e = kundeEntscheidung(sdMit(), "FWD");
    expect(e.kunde.rollenCodes).toBeNull();
  });

  it("un Kunde que le nom ne nomme pas garde son refus NOMME", () => {
    const e = kundeEntscheidung(sdMit(), "Muster Bahn AG");
    expect(e.geregelt).toBe(false);
    expect(e.refus && e.refus.code).toBe("kunde_nicht_geregelt");
    expect(e.quelle).toBeNull();
  });

  it("sans nom du tout, le refus reste « kein_kunde »", () => {
    const e = kundeEntscheidung(sdMit(), "");
    expect(e.refus && e.refus.code).toBe("kein_kunde");
    expect(e.wahl).toEqual(LNW_TYPEN_MIT_MUSTER);
  });

  it("une fiche REGLEE l emporte sur le nom, de bout en bout", () => {
    const e = kundeEntscheidung(sdMit({ name: "InfraGO", lnwTyp: LNW_FWD }), "InfraGO");
    expect(e.geregelt).toBe(true);
    expect(e.kunde && e.kunde.lnwTyp).toBe(LNW_FWD);
    expect(e.quelle).toBe("stammdaten");
  });
});
