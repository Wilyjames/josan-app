// ============================================================
//  AUDIT — tous les autres parcours, de bout en bout (Wortlaut 24.07 :
//  « tes tout les procede de chaque profil du debut a la fin tu vois ce qui
//  marche ce qui ne marche pas »).
//
//  Même principe que l'audit Kraftstoff : on rejoue le parcours réel à
//  travers les vrais repositories. Un test qui échoue ici ne signale pas un
//  détail de code — il signale qu'un maillon du workflow ne relie personne.
//
//  Le critère central est TOUJOURS le même : quand un acteur fait quelque
//  chose, la personne qui doit agir ensuite l'apprend-elle ? Sans cela, le
//  travail s'arrête sans que personne ne s'en aperçoive.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";

const MA = { id: "ma-anna", name: "Anna Muster" };
const glocke = (who) => notificationsRepository.list(who);
const fuerMa = (id = MA.id) => glocke({ art: "ma", id });
const fuerDispo = (drole) => glocke({ art: "dispo", drole });
const text = (n) => (n.titel || "") + " " + (n.text || "");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A) ANTRÄGE — Urlaub / Krank / Vorschuss (Mitarbeiter ↔ Verwaltung)
// ============================================================
describe("A) Antrag : le MA demande, la Verwaltung décide", () => {
  it("① la demande déposée doit ATTEINDRE la Verwaltung", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: MA.id, name: MA.name, typ: "vorschuss",
      betrag: 200, grund: "Vorschuss August",
    });
    expect(a.status).toBe("beantragt");

    // la demande est bien enregistrée…
    const u = await sonstigeAntraegeRepository.uebersicht();
    expect(u.antraege.some((x) => x.id === a.id)).toBe(true);

    // …mais quelqu'un doit être prévenu, sinon elle dort.
    const n = await fuerDispo("verwaltung");
    expect(n.some((x) => /antrag|vorschuss/i.test(text(x))),
      "ein gestellter Antrag muss die Verwaltung erreichen").toBe(true);
  });

  it("② la décision doit REVENIR au Mitarbeiter", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: MA.id, name: MA.name, typ: "vorschuss",
      betrag: 200, grund: "Vorschuss August",
    });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", notiz: "passt", bearbeitetVon: "Verwaltung",
    });

    const n = await fuerMa();
    expect(n.some((x) => /genehmigt|Antrag/i.test(text(x))),
      "der Mitarbeiter muss die Entscheidung erfahren").toBe(true);
  });

  it("③ un refus doit revenir AVEC son motif", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: MA.id, name: MA.name, typ: "vorschuss",
      betrag: 200, grund: "Vorschuss August",
    });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "abgelehnt", notiz: "Besetzung KW32 zu dünn", bearbeitetVon: "Verwaltung",
    });
    const n = await fuerMa();
    expect(n.some((x) => /zu dünn|abgelehnt/i.test(text(x))),
      "ein Refus ohne Begründung ist für den Mitarbeiter wertlos").toBe(true);
  });
});

// ============================================================
//  B) MATERIAL — sortie, remise, retour (Lager ↔ Mitarbeiter)
// ============================================================
describe("B) Material : sortie, remise au MA, demande de retour", () => {
  it("① une remise à un Mitarbeiter doit lui être signalée (il en est responsable)", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "ATWS-Signalgeber", bestand: 5, kategorie: "ATWS" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Karlsruhe Gbf", menge: 1,
      wer: "Materialwirtschaft", empfaenger: MA.name, empfaengerId: MA.id,
    });
    const n = await fuerMa();
    expect(n.some((x) => /material|ATWS|Übergabe/i.test(text(x))),
      "wer Material bekommt, muss es wissen — er haftet dafür").toBe(true);
  });

  it("② la demande de retour du MA doit atteindre la Materialwirtschaft", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Handlampe", bestand: 3, kategorie: "Licht" });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf",
      menge: 1, wer: "Materialwirtschaft", empfaenger: MA.name, empfaengerId: MA.id });
    await materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 1, maId: MA.id, maName: MA.name,
      fotoId: "foto-1", notiz: "Einsatz beendet",
    });
    const n = await fuerDispo("material");
    expect(n.some((x) => /rückgabe|Handlampe/i.test(text(x))),
      "eine Rückgabe-Anfrage muss beim Lager ankommen").toBe(true);
  });

  it("③ la décision sur le retour doit revenir au Mitarbeiter", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Warnweste", bestand: 10, kategorie: "PSA" });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf",
      menge: 1, wer: "Materialwirtschaft", empfaenger: MA.name, empfaengerId: MA.id });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 1, maId: MA.id, maName: MA.name,
      fotoId: "foto-2",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material",
      id: r.id, status: "akzeptiert", wer: "Materialwirtschaft", notiz: "im Lager verbucht",
    });
    const n = await fuerMa();
    expect(n.some((x) => /rückgabe|akzeptiert|verbucht/i.test(text(x))),
      "der Mitarbeiter muss wissen, ob er das Material los ist").toBe(true);
  });
});

// ============================================================
//  C) FUHRPARK — affectation d'un véhicule à un Mitarbeiter
// ============================================================
describe("C) Fuhrpark : le conducteur désigné doit l'apprendre", () => {
  it("① l'affectation d'un véhicule est signalée au Mitarbeiter", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto", verbrauch: "7.2" });
    // P1-033 (décision le propriétaire 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen(MA.id, { nummer: "B-" + String(MA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({
      fahrzeugId: f.id, mitarbeiterId: MA.id, mitarbeiterName: MA.name, akteur: "Fuhrpark",
    });
    const n = await fuerMa();
    expect(n.some((x) => /fahrzeug|GG-JS|zugeordnet/i.test(text(x))),
      "wer ein Fahrzeug übernimmt, muss es erfahren").toBe(true);
  });
});

// ============================================================
//  D) DURCHFÜHRUNG — le constat de l'Einsatzplaner (livré aujourd'hui)
// ============================================================
describe("D) Durchführung : le constat atteint le Mitarbeiter", () => {
  it("① « nicht durchgeführt » prévient le MA (ça touche sa paie)", async () => {
    await durchfuehrungRepository.setzen({
      tag: "20.07-26.07", name: MA.name, maId: MA.id, schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
      baustelle: "Karlsruhe Gbf", datumLabel: "20.07.26",
    });
    const n = await fuerMa();
    expect(n.some((x) => /nicht durchgeführt/i.test(text(x)))).toBe(true);
  });

  it("② la note de fiabilité enregistre l'absence — une seule fois", async () => {
    const args = {
      tag: "20.07-26.07", name: MA.name, maId: MA.id, schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
    };
    await durchfuehrungRepository.setzen(args);
    await durchfuehrungRepository.setzen({ ...args, notiz: "korrigiert" }); // re-constat
    const u = await notationRepository.uebersicht();
    const treffer = u.bewertungEreignisse.filter((e) => e.refTabelle === "durchfuehrung");
    expect(treffer).toHaveLength(1);
  });
});

// ============================================================
//  E) BESTÄTIGUNG — la promesse du Mitarbeiter revient au planificateur
// ============================================================
describe("E) Bestätigung : un refus doit remonter à l'Einsatzplanung", () => {
  it("① le refus d'une Schicht avertit la planification", async () => {
    await bestaetigungRepository.antwort({
      tag: "20.07-26.07", name: MA.name, schichtKey: "b0:t0:p0",
      status: "abgelehnt", grund: "Arzttermin", quelle: "app",
      snap: { baustelle: "Karlsruhe Gbf", uhrzeit: "07:00-15:00" },
    });
    const n = await fuerDispo("einsatzleiter");
    expect(n.some((x) => /abgelehnt|Arzttermin|Absage/i.test(text(x))),
      "eine Absage muss die Planung sofort erreichen — sonst fehlt jemand auf der Baustelle").toBe(true);
  });
});

// ============================================================
//  F) NOTATION — Stellungnahme demandée au Mitarbeiter
// ============================================================
describe("F) Notation : la Stellungnahme demandée atteint le Mitarbeiter", () => {
  it("① une Stellungnahme ouverte est signalée à l'intéressé", async () => {
    await notationRepository.stellungnahmeSpeichern({
      // Les personnes concernées sont désignées par `verursacher` (c'est ce
      // que l'écran envoie) — pas par un champ mitarbeiterId.
      baustelle: "Speyer Bf", betreff: "Verspätung 45 Min",
      text: "Bitte um Stellungnahme.", verursacher: [MA.id], erstelltVon: "Teamleiter",
    });
    const n = await fuerMa();
    expect(n.some((x) => /stellungnahme|Verspätung/i.test(text(x))),
      "eine Stellungnahme ohne Benachrichtigung wird nie beantwortet").toBe(true);
  });
});
