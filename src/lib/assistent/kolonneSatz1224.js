// ============================================================
//  JOSAN: SÄTZE VON DER BAUSTELLE, DIE KEIN KATALOG-AUFTRAG SIND (MA-1, 24.12.2026). Clé `josan:zwilling_eins_1223`, par ses deux appelants.
//  « Meld den Müller krank » ouvrait MA PROPRE Krankmeldung ; « Sag allen Bescheid, dass … » notait une Wache ; « Schick dem Team die
//  Adresse » n'avait personne à qui écrire. unterwegs.js les lit et demande ce qui manque.
// ============================================================
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
/** « Meld den Müller krank », « Trag Max Muster morgen krank ein » : un autre que moi. m[1] : qui, et quand. */
export const ANDERER_KRANK_SATZ = /^(?:bitte\s+)?(?:meld\S*|trag\S*|mach\S*|schreib\S*)\s+(?:bitte\s+)?(?!(?:mich|mir|uns|meine?|eine?|die|heute|morgen)\b)(.+?)\s+(?:als\s+)?krank(?:\s+ein)?[.!]*$/iu;
/** « Sag allen Bescheid, dass … », « Schick dem Team die Adresse » : un groupe sans Baustelle. Les groupes de l'app (Unbestätigt, Nachweise) gardent leur ordre. */
const AN_ALLE = /^(?:bitte\s+)?(?:schick\S*|schreib\S*|send\S*|sag\S*|gib|informier\S*)\s+(?:bitte\s+)?(?:mal\s+)?(?:(?:dem|der|den|unserem?r?|meinem?r?|meinen|unseren)\s+)?(?:allen?|team|kolonne|mannschaft|truppe?|leuten|jungs|kollegen)\b/iu;
const EIGENER_AUFTRAG = /:\s*\S|\?\s*$|bestätig|nachweis|unterweis|abgelaufen|\btausch|\bplan\b|\bdie\s+(?:noch|nicht|heute|morgen|keine?n?)\b/iu;
export const anAlle = (q) => AN_ALLE.test(txt(q)) && !EIGENER_AUFTRAG.test(txt(q));
export const kolonneSatz = (q) => ANDERER_KRANK_SATZ.test(txt(q)) || anAlle(q);
