// ============================================================
//  LN · « ✓ ERLEDIGT · DIESE WOCHE » (M9, 03.12, lot LN-STRUKTUR C-2 ; clé ln:struktur_1203, AUS).
//  Règle de la propriétaire (03.12, via M3) : « Quand quelque chose a été erledigt, ça doit sortir de ce qui reste à faire
//  et s'afficher dans ce qui est déjà erledigt. » Sous AN, chaque zone garde en haut ce qui reste à faire ; ce qui est réglé
//  dans la semaine ouverte descend dans ce bloc replié, avec le geste de reprise d'hier (zurücknehmen, aufheben) — le MÊME
//  bouton, le MÊME droit, puisque c'est la même carte.
//  ErledigtHuelle : AUS → ses enfants tels quels (le rendu d'hier, à l'octet) ; AN → les mêmes enfants dans un <details>
//  replié, NON paresseux (les gestes de reprise restent dans la page).
// ============================================================
import { tt } from "../../../i18n.js";
import { lnStrukturAn } from "../lnStruktur.js";

export function ErledigtHuelle({ n = 0, anker = "ln.struktur.erledigt", children }) {
  if (!lnStrukturAn()) return children;
  return (
    <details className="ln-done ln-struktur-mehr ln-struktur-erledigt" data-anker={anker} data-n={n}>
      <summary className="fns">✓ {tt("Erledigt")} ({n}) · {tt("diese Woche")}</summary>
      {children}
    </details>);
}

export default ErledigtHuelle;   // audit-schirm-rendu peint le défaut de chaque composant
