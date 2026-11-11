// ============================================================
//  10.11.2026 · AUDIT 2 (fonction) · F1 — UN ENVOI REJOUÉ GARDE SON ID.
//
//  Constat : dans l'écran Team de la Disposition (KommTeam), un message de
//  GROUPE team (« g:<id> ») et un message 1:1 partaient avec un id NEUF à
//  chaque appui. Réseau qui coupe APRÈS l'écriture (réponse perdue) : l'écran
//  dit « Nicht gesendet », le texte reste, on rappuie — et le serveur, qui est
//  idempotent SUR L'ID, reçoit un second id : deux messages, deux cloches (et
//  deux Aufgaben pour une Aufgabe 1:1, clientRequestId « dm-aufg-<id> »).
//  Ganzes Team (`stabileId`) et Alle (`alleId`) portaient déjà la garde.
//
//  ① le mécanisme, joué sur le magasin de démonstration des groupes (mêmes
//     règles que team_gruppe_senden) : réponse perdue puis rejeu ;
//  ② le câblage de KommTeam : les deux chemins passent par `stabileId`, et
//     l'id n'est relâché qu'APRÈS l'écriture réussie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { stabileId } from "../gruppe.js";
import { _gruppenDemo, _demoZuruecksetzen, neueGruppenNachrichtId } from "../../chat/gruppen.js";

const K = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");

/** Le serveur dont la PREMIÈRE réponse se perd : l'écriture a eu lieu, l'appelant reçoit une erreur réseau. */
function mitVerlorenerAntwort(server) {
  let erste = true;
  return { ...server, senden: async (...a) => { await server.senden(...a); if (erste) { erste = false; throw new Error("Failed to fetch"); } } };
}
const texte = async (g) => (await _gruppenDemo.lesen(g)).nachrichten.filter((n) => n.text === "Abnahme verschoben auf 9 Uhr").length;

describe("audit2 F1 · groupe team et fil 1:1 : un rejeu après réponse perdue n'écrit pas deux fois", () => {
  beforeEach(() => _demoZuruecksetzen());

  it("① AVANT (id neuf à chaque appui) : deux messages ; APRÈS (stabileId) : un seul", async () => {
    const t = "Abnahme verschoben auf 9 Uhr";
    // avant : l'écran appelait neueGruppenNachrichtId() à chaque essai
    let server = mitVerlorenerAntwort(_gruppenDemo);
    await expect(server.senden("demo-g2", neueGruppenNachrichtId(), t, false, null)).rejects.toThrow("Failed to fetch");
    await server.senden("demo-g2", neueGruppenNachrichtId(), t, false, null);
    expect(await texte("demo-g2")).toBe(2);

    // après : l'id suit la rédaction (groupe, texte, drapeau, citation) jusqu'à l'envoi réussi
    _demoZuruecksetzen();
    server = mitVerlorenerAntwort(_gruppenDemo);
    const merker = { id: null, schluessel: null };
    const essai = async () => { await server.senden("demo-g2", stabileId(merker, ["demo-g2", t, false, null], neueGruppenNachrichtId), t, false, null); merker.id = null; };
    await expect(essai()).rejects.toThrow("Failed to fetch");
    expect(merker.id, "l'id survit à l'échec").not.toBeNull();
    await essai();
    expect(await texte("demo-g2")).toBe(1);
    expect(merker.id, "relâché après l'envoi réussi").toBeNull();
    // le même texte, voulu une seconde fois APRÈS un envoi réussi : c'est une autre parole
    await essai();
    expect(await texte("demo-g2")).toBe(2);
  });

  it("① un texte modifié entre deux essais est une autre rédaction (autre id)", () => {
    const merker = { id: null, schluessel: null };
    let n = 0; const neu = () => "id" + (++n);
    const a = stabileId(merker, ["g", "eins", false, null], neu);
    expect(stabileId(merker, ["g", "eins", false, null], neu)).toBe(a);
    expect(stabileId(merker, ["g", "zwei", false, null], neu)).not.toBe(a);
    expect(stabileId(merker, ["h", "zwei", false, null], neu)).toBe("id3");   // un autre groupe aussi
  });

  it("② KommTeam : le groupe team envoie sous stabileId, relâché après l'écriture", () => {
    expect(K).toContain("const gSendeId = useRef({ id: null, schluessel: null });");
    expect(K).toContain("await gruppenServer.senden(gId, stabileId(gSendeId.current, [gId, t, !!best, zitat && zitat.id, !!dringend], neueGruppenNachrichtId), t, !!best && darfBestaetigungVerlangen(");
    expect(K).toMatch(/zitat && zitat\.id \? zitat\.id : null, gruppeDringendOk\(gOffen && gOffen\.id === gId \? gOffen : null\) && !!dringend\); gSendeId\.current\.id = null; await gOeffnen\(gId\);/);   // rev F20-H3 : 6e argument dringend (Verwalter seul)
    // le seul id de groupe frappé à l'appel reste celui du transfert (un geste, sans rejeu)
    expect((K.match(/neueGruppenNachrichtId\(\)/g) || []).length).toBe(1);
    expect(K).toContain("await gruppenServer.senden(zid.slice(2), neueGruppenNachrichtId(), gruppenText(t), false, null);");
  });

  it("② KommTeam : le fil 1:1 envoie sous stabileId (texte, type, échéance, pièce), relâché après l'écriture", () => {
    expect(K).toContain("const dmSendeId = useRef({ id: null, schluessel: null });");
    expect(K).toContain("id: stabileId(dmSendeId.current, [cur, typ, text, due, zeit, !!fuerMich, !!dringend, antworten, verweis && verweis.id, zitat && zitat.id, datei && [datei.name, datei.size, datei.lastModified]], neueId), von: {");
    expect(K).toContain("const r = await dispoNachrichtenRepository.senden({ ...eingabe, dateiId, dateiName }); dmSendeId.current.id = null;");
    // dans onSenden, plus aucun « id: neueId(), von: » (celui du transfert vit dans weiterSenden)
    const onSenden = K.slice(K.indexOf("const onSenden = async ("), K.indexOf("const onAudio = "));
    expect(onSenden).not.toContain("id: neueId(), von:");
    expect(onSenden).not.toContain("neueGruppenNachrichtId()");
  });
});
