// ============================================================
//  SIM5 · ABW-X18-DST-01 — LA SEMAINE QUI PORTE LE CHANGEMENT D'HEURE DIT
//  SA RÈGLE, SUR /plan. LE RENDU.
//
//  La règle, la clef et le calcul vivent dans `../zeitumstellung.js` ; ce
//  fichier ne fait que les poser à l'écran — le même partage que
//  `Mobbar.jsx` / `../mobbar.js`, sa voisine, et la seule forme que le
//  lint de la maison accepte (un fichier de composant n'exporte que des
//  composants).
//
//  POURQUOI UNE PIÈCE NOMMÉE, ET PAS UN BOUT DE JSX DANS `App.jsx`.
//  `src/legacy/App.jsx` est cité par NUMÉRO DE LIGNE par les artefacts du
//  LAUF 4 (1 404 citations le 21.10) : on y REMPLACE, on n'y insère
//  jamais. La pièce vit donc ici, `App.jsx` ne gagne pas une ligne, et le
//  banc peut la RENDRE — la maison n'a pas de DOM au banc, mais elle rend
//  par `renderToStaticMarkup` tout ce qui est une pièce nommée.
//
//  LA FORME EST CELLE DES AUTRES RÈGLES D'ÉCRAN. /bilanz et /monat
//  énoncent la leur dans un `hint` d'une phrase (« Verdienst =
//  Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge.
//  Brutto-Schätzung ohne Abzüge. ») : celle-ci reste dans cette forme-là,
//  en tête du Wochenplan, au bureau comme au téléphone (bloc `hinweis`,
//  `dispoReihenfolge.js`).
//
//  ET ELLE NE PARLE QUE QUAND ELLE A QUELQUE CHOSE À DIRE : une semaine
//  sans bascule ne rend rien. Un écran qui annoncerait le changement
//  d'heure cinquante-deux fois par an n'apprendrait plus rien la semaine
//  où il compte.
// ============================================================
import { tt } from "../../../i18n.js";
import { umstellungsNacht, ZEITUMSTELLUNG_REGEL } from "../zeitumstellung.js";

/**
 * @param {object} p
 * @param {string|Date} p.montag le lundi de la semaine affichée (`week.monday`)
 */
export default function ZeitumstellungHinweis({ montag }) {
  const nacht = umstellungsNacht(montag);
  if (!nacht) return null;
  return (
    <div className="hint no-print" data-anker="plan.zeitumstellung" style={{ margin: "0 0 10px" }}>
      🕑 {tt(ZEITUMSTELLUNG_REGEL).replace("{stunden}", String(nacht.stunden))}
    </div>
  );
}
