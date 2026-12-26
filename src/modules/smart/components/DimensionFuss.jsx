// A6 · 26.12.2026 — was « Die sieben Dimensionen » der alten Lage zu jeder Dimension zeigte und « So denkt Wily mit » nicht : ohne Klick, unter der Zeile.
// Zeile für Zeile : Zeichen, Titel und beide Zahlen in der ersten Zeile (LageNeu.jsx) ; Name, kurze Wortgruppe, warum etwas nicht gemessen ist, « Warum? » mit « Was wäre, wenn … », « Öffnen ».
import { tt } from "../../../i18n.js";
import Herkunft from "./Herkunft.jsx";
import { herkunftVon } from "../../../lib/smart/herkunft.js";
import { zwillingWocheAn } from "../../einsatzsteuerung/zwillingWocheSchalter.js";
import { zustandStand } from "../../zwillingZustand/zustand.js";
import { warumErstesAn, erstesDerDimension, DIM_FILE } from "../warumErstes.js";
import { KURZ, grundVon, herkunftLage, zweiteZahl } from "../dimensionAlt1226.js";

/** « Was wäre, wenn … » : wie in der alten Lage, im Schirm des Zwillings dieses Profils. */
const simulation = (lage, oeffnen) => { const z = zwillingWocheAn() && lage.dimensionen.find((x) => x.id === "zwilling"), ziel = z && z.ziel; return ziel ? () => oeffnen({ view: ziel, anker: ziel === "plan" ? "zwilling.woche" : null }) : null; };

/** @param d eine Dimension aus `dimensionenVon` · @param lage `lageFuer` dieses Profils ; ohne sie bleibt nur « Öffnen » · @param gelesen die Liste ist gelesen · @param zurListe öffnet « Bei dir » auf dieser Seite : das Ziel des Kompasses */
export default function DimensionFuss({ d, lage = null, gelesen = true, oeffnen, zurListe = null }) {
  if (!d) return null;
  const alt = lage && Array.isArray(lage.dimensionen) ? lage.dimensionen.find((x) => x && x.id === d.id) : null;
  const zweite = zweiteZahl(d, alt), grund = grundVon(d, alt, gelesen), ziel = alt ? alt.ziel : d.schirm, auf = ziel ? () => oeffnen({ view: ziel, anker: null }) : d.id === "kompass" ? zurListe : null;
  const art = alt ? herkunftVon("lage-dimension", { dimension: d.id, lage: herkunftLage(d, lage, gelesen) }) : null;
  return (
    <div className="lgn-dim-fuss" data-anker="lage.dimension.fuss">
      <p className="lgn-dim-kurz"><span data-kurz="">{tt(d.name)} · {tt(KURZ[d.id])}</span></p>
      {art ? <Herkunft herkunft={art} titel={tt(d.name)} onSimulation={simulation(lage, oeffnen)} {...(warumErstesAn() && DIM_FILE.includes(d.id) ? { erstes: () => erstesDerDimension(d.id, (zustandStand() || {}).fakten) } : {})} /> : null}
      {auf ? <button type="button" className="lgn-dim-auf" data-anker="lage.dimension.oeffnen" aria-label={`${tt(d.name)}: ${tt("Öffnen")}`} onClick={auf}>{tt("Öffnen")}</button> : null}
      {grund ? <p data-grund="">{tt(grund)}</p> : null}
      {zweite && zweite.zahl === null && (!grund || zweite.grund !== grund) ? <p data-grund="">{tt(d.name)}: {tt(zweite.grund || "nicht gemessen")}</p> : null}
    </div>
  );
}
