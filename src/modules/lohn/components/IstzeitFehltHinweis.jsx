// ============================================================
//  23.10.2026 · ABW-LOHNKOSTEN-NULL-OHNE-IST-01 — UNE SOURCE ABSENTE ET UN
//  CHIFFRE DISENT DEUX CHOSES.
//
//  Routé comme « un 0,00 € quand l'Istzeit manque ». MESURÉ au banc :
//  l'Istzeit manquante ne donne PAS zéro — `istEinsatz` (lib/lohn.js
//  l.753-761) retombe sur la Schicht et la paie reprend les minutes du PLAN.
//  Le zéro vient d'ailleurs (un statut qui ne paie pas, une ligne sans
//  minutes), et le cas « des heures, pas de taux » est déjà dit par le n°138.
//
//  Le vrai défaut était donc l'INVERSE d'un zéro muet : un MONTANT muet.
//  Depuis `ISTZEIT_PFLICHT_AB`, l'euro affiché peut reposer sur des heures
//  JAMAIS CONSTATÉES, et rien ne le disait. Le document part au Mitarbeiter et
//  au Steuerberater : il doit dire sur quoi il a compté.
//
//  DOCTRINE, TRANCHÉE PAR LE PROPRIÉTAIRE (23.10, relayé par la principale) :
//  « Oui : sans Istzeit, la journée se paie sur le plan, avec l'avertissement
//  "Istzeit manquante" sur le Stundenzettel. » La phrase n'est donc pas un
//  pis-aller en attendant un changement de calcul : elle EST la règle. Le
//  calcul ne bouge pas d'un centime et ne doit pas bouger.
//
//  POURQUOI CE FICHIER EXISTE, ET NON DEUX BLOCS DANS `NachweisTab.jsx`.
//  Cet écran est CITÉ PAR NUMÉRO DE LIGNE dans `docs/AUTOPILOT/VT2609`
//  (ANKER-LECTEUR-*, BE-PLAN…), plus de deux cents fois, dont 159 sur la
//  seule ligne 309 (`data-anker="lohn-nachweis-azk"`). Y insérer quoi que ce
//  soit périme silencieusement toutes ces citations. « REMPLACER, JAMAIS
//  INSÉRER » valait donc aussi pour lui. Le helper et le rendu vivent ici ;
//  là-bas, l'import s'ajoute en fin d'une ligne d'import existante et le
//  composant en fin de la ligne du n°138. Zéro ligne décalée — gardé par le
//  cas ⑫ de `sim5-null-ohne-ist-was-wirklich-null-macht.test.js`.
// ============================================================
import { tt } from "../../../i18n.js";
// LA DATE À PARTIR DE LAQUELLE LE RELEVÉ EST DÛ. Elle vit à UN endroit, celui
// que la porte de la clôture interroge déjà (`abschluss.js` l.38) : le
// Stundenzettel ne s'en invente pas une seconde.
import { ISTZEIT_PFLICHT_AB } from "../../durchfuehrung/abschluss.js";

/** Les journées dont l'euro repose sur le PLAN alors que le relevé était dû.
 *  `aufIst` vient de `nachweisMonat`, qui le tient de la MÊME fonction que la
 *  paie (`istEinsatz`) : une seule question, posée une fois (leçon n°275). Une
 *  journée d'avant le Stichtag n'est pas en cause — avant lui, le relevé
 *  n'était pas exigé. */
export function tageOhneIstzeit(n) { // eslint-disable-line react-refresh/only-export-components -- R355 (5) : die EINE Frage von Schirm und Papier (T5 #13), ihr Ort ist von der Bank t5-istzeit-fehlt festgenagelt
  return ((n && n.zeilen) || [])
    .filter((z) => z.art === "einsatz" && z.netMin > 0 && !z.aufIst
      && String(z.datum || "") >= ISTZEIT_PFLICHT_AB)
    .map((z) => z.datum).filter((t, i, a) => a.indexOf(t) === i); // R34 : deux Schichten le même jour = UNE date dans la liste
}

/** La ligne, sous le total, à côté de celle du n°138. Elle ne juge pas le
 *  montant et ne le change pas : elle nomme sa SOURCE. */
export default function IstzeitFehltHinweis({ n }) {
  const tage = tageOhneIstzeit(n);
  if (!tage.length) return null;
  return (
    <div className="hint">
      {tt("Istzeit fehlt — der Lohn rechnet auf dem Plan, nicht auf erfassten Zeiten.")}{" "}
      <b>{tage.join(", ")}</b>
    </div>
  );
}
