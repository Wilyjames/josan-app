// ============================================================
//  09.11.2026 · KOMM-12 · lot ② — répondre à un message précis dans « Alle » et les groupes Team (client).
//   ① la citation proposée (teamZitatVon) : id, nom affiché (jamais d'e-mail), texte ≤ 140 ; rien pour un message retiré ;
//   ② la citation reçue : un cité retiré → « Nachricht zurückgezogen » (weg) ; zitateEinmischen sans carte = inchangé ;
//   ③ les envois : seul l'id du cité part (Alle : team_alle_zitat_senden ; groupe : team_gruppe_zitat_senden) ; sans citation, les RPC d'avant ;
//   ④ Team Dispo : Antworten offert dans Alle (si l'on peut écrire) et les groupes ; la citation va à l'envoi.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { teamZitatVon, teamZitatLesen, zitateEinmischen, ZITAT_WEG } from "../teamZitate.js";

const rpcSpy = vi.fn(async () => ({ data: null, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpcSpy(...a) } }));

describe("KOMM-12 · lot ② · citations d'Alle et des groupes", () => {
  it("① la citation proposée", () => {
    expect(teamZitatVon({ id: "a1", wer: "Tom", text: "Morgen  ab\n6 Uhr" })).toEqual({ id: "a1", name: "Tom", text: "Morgen ab 6 Uhr" });
    expect(teamZitatVon({ id: "a1", wer: "x@y.de", text: "t" }).name).toBe("");
    expect(teamZitatVon({ id: "a1", wer: "Tom", text: null, zurueckgezogen: true })).toBeNull();
    expect(teamZitatVon({ id: "a1", wer: "Tom", text: "z".repeat(300) }).text.length).toBe(140);
  });
  it("② la citation reçue ; mêlée aux messages", () => {
    expect(teamZitatLesen({ id: "a1", name: "Tom", zurueckgezogen: true })).toEqual({ id: "a1", name: "Tom", text: ZITAT_WEG, weg: true });
    const n = [{ id: "a2", text: "ok" }, { id: "a3", text: "x" }];
    expect(zitateEinmischen(n, null)).toBe(n);
    expect(zitateEinmischen(n, { a2: { id: "a1", name: "Tom", text: "Morgen" } })).toEqual([{ id: "a2", text: "ok", zitat: { id: "a1", name: "Tom", text: "Morgen" } }, { id: "a3", text: "x" }]);
  });
  it("③ les envois : l'id du cité seulement", async () => {
    const { _gruppenRpc } = await import("../gruppen.js");
    await _gruppenRpc.senden("g1", "grp_001", "Ich fahre", false, "grp_000");
    expect(rpcSpy).toHaveBeenLastCalledWith("team_gruppe_zitat_senden", { p_gruppe: "g1", p_id: "grp_001", p_text: "Ich fahre", p_zitat: "grp_000", p_bestaetigung: false });
    await _gruppenRpc.senden("g1", "grp_002", "Hallo", false);
    expect(rpcSpy).toHaveBeenLastCalledWith("team_gruppe_senden", { p_gruppe: "g1", p_id: "grp_002", p_text: "Hallo", p_bestaetigung: false });
    const { kommServer } = await import("../../dispoteam/kommServer.js");
    await kommServer.alleSenden("a9", { text: "Verstanden", zitat: "a1" });
    expect(rpcSpy).toHaveBeenLastCalledWith("team_alle_zitat_senden", { p_id: "a9", p_inhalt: { text: "Verstanden" }, p_zitat: "a1" });
    expect(await kommServer.alleZitate({ nurLesen: true })).toBeNull();   // Nur-Ansicht : rien n'est lu
  });
  it("④ Team Dispo : Antworten dans Alle et les groupes ; la citation part à l'envoi", () => {
    const k = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(k).toContain("zitatOk={!nurLesen && (cur === FIX.team || !!kollege || (cur === FIX.alle && alleZ.darfSchreiben) || !!gId)} zitatVon={cur === FIX.alle || gId ? teamZitatVon : zitatBauen}");
    expect(k).toContain("...(zitat && zitat.id ? { zitat: zitat.id } : {})");
    expect(k).toMatch(/zitat && zitat\.id \? zitat\.id : null(\);|, gruppeDringendOk\()/);   // rev-chat : depuis rev-dispoteam 10 (0a7da4798d) la ligne continue par « Dringend » en groupe ; les deux formes, tant que dispoteam n'est pas fondu
    expect(k).toContain("blasen(zitateEinmischen(alleInfo.nachrichten, alleZit)");
    // le menu de la bulle offre « Antworten » selon la MÊME fonction (zitatBauen exige un fromId qu'Alle et les groupes n'ont pas)
    expect(k).toContain("onZitieren && m.roh && !m.zurueckgezogen && zitatVon(m.roh) && <button");
    expect(k).toContain("zitatVon={zitatVon} onRuecknahme=");
    expect(k).toContain("zitateEinmischen(g.nachrichten, gZit && gZit.g === g.id ? gZit.karte : null)");
  });
});

describe("KOMM-12 · lot ② · côté MA (Alle et groupes)", () => {
  it("⑤ Alle (palette) : Antworten, bandeau, citation dans la bulle ; l'envoi cité passe par alleZitatSenden", async () => {
    const a = readFileSync("src/modules/chat/components/AlleMitarbeiterKanal.jsx", "utf8");
    expect(a).toContain('data-anker="alle-antworten"');
    expect(a).toContain('data-anker="alle-zitat-band"');
    expect(a).toContain("const weg = z0 ? { ...server, alleSenden: (id, tx) => server.alleZitatSenden(id, tx, z0) } : server;");
    expect(a).toContain("const kannZitieren = palette && z.darfSchreiben && typeof server.alleZitatSenden === \"function\";");
    const { teamServer } = await import("../teamRechte.js");
    await teamServer.alleZitatSenden("a7", "Danke", "a1");
    expect(rpcSpy).toHaveBeenLastCalledWith("team_alle_zitat_senden", { p_id: "a7", p_inhalt: { text: "Danke" }, p_zitat: "a1" });
  });
  it("⑥ groupe MA : sendenGeste cite par l'id ; sans citation, l'appel d'avant (4 arguments)", async () => {
    const { sendenGeste } = await import("../../maTeamB2/useMaGruppe.js");
    const calls = []; const server = { senden: (...x) => { calls.push(x); }, lesen: async () => ({ id: "g1" }) };
    await sendenGeste({ server, gruppe: { id: "g1", typ: "allgemein" }, entwurfId: "grp_009", text: "Ich fahre", palette: false, zitat: "grp_001" });
    await sendenGeste({ server, gruppe: { id: "g1", typ: "allgemein" }, entwurfId: "grp_010", text: "Hallo", palette: false });
    expect(calls).toEqual([["g1", "grp_009", "Ich fahre", false, "grp_001"], ["g1", "grp_010", "Hallo", false]]);
    const t = readFileSync("src/modules/maTeamB2/TeamGruppe.jsx", "utf8");
    expect(t).toContain('data-anker="team.ma.gruppe.antworten"');
    expect(t).toContain("const kann = !!(onZitat && a.schreiben && onSenden && !nurLesen);");   // Nur-Ansicht, Unterweisung : absent
  });
});
