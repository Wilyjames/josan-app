// P078-F3 (part App.jsx) — Lohn-Monat : « LO setzen ✓ » était offert à un profil qui n'écrit ni le plan
// ni les LN ; le clic finissait en refus serveur. Attendu : bouton inerte.
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";

const z = zeile('{tt("LO setzen ✓")}</button>');
const a = z.indexOf('<button className="linkbtn" disabled={!!(lohnAb[mk]||{}).zu');
const KNOPF = z.slice(a, z.indexOf("</button>", a) + 9);
const knopf = (drole, lohnAb = {}) => jsxAusfuehren(KNOPF, { tt: (x) => x, drole, lohnAb, mk: "2026-11", lohnMonatZentralZu: false, lohnMonatSperrMotiv: "", darfSchreiben, schreibRechteAktuell: () => null });

describe("LOT C · P078-F3 — « LO setzen ✓ » n'est offert qu'à qui peut l'écrire", () => {
  it("QM : inerte", async () => { expect((await knopf("qm")).props.disabled).toBe(true); });
  it("Einsatzleitung (plan), LN-Management (ln) : actif ; mois clos : inerte (inchangé)", async () => {
    expect((await knopf("einsatzleiter")).props.disabled).toBe(false);
    expect((await knopf("lnb")).props.disabled).toBe(false);
    expect((await knopf("einsatzleiter", { "2026-11": { zu: true } })).props.disabled).toBe(true);
  });
});
