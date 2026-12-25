// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — QUI ATTEND UNE RÉPONSE (INFO-STANDARD.md, ordre du Chef), dans Team › Chats.
//  La liste disait le dernier message et une pastille « non lu » ; un message lu et resté sans réponse ne se voyait plus nulle part.
//  Ici : depuis quand la personne attend, et sa Schicht du jour. Le plus pressé d'abord : Notfall, Problem, puis le plus ancien.
//  Un avis automatique ne demande rien et ne répond à rien (istAutomatisch, la règle de la liste). Sept jours : au-delà, ce n'est plus une attente.
//  Aucune lecture en plus, aucun droit neuf : les messages et le plan que l'écran a déjà. Clé `komm:ohne_antwort_1223`, éteinte.
//  Fiche : docs/schalter/komm-ohne-antwort-1223.md
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js"; import { ohneAntwortTage } from "../../../lib/warnFristen1225.js";
import { msgTopic } from "../../../lib/roles.js";
import { berlinTag, dayDate, isoDay } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { zeitpunkt } from "../../notifications/infoStandard1223.js";
import { erlaubteThemen, istAutomatisch, maZeilenId } from "./maFaeden.js";

export const OHNE_ANTWORT_SCHALTER = "komm:ohne_antwort_1223";
export const ohneAntwortAn = () => { try { return schalterAn(OHNE_ANTWORT_SCHALTER) === true; } catch { return false; } };
export const OHNE_ANTWORT_TAGE = 7;
const t = (v) => String(v ?? "").trim();

/** maId → { baustelle, zeit } des Schichten d'aujourd'hui, lu une fois pour toute la liste. */
export function schichtenHeute(weeks, now = new Date()) {
  const heute = berlinTag(now), aus = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday || !Array.isArray(w.blocks)) continue;
    const d = [0, 1, 2, 3, 4, 5, 6].find((i) => isoDay(dayDate(w.monday, i)) === heute); if (d === undefined) continue;
    for (const e of weekEinsaetze(w)) if (e.tag === d && t(e.maId) && e.wirk && (e.wirk.zaehlt || e.unbestaetigt) && !aus.has(t(e.maId))) aus.set(t(e.maId), { baustelle: t(e.baustelle), zeit: t(e.uhrzeit) });
  }
  return aus;
}

/** Pur. Les fils où la personne attend : [{ id, maId, name, seit, rang, satz }], le plus pressé d'abord. */
export function ohneAntwort(msgs, { themen = null, weeks = null, now = new Date() } = {}) {
  const erlaubt = erlaubteThemen(themen), je = new Map(), ab = new Date(now.getTime() - ohneAntwortTage(OHNE_ANTWORT_TAGE) * 864e5).toISOString();
  for (const m of (Array.isArray(msgs) ? msgs : []).filter((x) => x && x.maId && x.ts && erlaubt.includes(msgTopic(x)) && !istAutomatisch(x)).sort((a, b) => String(a.ts).localeCompare(String(b.ts)))) {
    if (m.from !== "ma") { je.delete(m.maId); continue; }
    const e = je.get(m.maId) || { id: maZeilenId(m.maId), maId: t(m.maId), name: t(m.name), seit: m.ts, rang: 2 };
    e.rang = Math.min(e.rang, /^🚨/u.test(t(m.text)) ? 0 : msgTopic(m) === "problem" ? 1 : 2); je.set(m.maId, e);
  }
  const heute = berlinTag(now), liste = [...je.values()].filter((e) => String(e.seit) >= ab).sort((a, b) => a.rang - b.rang || String(a.seit).localeCompare(String(b.seit)));
  const plan = liste.length ? schichtenHeute(weeks, now) : new Map();
  return liste.map((e) => { const s = plan.get(e.maId); return { ...e, satz: [`${["Notfall, ohne", "Problem, ohne", "Ohne"][e.rang]} Antwort seit ${zeitpunkt(e.seit, heute)}`, s && `heute auf ${s.baustelle}${s.zeit ? `, ${s.zeit}` : ""}`].filter(Boolean).join(" · ") }; });
}
/** La phrase du haut : combien, et qui d'abord. */
export function ohneAntwortSatz(liste) {
  const n = (liste || []).length; if (!n) return "";
  return `${n} ${n === 1 ? "Person wartet" : "Personen warten"} auf Antwort${n > 1 ? `, zuerst ${liste[0].name || "ohne Namen"}` : `: ${liste[0].name || "ohne Namen"}`}`;
}
