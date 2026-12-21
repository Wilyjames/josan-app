// ============================================================
//  V2 · GLOSSAR (plan 1217, correction A30, 19.12.2026) — le glossaire du concept 19.2, enfin LISIBLE : un volet repliable
//  « Begriffe » sous « Experte » de la Lage complète (lage/V2LageVoll.jsx, hôte non épinglé ; l'appel est posé sur une ligne
//  existante). Chaque terme avec son sens, en allemand ; les pointeurs de code (zeit/glossar.js `code`) restent pour les bancs.
//  Clé concept:v2_glossar_1219 AUS → null : aucun nœud, la Lage est identique. Rien n'est lu ni écrit : le glossaire est une
//  constante. Mêmes classes que le volet « Experte » (lage/stil.js) : aucune feuille ajoutée.
// ============================================================
import { tt } from "../../../../i18n.js";
import { GLOSSAR } from "../../zeit/glossar.js";
import { leerZeile } from "./leer1219.jsx"; /* RACCORD I158c §19.2 : clé fix:v2_glossar_leer_1219, AUS = null */ import { glossarAn } from "./schalter.js";

export function V2Glossar({ begriffe = GLOSSAR }) {
  return (
    <details className="v2l-ex" data-v2-glossar="">
      <summary>{tt("Begriffe")}</summary>
      <dl className="v2l-dl">
        {leerZeile(begriffe, tt)}{begriffe.map((g) => [<dt key={`t-${g.begriff}`}>{tt(g.begriff)}</dt>, <dd key={`d-${g.begriff}`}>{tt(g.sinn)}</dd>])}
      </dl>
    </details>
  );
}

/** Le branchement de l'hôte : rien quand la clé est AUS. */
export function glossarDazu(karte = undefined) {
  return glossarAn(karte) ? <V2Glossar /> : null;
}
