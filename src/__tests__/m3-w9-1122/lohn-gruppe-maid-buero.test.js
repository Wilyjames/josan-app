// ============================================================
//  22.11.2026 · M3.w9, LOT PAIE — lohn:gruppe_maid_1122, partie Büro (bueroKategorienJeMa).
//  La carte est déjà par maId ; ce qui lisait encore le NOM : les Anträge (via kategorienAusDaten) et le retrait
//  Fixgehalt des jours « Unbezahlt ». Deux homonymes Büro : sous AN, chacun ses Anträge ; AUS : comme aujourd'hui.
//  DONNÉES INVENTÉES (noms « Erfunden … »). Aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { bueroKategorienJeMa } from "../../modules/lohn/buero.js"; import { lohnMineurSetzen } from "../../lib/lohnMineurs.js";

const KEY = "lohn:gruppe_maid_1122", FIX = "lohn:buero_fixgehalt_unbezahlt";
const B1 = { id: "erf-bg-1", name: "Erfunden Buerogleich", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const B2 = { id: "erf-bg-2", name: "Erfunden Buerogleich", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const BS = { id: "erf-bs", name: "Erfunden Buerosolo", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const MONAT = "2026-11";
const ant = (o) => ({ status: "genehmigt", ...o });
const ANTRAEGE = [
  ant({ id: "u1", typ: "urlaub", art: "unbezahlt", name: B1.name, maId: B1.id, von: "2026-11-04", bis: "2026-11-04" }),
  ant({ id: "k2", typ: "krank", name: B2.name, maId: B2.id, von: "2026-11-10", bis: "2026-11-10" }),
  ant({ id: "s1", typ: "krank", name: BS.name, von: "2026-11-11", bis: "2026-11-11" }),
];
const setze = (an) => { lohnMineurSetzen(FIX, true); schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; lohnMineurSetzen(FIX, null); });
const md5 = (x) => createHash("md5").update(JSON.stringify([...x.entries()].map(([k, v]) => [k, v, !!v.fix]))).digest("hex");
const karte = (mitarbeiter, konfig, an) => { setze(an); return bueroKategorienJeMa({ sd: normSd({ mitarbeiter }), monat: MONAT, antraege: ANTRAEGE, konfig }); };
const tage = (l, k) => (l || []).filter((x) => x.kuerzel === k).map((x) => x.datum);

describe("AN — deux homonymes Büro", () => {
  it("Fixgehalt : l'Unbezahlt de B1 n'est retiré qu'à B1", () => {
    const m = karte([B1, B2, BS], { [B1.id]: { modus: "fix" }, [B2.id]: { modus: "fix" } }, true);
    expect(tage(m.get(B1.id), "Unbezahlt")).toEqual(["2026-11-04"]);
    expect(tage(m.get(B2.id), "Unbezahlt")).toEqual([]);
  });
  it("Stundenlohn : le Krank de B2 n'est qu'à B2", () => {
    const m = karte([B1, B2, BS], {}, true);
    expect(tage(m.get(B2.id), "Krank")).toEqual(["2026-11-10"]);
    expect(tage(m.get(B1.id), "Krank")).toEqual([]);
  });
});

describe("AUS — par nom, comme aujourd'hui", () => {
  it("les deux homonymes voient les Anträge des deux", () => {
    const m = karte([B1, B2, BS], { [B1.id]: { modus: "fix" }, [B2.id]: { modus: "fix" } }, false);
    expect(tage(m.get(B2.id), "Unbezahlt")).toEqual(["2026-11-04"]);
  });
});

describe("monde sans homonyme : AUS = AN (md5)", () => {
  it("Stundenlohn et Fixgehalt", () => {
    for (const konfig of [{}, { [BS.id]: { modus: "fix" } }])
      expect(md5(karte([BS], konfig, true))).toBe(md5(karte([BS], konfig, false)));
  });
});
