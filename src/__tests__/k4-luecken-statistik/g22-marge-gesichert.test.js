// K4-Lücke G22 (Audit 25 #1) — « Marge gesichert » : recette acquise =
// budget (ou erloes posé) + avenants accordés, moins le consommé.
// Vorher (mesuré par l'audit) : 1000 € de budget, 800 € consommés, aucun
// avenant → « −800,00 € Marge gesichert », rouge. Nachher : +200 €.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as N from "../../modules/projekte/nachtrag.js";
import { budgetStand } from "../../modules/projekte/logic.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const schirm = readFileSync(join(RACINE, "src/modules/projekte/components/ProjekteBereich.jsx"), "utf8");
const projekt = { id: "pj1", budget: { gesamt: 1000 } };
const ist = { verbraucht: 800, gesamtStunden: 10, ohnePreisStunden: 0 };

describe("G22 · Marge gesichert", () => {
  it("ohne genehmigten Nachtrag: Budget − Verbraucht, nicht −Verbraucht", () => {
    expect(typeof N.projektForecast).toBe("function");
    const f = N.projektForecast({ projekt, stand: budgetStand(projekt, ist, []), nachtraege: [] });
    expect(f.margeSicherCt).toBe(20000);           // vorher −80000
    expect(f.ueberBudget).toBe(false);
  });
  it("genehmigte Nachträge zählen einmal (Erlös und Rahmen), offene nur als möglich", () => {
    const nt = [{ status: "genehmigt", betrag: 500 }, { status: "eingereicht", betrag: 300 }];
    const f = N.projektForecast({ projekt, stand: budgetStand(projekt, ist, nt), nachtraege: nt });
    expect(f.margeSicherCt).toBe(70000);           // vorher −30000 (500 − 800)
    expect(f.rahmenCt).toBe(150000);               // vorher 200000 (Nachtrag doppelt im Rahmen)
    expect(f.margeMoeglichCt).toBe(100000);
  });
  it("ein gesetzter Erlös ersetzt das Budget als Basis", () => {
    const f = N.projektForecast({ projekt: { ...projekt, erloes: 1200 }, stand: budgetStand(projekt, ist, []) });
    expect(f.margeSicherCt).toBe(40000);
  });
  it("der Projektschirm rechnet über projektForecast", () => {
    expect(schirm).toMatch(/const f = projektForecast\(\{ projekt, stand, nachtraege: projektNachtraege \}\)/);
  });
});

// 25-12 — pendant la lecture, ou si elle échoue, le schirm ne dit plus
// « (0) · Noch kein Projekt ».
describe("25-12 · Lade- und Fehlerzustand der Projekte", () => {
  it("»Noch kein Projekt« nur nach geantworteter Lesung; Ladehinweis und Fehler sichtbar", () => {
    expect(schirm).toMatch(/\{q\.isError && <div className="hint" role="alert">/);
    expect(schirm).toMatch(/\{q\.isLoading && <div className="hint">\{tt\("Projekte werden geladen …"\)\}/);
    expect(schirm).toMatch(/!projekte\.length && !neuOffen && !q\.isLoading && !q\.isError/);
    expect(schirm).toMatch(/\(\{q\.isLoading \? "…" : q\.isError \? "\?" : projekte\.length\}\)/);
  });
});
