// 11.11 — ROUGE sur la prod c600df34a1 (App.jsx du wagon u-app d'A, correction du lot C non rejouée) : FAUTE à A.u-app1.
// P077-1 — WhatsApp, profil en lecture (QM) : « Als Bild senden » écrivait la marque « gesendet » dans
// state:wa, le serveur refusait, l'écran affichait un refus. Attendu : aucun essai d'écriture sans le droit.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";

const code = zeile("const gesendet=()=>");
function gesendet({ drole, darfConf = false, schreibrechte = null }) {
  const rufe = [];
  ausfuehren(`${code}\ngesendet();`, { data: { stammdaten: { schreibrechte } }, darfConf, darfSchreiben, drole, waState: { alt: "x" }, curKey: "KW46|Person", setWaState: (x) => rufe.push(x), mae: false });   // D5 (39) : la ligne lit l interrupteur mae:client du composant ; AUS = la marque du 38
  return rufe;
}
describe("LOT C · P077-1 — la marque « gesendet » ne part qu'avec le droit de l'écrire", () => {
  it("QM (lecture) : aucune écriture tentée", () => {
    expect(gesendet({ drole: "qm" })).toEqual([]);
    expect(gesendet({ drole: "" })).toEqual([]);
  });
  it("Einsatzleiter, Verwaltung, ou le droit sonder.wa_bestaetigen : la marque s'écrit comme avant", () => {
    for (const p of [{ drole: "einsatzleiter" }, { drole: "verwaltung" }, { drole: "master" }, { drole: "qm", darfConf: true }]) {
      const r = gesendet(p);
      expect(r, JSON.stringify(p)).toHaveLength(1);
      expect(Object.keys(r[0])).toEqual(["alt", "KW46|Person"]);
    }
  });
});
