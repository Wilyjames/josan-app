// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a ») — CHAT, LES 3 ÉCRITURES MUETTES
//  (senden, alsGelesen, bloeckeVerschieben).
//
//  Écarté au motif « réparation due à l'agent du module ». Rejoué ici par la
//  façade réelle. VERDICT MESURÉ : SAIN — `senden` et `bloeckeVerschieben`
//  écrivent leur ligne ; `alsGelesen` n'en écrit pas, et c'est la décision
//  Q8 (lire n'est pas décider) : elle est PROUVÉE ici, pas déclarée.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

describe("REJEU n°158 · chat", () => {
  it("senden : l'envoi écrit sa ligne — et le TEXTE ne part pas au journal", async () => {
    const geheim = "Treffpunkt morgen 06:00 an der Schranke.";
    const { res, neu } = await gespielt(() => chatRepository.senden(
      "faden-nachspiel", { text: geheim, vonName: "Dorian", vonId: "ma-dorian" }));
    expect(res.msg, "aucun message posé").toBeTruthy();
    expect(neu.length, "l'envoi est passé en silence").toBeGreaterThan(0);
    expect(neu[0].domaene).toBe("chat");
    expect(JSON.stringify(neu), "le journal universel a recopié le message")
      .not.toContain("Schranke");
  });

  it("bloeckeVerschieben : décaler les fils d'une semaine s'écrit", async () => {
    await sSet("state:chatindex", ["b_01-09-07-09-26_b1", "b_01-09-07-09-26_b2"]);
    await sSet(CHAT_KONV_KEY("b_01-09-07-09-26_b1"), { messages: [{ id: "m1", text: "hallo" }] });
    const { res, neu } = await gespielt(() => chatRepository.bloeckeVerschieben("01.09-07.09.26", 1));
    expect(res, "aucun fil déplacé — le banc ne mesure rien").toBe(2);
    expect(neu.length, "le déplacement des fils est passé en silence").toBeGreaterThan(0);
    // et le contenu a bien suivi : la trace parle d'un fait, pas d'une intention
    const ziel = await sGet(CHAT_KONV_KEY("b_01-09-07-09-26_b2"), null);
    expect(ziel.messages[0].id).toBe("m1");
  });

  it("Q8 · alsGelesen ÉCRIT la quittance et n'écrit PAS au Verlauf — mesuré", async () => {
    await chatRepository.senden("faden-nachspiel", { text: "Bis morgen", vonName: "Anna", vonId: "ma-anna" });
    const { neu } = await gespielt(() => chatRepository.alsGelesen("faden-nachspiel", "ma-dorian"));
    const store = await sGet(CHAT_KONV_KEY("faden-nachspiel"), { messages: [] });
    expect(store.messages[0].gelesenVon, "la quittance n'a pas été posée").toContain("ma-dorian");
    expect(neu.length, "une lecture a écrit au Verlauf — Q8 dit le contraire").toBe(0);
  });

  it("un message VIDE n'est pas posé, donc n'écrit aucune ligne", async () => {
    const { res, neu } = await gespielt(() => chatRepository.senden(
      "faden-nachspiel", { text: "   ", vonName: "Anna" }));
    expect(res.leer).toBe(true);
    expect(neu.length).toBe(0);
  });
});
