// M3 · 28.11.2026 — « ce qui n'est pas comblé doit être comblé » (décision de la propriétaire) : le Mitarbeiter voit le
// reste de SON Anfrage qui n'a pas encore de Tankbeleg, tant qu'il peut le couvrir (nouveau Beleg, ou Nachreichen).
// Clé read_from["kraftstoff:beleg_teilannahme_1128"] ; AUS : rien (null) — l'écran d'aujourd'hui.
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { belegTeilannahmeAn, offenOhneBeleg } from "../belegTeilannahme.js";

export default function OffenOhneBeleg({ anfrage: a, className = "hint" }) {
  if (!belegTeilannahmeAn()) return null;
  const rest = offenOhneBeleg(a);
  if (rest == null) return null;
  const nachreichen = a.beleg.status === "eingereicht";
  return (
    <div className={className} role="note" data-anker="kraftstoff.offen-ohne-beleg" data-offen={rest}>
      🧾 {tt("Noch ohne Tankbeleg")}: <b>{euro(rest)}</b> — {tt(nachreichen ? "bitte weiteren Beleg nachreichen" : "bitte Beleg hochladen")}
    </div>);
}
