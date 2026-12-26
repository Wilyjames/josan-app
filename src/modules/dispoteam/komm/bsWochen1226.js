// ============================================================
//  26.12.2026 · ZWILLING-SMART-4 — DIE CHATS DER BAUSTELLEN HÖREN NICHT AM SONNTAG AUF (Team › Chats, Büro).
//  Die Liste kannte nur die Baustellen der Woche, die im Wochenplan offen ist. Am Samstag schrieb jemand in den Chat der Baustelle vom Montag :
//  die Glocke öffnete ihn (sie stellt den Wochenplan um), die Liste zeigte ihn nicht.
//  Jetzt dazu : die Chats dieser und der nächsten Kalenderwoche, sobald darin geschrieben wurde, mit « KW 53 » im Titel ; und der Chat, der gerade offen ist oder den die Glocke nennt, aus jeder geladenen Woche.
//  Dieselben Fäden wie immer (chat/logic.js wochenFaeden), kein neues Recht. Schlüssel `komm:baustellen_wochen_1226`, geliefert AUS.
//  Fiche : docs/schalter/komm-baustellen-wochen-1226.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { berlinTag, berlinTagPlus, dayDate, isoDay, isoWeek } from "../../../lib/dates.js";
import { wochenFaeden } from "../../chat/logic.js";

export const BS_WOCHEN_SCHALTER = "komm:baustellen_wochen_1226";
export const bsWochenAn = () => { try { return schalterAn(BS_WOCHEN_SCHALTER) === true; } catch { return false; } };
const kern = (id) => String(id || "").replace(/^bs:/u, "");

/** @param offen die Ids (mit oder ohne « bs: »), die gerade offen sind oder die die Glocke nennt. Fäden einer anderen Woche tragen `kw`. */
export function bsFaedenVon({ week, weeks = null, offen = [], jetzt = new Date(), an = bsWochenAn() }) {
  const eigene = wochenFaeden(week).filter((f) => f && !f.archiviert);
  if (!an || !Array.isArray(weeks)) return eigene;
  const heute = berlinTag(jetzt), bis = berlinTagPlus(heute, 7), will = new Set(offen.map(kern).filter((x) => x.startsWith("b_"))), da = new Set(eigene.map((f) => f.id)), mehr = [];
  for (const w of weeks) {
    if (!w || !w.tag || !w.monday) continue;
    const nah = w.tag !== (week && week.tag) && isoDay(dayDate(w.monday, 0)) <= bis && isoDay(dayDate(w.monday, 6)) >= heute; if (!nah && !will.size) continue;
    for (const f of wochenFaeden(w)) if (f && !da.has(f.id) && ((nah && !f.archiviert) || will.has(f.id))) { da.add(f.id); mehr.push(w.tag === (week && week.tag) ? f : { ...f, kw: isoWeek(dayDate(w.monday, 0)) }); }
  }
  return mehr.length ? [...eigene, ...mehr] : eigene;
}
/** Was die Liste zeigt : aus einer anderen Woche nur, wo jemand geschrieben hat, und mit der KW im Titel. */
export const bsZeilen = (l) => l.filter((b) => !b.faden.kw || b.letzte || b.u > 0).map((b) => (b.faden.kw ? { ...b, faden: { ...b.faden, baustelle: `${b.faden.baustelle} · KW ${b.faden.kw}` } } : b));
