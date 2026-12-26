// Z0, 26.12.2026 (liste de S2, phrase n8) — LE JOUR DIT NE DEVIENT JAMAIS « HEUTE ». PUR.
//  « Brauchen wir am 8. Januar mehr Leute als wir haben » était récrit « Wo fehlen uns Leute heute? » : une réponse juste, pour le mauvais jour.
//  Une phrase récrite dit « heute », la phrase dite ne le dit pas et nomme un seul autre jour : ce jour prend la place.
import { txt, datumZahlen, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { berlinTag, anzeigeTag } from "../../../lib/dates.js";
const JETZT = /(?:^|[^\p{L}])(?:heut\p{L}*|heit\p{L}*|heid\p{L}*|heude|hüt|hoid|jetz\p{L}*|jetz|grad\p{L}*|gerade|aktuell\p{L}*|momentan|noch\s+da)(?!\p{L})/iu, HEUTE = /(^|\s)(?:am\s+|für\s+)?heute(?!\p{L}|\s+Nacht)/iu;   // « heute Nacht » est le nom de la nuit à venir, pas un jour de plan
export function nieHeute(roh, satz, jetzt = new Date()) {
  const s = txt(satz), q = txt(roh); if (!HEUTE.test(s) || JETZT.test(q) || q.startsWith("⇢") || s.includes(q)) return satz;
  const tage = [...new Set([...datumZahlen(q).matchAll(new RegExp(`(?:^|[^\\p{L}\\d])(${TAGWORT})`, "giu"))].map((m) => tagLesen(m[1], jetzt)))]; if (tage.length !== 1 || !tage[0] || tage[0] === berlinTag(jetzt)) return satz;
  return s.replace(HEUTE, `$1am ${anzeigeTag(tage[0])}`);
}
