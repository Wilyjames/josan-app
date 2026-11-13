// ============================================================
//  27.10.2026 — LISTE DES MODULES DE PROPRIETAIRE, n°5 : « Monat & Statistik »
//  refaisait la paie. Sa propre boucle `lohnVoll` par Einsatz donnait le KPI
//  « Lohnsumme (brutto, geschätzt) », la colonne « Verdienst € », les euros
//  par Funktion et par Baustelle — un TROISIÈME agrégateur du mois, sans la
//  Mindestvergütung, sans les absences payées, sans le VMA, que le Lohn
//  (`berechneLohnMonat`, l'agrégateur unique, lohn/einheit.js) connaît.
//
//  Proprietaire : « pk devrais il recalculer la paie alors que le lohn le fait
//  deja? ». Monat & Statistik garde ce qui est à lui — Einsätze, heures,
//  statuts, fonctions, Top-Baustellen, l'état du mois — et l'argent se lit
//  au Lohn : la tuile « Lohnsumme » y mène, au même mois.
//
//  Et la boucle à vide : la Zeiterfassung du Lohn-Monat envoyait « Monat
//  abschließen » vers « Monat & Statistik », qui ne ferme pas (`nurZustand`).
//  Elle mène désormais au Lohn (automatisch), onglet Lohn-Monat, AU MOIS
//  affiché — là où `MonatsAbschluss` ferme, avec sa photo.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tabZielFuer } from "../lib/navigation/kurzwege.js";
import { quellen } from "./_quelle.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
// T36 W2 (train 37) : MonatView est sorti d'App.jsx vers modules/statistik/MonatView.jsx (octet pour octet, E1) : le morceau se lit dans le fichier qui porte MonatView, jusqu'à QuartalView (App.jsx) ou la fin du module.
const APP = lies("src/legacy/App.jsx");
const MQ = quellen().find((t) => t.includes("function MonatView({"));
const MONAT = MQ.slice(MQ.indexOf("function MonatView({"), MQ.indexOf("function QuartalView({") < 0 ? undefined : MQ.indexOf("function QuartalView({"));

describe("n°5 — Monat & Statistik rechnet keinen Lohn", () => {
  it("kein lohnVoll, kein Euro im Monat & Statistik", () => {
    expect(MONAT.length).toBeGreaterThan(1000);
    expect(MONAT).not.toMatch(/lohnVoll\(/);
    expect(MONAT).not.toMatch(/euro\(/);
    expect(MONAT).not.toContain("Verdienst €");
  });

  it("die Lohnsumme führt in den Lohn, im selben Monat", () => {
    expect(MONAT).toContain('onOpen={kannLohn?()=>goto("lohnauto",{tab:"monat",monat:mk}):undefined}');
    expect(MONAT).toContain('data-testid="monat-lohn-im-lohn"');
  });

  it("« Monat abschließen » aus der Zeiterfassung des Lohn-Monats landet dort, wo der Monat schließt", () => {
    expect(APP).toContain('oeffneZiel({view:"lohnauto",tab:"monat",monat:m});');
    expect(APP).not.toContain('oeffneZiel({view:"monat",monat:m});');
  });

  it("das Sprungziel trägt den Monat, und der Lohn-Monat öffnet ihn", () => {
    expect(tabZielFuer("lohnauto", { tab: "monat", monat: "2026-09" }, ["lohnauto"], 7))
      .toEqual({ view: "lohnauto", tab: "monat", t: 7, monat: "2026-09" });
    expect(tabZielFuer("lohnauto", { tab: "monat" }, ["lohnauto"], 7)).toEqual({ view: "lohnauto", tab: "monat", t: 7 });
    const LB = lies("src/modules/lohn/components/LohnBereich.jsx");
    expect(LB).toContain("if (monatZiel && monatZiel.monat && monatZiel.t !== zielT) { setZielT(monatZiel.t); setMk(monatZiel.monat); }");
    expect(LB).toContain("monatZiel={tabZiel && tabZiel.monat ? tabZiel : null}");
  });
});
