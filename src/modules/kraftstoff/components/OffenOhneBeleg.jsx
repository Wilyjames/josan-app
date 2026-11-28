// M3 · 28.11.2026 — « ce qui n'est pas comblé doit être comblé » (décision de la propriétaire) : le Mitarbeiter voit le
// reste de SON Anfrage qui n'a pas encore de Tankbeleg, tant qu'il peut le couvrir (nouveau Beleg, ou Nachreichen).
// Clé read_from["kraftstoff:beleg_teilannahme_1128"] ; AUS : rien (null) — l'écran d'aujourd'hui.
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { belegTeilannahmeAn, offenOhneBeleg, letzteTeilannahme, teilOffen } from "../belegTeilannahme.js";

export default function OffenOhneBeleg({ anfrage: a, className = "hint" }) {
  if (!belegTeilannahmeAn()) return null;
  const rest = offenOhneBeleg(a);
  if (rest == null) return null;
  const nachreichen = a.beleg.status === "eingereicht" || teilOffen(a.beleg);
  const teil = teilOffen(a.beleg) ? letzteTeilannahme(a.beleg) : null;
  return (
    <div className={className} role="note" data-anker="kraftstoff.offen-ohne-beleg" data-offen={rest}>
      {teil && <div data-anker="kraftstoff.teilannahme" data-grund={teil.grund}>✕ {tt("Teilweise angenommen — ein Teil abgelehnt")}: <b>{tt(teil.grund)}</b>{teil.kommentar ? <> — „{teil.kommentar}“</> : null}</div>}
      🧾 {tt("Noch ohne Tankbeleg")}: <b>{euro(rest)}</b> — {tt(nachreichen ? "bitte weiteren Beleg nachreichen" : "bitte Beleg hochladen")}
    </div>);
}
