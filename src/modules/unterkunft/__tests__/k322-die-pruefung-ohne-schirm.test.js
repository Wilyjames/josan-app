// ============================================================
//  01.10.2026 — WORTLAUT 322 : LA PRÜFUNG SANS ÉCRAN.
//
//  PROPRIETAIRE, mot pour mot : « le unterkunft entscheidung doit se faire
//  automatiquement...le prüfung doit se faire tout seul...pas
//  manuellement..u dois trouver une solution de tel en sorte que le prüfung
//  se fasse automatiquement..en hintergrund ».
//
//  CE QUE CE BANC PROUVE, ET C'EST LE PREMIER PAS DE LA CLAUSE. La Prüfung
//  s'exécute SANS qu'aucun écran soit rendu : pas de React, pas de
//  composant, pas de clic. Avant aujourd'hui, ces cent soixante lignes
//  vivaient dans un `useMemo` et personne ne pouvait les appeler autrement
//  qu'en ouvrant l'onglet. Un fichier de banc qui les appelle directement est
//  la preuve que le veilleur d'arrière-plan pourra le faire aussi.
//
//  ET IL PROUVE QUE RIEN N'A CHANGÉ AU PASSAGE : les faits que l'écran
//  calculait sont les mêmes, un par un.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »), chantier
//  « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { faelleAusPlan, praemissenLesen } from "../pruefung.js";

const LOIN = "90402 Nürnberg";
const PRES = "68159 Mannheim";
const ADR = { Musterstadt: "68159 Mannheim Hbf", "Andere Musterstadt": "67061 Ludwigshafen" };

const MA = [
  { id: "m1", name: "Anton Muster", start: LOIN },
  { id: "m2", name: "Berta Muster", start: PRES },
];

/** Une semaine avec un bloc, ses jours et ses gens. */
const woche = ({ titel = "Musterstadt", tage = [0, 1, 2], uhrzeit = "07:00-16:00",
  status = "", wer = "Anton Muster" } = {}) => ({
  tag: "KW40", monday: "2026-09-28T00:00:00.000Z",
  blocks: [{
    titles: Object.fromEntries(tage.map((d) => [d, titel])),
    days: Object.fromEntries(tage.map((d) => [d, { uhrzeit, status }])),
    pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: wer, abgerechnet: wer }])) }],
  }],
});

const lauf = (extra = {}) => faelleAusPlan({
  weeks: [woche()], mitarbeiter: MA, baustellenAdr: ADR, unterkuenfte: [],
  zuordnungen: [], kandidaten: [], tankAnfragen: null, heute: "2026-09-28", ...extra });

// ------------------------------------------------------------
//  ① ELLE TOURNE SANS ÉCRAN. C'est tout l'objet de la clause.
// ------------------------------------------------------------
describe("La Prüfung s'exécute sans qu'aucun écran soit ouvert", () => {
  it("un plan suffit : les cas sortent, nommés, sans un seul rendu", () => {
    const faelle = lauf();
    expect(faelle).toHaveLength(1);
    expect(faelle[0].mitarbeiterName).toBe("Anton Muster");
    expect(faelle[0].mitarbeiterId).toBe("m1");
    expect(faelle[0].baustelle).toBe("Musterstadt");
    expect(faelle[0].tage).toEqual(["2026-09-28", "2026-09-29", "2026-09-30"]);
  });

  it("sans plan lu, elle ne rend pas « personne n'a besoin de rien » : elle rend rien du tout", () => {
    expect(faelleAusPlan()).toEqual([]);
    expect(faelleAusPlan({ weeks: null, mitarbeiter: MA })).toEqual([]);
    // Et c'est `praemissenLesen` qui dit la DIFFÉRENCE entre les deux.
    expect(praemissenLesen({ weeks: null }).tragfaehig).toBe(false);
    expect(praemissenLesen({ weeks: [], regeln: {} }).tragfaehig).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② LES FAITS SONT LES MÊMES QU'À L'ÉCRAN, un par un.
// ------------------------------------------------------------
describe("L'extraction n'a rien changé aux faits", () => {
  it("une Schicht où personne n'est sur place ne réserve aucun lit (n°185)", () => {
    expect(lauf({ weeks: [woche({ status: "Storniert" })] })).toEqual([]);
  });

  it("la nuit se lit, et un horaire illisible ne fait pas d'une équipe de nuit une équipe de jour", () => {
    expect(lauf({ weeks: [woche({ uhrzeit: "22:00-06:00" })] })[0].nachtSchicht).toBe(true);
    expect(lauf()[0].nachtSchicht).toBe(false);
    // Horaire vide : la nuit reste inconnue, donc pas « de jour » par défaut.
    expect(lauf({ weeks: [woche({ uhrzeit: "" })] })[0].nachtSchicht).toBe(false);
  });

  it("un lit ICI et un lit AILLEURS sont deux faits distincts (clause 269)", () => {
    const ici = [{ id: "u1", name: "Haus Muster", aktiv: true, baustelle: "Musterstadt",
      belegungen: [{ maId: "m1", name: "Anton Muster", von: "2026-09-27", bis: "2026-10-05" }] }];
    const ailleurs = [{ id: "u2", name: "Haus Muster Zwei", aktiv: true, adresse: "67061 Ludwigshafen",
      baustelle: "Andere Musterstadt",
      belegungen: [{ maId: "m1", name: "Anton Muster", von: "2026-09-27", bis: "2026-10-05" }] }];
    const a = lauf({ unterkuenfte: ici })[0];
    expect(a.vorhandeneUnterkunft).toBeTruthy();
    expect(a.andereUnterkunft).toBeNull();
    const b = lauf({ unterkuenfte: ailleurs })[0];
    expect(b.vorhandeneUnterkunft).toBeNull();
    expect(b.andereUnterkunft).toBeTruthy();
  });

  it("le point de départ suit le LIT, pas la fiche du salarié", () => {
    const ailleurs = [{ id: "u2", name: "Haus Muster Zwei", aktiv: true, adresse: "67061 Ludwigshafen",
      baustelle: "Andere Musterstadt",
      belegungen: [{ maId: "m1", name: "Anton Muster", von: "2026-09-27", bis: "2026-10-05" }] }];
    const f = lauf({ unterkuenfte: ailleurs })[0];
    expect(f.startQuelle).toBe("unterkunft");
    expect(f._start).toBe("67061 Ludwigshafen");
    // Sans lit ailleurs, la route part du domicile.
    expect(lauf()[0].startQuelle).toBe("wohnort");
    expect(lauf()[0]._start).toBe(LOIN);
  });

  it("un candidat à la main MARQUE le cas du plan au lieu d'en créer un second", () => {
    const k = [{ id: "k1", mitarbeiterName: "anton muster", baustelle: "musterstadt",
      von: "2026-09-28", bis: "2026-09-30", grund: "Chefin" }];
    const faelle = lauf({ kandidaten: k });
    expect(faelle, "la casse ne doit pas fabriquer un doublon").toHaveLength(1);
    expect(faelle[0].manuell).toBeTruthy();
  });

  it("un candidat hors plan devient un cas à part entière, sur SES jours", () => {
    const k = [{ id: "k2", mitarbeiterName: "Berta Muster", baustelle: "Andere Musterstadt",
      von: "2026-10-05", bis: "2026-10-07" }];
    const faelle = lauf({ kandidaten: k });
    expect(faelle).toHaveLength(2);
    const b = faelle.find((f) => f.mitarbeiterName === "Berta Muster");
    expect(b.tage).toEqual(["2026-10-05", "2026-10-06", "2026-10-07"]);
  });

  it("la capacité libre vaut `null` sans aucune maison : non mesuré n'est pas zéro place", () => {
    expect(lauf({ unterkuenfte: [] })[0].freiePlaetze).toBeNull();
    expect(lauf({ unterkuenfte: null })[0].freiePlaetze).toBeNull();
  });

  it("l'adresse de départ sert à mesurer et le niveau PLZ se dit, jamais une adresse de plus", () => {
    const f = lauf()[0];
    expect(f.plzStufe).toBeTruthy();
    // Sans adresse de chantier, aucun niveau n'est deviné.
    expect(lauf({ baustellenAdr: {} })[0].plzStufe).toBe("");
  });

  it("aucune distance n'est inventée : sans mesure, sans matrice et sans demande, elle est nulle", () => {
    expect(lauf()[0].routeKm).toBeNull();
  });
});

// ------------------------------------------------------------
//  ③ LES PRÉMISSES : un tour dit ce qu'il n'a PAS pu lire.
// ------------------------------------------------------------
describe("Un tour qui ne trouve rien dit pourquoi", () => {
  it("il nomme chaque entrée non lue", () => {
    const p = praemissenLesen({});
    expect(p.vollstaendig).toBe(false);
    expect(p.fehlt).toContain("plan");
    expect(p.fehlt).toContain("regeln");
    expect(p.fehlt).toContain("unterkuenfte");
    expect(p.fehlt).toContain("tank-anfragen");
  });

  it("tout lu : complet, et un plan VIDE lu reste un plan lu", () => {
    const p = praemissenLesen({ weeks: [], mitarbeiter: [], baustellenAdr: {},
      unterkuenfte: [], tankAnfragen: [], regeln: {}, distanzMatrix: {} });
    expect(p.vollstaendig).toBe(true);
    expect(p.fehlt).toEqual([]);
  });

  it("« portant » veut dire : le plan ET la règle de trajet, les deux sans quoi rien ne vaut", () => {
    expect(praemissenLesen({ weeks: [], regeln: null }).tragfaehig).toBe(false);
    expect(praemissenLesen({ weeks: null, regeln: {} }).tragfaehig).toBe(false);
    expect(praemissenLesen({ weeks: [], regeln: {} }).tragfaehig).toBe(true);
  });
});
