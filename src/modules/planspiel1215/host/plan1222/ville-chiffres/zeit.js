// PLANSPIEL 1222 · ville-chiffres — la Schicht dans le temps, et les mots des dates. PUR (`jetzt` = minutes epoch, toujours passé).
import { berlinMinuten, berlinTeile, plusTage, istIsoTag } from "../../../../v2/kern/zeit.js";
import { minuten } from "../stunde/_vertrag.js";
import { zahlDe } from "../../../lesen/engagement1221.js";

const UHR = /^\d{1,2}:\d{2}$/;
const zwei = (u) => (UHR.test(u || "") ? u.padStart(5, "0") : null);
/** { beginn, ende } en minutes epoch (fuseau de Berlin). Heure absente du plan : le jour entier, `genau` = false. */
export function schichtZeit(s) {
  if (!s || !istIsoTag(s.datum)) return null;
  const von = zwei(s.zeit && s.zeit.von), bis = zwei(s.zeit && s.zeit.bis);
  if (!von || !bis) return { beginn: berlinMinuten(s.datum, "00:00"), ende: berlinMinuten(plusTage(s.datum, 1), "00:00"), genau: false };
  const beginn = berlinMinuten(s.datum, von); let ende = berlinMinuten(s.datum, bis, { wahl: "spaet" });
  if (ende <= beginn) ende = berlinMinuten(plusTage(s.datum, 1), bis, { wahl: "spaet" });
  return { beginn, ende, genau: true };
}
/** Le segment qui PORTE les heures : il part au début de la Schicht et dure ses heures comptées (pause déduite), pour que la somme soit celle de l'état commun. */
export function stundenSegment(s) { const z = schichtZeit(s), m = minuten(s && s.stunden); return z && m > 0 ? { von: z.beginn, bis: z.beginn + m } : null; }
export const std = (min) => `${zahlDe(min / 60)} Std.`;
export const datumDe = (iso) => (istIsoTag(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "Datum fehlt");
/** « 23.12.2026, 06:00 Uhr » */
export const wannDe = (min) => { if (!Number.isInteger(min)) return null; const t = berlinTeile(min); return `${datumDe(t.tag)}, ${t.uhr} Uhr`; };
export const minuteVon = (iso) => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? Math.floor(t / 60000) : null; };
/** « Baustelle · TT.MM.JJJJ · 06:00–14:30 · Funktion » : jamais un nom de personne (l'état commun n'en porte pas). */
export const schichtName = (s) => [s.baustelle || "Baustelle fehlt", datumDe(s.datum), s.zeit && s.zeit.von && s.zeit.bis ? `${s.zeit.von}–${s.zeit.bis}` : "Uhrzeit nicht im Plan", s.funktion].filter(Boolean).join(" · ");
