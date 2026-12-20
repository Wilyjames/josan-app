// int15 #2 (M11, accord M3 04.12 13:42Z) — banc témoin : le titre et le fil suivent le Bereich de Projekte,
// et SEULEMENT pour la vue « projekte ». Trois autres vues (plan, material, fuel) : fil et titre à l'identique,
// même si une bande traîne dans le magasin. Dans App.jsx : 4 lignes, la valeur d'hier en repli.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fadenBauen } from "../../../lib/navigation/faden.js";
import { pjBereichKopf, pjSchirmTeil } from "../pjKopf.js";
import { PJ_BEREICHE } from "../pjBereiche.js";

const NAVG = [["PLANUNG", [["plan", "Wochenplan"], ["material", "Material"]]], ["FUHRPARK", [["fuel", "Kraftstoff"]]],
  ["PROJEKTMANAGEMENT", [["projekte", "Projekte & Nachträge"]]]];
const band = (aktiv) => ({ bereiche: PJ_BEREICHE, aktiv });
const label = (view) => NAVG.flatMap((g) => g[1]).find((n) => n[0] === view)?.[1];
// la même composition que App.jsx
const kopf = (view, mb) => { const t = pjBereichKopf(view, mb); return { titel: t || label(view), faden: fadenBauen({ navg: NAVG, view }).map(pjSchirmTeil(t)) }; };

describe("int15 #2 : titre et fil du Bereich", () => {
  it.each(["plan", "material", "fuel"])("vue %s : fil et titre avant = après, avec ou sans bande", (view) => {
    const vorher = { titel: label(view), faden: fadenBauen({ navg: NAVG, view }) };
    for (const mb of [null, band("projekte"), band("register"), band("katalog")]) expect(kopf(view, mb)).toEqual(vorher);
  });
  it("projekte, liste (premier Bereich) ou clés AUS (pas de bande) : « Projekte & Nachträge », comme aujourd'hui", () => {
    const heute = { titel: "Projekte & Nachträge", faden: fadenBauen({ navg: NAVG, view: "projekte" }) };
    expect(kopf("projekte", null)).toEqual(heute);
    expect(kopf("projekte", band("projekte"))).toEqual(heute);
  });
  it.each([["register", "Baustellen-Register"], ["katalog", "Preiskatalog"]])("projekte, Bereich %s : titre et fil en 2 pièces", (id, wort) => {
    const k = kopf("projekte", band(id));
    expect(k.titel).toBe(wort);
    expect(k.faden.map((t) => [t.art, t.text])).toEqual([["gruppe", "PROJEKTMANAGEMENT"], ["schirm", wort]]);
    expect(JSON.stringify(k)).not.toContain("Projekte & Nachträge");
  });
  it("App.jsx : 4 lignes, la valeur d'hier en repli", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
    const zeilen = app.map((z, i) => [i + 1, z]).filter(([, z]) => /pjKopfTitel|pjBereichKopf|pjSchirmTeil/.test(z)).map(([n]) => n);
    expect(zeilen).toEqual([637, 4635, 4983, 5524]);   // import · abonnement · fil · titre de la barre (M9 : PlanVeraltetLeiste ≈ 5935, pas de conflit)
    expect(app.join("\n")).toContain("const label=NAVG.flatMap(g=>g[1]).find(n=>n[0]===view)?.[1]||projektierungTitel(view);const pjKopfTitel=");   // la ligne d'hier, mot pour mot
    expect(app.join("\n")).toContain('title={tt(pjKopfTitel||label)}>{tt(pjKopfTitel||label)}</div>');
    expect(app.join("\n")).toContain("sache:fadenSache}).map(pjSchirmTeil(pjKopfTitel));");
  });
});
