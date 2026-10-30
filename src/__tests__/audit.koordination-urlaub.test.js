// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  AUDIT — URLAUB (Verwaltung ↔ Mitarbeiter) et TÂCHES / SURVEILLANCE
//  (Teamleiter & GF ↔ tous les profils).
//
//  Wortlaut : « chaque mitarbeiter a un suivie de urlaub qui est géré depuis le
//  profil administratif … et c'est cela qui se met dans le profil du
//  mitarbeiter » · « l'administration, le chef d'équipe, la geschäftsführung
//  peut attribuer des tâches à n'importe quel autre profil … et le dit profil
//  doit pouvoir y répondre et s'organiser par rapport à la deadline. Et la
//  chefin ou le chef de groupe reçoit en réponse l'organisation correspondante
//  et doit pouvoir überwachen le travail de tout le monde ».
//
//  Le point sensible n'est pas d'enregistrer une tâche : c'est que la BOUCLE
//  se referme — celui qui assigne doit recevoir la réponse, sinon il surveille
//  dans le vide.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { urlaubRest, uebertragGueltig, uebertragVerfaelltAm } from "../modules/verwaltung/logic.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { todosFiltern, istUeberfaellig, todosSortiert } from "../modules/koordination/logic.js";

const MA = { id: "ma-anna", name: "Anna Muster" };
const fuerDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A) URLAUB — le compteur qui atterrit dans le profil du Mitarbeiter
// ============================================================
describe("A) Urlaub : droit, pris, report — et le solde du Mitarbeiter", () => {
  it("① le solde = droit + report − pris", async () => {
    await verwaltungRepository.urlaubSpeichern(MA.id, {
      anspruch: 30, genommen: 12, uebertrag: 5, jahr: 2026,
    });
    const u = await verwaltungRepository.uebersicht();
    const konto = u.urlaubKonto[MA.id];
    // Lecture datée AVANT le 30.03 : le report compte encore.
    expect(urlaubRest(konto, new Date("2026-02-15")), "30 + 5 − 12 = 23 Tage").toBe(23);
  });

  it("② un compte vide ne produit pas NaN mais 0 — jamais de solde fantôme", () => {
    expect(urlaubRest(null)).toBe(0);
    expect(urlaubRest({})).toBe(0);
    expect(urlaubRest({ anspruch: "30", genommen: "", uebertrag: null })).toBe(30);
  });

  it("③ des valeurs négatives sont refusées à la saisie", async () => {
    await expect(verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: -5 }))
      .rejects.toThrow(/negativ/);
  });

  it("④ le report est remis à zéro LE 30 MARS (Wortlaut) — le 29 il compte, le 30 plus", () => {
    const konto = { anspruch: 30, genommen: 0, uebertrag: 5, jahr: 2026 };
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
    expect(uebertragGueltig(konto, new Date("2026-02-15")), "im Februar noch gültig").toBe(true);
    expect(uebertragGueltig(konto, new Date("2026-03-31T12:00:00")), "am 31.03 noch gültig").toBe(true);
    expect(uebertragGueltig(konto, new Date("2026-04-01T00:00:01")), "am 01.04: automatisch NULL").toBe(false);
    // …et le SOLDE applique la règle tout seul — personne ne corrige à la main.
    expect(urlaubRest(konto, new Date("2026-03-31"))).toBe(35);
    expect(urlaubRest(konto, new Date("2026-04-01"))).toBe(30);
  });

  it("⑤ sans report, la règle du 30.03 ne s'applique à rien", () => {
    expect(uebertragGueltig({ anspruch: 30, uebertrag: 0, jahr: 2026 }, new Date("2026-02-01"))).toBe(false);
  });

  it("⑥ le compte modifié est bien relu (il alimente le profil du Mitarbeiter)", async () => {
    await verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: 30, genommen: 7, uebertrag: 0, jahr: 2026 });
    const u = await verwaltungRepository.uebersicht();
    expect(urlaubRest(u.urlaubKonto[MA.id])).toBe(23);
  });
});

// ============================================================
//  B) TÂCHES — assigner, répondre, surveiller (la boucle complète)
// ============================================================
describe("B) une tâche assignée doit faire un ALLER-RETOUR complet", () => {
  it("⑦ la tâche assignée atteint le profil visé", async () => {
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Alle offenen Tankbelege prüfen",
      quelle: "zugewiesen", zugewiesenVon: "teamleiter",
      deadline: "2026-07-31", prioritaet: "wichtig",
    });
    const n = await fuerDispo("kraftstoff");
    expect(n.some((x) => /aufgabe|Tankbelege/i.test(txt(x))),
      "eine zugewiesene Aufgabe muss ihren Empfänger erreichen").toBe(true);
  });

  it("⑧ elle n'atterrit PAS chez les autres profils", async () => {
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Belege prüfen",
      // 30.10.2026 · QCM K23.9 : un ordre CONFIÉ porte son Termin.
      quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-07-31",
    });
    for (const d of ["lohn", "material", "lnb", "fuhrpark"]) {
      const n = await fuerDispo(d);
      expect(n.some((x) => /Belege prüfen/i.test(txt(x))), `${d} bekommt fremde Aufgabe`).toBe(false);
    }
  });

  it("⑨ le porteur propose une organisation — le demandeur doit la recevoir", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Belege prüfen",
      quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-07-31",
    });
    _resetDemo(); // isoler la notification de la réponse
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-07-29" });

    const gespeichert = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(gespeichert.organisationDeadline).toBe("2026-07-29");
    expect(gespeichert.organisationStatus).toBe("vorgeschlagen");

    const n = await fuerDispo("teamleiter");
    expect(n.some((x) => /organisation|Frist|Belege/i.test(txt(x))),
      "wer eine Aufgabe verteilt, muss die Antwort bekommen — sonst überwacht er ins Leere").toBe(true);
  });

  it("⑩ le demandeur accepte l'organisation — le porteur en est informé", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Belege prüfen", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: "2026-07-31",
    });
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-07-29" });
    _resetDemo();
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });

    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(nach.organisationStatus).toBe("akzeptiert");

    const n = await fuerDispo("kraftstoff");
    expect(n.some((x) => /akzeptiert|organisation|Belege/i.test(txt(x))),
      "der Bearbeiter muss wissen, dass seine Planung angenommen wurde").toBe(true);
  });

  it("⑪ terminer une tâche l'horodate — la surveillance a une fin datée", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Belege prüfen", quelle: "zugewiesen",
      // 30.10.2026 · QCM K23.9 : un ordre CONFIÉ porte son Termin.
      zugewiesenVon: "teamleiter", deadline: "2026-07-31",
    });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(nach.status).toBe("erledigt");
    expect(nach.erledigtAm, "ohne Zeitstempel lässt sich nichts nachweisen").toBeTruthy();
  });

  it("⑫ rouvrir une tâche efface la date de clôture (pas de fausse preuve)", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Belege prüfen", quelle: "selbst",
    });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit" });
    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(nach.erledigtAm).toBeNull();
  });

  it("⑬ un échange écrit sur la tâche est conservé", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Belege prüfen", quelle: "zugewiesen",
      // 30.10.2026 · QCM K23.9 : un ordre CONFIÉ porte son Termin.
      zugewiesenVon: "teamleiter", deadline: "2026-07-31",
    });
    await koordinationRepository.todoNachricht({ id: t.id, von: "Kraftstoff", text: "Bis Mittwoch machbar." });
    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    const verlauf = nach.nachrichten || nach.verlauf || [];
    expect(verlauf.length, "die Absprache muss nachlesbar bleiben").toBeGreaterThan(0);
  });
});

// ============================================================
//  C) SURVEILLANCE — ce que voient le Teamleiter et la GF
// ============================================================
describe("C) surveiller : filtrer, repérer les retards, prioriser", () => {
  it("⑭ chaque profil ne voit QUE ses tâches", async () => {
    await koordinationRepository.todoSpeichern({ besitzerRolle: "kraftstoff", titel: "A", quelle: "selbst" });
    await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "B", quelle: "selbst" });
    const alle = (await koordinationRepository.uebersicht()).todos;
    expect(todosFiltern(alle, { rolle: "kraftstoff" }).map((t) => t.titel)).toEqual(["A"]);
    expect(todosFiltern(alle, { rolle: "lohn" }).map((t) => t.titel)).toEqual(["B"]);
  });

  it("⑮ une tâche dont la Frist est passée est signalée comme en retard", () => {
    const gestern = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const morgen = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    expect(istUeberfaellig({ deadline: gestern, status: "offen" })).toBe(true);
    expect(istUeberfaellig({ deadline: morgen, status: "offen" })).toBe(false);
    expect(istUeberfaellig({ deadline: gestern, status: "erledigt" }),
      "eine erledigte Aufgabe ist nie überfällig").toBe(false);
    expect(istUeberfaellig({ status: "offen" }), "ohne Frist kein Verzug").toBe(false);
  });

  it("⑯ le tri met devant ce qui presse", async () => {
    const gestern = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    await koordinationRepository.todoSpeichern({ besitzerRolle: "kraftstoff", titel: "später", quelle: "selbst" });
    await koordinationRepository.todoSpeichern({ besitzerRolle: "kraftstoff", titel: "überfällig",
      quelle: "selbst", deadline: gestern, prioritaet: "kritisch" });
    const alle = (await koordinationRepository.uebersicht()).todos;
    const sortiert = todosSortiert(alle);
    expect(sortiert[0].titel).toBe("überfällig");
  });

  it("⑰ une tâche terminée sort de la liste des tâches ouvertes", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "A", quelle: "selbst",
    });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    const alle = (await koordinationRepository.uebersicht()).todos;
    expect(todosFiltern(alle, { rolle: "kraftstoff", status: "offen" })).toHaveLength(0);
  });
});
