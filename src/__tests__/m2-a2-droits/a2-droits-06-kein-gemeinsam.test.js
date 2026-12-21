// ============================================================
//  FAUTE-A2-droits-06 (mineur, audit A2 droits 13.11.2026, docs/AUDIT-1113/droits.md)
//  lib/rechteModule.js : « Kein » (ou « Lesen ») sur TOUS les modules qui
//  partagent un domaine d'écriture, dans la même Vorschau, ne retirait jamais
//  le domaine (chacun voyait l'autre encore en écriture).
//  SOLL, sous l'interrupteur AUS `rechte:modul_kein_gemeinsam` (retrait de
//  droit) : EIN = le domaine part quand tous ses modules le demandent ;
//  AUS = comme avant, mot pour mot. Rouge sur ee18deeb2c : les cas EIN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { vorschauBerechnen, modusVon } from "../../lib/rechteModule.js";

const ROLLE = "teamleiter";
const DOMAIN = "schreiben.koordination";
const VIER = ["koord", "todosall", "ueberwachung", "todos"];
const HAT = () => new Set([DOMAIN, "todos.alle_lesen", ...VIER.map((v) => "ansicht." + v)]);
const alle = (ziel, liste = VIER) => Object.fromEntries(liste.map((v) => [v, ziel]));

describe("A2-droits-06 : un domaine d'écriture partagé, quatre modules", () => {
  it("le point de départ : les quatre modules écrivent", () => {
    for (const v of VIER) expect(modusVon(v, HAT())).toBe("beides");
  });
  it("AUS (standard) : comme avant — le domaine reste, avec un hinweis", () => {
    const r = vorschauBerechnen(ROLLE, alle("kein"), HAT());
    expect(r.danach.has(DOMAIN)).toBe(true);
    expect(r.hinweise.some((h) => h.startsWith(DOMAIN + " bleibt"))).toBe(true);
    const r2 = vorschauBerechnen(ROLLE, alle("kein"), HAT(), { keinGemeinsam: "an" });   // seul `true` allume
    expect(r2.danach.has(DOMAIN)).toBe(true);
  });
  it("EIN : les quatre à « Kein » → le domaine part, une seule ligne de retrait", () => {
    const r = vorschauBerechnen(ROLLE, alle("kein"), HAT(), { keinGemeinsam: true });
    expect(r.danach.has(DOMAIN)).toBe(false);
    expect(r.aenderungen.filter((a) => a.recht === DOMAIN)).toEqual([{ drole: ROLLE, recht: DOMAIN, an: false }]);
    for (const v of VIER) expect(modusVon(v, r.danach)).toBe("kein");
  });
  it("EIN : les quatre à « Lesen » → le domaine part, les menus restent", () => {
    const r = vorschauBerechnen(ROLLE, alle("lesen"), HAT(), { keinGemeinsam: true });
    expect(r.danach.has(DOMAIN)).toBe(false);
    for (const v of VIER) expect(modusVon(v, r.danach)).toBe("lesen");
  });
  it("EIN, cas contraire : trois sur quatre → le domaine reste (le 4e écrit encore)", () => {
    const r = vorschauBerechnen(ROLLE, alle("kein", VIER.slice(0, 3)), HAT(), { keinGemeinsam: true });
    expect(r.danach.has(DOMAIN)).toBe(true);
    expect(modusVon("todos", r.danach)).toBe("beides");
  });
  it("l'écran lit l'interrupteur, seul `an` allume", () => {
    const s = readFileSync(fileURLToPath(new URL("../../modules/rechte/ModuleJeProfil.jsx", import.meta.url)), "utf8");
    expect(s).toMatch(/schalterAn\(MODUL_KEIN_GEMEINSAM_SCHALTER\) === true/);
    const m = readFileSync(fileURLToPath(new URL("../../lib/rechteModule.js", import.meta.url)), "utf8");
    expect(m).toMatch(/MODUL_KEIN_GEMEINSAM_SCHALTER = "rechte:modul_kein_gemeinsam"/);
  });
});
