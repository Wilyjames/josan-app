// A6 · 26.12.2026 — was « Die sieben Dimensionen » der alten Lage zu jeder Dimension zeigte und « So denkt Wily mit » nicht : ohne Klick, unter der Zeile.
// Zeile für Zeile : Zeichen und Name (LageNeu.jsx), Zahl der alten Lage, warum etwas nicht gemessen ist, « Warum? » mit « Was wäre, wenn … », « Öffnen ».
import { tt } from "../../../i18n.js";
import Herkunft from "./Herkunft.jsx";
import { herkunftVon } from "../../../lib/smart/herkunft.js";
import { zwillingWocheAn } from "../../einsatzsteuerung/zwillingWocheSchalter.js";
import { zustandStand } from "../../zwillingZustand/zustand.js";
import { warumErstesAn, erstesDerDimension, DIM_FILE } from "../warumErstes.js";
import { grundVon, herkunftLage, zweiteZahl } from "../dimensionAlt1226.js";

/** « Was wäre, wenn … » : wie in der alten Lage, im Schirm des Zwillings dieses Profils. */
const simulation = (lage, oeffnen) => { const z = zwillingWocheAn() && lage.dimensionen.find((x) => x.id === "zwilling"), ziel = z && z.ziel; return ziel ? () => oeffnen({ view: ziel, anker: ziel === "plan" ? "zwilling.woche" : null }) : null; };

/** @param d eine Dimension aus `dimensionenVon` · @param lage `lageFuer` dieses Profils ; ohne sie bleibt nur « Öffnen » · @param gelesen die Liste ist gelesen */
export default function DimensionFuss({ d, lage = null, gelesen = true, oeffnen }) {
  if (!d) return null;
  const alt = lage && Array.isArray(lage.dimensionen) ? lage.dimensionen.find((x) => x && x.id === d.id) : null;
  const zweite = zweiteZahl(d, alt), grund = grundVon(d, alt, gelesen), ziel = alt ? alt.ziel : d.schirm;
  const art = alt ? herkunftVon("lage-dimension", { dimension: d.id, lage: herkunftLage(d, lage, gelesen) }) : null;
  if (!zweite && !grund && !ziel && !art) return null;
  return (
    <div className="lgn-dim-fuss" data-anker="lage.dimension.fuss">
      {grund ? <p data-grund="">{tt(grund)}</p> : null}
      {zweite ? <p data-zweite="">{tt(zweite.wort)}: {zweite.zahl === null ? <>{tt("nicht gemessen")}{zweite.grund && zweite.grund !== grund ? ` (${tt(zweite.grund)})` : ""}</> : <b>{zweite.zahl}</b>}</p> : null}
      {art ? <Herkunft herkunft={art} titel={tt(d.name)} onSimulation={simulation(lage, oeffnen)} {...(warumErstesAn() && DIM_FILE.includes(d.id) ? { erstes: () => erstesDerDimension(d.id, (zustandStand() || {}).fakten) } : {})} /> : null}
      {ziel ? <button type="button" className="lgn-dim-auf" data-anker="lage.dimension.oeffnen" aria-label={`${tt(d.name)}: ${tt("Öffnen")}`} onClick={() => oeffnen({ view: ziel, anker: null })}>{tt("Öffnen")}</button> : null}
    </div>
  );
}
