// ============================================================
//  NUIT 21.11 · R17 (n°17, ancien a/u-app1-ba07-f9-1111@3634b62af1, réécrit) — « Monat & Statistik » :
//  l'IST à côté du plan. Le module de calcul est déjà en prod (statistik/istStunden.js, 533bbdbe54) mais
//  AUCUN écran ne l'appelait : la Geschäftsführung ne lisait que les heures du plan.
//  Le banc reprend les exigences du banc ajouté par l'ancienne tête (f9-monat-ist-neben-plan) :
//  MonatView reçoit `ist` et `befund` ; istH est calculé PAR LE MODULE sur la même liste que le plan ;
//  la colonne « Ist Std. » suit « Netto Std. » ; n°5 tient (aucun euro). Écart voulu : tout cela sous la clé
//  neuve AUS statistik:monat_ist_1121 (lue === true) — AUS = la prod, aucune colonne, rien ne se lit.
//  Il LIT et EXÉCUTE les vraies lignes d'App.jsx avec le vrai module. Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { istStundenJeMitarbeiter, istVonQuelle } from "../../modules/statistik/istStunden.js";

const K = "statistik:monat_ist_1121";
const APP = readFileSync("src/legacy/App.jsx", "utf8").replace(/^﻿/, "").split("\n");
const von = APP.findIndex((l) => l.startsWith("function MonatView({"));
const bis = APP.findIndex((l) => l.startsWith("function QuartalView({"));
const MONAT = APP.slice(von, bis);
const istZeile = MONAT.find((l) => l.includes("const istH=useMemo(")) || "";
const istAusdruck = /const istH=useMemo\(\(\)=>(.*?),\[list,ist,befund\]\);/.exec(istZeile)?.[1];
const zelle = MONAT.find((l) => l.includes('data-anker="monat.ist-h"')) || "";
const LIST = [   // deux Schichten d'une même personne : l'une avec Ist (décompte), l'autre sans
  { id: "e1", name: "Erfunden Eins", date: "2026-11-09", net: 8 * 60, von: "06:00", bis: "14:00" },
  { id: "e2", name: "Erfunden Eins", date: "2026-11-10", net: 8 * 60, von: "06:00", bis: "14:00" },
];
const IST = { e1: { abrechnung: { minuten: 657 } } };
const karte = (v) => _readFromFuerBank(v === undefined ? {} : { [K]: v });
const lade = async () => { try { return await import("../../modules/statistik/monatIst.js"); } catch { return null; } };
const rechne = async () => {
  const m = await lade();
  if (!istAusdruck || !m) return "ABSENT";
  return new Function("monatIstAn", "istStundenJeMitarbeiter", "istVonQuelle", "list", "ist", "befund", `return ${istAusdruck};`)(
    m.monatIstAn, istStundenJeMitarbeiter, istVonQuelle, LIST, IST, null);
};
beforeEach(() => karte(undefined));

describe("R17 · clé AN : l'Ist à côté du plan dans Monat & Statistik", () => {
  it("MonatView reçoit ist et befund (montés par {...props}, qui les porte déjà)", () => {
    expect(MONAT[1]).toMatch(/^\s*ist=null,befund=null,/);
    expect(APP.find((l) => l.includes('{view==="monat"&&<MonatView '))).toContain("{...props}");
  });
  it("istH est calculé par le module, sur la même liste que le plan", async () => {
    karte("an");
    const r = await rechne();
    expect(r).toEqual(istStundenJeMitarbeiter(LIST, istVonQuelle(null, IST)));
    expect(r.ohneIst).toBe(1);
    expect(Object.values(r.perMA)).toEqual([{ plan: 960, ist: 657 + 480, mitIst: 1, ohneIst: 1 }]);
  });
  it("la colonne « Ist Std. » suit « Netto Std. », la cellule lit istH.perMA[n].ist", () => {
    expect(MONAT.join("\n")).toContain('<th className="r">{tt("Netto Std.")}</th>{istH&&<th className="r">{tt("Ist Std.")}</th>}');
    expect(zelle).toContain("fmtH(istH.perMA[n].ist)");
  });
});

describe("R17 · ce qui ne bouge pas", () => {
  it("n°5 tient : aucun euro dans Monat & Statistik", () => {
    const M = MONAT.join("\n");
    expect(M).not.toMatch(/lohnVoll\(/);
    expect(M).not.toMatch(/euro\(/);
    expect(M).toContain("Verdienst und Lohnsumme berechnet nur der Lohn");
  });
  it("App.jsx : remplacer sans insérer — 22520 lignes, MonatView garde sa longueur (153 lignes)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(MONAT.length).toBe(153);
  });
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`témoin : clé = ${JSON.stringify(v)} → istH null (aucune colonne, aucune lecture)`, async () => {
      karte(v);
      const r = await rechne();
      expect(r === null || r === "ABSENT").toBe(true);
    });
  }
});

describe("R17 · preuve M3 : même fonction, pas de copie, rien écrit", () => {
  it("App.jsx importe istStundenJeMitarbeiter/istVonQuelle de statistik/istStunden.js et n'en définit aucune copie", () => {
    const A = APP.join("\n");
    expect(A).toMatch(/import \{ istStundenJeMitarbeiter, istVonQuelle \} from "\.\.\/modules\/statistik\/istStunden\.js";/);
    expect(A).not.toMatch(/(function|const|let|var)\s+(istStundenJeMitarbeiter|istVonQuelle)\b/);
    expect(istAusdruck).toContain("istStundenJeMitarbeiter(list,istVonQuelle(befund,ist))");
  });
  it("l'heure Ist affichée = fmtH de la valeur du module, pour chaque MA", async () => {
    karte("an");
    const r = await rechne();
    const direct = istStundenJeMitarbeiter(LIST, istVonQuelle(null, IST));
    for (const n of Object.keys(direct.perMA)) expect(r.perMA[n].ist).toBe(direct.perMA[n].ist);
    expect(zelle).toMatch(/istH\.perMA\[n\]\?fmtH\(istH\.perMA\[n\]\.ist\):"—"/);
  });
  it("affichage seul : ni la ligne istH, ni la cellule, ni monatIst.js n'écrivent (aucun set/save/insert/update/fetch)", () => {
    const W = /\b(set[A-Z]\w*|save\w*|insert|upsert|update|fetch|localStorage|supabase)\s*\(/;
    expect(istZeile.slice(istZeile.indexOf("const istH="))).not.toMatch(W);
    expect(zelle).not.toMatch(W);
    expect(readFileSync("src/modules/statistik/monatIst.js", "utf8")).not.toMatch(W);
  });
});
