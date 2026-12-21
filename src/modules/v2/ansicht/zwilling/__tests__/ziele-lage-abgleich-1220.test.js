// K-CONCEPT-LOTS n°23 (compte 3, 20.12.2026) · concept:v2_ziele_lage_abgleich_1220 — concept 2.1 l. 136.
// AUS : null, et aucun fichier de l'app n'importe le moteur (app identique à l'octet). AN : registres exacts (toEqual).
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ZIELE_LAGE_ABGLEICH_SCHALTER as K, zieleLageAbgleichAn, zieleLageAbgleich, dreiGroessen, GLIEDER_NR } from "../zieleLageAbgleich1220.js";

afterEach(() => schalterLeserSetzen(null));
const AN = { [K]: "an" };
const g = (nr, label, wirksam, extra = {}) => ({ nr, label, gemessen: wirksam != null, wirksam, ...extra });
// Ziele : 07.12.–15.12. (inventé) ; Lage : KW 51, jours clos jusqu'au 14.12.
const ZIELE = { von: "2026-12-07", bis: "2026-12-15", glieder: [g(1, "Beauftragt", 970), g(2, "Geplant", 970), g(3, "Bestätigt", 783.8, { verlust: 186.2, offen: 0 }), g(4, "Durchgeführt", 700, { verlust: 50, offen: 33.8 }), g(5, "Nachgewiesen", null), g(6, "Lohn", 999)] };
const LAGE = { von: "2026-12-14", bis: "2026-12-14", glieder: [g(1, "Beauftragt", 280.5), g(2, "Geplant", 280.5), g(3, "Bestätigt", 211.5), g(4, "Durchgeführt", null), g(5, "Nachgewiesen", null)] };

describe("la clé", () => {
  it("AUS par défaut ; seule « an » allume ; lecteur en panne = AUS", () => {
    expect(zieleLageAbgleichAn()).toBe(false);
    for (const v of ["aus", "ja", "AN", true]) expect(zieleLageAbgleichAn({ [K]: v })).toBe(false);
    expect(zieleLageAbgleichAn(AN)).toBe(true);
    schalterLeserSetzen(() => AN); expect(zieleLageAbgleichAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(zieleLageAbgleichAn()).toBe(false);
  });
});

describe("AUS : rien", () => {
  it("clé absente ou « aus » : null", () => {
    expect(zieleLageAbgleich(ZIELE, LAGE)).toBe(null);
    expect(zieleLageAbgleich(ZIELE, LAGE, { karte: { [K]: "aus" } })).toBe(null);
  });
  it("aucun fichier de l'app (hors bancs) n'importe le moteur : l'app est identique à l'octet", () => {
    const racine = path.resolve(__dirname, "../../../../..");
    const treffer = [];
    const lauf = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      if (/lohn/i.test(f.name)) continue;   // garde de paie : aucun nom de paie n'est ouvert
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== "__tests__" && f.name !== "node_modules") lauf(p); }
      else if (/\.(jsx?|mjs)$/.test(f.name) && !p.endsWith("zieleLageAbgleich1220.js") && fs.readFileSync(p, "utf8").includes("zieleLageAbgleich1220")) treffer.push(path.relative(racine, p));
    } };
    lauf(racine);
    expect(treffer).toEqual([]);
  });
});

describe("AN : « Mit Lage abgleichen »", () => {
  it("périodes différentes : écart « anderer Zeitraum », jamais « zu klären » ; maillon 6 jamais lu", () => {
    const r = zieleLageAbgleich(ZIELE, LAGE, { karte: AN, soll: { 2: 1, 3: 0.95, 4: 0.9 } });
    expect(r.zeitraum).toEqual({ ziele: "07.12.2026–15.12.2026", lage: "14.12.2026", gleich: false });
    expect(r.zeilen).toEqual([
      { nr: 1, label: "Beauftragt", zieleH: 970, lageH: 280.5, differenzH: 689.5, text: "+689,5 Std. · anderer Zeitraum" },
      { nr: 2, label: "Geplant", zieleH: 970, lageH: 280.5, differenzH: 689.5, text: "+689,5 Std. · anderer Zeitraum" },
      { nr: 3, label: "Bestätigt", zieleH: 783.8, lageH: 211.5, differenzH: 572.3, text: "+572,3 Std. · anderer Zeitraum" },
      { nr: 4, label: "Durchgeführt", zieleH: 700, lageH: null, differenzH: null, text: "nicht gemessen · kein Abgleich" },
      { nr: 5, label: "Nachgewiesen", zieleH: null, lageH: null, differenzH: null, text: "nicht gemessen · kein Abgleich" },
    ]);
    expect(r.zeilen.map((z) => z.nr)).toEqual(GLIEDER_NR);
    expect(JSON.stringify(r)).not.toContain("Lohn");
    expect(r.satz).toBe("Ziele 07.12.2026–15.12.2026 · Lage 14.12.2026 · andere Zeiträume: Abweichungen sind nicht zu klären, sondern verschieden gezählt");
  });
  it("même période : l'écart est « zu klären » ; égalité dite « gleich »", () => {
    const lage = { ...ZIELE, glieder: [g(1, "Beauftragt", 970), g(2, "Geplant", 970), g(3, "Bestätigt", 790), g(4, "Durchgeführt", 700), g(5, "Nachgewiesen", null)] };
    const r = zieleLageAbgleich(ZIELE, lage, { karte: AN });
    expect(r.zeitraum.gleich).toBe(true);
    expect(r.zeilen.map((z) => z.text)).toEqual(["gleich", "gleich", "−6,2 Std. · zu klären", "gleich", "nicht gemessen · kein Abgleich"]);
    expect(r.satz).toBe("Gleicher Zeitraum (07.12.2026–15.12.2026) · 1 Glied weicht ab · zu klären");
  });
  it("période inconnue d'un côté : jamais « gleicher Zeitraum »", () => {
    const r = zieleLageAbgleich(ZIELE, { glieder: LAGE.glieder }, { karte: AN });
    expect(r.zeitraum).toEqual({ ziele: "07.12.2026–15.12.2026", lage: "Zeitraum unbekannt", gleich: false });
  });
});

describe("AN : trois grandeurs séparées (Ziele)", () => {
  it("Durchgang, Zielabstand, Verlust festgestellt, noch offen ≠ Verlust", () => {
    expect(dreiGroessen(ZIELE, { 2: 1, 3: 0.95, 4: 0.9 })).toEqual([
      { nr: 2, label: "Geplant", durchgang: { wert: 100, text: "100 %" }, zielabstand: { wertH: 0, text: "±0 Std." }, verlustFestgestellt: { wertH: 0, text: "0 Std." }, nochOffen: { wertH: 0, text: "0 Std. noch offen · kein Verlust" } },
      { nr: 3, label: "Bestätigt", durchgang: { wert: 80.8, text: "80,8 %" }, zielabstand: { wertH: -137.7, text: "−137,7 Std." }, verlustFestgestellt: { wertH: 186.2, text: "186,2 Std." }, nochOffen: { wertH: 0, text: "0 Std. noch offen · kein Verlust" } },
      { nr: 4, label: "Durchgeführt", durchgang: { wert: 89.3, text: "89,3 %" }, zielabstand: { wertH: -139.2, text: "−139,2 Std." }, verlustFestgestellt: { wertH: 50, text: "50 Std." }, nochOffen: { wertH: 33.8, text: "33,8 Std. noch offen · kein Verlust" } },
      { nr: 5, label: "Nachgewiesen", durchgang: { wert: null, text: "nicht gemessen" }, zielabstand: { wertH: null, text: "kein Soll" }, verlustFestgestellt: { wertH: null, text: "nicht gemessen" }, nochOffen: { wertH: null, text: "nicht gemessen" } },
    ]);
  });
  it("sans Soll : « kein Soll », jamais un écart inventé ; chaîne vide : tout « nicht gemessen »", () => {
    expect(dreiGroessen(ZIELE).map((x) => x.zielabstand.text)).toEqual(["kein Soll", "kein Soll", "kein Soll", "kein Soll"]);
    expect(dreiGroessen({}).every((x) => x.durchgang.wert === null && x.verlustFestgestellt.wertH === null)).toBe(true);
  });
});
