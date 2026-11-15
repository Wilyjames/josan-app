// ============================================================
//  HOTFIX 15.11 · « fehlt » NE REPART PLUS AU BLOB.
//  Mesuré en prod (téléphone, 15.11 08:08Z) : depuis que 115 domaines lisent en
//  lignes, une clé ABSENTE recevait « fehlt » de la porte (clé lisible, absente
//  ou vide au KV, migration 20261101570000) puis repartait lire le blob, qui ne
//  trouvait rien non plus : 2 allers par clé absente, en série (≈ 10 paires à
//  l'ouverture). « fehlt » est une réponse sûre : la clé est absente.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../data/backendFlag.js", () => ({ liesZeile: () => true }));

function welt(antworten) {
  const z = { tuer: 0, blob: 0, blobKeys: [] };
  const speicher = {
    async get(k) { z.blob++; z.blobKeys.push(k); return null; },
    async getViele(keys) { z.blob++; z.blobKeys.push(...keys); return Object.fromEntries(keys.map((k) => [k, { value: "\"blob\"", version: 1, da: true }])); },
  };
  const rpc = async (_n, { p_keys }) => { z.tuer++; return { data: p_keys.map((key) => antworten(key)), error: null }; };
  return { z, speicher, rpc };
}

describe("HOTFIX 15.11 · lib/liesZeile.js — une clé « fehlt » n'est pas relue au blob", () => {
  it("get : fehlt → null, UN seul aller (la porte), aucun blob", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt((key) => ({ key, quelle: "blob", grund: "fehlt" }));
    zeilenLesenUmhuellen(speicher, { rpc });
    expect(await speicher.get("chat:konv:ln", true, {})).toBeNull();
    expect(z.tuer).toBe(1);
    expect(z.blob).toBe(0);
  });

  it("getViele : servies par les lignes + fehlt + autre raison → seules les autres raisons vont au blob", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt((key) => key === "chat:konv:a" ? { key, quelle: "zeilen", da: true, value: "\"zeile\"", version: 3 }
      : key === "chat:konv:b" ? { key, quelle: "blob", grund: "fehlt" } : { key, quelle: "blob", grund: "form" });
    zeilenLesenUmhuellen(speicher, { rpc });
    const r = await speicher.getViele(["chat:konv:a", "chat:konv:b", "chat:konv:c"], {});
    expect(r["chat:konv:a"].value).toBe("\"zeile\"");
    expect(r["chat:konv:b"]).toBeUndefined();
    expect(r["chat:konv:c"].value).toBe("\"blob\"");
    expect(z.blobKeys).toEqual(["chat:konv:c"]);
  });

  it("getViele : TOUTES absentes → aucun blob, résultat vide", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    const { z, speicher, rpc } = welt((key) => ({ key, quelle: "blob", grund: "fehlt" }));
    zeilenLesenUmhuellen(speicher, { rpc });
    expect(await speicher.getViele(["chat:konv:x", "chat:konv:y"], {})).toEqual({});
    expect(z.blob).toBe(0);
  });

  it("verweigert / form / abweichung gardent le chemin du blob (comme avant)", async () => {
    const { zeilenLesenUmhuellen } = await import("../liesZeile.js");
    for (const g of ["verweigert", "form", "abweichung"]) {
      const { z, speicher, rpc } = welt((key) => ({ key, quelle: "blob", grund: g }));
      zeilenLesenUmhuellen(speicher, { rpc });
      await speicher.get("chat:konv:k", true, {});
      expect(z.blob, g).toBe(1);
    }
  });
});
