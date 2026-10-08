// ============================================================
//  VT2609 · EXPORT DU J0 — le STOCK seul, pour le semis du staging.
//
//  Le test réel (ordre de Wilfrid du 10.09) se joue sur l'application : le
//  mouvement des 14 jours est l'affaire des agents et du Drehbuch, pas d'un
//  semis. Ce banc photographie donc MEM après `weltBauen()` SEUL — les
//  Stammdaten des quinze, les dossiers Pflicht, les congés, les huit
//  véhicules et les permis, les quatre logements et leurs répartitions,
//  l'inventaire, les Kosten saisies, les six Rechnungen de l'acte 1, la
//  Konfig du Lohn, le Vormonat AZK — dans docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json.
//  Avec VT2609_VOLL=1, il photographie aussi le monde COMPLET (stock +
//  mouvement rejoué au banc) dans WELT-VOLL-DUMP.json : c'est la
//  photographie contre laquelle les sondes d'écran relisent l'oracle.
//
//    npx vitest run src/__tests__/vt2609/welt/_semis-export.test.js
//    VT2609_VOLL=1 npx vitest run src/__tests__/vt2609/welt/_semis-export.test.js
// ============================================================
import process from "node:process";
import { describe, it, expect, vi } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { MEM } from "../../../lib/storage.js";
import { weltBauen, DATENSATZ } from "./welt.js";
import { kalenderSpielen } from "./kalender.js";

const ZIEL = join(process.cwd(), "docs", "AUTOPILOT", "VT2609");
const VOLL = process.env.VT2609_VOLL === "1";

function photographie() {
  const dump = {};
  for (const [k, v] of Object.entries(MEM)) {
    if (v === undefined) continue;
    dump[k] = typeof v === "string" ? v : JSON.stringify(v);
  }
  return dump;
}

describe("VT2609 · export du monde pour le semis staging", () => {
  it(VOLL ? "photographie le monde COMPLET (stock + mouvement)" : "photographie le J0 (le stock seul)", async () => {
    vi.useFakeTimers({ now: new Date(2026, 10, 25), toFake: ["Date"] });
    const welt = await weltBauen();
    if (VOLL) await kalenderSpielen(DATENSATZ.periode.bis);
    vi.useRealTimers();
    const dump = photographie();
    const clefs = Object.keys(dump).sort();
    expect(clefs.length).toBeGreaterThan(5);
    expect(clefs).toContain("app:stammdaten");
    mkdirSync(ZIEL, { recursive: true });
    const datei = VOLL ? "WELT-VOLL-DUMP.json" : "WELT-D0-DUMP.json";
    writeFileSync(join(ZIEL, datei), JSON.stringify({
      erzeugt: new Date().toISOString(), runId: DATENSATZ.runId,
      stand: VOLL ? DATENSATZ.periode.bis : "J0 · 2026-11-25", ids: welt && welt.ids, clefs: clefs.length, dump,
    }, null, 1));
    console.log(`VT2609 · ${clefs.length} clefs exportées dans ${datei} : ${clefs.join(", ")}`);
  }, 300000);
});
