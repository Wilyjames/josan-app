// ============================================================
//  M1.r24 (11.11.2026) · lot 2 — lib/files.js:94 (`dateiAblegen`, voie ①).
//  LN : PDF déposé (`saveFile(…, { einmal: true, nurIn: "state:ln" })`), puis
//  « entfernen » (`dateiEntfernen` : binaire vidé, ligne d'index retirée), puis
//  le MÊME PDF redéposé dans le quart d'heure. La voie ① rend l'id du premier
//  dépôt « sans rien réécrire » — alors que ce binaire vient d'être effacé :
//  la fiche dit « hochgeladen ✓ » et désigne un fichier vide.
//  JUSTE : l'id rendue désigne un binaire qui EXISTE. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    // la porte serveur des métadonnées, comme au banc perf-0311
    sDateiMeta: async (keys) => {
      const aus = {};
      for (const k of keys) {
        const w = await echt.sGet(k, null);
        if (w && w.data) aus[k] = { name: w.name ?? null, typ: w.type ?? null, groesse: w.data.length, sha256: w.sha256 ?? null };
      }
      return aus;
    },
  };
});

import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { saveFile, getFile, dateiEntfernen, dateiAblageVergessen } from "../../lib/files.js";
import { FILEINDEX_KEY, fileindexIds } from "../../lib/fileindex.js";

const pdf = () => ({ name: "LN-KW45.pdf", type: "application/pdf",
  data: "data:application/pdf;base64," + btoa("%PDF-1.4 Leistungsnachweis KW45") });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); dateiAblageVergessen(); });

describe("M1.r24 lot 2 — le même PDF redéposé après « entfernen »", () => {
  it("l'id rendue par le second dépôt désigne un binaire présent et indexé", async () => {
    const erste = await saveFile("ln-1", pdf(), { einmal: true });
    expect(erste).toBe("ln-1");
    expect((await getFile("ln-1")).data).toBeTruthy();

    const weg = await dateiEntfernen(erste);            // « entfernen »
    expect(weg).toEqual({ datei: true, zeile: true });
    expect(await getFile("ln-1")).toBeNull();

    const zweite = await saveFile("ln-2", pdf(), { einmal: true });   // le même PDF, une minute plus tard
    const datei = await getFile(zweite);
    expect(datei && datei.data, `« ${zweite} » est rendue comme déposée`).toBeTruthy();
    expect(fileindexIds(await sGet(FILEINDEX_KEY, []))).toContain(zweite);
  });
});
