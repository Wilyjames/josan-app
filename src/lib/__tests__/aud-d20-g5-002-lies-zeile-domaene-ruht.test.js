// ============================================================
//  04.11.2026 · AUD-D20-G5-002 (Business-Audit, lot d20-ma) — LA PORTE DES
//  LIGNES QUI REFUSE UN DOMAINE N'EST PLUS DEMANDÉE À CHAQUE CLEF.
//
//  Relevé staging (m09, premier ouvert du Chat) : 26× kv_zeilen_lesen, chacun
//  suivi de sa lecture du blob — la porte répondait « nicht_angemeldet » (le
//  domaine chat n'est pas annoncé, migration 20261101570000 l.217) pour
//  chaque clef `chat:konv:…`, l'une après l'autre. « nicht_angemeldet » et
//  « aus » sont des réponses de DOMAINE, pas de clef : le domaine se repose
//  RUHE_MS, puis la porte est redemandée. « fehlt », « form », « verweigert »,
//  « abweichung » restent des réponses de clef (la clef suivante est demandée).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const F = vi.hoisted(() => ({ karte: {} }));
vi.mock("../../data/backendFlag.js", () => ({ liesZeile: () => true, schalterAn: () => false, readFromKarte: () => F.karte }));

afterEach(() => { vi.useRealTimers(); F.karte = {}; });

function speicherMit(antwort) {
  const z = { tuer: 0, blob: 0 };
  const speicher = {
    async get(k) { z.blob++; return { value: JSON.stringify({ messages: [{ id: k }] }), version: 1, da: true }; },
    async getViele(keys) { z.blob++; return Object.fromEntries(keys.map((k) => [k, { value: "{}", version: 1, da: true }])); },
  };
  const rpc = async (_n, { p_keys }) => { z.tuer++; return { data: p_keys.map((key) => ({ key, quelle: "blob", grund: antwort })), error: null }; };
  return { z, speicher, rpc };
}

describe("AUD-D20-G5-002 · lib/liesZeile.js — le refus de domaine se retient", () => {
  it("nicht_angemeldet : dix clefs chat, UNE question à la porte, dix lectures du blob, mêmes valeurs", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("nicht_angemeldet");
    zeilenLesenUmhuellen(speicher, { rpc });
    for (let i = 0; i < 10; i++) {
      const r = await speicher.get("chat:konv:s-" + i, true, {});
      expect(JSON.parse(r.value).messages[0].id).toBe("chat:konv:s-" + i);
    }
    expect(z.tuer).toBe(1);
    expect(z.blob).toBe(10);
  });

  it("le domaine se repose RUHE_MS, puis la porte est redemandée", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-04T08:00:00Z") });
    const { zeilenLesenUmhuellen, LIES_ZEILE_RUHE_MS } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("aus");
    zeilenLesenUmhuellen(speicher, { rpc });
    await speicher.get("chat:konv:a", true, {});
    await speicher.get("chat:konv:b", true, {});
    expect(z.tuer).toBe(1);
    vi.setSystemTime(Date.now() + LIES_ZEILE_RUHE_MS + 1);
    await speicher.get("chat:konv:c", true, {});
    expect(z.tuer).toBe(2);
  });

  it("une réponse de CLEF (fehlt) ne fait pas reposer le domaine", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("fehlt");
    zeilenLesenUmhuellen(speicher, { rpc });
    await speicher.get("chat:konv:a", true, {});
    await speicher.get("chat:konv:b", true, {});
    expect(z.tuer).toBe(2);
  });
});

describe("Z1 24.12.2026 · « verweigert » se retient par clef et par compte", () => {
  const lire = (s, k) => s.get(k, true, {});
  it("la même clef : une question, puis l'ancienne porte seule, mêmes valeurs ; une autre clef est demandée ; seule ou groupée", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("verweigert"); zeilenLesenUmhuellen(speicher, { rpc, konto: () => "a" });
    for (let i = 0; i < 6; i++) expect(JSON.parse((await lire(speicher, "chat:konv:a")).value).messages[0].id).toBe("chat:konv:a");
    expect(z).toEqual({ tuer: 1, blob: 6 });
    await lire(speicher, "chat:konv:b"); expect(z.tuer).toBe(2);
    expect(Object.keys(await speicher.getViele(["chat:konv:a", "chat:konv:b"], {})).sort()).toEqual(["chat:konv:a", "chat:konv:b"]); expect(z).toEqual({ tuer: 2, blob: 8 });
  });
  it("un autre compte, ou RUHE_MS passé : la porte est redemandée", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-24T08:00:00Z") });
    const { zeilenLesenUmhuellen, LIES_ZEILE_RUHE_MS } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("verweigert"); let wer = "a"; zeilenLesenUmhuellen(speicher, { rpc, konto: () => wer });
    await lire(speicher, "chat:konv:a"); await lire(speicher, "chat:konv:a"); expect(z.tuer).toBe(1);
    wer = "b"; await lire(speicher, "chat:konv:a"); expect(z.tuer).toBe(2);
    vi.setSystemTime(Date.now() + LIES_ZEILE_RUHE_MS + 1); await lire(speicher, "chat:konv:a"); expect(z.tuer).toBe(3);
  });
  it("le compte change pendant la question : le refus de l'un n'est pas retenu pour l'autre", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("verweigert"); let wer = "a"; zeilenLesenUmhuellen(speicher, { rpc: async (...x) => { const r = await rpc(...x); wer = "b"; return r; }, konto: () => wer });
    await lire(speicher, "chat:konv:a"); await lire(speicher, "chat:konv:a"); expect(z.tuer).toBe(2);
  });
  it("domaine « Blob aus » : rien n'est retenu", async () => {
    F.karte = { "chat:blob": "aus" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = speicherMit("verweigert"); zeilenLesenUmhuellen(speicher, { rpc });
    await lire(speicher, "chat:konv:a"); await lire(speicher, "chat:konv:a"); expect(z.tuer).toBe(2);
  });
});
