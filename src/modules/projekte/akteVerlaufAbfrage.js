import { verlaufListe, spanneWeit } from "../../lib/verlauf.js";
import { isoDay } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";

// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — AUD-X-002 (part Akte).
//  La probe et le Nachweis-Paket lisaient `verlaufListe()` SANS période :
//  le journal entier (jusqu'à 5 000 lignes, puis coupé en silence) pour n'en
//  garder que les entrées de la PÉRIODE de l'Akte (`verlaufFuerProbe` filtre
//  par `zeitraum`). La lecture porte désormais cette période (`spanne`,
//  élargie d'un jour de chaque côté par `spanneWeit` : rien n'est perdu à la
//  frontière de Berlin). Même période que `probeZeitraum` (même calcul, jours
//  ISO en heure locale). Sans période lisible, la lecture reste entière,
//  comme avant — et sous la même clé. Banc :
//  src/__tests__/audit-e2/aud-x-002-akte-verlauf-periode.test.jsx
// ============================================================
export function akteVerlaufAbfrage(bund) {
  const z = bund && bund.zeitraum;
  const tag = (v) => (v instanceof Date ? isoDay(v) : clean(v)) || null;
  const spanne = z ? { von: tag(z.von), bis: tag(z.bis) } : null;
  if (!spanneWeit(spanne)) return { queryKey: ["eventlog"], queryFn: () => verlaufListe() };
  return { queryKey: ["eventlog", "spanne", spanne.von, spanne.bis], queryFn: () => verlaufListe(null, spanne) };
}
