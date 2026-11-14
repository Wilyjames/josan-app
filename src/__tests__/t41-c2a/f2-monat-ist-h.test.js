// ============================================================
//  F2 (train 41, couloir C2a, BA-07 F9) — la colonne « Ist h » de Monat &
//  Statistik, sous read_from["statistik:monat_ist_h"]. AUS : l'écran d'avant
//  (pas de colonne, l'ancien texte d'aide). EIN : l'Ist confirmé à côté du plan
//  (heures seules, aucun euro : n°5 tient). Ce banc LIT et EXÉCUTE les vraies
//  lignes de l'écran sorti (statistik/MonatView.jsx, 5C-R2). Monde inventé.
//  Repris de la source a/u-app1-ba07-f9-1111 (3634b62af1), adapté à l'interrupteur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ausfuehren } from "../u-app1-1111/_app.js";
import { monatIstAn, MONAT_IST_H_SCHALTER } from "../../modules/statistik/monatSchalter.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const APP = readFileSync(new URL("../../modules/statistik/MonatView.jsx", import.meta.url), "utf8").split("\n");
import { istStundenJeMitarbeiter, istVonQuelle } from "../../modules/statistik/istStunden.js";

const von = APP.findIndex((l) => /^(export )?function MonatView\(\{/.test(l));
const bis = APP.findIndex((l) => l.startsWith("function QuartalView({"));
const MONAT = APP.slice(von, bis > von ? bis : undefined);
const istZeile = MONAT.find((l) => l.includes("const istH=useMemo("));
const istAusdruck = /const istH=useMemo\(\(\)=>\(istAn\?(.*?):\{perMA:\{\}\}\),\[istAn,list,ist,befund\]\);/.exec(istZeile || "")?.[1];
const zelle = MONAT.find((l) => l.includes('data-anker="monat.ist-h"'));
const LIST = [
  { id: "e1", name: "Erfunden Eins", date: "2026-11-09", net: 8 * 60, von: "06:00", bis: "14:00" },
  { id: "e2", name: "Erfunden Eins", date: "2026-11-10", net: 8 * 60, von: "06:00", bis: "14:00" },
];

describe("F2 · l'Ist à côté du plan, derrière statistik:monat_ist_h", () => {
  it("l'interrupteur est lu par son nom, AUS par défaut", () => {
    expect(MONAT_IST_H_SCHALTER).toBe("statistik:monat_ist_h");
    expect(APP.some((l) => /import \{ monatIstAn(, [A-Za-z]+)* \} from "\.\/monatSchalter\.js";/.test(l))).toBe(true);   // GF-06 ajoute quartalSprungAn au même import
    _readFromFuerBank({}); expect(monatIstAn()).toBe(false);
    _readFromFuerBank({ [MONAT_IST_H_SCHALTER]: "an" }); expect(monatIstAn()).toBe(true);
    _readFromFuerBank(null);
    expect(istZeile).toContain("const istAn=monatIstAn();");
  });
  it("la signature reçoit ist et befund (montés par {...props})", () => {
    expect(MONAT[0]).toMatch(/function MonatView\(\{data,drole,toast,goto,ist=null,befund=null,/);
    expect(readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n").find((l) => l.includes('{view==="monat"&&<MonatView '))).toContain("{...props}");
  });
  it("EIN : istH est calculé par le module, sur la même liste que le plan", () => {
    expect(istAusdruck).toBe("istStundenJeMitarbeiter(list,istVonQuelle(befund,ist))");
    const ist = { e1: { abrechnung: { minuten: 657 } } };
    const r = ausfuehren(`return ${istAusdruck};`, { istStundenJeMitarbeiter, istVonQuelle, list: LIST, ist, befund: null });
    expect(r).toEqual(istStundenJeMitarbeiter(LIST, istVonQuelle(null, ist)));
    expect(Object.values(r.perMA)).toEqual([{ plan: 960, ist: 657 + 480, mitIst: 1, ohneIst: 1 }]);
  });
  it("la colonne et la cellule n'existent que sous EIN", () => {
    expect(MONAT.join("\n")).toContain('<th className="r">{tt("Netto h")}</th>{istAn&&<th className="r">{tt("Ist h")}</th>}');
    expect(zelle).toContain('{istAn&&<td className="r" data-anker="monat.ist-h">');
    expect(zelle).toContain("fmtH(istH.perMA[n].ist)");
  });
  it("AUS garde l'ancien texte d'aide, EIN dit Netto h / Ist h ; n°5 tient (aucun euro)", () => {
    const M = MONAT.join("\n");
    expect(M).toContain(':"Stunden aus dem Plan. Verdienst und Lohnsumme berechnet nur der Lohn (automatisch).")}');
    expect(M).toContain('istAn?"Netto h: Stunden aus dem Plan. Ist h: bestätigte Ist-Zeit, sonst Plan (n× Plan).');
    expect(M).not.toMatch(/lohnVoll\(/);
    expect(M).not.toMatch(/euro\(/);
  });
});
