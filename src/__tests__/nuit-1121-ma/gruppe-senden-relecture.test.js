// 21.11.2026 · nuit 1121 · M8.ma — Team › Gruppe (maTeamB2) : le Mitarbeiter écrit dans un groupe. `sendenGeste` envoie
//  (team_gruppe_senden), PUIS relit le groupe. Si la relecture tombe (réseau coupé juste après l'envoi), l'exception
//  remontait à l'écran : « Senden fehlgeschlagen. Bitte erneut versuchen. », le texte restait dans la saisie — alors
//  que le message EST parti et que la Disposition le lit. Même famille que FAUTE-A2-modules-10 (13.11), corrigée
//  pour « Gelesen & verstanden » (bestaetigenGeste) et pas pour l'envoi.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { sendenGeste } from "../../modules/maTeamB2/useMaGruppe.js";
import * as gruppe from "../../modules/maTeamB2/useMaGruppe.js";

const G = { id: "g1", typ: "allgemein", nachrichten: [] };

describe("nuit 1121 · Gruppe — un message PARTI n'est pas dit « fehlgeschlagen » parce que la relecture manque", () => {
  it("ROUGE sur la base : envoi posé, relecture en panne → ok, sans vue, avec le mot juste", async () => {
    const server = { senden: vi.fn(async () => ({})), lesen: vi.fn(async () => { throw new Error("Failed to fetch"); }) };
    const r = await sendenGeste({ server, gruppe: G, entwurfId: "g_x", text: " Hallo ", palette: false });
    expect(server.senden).toHaveBeenCalledWith("g1", "g_x", "Hallo", false);
    expect(r).toEqual({ ok: true, gruppe: null, grund: gruppe.GESENDET_OHNE_ANSICHT });
    expect(gruppe.GESENDET_OHNE_ANSICHT).toBe("Gesendet — Ansicht nicht aktualisiert. Bitte später neu laden.");
  });
  it("témoins : un envoi REFUSÉ lève toujours (l'écran dit « Senden fehlgeschlagen », le texte reste) ; relecture réussie → la vue", async () => {
    const refus = { senden: vi.fn(async () => { throw new Error("42501"); }), lesen: vi.fn() };
    await expect(sendenGeste({ server: refus, gruppe: G, entwurfId: "g_x", text: "Hallo", palette: false })).rejects.toThrow("42501");
    expect(refus.lesen).not.toHaveBeenCalled();
    const gut = { senden: vi.fn(async () => ({})), lesen: vi.fn(async () => ({ id: "g1", relu: true })) };
    expect(await sendenGeste({ server: gut, gruppe: G, entwurfId: "g_x", text: "Hallo", palette: false })).toEqual({ ok: true, gruppe: { id: "g1", relu: true } });
  });
  it("le hook ne remplace pas la vue par « rien », et l'écran dit le mot", () => {
    const hook = readFileSync(new URL("../../modules/maTeamB2/useMaGruppe.js", import.meta.url), "utf8");
    const schirm = readFileSync(new URL("../../modules/maTeamB2/MaTeamUnterSchirm.jsx", import.meta.url), "utf8");
    expect(hook).toContain("if (r.ok && r.gruppe) { setStand({ id: gruppeId, gruppe: r.gruppe, fehler: null }); if (zitat) zitateLaden(); }");
    expect(schirm).toContain("setZitat(null); setGrund(r.grund || null); }");
  });
});
