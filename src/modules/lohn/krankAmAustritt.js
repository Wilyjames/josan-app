// P7-LOHN (23.12.2026) — EFZG § 8 : wer wegen der Krankheit gekündigt wird, behält manchmal den Krank-Lohn über den Austritt hinaus. Die App kennt
// den Grund einer Kündigung nicht : sie rechnet nichts, sie sagt es, wenn die Person am Tag des Austritts krankgemeldet ist. Bezahlt wird von Hand.
import { tt } from "../../i18n.js";
import { sGetStand } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";
import { abwesenheitInKraft } from "../abwesenheit/regeln.js";

export const KRANK_AM_AUSTRITT_TEXT = "Am Tag des Austritts krankgemeldet: Bei einer Kündigung wegen der Krankheit kann der Lohn weiterlaufen (§ 8 EFZG). Bitte das Lohnbüro prüfen lassen, die App bezahlt nach dem Austritt nichts.";

export const KRANK_NICHT_GELESEN_TEXT = "Krankmeldungen konnten nicht gelesen werden. Bitte prüfen, ob die Person am Tag des Austritts krankgemeldet ist (§ 8 EFZG).";

/** Rein : liegt am Tag `tag` (JJJJ-MM-TT) eine genehmigte Krankmeldung dieser Person ? Die maId zuerst, der Name nur ohne maId. */
export const krankAmTag = (antraege, ma, tag) => !!ma && !!tag && (Array.isArray(antraege) ? antraege : []).some((a) => abwesenheitInKraft(a) && a.typ === "krank"
  && ((a.maId || a.mitarbeiterId) ? (a.maId || a.mitarbeiterId) === ma.id : gleicherName(a.name, ma.name))
  && String(a.von || "").slice(0, 10) <= tag && String(a.bis || a.von || "").slice(0, 10) >= tag);

/** Der Hinweis für die Austritts-Geste, sonst "". Nicht lesbar : er sagt es. Die Geste geht in jedem Fall weiter. */
export async function krankAmAustrittHinweis(ma, tag) {
  try { const { wert, gefallen } = await sGetStand("state:antraege", []); if (gefallen) return tt(KRANK_NICHT_GELESEN_TEXT); return krankAmTag(wert, ma, tag) ? tt(KRANK_AM_AUSTRITT_TEXT) : ""; } catch { return tt(KRANK_NICHT_GELESEN_TEXT); }
}
