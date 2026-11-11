// P078-F3 (part App.jsx) — Lohn-Monat : « LO setzen ✓ » était offert à un profil qui n'écrit ni le plan
// ni les LN ; le clic finissait en refus serveur. Attendu : bouton inerte.
// u-app1-g : réduit un profil → livré derrière l'interrupteur `lo_setzen_nur_schreiber` (AUS par défaut). Le banc joue EIN, et AUS = comme avant.
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";

const z = zeile('{tt("LO setzen ✓")}</button>');
const a = z.indexOf('<button className="linkbtn" disabled={!!(lohnAb[mk]||{}).zu');
const KNOPF = z.slice(a, z.indexOf("</button>", a) + 9);
const knopf = (drole, lohnAb = {}, schalter = "ein") => jsxAusfuehren(KNOPF, { kastenKarte: () => ({ lo_setzen_nur_schreiber: schalter }), tt: (x) => x, drole, lohnAb, mk: "2026-11", lohnMonatZentralZu: false, lohnMonatSperrMotiv: "", darfSchreiben, schreibRechteAktuell: () => null });

describe("LOT C · P078-F3 — « LO setzen ✓ » n'est offert qu'à qui peut l'écrire", () => {
  it("QM : inerte", async () => { expect((await knopf("qm")).props.disabled).toBe(true); });
  it("Einsatzleitung (plan), LN-Management (ln) : actif ; mois clos : inerte (inchangé)", async () => {
    expect((await knopf("einsatzleiter")).props.disabled).toBe(false);
    expect((await knopf("lnb")).props.disabled).toBe(false);
    expect((await knopf("einsatzleiter", { "2026-11": { zu: true } })).props.disabled).toBe(true);
  });
  it("interrupteur AUS (défaut) : QM garde le bouton comme avant", async () => {
    for (const aus of [null, "aus", ""]) expect((await knopf("qm", {}, aus)).props.disabled).toBe(false);
  });
});
