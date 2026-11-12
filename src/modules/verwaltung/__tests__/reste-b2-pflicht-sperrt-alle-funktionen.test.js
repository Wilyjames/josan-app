// ============================================================
//  RESTE-NON-FAIT-1112 · B2 (clause 75) — PREUVE (M2.reste-partiel, 12.11.2026).
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md l.1124-1135), mot pour mot :
//    « quand un documet est manquant ou abgelaufen c est tout lesfonctons qui
//      sont bloquer » →
//    « (75) LES DOKUMENTTYPEN NE SONT PAS « JE FUNKTION » — UN PFLICHT-DOKUMENT
//      MANQUANT BLOQUE TOUT. […] Un type est simplement PFLICHT
//      (Voraussetzung) ou non ; si un document Pflicht est manquant,
//      abgelaufen ou non contrôlé, le Mitarbeiter est bloqué pour TOUTES les
//      fonctions (planification entière). »
//  Le banc joue la porte unique (verwaltung/logic.js maPlanbar) avec un type
//  Pflicht non exempté (« Arbeitserlaubnis », Wortlaut 165) et quatre
//  fonctions. Régime d'exploitation mesuré en prod (Wortlaut 165) :
//  dokumentRegel = « auch_fehlend ». L'interrupteur plansperre.je_funktion
//  reste AUS (aucun champ « je Funktion » n'est lu).
//  Hors champ, NOMMÉ : en régime « nur_abgelaufen » (réglage du 24.07, à
//  Wilfrid), un Pflicht JAMAIS déposé ne bloque pas — c'est le réglage, le
//  banc le dit sans le changer (Wortlaut 165 : on ne bascule pas le régime).
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { maPlanbar } from "../logic.js";

const JETZT = new Date("2026-11-12T08:00:00Z");
const TYPEN = [
  { id: "t-ae", name: "Arbeitserlaubnis", pflicht: true, voraussetzungFuerFunktionen: [] },
  { id: "t-hib", name: "Prüfungsschein HIB", pflicht: false, voraussetzungFuerFunktionen: ["375 HIB"] },
];
const FUNKTIONEN = [["Sipo"], ["375 HIB"], ["Helfer"], ["Sipo", "375 HIB", "Helfer", "SAS"]];
const ok = { status: "geprueft" };
const HIB_OK = { id: "d-hib", typId: "t-hib", ablaufAm: "2028-01-01", pruefung: ok, createdAt: "2026-10-01" };
const STRENG = { dokumentRegel: "auch_fehlend" };
const urteil = (doks, fn, regel = STRENG) => maPlanbar(doks, TYPEN, fn, JETZT, regel, { lokal: true });

describe("B2 · clause 75 — un Pflicht-Dokument manquant, abgelaufen ou non contrôlé bloque TOUTES les fonctions", () => {
  const faelle = [
    ["manquant", [HIB_OK]],
    ["abgelaufen", [HIB_OK, { id: "d-ae", typId: "t-ae", ablaufAm: "2026-10-31", pruefung: ok, createdAt: "2026-01-01" }]],
    ["non contrôlé", [HIB_OK, { id: "d-ae", typId: "t-ae", ablaufAm: "2028-01-01", pruefung: { status: "ungeprueft" }, createdAt: "2026-11-01" }]],
  ];
  for (const [wie, doks] of faelle)
    for (const fn of FUNKTIONEN)
      it(`Pflicht ${wie} · fonctions ${fn.join("+")} → bloqué partout`, () => {
        const r = urteil(doks, fn);
        expect(r.planbar).toBe(false);
        expect(r.alleFunktionen).toBe(true);
        expect(r.gruende.some((g) => g.typId === "t-ae")).toBe(true);
      });

  it("Pflicht valable et contrôlé → planbar (le blocage vient bien du Pflicht)", () => {
    const doks = [HIB_OK, { id: "d-ae", typId: "t-ae", ablaufAm: "2028-01-01", pruefung: ok, createdAt: "2026-10-01" }];
    for (const fn of FUNKTIONEN) expect(urteil(doks, fn).planbar).toBe(true);
  });

  it("régime nur_abgelaufen (réglage) : abgelaufen et non contrôlé bloquent tout ; « jamais déposé » est le réglage, nommé", () => {
    const regel = { dokumentRegel: "nur_abgelaufen" };
    for (const fn of FUNKTIONEN) {
      expect(urteil(faelle[1][1], fn, regel)).toMatchObject({ planbar: false, alleFunktionen: true });
      expect(urteil(faelle[2][1], fn, regel)).toMatchObject({ planbar: false, alleFunktionen: true });
      expect(urteil(faelle[0][1], fn, regel).planbar).toBe(true);
    }
  });
});
