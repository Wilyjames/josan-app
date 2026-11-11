// rev-chat-1111 · R2 — « zurückziehen » dans Alle Mitarbeiter : un échec (réseau, refus) était avalé
// (teamServer.alleZurueckziehen rendait null) : le message restait, sans un mot ; KommTeam, qui attend un
// rejet pour dire « Nicht gelöscht », ne le disait jamais. Désormais la porte lève et l'écran le dit.
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, mitAnker } from "../mod-chat-1111/_mini.js";

const antwort = {};
vi.mock("../../supabase.js", () => ({ supabase: { rpc: vi.fn(async () => antwort.v) } }));
afterEach(() => { vi.doUnmock("react"); });

const ANTWORT = { nachrichten: [{ id: "a1", ts: "2026-11-07T08:00:00Z", wer: "Ich", seite: "baustelle", mein: true, text: "Bin unterwegs", zurueckgezogen: false, gelesen: true }], zaehler: { dispo: 1, baustelle: 3 } };

describe("R2 · zurückziehen : l'échec se dit", () => {
  it("la porte lève sur une erreur du serveur, rend true/false sinon", async () => {
    const { teamServer } = await import("../../modules/chat/teamRechte.js");
    antwort.v = { data: null, error: { code: "", message: "Failed to fetch" } };
    await expect(teamServer.alleZurueckziehen("a1")).rejects.toThrow("Failed to fetch");
    antwort.v = { data: true, error: null };
    await expect(teamServer.alleZurueckziehen("a1")).resolves.toBe(true);
  });
  it("l'écran dit l'échec et ne relit pas", async () => {
    vi.resetModules();
    const mini = miniReact(); reactErsetzen(mini);
    const { default: Kanal } = await import("../../modules/chat/components/AlleMitarbeiterKanal.jsx");
    const toast = vi.fn();
    const server = { alleLesen: vi.fn(async () => ANTWORT), alleGelesen: vi.fn(), alleZurueckziehen: vi.fn(async () => { throw new Error("offline"); }) };
    const rendern = () => { mini.start(); return Kanal({ server, anfang: ANTWORT, toast }); };
    await mitAnker(rendern(), "alle-zurueckziehen").props.onClick();
    await Promise.resolve();
    expect(toast).toHaveBeenCalledWith("Das hat nicht geklappt — bitte erneut versuchen.", "err");
    expect(server.alleLesen).not.toHaveBeenCalled();
  });
});
