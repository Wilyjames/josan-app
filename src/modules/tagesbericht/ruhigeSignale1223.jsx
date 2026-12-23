// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : « Mein Zwilling » dans la Lage. Ses signaux V2 lisent le calcul de la semaine ; à chaque
// nouvel état ils le refaisaient pendant le rendu (0,3 à 0,5 s au téléphone ×4). AN : ils lisent le dernier état compté (signalStand),
// et cette enveloppe redessine l'écran dès que le Worker a compté le nouveau. AUS (une des clés éteinte) : l'écran seul, comme hier.
import { useEffect } from "react";
import { jumeauSignaleAn } from "../../lib/zwilling/katalogTor.js";
import { useAppStand, heuteIso } from "../v2/anschluss/QuellenBand.jsx";
import { laufRuhigAn, signalStandHoeren, useLaufRuhig } from "../v2/anschluss/laufRuhig1223.js";

export function mitRuhigenSignalen(Schirm) {
  function Ruhig(p) {
    useLaufRuhig(useAppStand(), heuteIso());
    useEffect(() => signalStandHoeren(), []);
    return <Schirm {...p} />;
  }
  // mzSignaleJumeau relit les signaux à chaque dessin : sans cette clé, ils ne seraient lus qu'une fois → rien à changer
  return function MeinZwillingRuhig(p) { return laufRuhigAn() && jumeauSignaleAn() ? <Ruhig {...p} /> : <Schirm {...p} />; };
}
