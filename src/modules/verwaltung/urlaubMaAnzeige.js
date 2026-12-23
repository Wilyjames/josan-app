// ============================================================
//  T41 · VW-18 (PLAN-4 n°15) — LE COMPTE DE CONGÉS TEL QUE LE MITARBEITER LE VOIT.
//  Une seule aide pour les deux écrans (App.jsx MaStunden, maDesign2 Stunden).
//  Sous read_from["urlaub:jahreswechsel_18h"] (P1 P37, AUS par défaut ; fiche urlaub-jahreswechsel-18h.md) :
//   · AUS = la lecture d'aujourd'hui, mot pour mot : urlaubKontoAnzeige(kontoRoh, now) et l'année
//     « uebernommen ? année courante : année écrite » (un compte sans poche dit « Urlaubsanspruch 2026 » en 2027) ;
//   · AN  = le compte tel que le passage l'écrira (18-H1/H4 : droit du contrat + faits, report = reste au 31.12),
//     et le titre porte l'année de CE compte. Lecture pure : rien n'est écrit.
//  Source : fix/k1-urlaub-jahreswechsel @b621430c68 (MaStunden : belegtU avant l'affichage, année = konto.jahr).
// ============================================================
import { urlaubKontoAnzeige } from "./logic.js";
import { luAn, LU_SCHALTER } from "../abwesenheit/luSchalter.js"; import { rechtImJahr } from "./jahreswechsel.js";

/** { anzJ, konto, yr } pour l'écran du Mitarbeiter. `belegt` = belegteTageAusFakten(…), calculé AVANT. */
export function urlaubMaKonto(kontoRoh, now = new Date(), { standard = null, belegt = null, ma = null } = {}) {
  const roh = kontoRoh || {};
  const d = now instanceof Date ? now : new Date(now);
  const an = luAn(LU_SCHALTER.JAHRESWECHSEL);
  const anzJ = an ? urlaubKontoAnzeige(roh, d, { standard, belegtDurch: belegt, ma }) : urlaubKontoAnzeige(roh, d);
  const konto = anzJ.konto;
  const yr = an ? (+konto.jahr || d.getFullYear()) : (anzJ.uebernommen ? d.getFullYear() : (roh.jahr || d.getFullYear()));
  return { anzJ, konto, yr, std: ma && +konto.jahr !== +roh.jahr ? rechtImJahr(ma, +konto.jahr) : standard };   // C2 23.12 : das Recht des Jahres, das der Schirm zeigt
}
