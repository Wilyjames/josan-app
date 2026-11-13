// ============================================================
//  K3-FIX W1-h · 30.10.2026 — Audit 06-H1 : L'ADRESSE SUIT LE NOM UNE FOIS,
//  QUAND LE NOM SE POSE (blur), PAS À CHAQUE TOUCHE.
//
//  `setTitle` déplaçait `stammdaten.baustellenAdr[alt]` vers le nouveau nom à
//  CHAQUE caractère : « Bahnhof Nord » → « Bahnhof Süd » passait par
//  « Bahnhof Nor », « Bahnhof No » … ; un Zwischenstand qui tombait sur une
//  autre Baustelle avec adresse (« Bahnhof ») arrêtait le déplacement et
//  l'adresse restait orpheline sous un nom de passage. Et comme le carnet est
//  clé par le NOM pour TOUTES les semaines, les autres semaines qui portaient
//  encore l'ancien nom perdaient la leur.
//
//  La règle, jouée au blur avec le nom du focus (`namensWaechter`) :
//    · rien sans adresse sous l'ancien nom, rien si le nouveau en a déjà une ;
//    · un AUTRE Kasten (cette semaine ou une autre) porte encore l'ancien nom
//      → l'adresse est COPIÉE (les deux noms la gardent) ;
//    · sinon elle est DÉPLACÉE (aucun orphelin, A10).
// ============================================================
import { clean } from "./format.js";
import { adressSchluessel } from "./baustellen-adresse.js";   // aup-pj-01 (ligne vide remplacée ; note en fin de fichier)
const traegt = (block, name) => ((block && block.titles) || []).some((t) => clean(t) === name);

/** Un autre Kasten que (wocheTag, bi) porte-t-il encore `name` ? */
export function nameNochInGebrauch(weeks, name, { wocheTag, bi } = {}) {
  return (weeks || []).some((w) => ((w && w.blocks) || []).some((b, i) =>
    !(w.tag === wocheTag && i === bi) && traegt(b, name)));
}

/** @returns {null | {adrBuch: object, kopiert: boolean, alt: string, neu: string, adresse: string}} */
export function adresseNachUmbenennen({ adrBuch, alt, neu, weeks, wocheTag, bi } = {}) {
  const aName = clean(alt), nName = clean(neu);
  if (!aName || !nName || aName === nName) return null;
  const buch = { ...(adrBuch || {}) };
  const a = adressSchluessel({ baustellenAdr: buch }, aName), n = adressSchluessel({ baustellenAdr: buch }, nName), adresse = clean(buch[a]) || kastenAdresse(weeks, wocheTag, bi);   // aup-pj-01 + VT2609 #15 (fin de fichier)
  if (!adresse || clean(buch[n])) return null;
  const kopieren = nameNochInGebrauch(weeks, aName, { wocheTag, bi });
  if (!kopieren) delete buch[a];
  buch[n] = adresse;
  return { adrBuch: buch, kopiert: kopieren, alt: aName, neu: nName, adresse };
}

// ------------------------------------------------------------
//  Écrit EN FIN DE MODULE (règle src/lib : on remplace en place, le neuf va à
//  la fin ; aucune ligne citée ne se décale).
//
//  aup-pj-01 · LA CLÉ SE CHERCHE COMME ELLE SE LIT. Le carnet est lu par
//  `adressSchluessel`, qui ignore la casse et les espaces ; le renommage,
//  lui, exigeait la clé EXACTE. Une adresse rangée sous « bahnhof nord »
//  n'était donc pas trouvée au renommage de « Bahnhof Nord » : elle restait
//  orpheline sous un nom que plus aucun Kasten ne porte.
//
//  VT2609 · app-befunde[15] — L'ADRESSE DU KASTEN COMPTE AUTANT QUE CELLE DU
//  CARNET. `setAddr` (Wochenplan) pose l'adresse sur le BLOC (`block.addr`) ;
//  le carnet `stammdaten.baustellenAdr` n'en sait rien. Une Baustelle dont
//  l'adresse n'avait été saisie que dans son Kasten perdait donc tout lien au
//  renommage : rien à déplacer, rien à copier, et le nouveau nom repartait sans
//  adresse. Le Kasten renommé est désigné par (wocheTag, bi) — c'est SON
//  adresse, qu'il porte encore l'ancien titre ou déjà le nouveau.
// ------------------------------------------------------------
function kastenAdresse(weeks, wocheTag, bi) {
  const w = (weeks || []).find((x) => x && x.tag === wocheTag);
  const b = w && ((w.blocks || [])[bi]);
  return clean(b && b.addr);
}
