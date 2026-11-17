/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  TRAIN 5 · 23.10.2026 — LA RELANCE, VUE PAR CELUI QUI DÉCIDE.
//
//  L'ordre de Proprietaire : le QM « pointe ce qui traîne », et ce pointage
//  doit être VISIBLE par le décideur. La cloche le lui dit une fois ; la
//  carte de la demande le lui redit chaque fois qu'il l'ouvre — quand, et
//  qui. Sans cela, une relance lue puis oubliée ne laisserait aucune trace
//  là où la décision se prend.
//
//  LA RELANCE EST UN FAIT À ELLE (`state:nachfassen`, voir
//  nachfassenRepository.js) : on la LIT ici, on ne l'écrit jamais dans la
//  demande. Le crochet ne demande aucun `QueryClient` — les bancs qui
//  rendent les écrans nus (renderToStaticMarkup) restent verts, et
//  l'effet ne joue pas au rendu statique : la marque part alors vide.
// ============================================================
import { tt } from "../../../i18n.js";
import { tsLabel } from "../../../lib/format.js";
//  REV-AUDIT (F07, 11.11.2026) : le crochet `useNachfassRegarde` vit dans
//  ../nachfassRegarde.js (un fichier de composant n'exporte que des
//  composants) ; il est ré-exporté ici pour ses deux appelants.
export { useNachfassRegarde } from "../nachfassRegarde.js";
//  RESTE HORS PÉRIMÈTRE : eslint (react-refresh/only-export-components)
//  signale encore la ligne ci-dessus tant que ce ré-export vit. À faire par
//  les fenêtres propriétaires, ligne remplacée une pour une :
//   · src/legacy/App.jsx:406 — `import NachfassMarke, { useNachfassRegarde }
//     from "../modules/audit/components/NachfassMarke.jsx";` devient
//     `import NachfassMarke from "../modules/audit/components/NachfassMarke.jsx";
//     import { useNachfassRegarde } from "../modules/audit/nachfassRegarde.js";`
//     (même ligne : le banc t5a l.255 lit l'import de NachfassMarke) ;
//   · src/modules/kraftstoff/components/LeitstandAnfragen.jsx:41 — même
//     coupe, `from "../../audit/nachfassRegarde.js"` pour le crochet.
//  Puis ce ré-export se retire (sa ligne devient un commentaire). Le
//  crochet est le même, mot pour mot (aucun changement de comportement).
//

/** La marque d'une relance : QUAND et QUI. Rien quand rien n'a été pointé. */
export default function NachfassMarke({ eintrag = null, anker = "nachfassen.marke" }) {
  if (!eintrag || !eintrag.ts) return null;
  return (
    <span className="wchip amber" data-anker={anker} data-nachgefasst={eintrag.ts}>
      🔔 {tt("Nachgefasst")} · {tsLabel(eintrag.ts)}{eintrag.autor ? ` · ${eintrag.autor}` : ""}
    </span>
  );
}
