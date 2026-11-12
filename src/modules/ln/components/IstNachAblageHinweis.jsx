// ============================================================
//  23.10.2026 · ÉTAPE (6) « LN GARDER » — LA PHRASE, À L'ENDROIT DE LA
//  PROMESSE.
//
//  Juste au-dessus d'elle, à l'écran, le Wortlaut 514 promet : « Sobald die
//  Sakra die Ist-Zeiten bestätigt hat, stehen sie im Nachweis. » Mesuré au
//  banc : pour une Vorbereitung DÉJÀ DÉPOSÉE, rien ne tient cette promesse —
//  l'arrivée d'un relevé n'est pas une source d'état (`STAND_QUELLE` n'en
//  connaît que trois), et la ligne figée du document ne dit même plus que ses
//  heures viennent du plan.
//
//  Cette ligne-ci ne juge pas la pièce et ne la change pas : la pièce GARDE
//  ses Planzeiten, comme le propriétaire l'a voulu. Elle dit l'état, et ce qu'on peut
//  faire — le bouton « Auf den letzten Stand bringen » est déjà là, deux
//  lignes plus haut, quand le plan a bougé.
//
//  Tout le jugement vit dans `../planzeitStand.js`, fonctions pures ; ce
//  fichier ne fait que rendre. Et il EXISTE comme fichier séparé parce que
//  `LnwVorbereitung.jsx` est cité 2731 fois par numéro de ligne dans `docs` :
//  rien ne s'y insère, seule une fin de ligne s'allonge.
//
//  Banc : `sim5-ln-garder-die-planzeiten-die-niemand-nachzog.test.js`.
// ============================================================
import { tt } from "../../../i18n.js";
import { istNachAblage, istNachAblageHinweis } from "../planzeitStand.js";

export default function IstNachAblageHinweis({ zeilen = [], ist = null, dokument = null }) {
  const r = istNachAblage({ zeilen, ist, dokument });
  const h = istNachAblageHinweis(r, tt);
  if (!h) return null;
  return (
    <p className="lnwv-warn-zeile" data-anker="lnw.ist-nach-ablage" data-testid="lnwv-ist-nach-ablage"
      data-betroffen={r.betroffen} data-tage={r.tage.join(",")}>
      {h.lang}
    </p>
  );
}
