// MA-3 · 24.12.2026 — « Bestätigungen » : la personne a-t-elle ouvert son plan ? PUR. La donnée est celle de ma_plan_geoeffnet (JUMEAU-1), rien de plus n'est gardé.
// Le téléphone ne l'annonce qu'une fois par heure : une ouverture juste avant l'envoi ne prouve pas que la personne n'a pas regardé depuis.
import { vorZeit } from "./rueck.js";
const STUNDE = 36e5;
/** `zeilen` : la réponse de ma_plan_geoeffnet_lesen, null tant qu'elle n'est pas lue → null : rien n'est affirmé. */
export function planGeoeffnetWort(zeilen, { tag, maId, gesendetAm, geantwortet = false, jetzt = new Date() } = {}) {
  if (!Array.isArray(zeilen) || !tag || !maId || !gesendetAm) return null;
  const z = zeilen.find((x) => x && x.tag === tag && String(x.mitarbeiterId) === String(maId));
  const seit = Math.min(...zeilen.map((x) => new Date(x && x.erstAm).getTime()).filter(Number.isFinite));   // la donnée existe depuis là : un envoi plus ancien ne prouve rien
  if (!z) return !geantwortet && new Date(gesendetAm).getTime() >= seit ? { art: "nie", wort: "noch nicht geöffnet", zeit: "" } : null;
  const auf = new Date(z.zuletztAm).getTime(), raus = new Date(gesendetAm).getTime(); if (!Number.isFinite(auf)) return null;
  if (Number.isFinite(raus) && raus - auf >= STUNDE) return geantwortet ? null : { art: "alt", wort: "seit dem Senden nicht geöffnet", zeit: "" };
  return { art: "ja", wort: "zuletzt geöffnet", zeit: vorZeit(z.zuletztAm, jetzt) };
}
/** Les semaines à lire : celle-ci et les sept d'avant, pour savoir depuis quand la donnée existe. */
export const tagsBis = (weeks, tag) => { const l = (Array.isArray(weeks) ? weeks : []).map((w) => w && w.tag).filter(Boolean), i = l.indexOf(tag); return i < 0 ? [tag] : l.slice(Math.max(0, i - 7), i + 1); };
