// ============================================================
//  perf-0311 (03.11.2026) — LE MÊME FICHIER N'ENTRE QU'UNE FOIS
//  (src/lib/files.js `dateiAblegen`).
//  Mesuré en Prod : 17 doublons = 22 Mo ; « Dokument.pdf » (3 Mo) cinq fois en
//  cinq minutes, sous cinq ids. Fixtures inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => ({ unlesbar: new Set(), metaAufrufe: 0, setFehler: null, sets: [] }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sSet: async (k, v, ...r) => {
      if (String(k).startsWith("file:")) { zustand.sets.push(k); if (zustand.setFehler) throw zustand.setFehler; }
      return echt.sSet(k, v, ...r);
    },
    // la porte serveur (app_state_datei_meta, SECURITY INVOKER) : ne rend QUE ce que l'appelant lit
    sDateiMeta: async (keys) => {
      zustand.metaAufrufe++;
      const aus = {};
      for (const k of keys) {
        if (zustand.unlesbar.has(k)) continue;
        const w = await echt.sGet(k, null);
        if (w && w.data) aus[k] = { name: w.name ?? null, typ: w.type ?? null, groesse: w.data.length, sha256: w.sha256 ?? null };
      }
      return aus;
    },
  };
});

import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { dateiAblegen, dateiAblageVergessen, saveFile } from "../../lib/files.js";
import { FILEINDEX_KEY, fileindexIds } from "../../lib/fileindex.js";

const pdf = (inhalt, name = "Dokument.pdf") => ({ name, type: "application/pdf",
  data: "data:application/pdf;base64," + btoa("%PDF-1.4 " + inhalt) });
const dateiKeys = () => Object.keys(MEM).map((k) => k.replace(/^demo:/, "")).filter((k) => k.startsWith("file:")).sort();

beforeEach(() => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); dateiAblageVergessen();
  Object.assign(zustand, { unlesbar: new Set(), metaAufrufe: 0, setFehler: null, sets: [] });
});

describe("perf-0311 · un fichier identique déposé deux fois ⇒ une seule clé", () => {
  it("① même geste renvoyé : la seconde fois rend la PREMIÈRE id, aucun octet réécrit", async () => {
    const a = await dateiAblegen("id-a", pdf("rapport"));
    const b = await dateiAblegen("id-b", pdf("rapport"));
    expect(a).toBe("id-a");
    expect(b).toBe("id-a");
    expect(dateiKeys()).toEqual(["file:id-a"]);
    expect(zustand.sets).toEqual(["file:id-a"]);
    expect(fileindexIds(await sGet(FILEINDEX_KEY, []))).toEqual(["id-a"]);
  });

  it("② cinq envois SIMULTANÉS du même PDF (le double clic) : une clé, cinq fois la même id", async () => {
    const ids = await Promise.all(["u1", "u2", "u3", "u4", "u5"].map((id) => dateiAblegen(id, pdf("gros"))));
    expect(new Set(ids).size).toBe(1);
    expect(dateiKeys()).toHaveLength(1);
    expect(zustand.sets).toHaveLength(1);
  });

  it("③ après la session (rechargement) : la clé lisible de même empreinte est reprise", async () => {
    await dateiAblegen("alt", pdf("scan"));
    dateiAblageVergessen();
    expect(await dateiAblegen("neu", pdf("scan"))).toBe("alt");
    expect(dateiKeys()).toEqual(["file:alt"]);
  });

  it("④ une clé de même contenu que l'utilisateur NE LIT PAS n'est pas reprise : dépôt neuf", async () => {
    await dateiAblegen("fremd", pdf("scan"));
    dateiAblageVergessen();
    zustand.unlesbar.add("file:fremd");
    expect(await dateiAblegen("meins", pdf("scan"))).toBe("meins");
    expect(dateiKeys()).toEqual(["file:fremd", "file:meins"]);
  });

  it("⑤ contenu différent, ou même contenu sous un autre nom : deux clés", async () => {
    await dateiAblegen("x1", pdf("un"));
    await dateiAblegen("x2", pdf("deux"));
    await dateiAblegen("x3", pdf("un", "Autre.pdf"));
    expect(dateiKeys()).toEqual(["file:x1", "file:x2", "file:x3"]);
  });

  it("⑥ un dépôt ÉCHOUÉ n'est pas retenu : le suivant retente et dépose", async () => {
    zustand.setFehler = new Error("réseau");
    await expect(dateiAblegen("k1", pdf("z"))).rejects.toThrow("réseau");
    zustand.setFehler = null;
    expect(await dateiAblegen("k2", pdf("z"))).toBe("k2");
    expect(dateiKeys()).toEqual(["file:k2"]);
  });

  it("⑦ la clé reprise porte le même contenu, empreinte posée au dépôt", async () => {
    const f = pdf("contenu");
    await dateiAblegen("d1", f);
    dateiAblageVergessen();
    const id = await dateiAblegen("d2", pdf("contenu"));
    const w = await sGet("file:" + id, null);
    expect(w.data).toBe(f.data);
    expect(w.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("⑧ saveFile ne change pas : l'appelant qui garde son id garde l'ancien chemin", async () => {
    await saveFile("s1", pdf("p"));
    await saveFile("s2", pdf("p"));
    expect(dateiKeys()).toEqual(["file:s1", "file:s2"]);
  });

  it("⑨ le LN passe par la porte : ln/hooks.js dépose en « einmal »", async () => {
    const src = (await import("node:fs")).readFileSync("src/modules/ln/hooks.js", "utf8");
    expect(src.match(/await saveFile\(uid\(\), pf, \{ einmal: true(?:, nurIn: "state:ln")? \}\)/g)).toHaveLength(2);
    expect(src).not.toMatch(/await saveFile\(fileId, pf\)/);
  });
});
