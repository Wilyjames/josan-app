// ============================================================
//  R35 · 27.10.2026 (Staging, G1) — LA LIGNE « GRUNDLOHN » DU NACHWEIS
//  COMPTAIT LES ABSENCES DEUX FOIS.
//
//  Andrei, octobre : « Grundlohn 30,9 h × 44,40 = 1 371,96 € » portait déjà
//  les 8 h d'Urlaub, et la ligne « Urlaub 8 × 44,40 = 355,20 € » se répétait
//  dessous. Les lignes faisaient 1 740,36 € pour un « Lohnkosten-Gesamt »
//  juste de 1 385,16 € (celui du Lohn-Monat).
//
//  La DONNÉE reste ce qu'elle est (n°64 : le Grundlohn nu paie toutes les
//  heures payées, catégories comprises — `lohnkosten.grundlohn`, que la paie,
//  l'AZK et trente bancs lisent). C'est la LIGNE IMPRIMÉE qui change : elle
//  ne porte que les Einsätze, et chaque catégorie payée porte son euro à
//  elle. La soustraction se fait sur les montants des lignes MÊMES : la somme
//  des lignes est le Gesamt au centime, à l'écran comme au PDF.
//  PUR.
// ============================================================

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** La ligne « Grundlohn » à imprimer : `{ stunden, satz, summe }`, hors
 *  catégories payées (qui ont leurs lignes). */
export function grundlohnZeile(lohnkosten) {
  const g = (lohnkosten && lohnkosten.grundlohn) || { stunden: 0, satz: 0, summe: 0 };
  const bezahlt = Object.values((lohnkosten && lohnkosten.kategorien) || {}).filter((x) => x && x.bezahlt);
  return {
    stunden: R2((+g.stunden || 0) - bezahlt.reduce((s, x) => s + (+x.stunden || 0) - (+x.stundenUnbezahlt || 0), 0)),
    satz: g.satz,
    summe: R2((+g.summe || 0) - bezahlt.reduce((s, x) => s + (+x.summe || 0), 0)),
  };
}
