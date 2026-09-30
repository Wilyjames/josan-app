// ============================================================
//  BANC UPDATE 5 · PREMIER ÉTAGE (UNITÉ) — LE KUNDE SE RÈGLE, IL NE SE DEVINE
//  PAS. 29.09.2026 (Wortlaut 219, phase C, update 5).
//
//  TOUTES LES FIXTURES SONT INVENTÉES, ET ELLES LE DISENT. « Muster Bahn Nord
//  GmbH », « Alpha Schiene AG », « InfraGo Test » : aucun de ces clients
//  n'existe. Les pièces D6 à D11 restent hors dépôt et portent des données
//  personnelles réelles ; seuls les RELEVÉS et les gabarits vierges sont lus,
//  et rien de ce qu'ils contiennent n'est recopié ici.
//
//  CE QUE CE BANC PROTÈGE : la phrase du concept « un Kunde non réglé produit
//  une alerte de choix, jamais une supposition fondée sur son nom ». Le piège
//  est réel — `KUNDEN_STANDARD` porte « InfraGo » depuis toujours, et l'un des
//  deux modèles s'appelle InfraGO. Le test nommé plus bas le tend exprès.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../lohn.js";
import {
  LNW_FWD, LNW_INFRAGO, LNW_TYPEN_MIT_MUSTER,
  AUSFALL_NACH_STATUS, AUSFALL_NIE, AUSFALL_IMMER,
  PERIODE_ISO_WOCHE, PERIODE_STANDARD,
  normKunde, normKundenStamm, kundenStammVon, kundeFuer, kundeEntscheidung,
  periodizitaetFuer, rollenCodeFuer, rollenTabelle, offeneRollenCodes,
  rollenCodeSetzen, kundeSetzen, kundeAnlegenPruefen, ausfallEntscheidung,
  ROLLEN_VERBOTEN,
} from "../kunden.js";

const FWD_KUNDE = {
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD,
  vorlageVersion: "FB B1-02-01 (erfunden)", gueltigAb: "2026-01-01",
  periodizitaet: PERIODE_STANDARD, ausfallRegel: AUSFALL_NACH_STATUS,
};
const INFRAGO_KUNDE = {
  name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO,
  vorlageVersion: "SiLei (erfunden)", periodizitaet: PERIODE_ISO_WOCHE,
  ausfallRegel: AUSFALL_IMMER,
};

describe("Le Kunde se règle, il ne se devine pas", () => {
  // ============================================================
  //  RENVERSÉ LE 30.09.2026 PAR LE WORTLAUT 257 — ET ON DIT LEQUEL.
  //
  //  CE QUE CE CAS DISAIT : « un nom qui ressemble à un modèle ne DONNE PAS
  //  ce modèle » — « InfraGo Test » ne produisait rien tant qu'un humain
  //  n'avait pas choisi, et l'alerte offrait les CINQ types.
  //
  //  CE QUE WILFRID A TRANCHÉ (30.09, 07h54) : « Le nom du Kunde décide donc
  //  du gabarit, ce qui remplace la règle inverse écrite dans kunden.js »,
  //  et « le planificateur choisit parmi ces trois gabarits, et seulement
  //  ces trois : plus de type « andere » ni « manuell » à choisir ».
  //
  //  Le cas ne DISPARAÎT pas : il mesure la nouvelle règle, et ce qu'elle
  //  garde de l'ancienne — la déduction se DIT (`typQuelle: "name"`), et un
  //  nom qui ne nomme aucun des trois refuse toujours, avec son motif.
  // ============================================================
  it("un nom qui NOMME un modèle le donne, et la décision dit d'où elle vient (257)", () => {
    const sd = normSd({ kundenStammdaten: [{ name: "InfraGo Test" }] });
    const e = kundeEntscheidung(sd, "InfraGo Test");
    expect(e.geregelt).toBe(true);
    expect(e.refus).toBeNull();
    expect(e.lnwTyp).toBe(LNW_INFRAGO);
    // Une déduction n'est pas un réglage, et l'écran doit pouvoir le dire.
    expect(e.typQuelle).toBe("name");
    // La fiche ne gagne PAS une table de codes de rôle : le nom désigne un
    // imprimé, il ne remplit rien d'autre. `null`, jamais `{}`.
    expect(e.kunde.rollenCodes).toBeNull();
  });

  it("un nom qui ne nomme AUCUN des trois refuse encore, avec son motif (257)", () => {
    const sd = normSd({ kundenStammdaten: [{ name: "Beispiel Schiene GmbH" }] });
    const e = kundeEntscheidung(sd, "Beispiel Schiene GmbH");
    expect(e.geregelt).toBe(false);
    expect(e.refus.code).toBe("kunde_nicht_geregelt");
    expect(e.kunde.lnwTyp).toBeNull();
    expect(e.typQuelle).toBeNull();
    // L'alerte est une alerte de CHOIX — et le choix est de TROIS (257).
    expect(e.wahl).toEqual(LNW_TYPEN_MIT_MUSTER);
    expect(e.wahl).not.toContain("andere");
    expect(e.wahl).not.toContain("manuell");
  });

  it("un Kunde absent des Stammdaten refuse aussi, et dit son nom", () => {
    const sd = normSd({});
    const e = kundeEntscheidung(sd, "Niemand GmbH");
    expect(e.geregelt).toBe(false);
    expect(e.kunde).toBeNull();
    expect(e.refus.kunde).toBe("Niemand GmbH");
  });

  it("un Kunde réglé sur « andere » est réglé, mais sans muster", () => {
    const sd = normSd({ kundenStammdaten: [{ name: "Beta Gleisbau", lnwTyp: "andere" }] });
    const e = kundeEntscheidung(sd, "Beta Gleisbau");
    expect(e.geregelt).toBe(true);
    expect(e.refus.code).toBe("kein_muster");
  });

  it("le rapprochement du nom est une ÉGALITÉ, pas une ressemblance", () => {
    const sd = normSd({ kundenStammdaten: [FWD_KUNDE] });
    expect(kundeFuer(sd, "muster bahn nord gmbh").lnwTyp).toBe(LNW_FWD);
    expect(kundeFuer(sd, "Muster Bahn Nord")).toBeNull();
  });
});

describe("null n'est pas [] dans la fiche d'un Kunde", () => {
  it("une table de codes jamais réglée reste null ; ouverte et vide reste {}", () => {
    expect(normKunde({ name: "Gamma Bau" }).rollenCodes).toBeNull();
    expect(normKunde({ name: "Gamma Bau", rollenCodes: {} }).rollenCodes).toEqual({});
  });

  it("normKundenStamm rend null quand personne n'a jamais réglé", () => {
    expect(kundenStammVon({})).toBeNull();
    expect(kundenStammVon({ kundenStammdaten: [] })).toEqual([]);
  });

  it("une ligne incomplète RESTE pendant la saisie, une ligne sans nom non", () => {
    const l = normKundenStamm([{ name: "Delta" }, { lnwTyp: LNW_FWD }, { name: "Delta" }]);
    expect(l.map((k) => k.name)).toEqual(["Delta"]);
  });
});

describe("L'aller-retour par normSd garde la fiche entière", () => {
  it("kundenStammdaten survit à normSd, deux fois de suite, sans perte", () => {
    const roh = { kundenStammdaten: [{ ...FWD_KUNDE, rollenCodes: { "350": "L" }, bemerkung: "erfunden" }] };
    const a = normSd(roh);
    const b = normSd(a);
    expect(b.kundenStammdaten).toEqual(a.kundenStammdaten);
    expect(b.kundenStammdaten[0].rollenCodes).toEqual({ "350": "L" });
    expect(kundeFuer(b, FWD_KUNDE.name).vorlageVersion).toBe("FB B1-02-01 (erfunden)");
  });

  it("ABSENT reste absent — normSd n'invente pas un tableau vide", () => {
    const sd = normSd({ mitarbeiter: [] });
    expect(Object.prototype.hasOwnProperty.call(sd, "kundenStammdaten")).toBe(false);
  });

  it("la liste des NOMS n'est pas touchée : le menu du plan garde ses clients", () => {
    const sd = normSd({ kundenStammdaten: [FWD_KUNDE] });
    expect(Array.isArray(sd.kunden)).toBe(true);
    expect(sd.kunden).toContain("InfraGo");
    expect(sd.kunden.every((k) => typeof k === "string")).toBe(true);
  });
});

describe("Les codes de rôle : sûr, incertain, impossible — trois degrés", () => {
  const fwd = normKunde(FWD_KUNDE);
  const infra = normKunde(INFRAGO_KUNDE);

  it("un rapprochement SÛR se remplit tout seul", () => {
    expect(rollenCodeFuer(fwd, "100 SI").code).toBe("A");
    expect(rollenCodeFuer(fwd, "400 ATWS B").quelle).toBe("muster");
    expect(rollenCodeFuer(infra, "425 WS HFE").code).toBe("V");
  });

  it("un rapprochement INCERTAIN ne remplit RIEN, mais montre son candidat", () => {
    const r = rollenCodeFuer(fwd, "350 HBÜP");
    expect(r.bekannt).toBe(false);
    expect(r.code).toBeNull();
    expect(r.sicherheit).toBe("unsicher");
    expect(r.kandidat).toBe("L");
    expect(r.refus.code).toBe("code_unbekannt");
    expect(r.refus.grund).toMatch(/Hilfsposten/);
  });

  it("300 SAS vers O reste INTERDIT côté FWD, et le motif le dit", () => {
    const r = rollenCodeFuer(fwd, "300 SAS");
    expect(r.bekannt).toBe(false);
    expect(r.refus.code).toBe("code_verboten");
    expect(r.refus.buchstabe).toBe("O");
    expect(r.refus.grund).toMatch(/Schaltantragsteller/);
    // La même lettre est parfaitement légitime côté InfraGO.
    expect(rollenCodeFuer(infra, "300 SAS").code).toBe("O");
    expect(ROLLEN_VERBOTEN[`${LNW_INFRAGO}|300`]).toBeUndefined();
  });

  it("l'interdit survit à un réglage d'écran", () => {
    const r = rollenCodeSetzen(fwd, "300", "O");
    expect(r.refus.code).toBe("code_verboten");
    // Et même si quelqu'un l'écrivait directement dans le magasin, la lecture
    // refuse : la porte de lecture consulte l'interdit AVANT la table du Kunde.
    const truque = { ...fwd, rollenCodes: { "300": "O" } };
    expect(rollenCodeFuer(truque, "300").bekannt).toBe(false);
  });

  it("une décision humaine inscrite dans les Stammdaten fait foi", () => {
    const r = rollenCodeSetzen(fwd, "350 HBÜP", "L");
    expect(r.refus).toBeUndefined();
    const gelesen = rollenCodeFuer(r.kunde, "350");
    expect(gelesen.code).toBe("L");
    expect(gelesen.quelle).toBe("kunde");
  });

  it("la table montre les TREIZE codes, y compris ceux qui bloquent", () => {
    const t = rollenTabelle(fwd);
    expect(t).toHaveLength(13);
    // Relevé §3.3 : six sûrs côté FWD, donc sept lignes sans code.
    expect(t.filter((z) => z.code).map((z) => z.josanCode))
      .toEqual(["100", "150", "200", "250", "325", "400"]);
    expect(offeneRollenCodes(fwd)).toHaveLength(7);
    // Côté InfraGO : dix sûrs, donc trois lignes sans code (175, 225, 275).
    expect(offeneRollenCodes(infra).map((z) => z.josanCode)).toEqual(["175", "225", "275"]);
  });

  it("un texte qui ne porte aucun code du catalogue est refusé nommément", () => {
    expect(rollenCodeFuer(fwd, "Chef de chantier").refus.code).toBe("kein_funktionscode");
  });
});

describe("Les Ausfallschichten : la règle du contrat ET le statut", () => {
  const fwd = normKunde(FWD_KUNDE);
  const ohneRegel = normKunde({ name: "Epsilon Bau", lnwTyp: LNW_FWD });

  it("un jour tombé n'est JAMAIS converti en heures", () => {
    for (const st of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Ausfallschicht", "Storniert"]) {
      expect(ausfallEntscheidung(fwd, st).zeiten).toBe("leer");
    }
  });

  it("nach_status : le bezahlt figure, l'unbezahlt non", () => {
    expect(ausfallEntscheidung(fwd, "Ausfallschicht bezahlt").aufnehmen).toBe(true);
    expect(ausfallEntscheidung(fwd, "Ausfallschicht unbezahlt").aufnehmen).toBe(false);
  });

  it("une décision encore OUVERTE bloque : ce n'est pas un fait", () => {
    const r = ausfallEntscheidung(fwd, "Ausfallschicht");
    expect(r.blockiert).toBe(true);
    expect(r.grund).toMatch(/noch nicht entschieden/);
  });

  it("sans règle contractuelle, l'application ne tranche pas à la place du contrat", () => {
    const r = ausfallEntscheidung(ohneRegel, "Ausfallschicht bezahlt");
    expect(r.blockiert).toBe(true);
    expect(r.aufnehmen).toBe(false);
  });

  it("nie et immer font ce qu'ils disent, et Storniert ne se négocie pas", () => {
    const nie = normKunde({ ...FWD_KUNDE, ausfallRegel: AUSFALL_NIE });
    const immer = normKunde({ ...FWD_KUNDE, ausfallRegel: AUSFALL_IMMER });
    expect(ausfallEntscheidung(nie, "Ausfallschicht bezahlt").aufnehmen).toBe(false);
    expect(ausfallEntscheidung(immer, "Ausfallschicht unbezahlt").aufnehmen).toBe(true);
    expect(ausfallEntscheidung(immer, "Storniert").aufnehmen).toBe(false);
    expect(ausfallEntscheidung(immer, "Storniert").blockiert).toBe(false);
  });

  it("une Schicht ordinaire garde ses vraies heures", () => {
    const r = ausfallEntscheidung(fwd, "");
    expect(r.zeiten).toBe("echt");
    expect(r.aufnehmen).toBe(true);
  });
});

describe("La périodicité s'affiche AVEC sa provenance", () => {
  it("sans réglage, c'est la règle de la maison — et l'écran peut le dire", () => {
    const p = periodizitaetFuer(normKunde({ name: "Zeta", lnwTyp: LNW_FWD }));
    expect(p).toEqual({ wert: PERIODE_STANDARD, herkunft: "haus" });
  });
  it("avec réglage, c'est le contrat", () => {
    expect(periodizitaetFuer(normKunde(INFRAGO_KUNDE)))
      .toEqual({ wert: PERIODE_ISO_WOCHE, herkunft: "kunde" });
  });
});

describe("L'écriture dans les Stammdaten refuse ce qu'elle ne connaît pas", () => {
  it("un type, une périodicité ou une règle inconnus sont refusés nommément", () => {
    expect(kundeSetzen([], { name: "Eta", lnwTyp: "FWD2" }).refus.code).toBe("unbekannter_typ");
    expect(kundeSetzen([], { name: "Eta", periodizitaet: "taeglich" }).refus.code).toBe("unbekannte_periodizitaet");
    expect(kundeSetzen([], { name: "Eta", ausfallRegel: "vielleicht" }).refus.code).toBe("unbekannte_ausfallregel");
  });

  it("créer deux fois le même nom est refusé ; l'éditer ne duplique pas", () => {
    const { liste } = kundeSetzen([], FWD_KUNDE);
    expect(kundeAnlegenPruefen(liste, "muster bahn nord gmbh").code).toBe("name_doppelt");
    const zweite = kundeSetzen(liste, { ...FWD_KUNDE, ausfallRegel: AUSFALL_NIE });
    expect(zweite.liste).toHaveLength(1);
    expect(zweite.liste[0].ausfallRegel).toBe(AUSFALL_NIE);
  });
});
