// ============================================================
//  V2-SELBST LOT 3 (18.12.2026) — tore.js pour ln : la clé est celle de la VERNETZUNG (B55), plus autopilot:ln_1214.
//  Concordance sur le TEXTE source de lib/vernetzung (aucun import de l'app). Données fictives.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { autopilotLage, AUTOPILOT_SCHALTER, AUTOPILOT_DOMAENEN, autopilotDomaeneSchalter, VERNETZUNG_DOMAENEN, VERNETZUNG_MEISTER, VERNETZUNG_AUSFUEHRER, vernetzungSchluessel } from "../tore.js";
import * as Z from "../../autonomie/zulaessigkeit.js";

const q = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const VN = { [VERNETZUNG_MEISTER]: "an", [VERNETZUNG_AUSFUEHRER]: "an", [vernetzungSchluessel("ln")]: "an" };
const STUFEN = { ln: 4, plan: 4, verw: 4 };

describe("tore.js · ln par la vernetzung", () => {
  it("mêmes noms que lib/vernetzung et que le diagnostic L7 (zulaessigkeit.js)", () => {
    expect(q("../../../../lib/vernetzung/stufe.js")).toContain(`export const VERNETZUNG_SCHALTER = "${VERNETZUNG_MEISTER}";`);
    expect(q("../../../../lib/vernetzung/leser.js")).toContain(`export const AUSFUEHRER_SCHALTER = "${VERNETZUNG_AUSFUEHRER}";`);
    expect(q("../../../../lib/vernetzung/lauf.js")).toContain("export const wirkungSchalter = (domaene) => `vernetzung:wirkung_${domaene}_1217`;");
    expect([VERNETZUNG_DOMAENEN, VERNETZUNG_MEISTER, VERNETZUNG_AUSFUEHRER, vernetzungSchluessel("ln")]).toEqual([Z.VERNETZUNG_DOMAENEN, Z.VERNETZUNG_MEISTER, Z.VERNETZUNG_AUSFUEHRER, Z.vernetzungSchluessel("ln")]);
  });
  it("carte de prod (vernetzung AN, ni autopilot:ln_1214 ni maîtresse) : ln allumé, son niveau lu", () => {
    const L = autopilotLage({ karte: { ...VN }, stufen: STUFEN });
    expect(L.domaeneAn("ln")).toBe(true);
    expect(L.stufe("ln")).toBe(4);
    expect(L.darf("ln")).toBe(true);
  });
  it("autopilot:ln_1214 seule ne suffit plus ; chaque clé de la vernetzung compte", () => {
    expect(autopilotLage({ karte: { [AUTOPILOT_SCHALTER]: "an", [autopilotDomaeneSchalter("ln")]: "an" }, stufen: STUFEN }).domaeneAn("ln")).toBe(false);
    for (const weg of Object.keys(VN)) {
      const k = { ...VN }; delete k[weg];
      expect(autopilotLage({ karte: k, stufen: STUFEN }).domaeneAn("ln"), weg).toBe(false);
    }
  });
  it("les autres domaines : inchangés", () => {
    const L = autopilotLage({ karte: { [AUTOPILOT_SCHALTER]: "an", [autopilotDomaeneSchalter("plan")]: "an", ...VN }, stufen: STUFEN });
    expect(L.domaeneAn("plan")).toBe(true);
    expect(L.domaeneAn("verw")).toBe(false);
    expect(L.domaeneAn("netz")).toBe(true);
    expect(autopilotLage({ karte: { ...VN } }).domaeneAn("netz")).toBe(false);
    expect(AUTOPILOT_DOMAENEN).toContain("ln");
  });
  it("le texte du refus pour ln nomme la vernetzung", () => {
    expect(q("../tore.js")).toContain("`Vernetzung für „${g.domaene}“ ist aus (${vernetzungSchluessel(g.domaene)}): nur Vorschlag.`");
  });
});
