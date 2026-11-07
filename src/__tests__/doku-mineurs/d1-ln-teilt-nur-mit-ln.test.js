// doku-mineurs · réserve D-1 (C.aud-doku, VERDICT doku-d123 sur 52a157175) — LAUF 4, 07.11.2026.
// perf-0311 : un dépôt LN (`saveFile(…, { einmal: true })`, ln/hooks.js) reprenait l'id de
// N'IMPORTE QUELLE pièce lisible de même empreinte (Antrag, Ausgangsdokument…). La garde de
// « Speicher freigeben » (lnFreigabeDateien) ne regarde que state:ln : libérer le LN
// détruisait la pièce de l'Antrag, et libérer l'AU (freigebenAU) celle du LN.
// Correctif : le dépôt LN ne reprend qu'un binaire que state:ln désigne déjà (`nurIn`).
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";

vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sDateiMeta: async (keys) => {
    const aus = {};
    for (const k of keys) { const w = await echt.sGet(k, null); if (w && w.data) aus[k] = { name: w.name ?? null, typ: w.type ?? null, groesse: w.data.length, sha256: w.sha256 ?? null }; }
    return aus;
  } };
});
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { saveFile, dateiAblageVergessen } from "../../lib/files.js";

const pdf = () => ({ name: "Scan.pdf", type: "application/pdf", data: "data:application/pdf;base64," + btoa("%PDF-1.4 derselbe Scan") });
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); dateiAblageVergessen(); });

describe("D-1 (réserve) · un LN ne partage son binaire qu'avec un LN", () => {
  it("le même PDF déposé d'abord pour une AU, puis comme LN : le LN reçoit son PROPRE binaire", async () => {
    const au = await saveFile("au-1", pdf());   // l'Antrag dépose sous une id neuve, sans einmal
    await sSet("state:antraege", [{ id: "an1", typ: "krank", fileId: au }]);
    dateiAblageVergessen();
    const ln = await saveFile("ln-1", pdf(), { einmal: true, nurIn: "state:ln" });
    expect(ln).not.toBe(au);
  });
  it("témoin : le même PDF redéposé comme LN reprend le binaire d'un LN (perf-0311 garde son gain)", async () => {
    const a = await saveFile("ln-a", pdf(), { einmal: true, nurIn: "state:ln" });
    await sSet("state:ln", { "02.11-08.11.26|0|4": { st: "hochgeladen", fileId: a } });
    dateiAblageVergessen();
    const b = await saveFile("ln-b", pdf(), { einmal: true, nurIn: "state:ln" });
    expect(b).toBe(a);
  });
  it("témoin : sans nurIn, le comportement de perf-0311 reste (reprise de toute pièce lisible)", async () => {
    const au = await saveFile("au-2", pdf());
    dateiAblageVergessen();
    expect(await saveFile("x-2", pdf(), { einmal: true })).toBe(au);
  });
  it("dans la même session (≤ 15 min), un dépôt non LN ne prête pas son id au LN", async () => {
    const x = await saveFile("x-3", pdf(), { einmal: true });
    const ln = await saveFile("ln-3", pdf(), { einmal: true, nurIn: "state:ln" });
    expect(ln).not.toBe(x);
  });
  it("les deux dépôts LN (MA/Sakra et bureau) passent nurIn: \"state:ln\"", () => {
    const src = fs.readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");
    const appels = src.match(/saveFile\(uid\(\), pf, \{[^}]*\}\)/g) || [];
    expect(appels.length).toBe(2);
    for (const a of appels) expect(a).toContain('nurIn: "state:ln"');
  });
});
