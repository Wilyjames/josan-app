// Z1 24.12.2026 — DECISIONS-1223 : « Eine Person krank ne compte plus bestätigt ». Sa réponse d'avant (« Ja, ich komme ») reste dans la semaine tant que le Kasten n'est pas
// changé ; les heures sûres étaient donc trop hautes. PUR : les jours où une Krankmeldung est accordée, par nom et par jour, sans la raison (« abwesend » : la même chose, telle
// que le serveur la donne à qui ne lit pas la santé). Un Urlaub n'est pas touché. Ce que la personne a vraiment fait (constat, Ist, présence, LN) l'emporte : wahrheit.js.
import { abwesenheitInKraft } from "../../abwesenheit/regeln.js";
import { namensSchluessel } from "../../../lib/format.js";
import { isoDay, tagStart } from "../../../lib/dates.js";

/** state:antraege → { « nom|jour »: 1 } ; pas une liste : null (nicht gelesen). */
export function krankTage(antraege) {
  if (!Array.isArray(antraege)) return null;
  const tage = {};
  for (const a of antraege) {
    if (!a || (a.typ !== "krank" && a.typ !== "abwesend") || !a.von || !abwesenheitInKraft(a)) continue;
    const von = tagStart(a.von), bis = tagStart(a.bis || a.von), name = namensSchluessel(a.name); if (!von || !bis || !name) continue;
    for (const d = new Date(von); d <= bis; d.setDate(d.getDate() + 1)) tage[`${name}|${isoDay(d)}`] = 1;
  }
  return tage;
}
/** Le jour d'une Schicht d'après l'étiquette de sa semaine (« 14.12-20.12.26 ») ; null si elle ne se lit pas. */
export function tagVon(weekTag, tag) {
  const m = /^(\d{2})\.(\d{2})-\d{2}\.(\d{2})\.(\d{2}|\d{4})$/.exec(String(weekTag || "").trim()); if (!m || !Number.isInteger(tag)) return null;
  const [d, mo, mo2, j] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])], jahr = (j < 100 ? 2000 + j : j) - (mo > mo2 ? 1 : 0);
  return new Date(Date.UTC(jahr, mo - 1, d + tag)).toISOString().slice(0, 10);
}
/** Cette personne est-elle krank ce jour-là ? `iso` si l'appelant le connaît déjà. */
export function istKrank(tage, e, weekTag, iso = null) {
  if (!tage || !e) return false;
  const tag = iso || tagVon(weekTag, e.tag); return !!tag && tage[`${namensSchluessel(e.name)}|${tag}`] === 1;
}
