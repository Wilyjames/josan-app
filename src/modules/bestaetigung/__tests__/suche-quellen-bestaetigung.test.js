// 09.11.2026 · SUCHE-MODULE L5 — banc de la source de recherche des Bestätigungen.
import { describe, it, expect } from "vitest";
import { bestaetigungSuchQuellen } from "../sucheQuellen.js";
import { modulSuchen } from "../../gemeinsam/modulSuche.js";

const zeilen = [
  { name: "Jonas Becker", offen: [{ baustelle: "Bahnhof Bruchsal" }, { baustelle: "—" }], pendeln: [], geaendert: [], abgelehnt: [], ueberfaellig: true },
  { name: "Mehmet Yilmaz", offen: [], pendeln: [], geaendert: [], abgelehnt: [{ baustelle: "Karlsruhe Hbf" }] },
  { name: "" },
];
const geoeffnet = [];
const q = bestaetigungSuchQuellen({ zeilen, oeffnen: (k) => geoeffnet.push(k) });

describe("SUCHE-MODULE L5 · source Bestätigungen", () => {
  it("lire : les personnes nommées", () => { expect(q[0].lesen()).toHaveLength(2); });
  it("champs : nom, Baustellen des Schichten, stand, überfällig", () => {
    expect(modulSuchen(q, "bruchsal")[0].treffer[0].schluessel).toBe("ub:Jonas Becker");
    expect(modulSuchen(q, "abgelehnt")[0].treffer[0].objekt.name).toBe("Mehmet Yilmaz");
    expect(modulSuchen(q, "uberfallig")[0].gesamt).toBe(1);
  });
  it("ouvrir : la ligne de la personne", () => {
    const t = modulSuchen(q, "karlsruhe")[0].treffer[0]; t.quelle.oeffnen(t.objekt);
    expect(geoeffnet).toEqual(["ub:Mehmet Yilmaz"]);
  });
});
