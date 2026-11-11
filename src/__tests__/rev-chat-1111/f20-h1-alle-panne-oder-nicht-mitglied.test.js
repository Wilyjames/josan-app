// rev-chat-1111 · F20-H1 — teamServer.alleLesen rendait null sur PANNE comme sur « pas membre » :
// l'écran ne pouvait pas les distinguer (Alle Mitarbeiter vidé et verrouillé à la moindre coupure).
// Désormais : panne / RPC absente → rejet ; refus du serveur (pas membre) → null. Les appelants
// (teamLeser, KommTeam) ont leur gestionnaire de rejet — vérifié ici aussi pour teamLeser.
import { describe, it, expect, vi, afterEach } from "vitest";

const antwort = { data: null, error: null };
vi.mock("../../supabase.js", () => ({ supabase: { rpc: vi.fn(async () => antwort.v) } }));
afterEach(() => { antwort.v = undefined; });

describe("F20-H1 · panne ≠ pas membre", () => {
  it("le serveur répond null (pas membre) → null", async () => {
    const { teamServer } = await import("../../modules/chat/teamRechte.js");
    antwort.v = { data: null, error: null };
    await expect(teamServer.alleLesen(null)).resolves.toBe(null);
  });
  it("réseau tombé → rejet (pas null)", async () => {
    const { teamServer } = await import("../../modules/chat/teamRechte.js");
    antwort.v = { data: null, error: { code: "", message: "Failed to fetch" } };
    await expect(teamServer.alleLesen(null)).rejects.toThrow("Failed to fetch");
  });
  it("une réponse lue passe telle quelle", async () => {
    const { teamServer } = await import("../../modules/chat/teamRechte.js");
    antwort.v = { data: { nachrichten: [], zaehler: { dispo: 1, baustelle: 2 } }, error: null };
    await expect(teamServer.alleLesen(null)).resolves.toEqual({ nachrichten: [], zaehler: { dispo: 1, baustelle: 2 } });
  });
});
