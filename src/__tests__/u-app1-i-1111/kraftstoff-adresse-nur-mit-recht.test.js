// FAUTE M2.chef-serveur-2 (lot i, A.u-app1) — Kraftstoff › Adressen (App.jsx, KraftstoffView, seg « adressen ») : le champ
// d'adresse d'une Baustelle était offert sans le droit « baustellen.adresse_bearbeiten » ; le serveur répond 42501
// (kraftstoff, lohn, qm). Attendu, comme le panel W1 (modules/stammdaten/BaustellenAdressenPanel.jsx) : champ fermé et
// « 🔒 Nur lesen — das Recht … fehlt » sans le droit, quel que soit l'interrupteur stammdaten.adresse_nur_recht (le droit
// seul juge). On s'aligne sur un refus déjà donné par le serveur : pas d'interrupteur. baustelle_adresse_nur_param (h) reste.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren, zeile } from "../lot-c-app-1111/_app.js";
import { darfBaustellenAdresseBearbeiten } from "../../modules/stammdaten/baustellenAdressen.js";

const FELD = jsxElement("input", "defaultValue={(sd.baustellenAdr||{})[b.name]||\"\"}", { nurKopf: true });
const feld = (drole, { canParam = true, schalter = "aus" } = {}) => jsxAusfuehren(FELD, { darfBaustellenAdresseBearbeiten, drole, canParam,
  kastenKarte: () => ({ baustelle_adresse_nur_param: schalter }), tt: (x) => x, sd: { baustellenAdr: { T: "Teststr. 1" } }, b: { name: "T" } });

describe("Kraftstoff › Adressen — le champ suit le droit baustellen.adresse_bearbeiten", () => {
  for (const drole of ["kraftstoff", "lohn", "qm"]) it(`${drole} sans le droit : champ fermé, motif dit`, async () => {
    expect(darfBaustellenAdresseBearbeiten(drole)).toBe(false);
    const f = await feld(drole);
    expect(f.props.disabled).toBe(true);
    expect(f.props.title).toContain("Nur lesen");
  });
  it("un profil qui a le droit : champ ouvert comme avant ; baustelle_adresse_nur_param EIN sans canParam : fermé (h)", async () => {
    const mit = ["chefin", "master", "verwaltung", "einsatzleiter"].find((d) => darfBaustellenAdresseBearbeiten(d));
    expect(mit).toBeTruthy();
    expect((await feld(mit)).props.disabled).toBe(false);
    expect((await feld(mit, { canParam: false, schalter: "ein" })).props.disabled).toBe(true);
  });
  it("la section dit « 🔒 Nur lesen » sans le droit", () => {
    expect(zeile('data-anker="kraftstoff-adressen.nur-lesen"')).toContain("!darfBaustellenAdresseBearbeiten(drole)&&");
  });
});
