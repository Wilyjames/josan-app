// Tests du repository koordination (backend kv sur la mémoire — même code
// que la démo/recette) : CRUD todos (3 sources), cycle Organisation
// (vorgeschlagen → akzeptiert), statuts, ziele, berichte, et cohérence du
// seed démo (3 sources présentes, objectifs atteint/manqué/ouvert, rapports).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  koordinationRepository, koordinationBackend, seedeDemoKoordination, KOORD_KEY,
} from "../repository.js";
import { ueberwachung, todoZusammenfassung, zielFortschritt } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("sélection de backend", () => {
  it("démo → kv", () => {
    expect(koordinationBackend()).toBe("kv");
  });
});

describe("todos — CRUD & validation", () => {
  it("refuse une tâche sans titre", async () => {
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "lohn" }))
      .rejects.toThrow(/Titel/);
  });
  it("crée une tâche selbst puis la liste", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "Bestand prüfen", quelle: "selbst",
    });
    expect(t.id).toBeTruthy();
    expect(t.status).toBe("offen");
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos).toHaveLength(1);
    expect(todos[0].titel).toBe("Bestand prüfen");
  });
  it("édite une tâche existante (même id)", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    const u = await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "lohn", titel: "B" });
    expect(u.id).toBe(t.id);
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos).toHaveLength(1);
    expect(todos[0].titel).toBe("B");
  });
  it("todoStatus erledigt renseigne erledigtAm", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    const e = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    expect(e.status).toBe("erledigt");
    expect(e.erledigtAm).toBeTruthy();
  });
  it("todoLoeschen retire la tâche", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos).toHaveLength(0);
  });
});

describe("Bloc 26 — Aufgabenverwaltung", () => {
  it("refuse un statut inconnu", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "fertig" }))
      .rejects.toThrow(/Unbekannter Status/);
  });
  it("chaque changement de statut alimente l'HISTORIQUE (von → nach, wer, ts)", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    await koordinationRepository.todoStatus({ id: t.id, status: "zugewiesen", wer: "teamleiter" });
    // 29.09.2026 — D2 (concept update 8) : un blocage porte son MOTIF. La
    // porte l'exige désormais, comme `unzureichend` exige le sien depuis le
    // 04.09 — ce banc le NOMME au lieu de l'omettre ; il ne mesure rien de
    // moins qu'avant, il mesure une règle de plus.
    await koordinationRepository.todoStatus({ id: t.id, status: "blockiert", wer: "lohn",
      blockGrund: "Das Material ist nicht da." });
    const e = await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit" });
    expect(e.statusVerlauf).toHaveLength(3);
    expect(e.statusVerlauf[0]).toMatchObject({ von: "offen", nach: "zugewiesen", wer: "teamleiter" });
    expect(e.statusVerlauf[1]).toMatchObject({ von: "zugewiesen", nach: "blockiert", wer: "lohn" });
    expect(e.statusVerlauf[2].wer).toBeNull();
    expect(e.statusVerlauf[2].ts).toBeTruthy();
  });
  it("VALIDATION FINALE : geprüft porte son prüfer et sa date", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    const g = await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", wer: "teamleiter" });
    expect(g.status).toBe("geprueft");
    expect(g.geprueftVon).toBe("teamleiter");
    expect(g.geprueftAm).toBeTruthy();
  });
  it("sous-tâches normalisées (id, titre net, erledigt booléen)", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A",
      unteraufgaben: [{ titel: "  Zählen  " }, { titel: "" }, { titel: "Melden", erledigt: 1 }],
    });
    expect(t.unteraufgaben).toHaveLength(2); // la vide est écartée
    expect(t.unteraufgaben[0]).toMatchObject({ titel: "Zählen", erledigt: false });
    expect(t.unteraufgaben[0].id).toBeTruthy();
    expect(t.unteraufgaben[1]).toMatchObject({ titel: "Melden", erledigt: true });
  });
  it("édition sans les champs Bloc 26 → collaborateurs, sous-tâches, pièces jointes et responsable PRÉSERVÉS", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "A", besitzerName: "Anna",
      mitwirkende: [{ name: "Bogdan" }], unteraufgaben: [{ titel: "U1" }],
      dateien: [{ dateiId: "d-1", name: "plan.pdf" }],
    });
    const u = await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "material", titel: "B" });
    expect(u.besitzerName).toBe("Anna");
    expect(u.mitwirkende).toEqual([{ name: "Bogdan" }]);
    expect(u.unteraufgaben.map((x) => x.titel)).toEqual(["U1"]);
    expect(u.dateien).toEqual([{ dateiId: "d-1", name: "plan.pdf" }]);
  });
  it("commentaires : le fil nachrichten accepte les entrées et les garde", async () => {
    const t = await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "A" });
    await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "Stand?" });
    const n = await koordinationRepository.todoNachricht({ id: t.id, von: "lohn", text: "Läuft." });
    expect(n.nachrichten).toHaveLength(2);
    expect(n.nachrichten[1]).toMatchObject({ von: "lohn", text: "Läuft." });
  });
});

describe("cycle Organisation (Wortlaut 18.07)", () => {
  it("vorgeschlagen puis akzeptiert", async () => {
    const t = await koordinationRepository.todoSpeichern({
      // 30.10.2026 · QCM K23.9 — Termin Pflicht pour une tâche confiée ailleurs.
      besitzerRolle: "fuhrpark", titel: "Sprinter holen", quelle: "zugewiesen", zugewiesenVon: "teamleiter",
      deadline: "2026-07-20T00:00:00.000Z",
    });
    const v = await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-07-25T00:00:00Z" });
    expect(v.organisationStatus).toBe("vorgeschlagen");
    expect(v.status).toBe("in_arbeit"); // offen → in_arbeit à la proposition
    const a = await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(a.organisationStatus).toBe("akzeptiert");
  });
});

describe("ziele", () => {
  it("crée, change de statut, supprime", async () => {
    const z = await koordinationRepository.zielSpeichern({ periode: "tag", datum: "2026-07-18", titel: "Ziel A" });
    expect(z.status).toBe("offen");
    const e = await koordinationRepository.zielStatus({ id: z.id, status: "erreicht" });
    expect(e.status).toBe("erreicht");
    await koordinationRepository.zielLoeschen(z.id, "Ziel ist hinfaellig");
    const { ziele } = await koordinationRepository.uebersicht();
    expect(ziele).toHaveLength(0);
  });
  it("refuse une période invalide", async () => {
    await expect(koordinationRepository.zielSpeichern({ periode: "monat", datum: "2026-07-18", titel: "X" }))
      .rejects.toThrow(/Periode/);
  });
});

describe("berichte", () => {
  it("crée un rapport puis le supprime", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "kraftstoff", titel: "Woche" });
    const { berichte } = await koordinationRepository.uebersicht();
    expect(berichte).toHaveLength(1);
    await koordinationRepository.berichtLoeschen(b.id, "Bericht doppelt abgelegt");
    const nach = await koordinationRepository.uebersicht();
    expect(nach.berichte).toHaveLength(0);
  });
});

describe("seed démo", () => {
  beforeEach(() => seedeDemoKoordination(new Date("2026-07-18T09:00:00")));

  it("écrit le sidecar avec les 3 collections", () => {
    const S = MEM[KOORD_KEY];
    expect(S.todos.length).toBeGreaterThanOrEqual(7);
    expect(S.ziele.length).toBeGreaterThanOrEqual(4);
    expect(S.berichte.length).toBeGreaterThanOrEqual(4);
  });
  it("les 3 sources de tâches sont présentes", () => {
    const quellen = new Set(MEM[KOORD_KEY].todos.map((t) => t.quelle));
    expect(quellen).toContain("auto_vorschlag");
    expect(quellen).toContain("zugewiesen");
    expect(quellen).toContain("selbst");
  });
  it("überwachung expose les tâches assignées avec organisation", () => {
    const u = ueberwachung(MEM[KOORD_KEY].todos, new Date("2026-07-18T09:00:00"));
    expect(u.length).toBeGreaterThanOrEqual(3);
    expect(u.some((t) => t.organisationStatus === "vorgeschlagen")).toBe(true);
  });
  it("objectifs : au moins un atteint, un manqué, un ouvert", () => {
    const st = new Set(MEM[KOORD_KEY].ziele.map((z) => z.status));
    expect(st).toContain("erreicht");
    expect(st).toContain("verfehlt");
    expect(st).toContain("offen");
    const p = zielFortschritt(MEM[KOORD_KEY].ziele);
    expect(p.quote).not.toBeNull();
  });
  it("todoZusammenfassung du seed a une tâche kritisch überfällig", () => {
    const z = todoZusammenfassung(MEM[KOORD_KEY].todos, new Date("2026-07-18T09:00:00"));
    expect(z.ueberfaellig).toBeGreaterThanOrEqual(1);
    expect(z.kritisch).toBeGreaterThanOrEqual(1);
  });
});
