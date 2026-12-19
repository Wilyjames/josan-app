// ============================================================
//  PLANSPIEL A5 17.12. — la ville et le miroir (clé planspiel:spiegel_1217). La ville réelle (docs/planspiel-1215/plan/
//  p1b-app.js) est chargée telle quelle ; l'hôte est simulé (données INVENTÉES).
//   ① sans miroir (clé AUS : l'hôte ne pose ni bruecken ni spiegelZeilen) : la fiche d'hier à l'octet, aucun pont lu
//   ② avec miroir : « Aus der App gelesen » dans la fiche d'un signal ; pont lu → PL.appBruecke ; pas lu → « nicht gemessen »
//   ③ la carte (p3-karte.js) : chaque pont passe par appBed(o) / bedOffen(o) ; planspiel.gen.js = sortie de app-bauen.mjs
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { PLANSPIEL_PROFILE } from "../../host/schalter.js";
import { brueckenAus, spiegelZeilen } from "../../host/spiegel.js";

const PLAN = path.resolve(__dirname, "../../../../../docs/planspiel-1215/plan");
const WURZEL = path.resolve(__dirname, "../../../../..");

function stadt(app) {
  const PL = { ORT: new Map(PLANSPIEL_PROFILE.map((p) => [`prof.${p}`, { typ: "profil" }])), info: () => ({ name: "Signal" }) };
  const window = { PL, PL_APP: app };
  vm.runInContext(fs.readFileSync(path.join(PLAN, "p1b-app.js"), "utf8"), vm.createContext({ window, document: { querySelectorAll: () => [] }, Intl, Date, Map, Set, console }));
  return PL;
}
// une fiche inventée, de la forme de lesen/fiche.js
const FICHE = { id: "sig.signal_a", familie: "Signal", name: "Signal A", kurz: "", reiter: { was: { satz: "Ein Signal der App.", stand: "läuft", fakten: [] } } };
const SPIEGEL = { tage: 7, versand: { "glocke:signal_a": { anzahl: 3, zuletzt: "2026-12-17T07:30:00Z" } }, offen: { einweisung_fehlt: { anzahl: 2, aelteste: "2026-12-15T06:00:00Z" } } };

describe("① sans miroir : la ville d'hier", () => {
  it("fiche identique, aucun pont lu", () => {
    const ohne = stadt({ fiche: () => FICHE });
    const html = ohne.app.blatt("sig.signal_a", "was").inhalt;
    expect(html).not.toContain("Aus der App gelesen");
    expect(ohne.appBruecke("bed.einweisung")).toBe(null);
    // une seconde ville avec un hôte qui ne pose rien de plus rend la même fiche, à l'octet
    expect(stadt({ fiche: () => FICHE }).app.blatt("sig.signal_a", "was").inhalt).toBe(html);
    expect(stadt(null).appBruecke("bed.einweisung")).toBe(null);   // hors app (maquette) : rien
  });
});

describe("② avec miroir", () => {
  it("la fiche d'un signal dit ses envois ; un pont lu ; un miroir pas lu dit « nicht gemessen »", () => {
    const mit = stadt({ fiche: () => FICHE, bruecken: brueckenAus(SPIEGEL), spiegelZeilen: (id) => spiegelZeilen(id, SPIEGEL) });
    const ohne = stadt({ fiche: () => FICHE }).app.blatt("sig.signal_a", "was").inhalt;
    const html = mit.app.blatt("sig.signal_a", "was").inhalt;
    expect(html.startsWith(ohne)).toBe(true);   // la fiche d'hier, puis le miroir
    expect(html.slice(ohne.length)).toContain("Aus der App gelesen");
    expect(html).toContain("Vom Netz gesendet in 7 Tagen");
    expect(html).toMatch(/3 · zuletzt 17\.12\. 08:30/);   // heure de Berlin, quel que soit TZ
    expect(mit.appBruecke("bed.einweisung")).toMatchObject({ offen: 2 });
    expect(mit.appBruecke("bed.fahrzeug")).toMatchObject({ offen: 0 });
    expect(mit.appBruecke("bed.system")).toBe(null);   // aucune règle : reste gris
    const nicht = stadt({ fiche: () => FICHE, bruecken: brueckenAus(null), spiegelZeilen: (id) => spiegelZeilen(id, null) });
    expect(nicht.app.blatt("sig.signal_a", "was").inhalt).toContain("nicht gemessen");
    expect(nicht.appBruecke("bed.einweisung")).toBe(null);
    expect(html).not.toMatch(/\d\s?h\b/);
  });
});

describe("③ la carte et le fichier généré", () => {
  it("p3-karte : aucun pont sans o ; planspiel.gen.js = app-bauen.mjs sur les sources", () => {
    const k = fs.readFileSync(path.join(PLAN, "p3-karte.js"), "utf8");
    expect(k).not.toMatch(/appBed\(\)/);
    expect(k).not.toMatch(/o\.offen > 0/);
    const aus = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ps-a5-")), "planspiel.gen.js");
    execFileSync(process.execPath, [path.join(WURZEL, "scripts/planspiel-1215/app-bauen.mjs"), aus], { cwd: WURZEL, stdio: "ignore" });
    expect(fs.readFileSync(aus, "utf8") === fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/planspiel.gen.js"), "utf8")).toBe(true);
  }, 120000);
});
