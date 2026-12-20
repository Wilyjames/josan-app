// ============================================================
//  22.11.2026 · M3.w12 (réserve M3) — lohn:gruppe_maid_1122 : si aucune fiche du nom partagé ne se résout
//  (résolveur sans vue), `firmenFichenGleichName` rend `null` — le chemin d'aujourd'hui — et jamais `[]`,
//  qui ne compterait ce nom pour personne. AUS : `null`, inchangé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)
vi.mock("../../modules/lohn/lohnGruppeMaId.js", async (orig) => ({ ...(await orig()), lohnGruppeResolver: () => ({ name: () => null }) }));

import { normSd, kategorienLohn } from "../../lib/lohn.js";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { firmenFichenGleichName } from "../../modules/statistik/firmenkostenGruppe.js";
import { firmenSeaue } from "../../modules/statistik/firmenkosten.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const sd = () => normSd({ mitarbeiter: [H1, H2], loehne: { [H1.id]: { std: 15 }, [H2.id]: { std: 20 } } });
const A = [{ status: "genehmigt", id: "a1", typ: "urlaub", name: H1.name, maId: H1.id, von: "2026-11-04", bis: "2026-11-04" }];
afterEach(() => { schalter.an = {}; });

describe("aucune fiche résolue", () => {
  it("AN : null, pas [] (ROUGE sur 15f31a087b)", () => {
    schalter.an = { [KEY]: true };
    expect(firmenFichenGleichName(sd(), { ma: H1, sd: sd() })).toBeNull();
  });
  it("AN : le nom reste compté, par le chemin d'aujourd'hui (la 1re fiche)", () => {
    schalter.an = { [KEY]: true }; const S = sd();
    const attendu = kategorienLohn(S, H1, kategorienAusDaten({ monat: "2026-11", ma: H1, antraege: A, schulungen: [], feiertage: [], einsaetze: [], sd: S })).betrag;
    expect(attendu).toBeGreaterThan(0);
    expect(firmenSeaue({ geld: null, sd: S, einsaetze: [], antraege: A, periode: "monat", anker: "2026-11-15" }).kategorien).toBeCloseTo(attendu, 2);
  });
  it("AUS : null", () => { expect(firmenFichenGleichName(sd(), { ma: H1, sd: sd() })).toBeNull(); });
});
