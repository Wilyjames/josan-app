// Audit métier 10.11.2026 · ecrans-roles m4 — Fuhrpark (Fahrten, Kfz-Kosten, Versicherung) : un second champ de
// recherche, SANS libellé, sous les KPI, en plus de la recherche du module. Le filtre de liste dit maintenant ce qu'il est.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ListenFilter from "../ListenFilter.jsx";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lf = { q: "", setQ: () => {}, aktiv: false, treffer: 4, gesamt: 4 };

describe("audit 10.11 écrans m4 — le filtre de liste a un libellé visible", () => {
  it("le libellé et « nur diese Liste » se lisent au-dessus de la barre", () => {
    const h = renderToStaticMarkup(<ListenFilter lf={lf} label="Kosten filtern" />);
    expect(h).toMatch(/<div class="lfilter-t" aria-hidden="true">Kosten filtern · nur diese Liste<\/div>/);
  });
  it("la classe existe dans le style du module", () => {
    expect(readFileSync(fileURLToPath(new URL("../modulSucheStil.js", import.meta.url)), "utf8")).toMatch(/\.lfilter-t\{/);
  });
});
