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
import { luAn, LU_SCHALTER } from "../abwesenheit/luSchalter.js";
import { vollesJahrOpt } from "./urlaubJahresregeln.js";
import { urlaubAnspruchStandardFest } from "./urlaubSaisieFest.js";

/** { anzJ, konto, yr, std } : le compte et le droit, comme la liste de la Verwaltung les montre. `belegt` = belegteTageAusFakten(…), calculé AVANT.
 *  `standard` = le droit de l'année ÉCRITE au compte (il sert au report) ; avec `ma`, `std` = le droit de l'année MONTRÉE (24.12 : en janvier,
 *  le téléphone calculait 2027 avec le droit de 2026). Sans `ma` : `std` = `standard`. */
export function urlaubMaKonto(kontoRoh, now = new Date(), { standard = null, belegt = null, ma = null } = {}) {
  const roh = kontoRoh || {};
  const d = now instanceof Date ? now : new Date(now);
  const an = luAn(LU_SCHALTER.JAHRESWECHSEL);
  const anzJ = an ? urlaubKontoAnzeige(roh, d, { standard, belegtDurch: belegt, ...vollesJahrOpt(ma, roh.jahr, urlaubAnspruchStandardFest) }) : urlaubKontoAnzeige(roh, d);
  const konto = anzJ.konto;
  const yr = an ? (+konto.jahr || d.getFullYear()) : (anzJ.uebernommen ? d.getFullYear() : (roh.jahr || d.getFullYear()));
  const std = ma && an && +konto.jahr !== +roh.jahr ? urlaubAnspruchStandardFest(ma, konto.jahr) : standard;
  return { anzJ, konto, yr, std };
}
