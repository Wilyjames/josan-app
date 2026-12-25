// ============================================================
//  09.11.2026 · KOMM-12 — répondre à un message précis dans le fil Mitarbeiter ↔ Disposition (Proprietaire : « dans Team, pour
//  les Mitarbeiter et pour la Dispo, on doit pouvoir répondre à un message en particulier »).
//   ① la citation : { id, name, text ≤ 140 } — la Dispo signe (von), le Mitarbeiter est nommé ; rien à citer → null ;
//   ② une citation reçue est bornée, jamais d'e-mail comme nom ;
//   ③ le message envoyé porte la citation (Dispo : maNachricht ; MA : dispoNachricht) — sinon il est EXACTEMENT celui d'avant ;
//   ④ les deux fils proposent « Antworten », montrent le bandeau « Antwort an … » et la citation dans la bulle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { msgZitat, zitatLesen, msgAutor, ZITAT_MAX } from "../msgZitat.js";
import { maNachricht } from "../../dispoteam/komm/maFaeden.js";
import { dispoNachricht } from "../../maTeamB1/dispoFaden.js";

describe("KOMM-12 · répondre à un message précis (fil MA ↔ Dispo)", () => {
  it("① la citation d'un message", () => {
    expect(msgZitat({ id: "m1", from: "dispo", von: "Proprietaire", text: "Bitte bis morgen 12:00" })).toEqual({ id: "m1", name: "Proprietaire", text: "Bitte bis morgen 12:00" });
    expect(msgZitat({ id: "m2", from: "dispo", text: "x" }).name).toBe("Disposition");
    expect(msgZitat({ id: "m3", from: "ma", name: "Timon", text: "Alles  bereit\n für morgen" }, "Linus Tannreich")).toEqual({ id: "m3", name: "Linus Tannreich", text: "Alles bereit für morgen" });
    expect(msgZitat({ id: "m4", from: "ma", text: "" })).toBeNull();
    expect(msgZitat({ from: "ma", text: "ohne id" })).toBeNull();
    const lang = msgZitat({ id: "m5", from: "ma", text: "a".repeat(400) });
    expect(lang.text.length).toBe(ZITAT_MAX);
    expect(lang.text.endsWith("…")).toBe(true);
    expect(msgAutor({ from: "ma", name: "Fabian" })).toBe("Fabian");
  });
  it("② une citation reçue est bornée et sans e-mail", () => {
    expect(zitatLesen({ id: "m1", name: "a@b.de", text: "hallo" })).toEqual({ id: "m1", name: "", text: "hallo" });
    expect(zitatLesen({ id: "m1", text: "" })).toBeNull();
    expect(zitatLesen(null)).toBeNull();
    expect(zitatLesen({ id: "m1", name: "X", text: "b".repeat(300) }).text.length).toBe(ZITAT_MAX);
  });
  it("③ le message envoyé porte la citation ; sans citation, il est celui d'avant", () => {
    const ma = { id: "ma-13", name: "Linus Tannreich" }; const z = { id: "m1", name: "Linus Tannreich", text: "Alles bereit" };
    const jetzt = new Date("2026-11-09T18:00:00Z");
    expect(maNachricht({ ma, text: "Danke", topic: "allgemein", von: "Proprietaire", id: "n1", jetzt, zitat: z }).zitat).toEqual(z);
    expect(maNachricht({ ma, text: "Danke", topic: "allgemein", von: "Proprietaire", id: "n1", jetzt })).toEqual({ id: "n1", maId: "ma-13", name: "Linus Tannreich", from: "dispo", von: "Proprietaire", topic: "allgemein", text: "Danke", ts: "2026-11-09T18:00:00.000Z", rd: true, rm: false });
    const n = dispoNachricht({ me: { id: "ma-13" }, name: "Linus Tannreich", text: "Mache ich", zitat: { id: "d1", name: "Disposition", text: "Bitte" } });
    expect(n.zitat).toEqual({ id: "d1", name: "Disposition", text: "Bitte" });
    expect("zitat" in dispoNachricht({ me: { id: "ma-13" }, name: "Linus Tannreich", text: "Mache ich" })).toBe(false);
  });
  it("④ les deux fils : « Antworten », bandeau « Antwort an … », citation dans la bulle (qui ramène au message cité)", () => {
    const d = readFileSync("src/modules/dispoteam/komm/MaFaden.jsx", "utf8");
    expect(d).toContain("const m = maNachricht({ ma, text: t, topic, von, id: uid(), zitat, anhang });");
    expect(d).toContain('data-anker="team.ma.antworten"');
    expect(d).toContain('data-anker="team.ma.zitat.band"');
    expect(d).toMatch(/zuZitat\(box\.current, z\.id\); \}\} data-anker="team\.ma\.zitat"/);
    expect(d).toMatch(/\{kann && msgZitat\(m, ma\.name\) && <button/);   // Nur-Ansicht : absent, jamais grisé
    const m = readFileSync("src/modules/maTeamB1/DispoFaden.jsx", "utf8");
    expect(m).toContain("const n = dispoNachricht({ me, name, topic, text: txt, zitat });");
    expect(m).toContain('data-anker="ma-team-b1.dispo-antworten"');
    expect(m).toContain('data-anker="ma-team-b1.dispo-zitat-band"');
    expect(m).toMatch(/\{!nurLesen && setMsgs && !\(ed && ed\.id === m\.id\) && msgZitat\(m, name\) && <button/);
  });
});
