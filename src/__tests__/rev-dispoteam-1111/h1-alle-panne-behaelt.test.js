// ============================================================
//  REVUE dispoteam (11.11.2026) · H1 (HORS-PERIMETRE de l'audit, moitié dispoteam ; moitié chat = rev-chat 4 d56afd0b99).
//  KommTeam.jsx:577 lit « Alle Mitarbeiter » par alleLesenBehalten : une PANNE (teamServer.alleLesen rejette, contrat
//  rev-chat 4) laisse le fil affiché ; null (le serveur dit « pas membre ») le vide comme avant. Avant : toute
//  lecture ratée vidait le fil (« Alle Mitarbeiter ist gerade nicht lesbar. ») jusqu'au remontage de l'écran.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { alleLesenBehalten } from "../../modules/dispoteam/komm/kommAnsicht.js";

const faden = { nachrichten: [{ id: "a1", text: "Guten Morgen" }] };

describe("rev dispoteam H1 · Alle Mitarbeiter : une panne ne vide pas le fil", () => {
  it("① panne (rejet) : le fil affiché reste — setzen n'est pas appelé, aucune exception ne sort", async () => {
    const setzen = vi.fn(); const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(alleLesenBehalten(() => Promise.reject(new Error("Failed to fetch")), setzen)).resolves.toBeUndefined();
    expect(setzen).not.toHaveBeenCalled();
    warn.mockRestore();
  });
  it("② une exception synchrone de la lecture est aussi une panne", async () => {
    const setzen = vi.fn(); const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await alleLesenBehalten(() => { throw new Error("offline"); }, setzen);
    expect(setzen).not.toHaveBeenCalled();
    warn.mockRestore();
  });
  it("③ null (pas membre) vide ; une réponse remplace", async () => {
    const setzen = vi.fn();
    await alleLesenBehalten(() => Promise.resolve(null), setzen);
    await alleLesenBehalten(() => Promise.resolve(faden), setzen);
    expect(setzen.mock.calls).toEqual([[null], [faden]]);
  });
});
