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
  /** MA-3 26.12 : « Woher weißt du das? » : le Datencenter répond, avec ses preuves et ses sources, pour les Kästen de la Baustelle nommée. Ses droits sont ceux de l'écran (`drole`). */
  async lnDeckung(ctx, f) {
    const [{ lnFehlenFragen }, { ansichtenVon }, { woherZeit }] = await Promise.all([import("../../../datencenter/antworten.js"), import("../../../../lib/roles.js"), import("../../../../lib/assistent/wissen/fragen/leser/lnWoher1226.js")]);
    if (!(ansichtenVon(ctx.drole) || []).includes("ln")) return null;
    const z = woherZeit(f), klein = (t) => String(t || "").trim().toLowerCase(), ort = klein(f.baustelle), kaesten = (ctx.weeks || []).flatMap((w) => ((w && w.blocks) || []).map((b, bi) => (ort && b && (L(b.titles) || []).some((t) => klein(t) === ort) ? `${w.tag}|${bi}` : null)).filter(Boolean));
    return kaesten.length ? lnFehlenFragen({ kaesten, zeitraum: { von: z.von, bis: z.bis }, weeks: ctx.weeks || [], drole: ctx.drole }) : null;
  },
  /** Les décisions du Postfach et les pointeurs du registre, comme useLnPostfachQuellen. */
  async lnPostfach() {
    const [{ lnPostfachRepository }, { registerRepository }] = await Promise.all([import("../../../ln/postfachRepository.js"), import("../../../datencenter/registerRepository.js")]);
    const [stand, zeiger] = await Promise.all([lnPostfachRepository.stand(), registerRepository.zeiger().catch(() => null)]);
    return stand ? { stand, zeiger: L(zeiger) } : null;
  },
};
