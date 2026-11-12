// Wagon f · F-BA02-02 (M1.ba-02, part App) — le Planungsassistent reçoit le statut de confirmation
// de PlanEdit (`best = useBestaetigung(week)`, la même source que Team et Bestätigungen). Sans lui,
// une Schicht refusée n'entre pas dans « Zu tun » et rien ne propose de remplaçant.
// Le panneau lui-même est jugé par ba02-abgelehnt-ersatz-zutun (M1) ; ici, la ligne de l'hôte.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const debut = APP.indexOf('<PlanungsPanel falteK="assistent"');
const balise = APP.slice(debut, APP.indexOf("}}}}/>", debut) + 6);
const planEdit = APP.slice(APP.indexOf("function PlanEdit("), debut);

describe("F-BA02-02 · PlanEdit passe statusVon au Planungsassistent", () => {
  it("la balise du panneau porte statusVon={best.statusVon}", () => {
    expect(debut, "la balise du panneau").toBeGreaterThan(0);
    expect(balise).toMatch(/\sstatusVon=\{best\.statusVon\}/);
  });
  it("témoin : best est le hook de confirmation de la semaine, dans PlanEdit", () => {
    expect(planEdit).toContain("const best=useBestaetigung(week);");
  });
});
