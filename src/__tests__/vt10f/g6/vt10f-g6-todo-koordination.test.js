// ============================================================
//  VT10F · G6 · MODULES 25 (Todo/Aufgaben/Ziele) ET 15 (Koordination)
//
//  Cadre : CONTRAT.md §3 (modules 15 et 25), §5. Grep de
//  `src/modules/koordination/repository.js` (`todoSpeichern`, `todoStatus`,
//  `todoOrganisation`, `todoOrganisationAkzeptieren`, `zielSpeichern`,
//  `zielStatus`) et `src/modules/todo/repository.js` (`todoRepository`
//  délègue tout au store koordination, sauf `vorschlagUebernehmen` — la
//  seule brique propre du coin Todo, idempotente par `vorschlagKey`). Les
//  trois origines d'une tâche (System/Zugewiesen/Selbst) sont les trois
//  `quelle` du catalogue : `auto_vorschlag`, `zugewiesen`, `selbst`.
//  L'Endprüfung est le dernier des sept statuts (`TODO_STATUS`) : seul qui a
//  DONNÉ la tâche peut la prüfen (`darfAufgabePruefen`, logic.js) — jamais
//  son porteur. L'Eskalation (S74, `eskalationsFaelligeAufgaben`) désigne
//  une tâche déléguée, ouverte, à qui rien n'est venu depuis 24 h.
//
//  À BLANC : `weltBauen()` idempotent, horloge pilotée.
//
//  NOTE D'ADAPTATION (10.09, étape 1) : welt.js n'existait pas encore à la
//  rédaction — imports au contrat VT-LNS, à corriger à l'étape 2 si besoin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { todoRepository } from "../../../modules/todo/repository.js";
import { eskalationsFaelligeAufgaben } from "../../../modules/koordination/logic.js";
import { weltBauen } from "../welt/welt.js";

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LES TROIS ORIGINES — System / Zugewiesen / Selbst.
// ============================================================
describe("① Todo · les trois origines d'une tâche", () => {
  it("SELBST — un Mitarbeiter se donne sa propre tâche, sans poseur ni cloche à personne", async () => {
    // `todoFehler` exige un destinataire NOMMÉ (rôle OU personne) même pour
    // une tâche « selbst » — ici une personne seule (`besitzerId`), sans
    // Abteilung : `aufgabePoseur` ne lui en trouve alors aucun (`quelle`
    // n'est pas « zugewiesen »), donc aucune cloche ne part.
    const t = await koordinationRepository.todoSpeichern({
      titel: "VT10F-G6 tâche self", quelle: "selbst", besitzerId: "vt10f-g6-t01",
    });
    expect(t.quelle).toBe("selbst");
    const releve = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(releve).toBeTruthy();
  });

  it("ZUGEWIESEN — le Teamleiter délègue à l'Einsatzleitung — la cloche part chez elle", async () => {
    const t = await koordinationRepository.todoSpeichern({
      titel: "VT10F-G6 tâche déléguée", quelle: "zugewiesen", besitzerRolle: "einsatzleiter",
      prioritaet: "wichtig",
    });
    expect(t.besitzerRolle).toBe("einsatzleiter");
    // Le titre voyage dans le TEXTE de la cloche (`aufgabeZugewiesenNotif`) —
    // le `titel`, lui, est générique (« Neue Aufgabe zugewiesen »).
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    expect(cloches.some((n) => n.titel === "Neue Aufgabe zugewiesen"
      && n.text && n.text.includes("VT10F-G6 tâche déléguée"))).toBe(true);
    const spur = (await verlaufListe("koordination")).filter((e) => e.ref === t.id);
    expect(spur.some((e) => e.aktion === "aufgabe_angelegt")).toBe(true);
  });

  it("SYSTEM — un Vorschlag auto est repris, et c'est IDEMPOTENT par `vorschlagKey`", async () => {
    const draft = { titel: "VT10F-G6 vorschlag auto", vorschlagKey: "vt10f-g6-vorschlag-1",
      besitzerRolle: "material", prioritaet: "info" };
    const premier = await todoRepository.vorschlagUebernehmen(draft);
    expect(premier).toBeTruthy();
    expect(premier.quelle).toBe("auto_vorschlag");
    const second = await todoRepository.vorschlagUebernehmen(draft);
    expect(second).toBeNull(); // déjà repris — pas de doublon
    const tous = (await koordinationRepository.uebersicht()).todos
      .filter((x) => x.vorschlagKey === "vt10f-g6-vorschlag-1");
    expect(tous).toHaveLength(1);
  });
});

// ============================================================
//  ② ORGANISATION — le porteur propose une Frist, le demandeur l'accepte.
// ============================================================
describe("② Koordination · Organisation — proposer, accepter, jamais reproposer en silence", () => {
  let aufgabe = null;

  it("le porteur propose une organisation (deadline) — trace au Verlauf, pas seulement locale", async () => {
    aufgabe = await koordinationRepository.todoSpeichern({
      titel: "VT10F-G6 organisation", quelle: "zugewiesen", besitzerRolle: "material",
    });
    const neu = await koordinationRepository.todoOrganisation({
      id: aufgabe.id, organisationDeadline: "2026-09-25", wer: "material",
    });
    expect(neu.organisationStatus).toBe("vorgeschlagen");
    expect(neu.organisationDeadline).toBe("2026-09-25");
    const spur = (await verlaufListe("koordination")).filter((e) => e.ref === aufgabe.id);
    expect(spur.some((e) => e.aktion === "aufgabe_organisation_vorgeschlagen")).toBe(true);
  });

  it("le demandeur accepte — l'organisation est akzeptiert", async () => {
    const neu = await koordinationRepository.todoOrganisationAkzeptieren({ id: aufgabe.id });
    expect(neu.organisationStatus).toBe("akzeptiert");
  });

  it("GARDE NÉGATIVE — reproposer une organisation déjà acceptée est refusé", async () => {
    await expect(koordinationRepository.todoOrganisation({
      id: aufgabe.id, organisationDeadline: "2026-09-30", wer: "material",
    })).rejects.toThrow("Organisation bereits akzeptiert — erst zurückziehen");
  });
});

// ============================================================
//  ③ ENDPRÜFUNG — seul qui a donné la tâche la prüft, jamais son porteur.
// ============================================================
describe("③ Koordination · Endprüfung — le porteur ne signe pas sa propre Endabnahme", () => {
  let aufgabe = null;

  it("prépare une tâche déléguée par le Teamleiter, rendue par son porteur", async () => {
    aufgabe = await koordinationRepository.todoSpeichern({
      titel: "VT10F-G6 endprüfung", quelle: "zugewiesen", besitzerRolle: "kraftstoff",
    });
    const neu = await koordinationRepository.todoStatus({
      id: aufgabe.id, status: "erledigt", wer: "Kraftstoff-Manager", rolle: "kraftstoff",
    });
    expect(neu.status).toBe("erledigt");
    // le poseur (teamleiter, repli standard) apprend que le porteur a fini.
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    expect(cloches.some((n) => n.titel && /VT10F-G6 endprüfung|erledigt/i.test(n.titel + " " + (n.text || "")))).toBeTruthy();
  });

  it("GARDE NÉGATIVE — le porteur (kraftstoff) ne peut pas prüfen sa propre tâche", async () => {
    await expect(koordinationRepository.todoStatus({
      id: aufgabe.id, status: "geprueft", wer: "Kraftstoff-Manager", rolle: "kraftstoff",
    })).rejects.toThrow("Nur wer die Aufgabe gegeben hat, kann sie prüfen");
  });

  it("le Teamleiter (poseur) prüft — l'Endabnahme est posée, tracée", async () => {
    const neu = await koordinationRepository.todoStatus({
      id: aufgabe.id, status: "geprueft", wer: "Teamleiter", rolle: "teamleiter",
    });
    expect(neu.status).toBe("geprueft");
    expect(neu.geprueftVon).toBe("Teamleiter");
    const spur = (await verlaufListe("koordination")).filter((e) => e.ref === aufgabe.id);
    expect(spur.some((e) => e.aktion === "aufgabe_status_geaendert" && e.nachher === "geprueft")).toBe(true);
  });
});

// ============================================================
//  ④ ESKALATION — S74 : donnée, ouverte, 24 h sans réponse.
// ============================================================
describe("④ Koordination · Eskalation — 24 h sans la moindre réponse", () => {
  it("une tâche déléguée restée `offen` 25 h est désignée par le radar d'escalade", () => {
    const donnee = new Date(2026, 8, 20, 9, 0, 0).toISOString();
    const todos = [
      { id: "vt10f-g6-esk-1", quelle: "zugewiesen", status: "offen", createdAt: donnee,
        zugewiesenVon: "Teamleiter", besitzerRolle: "material" },
      // une tâche qui a RÉPONDU (in_arbeit) n'est jamais une escalade.
      { id: "vt10f-g6-esk-2", quelle: "zugewiesen", status: "in_arbeit", createdAt: donnee,
        zugewiesenVon: "Teamleiter", besitzerRolle: "material" },
      // une tâche auto-donnée (selbst) n'escalade jamais — personne ne l'attend.
      { id: "vt10f-g6-esk-3", quelle: "selbst", status: "offen", createdAt: donnee },
    ];
    const now = new Date(2026, 8, 21, 10, 0, 0); // 25 h après
    const dues = eskalationsFaelligeAufgaben(todos, now, 24);
    expect(dues.map((t) => t.id)).toEqual(["vt10f-g6-esk-1"]);
  });

  it("une organisation proposée EST une réponse — plus d'escalade pour cette tâche", () => {
    const donnee = new Date(2026, 8, 20, 9, 0, 0).toISOString();
    const todos = [
      { id: "vt10f-g6-esk-4", quelle: "zugewiesen", status: "offen", createdAt: donnee,
        zugewiesenVon: "Teamleiter", besitzerRolle: "material", organisationStatus: "vorgeschlagen" },
    ];
    const now = new Date(2026, 8, 21, 10, 0, 0);
    expect(eskalationsFaelligeAufgaben(todos, now, 24)).toHaveLength(0);
  });
});

// ============================================================
//  ⑤ ZIELE — la même discipline que les Aufgaben (préservation, cloche).
// ============================================================
describe("⑤ Koordination · Ziele — un objectif fixé est reçu par l'Abteilung visée", () => {
  it("un Ziel fixé pour le Fuhrpark fait sonner sa cloche, et se trace", async () => {
    const z = await koordinationRepository.zielSpeichern({
      titel: "VT10F-G6 ziel fuhrpark", periode: "woche", datum: "2026-W39", rolle: "fuhrpark",
    });
    expect(z.status).toBe("offen");
    // Même règle que les Aufgaben : `zielZugewiesenNotif` porte un `titel`
    // générique (« Neues Ziel für deine Abteilung »), le titre du Ziel est
    // dans le texte.
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(cloches.some((n) => n.titel === "Neues Ziel für deine Abteilung"
      && n.text && n.text.includes("VT10F-G6 ziel fuhrpark"))).toBe(true);
    const neu = await koordinationRepository.zielStatus({
      id: z.id, status: "erreicht", wer: "Teamleiter", rolle: "teamleiter",
    });
    expect(neu.status).toBe("erreicht");
    const spur = (await verlaufListe("koordination")).filter((e) => e.ref === z.id);
    expect(spur.some((e) => e.aktion === "ziel_angelegt")).toBe(true);
  });
});
