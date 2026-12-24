// JUMEAU-2 (24.12.2026) : la porte du retour dans le chat d'équipe, côté app. Tout est INVENTÉ.
import { describe, it, expect, vi } from "vitest";
import { kommRueckweg, KOMM_ARTEN } from "../../modules/chat/rueckweg1224.js";
import { rueckMoeglich } from "../../lib/vernetzung/gesten.js";
import { KOMM_REPRISE } from "../../lib/vernetzung/wirkung/kommReprise.js";
const fehler = (code, m) => Object.assign(new Error(m || "x"), { code });

describe("kommRueckweg", () => {
  it("le numéro du serveur est gardé ; déjà fait = null = pas de bouton", async () => {
    const alt = vi.fn(), rpc = vi.fn().mockResolvedValueOnce("nr").mockResolvedValueOnce(null);
    expect(await kommRueckweg.mit("alle_geloescht", "n1", alt, { rpc })).toBe("nr"); expect(rpc).toHaveBeenCalledWith("komm_mit_rueckweg", { p_art: "alle_geloescht", p_objekt: "n1", p_text: null });
    expect(await kommRueckweg.mit("alle_geloescht", "n1", alt, { rpc })).toBeNull(); expect(alt).not.toHaveBeenCalled();
    const g = KOMM_REPRISE["km.dispoteam.alleMitarbeiter.alleNachrichtLoeschen"];
    expect([rueckMoeglich(g, { ergebnis: { wieder: "nr" } }), rueckMoeglich(g, { ergebnis: { id: "n1" } })]).toEqual([true, false]);
  });
  it("serveur sans la migration : l'ancienne porte, une fois, sans promesse ; un refus reste un refus et n'essaie rien d'autre", async () => {
    const alt = vi.fn(); expect(await kommRueckweg.mit("gruppe_verlassen", "g", alt, { rpc: async () => { throw fehler("PGRST202"); } })).toBeNull(); expect(alt).toHaveBeenCalledTimes(1);
    await expect(kommRueckweg.mit("gruppe_verlassen", "g", alt, { rpc: async () => { throw fehler("42501"); } })).rejects.toMatchObject({ code: "42501" }); expect(alt).toHaveBeenCalledTimes(1);
    await expect(kommRueckweg.mit("quatsch", "g", alt)).rejects.toThrow(); await expect(kommRueckweg.mit("alle_erledigt", "", alt)).rejects.toThrow("Kennung fehlt");
  });
  it("« Inzwischen geändert » se lit à l'écran ; une panne non ; la Gruppe reste si la note échoue", async () => {
    await expect(kommRueckweg.zurueck("nr", { rpc: async () => { throw fehler("PT409", "Inzwischen geändert: nichts zurückgenommen."); } })).rejects.toMatchObject({ sagbar: true, message: "Inzwischen geändert: nichts zurückgenommen." });
    const e = await kommRueckweg.zurueck("nr", { rpc: async () => { throw fehler("08006"); } }).catch((x) => x); expect(e.sagbar).toBeUndefined();
    expect(await kommRueckweg.gruppeAngelegt("g", { rpc: async () => { throw fehler("08006"); } })).toBeNull(); expect(KOMM_ARTEN).toHaveLength(9);
  });
});
