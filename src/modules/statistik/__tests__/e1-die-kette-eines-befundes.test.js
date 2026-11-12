// ============================================================
//  BANC KETTE — §E1 : LA CHAÎNE D'UN BEFUND (30.09.2026).
//
//  CE QU'IL MESURE. Le banc UNIT voisin juge le moteur ; celui-ci joue la
//  chaîne entière avec les VRAIES portes : le magasin en mémoire (MEM/DEMO
//  de lib/storage.js), le vrai journal (lib/verlauf.js), les vraies cloches
//  (modules/notifications), le vrai dépôt de clôture (modules/abschluss) et
//  la vraie porte des tâches (koordinationRepository.todoSpeichern) — celle
//  de D2, pas une seconde table écrite pour ce banc.
//
//  LES CLAUSES QU'IL PROUVE :
//   · Wortlaut 219, update 9 — la suggestion crée une tâche avec
//     propriétaire, délai, preuve de correction ; cause confirmée distincte
//     d'hypothèse ; aucune causalité déduite d'une corrélation.
//   · Clause 232 — les onze contrôles de la porte : garde de droit, trace,
//     cloche, chemin de retour à motif obligatoire, serrure du mois.
//   · Recette 5 du concept — « le scénario ne change ni paie ni
//     comptabilité » : le monde est photographié avant et après.
//   · Recette 6 — « une action clôturée garde avant et après ».
//   · K-1676 — les six codes d'action ont leur libellé.
//
//  Monde inventé de bout en bout ; aucune donnée personnelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { befundRepository, BEFUND_KEY } from "../befunde.js";
import { szenarioRechnen } from "../wirtschaft.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker", drole: "statistiker" });
});

/** Un Befund complet, tel que l'écran Wirtschaft l'envoie. */
const BEFUND = {
  baustelle: "BAU-NORD",
  titel: "Hotel Rheinblick doppelt erfasst",
  beschreibung: "Dieselbe Nacht liegt in Unterkunft UND auf RE-880.",
  besitzerRolle: "verwaltung",
  frist: "2026-10-10",
  nachweis: "Eine der beiden Positionen ist storniert und der Betrag steht nur noch einmal.",
  betrag: 960,
  vorherWert: -2400,
  monat: "2026-09",
  belege: [{ art: "kostenposition", id: "KP-1" }, { art: "kostenposition", id: "KP-2" }],
};

async function zeile(aktion, ref) {
  const log = await verlaufListe("statistik");
  return log.find((e) => e.aktion === aktion && (ref == null || e.ref === ref));
}

describe("§E1 — poser un Befund : la porte juge la cause elle-même", () => {
  it("les cinq obligations sont exigées, et le refus DIT laquelle manque", async () => {
    await expect(befundRepository.befundAnlegen({ ...BEFUND, besitzerRolle: "" }, "le propriétaire"))
      .rejects.toThrow(/Eigentümer/);
    await expect(befundRepository.befundAnlegen({ ...BEFUND, frist: "" }, "le propriétaire"))
      .rejects.toThrow(/Frist/);
    await expect(befundRepository.befundAnlegen({ ...BEFUND, nachweis: "" }, "le propriétaire"))
      .rejects.toThrow(/Nachweis/);
    expect(await befundRepository.liste()).toHaveLength(0);
  });

  it("deux actes nommés font une cause CONFIRMÉE", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    expect(b.ursacheArt).toBe("bestaetigt");
    expect(b.ursacheGrund).toContain("KP-1");
    expect(b.status).toBe("offen");
    expect(b.vorherWert).toBe(-2400);
    expect(b.nachherWert).toBeNull();
  });

  it("un écart à la médiane reste une HYPOTHÈSE, même si l'écran affirme le contraire", async () => {
    const b = await befundRepository.befundAnlegen({ ...BEFUND,
      titel: "Unterkunft über dem Median", ausVergleich: true,
      ursacheArt: "bestaetigt",                 // ce que la surface prétend
    }, "le propriétaire");
    expect(b.ursacheArt).toBe("hypothese");     // ce que la porte tranche
    expect(b.ursacheGrund).toContain("Korrelation");
  });

  it("la pose se trace au Verlauf et sonne chez le propriétaire, pas chez la maison", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const e = await zeile("befund_angelegt", b.id);
    expect(e).toBeTruthy();
    expect(e.details.ursacheArt).toBe("bestaetigt");
    const chezVerwaltung = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    expect(chezVerwaltung.some((n) => n.titel.includes("Hotel Rheinblick"))).toBe(true);
    const chezKraftstoff = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(chezKraftstoff.some((n) => n.titel.includes("Hotel Rheinblick"))).toBe(false);
  });

  it("⑦ deux clics sur le même bouton ne font pas deux Befunde", async () => {
    const a = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    expect(b.id).toBe(a.id);
    expect(await befundRepository.liste()).toHaveLength(1);
  });

  it("un montant absent reste `null` et ne devient pas 0 €", async () => {
    const b = await befundRepository.befundAnlegen({ ...BEFUND, betrag: null }, "le propriétaire");
    expect(b.betrag).toBeNull();
  });
});

describe("§E1 — la tâche part par la porte de la maison (D2), une seule fois", () => {
  it("une tâche naît chez le propriétaire, avec délai et preuve", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const lie = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    expect(lie.status).toBe("in_arbeit");
    expect(lie.aufgabeId).toBeTruthy();
    const { todos } = await koordinationRepository.uebersicht();
    const t = todos.find((x) => x.id === lie.aufgabeId);
    expect(t).toBeTruthy();
    expect(t.besitzerRolle).toBe("verwaltung");
    expect(t.deadline).toBe("2026-10-10");
    expect(t.beschreibung).toContain("Nachweis der Korrektur");
    expect(t.refTabelle).toBe("statistik_befunde");
    expect(t.refId).toBe(b.id);
    expect(await zeile("befund_aufgabe_verknuepft", b.id)).toBeTruthy();
  });

  it("⑧ relier deux fois ne fabrique pas deux tâches", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const un = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    const deux = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    expect(deux.aufgabeId).toBe(un.aufgabeId);
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos.filter((x) => x.refId === b.id)).toHaveLength(1);
  });

  it("⑪ le chemin de retour existe, et il exige son motif", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" });
    await expect(befundRepository.aufgabeTrennen({ id: b.id, akteur: "le propriétaire" }))
      .rejects.toThrow(/Grund/);
    const getrennt = await befundRepository.aufgabeTrennen({ id: b.id,
      grund: "Die Aufgabe gehört zur Lohnbuchhaltung, nicht zur Verwaltung.", akteur: "le propriétaire" });
    expect(getrennt.aufgabeId).toBeNull();
    expect(getrennt.status).toBe("offen");
    // La tâche reste chez son porteur : la Statistik ne l'efface pas.
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos.filter((x) => x.refId === b.id)).toHaveLength(1);
    const e = await zeile("befund_aufgabe_getrennt", b.id);
    expect(e.grund).toContain("Lohnbuchhaltung");
  });
});

describe("§E1 — clôturer garde avant et après (recette 6)", () => {
  it("sans mesure d'après, la clôture est REFUSÉE", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    await expect(befundRepository.befundAbschliessen({ id: b.id,
      grund: "erledigt", akteur: "le propriétaire" })).rejects.toThrow(/Messung/);
    await expect(befundRepository.befundAbschliessen({ id: b.id,
      nachherWert: -1440, akteur: "le propriétaire" })).rejects.toThrow(/Grund/);
  });

  it("avec la mesure, les DEUX images restent et la variation se lit", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const zu = await befundRepository.befundAbschliessen({ id: b.id, nachherWert: -1440,
      grund: "KP-2 storniert, der Betrag steht nur noch einmal.", akteur: "le propriétaire" });
    expect(zu.status).toBe("abgeschlossen");
    expect(zu.wirkung.vorher).toBe(-2400);
    expect(zu.wirkung.nachher).toBe(-1440);
    expect(zu.wirkung.veraenderung).toBe(960);
    const e = await zeile("befund_abgeschlossen", b.id);
    expect(e.vorher).toBe("-2400");
    expect(e.nachher).toBe("-1440");
  });

  it("un Befund sans valeur d'avant ne peut pas se clôturer — et on le dit", async () => {
    const b = await befundRepository.befundAnlegen({ ...BEFUND, vorherWert: null }, "le propriétaire");
    await expect(befundRepository.befundAbschliessen({ id: b.id, nachherWert: -1440,
      grund: "x", akteur: "le propriétaire" })).rejects.toThrow(/Vorher/);
  });

  it("rouvrir efface l'après, garde l'avant, et exige un motif", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    await befundRepository.befundAbschliessen({ id: b.id, nachherWert: -1440,
      grund: "storniert", akteur: "le propriétaire" });
    await expect(befundRepository.befundWiedereroeffnen({ id: b.id, akteur: "le propriétaire" }))
      .rejects.toThrow(/Grund/);
    const auf = await befundRepository.befundWiedereroeffnen({ id: b.id,
      grund: "Die Stornierung wurde selbst zurückgenommen.", akteur: "le propriétaire" });
    expect(auf.status).toBe("offen");
    expect(auf.nachherWert).toBeNull();
    expect(auf.vorherWert).toBe(-2400);
    expect(await zeile("befund_wiedereroeffnet", b.id)).toBeTruthy();
  });

  it("le retrait d'un Befund n'efface rien : il le marque, avec son motif", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    await expect(befundRepository.befundZuruecknehmen({ id: b.id, akteur: "le propriétaire" }))
      .rejects.toThrow(/Grund/);
    const zurueck = await befundRepository.befundZuruecknehmen({ id: b.id,
      grund: "Die zweite Position war eine Gutschrift, kein Doppel.", akteur: "le propriétaire" });
    expect(zurueck.status).toBe("zurueckgenommen");
    expect(await befundRepository.liste()).toHaveLength(1);   // rien n'a disparu
    expect(zurueck.verlauf).toHaveLength(2);
  });
});

describe("§E1 — un mois clos refuse (clause 232, serrure du mois)", () => {
  it("la clôture de septembre ferme les cinq portes écrivantes", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    // Fermer le mois est un acte de la Geschäftsführung : on change d'acteur
    // de session pour de vrai, sinon c'est la garde de l'Abschluss qui
    // refuse et le banc mesurerait le mauvais verrou.
    setVerlaufAkteur({ name: "Chefin", rolle: "Geschäftsführung", drole: "master" });
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "master" });
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(true);
    setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker", drole: "statistiker" });
    await expect(befundRepository.befundAnlegen({ ...BEFUND, titel: "Zweiter Befund" }, "le propriétaire"))
      .rejects.toThrow(/abgeschlossen/);
    await expect(befundRepository.befundAbschliessen({ id: b.id, nachherWert: -1,
      grund: "x", akteur: "le propriétaire" })).rejects.toThrow(/abgeschlossen/);
    await expect(befundRepository.befundZuruecknehmen({ id: b.id, grund: "x", akteur: "le propriétaire" }))
      .rejects.toThrow(/abgeschlossen/);
    await expect(befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "le propriétaire" }))
      .rejects.toThrow(/abgeschlossen/);
  });

  it("un mois INCONNU n'est pas un interdit : le doute ne refuse jamais", async () => {
    const b = await befundRepository.befundAnlegen({ ...BEFUND, monat: null, datum: null }, "le propriétaire");
    expect(b.monat).toBeNull();
    const zurueck = await befundRepository.befundZuruecknehmen({ id: b.id,
      grund: "Test des unbekannten Monats.", akteur: "le propriétaire" });
    expect(zurueck.status).toBe("zurueckgenommen");
  });
});

describe("§E1 — le scénario ne change ni paie ni comptabilité (recette 5)", () => {
  it("le monde est identique avant et après le calcul du scénario", async () => {
    await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    const vorher = JSON.stringify(MEM);
    const r = szenarioRechnen({ erloes: 21000, kosten: 23000, szenarien: [
      { art: "fehlende_rechnung", betrag: 2500 },
      { art: "hotel_statt_fahrten", naechte: 8, preisNacht: 75, fahrten: 16, kostenJeFahrt: 62 },
      { art: "stundensatz", stunden: 120, satzAlt: 18, satzNeu: 19.5 },
    ] });
    expect(r.nachher.ergebnis).toBe(712);         // −2000 + 2500 + 392 − 180
    expect(r.schreibt).toBe(false);
    expect(JSON.stringify(MEM)).toBe(vorher);
    // Et rien n'est parti au journal : un scénario n'est pas un acte.
    const log = await verlaufListe("statistik");
    expect(log.some((e) => String(e.aktion).includes("szenario"))).toBe(false);
  });
});

describe("§E1 — K-1676 : les six codes du Befund se disent en toutes langues", () => {
  it("chaque code émis par la porte a son libellé", () => {
    for (const code of ["befund_angelegt", "befund_zurueckgenommen", "befund_abgeschlossen",
      "befund_wiedereroeffnet", "befund_aufgabe_verknuepft", "befund_aufgabe_getrennt"]) {
      expect(AKTION_LABEL[code], code).toBeTruthy();
      expect(AKTION_LABEL[code]).not.toContain("_");
    }
  });
});

describe("§E1 — le magasin porte le nom que le reste de la maison attend", () => {
  it("la clé est une clé d'état, et la liste vit dessous", async () => {
    expect(BEFUND_KEY).toBe("state:statistik_befunde");
    await befundRepository.befundAnlegen(BEFUND, "le propriétaire");
    expect(Array.isArray(MEM[BEFUND_KEY].befunde)).toBe(true);
  });
});
