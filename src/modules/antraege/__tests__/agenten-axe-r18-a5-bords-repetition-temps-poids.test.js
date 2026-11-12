// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — BATTERIE V10, 03.09.2026.
//  RUBRIQUES A5 (les bords), A6 (la répétition), A12 (le temps),
//  A14 (le poids).
//
//  CE QUE LE DOSSIER DEMANDE, MOT POUR MOT :
//   A5  « Le Tausch avec soi-même (refusé) ; le Tausch de deux Schichten
//         annulées ; la demande vide ; deux demandes croisées sur la même
//         Schicht. »
//   A6  « La double soumission (UNE demande) ; la double décision (la
//         première fait foi, la seconde reçoit son motif). »
//   A12 « La demande pour une date passée (refusée ou motivée) ; l'examen qui
//         traîne et sa relance. »
//   A14 « Une saison de demandes ; la liste du décideur sous charge. »
//
//  TOUT SE JOUE PAR LES PORTES RÉELLES DU MODULE, sur le magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { antragFehler, abzugFaelligkeit, abzugStand, offeneAnzahl,
  schonEingecheckt } from "../logic.js";
import { liegengebliebene, vorschussRest } from "../timeline.js";

const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { notationRepository } = await import("../../notation/repository.js");

const TAG = "17.08-23.08.26";
const MI = 2, DO = 3;
const ANNA = "p-a5-anna", BODO = "p-a5-bodo", CARL = "p-a5-carl";

function woche(statusMi = "", statusDo = "") {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO]) {
    b.titles[d] = "P-A5-R18";
    b.days[d].uhrzeit = "07:00-15:00";
    b.days[d].kunde = "Kunde";
  }
  b.days[MI].status = statusMi;
  b.days[DO].status = statusDo;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  for (const d of [MI, DO]) b.pers[0].perDay[d].gemeldet = "ANNA MUSTER";
  return { tag: TAG, monday: "2026-08-17", blocks: [b] };
}
const refMi = { weekTag: TAG, block: 0, tag: MI, label: "Mi" };
const refDo = { weekTag: TAG, block: 0, tag: DO, label: "Do" };

beforeEach(async () => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche("", ""));
});

const cloches = (an) => GESENDET.filter((n) => n.an === an);

// ------------------------------------------------------------
//  A5 — LES BORDS
// ------------------------------------------------------------
describe("R18 · A5 — les bords du Tausch et de la demande", () => {
  it("LE TAUSCH AVEC SOI-MÊME est refusé — au magasin, pas seulement à l'écran", async () => {
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: ANNA, grund: "Arzttermin", schichtRef: refMi }))
      .rejects.toThrow(/Tausch mit sich selbst/);
    expect((await repo.uebersicht()).antraege, "rien n'est né").toHaveLength(0);
    // La règle pure dit la même chose, seule : c'est elle qui porte le motif.
    expect(antragFehler({ typ: "tausch", mitarbeiterId: "m1", zielMitarbeiterId: "m1", grund: "x" }))
      .toMatch(/sich selbst/);
    // 06.09.2026 · DÉCISION 37 — LE BORD DU BORD A CHANGÉ DE CÔTÉ. le propriétaire :
    // « Le dépôt exige Grund ET Schicht — la porte `antragFehler` s'aligne sur
    // `tauschUmsetzbarFehler` ; les deux <select> refusent le vide. » Un
    // « — egal — » n'est donc plus permis : ce qui ne peut pas s'écrire dans
    // le plan n'entre plus au magasin. Le refus du Tausch avec soi-même, lui,
    // n'a pas bougé d'un mot — c'est ce que la ligne au-dessus mesure.
    expect(antragFehler({ typ: "tausch", mitarbeiterId: "m1", grund: "x",
      schichtRef: { ...refMi } }))
      .toBe("Ohne benannten Kollegen lässt sich der Tausch nicht eintragen");
  });

  it("LE TAUSCH DE DEUX SCHICHTEN ANNULÉES : les deux bouts sont refusés", async () => {
    await planungRepository.writeWeek(TAG, woche("Storniert", "Storniert"));
    // Dépôt : refusé, avec le motif du lieu.
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi }))
      .rejects.toThrow(/findet nicht statt/);
    await expect(repo.antragStellen({ mitarbeiterId: BODO, name: "Bodo Beispiel",
      typ: "tausch", zielMitarbeiterId: ANNA, grund: "x", schichtRef: refDo }))
      .rejects.toThrow(/findet nicht statt/);
    expect((await repo.uebersicht()).antraege).toHaveLength(0);
  });

  it("LA DEMANDE VIDE ne naît pas : ni type, ni motif, ni montant lisible", async () => {
    await expect(repo.antragStellen({})).rejects.toThrow(/Art wählen/);
    await expect(repo.antragStellen({ typ: "urlaub" }), "un type d'un autre Revier n'entre pas ici")
      .rejects.toThrow(/Art wählen/);
    // Un Tausch sans Grund ET sans Schicht ne dit rien à personne — et depuis
    // la décision 37, il en faut DEUX, pas un des deux.
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, typ: "tausch" }))
      .rejects.toThrow(/Grund und Schicht/);
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, typ: "tausch", grund: "x" }),
      "un motif seul ne vise aucune case du plan")
      .rejects.toThrow(/Grund und Schicht/);
    // Le montant : tous les bords, joués un par un.
    //
    //  16.10.2026 · BUGS-947 / L12 (S091-4) — « 12,50 » CHANGE DE COLONNE.
    //  Il était dans la liste des refusés, et il n'y était que parce que la
    //  lecture ne savait pas lire une virgule : `+"12,50"` vaut NaN. Or le
    //  champ est un `<input inputMode="decimal">` — sur un clavier allemand,
    //  la touche décimale POSE une virgule. La demande d'un montant décimal
    //  était donc impossible, et l'écran répondait « Betrag angeben » à
    //  quelqu'un qui venait d'en donner un.
    //
    //  CE QUE CE BANC GARDAIT — « un montant ILLISIBLE n'entre pas dans la
    //  chaîne de l'argent » — reste gardé, et par PLUS de bords qu'avant :
    //  les neuf autres ne bougent pas, et quatre graphies vraiment illisibles
    //  entrent (deux virgules, un point traînant, une chaine blanche, des
    //  lettres après le nombre). La ligne du bas, elle, reçoit la graphie
    //  allemande complète, milliers compris — c'est la moitié que la
    //  correction doit tenir sans se mettre à mentir dans l'autre sens.
    for (const b of ["", 0, -5, "abc", "1e999", null, undefined, NaN, Infinity,
      "12,5,5", " ", "12,50 EUR", "1.2.3"])
      expect(antragFehler({ typ: "vorschuss", betrag: b }), `betrag=${String(b)}`)
        .toBe("Betrag angeben");
    // …et ce qui est fini et positif passe — les deux graphies.
    expect(antragFehler({ typ: "vorschuss", betrag: "12.50" })).toBe(null);
    expect(antragFehler({ typ: "vorschuss", betrag: "12,50" }),
      "la virgule du clavier allemand est une décimale").toBe(null);
    expect(antragFehler({ typ: "vorschuss", betrag: "1.234,50" }),
      "le point est le séparateur des milliers quand la virgule est là").toBe(null);
    //  « 12, » est la frappe À MI-CHEMIN, pas une graphie illisible : la
    //  virgule devient le point, et « 12. » vaut douze. Elle PASSE, et c'est
    //  juste — le refuser renverrait l'homme corriger un montant exact.
    expect(antragFehler({ typ: "vorschuss", betrag: "12," })).toBe(null);
    // La preuve que l'infini n'entre PAS dans la chaîne de l'argent.
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, typ: "vorschuss", betrag: "1e999" }))
      .rejects.toThrow(/Betrag angeben/);
    expect((await repo.uebersicht()).antraege).toHaveLength(0);
  });

  it("DEUX DEMANDES CROISÉES SUR LA MÊME SCHICHT — la seconde est REFUSÉE au dépôt, avec son motif", async () => {
    // 03.09.2026 — RÈGLE TRANCHÉE (recommandation retenue). Le dossier
    // nommait ce bord sans donner la règle : mesuré le matin, les deux
    // demandes coexistaient, allaient toutes deux jusqu'à l'accord, et
    // s'écrivaient au plan l'une SUR l'autre — la case revenait au dernier
    // qui cliquait. Désormais une Schicht ne porte qu'UN échange en cours.
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: refMi });
    await expect(repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refMi }),
      "le refus tombe au dépôt — le moment le moins coûteux pour le dire")
      .rejects.toThrow(/läuft schon ein Antrag/);
    expect((await repo.uebersicht()).antraege, "UNE seule demande sur la case")
      .toHaveLength(1);
    // 06.09.2026 · décision 37 — un « — egal — » (aucune Schicht nommée)
    // n'entrait pas dans la règle du doublon parce qu'il ne visait aucune
    // case ; il n'entre plus du tout, et c'est la porte du dépôt qui le dit.
    await expect(repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", grund: "irgendwann" }))
      .rejects.toThrow(/Grund und Schicht/);
    expect((await repo.uebersicht()).antraege, "et il n'a rien laissé derrière lui")
      .toHaveLength(1);
    // …et un AUTRE jour reste libre, évidemment.
    const anderer = await repo.antragStellen({ mitarbeiterId: CARL, name: "Carl Dritt",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "Umzug", schichtRef: refDo });
    expect(anderer.schichtRef.tag).toBe(DO);

    // LA PREMIÈRE ACCEPTÉE GAGNE LA CASE — et ce qui restait ouvert dessus
    // TOMBE, avec son motif et sa cloche. On force une seconde demande sur la
    // même case en contournant le dépôt (base plus ancienne, ou course) pour
    // prouver que l'arbitrage tient AUSSI à l'accord.
    const S = MEM["state:sonstige_antraege"];
    S.antraege.push({ ...a, id: "sa-a5-doublon", mitarbeiterId: CARL,
      name: "Carl Dritt", status: "kollege", kollegeAntwort: null });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    const doublon = (await repo.uebersicht()).antraege.find((x) => x.id === "sa-a5-doublon");
    expect(doublon.status, "l'autre demande sur la même case est entfallen")
      .toBe("entfallen");
    expect(doublon.entfallenGrund).toBe("Schicht bereits getauscht");
    expect(cloches("ma:" + CARL).map((n) => n.id))
      .toContain("antrag-entfallen:sa-a5-doublon");
    // n°158 — la fermeture est tracée, avec son avant/après et son motif.
    const spur = (await verlaufListe("antraege"))
      .find((e) => e.aktion === "antrag_entfallen" && e.ref && e.ref.antragId === "sa-a5-doublon");
    expect(spur.vorher).toBe("kollege");
    expect(spur.nachher).toBe("entfallen");
    expect(spur.grund).toBe("Schicht bereits getauscht");
    // L'accord de la gagnante, lui, va jusqu'au plan sans rien qui le double.
    const geschrieben = [];
    await repo.tauschUmsetzen({ id: a.id, umgesetztVon: "Vera Klein",
      anwenden: async (ant) => { geschrieben.push(ant.name); } });
    expect(geschrieben).toEqual(["Anna Muster"]);
    // Et la tombée ne se réveille pas d'un second clic.
    await expect(repo.tauschUmsetzen({ id: "sa-a5-doublon", umgesetztVon: "Vera Klein",
      anwenden: async () => { throw new Error("jamais"); } }))
      .rejects.toThrow(/entfallen/);
  });
});

// ------------------------------------------------------------
//  A6 — LA RÉPÉTITION
// ------------------------------------------------------------
describe("R18 · A6 — la double soumission, la double décision, le double pointage", () => {
  it("LA DOUBLE SOUMISSION donne UNE demande — même id, même ligne, une seule cloche", async () => {
    const nutzlast = { id: "sa-a6-rejeu", mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 150, grund: "Umzug" };
    const un = await repo.antragStellen(nutzlast);
    const deux = await repo.antragStellen(nutzlast);
    expect(deux.id).toBe(un.id);
    expect(deux.createdAt, "le rejeu rend la demande DÉJÀ déposée").toBe(un.createdAt);
    expect((await repo.uebersicht()).antraege, "UNE ligne, pas deux").toHaveLength(1);
    expect(cloches("dispo:verwaltung").filter((n) => n.id === "antrag:" + un.id),
      "et UNE cloche chez le décideur").toHaveLength(1);
    // Et le Verlauf ne raconte pas deux dépôts.
    expect((await verlaufListe("antraege")).filter((e) => e.aktion === "antrag_gestellt"))
      .toHaveLength(1);
  });

  it("le rejeu ne laisse pas non plus passer un MONTANT différent sous le même id", async () => {
    const un = await repo.antragStellen({ id: "sa-a6-geld", mitarbeiterId: ANNA,
      name: "Anna Muster", typ: "vorschuss", betrag: 150, grund: "Umzug" });
    const deux = await repo.antragStellen({ id: "sa-a6-geld", mitarbeiterId: ANNA,
      name: "Anna Muster", typ: "vorschuss", betrag: 900, grund: "Umzug" });
    expect(deux.betrag, "le second montant n'écrase pas le premier").toBe(150);
    expect(un.betrag).toBe(150);
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
  });

  it("LA DOUBLE DÉCISION : la première fait foi, et la seconde ne réécrit RIEN", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "vorschuss", betrag: 300, grund: "Umzug" });
    const g1 = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "ok",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    const faellig = g1.abzugFaellig;
    const clochesVor = cloches("ma:" + ANNA).length;
    const logVor = (await verlaufListe("antraege")).length;

    const g2 = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "auch OK",
      bearbeitetVon: "Praktikant Ben", darfEntscheiden: false });
    expect(g2.bearbeitetVon, "le nom du décideur ne se réécrit pas").toBe("Vera Klein");
    expect(g2.bearbeitungNotiz, "ni le motif").toBe("ok");
    expect(g2.abzugFaellig, "ni l'échéance de la coupe — la barrière ne se déplace pas")
      .toBe(faellig);
    expect(cloches("ma:" + ANNA).length, "aucune seconde notification au demandeur")
      .toBe(clochesVor);
    expect((await verlaufListe("antraege")).length, "aucune seconde ligne au Verlauf")
      .toBe(logVor);
    // …et rouvrir reste possible PAR LE CHEMIN NOMMÉ, avec le droit.
    await expect(repo.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "doch nicht",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true }))
      .rejects.toThrow(/ist nicht vorgesehen/);
  });

  it("LE DOUBLE POINTAGE ne fait qu'une présence — et qu'un seul événement de note", async () => {
    const un = await repo.checkinBuchen({ zuweisungRef: "z-a6-doppelt", mitarbeiterId: ANNA,
      startIso: new Date().toISOString(), baustelle: "100 SI" });
    const deux = await repo.checkinBuchen({ zuweisungRef: "z-a6-doppelt", mitarbeiterId: ANNA,
      startIso: new Date().toISOString(), baustelle: "100 SI" });
    expect(deux.id, "le rejeu rend le pointage déjà écrit").toBe(un.id);
    const S = await repo.uebersicht();
    expect(S.checkins.filter((c) => c.zuweisungRef === "z-a6-doppelt")).toHaveLength(1);
    expect(schonEingecheckt(S.checkins, "z-a6-doppelt")).toBe(true);
    // La chaîne qui finit en euros ne compte le retard qu'UNE fois.
    // 05.09.2026 — décision n°20 de le propriétaire (S65) : ce que le pointage écrit
    // est désormais une PROPOSITION (« proposition puis décision humaine »).
    // La clause de ce banc — le rejeu ne compte pas deux fois — ne se
    // desserre pas : elle se mesure là où l'écriture a lieu.
    const N = await notationRepository.uebersicht();
    const ev = (N.notenVorschlaege || [])
      .filter((v) => v.quelle === "puenktlichkeit" && v.mitarbeiterId === ANNA);
    expect(ev, "un seul pointage, une seule proposition de ponctualité").toHaveLength(1);
    expect((N.bewertungEreignisse || [])
      .filter((e) => e.quelle === "puenktlichkeit" && e.mitarbeiterId === ANNA),
    "et rien dans la note tant que personne n'a tranché").toHaveLength(0);
    // Et une seule trace au Verlauf.
    expect((await verlaufListe("antraege")).filter((e) => e.aktion === "checkin_gebucht"))
      .toHaveLength(1);
  });

  it("LA DOUBLE RÉPONSE DU COLLÈGUE est fermée — la seconde reçoit son motif", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO, antwort: "ja" });
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: BODO,
      antwort: "nein", grund: "doch nicht" }))
      .rejects.toThrow(/wartet nicht mehr auf dich/);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS
// ------------------------------------------------------------
describe("R18 · A12 — la date passée, l'examen qui traîne, et sa relance", () => {
  it("LA DEMANDE POUR UNE DATE PASSÉE : le lieu refuse par le PLAN, et il le dit", async () => {
    // Le module ne connaît pas les dates par lui-même : la Schicht est nommée
    // par une référence au plan. « Une date passée » se lit donc là — un jour
    // qui n'a plus lieu (annulé, Ausfall) ferme la porte, avec son motif.
    await planungRepository.writeWeek(TAG, woche("Ausfallschicht bezahlt", ""));
    await expect(repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi }))
      .rejects.toThrow(/findet nicht statt/);
    // Et LE DOUTE NE REFUSE JAMAIS : une semaine illisible laisse passer —
    // une garde qui bloque quand elle ne sait pas transforme une panne de
    // lecture en perte de salaire (schichtTor.js, décision n°245).
    const a = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x",
      schichtRef: { weekTag: "KW-inexistante", block: 0, tag: 1 } });
    expect(a.status, "l'inconnu n'est pas l'invalide").toBe("kollege");
  });

  it("L'ÉCHÉANCE DE LA COUPE se calcule au jour de BERLIN, jamais à celui de Greenwich", () => {
    // Le pivot du n°115 est une comparaison de JOUR : accordé jusqu'au 15
    // inclus → le 15 de CE mois, après → le 15 du suivant.
    expect(abzugFaelligkeit("2026-08-10T09:00:00.000Z")).toBe("2026-08-15");
    expect(abzugFaelligkeit("2026-08-15T09:00:00.000Z")).toBe("2026-08-15");
    expect(abzugFaelligkeit("2026-08-16T09:00:00.000Z")).toBe("2026-09-15");
    // LA CHARNIÈRE : 16 août 00h30 à Berlin (CEST) = 15 août 22h30 UTC. Le jour
    // de Berlin est le 16 → le 15 SEPTEMBRE, pas un 15 août déjà passé.
    expect(abzugFaelligkeit("2026-08-15T22:30:00.000Z")).toBe("2026-09-15");
    // …et l'hiver, une heure d'écart (CET) : 16 janvier 00h30 = 15 jan 23h30 UTC.
    expect(abzugFaelligkeit("2026-01-15T23:30:00.000Z")).toBe("2026-02-15");
    // Le passage d'année.
    expect(abzugFaelligkeit("2026-12-20T09:00:00.000Z")).toBe("2027-01-15");
    // On n'invente pas de jour : un mois seul n'est pas une date.
    expect(abzugFaelligkeit("2026-08")).toBe(null);
    expect(abzugFaelligkeit("")).toBe(null);
  });

  it("L'EXAMEN QUI TRAÎNE se voit, et la relance sait À QUI elle s'adresse", async () => {
    vi.setSystemTime(new Date("2026-01-02T09:00:00.000Z"));
    const t = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: BODO, grund: "x", schichtRef: refMi });
    const v = await repo.antragStellen({ mitarbeiterId: BODO, name: "Bodo Beispiel",
      typ: "vorschuss", betrag: 100, grund: "privat" });
    await repo.antragBearbeiten({ id: v.id, status: "genehmigt",
      bearbeitetVon: "Vera Klein", darfEntscheiden: true });
    vi.useRealTimers();

    const A = (await repo.uebersicht()).antraege;
    const dorment = liegengebliebene(A, { heute: new Date("2026-01-12T00:00:00.000Z"), abTagen: 3 });
    expect(dorment).toHaveLength(2);
    const par = (id) => dorment.find((x) => x.id === id);
    // Un Tausch qui attend la Zusage n'est PAS un reproche au décideur.
    expect(par(t.id)).toMatchObject({ wartetAuf: "Kollege", status: "kollege" });
    // Un Vorschuss accordé et non coupé attend le LOHN — pas l'Entscheider.
    expect(par(v.id)).toMatchObject({ wartetAuf: "Lohn", status: "genehmigt" });
    expect(par(t.id).tage).toBeGreaterThanOrEqual(3);
    expect(par(t.id).text).toMatch(/seit \d+ Tag/);
    // Le seuil est un seuil : à 1 jour, rien ne dort encore.
    expect(liegengebliebene(A, { heute: new Date("2026-01-03T00:00:00.000Z"), abTagen: 3 }))
      .toHaveLength(0);
    // …et la dette accordée devient « ueberfaellig » quand son 15 est passé.
    const vv = A.find((x) => x.id === v.id);
    expect(abzugStand(vv, new Date("2026-02-01T00:00:00.000Z")).stufe).toBe("ueberfaellig");
  });
});

// ------------------------------------------------------------
//  A14 — LE POIDS
// ------------------------------------------------------------
describe("R18 · A14 — une saison de demandes, la liste du décideur sous charge", () => {
  // 05.09.2026 — LA SAISON A CHANGÉ D'ÉQUIPE, PAS DE MESURE. Ce banc pèse la
  // FILE D'ÉCRITURE : deux cent quarante dépôts, rien de perdu, rien de
  // doublé, le compteur juste. Il les faisait tous porter par Anna — ce qui,
  // depuis la décision 9 de le propriétaire (« un Vorschuss par jour », désormais
  // jugée à la porte `antragStellen`), voudrait dire cent vingt avances au
  // MÊME homme le MÊME jour : la maison les refuse maintenant, et c'est
  // exactement ce qu'elle doit faire. Chaque Vorschuss part donc d'un homme à
  // lui ; les Tausch restent à Anna, qui n'a jamais eu cette limite. La
  // charge, le rejeu et le compteur sont mesurés à l'identique — seule la
  // fiction du fixture est réparée.
  const saisonMa = (i) => (i % 2 ? { mitarbeiterId: "p-a14-saison-" + i, name: "Saison " + i }
    : { mitarbeiterId: ANNA, name: "Anna Muster" });

  it("240 demandes déposées : rien ne se perd, rien ne double, et le compteur dit vrai", async () => {
    const N = 240;
    for (let i = 0; i < N; i++)
      await repo.antragStellen({ id: "sa-saison-" + i, ...saisonMa(i),
        typ: i % 2 ? "vorschuss" : "tausch",
        betrag: i % 2 ? 10 + i : null, zielMitarbeiterId: i % 2 ? null : BODO,
        // 06.09.2026 · décision 37 — chaque Tausch de la saison nomme SA case,
        // et une case différente : une Schicht ne porte qu'un échange ouvert.
        schichtRef: i % 2 ? null : { weekTag: TAG, block: i, tag: MI },
        grund: "Saison " + i });
    const A = (await repo.uebersicht()).antraege;
    expect(A, "aucune demande perdue par la file d'écriture").toHaveLength(N);
    expect(new Set(A.map((x) => x.id)).size, "aucun id en double").toBe(N);
    // Le décideur les voit toutes, et toutes attendent un geste.
    expect(offeneAnzahl(A, "einsatzleiter")).toBe(N);

    // Et le rejeu de TOUTE la saison n'en crée pas une seule de plus — la
    // garde du jour ne s'interpose pas devant un rejeu : l'identité affirmée
    // est jugée AVANT elle, et elle rend la demande déjà déposée.
    for (let i = 0; i < 20; i++)
      await repo.antragStellen({ id: "sa-saison-" + i, ...saisonMa(i),
        typ: i % 2 ? "vorschuss" : "tausch",
        betrag: i % 2 ? 10 + i : null, zielMitarbeiterId: i % 2 ? null : BODO,
        // 06.09.2026 · décision 37 — chaque Tausch de la saison nomme SA case,
        // et une case différente : une Schicht ne porte qu'un échange ouvert.
        schichtRef: i % 2 ? null : { weekTag: TAG, block: i, tag: MI },
        grund: "Saison " + i });
    expect((await repo.uebersicht()).antraege).toHaveLength(N);
  });

  it("la liste sous charge reste triable et lisible : les dormantes sortent en tête", async () => {
    const A = [];
    for (let i = 0; i < 150; i++)
      A.push({ id: "x" + i, typ: "tausch", status: i < 40 ? "beantragt" : "umgesetzt",
        createdAt: "2026-01-01", updatedAt: `2026-01-${String(1 + (i % 9)).padStart(2, "0")}` });
    const d = liegengebliebene(A, { heute: new Date("2026-01-20T00:00:00.000Z"), abTagen: 3 });
    expect(d, "seules les 40 ouvertes dorment").toHaveLength(40);
    // Plus vieille d'abord — le décideur voit d'abord ce qui pourrit.
    for (let i = 1; i < d.length; i++) expect(d[i - 1].tage).toBeGreaterThanOrEqual(d[i].tage);
    // Et le total d'un Vorschuss coupé en 30 tranches reste juste au centime.
    const abzuege = Array.from({ length: 30 }, () => ({ antragId: "v", betrag: 3.33 }));
    expect(vorschussRest({ id: "v", betrag: 99.9 }, abzuege))
      .toMatchObject({ soll: 99.9, bereits: 99.9, rest: 0, vollstaendig: true });
  });
});
