// ============================================================
//  H2-bis · TOUR 8 (06.11.2026) — rejet de 4aeeb0f2c (PREUVE-T7), hors réseau réel (voir h2bis-tour8-sw).
//   MA-1 · un seul mode STATIQUE : ausstandDatei.js importé par OfflineLeiste et par App.jsx:116 ; plus aucun
//          import() ; l'échec de « Version des Kollegen behalten » se dit à l'écran (bandeau et tiroir).
//   mi-a · le catch du tiroir (App.jsx:3945) n'est pas muet (mutant MK).
//   mi-b · l'échec de « Kollege » dans le tiroir ne parle pas de fichier.
//   mi-c · la boîte qui suit « Datei » rappelle que le fichier est parti.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const LEISTE = lies("src/components/OfflineLeiste.jsx");
const TIROIR = APP.split("\n")[3944];
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("MA-1 · un seul mode : statique", () => {
  it("OfflineLeiste et App.jsx:116 importent ausstandDatei statiquement ; App.jsx garde 22520 lignes", () => {
    expect(LEISTE).toMatch(/import \{[^}]*kollegenVersionBehalten[^}]*\} from "\.\.\/lib\/ausstandDatei\.js";/);
    expect(APP.split("\n")[115]).toContain('import * as ausstandDatei from "../lib/ausstandDatei.js";');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("bandeau : l'échec de « Version des Kollegen behalten » se dit (plus de console.warn seul)", () => {
    const i = LEISTE.indexOf('zuGrossGeste(x.key, "kollege")');
    expect(i).toBeGreaterThan(0);
    expect(LEISTE.slice(i, i + 160)).toContain('.catch(() => setMeldung(tt("Nichts wurde verworfen")))');
  });
});

describe("mi-a / mi-b · le catch du tiroir parle, et juste", () => {
  it("le tiroir dit l'échec à l'écran (mutant MK : catch muet), et celui de « Kollege » sans parler de fichier (mi-b)", () => {
    expect(TIROIR).toContain('.catch(()=>sagen(tt(art==="datei"?m.DATEI_FEHLER:"Nichts wurde verworfen"),"err"))');
  });
});

describe("mi-c · la boîte qui suit le fichier le rappelle", () => {
  it("dateiSichernUndBehalten ouvre la boîte avec « Deine Version ist als Datei gesichert. » ; kollegenVersionBehalten seule, non", async () => {
    vi.doMock("../../lib/storage.js", () => ({
      ausstandAlsDatei: () => ({ ok: true, inhalt: "{}", dateiname: "meine-version-x.json" }),
      ausstandVerwerfen: async () => ({ ok: true }),
      ausstandBestaetigen: () => false, ausstandSenden: async () => ({}), ausstehendeSchreibungen: () => [],
    }));
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:x"); if (typeof URL.revokeObjectURL === "function") vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.stubGlobal("Blob", class { constructor() {} });
    const a = { click: vi.fn(), remove: vi.fn() };
    vi.stubGlobal("document", { createElement: () => a, body: { appendChild: () => {} } });
    const D = await import("../../lib/ausstandDatei.js");
    const fragen = [];
    const frage = async (o) => { fragen.push(o); return { ok: false }; };
    await D.dateiSichernUndBehalten("state:x", { frage });
    await D.kollegenVersionBehalten("state:x", { frage });
    expect(a.click).toHaveBeenCalled();
    expect(fragen[0].details.startsWith("Deine Version ist als Datei gesichert.")).toBe(true);
    expect(fragen[1].details).not.toContain("als Datei gesichert");
  });
});

// ------------------------------------------------------------
//  Mineurs du T8 (PREUVE-T8, 00fe40be8) — branche coord/h2-bis-t8m.
//   mi-T8-3 · fichier parti (dl=1), puis ausstandVerwerfen échoue (refus rendu ou exception) : la phrase dit
//             que la version est sauvée et que rien n'est jeté — jamais « Datei konnte nicht gesichert werden ».
//   mi-T8-4 · le catch « Datei » du bandeau n'est pas muet (mutant M8f).
// ------------------------------------------------------------
const GESICHERT_NICHTS_VERWORFEN = "Deine Version ist als Datei gesichert — nichts wurde verworfen";
async function mitVerwerfen(verwerfen) {
  vi.doMock("../../lib/storage.js", () => ({
    ausstandAlsDatei: () => ({ ok: true, inhalt: "{}", dateiname: "meine-version-x.json" }),
    ausstandVerwerfen: verwerfen,
    ausstandBestaetigen: () => false, ausstandSenden: async () => ({}), ausstehendeSchreibungen: () => [],
  }));
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:x"); if (typeof URL.revokeObjectURL === "function") vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  vi.stubGlobal("Blob", class { constructor() {} });
  const a = { click: vi.fn(), remove: vi.fn() };
  vi.stubGlobal("document", { createElement: () => a, body: { appendChild: () => {} } });
  const D = await import("../../lib/ausstandDatei.js");
  return { D, a, frage: async () => ({ ok: true, text: "Version des Kollegen behalten" }) };
}

describe("mi-T8-3 · fichier parti, Papierkorb refusé : la phrase est juste", () => {
  it("ausstandVerwerfen rend un refus → « version sauvée, rien de jeté »", async () => {
    const { D, a, frage } = await mitVerwerfen(async () => ({ ok: false, fehler: "Dieser Eintrag wartet nicht mehr" }));
    const r = await D.dateiSichernUndBehalten("state:x", { frage });
    expect(a.click).toHaveBeenCalled();
    expect(r.ok).toBe(false);
    expect(D.gestenMeldung(r), "t8m-mi-1 : la cause précise du refus reste dite").toBe(`${GESICHERT_NICHTS_VERWORFEN} (Dieser Eintrag wartet nicht mehr)`);
  });
  it("ausstandVerwerfen jette → même phrase, aucune exception vers l'écran", async () => {
    const { D, frage } = await mitVerwerfen(async () => { throw new Error("Verlauf nicht erreichbar"); });
    const r = await D.dateiSichernUndBehalten("state:x", { frage });
    expect(r.ok).toBe(false);
    expect(D.gestenMeldung(r)).toBe(GESICHERT_NICHTS_VERWORFEN);
  });
  it("témoin : boîte refermée après le fichier → rien à dire (abgebrochen)", async () => {
    const { D } = await mitVerwerfen(async () => ({ ok: true }));
    const r = await D.dateiSichernUndBehalten("state:x", { frage: async () => ({ ok: false }) });
    expect(D.gestenMeldung(r)).toBeNull();
  });
});

describe("mi-T8-4 · le catch « Datei » du bandeau parle (mutant M8f)", () => {
  it("OfflineLeiste : zuGrossGeste(\"datei\") échoué → setMeldung(DATEI_FEHLER)", () => {
    const i = LEISTE.indexOf('zuGrossGeste(x.key, "datei")');
    expect(i).toBeGreaterThan(0);
    expect(LEISTE.slice(i, i + 120)).toContain(".catch(() => setMeldung(tt(DATEI_FEHLER)))");
  });
});
