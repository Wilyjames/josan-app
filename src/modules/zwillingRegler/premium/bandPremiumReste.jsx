// ============================================================
//  CONCEPT CACHÉ — GROUPE 1 de l'audit AUTO-LN (14.12, DOK) : ce que la bande premium (zwilling:premium_ueberall_1213) cachait.
//   · #174 / #178 la marque « geplant » : `bandStand` la calcule (etape5/gesten.js), la bande d'hier l'affiche, BandPremium non ;
//   · #7 / #201 agir depuis la bande : `useBandHandeln` coupé sous la bande premium (ZwillingModulBand, `bandAn`), faute de
//     « Rückgängig » à l'écran — ici la puce « Vom Zwilling erledigt » et son « Rückgängig », dans le kit ;
//   · #18 « Störung melden » et #339 la trace du Verlauf dans le fil Schicht : seulement dans BandReste (bande d'hier) —
//     ici BandReste sous chaque fait de la liste premium, à la place de « Warum? » (comme la bande d'hier, quand reste.an).
//  Clé concept:band_premium_reste_1214 : seul « an » allume ; AUS (absente, autre valeur, carte illisible) = la bande premium
//  d'aujourd'hui, à l'octet, et rien ne part de la bande. Aucune donnée nouvelle, aucune fonction inventée.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn as flagAn } from "../../../data/backendFlag.js";

export const BAND_PREMIUM_RESTE_SCHALTER = "concept:band_premium_reste_1214";
/** Le même texte que la bande d'hier (ZwillingModulBand, GEPLANT_TITEL). */
export const GEPLANT_IM_BAND_TITEL = "Geplant: der Zwilling tut das auf diesem Schirm noch nicht.";

export function bandPremiumResteAn(o = {}) {
  if (o && typeof o.an === "boolean") return o.an;
  try { return flagAn(BAND_PREMIUM_RESTE_SCHALTER) === true; } catch { return false; }
}

/** Fähigkeit 9 dans le kit : ce que le Zwilling a fait seul sur cet écran (une fois), avec « Rückgängig » tant que pas repris
 *  (la même logique que BandGehandelt de la bande d'hier). */
const GEHANDELT_STIL = { flexWrap: "wrap", minHeight: "2.25rem", padding: "0.25rem 0.375rem 0.25rem 0.75rem" };
const KNOPF_STIL = { whiteSpace: "nowrap", overflowWrap: "normal", cursor: "pointer" };
export function ZpGehandelt({ h }) {
  const [zurueck, setZurueck] = useState(null);
  return (
    <span className="zp-chip" data-ton="akzent" data-geste="gehandelt" role="status" style={GEHANDELT_STIL}>
      {tt("Vom Zwilling erledigt")}: {tt(h.text)}
      {zurueck ? <b>· {tt(zurueck.zurueck ? "Zurückgenommen" : "Rückgängig nicht möglich")}</b>
        : <button type="button" className="zp-chip" data-geste="rueckgaengig" style={KNOPF_STIL} onClick={async () => setZurueck(await h.rueckgaengig())}>{tt("Rückgängig")}</button>}
      {h.grenze ? <small data-geste="rueckgaengig-grenze">{tt(h.grenze)}</small> : null}
    </span>
  );
}
