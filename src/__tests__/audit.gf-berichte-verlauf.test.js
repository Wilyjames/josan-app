// ============================================================
//  AUDIT — DIGEST matinal, BERICHTE des Abteilungen, VERLAUF global et
//  ZIELE (les derniers points restés en « vu à l'écran »).
//
//  Wortlaut : « digest matinal pour la Chefin/GF : Schichten non bestätigt,
//  Belege manquants, documents expirant, anomalies de coûts » · « tous les
//  profils lui envoient des rapports » · « on doit avoir un verlauf dans
//  l'application pour savoir qui a fait quoi et ce verlauf est accessible
//  pour l'administrateur, le geschäftsführung et le chef d'équipe » ·
//  « ziele jour/semaine ».
//
//  Ce que le digest doit garantir : qu'il ne RATE rien. Un digest qui oublie
//  un cas est pire que pas de digest — on cesse de vérifier soi-même.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import {
  todoZusammenfassung, ueberwachung, berichtFehler, berichteVon, letzteBerichte,
  zieleDerPeriode, zielFortschritt, zielFehler, todosNachRolle, KOORD_ROLLEN,
} from "../modules/koordination/logic.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";

const gestern = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const morgen = () => new Date(Date.now() + 86400000).toISOString().slice(0, 10);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A) DIGEST — le résumé qui doit être exhaustif
// ============================================================
describe("A) digest : compter juste, ne rien oublier", () => {
  it("① le résumé distingue ouvert, terminé, en retard et critique", () => {
    const z = todoZusammenfassung([
      { status: "offen", prioritaet: "kritisch", deadline: gestern() },
      { status: "offen", prioritaet: "wichtig", deadline: morgen() },
      { status: "in_arbeit", prioritaet: "info" },
      { status: "erledigt", prioritaet: "wichtig", deadline: gestern() },
    ]);
    expect(z.gesamt).toBe(4);
    expect(z.offen, "offen + in_arbeit sind beide noch offen").toBe(3);
    expect(z.erledigt).toBe(1);
    expect(z.ueberfaellig, "die erledigte zählt NICHT als überfällig").toBe(1);
    expect(z.kritisch).toBe(1);
  });

  it("② un digest sans données reste lisible (des zéros, pas des NaN)", () => {
    const z = todoZusammenfassung([]);
    expect(z).toEqual({ gesamt: 0, offen: 0, erledigt: 0, ueberfaellig: 0, kritisch: 0 });
    expect(todoZusammenfassung(null).gesamt).toBe(0);
  });

  it("③ la surveillance ne montre QUE les tâches assignées, et signale l'attente", async () => {
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "selbst gewählt", quelle: "selbst",
    });
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "zugewiesen", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: morgen(),
    });
    const alle = (await koordinationRepository.uebersicht()).todos;
    const u = ueberwachung(alle);
    expect(u.map((t) => t.titel), "eigene Aufgaben gehören nicht in die Überwachung")
      .toEqual(["zugewiesen"]);
    expect(u[0].organisationOffen,
      "solange keine Organisation vorliegt, wartet der Auftraggeber").toBe(true);
  });

  it("④ dès que l'organisation est proposée, l'attente cesse", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "A", quelle: "zugewiesen",
      zugewiesenVon: "teamleiter", deadline: morgen(),
    });
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: morgen() });
    const alle = (await koordinationRepository.uebersicht()).todos;
    expect(ueberwachung(alle)[0].organisationOffen).toBe(false);
  });

  it("⑤ la charge se répartit par service — la GF voit où ça coince", async () => {
    await koordinationRepository.todoSpeichern({ besitzerRolle: "kraftstoff", titel: "A", quelle: "selbst" });
    await koordinationRepository.todoSpeichern({ besitzerRolle: "kraftstoff", titel: "B", quelle: "selbst" });
    await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "C", quelle: "selbst" });
    const alle = (await koordinationRepository.uebersicht()).todos;
    const proRolle = todosNachRolle(alle);
    const ks = proRolle.find((g) => g.rolle === "kraftstoff");
    expect(ks.liste).toHaveLength(2);
    expect(ks.offen, "die GF sieht sofort, wie viel davon noch offen ist").toBe(2);
    // Les services sans tâche ne polluent pas la vue.
    expect(proRolle.every((g) => g.liste.length > 0)).toBe(true);
  });
});

// ============================================================
//  B) BERICHTE — ce que chaque Abteilung remonte à la GF
// ============================================================
describe("B) Berichte : chaque service remonte, la GF lit le dernier", () => {
  it("⑥ un rapport sans service ou sans titre est refusé", () => {
    expect(berichtFehler({ titel: "Wochenbericht" })).toMatch(/Abteilung/);
    expect(berichtFehler({ abteilung: "kraftstoff" })).toMatch(/Titel/);
    expect(berichtFehler({ abteilung: "erfunden", titel: "X" })).toMatch(/Abteilung/);
    expect(berichtFehler({ abteilung: "kraftstoff", titel: "Wochenbericht" })).toBeNull();
  });

  it("⑦ les rapports d'un service reviennent du plus récent au plus ancien", () => {
    const b = [
      { id: "1", abteilung: "kraftstoff", titel: "alt", datum: "2026-07-01" },
      { id: "2", abteilung: "kraftstoff", titel: "neu", datum: "2026-07-20" },
      { id: "3", abteilung: "lohn", titel: "fremd", datum: "2026-07-15" },
    ];
    expect(berichteVon(b, "kraftstoff").map((x) => x.titel)).toEqual(["neu", "alt"]);
    expect(berichteVon(b).length, "ohne Filter: alle").toBe(3);
  });

  it("⑧ la GF voit le DERNIER rapport de chaque service, pas une pile", () => {
    const b = [
      { id: "1", abteilung: "kraftstoff", titel: "alt", datum: "2026-07-01" },
      { id: "2", abteilung: "kraftstoff", titel: "neu", datum: "2026-07-20" },
      { id: "3", abteilung: "lohn", titel: "lohnbericht", datum: "2026-07-15" },
    ];
    const letzte = letzteBerichte(b);
    expect(letzte.get("kraftstoff").titel).toBe("neu");
    expect(letzte.get("lohn").titel).toBe("lohnbericht");
    expect(letzte.size).toBe(2);
  });

  it("⑨ tous les services qui doivent remonter sont connus du système", () => {
    for (const r of ["kraftstoff", "lohn", "material", "lnb", "fuhrpark", "verwaltung",
      "statistiker", "einsatzleiter"])
      expect(KOORD_ROLLEN, `${r} muss berichten können`).toContain(r);
  });
});

// ============================================================
//  C) ZIELE — objectifs du jour et de la semaine
// ============================================================
describe("C) Ziele : fixer, filtrer, mesurer l'atteinte", () => {
  it("⑩ un objectif sans intitulé est refusé", () => {
    expect(zielFehler({ periode: "tag", datum: "2026-07-22" })).toMatch(/Titel/);
    expect(zielFehler({ titel: "5 LN einholen", datum: "2026-07-22" })).toMatch(/Periode/);
    expect(zielFehler({ titel: "5 LN einholen", periode: "tag" })).toMatch(/Datum/);
    expect(zielFehler({ titel: "5 LN einholen", periode: "tag", datum: "2026-07-22" })).toBeNull();
  });

  it("⑪ les objectifs se filtrent par période", () => {
    const ziele = [
      { id: "1", titel: "heute", periode: "tag", datum: "2026-07-22" },
      { id: "2", titel: "alte Woche", periode: "woche", datum: "2026-06-01" },
    ];
    const heute = zieleDerPeriode(ziele, "tag", new Date("2026-07-22"));
    expect(heute.map((z) => z.titel)).toEqual(["heute"]);
  });

  it("⑫ le taux ne juge QUE les objectifs tranchés — un objectif en cours n'est pas un échec", () => {
    const f = zielFortschritt([
      { status: "erreicht" }, { status: "erreicht" },
      { status: "offen" }, { status: "verfehlt" },
    ]);
    expect(f.gesamt).toBe(4);
    expect(f.erreicht).toBe(2);
    expect(f.offen).toBe(1);
    // 2 atteints sur 3 TRANCHÉS = 67 % ; le but encore ouvert ne compte pas
    // contre l'équipe tant qu'il n'est pas échu. C'est le bon choix : sinon
    // le taux du lundi matin serait toujours catastrophique.
    expect(f.quote).toBe(67);
  });

  it("⑬ sans objectif tranché, aucun taux n'est inventé", () => {
    expect(zielFortschritt([]).quote).toBeNull();
    expect(zielFortschritt([{ status: "offen" }]).quote,
      "nur offene Ziele ⇒ noch keine Aussage").toBeNull();
  });
});

// ============================================================
//  D) VERLAUF — « qui a fait quoi », la mémoire de l'entreprise
// ============================================================
describe("D) Verlauf : chaque décision reste imputable", () => {
  it("⑭ chaque entrée porte un acteur, une action et un horodatage", async () => {
    await rechnungRepository.bestaetigen({
      key: "20.07-26.07|0", nr: "RE-1", betrag: 100, akteur: "LN-Management", baustelle: "Speyer Bf",
    });
    const v = await lnManagementRepository.verlaufListe();
    expect(v.length).toBeGreaterThan(0);
    for (const e of v) {
      expect(e.akteur, "ohne Akteur ist der Eintrag wertlos").toBeTruthy();
      expect(e.aktion).toBeTruthy();
      expect(e.ts).toBeTruthy();
      expect(new Date(e.ts).toString()).not.toBe("Invalid Date");
    }
  });

  it("⑮ le plus récent d'abord — on lit l'histoire à l'envers", async () => {
    await rechnungRepository.bestaetigen({ key: "w|0", nr: "RE-1", betrag: 1, akteur: "A", baustelle: "X" });
    await rechnungRepository.bestaetigen({ key: "w|1", nr: "RE-2", betrag: 2, akteur: "B", baustelle: "Y" });
    const v = await lnManagementRepository.verlaufListe();
    expect(v[0].akteur, "die letzte Handlung steht oben").toBe("B");
  });

  it("⑯ le journal se filtre par domaine", async () => {
    await rechnungRepository.bestaetigen({ key: "w|0", nr: "RE-1", betrag: 1, akteur: "A", baustelle: "X" });
    const ln = await lnManagementRepository.verlaufListe("ln");
    const fremd = await lnManagementRepository.verlaufListe("gibt-es-nicht");
    expect(ln.length).toBeGreaterThan(0);
    expect(fremd).toHaveLength(0);
  });

  it("⑰ une action ANNULÉE laisse elle aussi sa trace (rien ne s'efface)", async () => {
    await rechnungRepository.bestaetigen({ key: "w|0", nr: "RE-1", betrag: 1, akteur: "A", baustelle: "X" });
    await rechnungRepository.aufheben({ key: "w|0", akteur: "A", baustelle: "X", grund: "Zuordnung war falsch" });
    const v = await lnManagementRepository.verlaufListe();
    const aktionen = v.map((e) => e.aktion);
    expect(aktionen.some((a) => /aufgehoben/.test(a)),
      "das Zurücknehmen muss belegbar bleiben").toBe(true);
    expect(v.length).toBeGreaterThanOrEqual(2);
  });
});
