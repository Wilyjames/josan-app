// ============================================================
//  N°682 / N°681 (22.11.2026) — ZEILE-C/D, la moitié client.
//
//  Sous « Blob aus », la porte kv_zeilen_lesen répond quelle = 'fehler' quand
//  une ligne manque. Le client repartait lire le blob GELÉ. Vert sous
//  lies_zeile:zeile_fehlt_1122 = "an" : la lecture lève ZEILE_FEHLT, le blob
//  n'est pas lu. ÉTEINT : exactement le comportement d'aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

let KARTE = {};
vi.mock("../../data/backendFlag.js", () => ({
  liesZeile: () => true,
  schalterAn: (k) => KARTE[k] === "an",
  readFromKarte: () => ({ ...KARTE }),
}));

const KLE = "lies_zeile:zeile_fehlt_1122";

function welt(antworten, { tuerTot = false } = {}) {
  const z = { tuer: 0, blob: 0, blobKeys: [] };
  const speicher = {
    async get(k) { z.blob++; z.blobKeys.push(k); return { value: "\"gelé\"", version: 1, da: true }; },
    async getViele(keys) { z.blob++; z.blobKeys.push(...keys); return Object.fromEntries(keys.map((k) => [k, { value: "\"gelé\"", version: 1, da: true }])); },
  };
  const rpc = async (_n, { p_keys }) => { z.tuer++; if (tuerTot) throw new TypeError("Failed to fetch"); return { data: p_keys.map((key) => antworten(key)), error: null }; };
  return { z, speicher, rpc };
}
const fehler = (key) => ({ key, quelle: "fehler", grund: "form" });
const zeile = (key) => ({ key, quelle: "zeilen", da: true, value: "\"zeile\"", version: 3 });

beforeEach(() => { KARTE = {}; });

describe("n°682/681 · ÉTEINT — le comportement d'aujourd'hui", () => {
  it("get : une réponse « fehler » repart encore au blob gelé", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt(fehler);
    zeilenLesenUmhuellen(speicher, { rpc });
    expect((await speicher.get("chat:konv:a", true, {})).value).toBe("\"gelé\"");
    expect(z.blob).toBe(1);
  });

  it("get : « <d>:blob = aus » seul (sans la clé) ne change rien quand la porte ne répond pas", async () => {
    KARTE = { "chat:blob": "aus" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt(fehler, { tuerTot: true });
    zeilenLesenUmhuellen(speicher, { rpc });
    expect((await speicher.get("chat:konv:a", true, {})).value).toBe("\"gelé\"");
    expect(z.blob).toBe(1);
  });
});

describe("n°682/681 · ALLUMÉ — jamais le blob gelé", () => {
  it("get : « fehler » lève ZEILE_FEHLT, le blob n'est pas lu", async () => {
    KARTE = { [KLE]: "an" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt(fehler);
    const { messung } = zeilenLesenUmhuellen(speicher, { rpc });
    await expect(speicher.get("chat:konv:a", true, {})).rejects.toMatchObject({ code: "ZEILE_FEHLT", grund: "form" });
    expect(z.blob).toBe(0);
    expect(messung.fehler).toBe(1);
  });

  it("getViele : une seule clé « fehler » dans le lot lève ZEILE_FEHLT ; aucune valeur gelée n'est rendue", async () => {
    KARTE = { [KLE]: "an" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { speicher, rpc } = welt((key) => (key === "chat:konv:b" ? fehler(key) : zeile(key)));
    zeilenLesenUmhuellen(speicher, { rpc });
    await expect(speicher.getViele(["chat:konv:a", "chat:konv:b"], {})).rejects.toMatchObject({ code: "ZEILE_FEHLT" });
  });

  it("get : domaine « Blob aus » et porte muette → ZEILE_FEHLT (tuer), pas le blob", async () => {
    KARTE = { [KLE]: "an", "chat:blob": "aus" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt(fehler, { tuerTot: true });
    zeilenLesenUmhuellen(speicher, { rpc });
    await expect(speicher.get("chat:konv:a", true, {})).rejects.toMatchObject({ code: "ZEILE_FEHLT", grund: "tuer" });
    expect(z.blob).toBe(0);
  });

  it("getViele : domaine « Blob aus » et porte muette → ZEILE_FEHLT (tuer)", async () => {
    KARTE = { [KLE]: "an", "chat:blob": "aus" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { speicher, rpc } = welt(fehler, { tuerTot: true });
    zeilenLesenUmhuellen(speicher, { rpc });
    await expect(speicher.getViele(["chat:konv:a", "chat:konv:b"], {})).rejects.toMatchObject({ code: "ZEILE_FEHLT", grund: "tuer" });
  });

  it("sans marque « Blob aus », une porte muette garde le chemin du blob (comme avant)", async () => {
    KARTE = { [KLE]: "an" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt(fehler, { tuerTot: true });
    zeilenLesenUmhuellen(speicher, { rpc });
    expect((await speicher.get("chat:konv:a", true, {})).value).toBe("\"gelé\"");
    expect(z.blob).toBe(1);
  });

  it("les lignes servies, « fehlt » et les raisons « blob » ne changent pas", async () => {
    KARTE = { [KLE]: "an", "chat:blob": "aus" };
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt((key) => key === "chat:konv:a" ? zeile(key)
      : key === "chat:konv:b" ? { key, quelle: "blob", grund: "fehlt" } : { key, quelle: "blob", grund: "verweigert" });
    zeilenLesenUmhuellen(speicher, { rpc });
    const r = await speicher.getViele(["chat:konv:a", "chat:konv:b", "chat:konv:c"], {});
    expect(r["chat:konv:a"].value).toBe("\"zeile\"");
    expect(r["chat:konv:b"]).toBeUndefined();
    expect(r["chat:konv:c"].value).toBe("\"gelé\"");
    expect(z.blobKeys).toEqual(["chat:konv:c"]);
  });
});

describe("n°682/681 · la forme", () => {
  it("liesZeile.js garde ses 133 lignes (remplacements seulement)", () => {
    expect(readFileSync("src/lib/liesZeile.js", "utf8").split("\n").length - 1).toBe(133);
  });
});
