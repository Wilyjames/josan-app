// Teil « bsplan » (script d'origine : ausfuhr/s5.js) : une Baustelle sans rien dans la semaine en cours → la dernière semaine du Wochenplan où
// elle est écrite, pour montrer son vrai dernier travail au lieu d'une maison vide. Livre BSPLAN : { <id>: "JJJJ-Wnn" | null }.
// Tout vient d'EINZEL et des semaines déjà lues : aucune requête, donc aucune table propre.
import { kwVon } from "../../../planspiel1215/lesen/innen/kw.js";

const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
/** La semaine d'un titre du Wochenplan « 21.12-27.12.26 » (par son dimanche) ; autre écriture : null. */
export const kwTag = (tag) => { const m = /^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)$/.exec(String(tag || "")); return m ? kwVon(`20${m[5]}-${m[4]}-${m[3]}`) : null; };

/** PUR. Une Baustelle dont la lecture a échoué n'est PAS vide : elle ne reçoit aucune semaine ancienne. */
export function bsPlan(bs, weeks) {
  const wochen = (weeks || []).map((w) => ({ kw: kwTag(w.tag), namen: new Set((w.blocks || []).flatMap((b) => ((b && b.titles) || []).map(norm)).filter(Boolean)) })).filter((w) => w.kw).sort((a, b) => b.kw.localeCompare(a.kw));
  const plan = {};
  for (const [id, m] of Object.entries(bs || {})) {
    if (!m || !Array.isArray(m.objekte) || m.objekte.length) continue;
    const w = wochen.find((x) => x.namen.has(norm(id))); plan[id] = w ? w.kw : null;
  }
  return plan;
}

export const teil = {
  name: "bsplan", braucht: ["EINZEL", "IQ"], liefert: ["BSPLAN"], tabellen: [], schluessel: [],
  async rechne(K) {
    if (!Array.isArray(K.IQ.weeks)) throw new Error("Wochenplan: nicht gelesen");
    return { BSPLAN: bsPlan(K.EINZEL.bs, K.IQ.weeks) };
  },
};
