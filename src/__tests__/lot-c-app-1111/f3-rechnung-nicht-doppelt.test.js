// F3 (lot G) — la double saisie d'une facture manuelle sur une Baustelle n'était pas détectée :
// la même facture s'ajoutait deux fois. Attendu : la seconde est refusée avec sa phrase.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { rechnungSchonErfasst, rechnungDoppeltText } from "../../lib/rechnungDoppelt.js";

const code = block("const add=()=>{if(!(+m.betrag))return toast(tt(\"Betrag angeben\"),\"warn\");", "setFin({...F,rechnungen:neu});");

function add({ m, rechnungen }) {
  const toasts = []; const gesetzt = [];
  const fn = ausfuehren(`${code}\n};\nreturn add;`, { m, F: { rechnungen }, r: { title: "Teststelle" }, anrArr: ["A-100"], toast: (t, a) => { toasts.push([t, a]); },
    tt: (x) => x, stornoNr: () => null, clean: (s) => String(s || "").trim(), uid: () => "neu", isoDay: () => "2026-11-11",
    rechnungSchonErfasst, rechnungDoppeltText, setFin: (x) => gesetzt.push(x) });
  fn();
  return { toasts, gesetzt };
}
const M = { nr: "RE-2026-0042", betrag: "1200", von: "2026-11-02", bis: "2026-11-08", bezahlt: true };
const DA = { id: "x1", nr: "RE-2026-0042", anr: "A-100", baustelle: "Teststelle", betrag: 1200, datum: "2026-11-10", von: "2026-11-02", bis: "2026-11-08" };

describe("LOT C · F3 — une facture manuelle ne s'enregistre pas deux fois", () => {
  it("même numéro, même Baustelle → refus dit, rien n'est ajouté", () => {
    const { toasts, gesetzt } = add({ m: M, rechnungen: [DA] });
    expect(gesetzt).toEqual([]);
    expect(toasts).toEqual([["Rechnung RE-2026-0042 ist für diese Baustelle schon erfasst — nicht doppelt gespeichert", "warn"]]);
  });
  it("sans numéro : même montant, même période, même jour → refus", () => {
    const ohne = { ...DA, nr: "", datum: "2026-11-11" };
    const { gesetzt, toasts } = add({ m: { ...M, nr: "" }, rechnungen: [ohne] });
    expect(gesetzt).toEqual([]);
    expect(toasts[0][1]).toBe("warn");
  });
  it("un autre numéro, ou la même facture sur une autre Baustelle → elle s'enregistre (inchangé)", () => {
    expect(add({ m: { ...M, nr: "RE-2026-0043" }, rechnungen: [DA] }).gesetzt).toHaveLength(1);
    expect(add({ m: M, rechnungen: [{ ...DA, baustelle: "Andere Stelle", anr: "A-200" }] }).gesetzt).toHaveLength(1);
    expect(add({ m: M, rechnungen: [] }).gesetzt[0].rechnungen).toHaveLength(1);
  });
});
