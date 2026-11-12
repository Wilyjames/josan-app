// cs4n (09.11.2026, le propriétaire) — l'écran du MA : « bis wann gilt diese
// Anfrage ? ». Décision nommée : le MA choisit la période parmi SES jours
// planifiés de la même Schicht ; le montant proposé = 1 trajet × N ; une
// Schicht d'un seul jour à 1 trajet envoie exactement l'Anfrage d'avant.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import FahrtenWahl from "../components/FahrtenWahl.jsx";

const STEPPER = readFileSync(fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");
const sid = (d) => `09.11-15.11.26_2_${d}_0`;
const tage = [0, 1, 2].map((d) => ({ schichtId: sid(d), datum: new Date(2026, 10, 9 + d), tag: d, uhrzeit: "07:00" }));

describe("cs4n · FahrtenWahl", () => {
  it("montre les jours, coche jusqu'au « bis », compte les trajets", () => {
    const html = renderToStaticMarkup(<FahrtenWahl tage={tage} bisSchichtId={sid(1)} wegeJe={{ [sid(1)]: 2 }} betragJeFahrt={4.5} onChange={() => {}} />);
    expect(html).toContain("Gilt bis");
    expect((html.match(/aria-pressed="true"/g) || []).length).toBe(4); // 2 jours + leur nombre de trajets
    expect(html).toMatch(/2 Tage · 3 Fahrten · 3 × 4,50/);
    expect(html).not.toMatch(/<select/);   // S50 : aucun <select> dans le Stepper
  });
  it("rien sans jour", () => {
    expect(renderToStaticMarkup(<FahrtenWahl tage={[]} onChange={() => {}} />)).toBe("");
  });
});

describe("cs4n · le Stepper envoie la période", () => {
  it("montant = 1 trajet × N, période envoyée seulement si N > 1", () => {
    expect(STEPPER).toContain("const vorschlag = mehrfach ? betragFuerFahrten(betragJeFahrt, fahrten) : betragJeFahrt;");
    expect(STEPPER).toMatch(/\.\.\.\(mehrfach \? \{ fahrten, kmJeFahrt: route \? route\.kmGesamt : null, betragJeFahrt \} : \{\}\)/);
  });
  it("chaque jour de la période passe la porte de confirmation, et sort de « diente auch »", () => {
    expect(STEPPER).toContain("...fahrten.map((f) => f.schichtId)];");
    expect(STEPPER).toContain("!fahrten.some((f) => f.schichtId === s.schichtId)");
  });
  it("choisir une autre Schicht remet la période au jour choisi", () => {
    expect(STEPPER).toContain("bisSchichtId: s.schichtId, wegeJe: {},");
  });
});
