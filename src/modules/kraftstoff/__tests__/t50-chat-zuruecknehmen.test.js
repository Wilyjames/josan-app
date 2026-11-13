// T50 voie (i) (13.11.2026) — l'auteur retire SON message du fil d'un Tankbeleg, sous interrupteur AUS.
// Rouge sans le correctif (la porte n'existe pas : `chatZuruecknehmen is not a function`), vert avec.
import { describe, it, expect, beforeEach, vi } from "vitest";
const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, seedeDemoKraftstoff, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { CHAT_ZURUECKNEHMEN_SCHALTER, darfChatZuruecknehmen } from "../chatZuruecknehmen.js";

const TX = "kft-demo-6";
async function maIdDuFil() {
  const S = MEM[FUELREQ_KEY] || {};
  const tx = (S.transaktionen || []).find((t) => t.id === TX);
  const a = tx && (S.anfragen || []).find((x) => x.id === tx.anfrageId);
  return a && a.maId;
}
async function senden(von, name, text) { return kraftstoffRepository.chatSenden({ transaktionId: TX, von, name, text }); }

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); _resetDemo(); seedeDemoKraftstoff([]);
});

describe("T50 · kraftstoffRepository.chatZuruecknehmen", () => {
  it("AUS (défaut) : la porte refuse, le message reste tel quel — l'app d'aujourd'hui", async () => {
    const m = await senden("kraftstoff", "Leo", "Beleg unscharf");
    await expect(kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "kraftstoff", grund: "Tippfehler" }))
      .rejects.toThrow(/noch nicht eingeschaltet/);
    expect(MEM[FUELREQ_KEY].chats.find((c) => c.id === m.id).zurueckgenommen).toBeUndefined();
  });

  it("EIN : l'auteur (Kraftstoff) retire son message ; rien n'est effacé, la marque porte qui, quand, pourquoi", async () => {
    karte[CHAT_ZURUECKNEHMEN_SCHALTER] = "an";
    const m = await senden("kraftstoff", "Leo", "Beleg unscharf");
    const r = await kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "kraftstoff", name: "Leo", grund: "Falscher Faden" });
    expect(r.zurueckgenommen).toMatchObject({ von: "Leo", grund: "Falscher Faden" });
    const chats = MEM[FUELREQ_KEY].chats.filter((c) => c.transaktionId === TX);
    expect(chats).toHaveLength(1);
    expect(chats[0].text).toBe("Beleg unscharf");
    expect(chats[0].zurueckgenommen.grund).toBe("Falscher Faden");
  });

  it("EIN : l'autre côté ne peut pas retirer (Mitarbeiter sur un message du Kraftstoff, et l'inverse)", async () => {
    karte[CHAT_ZURUECKNEHMEN_SCHALTER] = "an";
    const maId = await maIdDuFil();
    const k = await senden("kraftstoff", "Leo", "Bitte neu");
    await expect(kraftstoffRepository.chatZuruecknehmen({ id: k.id, von: "ma", maId, grund: "x" })).rejects.toThrow(/geschrieben hat/);
    const m = await senden("ma", "Ich", "Kommt heute");
    await expect(kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "kraftstoff", grund: "x" })).rejects.toThrow(/geschrieben hat/);
    await expect(kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "ma", maId: "jemand-anders", grund: "x" })).rejects.toThrow(/geschrieben hat/);
    const r = await kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "ma", maId, name: "Ich", grund: "Doppelt" });
    expect(r.zurueckgenommen.grund).toBe("Doppelt");
  });

  it("EIN : motif obligatoire ; message inconnu refusé ; deuxième retrait = rendu tel quel (idempotent)", async () => {
    karte[CHAT_ZURUECKNEHMEN_SCHALTER] = "an";
    const m = await senden("kraftstoff", "Leo", "Text");
    await expect(kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "kraftstoff", grund: "  " })).rejects.toThrow(/Grund ist Pflicht/);
    await expect(kraftstoffRepository.chatZuruecknehmen({ id: "gibtsnicht", von: "kraftstoff", grund: "x" })).rejects.toThrow(/nicht gefunden/);
    const a = await kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "kraftstoff", grund: "eins" });
    const b = await kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "kraftstoff", grund: "zwei" });
    expect(b.zurueckgenommen.grund).toBe("eins");
    expect(a.zurueckgenommen.am).toBe(b.zurueckgenommen.am);
  });

  it("la règle des 30 minutes (même délai que le chat de la maison)", () => {
    const t0 = Date.parse("2026-11-13T10:00:00Z");
    const msg = { von: "kraftstoff", createdAt: "2026-11-13T10:00:00Z" };
    expect(darfChatZuruecknehmen(msg, { von: "kraftstoff" }, t0 + 29 * 60000)).toBe(true);
    expect(darfChatZuruecknehmen(msg, { von: "kraftstoff" }, t0 + 31 * 60000)).toBe(false);
    expect(darfChatZuruecknehmen({ ...msg, zurueckgenommen: {} }, { von: "kraftstoff" }, t0)).toBe(false);
  });
});
