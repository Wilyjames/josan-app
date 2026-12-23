// ============================================================
//  J2 · 13.12.2026 (Z1, concept ch. 6) — « Nach deinem Plan » : la prochaine Fahrt et son montant proposé, sur la
//  page Tank, au-dessus de « Neue Anfrage ». Clé ma:zwilling_einfach_1213 (AUS : rien). Le montant est l'estimation
//  du plan (naechsteFahrt.js) ; la Disposition reste juge, l'assistant de l'Anfrage refait son propre Vorschlag.
// ============================================================
import { Zp, ZpErst, ZpAktion } from "../zwillingRegler/premium/Teile.jsx";
import { tt } from "../../i18n.js";
import { euro } from "../../lib/format.js";
import { tagKurz } from "../maHeute/maKette.js";

const kmWort = (km) => `${String(km).replace(".", ",")} km`;

export default function TankPlanVorschlag({ vorschlag, onAnfrage = null }) {
  if (!vorschlag) return null;
  const v = vorschlag;
  const wo = [tagKurz(v.datumIso), v.baustelle, v.km != null ? `${kmWort(v.km)} hin und zurück` : ""].filter(Boolean).join(" · ");
  const titel = v.eur != null ? `${tt("Vorschlag")} ca. ${euro(v.eur)}` : tt("Betrag noch nicht berechenbar");
  const grund = v.eur != null ? `${wo} — ${tt("geschätzt aus Plan und Fahrzeug, die Disposition prüft")}` : `${wo}${v.grund ? ` — ${tt(v.grund === "nicht berechnet" ? "die Strecke ist noch nicht bekannt, du kannst trotzdem anfragen" : v.grund)}` : ""}`;
  return (
    <Zp anker="tank.plan-vorschlag" data-eur={v.eur != null ? String(v.eur) : ""}>
      <ZpErst anker="tank.plan-vorschlag.erst" ueber="Nach deinem Plan" titel={titel} grund={grund}
        knopf={typeof onAnfrage === "function" ? <ZpAktion onClick={onAnfrage} data-geste="tank.plan-vorschlag">{tt("Anfrage stellen")}</ZpAktion> : null} />
    </Zp>
  );
}
