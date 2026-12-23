// A1 (23.12.2026) — le coût du jour incomplet n'est jamais montré comme un total. Le calcul est celui d'App.jsx, extrait et exécuté.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as L from "../logic.js";
import * as U from "../../unterkunft/logic.js";
import { rateFor } from "../../../lib/lohn.js";
import { clean, isX, splitUhrzeit } from "../../../lib/format.js";
import { netMinutes } from "../../../lib/lohn.js";
import { vmaRegel } from "../../../modules/lohn/nachweis.js";
import * as K from "../kostenLuecken1223.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const a = APP.indexOf("const tagesKosten=(b,d,dd)=>{"), e = APP.indexOf("  // Konzept 07.08 §7", a);
const bau = (welt) => {
  const w = { ...L, ...U, ...K, rateFor, clean, isX, netMinutes, splitUhrzeit, vmaRegel, tt: (x) => x, fpk: { fahrzeuge: [] }, distanzMatrix: {}, unterkuenfte: [], ukZuordnungen: [], ukVertraege: [],
    ukVertragQ: { isSuccess: true }, distQ: { isSuccess: true }, ...welt };
  const namen = Object.keys(w).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && k !== "default");
  return new Function(...namen, `${APP.slice(a, e)}\nreturn tagesKosten;`)(...namen.map((k) => w[k]));
};
const TAG = new Date(2026, 11, 23);
const sd = { mitarbeiter: [{ id: "a", name: "Anna Beispiel" }, { id: "b", name: "Bernd Muster" }], loehne: { a: { std: 20 }, b: {} } };
const zelle = (n, x = {}) => ({ perDay: [{}, {}, { gemeldet: n, funktion: "SIPO", ...x }] });
const kasten = (...pers) => ({ pers, addr: "Musterweg 1", days: [{}, {}, { uhrzeit: "07:00 - 15:00" }] });
const lohn = (tk) => tk.kosten.posten.find((p) => p.name === "Lohn + Zuschläge");
const uk = (tk) => tk.kosten.posten.find((p) => p.name === "Unterkunft");

describe("Coût du jour", () => {
  it("tous les taux connus : le même montant qu'avant", () => {
    const tk = bau({ data: { stammdaten: sd } })(kasten(zelle("Anna Beispiel")), 2, TAG);
    expect(lohn(tk).betrag).toBeGreaterThan(0);
  });
  it("une personne sans Satz : plus de salaire partiel dans la somme, et l'écran le dit", () => {
    const tk = bau({ data: { stammdaten: sd } })(kasten(zelle("Anna Beispiel"), zelle("Bernd Muster")), 2, TAG);
    expect(lohn(tk).betrag).toBe(null);
    expect(tk.kosten.vergleichbar).toBe(false);
    expect(K.unvollstaendig(tk.kosten, tk.luecken).kurz).toBe("unvollständig: 1 Satz fehlt");
    expect(tk.luecken.satz).toEqual(["Bernd Muster"]);
  });
  it("un nom sans fiche compte comme un Satz qui manque", () => {
    const tk = bau({ data: { stammdaten: sd } })(kasten(zelle("Anna Beispiel"), zelle("Niemand Fremd")), 2, TAG);
    expect(tk.luecken.satz).toEqual(["Niemand Fremd"]);
  });
  const haus = { id: "u1", name: "Haus Muster", belegungen: [{ id: "z", maId: "a", von: "2026-12-01", bis: "2026-12-31" }] };
  it("loyer au contrat : il compte ; loyer jamais saisi : dit, pas 0 €", () => {
    const vertrag = [{ id: "v", unterkunftId: "u1", von: "2026-01-01", bis: "2027-01-01", betrag: 310, status: "Aktiv" }];
    const mit = bau({ data: { stammdaten: sd }, unterkuenfte: [haus], ukVertraege: vertrag })(kasten(zelle("Anna Beispiel")), 2, TAG);
    expect(uk(mit).betrag).toBeCloseTo(10, 5);
    const ohne = bau({ data: { stammdaten: sd }, unterkuenfte: [haus] })(kasten(zelle("Anna Beispiel")), 2, TAG);
    expect(uk(ohne).betrag).toBe(null);
    expect(ohne.luecken.miete).toEqual(["Haus Muster"]);
    const laedt = bau({ data: { stammdaten: sd }, unterkuenfte: [haus], ukVertragQ: { isSuccess: false } })(kasten(zelle("Anna Beispiel")), 2, TAG);
    expect(laedt.luecken.miete).toEqual([]);
    expect(uk(laedt)).toMatchObject({ betrag: null, grund: "noch nicht gelesen" });
  });
  it("un loyer de 0 € saisi reste un vrai 0", () => {
    const tk = bau({ data: { stammdaten: sd }, unterkuenfte: [{ ...haus, kostenMonat: 0 }] })(kasten(zelle("Anna Beispiel")), 2, TAG);
    expect(uk(tk).betrag).toBe(0);
  });
  it("un trajet sans distance reste nommé dans les kilomètres", () => {
    const tk = bau({ data: { stammdaten: sd } })(kasten(zelle("Anna Beispiel", { auto: "x" })), 2, TAG);
    expect(tk.luecken.weg).toEqual(["Anna Beispiel"]);
    expect(L.streckenSumme(tk.strecken).fehlend).toHaveLength(1);
  });
});
