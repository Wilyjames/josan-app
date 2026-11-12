// ============================================================
//  07.11.2026 · T2-n — UNE AUFGABE ATTRIBUÉE DANS TEAM = UNE AUFGABE DU MODULE
//  (v22, v23, le propriétaire). La porte reste `todoFehler` ; seuls les rôles qui ont
//  `todosall` créent l'Aufgabe du module (sinon elle reste dans le chat) ; on
//  attribue à une personne, à une Abteilung (besitzerRolle ∈ KOORD_ROLLEN,
//  « Für meine Abteilung übernehmen ») ou à un Mitarbeiter ; la carte du chat
//  lit son statut DANS le module (une seule source) ; le Mitarbeiter ne lit
//  JAMAIS le mot « Aufgabe ». Rouge sans teamAufgabe.js. Noms INVENTÉS.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  TEAM_AUFGABE_REF, TEAM_ABTEILUNGEN, darfTeamAufgabeAnlegen, teamAufgabeAusNachricht, teamAufgabeKarte,
  fuerAbteilungUebernehmen, maKarte,
} from "../teamAufgabe.js";
import { REF_TABELLEN, refTabelleInfo } from "../aufgabe.js";
import { todoFehler, KOORD_ROLLEN, darfAufgabeMelden } from "../../koordination/logic.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const NACHRICHT = { id: "tm-77", art: "aufgabe", titel: "Schilder BS-014 prüfen", text: "bis Freitag", prioritaet: "kritisch",
  faellig: "2026-11-13T15:00:00.000Z" };
const VON = { vonDrole: "teamleiter", vonName: "Tom Leiter", kanalName: "Dispo" };

describe("T2-n · le catalogue des sources connaît Team", () => {
  it("REF_TABELLEN.team_nachrichten existe, nommée, sans ancre inventée", () => {
    expect(TEAM_AUFGABE_REF).toBe("team_nachrichten");
    expect(refTabelleInfo("team_nachrichten")).toEqual(REF_TABELLEN.team_nachrichten);
    expect(REF_TABELLEN.team_nachrichten.label).toBe("Team-Nachricht");
    expect(REF_TABELLEN.team_nachrichten.anker).toBeNull();
  });
});

describe("T2-n · le droit todosall", () => {
  it("suit DISPO_ALLOW : master, chefin, teamleiter, einsatzleiter oui ; lohn, kraftstoff non", () => {
    for (const d of ["master", "chefin", "teamleiter", "einsatzleiter"]) expect([d, darfTeamAufgabeAnlegen(DISPO_ALLOW[d])]).toEqual([d, true]);
    for (const d of ["lohn", "kraftstoff", "verwaltung"]) expect([d, darfTeamAufgabeAnlegen(DISPO_ALLOW[d])]).toEqual([d, false]);
    expect(darfTeamAufgabeAnlegen(undefined)).toBe(false);
  });
  it("sans le droit, l'Aufgabe reste dans le chat : aucune Aufgabe du module", () => {
    const r = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { person: { kontoId: "k-eva", name: "Eva", drole: "einsatzleiter" } }, ansichten: DISPO_ALLOW.lohn });
    expect(r).toEqual({ todo: null, nurImChat: true, grund: "Ohne Recht « Alle Aufgaben » nur im Chat" });
  });
  it("sans destinataire : seulement dans le chat", () => {
    const r = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: null, ansichten: DISPO_ALLOW.teamleiter });
    expect(r).toMatchObject({ todo: null, nurImChat: true, grund: "Ohne Zuweisung nur im Chat" });
  });
});

describe("T2-n · la naissance passe par todoFehler", () => {
  it("à une personne : porteur nommé, statut zugewiesen, source Team, idempotence par message", () => {
    const { todo } = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { person: { kontoId: "k-eva", name: "Eva Einsatz", drole: "einsatzleiter" } }, ansichten: DISPO_ALLOW.teamleiter });
    expect(todoFehler(todo)).toBeNull();
    expect(todo).toMatchObject({ titel: "Schilder BS-014 prüfen", besitzerRolle: "einsatzleiter", besitzerId: "k-eva", besitzerName: "Eva Einsatz",
      status: "zugewiesen", quelle: "zugewiesen", prioritaet: "kritisch", zugewiesenVon: "teamleiter", gesetztVon: "teamleiter",   // REV-TODO 5 (11.11) : le poseur est un profil, le nom est dans la description
      refTabelle: "team_nachrichten", refId: "tm-77", clientRequestId: "team-aufg-tm-77", deadline: "2026-11-13T15:00:00.000Z" });
    expect(todo.beschreibung).toContain("Aus Team · Dispo");
  });
  it("à une Abteilung : besitzerRolle seule, statut offen jusqu'à « übernehmen »", () => {
    const { todo } = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { abteilung: "lohn" }, ansichten: DISPO_ALLOW.chefin });
    expect(todoFehler(todo)).toBeNull();
    expect(todo).toMatchObject({ besitzerRolle: "lohn", status: "offen" });
    expect(todo.besitzerId).toBeUndefined();
  });
  it("les Abteilungen de v23 sont toutes des rôles du module (KOORD_ROLLEN)", () => {
    expect(TEAM_ABTEILUNGEN).toEqual(["einsatzleiter", "lohn", "kraftstoff", "material", "fuhrpark", "verwaltung", "lnb", "unterkunft"]);
    for (const r of TEAM_ABTEILUNGEN) expect(KOORD_ROLLEN).toContain(r);
  });
  it("une Abteilung hors liste est refusée par la porte, avec son motif", () => {
    expect(() => teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { abteilung: "bauleitung" }, ansichten: DISPO_ALLOW.chefin })).toThrow("Unbekannte Rolle");
  });
  it("un titre vide est refusé par la porte", () => {
    expect(() => teamAufgabeAusNachricht({ ...NACHRICHT, titel: "", text: "" }, { ...VON, an: { abteilung: "lohn" }, ansichten: DISPO_ALLOW.chefin })).toThrow("Titel ist Pflicht");
  });
  it("une priorité hors TODO_PRIO retombe sur « wichtig »", () => {
    const { todo } = teamAufgabeAusNachricht({ ...NACHRICHT, prioritaet: "egal" }, { ...VON, an: { abteilung: "lohn" }, ansichten: DISPO_ALLOW.chefin });
    expect(todo.prioritaet).toBe("wichtig");
  });
});

describe("T2-n fuite · qui clôt une Aufgabe venue de Team", () => {
  it("Abteilung : seule l'Abteilung (et la Leitung) la déclare faite", () => {
    const { todo } = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { abteilung: "lohn" }, ansichten: DISPO_ALLOW.chefin });
    expect(darfAufgabeMelden(todo, "lohn")).toBe(true);
    expect(darfAufgabeMelden(todo, "kraftstoff")).toBe(false);
    expect(darfAufgabeMelden(todo, "chefin")).toBe(true);
  });
  it("personne : son Abteilung est portée (besitzerRolle), une autre Abteilung ne la clôt pas", () => {
    const { todo } = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { person: { kontoId: "k-eva", name: "Eva", drole: "einsatzleiter" } }, ansichten: DISPO_ALLOW.teamleiter });
    expect(darfAufgabeMelden(todo, "lohn")).toBe(false);
  });
  it("Mitarbeiter de chantier : aucune Aufgabe du module (sinon tout rôle pourrait la clore)", () => {
    const r = teamAufgabeAusNachricht(NACHRICHT, { ...VON, an: { ma: { id: "anna-a", name: "Anna" } }, ansichten: DISPO_ALLOW.chefin });
    expect(r).toEqual({ todo: null, nurImChat: true, grund: "An Mitarbeiter vorerst nur im Chat" });
    expect(darfAufgabeMelden({ besitzerId: "ma:anna-a", status: "zugewiesen" }, "kraftstoff")).toBe(true);   // la raison, épinglée
  });
});

describe("T2-n · Für meine Abteilung übernehmen", () => {
  const offen = { id: "A-0001", besitzerRolle: "lohn", status: "offen", refTabelle: "team_nachrichten", refId: "tm-77" };
  it("un membre de l'Abteilung devient porteur, in_arbeit", () => {
    expect(fuerAbteilungUebernehmen(offen, { kontoId: "k-lea", name: "Lea Lohn", drole: "lohn" }))
      .toEqual({ besitzerId: "k-lea", besitzerName: "Lea Lohn", status: "in_arbeit" });
  });
  it("hors de l'Abteilung, ou déjà prise : refus avec motif", () => {
    expect(() => fuerAbteilungUebernehmen(offen, { kontoId: "k-x", name: "X", drole: "kraftstoff" })).toThrow("Nur die Abteilung kann übernehmen");
    expect(() => fuerAbteilungUebernehmen({ ...offen, besitzerId: "k-lea" }, { kontoId: "k-y", name: "Y", drole: "lohn" })).toThrow("Schon übernommen");
    expect(() => fuerAbteilungUebernehmen({ ...offen, status: "erledigt" }, { kontoId: "k-y", name: "Y", drole: "lohn" })).toThrow("Nicht mehr offen");
  });
});

describe("T2-n · une seule source pour le statut", () => {
  it("la carte du chat lit le statut DANS le module ; sans Aufgabe : null", () => {
    const todos = [{ id: "A-0042", refTabelle: "team_nachrichten", refId: "tm-77", status: "in_arbeit" },
      { id: "A-0043", refTabelle: "ln", refId: "tm-77", status: "erledigt" }];
    expect(teamAufgabeKarte(todos, "tm-77")).toEqual({ aufgabeId: "A-0042", status: "in_arbeit", label: "in Bearbeitung", farbe: "blau", fertig: false, text: "In Aufgaben · A-0042" });
    expect(teamAufgabeKarte(todos, "tm-99")).toBeNull();
    expect(teamAufgabeKarte(null, "tm-77")).toBeNull();
    // le module change → la carte change, sans rien écrire dans le chat
    todos[0] = { ...todos[0], status: "geprueft" };
    expect(teamAufgabeKarte(todos, "tm-77")).toMatchObject({ status: "geprueft", fertig: true });
  });
});

describe("T2-n · le Mitarbeiter ne lit JAMAIS « Aufgabe »", () => {
  it("carte MA : « Bitte erledigen », « Von <Absender> · <Chat> », bouton « Erledigt melden »", () => {
    for (const status of ["zugewiesen", "in_arbeit", "unzureichend", "erledigt", "geprueft", "storniert"]) {
      const k = maKarte({ titel: "Schilder prüfen", status, gesetztVon: "Tom Leiter" }, { kanalName: "BS-014" });
      expect(JSON.stringify(k)).not.toMatch(/aufgabe/i);
      expect(k.kopf).toBe("Bitte erledigen");
      expect(k.von).toBe("Von Tom Leiter · BS-014");
    }
    expect(maKarte({ status: "zugewiesen" }).knopf).toBe("Erledigt melden");
    expect(maKarte({ status: "erledigt" }).knopf).toBeNull();
    expect(maKarte({ status: "erledigt" }).stand).toBe("Erledigt gemeldet");
    expect(maKarte({ status: "unzureichend" }).stand).toBe("Bitte nachbessern");
  });
});
