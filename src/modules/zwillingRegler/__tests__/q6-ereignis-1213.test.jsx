// ============================================================
//  Z1 · Q6 ligne 159 part 2 (13.12.2026) — le côté app : la Kette d'un événement dans la même forme que les autres
//  scénarios (ereignisZeilen), la sorte « Ereignis » du Vergleich sous la clé, chaque refus dit en clair.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ereignisZeilen, EREIGNIS_ARTEN, EREIGNIS_START } from "../leitstand/simulator.js";

const AN = () => _readFromFuerBank({ "zwilling:q6_konzept_1213": "an" });
const AUS = () => _readFromFuerBank({});
afterEach(() => AUS());
const R = { art: "ereignis", ereignis: "neuer_auftrag", ablauf: "neue_baustelle", name: "Neue Baustelle", start: "wartet_auf_ja", schon: false, ab: "2026-12-14", ende: "2026-12-24",
  schritte: [{ nr: 1, titel: "Schritt 1", faellig: "2026-12-16" }, { nr: 2, titel: "Schritt 2", faellig: "2026-12-24" }] };

describe("Q6 l.159 ereignisZeilen", () => {
  it("AN : les étapes et la durée ; le départ et « schon » gardés ; AUS : « aus »", () => {
    AN();
    const z = ereignisZeilen(R);
    expect(z.zeilen.map((x) => [x.key, x.simuliert])).toEqual([["ereignis:schritte", 2], ["ereignis:tage", 10]]);
    expect([z.name, z.start, z.schon]).toEqual(["Neue Baustelle", "wartet_auf_ja", false]);
    expect(ereignisZeilen({ ...R, grund: "ohne_ablauf", schritte: [] }).fehler).toBe("ohne_ablauf");
    expect(ereignisZeilen({ fehler: true }).fehler).toBe("nicht_gelesen");
    AUS();
    expect(ereignisZeilen(R).fehler).toBe("aus");
  });
  it("les mots : aucun motif de santé parmi les événements ; chaque départ a sa phrase", () => {
    expect(EREIGNIS_ARTEN.map(([k]) => k)).not.toContain("krankmeldung");
    expect(Object.keys(EREIGNIS_START).sort()).toEqual(["nie_automatisch", "selbst_moeglich", "wartet_auf_ja"]);
  });
  it("Vergleich : « Ereignis » sous la clé ; vorschau serveur ; refus dits en clair", () => {
    const v = readFileSync(new URL("../reglerPremium/VergleichPremium.jsx", import.meta.url), "utf8");
    expect(v).toContain('q6An() ? [...SIM_ARTEN_Q6.filter((a) => a.key === "einstellung"), GEMISCHT, EREIGNIS] : []');
    expect(v).toContain('ereignisZeilen(await P.vorschau("ereignis", { art: w.ereignis }))');
    for (const g of ["ohne_ablauf", "ohne_modell", "n3_fehlt"]) expect(v).toMatch(new RegExp(`${g}: "`));
  });
});
