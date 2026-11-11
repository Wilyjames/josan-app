// ============================================================
//  MOD-NOTATION 1111 · ③ — RETIRER UNE DÉCISION REDEMANDAIT SA VERSION À QUI
//  L'AVAIT DÉJÀ DONNÉE.
//
//  Le n°204 repose la cloche « Stellungnahme erbeten — bitte schildere
//  kurz … » quand la question se rouvre. Depuis S65 la réponse vit DANS
//  l'affaire : l'homme qui a répondu recevait quand même la demande, et son
//  écran (MaStellungnahme) ne lui offre plus aucun champ — une cloche
//  « wichtig » qu'il ne peut ni satisfaire ni classer.
//  Monde inventé, magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
const journal = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); journal.push(["sende", m.id]); return m; },
    async zurueckziehen(id) { meldungen.delete(id); journal.push(["zurueck", id]); return { id }; },
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");

const BITTE = (st, ma) => "stellungnahme:" + st + ":" + ma;
const ISSUE = (st, ma) => "stellungnahme-entschieden:" + st + ":" + ma;
const affaire = () => notationRepository.stellungnahmeSpeichern({
  baustelle: "Gleis 4", betreff: "Vorfall", verursacher: ["m1", "m2"], erstelltVon: "einsatzleiter" });
const entscheiden = (id, ma, entscheidung, begruendung) => notationRepository.schuldEntscheiden({
  id, mitarbeiterId: ma, entscheidung, begruendung, entschiedenVon: "einsatzleiter" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  meldungen.clear(); journal.length = 0;
});

describe("mod-notation 1111 ③ · rouvrir la question ne redemande que ce qui manque", () => {
  it("celui qui a DÉJÀ répondu ne reçoit pas de nouvelle demande", async () => {
    const s = await affaire();
    await notationRepository.stellungnahmeAntworten({ id: s.id, mitarbeiterId: "m1", text: "Der Zug fiel aus." });
    await entscheiden(s.id, "m1", "verschuldet", "Kein Anruf");
    await entscheiden(s.id, "m1", "offen", "Neue Lage");
    expect(meldungen.has(ISSUE(s.id, "m1")), "l'issue annoncée repart (n°204)").toBe(false);
    expect(meldungen.has(BITTE(s.id, "m1")), "sa version est au dossier : rien à réclamer").toBe(false);
    const { stellungnahmen } = await notationRepository.uebersicht();
    expect(stellungnahmen[0].antworten.m1.text, "et elle y reste").toBe("Der Zug fiel aus.");
  });

  it("celui qui n'a PAS répondu est de nouveau interrogé (n°204 inchangé)", async () => {
    const s = await affaire();
    await entscheiden(s.id, "m2", "verschuldet", "Kein Anruf");
    expect(meldungen.has(BITTE(s.id, "m2"))).toBe(false);
    await entscheiden(s.id, "m2", "offen", "Neue Lage");
    expect(meldungen.has(BITTE(s.id, "m2")), "la question rouverte se repose").toBe(true);
  });
});
