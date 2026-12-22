// V2 · §5.4 (clé concept:v2_identitaet_1222, fiche docs/schalter/concept-v2-identitaet-1222.md). AUS : jamais monté.
import { useMemo } from "react";
import { useAppStand } from "../../v2/anschluss/QuellenBand.jsx";
import { herkunftVon } from "../identitaet1222.js";

/** « Kopie von … » : l'origine de la Schicht copiée. */
export default function HerkunftKopie({ D, tt = (x) => x }) {
  const stand = useAppStand();
  const weeks = stand && Array.isArray(stand.weeks) ? stand.weeks : null;
  const h = useMemo(() => herkunftVon(D, weeks), [D, weeks]);
  if (!h) return null;
  const text = h.art === "gefunden" ? [h.datum, h.baustelle].filter(Boolean).join(" · ")
    : h.art === "nicht_gelesen" ? tt("Original nicht gelesen") : tt("Original nicht in den gelesenen Wochen");
  return <span className="wchip" data-anker="kasten-herkunft" data-art={h.art}>⧉ {tt("Kopie von")}: {text}</span>;
}
