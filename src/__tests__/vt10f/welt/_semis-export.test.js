// ============================================================
//  VT10F · EXPORT DU MONDE — pour le SEMIS dans le STAGING (10.09.2026).
//
//  Le monde est bâti À BLANC par les portes (welt.js) et le calendrier est
//  rejoué jusqu'au dernier jour de la fenêtre (DATENSATZ.periode.bis —
//  07.10.2026 depuis la refonte sur 14 jours) (kalender.js). Ce banc ne mesure rien : il
//  PHOTOGRAPHIE MEM (toutes les clefs du monde) dans
//  docs/AUTOPILOT/VT10F/WELT-DUMP.json, que semis-staging.mjs verse ensuite
//  dans `app_state` du projet STAGING — jamais de la production. Ainsi les
//  quatre écrans voient EXACTEMENT le monde que les bancs ont prouvé.
//
//  Lancement explicite seulement :
//    npx vitest run src/__tests__/vt10f/welt/_semis-export.test.js
// ============================================================
import process from "node:process";
import { describe, it, expect, vi } from "vitest";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { artefaktZiel } from "../../_artefakt.js";
import { MEM } from "../../../lib/storage.js";
import { weltBauen, DATENSATZ } from "./welt.js";
import { kalenderSpielen } from "./kalender.js";

const ZIEL = join(process.cwd(), "docs", "AUTOPILOT", "VT10F");

describe("VT10F · export du monde pour le semis staging", () => {
  it("photographie MEM après weltBauen() + kalenderSpielen(periode.bis)", async () => {
    vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
    const welt = await weltBauen();
    await kalenderSpielen(DATENSATZ.periode.bis);
    vi.useRealTimers();
    const dump = {};
    for (const [k, v] of Object.entries(MEM)) {
      if (v === undefined) continue;
      dump[k] = typeof v === "string" ? v : JSON.stringify(v);
    }
    const clefs = Object.keys(dump).sort();
    expect(clefs.length, "le monde porte des clefs").toBeGreaterThan(5);
    expect(clefs, "les Stammdaten VT10F sont là").toContain("app:stammdaten");
    const AUS = artefaktZiel(join(ZIEL, "WELT-DUMP.json"));   // 28.10.2026 : fichier suivi seulement avec ERZEUGEN=1
    mkdirSync(dirname(AUS), { recursive: true });
    writeFileSync(AUS, JSON.stringify({
      erzeugt: new Date().toISOString(), bis: DATENSATZ.periode.bis, tage: DATENSATZ.periode.tage, ids: welt && welt.ids,
      clefs: clefs.length, dump,
    }, null, 1));
    console.log(`VT10F · ${clefs.length} clefs exportées : ${clefs.join(", ")}`);
  }, 120000);
});
