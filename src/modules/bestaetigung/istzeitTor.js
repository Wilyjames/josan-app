// ============================================================
//  hf/1128 (LOHN) — DIE TÜR « antwortDurchIstzeit », IN IHREM EIGENEN REPOSITORY.
//
//  Die nachgeholte Bestätigung (Schalter lohn:ist_schritte_schreiben_1117, AUS) schreibt
//  state:conf2 wie jede Antwort, urteilt aber nach dem Recht « Durchführung » — dem Recht,
//  das die Lohnbuchhaltung trägt. Stand sie im bestaetigungRepository, gab die Ableitung der
//  Schreibmatrix (bugs947/l15) den Bereich « durchfuehrung » ALLEN bewachten Schlüsseln jener
//  Datei (state:erinner, state:planungsfaelle) : mehr Recht, als die Geste braucht (CTRL, 17.11.).
//  Hier steht sie allein : ein Schlüssel, eine Wache, kein neues Paar in der Matrix.
//
//  Drei Riegel bleiben : die Wache (durchfuehrung), istSchrittBestaetigung (Schalter AN +
//  Sitzungsrolle « lohn » + genau diese Geste) und antwortRechtFehler in « antwort » selbst.
// ============================================================
import { seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { tt } from "../../i18n.js";
import { istSchrittBestaetigung } from "../zeitbefund/istSchritte.js";
import { CONF2_KEY, bestaetigungAntwortRoh } from "./repository.js";

const _istzeitBestaetigungRepositoryRoh = {
  async antwortDurchIstzeit(args) {
    const a = { ...(args || {}), durchIstzeit: true, stellvertretend: true };
    if (!istSchrittBestaetigung(a, (verlaufAkteur() || {}).drole)) throw new Error(tt("Keine Berechtigung: nur die Istzeit der Lohnbuchhaltung bestätigt auf diesem Weg"));
    return bestaetigungAntwortRoh(a);
  },
};
export const istzeitBestaetigungRepository = seriellesRepository(CONF2_KEY, _istzeitBestaetigungRepositoryRoh, {
  wache: torWache("durchfuehrung"),
});
