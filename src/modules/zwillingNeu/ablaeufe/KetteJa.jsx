// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : donner son oui à UN pas d'une chaîne, sur place. C'est la main du Planspiel (plan1222/hand, ketteSchritt) :
//  ce qui va se passer, le Ja, « Später » (rien ne part), le résultat, « Rückgängig ». `nein` : la raison de la personne ; la même feuille arrête alors toute la chaîne.
//  Mêmes portes et mêmes droits que l'écran des Ketten : rien n'est jugé ni écrit ici.
import { useEffect, useMemo } from "react";
import HandUebernehmen from "../../planspiel1215/host/plan1222/hand/HandUebernehmen.jsx";
import { ART } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { handStilSetzen } from "../../planspiel1215/host/plan1222/hand/stil.js";
import { PLAN_DESIGN_CSS } from "../../planspiel1215/host/plan1222/design/stil.js";

const nacht = () => { try { return document.documentElement.dataset.theme === "dark"; } catch { return false; } };
export default function KetteJa({ kette, nein = "", onFertig, onZu, porten = null }) {
  const { id, schritt } = kette, aktionen = useMemo(() => [nein ? { id: "nein", art: ART.ketteAbbrechen, objekt: { typ: "kette", id }, werte: { ketteId: id, grund: nein } } : { id: "ja", art: ART.ketteSchritt, objekt: { typ: "kette", id }, werte: { ketteId: id, schritt } }], [id, schritt, nein]);
  useEffect(() => { handStilSetzen(); }, []);
  return <div className="psd-wurzel abn-hand" data-nacht={nacht() ? "" : undefined} data-anker="abn.ja"><style>{PLAN_DESIGN_CSS}</style>
    <HandUebernehmen key={nein ? "nein" : "ja"} eingebettet zuWort="Später" jaWort={nein ? "Ja, Ablauf abbrechen" : ""} titel={nein ? "Das passiert, wenn du abbrichst" : "Das passiert nach deinem Ja"} aktionen={aktionen} onFertig={onFertig} onZu={onZu} accordAn {...(porten ? { porten } : {})} /></div>;
}
