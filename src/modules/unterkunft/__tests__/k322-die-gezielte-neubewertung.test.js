// ============================================================
//  01.10.2026 — LA RÉÉVALUATION CIBLÉE, AVEC HISTORIQUE (concept §8).
//
//  LE TEXTE, mot pour mot : « Une demande conforme au budget ne relance pas
//  tout le dossier. Une modification importante — chantier, dates, horaires,
//  mobilité, indisponibilité du logement ou dépassement — entraîne une
//  réévaluation ciblée avec historique. »
//
//  C'était la DERNIÈRE fonction du concept portée « ouvert », et Proprietaire l'a
//  redemandée : « tu dois tout programmer le concept ».
//
//  CE QUE CE BANC TIENT, et les trois mots de la phrase y sont :
//   · CIBLÉE : le verdict ne parle que de CETTE décision ;
//   · AVEC HISTORIQUE : les prémisses du choix se lisent à côté du changement ;
//   · et surtout L'INTERDICTION : un Tank DANS le budget ne rouvre RIEN. Sinon
//     chaque demande rouvrirait tout, et personne ne regarderait plus.
//
//  ET LE CAS QUI COMPTE LE PLUS : une décision prise AVANT aujourd'hui ne
//  gardait ni les horaires ni la mobilité. Elle ne doit donc dire ni
//  « inchangé » ni « changé », mais « non comparable » — un inconnu ne rouvre
//  pas un dossier, et il ne se taît pas non plus.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { neubewertung, neubewertungen, tankBudgetVon, unterkunftNochDa,
  AENDERUNG_TEXT, MOBILITAET } from "../neubewertung.js";

/** Une décision telle que la porte l'écrit AUJOURD'HUI (avec les deux
 *  prémisses neuves). */
const ent = (o = {}) => ({
  id: "e1", mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  von: "2026-09-28", bis: "2026-10-02", wahl: "unterkunft",
  angebotName: "Haus Muster", quelle: "eigene", unterkunftId: "u1",
  kostenEuro: 350, naechte: 4, entschiedenAm: "2026-09-27", entschiedenVon: "Anna Muster",
  budgetEuro: 200, nachtSchicht: false, mobilitaet: "fahrer",
  prognose: { pendelnEuro: 900, unterkunftEuro: 550, ersparnisEuro: 350 },
  zurueckgenommen: false, ...o });

/** Le dossier d'aujourd'hui. */
const fall = (o = {}) => ({
  mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tageInFolge: { von: "2026-09-28", bis: "2026-10-02", laenge: 5 },
  nachtSchicht: false, fgRolle: { gemessen: true, nurMitfahrer: false }, ...o });

const MAISON = [{ id: "u1", name: "Haus Muster", aktiv: true, plaetze: 4, status: "Aktiv" }];

// ------------------------------------------------------------
//  ① RIEN N'A CHANGÉ : rien ne se rouvre.
// ------------------------------------------------------------
describe("Une décision dont les prémisses tiennent ne se rouvre pas", () => {
  it("mêmes dates, mêmes horaires, même mobilité, maison là : aucune réévaluation", () => {
    const r = neubewertung({ entscheidung: ent(), fall: fall(), unterkuenfte: MAISON,
      anfragen: [], heute: "2026-09-29" });
    expect(r.faellig).toBe(false);
    expect(r.aenderungen).toEqual([]);
  });

  it("une décision REPRISE ne se réévalue pas : elle n'existe plus", () => {
    expect(neubewertung({ entscheidung: ent({ zurueckgenommen: true }), fall: fall() })).toBeNull();
  });
});

// ------------------------------------------------------------
//  ② L'INTERDICTION DU CONCEPT : le conforme ne relance rien.
// ------------------------------------------------------------
describe("Une demande conforme au budget ne relance pas le dossier", () => {
  const anfrage = (betrag) => ({
    id: "a1", status: "ausgezahlt", maId: "m1", name: "Anton Muster",
    schichtInfo: { baustelle: "Musterstadt", datum: "2026-09-29" },
    betragGenehmigt: betrag, betragVorschlag: betrag,
    createdAt: "2026-09-29T10:00:00.000Z",
    transaktion: { gesendetAm: "2026-09-29T10:00:00.000Z" },
  });

  it("DANS le budget : aucune entrée, pas même une entrée « conforme »", () => {
    const r = neubewertung({ entscheidung: ent(), fall: fall(), unterkuenfte: MAISON,
      anfragen: [anfrage(120)], heute: "2026-09-30" });
    expect(r.faellig, "le dossier reste fermé").toBe(false);
    expect(r.aenderungen.find((a) => a.art === "budget_ueber")).toBeUndefined();
  });

  it("le budget se lit des trois postes du Tank quand ils existent", () => {
    expect(tankBudgetVon(ent({ budgetEuro: 999,
      tankBudget: { anreiseEuro: 60, lokaleFahrtenEuro: 40, abreiseEuro: 60 } }))).toBe(160);
    // Sinon le budget d'ensemble.
    expect(tankBudgetVon(ent({ tankBudget: null }))).toBe(200);
    // Et sans budget, « dépassement » n'a pas de sens : on ne l'invente pas.
    expect(tankBudgetVon(ent({ budgetEuro: null, tankBudget: null }))).toBeNull();
  });

  it("sans budget gardé : « non comparable », et le dossier ne se rouvre pas", () => {
    const r = neubewertung({ entscheidung: ent({ budgetEuro: null, tankBudget: null }),
      fall: fall(), unterkuenfte: MAISON, anfragen: [], heute: "2026-09-30" });
    expect(r.faellig).toBe(false);
    expect(r.nichtVergleichbar.find((n) => n.art === "budget_ueber")).toBeTruthy();
  });

  it("demandes NON LUES : « non comparable », jamais « dans le budget »", () => {
    const r = neubewertung({ entscheidung: ent(), fall: fall(), unterkuenfte: MAISON,
      anfragen: null, heute: "2026-09-30" });
    expect(r.nichtVergleichbar.find((n) => n.art === "budget_ueber").warum)
      .toMatch(/nicht gelesen/);
    expect(r.faellig).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LES MODIFICATIONS IMPORTANTES, une par une.
// ------------------------------------------------------------
describe("Une modification importante rouvre CE dossier", () => {
  it("les dates ont bougé", () => {
    const r = neubewertung({ entscheidung: ent(),
      fall: fall({ tageInFolge: { von: "2026-10-05", bis: "2026-10-09", laenge: 5 } }),
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    expect(r.faellig).toBe(true);
    const a = r.aenderungen.find((x) => x.art === "zeitraum");
    expect(a.text).toBe(AENDERUNG_TEXT.zeitraum);
    expect(a.vorher).toBe("28.09.2026 → 02.10.2026");   // n°157 : TT.MM.JJJJ à l'écran
    expect(a.nachher).toBe("05.10.2026 → 09.10.2026");
  });

  it("le jour est devenu la nuit", () => {
    const r = neubewertung({ entscheidung: ent(), fall: fall({ nachtSchicht: true }),
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    const a = r.aenderungen.find((x) => x.art === "schichtzeit");
    expect(a.vorher).toBe("Tag");
    expect(a.nachher).toBe("Nacht");
  });

  it("il conduisait, il est devenu passager", () => {
    const r = neubewertung({ entscheidung: ent(),
      fall: fall({ fgRolle: { gemessen: true, nurMitfahrer: true } }),
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    const a = r.aenderungen.find((x) => x.art === "mobilitaet");
    expect(a.vorher).toBe("fahrer");
    expect(a.nachher).toBe("mitfahrer");
  });

  it("la maison choisie a disparu, ou n'est plus disponible", () => {
    const parti = neubewertung({ entscheidung: ent(), fall: fall(), unterkuenfte: [],
      anfragen: [], heute: "2026-09-29" });
    expect(parti.aenderungen.find((x) => x.art === "unterkunft_weg").nachher).toBe("gelöscht");
    const ferme = neubewertung({ entscheidung: ent(), fall: fall(),
      unterkuenfte: [{ ...MAISON[0], status: "Nicht verfügbar" }], anfragen: [], heute: "2026-09-29" });
    expect(ferme.aenderungen.find((x) => x.art === "unterkunft_weg")).toBeTruthy();
  });

  it("le Tank a dépassé le budget de la décision", () => {
    // UNE DEMANDE DE TANK NOMME SA PERSONNE `maId` et `name` (`derselbe`,
    // tankgeld.js), et son JOUR se lit sur son `schichtId` dans le plan, sinon
    // sur `createdAt`. Mon premier fixture portait `mitarbeiterId` et
    // `mitarbeiterName`, et aucun des deux jours : la demande était écartée,
    // le Tank payé valait zéro, et ce zéro était MESURÉ donc muet. Cinquième
    // fois aujourd'hui que j'écris contre une forme supposée au lieu d'aller
    // la lire chez son producteur.
    const grosse = {
      id: "a2", status: "ausgezahlt", maId: "m1", name: "Anton Muster",
      schichtInfo: { baustelle: "Musterstadt", datum: "2026-09-29" },
      betragGenehmigt: 500, betragVorschlag: 500,
      createdAt: "2026-09-29T10:00:00.000Z",
    };
    const r = neubewertung({ entscheidung: ent(), fall: fall(), unterkuenfte: MAISON,
      anfragen: [grosse], heute: "2026-09-30" });
    // STRICT, parce que le chemin est maintenant prouvé : 500 € payés contre
    // un budget de 200 € nomment le dépassement avec les DEUX montants. Un
    // repli « ou alors non comparable » laisserait passer une régression.
    const a = r.aenderungen.find((x) => x.art === "budget_ueber");
    expect(a, "le dépassement doit être nommé").toBeTruthy();
    expect(a.vorher).toBe("200,00 €");
    expect(a.nachher).toBe("500,00 €");
    expect(r.faellig).toBe(true);
  });

  it("le cas n'est plus au plan du tout : la modification la plus forte", () => {
    const r = neubewertung({ entscheidung: ent(), fall: null, unterkuenfte: MAISON,
      anfragen: [], heute: "2026-09-29" });
    expect(r.faellig).toBe(true);
    expect(r.aenderungen.find((x) => x.art === "fall_weg")).toBeTruthy();
  });
});

// ------------------------------------------------------------
//  ④ UNE DÉCISION D'AVANT NE DIT NI OUI NI NON.
// ------------------------------------------------------------
describe("Les prémisses qu'une ancienne décision ne gardait pas", () => {
  it("horaires et mobilité absents : « non comparable », et AUCUNE réouverture", () => {
    const vieille = ent();
    delete vieille.nachtSchicht;
    delete vieille.mobilitaet;
    const r = neubewertung({ entscheidung: vieille, fall: fall({ nachtSchicht: true }),
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    expect(r.faellig, "un inconnu ne rouvre pas un dossier").toBe(false);
    const arts = r.nichtVergleichbar.map((n) => n.art);
    expect(arts).toContain("schichtzeit");
    expect(arts).toContain("mobilitaet");
    for (const n of r.nichtVergleichbar) expect(n.warum.length).toBeGreaterThan(5);
  });

  it("mobilité d'aujourd'hui NON MESURÉE : non comparable aussi", () => {
    // Sans lecture des covoiturages, dire « il conduit » serait une invention.
    const r = neubewertung({ entscheidung: ent(),
      fall: fall({ fgRolle: { gemessen: false, nurMitfahrer: false } }),
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    expect(r.nichtVergleichbar.find((n) => n.art === "mobilitaet").warum)
      .toMatch(/nicht gelesen/);
    expect(r.faellig).toBe(false);
  });

  it("logements non lus : non comparable, et pas « la maison a disparu »", () => {
    const r = neubewertung({ entscheidung: ent(), fall: fall(), unterkuenfte: null,
      anfragen: [], heute: "2026-09-29" });
    expect(r.aenderungen.find((x) => x.art === "unterkunft_weg")).toBeUndefined();
    expect(r.nichtVergleichbar.find((n) => n.art === "unterkunft_weg")).toBeTruthy();
  });

  it("une offre EXTERNE ne se juge pas d'ici, et ce n'est pas un manque", () => {
    const externe = unterkunftNochDa({ entscheidung: ent({ unterkunftId: null }),
      unterkuenfte: MAISON });
    expect(externe.pruefbar).toBe(false);
    expect(externe.grund).toBe("keine eigene Unterkunft");
  });
});

// ------------------------------------------------------------
//  ⑤ CIBLÉE, ET AVEC HISTORIQUE.
// ------------------------------------------------------------
describe("Ciblée, et avec son historique", () => {
  it("l'historique porte les prémisses du choix, pas celles d'aujourd'hui", () => {
    const r = neubewertung({ entscheidung: ent(),
      fall: fall({ tageInFolge: { von: "2026-10-05", bis: "2026-10-09", laenge: 5 } }),
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    expect(r.historie.entschiedenVon).toBe("Anna Muster");
    expect(r.historie.entschiedenAm).toBe("2026-09-27");
    expect(r.historie.von).toBe("2026-09-28");
    expect(r.historie.wahl).toBe("unterkunft");
    expect(r.historie.budgetEuro).toBe(200);
    expect(r.historie.prognose.ersparnisEuro).toBe(350);
    // Et le NOM de qui a décidé est bien un nom, pas une fonction (Wortlaut 260).
    expect(r.historie.entschiedenVon).not.toBe("Verwaltung");
  });

  it("le verdict ne parle QUE de cette décision, par son identifiant", () => {
    expect(neubewertung({ entscheidung: ent({ id: "e7" }), fall: null }).id).toBe("e7");
  });

  it("sur un lot, seules les décisions dues ressortent, et l'appariement suit les noms", () => {
    const deux = [ent({ id: "e1" }), ent({ id: "e2", mitarbeiterName: "Berta Muster" })];
    // Le cas d'Anton est toujours là, celui de Berta a disparu du plan.
    const r = neubewertungen({ entscheidungen: deux, faelle: [fall({ mitarbeiterName: " anton   MUSTER " })],
      unterkuenfte: MAISON, anfragen: [], heute: "2026-09-29" });
    expect(r.map((x) => x.id), "une espace en trop ne doit pas orpheliner une décision")
      .toEqual(["e2"]);
  });

  it("les deux valeurs de mobilité sont nommées, d'une seule source", () => {
    expect([...MOBILITAET].sort()).toEqual(["fahrer", "mitfahrer"]);
  });
});
