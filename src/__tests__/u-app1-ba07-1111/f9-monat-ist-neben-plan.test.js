// BA07-F9 (M1.ba-07, part App.jsx). Décision M1 (23:27Z) : la Geschäftsführung doit voir l'Ist dans « Monat & Statistik ».
// Le calcul vit dans le module (statistik/istStunden.js) ; App.jsx le branche : MonatView reçoit `ist` et `befund`
// (montage {...props}), calcule istH et ajoute la colonne « Ist h ». Affichage seul : aucun euro (n°5 de Wilfrid tient).
// Ce banc LIT et EXÉCUTE les vraies lignes d'App.jsx avec le vrai module. Monde inventé.
import { describe, it, expect } from "vitest";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";
import { istStundenJeMitarbeiter, istVonQuelle } from "../../modules/statistik/istStunden.js";

const von = APP.findIndex((l) => l.startsWith("function MonatView({"));
const bis = APP.findIndex((l) => l.startsWith("function QuartalView({"));
const MONAT = APP.slice(von, bis);
const istZeile = MONAT.find((l) => l.includes("const istH=useMemo("));
const istAusdruck = /const istH=useMemo\(\(\)=>(.*?),\[list,ist,befund\]\);/.exec(istZeile || "")?.[1];
const zelle = MONAT.find((l) => l.includes('data-anker="monat.ist-h"'));

const LIST = [   // deux Schichten d'une même personne : l'une avec Ist confirmé, l'autre sans
  { id: "e1", name: "Erfunden Eins", date: "2026-11-09", net: 8 * 60, von: "06:00", bis: "14:00" },
  { id: "e2", name: "Erfunden Eins", date: "2026-11-10", net: 8 * 60, von: "06:00", bis: "14:00" },
];

describe("BA07-F9 — l'Ist à côté du plan dans Monat & Statistik", () => {
  it("la signature reçoit ist et befund (montés par {...props})", () => {
    expect(MONAT[0]).toMatch(/^function MonatView\(\{data,drole,toast,goto,ist=null,befund=null,/);
    expect(APP.find((l) => l.includes('{view==="monat"&&<MonatView '))).toContain("{...props}");
  });
  it("istH est calculé par le module, sur la même liste que le plan", () => {
    expect(istAusdruck).toBe("istStundenJeMitarbeiter(list,istVonQuelle(befund,ist))");
    const ist = { e1: { abrechnung: { minuten: 657 } } };   // décompte du Lohn-Manager : 10:57 h
    const r = ausfuehren(`return ${istAusdruck};`, { istStundenJeMitarbeiter, istVonQuelle, list: LIST, ist, befund: null });
    expect(r).toEqual(istStundenJeMitarbeiter(LIST, istVonQuelle(null, ist)));
    expect(r.ohneIst).toBe(1);
    expect(Object.values(r.perMA)).toEqual([{ plan: 960, ist: 657 + 480, mitIst: 1, ohneIst: 1 }]);
  });
  it("la colonne « Ist h » existe, à côté de « Netto h »", () => {
    expect(MONAT.join("\n")).toContain('<th className="r">{tt("Netto h")}</th><th className="r">{tt("Ist h")}</th>');
    expect(zelle).toBeTruthy();
    expect(zelle).toContain("fmtH(istH.perMA[n].ist)");
  });
  it("n°5 tient : aucun euro dans Monat & Statistik", () => {
    const M = MONAT.join("\n");
    expect(M).not.toMatch(/lohnVoll\(/);
    expect(M).not.toMatch(/euro\(/);
    expect(M).toContain("Verdienst und Lohnsumme berechnet nur der Lohn");
  });
});
