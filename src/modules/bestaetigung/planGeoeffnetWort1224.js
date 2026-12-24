// MA-3 · 24.12.2026 — « Bestätigungen » : la personne a-t-elle ouvert son plan ? PUR. La donnée est celle de ma_plan_geoeffnet (JUMEAU-1), rien de plus n'est gardé.
// Le téléphone ne l'annonce qu'une fois par heure : une ouverture juste avant l'envoi ne prouve pas que la personne n'a pas regardé depuis.
import { vorZeit } from "./rueck.js";
const STUNDE = 36e5;
/** `zeilen` : la réponse de ma_plan_geoeffnet_lesen, null tant qu'elle n'est pas lue → null : rien n'est affirmé. */
export function planGeoeffnetWort(zeilen, { tag, maId, gesendetAm, jetzt = new Date() } = {}) {
  if (!Array.isArray(zeilen) || !tag || !maId || !gesendetAm) return null;
  const z = zeilen.find((x) => x && x.tag === tag && String(x.mitarbeiterId) === String(maId));
  if (!z) return { art: "nie", wort: "noch nicht geöffnet", zeit: "" };
  const auf = new Date(z.zuletztAm).getTime(), raus = new Date(gesendetAm).getTime(); if (!Number.isFinite(auf)) return null;
  if (Number.isFinite(raus) && raus - auf >= STUNDE) return { art: "alt", wort: "seit dem Senden nicht geöffnet", zeit: "" };
  return { art: "ja", wort: "zuletzt geöffnet", zeit: vorZeit(z.zuletztAm, jetzt) };
}
