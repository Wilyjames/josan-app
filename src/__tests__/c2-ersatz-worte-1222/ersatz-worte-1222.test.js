// fix:ersatz_echte_personen_1222 — les quatre remarques d'ABNAHME (22.12.2026) sur « Jemand fällt aus » : ce qui est fini, qui remplace qui,
// personne déplacé dans la même Schicht, les heures de la chaîne. Semaine inventée (_probeheim.js) : 3 nuits, SAS a, SI b et c ; d et e libres.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { wocheLesen, ausfall } from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { arbzgArbeitsMinuten } from "../../lib/arbzg.js";
import { netMinutes } from "../../lib/lohn.js";
import { berlinMinuten } from "../../modules/v2/kern/zeit.js";
import { probeheim, MO, DI, MI } from "./_probeheim.js";

const K = ["fix:ersatz_echte_personen_1222", "fix:szenarien_ausfall_fenster_1222"], an = (m = {}) => _readFromFuerBank({ ...Object.fromEntries(K.map((k) => [k, "an"])), ...m });
const lesen = (o, heute = MO) => wocheLesen(probeheim(o), { heute, profil: "chefin" }), R = (wer, o, jetzt = null) => ausfall(lesen(o), wer, { jetzt });
beforeEach(() => an()); afterAll(() => _readFromFuerBank(null));

describe("« Jemand fällt aus », les remarques d'ABNAHME", () => {
  it("1. une Schicht finie n'est plus à remplacer ; celle qui court encore, oui ; clé AUS : comme hier", () => {
    expect(R("a", {}, berlinMinuten(DI, "06:00")).zeilen.map((z) => z.wann)).toEqual(["Di 22.12.2026, 22–6 Uhr", "Mi 23.12.2026, 22–6 Uhr"]);
    expect(R("a", {}, berlinMinuten(DI, "05:59")).zeilen).toHaveLength(3);
    expect(ausfall(lesen({}, MI), "a").zeilen.map((z) => z.tag)).toEqual(expect.arrayContaining(["Mi 23.12.2026"]));
    expect(ausfall(lesen({}, "2026-12-27"), "a")).toMatchObject({ zeilen: [], keinePlanung: true });
    _readFromFuerBank({ [K[1]]: "an" }); expect(R("a", {}, berlinMinuten(MI, "12:00")).zeilen).toHaveLength(3);
  });
  it("2. qui remplace qui, avec la fonction ; l'autre trou de la même Schicht est dit à part", () => {
    const [mo, di] = R("a", { krankAb: DI }).zeilen;
    expect([mo.ersatz, mo.umbau]).toEqual([expect.stringMatching(/^Ersatz möglich: .*\) statt Person MA-A \(300 SAS\)$/), null]);
    expect(di.ersatz).toMatch(/ statt Person MA-A \(300 SAS\)$/); expect(di.ersatz).not.toMatch(/100/);
    expect(di.umbau).toMatch(/^Außerdem ist in dieser Schicht offen: 100 SI\. Möglich: Person MA-[DE] \(/);
  });
  it("3. qui garde son poste n'est jamais proposé dans la même Schicht, même si son propre titre est gesperrt", () => {
    an({ "plan.sperre_serveur": "ein" });
    const sd = { mitarbeiter: ["a", "b", "c", "d", "e"].map((id) => ({ id, name: `Person MA-${id.toUpperCase()}`, kuerzel: `MA-${id.toUpperCase()}`, ...(id === "c" ? { gesperrteFunktionen: ["100"] } : {}) })) };
    for (const z of R("a", { mehr: { sd } }).zeilen) { expect(`${z.ersatz} ${z.umbau}`).not.toMatch(/Person MA-[BC]\b/); expect(z.ersatz).toMatch(/Person MA-[DE]\b/); }
  });
  it("4. les heures sont celles de la chaîne : 3 personnes × 7,5 ; la même Pause que le Wochenplan", () => {
    expect(R("a").zeilen.map((z) => z.stunden)).toEqual(["22,5 Std.", "22,5 Std.", "22,5 Std."]);
    for (const [von, bis, brutto] of [["08:00", "12:00", 240], ["06:00", "12:00", 360], ["06:00", "14:00", 480], ["08:00", "17:00", 540], ["08:00", "17:30", 570], ["10:00", "20:00", 600], ["18:00", "06:00", 720]]) expect(arbzgArbeitsMinuten(brutto), `${von}-${bis}`).toBe(netMinutes(von, bis, DI));
  });
});
