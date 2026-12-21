// 11.11 — ROUGE sur la prod c600df34a1 (App.jsx du wagon u-app d'A, correction du lot C non rejouée) : FAUTE à A.u-app1.
// P077-1 — WhatsApp, profil en lecture (QM) : « Als Bild senden » écrivait la marque « gesendet » dans
// state:wa, le serveur refusait, l'écran affichait un refus. Attendu : aucun essai d'écriture sans le droit.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";
import { waMaIdEinzeln } from "../../modules/einsatzsteuerung/planSenden.js";
// M13, 04.12 : depuis M9 B6bis-2 (30.11), gesendet() (App.jsx:13024) écrit AUSSI « <tag>#<maId> » par
// waMaIdEinzeln(week, eins, cur, data.stammdaten, curKey, t) : la vraie fonction, une semaine sans tag (aucune clé
// « # » : ce banc mesure le DROIT d'écrire la marque par nom). Même correctif que la variante .rouge (124b157fdf).

const code = zeile("const gesendet=()=>");
function gesendet({ drole, darfConf = false, schreibrechte = null }) {
  const rufe = [];
  ausfuehren(`${code}\ngesendet();`, { data: { stammdaten: { schreibrechte } }, darfConf, darfSchreiben, drole, waState: { alt: "x" }, curKey: "KW46|Person", waMaIdEinzeln, week: null, eins: [], cur: "Person", setWaState: (x) => rufe.push(x), mae: false,
    ft3: () => false, toast: () => {}, tt: (x) => x });   // rot-i 11.12 : la garde lit ft3() (app:fix_tranche3_1208, bd391de374 : AN = un avis « Sendezeit nicht gespeichert », jamais une écriture) — injectée AUS = la garde d'avant ; toast/tt pour la branche AN   // D5 (39) : la ligne lit l interrupteur mae:client du composant ; AUS = la marque du 38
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
