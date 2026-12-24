// S1-FRAGEN · Quellen QUALITÄT. Die Abweichungen kommen mit der Welt (welt.abweichungen, das Register des Moduls) ; die Nachweise mit der Quelle dokMappe (dokumente.js).
import { darfVerbandbuch } from "../../../../lib/assistent/wissen/fragen/leser/qualitaet.js";

export const QUELLEN = {
  /** Das Register, wenn die App es nicht mitgebracht hat (N1, 24.12) : dieselbe Lesung wie der Bildschirm ; was ein Profil davon sieht, entscheidet der Leser (nkSichtbarFuer). */
  async abweichungen() {
    const [{ nichtkonformitaetenRepository, NK_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../../lib/audit/nichtkonformitaeten.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await nichtkonformitaetenRepository.liste(); return Array.isArray(l) && frischGelesen(NK_KEY) && !leseFehlerFuer(NK_KEY) ? l : null;
  },
  /** Das Verbandbuch, nur Tag und Stand jeder Meldung : kein Name, kein Ort, keine Verletzung verlässt diese Zeile. Ohne Recht oder ohne Antwort : null. */
  async unfaelle(ctx) {
    if (!darfVerbandbuch(ctx && ctx.drole)) return null;
    const [{ arbeitsunfallRepository }, { unfallTag }, { unfallStand }] = await Promise.all([import("../../../arbeitsunfall/repository.js"), import("../../../arbeitsunfall/bgFrist1213.js"), import("../../../arbeitsunfall/logic.js")]);
    const l = await arbeitsunfallRepository.verbandbuch();
    return Array.isArray(l) ? l.filter((r) => r && !r.archiviert_am).map((r) => ({ tag: unfallTag(r), offen: ["offen", "bg_offen"].includes(unfallStand(r).key) })) : null;
  },
  /** Die Lehren aus der Erfahrung (state:lehren), wie die Lage sie liest. */
  async qualitaetLehren() {
    const [{ lehrenRepository, LEHREN_KEY }, { frischGelesen }, { leseFehlerFuer }] = await Promise.all([import("../../../../lib/erfahrung/repository.js"), import("../../../../lib/storage.js"), import("../../../../lib/leseFehler.js")]);
    const l = await lehrenRepository.liste();
    return Array.isArray(l) && frischGelesen(LEHREN_KEY) && !leseFehlerFuer(LEHREN_KEY) ? l : null;
  },
};
