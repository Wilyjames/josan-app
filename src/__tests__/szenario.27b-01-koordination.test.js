// ============================================================
//  BLOC 27b — AUDIT GLOBAL, MODULE 01 : KOORDINATION
//  (Wortlaut 79/80/81/82 : 50 scénarios qui simulent TOUT le concept —
//   conditions réelles, interconnexion entre profils et Mitarbeiter,
//   frontend comme backend, pas de trous ; toute erreur vue est corrigée
//   avant de continuer.)
//
//  Le module Koordination porte le cœur du profil Teamleiter/GF :
//  Aufgaben (13 champs, 7 statuts, historique, validation finale),
//  cycle Organisation, Überwachung, Ziele, Berichte, Zahlen-Cockpit.
//  Interconnexion testée : Teamleiter → Abteilung (notification), la
//  réponse remonte (organisation → acceptation → geprüft).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../modules/notifications/repository.js";
import { koordinationRepository, seedeDemoKoordination } from "../modules/koordination/repository.js";
import {
  KOORD_ROLLEN, TODO_STATUS, statusInfo, istUeberfaellig,
  todosSortiert, todosFiltern, todosNachRolle, todoZusammenfassung,
  meinArbeitstag, offeneFristen, bereichZaehler, ueberwachung,
  zielFehler, zieleDerPeriode, zielFortschritt,
  berichtFehler, berichteVon, letzteBerichte,
  gfKennzahlen, abteilungsKacheln, eskalationen,
} from "../modules/koordination/logic.js";

const repo = koordinationRepository;
const NOW = new Date("2026-08-05T10:00:00");
const inTagen = (t) => new Date(NOW.getTime() + t * 86400000).toISOString();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// Raccourci : une tâche assignée « réelle » du Teamleiter vers une Abteilung.
const zuweisung = (extra = {}) => repo.todoSpeichern({
  besitzerRolle: "fuhrpark", titel: "Sprinter zur Werkstatt bringen",
  beschreibung: "TÜV fällig — Termin Rodgau.", prioritaet: "wichtig",
  deadline: inTagen(3), quelle: "zugewiesen", zugewiesenVon: "teamleiter", ...extra,
});

// ============================================================
//  A · LE CYCLE COMPLET — Teamleiter ⇄ Abteilung (10)
// ============================================================
describe("A · cycle complet Teamleiter ⇄ Abteilung", () => {
  it("A1 · la tâche assignée naît offen et le PORTEUR reçoit la notification", async () => {
    await zuweisung();
    const liste = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(liste.some((n) => n.typ === "aufgabe_zugewiesen")).toBe(true);
  });
  it("A2 · routage strict : un AUTRE profil ne reçoit PAS la notification d'assignation", async () => {
    await zuweisung();
    const fremd = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(fremd.some((n) => n.typ === "aufgabe_zugewiesen")).toBe(false);
  });
  it("A3 · une tâche selbst/auto ne notifie personne (pas de spam)", async () => {
    await repo.todoSpeichern({ besitzerRolle: "material", titel: "Eigene Notiz", quelle: "selbst" });
    await repo.todoSpeichern({ besitzerRolle: "lnb", titel: "Auto-Radar", quelle: "auto_vorschlag" });
    for (const drole of ["material", "lnb"]) {
      const l = await notificationsRepository.list({ art: "dispo", drole });
      expect(l.some((n) => n.typ === "aufgabe_zugewiesen")).toBe(false);
    }
  });
  it("A4 · le porteur propose une organisation → vorgeschlagen + in_arbeit + retour notifié au demandeur", async () => {
    const t = await zuweisung();
    const v = await repo.todoOrganisation({ id: t.id, organisationDeadline: inTagen(2) });
    expect(v.organisationStatus).toBe("vorgeschlagen");
    expect(v.status).toBe("in_arbeit");
    const tl = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    expect(tl.some((n) => n.typ === "aufgabe_organisation")).toBe(true);
  });
  it("A5 · sans deadline explicite, l'organisation reprend la Frist de la tâche", async () => {
    const t = await zuweisung();
    const v = await repo.todoOrganisation({ id: t.id });
    expect(v.organisationDeadline).toBe(t.deadline);
  });
  it("A6 · le demandeur accepte → akzeptiert, et le PORTEUR est prévenu", async () => {
    const t = await zuweisung();
    await repo.todoOrganisation({ id: t.id, organisationDeadline: inTagen(2) });
    const a = await repo.todoOrganisationAkzeptieren({ id: t.id });
    expect(a.organisationStatus).toBe("akzeptiert");
    const fp = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(fp.some((n) => n.typ === "aufgabe_organisation_ok")).toBe(true);
  });
  it("A7 · erledigt puis geprüft : la validation finale porte le prüfer et sa date, erledigtAm reste", async () => {
    const t = await zuweisung();
    const e = await repo.todoStatus({ id: t.id, status: "erledigt", wer: "fuhrpark" });
    const g = await repo.todoStatus({ id: t.id, status: "geprueft", wer: "teamleiter" });
    expect(g.geprueftVon).toBe("teamleiter");
    expect(g.geprueftAm).toBeTruthy();
    expect(g.erledigtAm).toBe(e.erledigtAm);
  });
  it("A8 · l'HISTORIQUE du cycle est complet et dans l'ordre (offen→erledigt→geprüft)", async () => {
    const t = await zuweisung();
    await repo.todoStatus({ id: t.id, status: "erledigt", wer: "fuhrpark" });
    const g = await repo.todoStatus({ id: t.id, status: "geprueft", wer: "teamleiter" });
    expect(g.statusVerlauf.map((x) => `${x.von}>${x.nach}`)).toEqual(["offen>erledigt", "erledigt>geprueft"]);
    expect(g.statusVerlauf.every((x) => x.ts)).toBe(true);
  });
  it("A9 · l'Überwachung suit la tâche : organisation offene avant la proposition, plus après", async () => {
    const t = await zuweisung();
    let u = ueberwachung((await repo.uebersicht()).todos, NOW);
    expect(u.find((x) => x.id === t.id).organisationOffen).toBe(true);
    await repo.todoOrganisation({ id: t.id, organisationDeadline: inTagen(2) });
    u = ueberwachung((await repo.uebersicht()).todos, NOW);
    expect(u.find((x) => x.id === t.id).organisationOffen).toBe(false);
  });
  it("A10 · réouverture : erledigt → offen efface erledigtAm ; storniert le conserve", async () => {
    const t = await zuweisung();
    await repo.todoStatus({ id: t.id, status: "erledigt" });
    const o = await repo.todoStatus({ id: t.id, status: "offen" });
    expect(o.erledigtAm).toBeNull();
    await repo.todoStatus({ id: t.id, status: "erledigt" });
    const s = await repo.todoStatus({ id: t.id, status: "storniert" });
    expect(s.erledigtAm).toBeTruthy();
  });
});

// ============================================================
//  B · LES 13 CHAMPS D'UNE AUFGABE (Bloc 26) (8)
// ============================================================
describe("B · les 13 champs d'une Aufgabe", () => {
  it("B1 · une tâche complète persiste TOUS les champs de la mission", async () => {
    const t = await zuweisung({
      besitzerName: "Anna Meier", mitwirkende: [{ name: "Bogdan" }, { name: "Cem" }],
      unteraufgaben: [{ titel: "Termin machen" }, { titel: "Fahrer festlegen" }],
      dateien: [{ dateiId: "d-tuev", name: "tuev-bericht.pdf" }],
    });
    expect(t.titel).toBeTruthy();               // titre
    expect(t.beschreibung).toBeTruthy();        // description
    expect(t.besitzerName).toBe("Anna Meier");  // responsable
    expect(t.mitwirkende).toHaveLength(2);      // collaborateurs
    expect(t.besitzerRolle).toBe("fuhrpark");   // service
    expect(t.prioritaet).toBe("wichtig");       // priorité
    expect(t.deadline).toBeTruthy();            // échéance
    expect(t.status).toBe("offen");             // statut
    expect(t.unteraufgaben).toHaveLength(2);    // sous-tâches
    expect(t.dateien).toHaveLength(1);          // pièces jointes
  });
  it("B2 · une sous-tâche se coche sans toucher les autres", async () => {
    const t = await zuweisung({ unteraufgaben: [{ titel: "U1" }, { titel: "U2" }] });
    const u = await repo.todoSpeichern({ ...t,
      unteraufgaben: t.unteraufgaben.map((x, i) => (i === 0 ? { ...x, erledigt: true } : x)) });
    expect(u.unteraufgaben[0].erledigt).toBe(true);
    expect(u.unteraufgaben[1].erledigt).toBe(false);
    expect(u.unteraufgaben[0].id).toBe(t.unteraufgaben[0].id); // même id, pas recréée
  });
  it("B3 · éditer le titre n'efface NI pièces jointes NI sous-tâches NI collaborateurs NI responsable", async () => {
    const t = await zuweisung({ besitzerName: "Anna", mitwirkende: [{ name: "Bogdan" }],
      unteraufgaben: [{ titel: "U1" }], dateien: [{ dateiId: "d1", name: "plan.pdf" }] });
    const u = await repo.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark", titel: "Neuer Titel", quelle: "zugewiesen" });
    expect(u.besitzerName).toBe("Anna");
    expect(u.mitwirkende).toEqual([{ name: "Bogdan" }]);
    expect(u.unteraufgaben.map((x) => x.titel)).toEqual(["U1"]);
    expect(u.dateien).toEqual([{ dateiId: "d1", name: "plan.pdf" }]);
  });
  it("B4 · le fil de COMMENTAIRES accepte plusieurs profils et garde l'ordre", async () => {
    const t = await zuweisung();
    await repo.todoNachricht({ id: t.id, von: "teamleiter", text: "Wie ist der Stand?" });
    const n = await repo.todoNachricht({ id: t.id, von: "fuhrpark", text: "Termin steht — Donnerstag." });
    expect(n.nachrichten.map((x) => x.von)).toEqual(["teamleiter", "fuhrpark"]);
  });
  it("B5 · un commentaire vide est refusé", async () => {
    const t = await zuweisung();
    await expect(repo.todoNachricht({ id: t.id, von: "teamleiter", text: "   " }))
      .rejects.toThrow(/leer/);
  });
  it("B6 · un statut geprüft SURVIT à une édition ultérieure de la tâche", async () => {
    const t = await zuweisung();
    await repo.todoStatus({ id: t.id, status: "erledigt" });
    await repo.todoStatus({ id: t.id, status: "geprueft", wer: "teamleiter" });
    const u = await repo.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark", titel: "Titel nachgeschärft",
      status: "geprueft", quelle: "zugewiesen" });
    expect(u.geprueftVon).toBe("teamleiter");
    expect(u.statusVerlauf.length).toBeGreaterThanOrEqual(2); // l'historique reste
  });
  it("B7 · sous-tâches sales normalisées : vides écartées, erledigt booléen, id attribué", async () => {
    const t = await zuweisung({ unteraufgaben: [{ titel: " A " }, { titel: "" }, { titel: "B", erledigt: 1 }] });
    expect(t.unteraufgaben).toHaveLength(2);
    expect(t.unteraufgaben[0]).toMatchObject({ titel: "A", erledigt: false });
    expect(t.unteraufgaben[1].erledigt).toBe(true);
    expect(t.unteraufgaben.every((u) => u.id)).toBe(true);
  });
  it("B8 · pièces jointes sans dateiId écartées (jamais de lien mort)", async () => {
    const t = await zuweisung({ dateien: [{ dateiId: "d1", name: "ok.pdf" }, { name: "kaputt.pdf" }] });
    expect(t.dateien).toEqual([{ dateiId: "d1", name: "ok.pdf" }]);
  });
});

// ============================================================
//  C · LES 7 STATUTS ET LEURS RÈGLES (7)
// ============================================================
describe("C · les 7 statuts de la mission", () => {
  it("C1 · chaque statut du catalogue est accepté par le backend", async () => {
    for (const s of TODO_STATUS) {
      const t = await zuweisung({ titel: "Status " + s });
      // 04.09.2026 (20 h 00), LE PROPRIÉTAIRE : « le même cycle de suivi » — le
      // neuvième statut, `unzureichend`, s'écrit comme les huit autres, mais
      // JAMAIS sans dire ce qu'il reste à compléter (« avec les choses à
      // compléter »). Le refus de la porte est épinglé juste en dessous.
      // 30.09.2026 · D5 — et `blockiert` s'écrit comme les huit autres, mais
      // JAMAIS sans son motif (règle de D2, `todo/aufgabe.js` : « Ohne Grund
      // wird keine Aufgabe blockiert »). C'est le BANC qui passe le motif : la
      // garde ne s'affaiblit pas pour lui faire place.
      const u = await repo.todoStatus({ id: t.id, status: s,
        ...(s === "unzureichend" ? { nachbesserung: "Beleg fehlt" } : {}),
        ...(s === "blockiert" ? { blockGrund: "Zufahrt gesperrt" } : {}) });
      expect(u.status).toBe(s);
    }
  });
  it("C1 bis · rendre une tâche sans dire quoi compléter est refusé", async () => {
    const t = await zuweisung({ titel: "Ohne Angabe" });
    await expect(repo.todoStatus({ id: t.id, status: "unzureichend" }))
      .rejects.toThrow(/nachzubessern/);
    expect((await repo.uebersicht()).todos.find((x) => x.id === t.id).status).not.toBe("unzureichend");
  });
  it("C2 · un statut hors catalogue est refusé net", async () => {
    const t = await zuweisung();
    await expect(repo.todoStatus({ id: t.id, status: "fertig" })).rejects.toThrow(/Unbekannter Status/);
    await expect(repo.todoStatus({ id: "gibt-es-nicht", status: "offen" })).rejects.toThrow(/nicht gefunden/);
  });
  it("C3 · zugewiesen et blockiert comptent comme OUVERTES au résumé", () => {
    const z = todoZusammenfassung([
      { status: "zugewiesen" }, { status: "blockiert" }, { status: "geprueft" }, { status: "storniert" },
    ], NOW);
    expect(z.offen).toBe(2);
    expect(z.gesamt).toBe(4);
  });
  it("C4 · une tâche kritisch ouverte alimente le compteur kritisch — plus quand geprüft", () => {
    expect(todoZusammenfassung([{ status: "blockiert", prioritaet: "kritisch" }], NOW).kritisch).toBe(1);
    expect(todoZusammenfassung([{ status: "geprueft", prioritaet: "kritisch" }], NOW).kritisch).toBe(0);
  });
  it("C5 · überfällig : zugewiesen/blockiert oui, geprüft/storniert jamais", () => {
    expect(istUeberfaellig({ status: "zugewiesen", deadline: inTagen(-1) }, NOW)).toBe(true);
    expect(istUeberfaellig({ status: "blockiert", deadline: inTagen(-1) }, NOW)).toBe(true);
    expect(istUeberfaellig({ status: "geprueft", deadline: inTagen(-1) }, NOW)).toBe(false);
    expect(istUeberfaellig({ status: "storniert", deadline: inTagen(-1) }, NOW)).toBe(false);
  });
  it("C6 · le tri met les ouvertes devant, kritisch avant info, Frist proche d'abord", () => {
    const s = todosSortiert([
      { id: "zu", status: "geprueft", prioritaet: "kritisch", createdAt: inTagen(-1) },
      { id: "spät", status: "offen", prioritaet: "info", deadline: inTagen(9), createdAt: inTagen(-1) },
      { id: "krit", status: "blockiert", prioritaet: "kritisch", deadline: inTagen(5), createdAt: inTagen(-1) },
    ]);
    expect(s.map((x) => x.id)).toEqual(["krit", "spät", "zu"]);
  });
  it("C7 · chaque statut a un chip lisible (label + couleur) pour le frontend", () => {
    for (const s of TODO_STATUS) {
      const i = statusInfo(s);
      expect(i.label).toBeTruthy();
      expect(["gruen", "rot", "orange", "blau", "grau"]).toContain(i.farbe);
    }
    expect(statusInfo("in_arbeit").label).toBe("in Bearbeitung");
  });
});

// ============================================================
//  D · LES 6 FILTRES DE LA MISSION (6)
// ============================================================
describe("D · les 6 filtres (Mitarbeiter/service/statut/priorité/date/échéance)", () => {
  const liste = [
    { id: "f1", besitzerRolle: "fuhrpark", status: "offen", prioritaet: "kritisch",
      besitzerName: "Anna Meier", deadline: "2026-08-10T00:00:00Z", createdAt: "2026-08-01T08:00:00Z" },
    { id: "f2", besitzerRolle: "lohn", status: "erledigt", prioritaet: "info",
      mitwirkende: [{ name: "Bogdan" }], deadline: "2026-08-20T00:00:00Z", createdAt: "2026-08-03T08:00:00Z" },
    { id: "f3", besitzerRolle: "material", status: "blockiert", prioritaet: "wichtig",
      besitzerId: "ma-07", createdAt: "2026-07-20T08:00:00Z" },
  ];
  it("D1 · par service (Abteilung)", () => {
    expect(todosFiltern(liste, { rolle: "lohn" }).map((t) => t.id)).toEqual(["f2"]);
  });
  it("D2 · par statut — y compris les nouveaux", () => {
    expect(todosFiltern(liste, { status: "blockiert" }).map((t) => t.id)).toEqual(["f3"]);
  });
  it("D3 · par priorité", () => {
    expect(todosFiltern(liste, { prioritaet: "kritisch" }).map((t) => t.id)).toEqual(["f1"]);
  });
  it("D4 · par Mitarbeiter : responsable, collaborateur ou id — insensible à la casse", () => {
    expect(todosFiltern(liste, { person: "ANNA" }).map((t) => t.id)).toEqual(["f1"]);
    expect(todosFiltern(liste, { person: "bogdan" }).map((t) => t.id)).toEqual(["f2"]);
    expect(todosFiltern(liste, { person: "ma-07" }).map((t) => t.id)).toEqual(["f3"]);
  });
  it("D5 · par échéance (von/bis) — sans Frist = exclue de la fenêtre", () => {
    expect(todosFiltern(liste, { fristVon: "2026-08-15" }).map((t) => t.id)).toEqual(["f2"]);
    expect(todosFiltern(liste, { fristBis: "2026-08-15" }).map((t) => t.id)).toEqual(["f1"]);
  });
  it("D6 · par date de création + filtres COMBINÉS", () => {
    expect(todosFiltern(liste, { vonDatum: "2026-08-01" }).map((t) => t.id)).toEqual(["f1", "f2"]);
    expect(todosFiltern(liste, { bisDatum: "2026-07-31" }).map((t) => t.id)).toEqual(["f3"]);
    expect(todosFiltern(liste, { rolle: "fuhrpark", prioritaet: "kritisch", person: "anna" })).toHaveLength(1);
    expect(todosFiltern(liste, { rolle: "fuhrpark", prioritaet: "info" })).toHaveLength(0);
  });
});

// ============================================================
//  E · ZIELE — objectifs jour/semaine (6)
// ============================================================
describe("E · Ziele (objectifs jour/semaine)", () => {
  it("E1 · validation : titre, période et date sont Pflicht", () => {
    expect(zielFehler({ periode: "tag", datum: "2026-08-05" })).toMatch(/Titel/);
    expect(zielFehler({ titel: "X", periode: "monat", datum: "2026-08-05" })).toMatch(/Periode/);
    expect(zielFehler({ titel: "X", periode: "woche" })).toMatch(/Datum/);
    expect(zielFehler({ titel: "X", periode: "tag", datum: "2026-08-05" })).toBeNull();
  });
  it("E2 · cycle complet : créer → erreicht → supprimer", async () => {
    const z = await repo.zielSpeichern({ periode: "tag", datum: "2026-08-05", titel: "Alle Bestätigungen bis 12 Uhr" });
    expect(z.status).toBe("offen");
    const e = await repo.zielStatus({ id: z.id, status: "erreicht" });
    expect(e.status).toBe("erreicht");
    await repo.zielLoeschen(z.id, "Ziel ist hinfaellig");
    expect((await repo.uebersicht()).ziele).toHaveLength(0);
  });
  it("E3 · zieleDerPeriode sépare le JOUR de la SEMAINE", async () => {
    await repo.zielSpeichern({ periode: "tag", datum: "2026-08-05", titel: "Tagesziel" });
    await repo.zielSpeichern({ periode: "woche", datum: "2026-08-05", titel: "Wochenziel" });
    const { ziele } = await repo.uebersicht();
    expect(zieleDerPeriode(ziele, "tag", "2026-08-05").map((z) => z.titel)).toEqual(["Tagesziel"]);
    expect(zieleDerPeriode(ziele, "woche", "2026-08-05").map((z) => z.titel)).toEqual(["Wochenziel"]);
  });
  it("E4 · un Ziel d'un autre jour ne pollue pas la période courante", async () => {
    await repo.zielSpeichern({ periode: "tag", datum: "2026-08-04", titel: "Gestern" });
    const { ziele } = await repo.uebersicht();
    expect(zieleDerPeriode(ziele, "tag", "2026-08-05")).toHaveLength(0);
  });
  it("E5 · zielFortschritt : la quote ne compte que les objectifs évalués", () => {
    const f = zielFortschritt([
      { status: "erreicht" }, { status: "erreicht" }, { status: "verfehlt" }, { status: "offen" },
    ]);
    expect(f).toMatchObject({ gesamt: 4, erreicht: 2, verfehlt: 1, offen: 1 });
    expect(f.quote).toBe(67); // 2 sur 3 évalués
    expect(zielFortschritt([{ status: "offen" }]).quote).toBeNull();
  });
  it("E6 · le suivi « atteints ? » du Wortlaut : le seed démo porte atteint/manqué/ouvert", async () => {
    await seedeDemoKoordination(NOW);
    const { ziele } = await repo.uebersicht();
    const f = zielFortschritt(ziele);
    expect(f.erreicht).toBeGreaterThan(0);
    expect(f.verfehlt).toBeGreaterThan(0);
    expect(f.offen).toBeGreaterThan(0);
  });
});

// ============================================================
//  F · BERICHTE & ZAHLEN-COCKPIT DE LA GF (5)
// ============================================================
describe("F · Berichte des Abteilungen & Zahlen-Cockpit GF", () => {
  it("F1 · validation : Abteilung connue + titre Pflicht", () => {
    expect(berichtFehler({ titel: "X" })).toMatch(/Abteilung/);
    expect(berichtFehler({ abteilung: "gibtEsNicht", titel: "X" })).toMatch(/Abteilung/);
    expect(berichtFehler({ abteilung: "kraftstoff" })).toMatch(/Titel/);
    expect(berichtFehler({ abteilung: "kraftstoff", titel: "Wochenbericht" })).toBeNull();
  });
  it("F2 · berichteVon filtre par Abteilung, les plus récents d'abord", async () => {
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "K1", datum: "2026-08-01" });
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "K2", datum: "2026-08-04" });
    await repo.berichtSpeichern({ abteilung: "lohn", titel: "L1", datum: "2026-08-03" });
    const { berichte } = await repo.uebersicht();
    expect(berichteVon(berichte, "kraftstoff").map((b) => b.titel)).toEqual(["K2", "K1"]);
    expect(berichteVon(berichte).map((b) => b.titel)).toEqual(["K2", "L1", "K1"]);
  });
  it("F3 · la GF voit le DERNIER rapport de chaque Abteilung (letzteBerichte)", async () => {
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "Alt", datum: "2026-08-01" });
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "Neu", datum: "2026-08-04" });
    const map = letzteBerichte((await repo.uebersicht()).berichte);
    expect(map.get("kraftstoff").titel).toBe("Neu");
  });
  it("F4 · gfKennzahlen : Gewinn = Erlöse − tous les coûts, marge en %", () => {
    const k = gfKennzahlen({ erloese: 20000, lohn: 8000, kraftstoff: 2000, kfzKosten: 1000, verwaltungKosten: 1000 });
    expect(k.kostenGesamt).toBe(12000);
    expect(k.gewinn).toBe(8000);
    expect(k.marge).toBe(40);
    expect(k.posten.map((p) => p.key)).toEqual(["lohn", "kraftstoff", "kfz", "verwaltung"]);
  });
  it("F5 · toutes les données REMONTENT : chaque Abteilung a sa Kachel, l'alarme passe au rouge", () => {
    const K = abteilungsKacheln({ einsatz: { schichten: 12, unbestaetigt: 2 }, lohn: { summe: 40000 } });
    expect(K.map((k) => k.rolle)).toEqual(
      ["einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "lnb", "material", "statistiker"]);
    expect(K.find((k) => k.rolle === "einsatzleiter").farbe).toBe("rot");
    expect(K.find((k) => k.rolle === "lohn").farbe).toBe("gruen");
  });
});

// ============================================================
//  G · CONDITIONS RÉELLES — volume & simultanéité (5)
// ============================================================
describe("G · conditions réelles (volume, simultanéité)", () => {
  it("G1 · 200 tâches sur toutes les Abteilungen : rien ne se perd, les compteurs tombent juste", async () => {
    const rollen = ["fuhrpark", "lohn", "material", "kraftstoff", "verwaltung", "lnb", "statistiker"];
    for (let i = 0; i < 200; i++) {
      await repo.todoSpeichern({ besitzerRolle: rollen[i % rollen.length], titel: "Aufgabe " + i,
        prioritaet: i % 10 === 0 ? "kritisch" : "wichtig", quelle: "selbst" });
    }
    const { todos } = await repo.uebersicht();
    expect(todos).toHaveLength(200);
    const z = todoZusammenfassung(todos, NOW);
    expect(z.offen).toBe(200);
    expect(z.kritisch).toBe(20);
  });
  it("G2 · dix écritures LANCÉES EN MÊME TEMPS survivent toutes (file sérielle)", async () => {
    await Promise.all(Array.from({ length: 10 }, (_, i) =>
      repo.todoSpeichern({ besitzerRolle: "material", titel: "Gleichzeitig " + i, quelle: "selbst" })));
    expect((await repo.uebersicht()).todos).toHaveLength(10);
  });
  it("G3 · deux profils commentent la MÊME tâche au même instant : les deux messages restent", async () => {
    const t = await zuweisung();
    await Promise.all([
      repo.todoNachricht({ id: t.id, von: "teamleiter", text: "Stand?" }),
      repo.todoNachricht({ id: t.id, von: "fuhrpark", text: "Läuft." }),
    ]);
    const neu = (await repo.uebersicht()).todos.find((x) => x.id === t.id);
    expect(neu.nachrichten).toHaveLength(2);
  });
  it("G4 · statuts changés en parallèle sur des tâches différentes : chaque historique est le bon", async () => {
    const a = await zuweisung({ titel: "A" });
    const b = await zuweisung({ titel: "B" });
    await Promise.all([
      repo.todoStatus({ id: a.id, status: "in_arbeit", wer: "fuhrpark" }),
      // 30.09.2026 · D5 — LE MOTIF DU BLOCAGE EST DÛ ICI AUSSI. La règle de D2
      // (`todo/aufgabe.js`, « Ohne Grund wird keine Aufgabe blockiert ») vaut
      // pour tous les appelants ; ce banc-ci datait du 23.09 et bloquait sans
      // un mot. C'est le BANC qui passe le motif — la garde ne s'affaiblit pas.
      repo.todoStatus({ id: b.id, status: "blockiert", wer: "fuhrpark",
        blockGrund: "Ersatzteil nicht geliefert" }),
    ]);
    const { todos } = await repo.uebersicht();
    expect(todos.find((x) => x.id === a.id).status).toBe("in_arbeit");
    expect(todos.find((x) => x.id === b.id).status).toBe("blockiert");
    expect(todos.find((x) => x.id === b.id).statusVerlauf).toHaveLength(1);
  });
  it("G5 · la journée d'un profil reste organisée sous charge : Arbeitstag/Fristen/Zähler cohérents", async () => {
    for (let i = 0; i < 30; i++) {
      await repo.todoSpeichern({ besitzerRolle: "lnb", titel: "T" + i, quelle: i % 2 ? "zugewiesen" : "selbst",
        zugewiesenVon: i % 2 ? "teamleiter" : null,
        deadline: i % 3 === 0 ? inTagen(-1) : (i % 3 === 1 ? new Date(NOW).toISOString() : inTagen(2)) });
    }
    const { todos } = await repo.uebersicht();
    const tag = meinArbeitstag(todos, NOW);
    const fr = offeneFristen(todos, NOW);
    const z = bereichZaehler(todos, NOW);
    expect(tag.ueberfaellig.length + tag.heute.length + tag.ohneFrist.length + tag.spaeter.length).toBe(30);
    expect(fr.zuBeantworten.length).toBe(15);          // toutes les zugewiesen sans organisation
    expect(z.meine).toBe(30);
    expect(z.tag).toBe(tag.ueberfaellig.length + tag.heute.length);
  });
});

// ============================================================
//  H · REGROUPEMENTS & ESKALATIONEN (3)
// ============================================================
describe("H · regroupements & escalades", () => {
  it("H1 · todosNachRolle groupe par Abteilung avec compteurs offen/überfällig", async () => {
    await zuweisung({ deadline: inTagen(-1) });
    await repo.todoSpeichern({ besitzerRolle: "lohn", titel: "L", quelle: "selbst" });
    const g = todosNachRolle((await repo.uebersicht()).todos);
    const fp = g.find((x) => x.rolle === "fuhrpark");
    expect(fp.offen).toBe(1);
    expect(fp.ueberfaellig).toBe(1);
    expect(g.find((x) => x.rolle === "lohn").offen).toBe(1);
  });
  it("H2 · le seed démo est un banc COMPLET : 3 sources, cycle Organisation, rôles connus", async () => {
    await seedeDemoKoordination(NOW);
    const { todos } = await repo.uebersicht();
    expect(new Set(todos.map((t) => t.quelle))).toEqual(new Set(["auto_vorschlag", "zugewiesen", "selbst"]));
    expect(todos.some((t) => t.organisationStatus === "vorgeschlagen")).toBe(true);
    expect(todos.every((t) => KOORD_ROLLEN.includes(t.besitzerRolle))).toBe(true);
  });
  it("H3 · eskalationen : les rouges passent devant les oranges, rien ne disparaît", () => {
    const E = eskalationen({ lnAbgelehnt2x: [{ id: 1 }], bestaetigungOffen: 3, belegeFehlen: 2 });
    expect(E).toHaveLength(3);
    const letzterRot = E.map((e) => e.schwere).lastIndexOf("rot");
    const ersterOrange = E.map((e) => e.schwere).indexOf("orange");
    expect(letzterRot).toBeGreaterThanOrEqual(0);
    expect(ersterOrange).toBeGreaterThan(letzterRot);
  });
});
