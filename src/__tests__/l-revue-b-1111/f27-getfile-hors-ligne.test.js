// ============================================================
//  l-revue-b (11.11.2026) · F27, côté LECTEUR (src/lib/files.js).
//
//  Hors ligne (ou lecture tombée : 503, timeout), `sGet("file:<id>", null)`
//  rend `null` — le repli — sans lever. `getFile` rendait donc `null`, et
//  `dateiEmpreinte` jugeait « datei_fehlt » : le Nachweis-Paket écrivait qu'une
//  pièce MANQUE alors qu'on n'a simplement pas pu la lire.
//
//  Correction : `getFileStand(id)` rend `{ datei, stand }` où `stand` vaut
//  « da », « fehlt » (le serveur a répondu : rien) ou « nicht_lesbar » (la
//  lecture est tombée — `leseFehlerFuer`, que `sGet` renseigne déjà).
//  `getFile` garde sa forme (37 appelants). `dateiEmpreinte` dit « nicht_lesbar ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { getFile, getFileStand, dateiEmpreinte } from "../../lib/files.js";
import { _leseFehlerVergessen } from "../../lib/leseFehler.js";

let echt, antwort;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen(); setDemo(false);
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage; antwort = null;
  globalThis.window.storage = {
    get: async (key) => { if (antwort instanceof Error) throw antwort; const v = antwort && antwort[key]; return v ? { key, value: JSON.stringify(v), version: 1 } : null; },
    set: async () => ({ ok: true }),
  };
});
afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); });

const NETZ_WEG = () => Object.assign(new TypeError("Failed to fetch"), { status: 0 });
const DATEI = { name: "au.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" };

describe("F27 · une lecture tombée n'est pas un fichier qui manque", () => {
  it("lecture tombée : getFileStand dit « nicht_lesbar », pas « fehlt »", async () => {
    antwort = NETZ_WEG();
    const r = await getFileStand("f-1");
    expect(r.datei).toBe(null);
    expect(r.stand).toBe("nicht_lesbar");
  });
  it("lecture tombée : dateiEmpreinte dit « nicht_lesbar », pas « datei_fehlt »", async () => {
    antwort = NETZ_WEG();
    const e = await dateiEmpreinte("f-1");
    expect(e.stand).toBe("nicht_lesbar");
    expect(e.sha256).toBe(null);
  });
  it("le serveur répond « rien » : c'est bien « fehlt » / « datei_fehlt »", async () => {
    antwort = {};
    expect((await getFileStand("f-2")).stand).toBe("fehlt");
    expect((await dateiEmpreinte("f-2")).stand).toBe("datei_fehlt");
  });
  it("le fichier est là : « da », et getFile garde sa forme", async () => {
    antwort = { "file:f-3": DATEI };
    const r = await getFileStand("f-3");
    expect(r.stand).toBe("da");
    expect(r.datei.name).toBe("au.pdf");
    expect((await getFile("f-3")).name).toBe("au.pdf");
  });
  it("une lecture réussie APRÈS une tombée efface le doute", async () => {
    antwort = NETZ_WEG();
    expect((await getFileStand("f-4")).stand).toBe("nicht_lesbar");
    antwort = {};
    expect((await getFileStand("f-4")).stand).toBe("fehlt");
  });
  it("getFile rend toujours null quand rien n'est lisible (contrat inchangé)", async () => {
    antwort = NETZ_WEG();
    expect(await getFile("f-5")).toBe(null);
  });
});
