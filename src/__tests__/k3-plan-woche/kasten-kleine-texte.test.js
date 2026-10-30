// ============================================================
//  K3 PLAN-WOCHE · 30.10.2026 — Audit 05-K3, 06-K1, 06-K2, 06-K3 (klein).
//  ① 05-K3 : le bandeau « Noch keine Woche » suit le droit d'écrire le plan,
//    pas `istAdmin` (l'Einsatzleitung plane et le voyait pas) ;
//  ② 06-K1 : « 🗑 Baustelle » au lieu d'un « × » nu près de « ✕ Zuklappen » ;
//  ③ 06-K2 : la Maßnahme dit ce qu'elle tient (ce Kasten, cette semaine) ;
//  ④ 06-K3 : un lecteur lit pourquoi le Kasten est fermé.
//  ROUGE SANS LE FIX : App.jsx/BaustelleEigentum.jsx de ad11ace5f.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { darfSchreiben } from "../../lib/roles.js";
import { NUR_LESEN_PLAN } from "../../lib/kastenTexte.js";

const lies = (...p) => readFileSync(path.join(process.cwd(), ...p), "utf8");
const APP = lies("src", "legacy", "App.jsx");
const EIG = lies("src", "modules", "einsatzsteuerung", "components", "BaustelleEigentum.jsx");

describe("Plan/Kasten · kleine Befunde", () => {
  it("① 05-K3 : Leer-Hinweis für jeden, der den Plan schreibt", () => {
    expect(APP).toContain('{!data.weeks.length&&darfSchreiben("plan",drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null)&&<div className="import-banner no-print">');
    expect(APP).not.toContain('{!data.weeks.length&&istAdmin(drole)&&<div className="import-banner');
    expect(darfSchreiben("plan", "einsatzleiter", null), "Einsatzleitung plant").toBe(true);
    expect(darfSchreiben("plan", "teamleiter", null), "Teamleiter liest nur").toBe(false);
  });

  it("② 06-K1 : der Lösch-Knopf trägt einen Namen", () => {
    const i = APP.indexOf('data-anker="kasten.baustelle-loeschen"');
    const knopf = APP.slice(i, APP.indexOf("</button>", i));
    expect(knopf).toContain('"🗑 "+tt("Baustelle")');
    expect(knopf).not.toContain('tt("×")');
  });

  it("③ 06-K2 : Maßnahme verspricht nicht die ganze Baustelle", () => {
    expect(EIG).not.toContain("Gilt für alle Tage dieser Baustelle");
    expect(EIG).toContain("Gilt für alle Tage dieses Kastens in dieser Woche.");
  });

  it("④ 06-K3 : Nur-Lesen sagt warum (Kopfzeile und Name-Feld)", () => {
    expect(NUR_LESEN_PLAN).toMatch(/^Nur lesen — /);
    expect(APP).toContain('{nurLesen&&<span className="hint" data-testid="kasten.nur-lesen">{tt(NUR_LESEN_PLAN)}</span>}');
    expect(APP).toContain("title={kastenUrteil(bi)||(nurLesen?tt(NUR_LESEN_PLAN):undefined)}");
  });
});
