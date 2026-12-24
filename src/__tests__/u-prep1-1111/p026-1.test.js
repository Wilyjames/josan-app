// 026-1, part App.jsx (PATCHS-APPJSX/P026-1.md) — une Nachtschicht finit le lendemain : la porte
// (`darfEingeplantWerden`) reçoit le jour du début ET, pour une Nacht, le jour où elle finit (`bis`).
import { describe, it, expect } from "vitest";
import { APP, zeile, zeileNr, ausfuehren } from "./_app.js";
import { ueberMitternacht } from "../../lib/schichtSpuren.js";

const dayDate = (monday, d) => `${monday}+${d}`;
const clean = (s) => String(s || "").trim();
const WEEK = { monday: "2026-11-09", blocks: [{ days: [{}, {}, {}, {}, { uhrzeit: "22:00-06:00" }, { uhrzeit: "06:00-14:00" }, {}] }] };
function welt() {
  const gesehen = [];
  const z = zeile("const tuer=(ma,dd,funktion,name,zweitfunktion=");
  const r = ausfuehren(z + "\nreturn {tuer,nachtEnde:typeof nachtEnde===\"undefined\"?null:nachtEnde};", { darfEingeplantWerden: (ma, schicht) => { gesehen.push(schicht); return { erlaubt: true }; }, tuerKontext: {}, ueberMitternacht, clean, dayDate, week: WEEK });
  return { ...r, gesehen };
}
/** La `tuer:` que zellePruefen (1re) et setP (2e) passent à zellenEntscheidung, exécutée pour la case (bi, d). */
function zellenTuer(nr, d) {
  const w = welt();
  const treffer = APP.map((x, i) => (x.includes("tuer:(ma,funktion,name,zweitfunktion)=>tuer(ma,dayDate(week.monday,d),funktion,name,zweitfunktion") ? i : -1)).filter((i) => i >= 0);
  if (treffer.length !== 2) throw new Error(`« tuer: » des cellules : ${treffer.length} lignes (attendu : 2)`);
  const o = ausfuehren("return {" + APP[treffer[nr]] + "};", { tuer: w.tuer, nachtEnde: w.nachtEnde, dayDate, week: WEEK, bi: 0, d });
  o.tuer({ id: "m1" }, "SIPO", "Sverre Morgental", "");
  return w.gesehen[0];
}
describe("A.u-prep1 · 026-1 — la fin de la Nachtschicht arrive à la porte", () => {
  it("zellePruefen, vendredi 22:00-06:00 : `bis` = le samedi", () => {
    expect(zellenTuer(0, 4)).toEqual({ datum: "2026-11-09+4", funktion: "SIPO", name: "Sverre Morgental", zweitfunktion: "", bis: "2026-11-09+5" });
  });
  it("setP (l'écriture), vendredi 22:00-06:00 : `bis` = le samedi", () => {
    expect(zellenTuer(1, 4).bis).toBe("2026-11-09+5");
  });
  it("la Bereitschaft (l'écran) passe la même fin", () => {
    const i = zeileNr("nichtPlanbar:(()=>{const u=nurSicher(tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,");   // 24.12 : seuls les motifs sûrs s'affichent (nurSicher)
    expect(APP[i + 1].trim()).toBe("clean(pd.abgerechnet)||clean(pd.gemeldet),clean(pd.zweitfunktion),nachtEnde(bi,d)));");
  });
});
describe("A.u-prep1 · 026-1 — témoins", () => {
  it("Schicht de jour (samedi 06:00-14:00), case vide : pas de `bis`", () => {
    expect(zellenTuer(0, 5).bis == null).toBe(true);
    expect(zellenTuer(1, 6).bis == null).toBe(true);
  });
  it("les autres appelants de `tuer` (5 arguments) ne passent pas de fin", () => {
    const w = welt();
    w.tuer({ id: "m1" }, "2026-11-13", "SIPO", "Sverre Morgental");
    expect(w.gesehen[0].datum).toBe("2026-11-13");
    expect(w.gesehen[0].bis == null).toBe(true);
  });
});
