// JOSAN · sources des questions LEISTUNGSNACHWEISE (S1-FRAGEN) : les mêmes portes que le LN-Management et le Postfach. Lecture seule.
import { kv } from "./grund.js";

const L = (x) => (Array.isArray(x) ? x : null);
const O = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);

export const QUELLEN = {
  /** state:ln et les têtes des documents (sans contenu). Des documents tombés rendent la réponse fausse (un LN dérivé serait dit manquant) : tout ou rien. */
  async lnMagazin() {
    const { dokumenteKoepfe } = await import("../../../../lib/dokument/koepfe.js");
    const [lnState, dokumente] = await Promise.all([kv("state:ln", {}), dokumenteKoepfe()]);
    return O(lnState) && L(dokumente) ? { lnState, dokumente } : null;
  },
  /** Les décisions du Postfach et les pointeurs du registre, comme useLnPostfachQuellen. */
  async lnPostfach() {
    const [{ lnPostfachRepository }, { registerRepository }] = await Promise.all([import("../../../ln/postfachRepository.js"), import("../../../datencenter/registerRepository.js")]);
    const [stand, zeiger] = await Promise.all([lnPostfachRepository.stand(), registerRepository.zeiger().catch(() => null)]);
    return stand ? { stand, zeiger: L(zeiger) } : null;
  },
};
