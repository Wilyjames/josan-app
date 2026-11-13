// ============================================================
//  CODE NON MONTÉ (FAUTE-A2-modules-05, 13.11.2026) : aucun écran n'importe ce
//  fichier. Ses bancs le jouent seul ; ses promesses ne sont PAS tenues à
//  l'écran par lui. Où vit le vrai code : la vraie barre du bas est `mobbarAnsichten` de lib/menue.js, rendue par App.jsx (nav.mobbar) ; la barre MA est modules/maTabbar/MaNav.jsx.
//  ----
//  P3 · LA COQUE — LA BARRE MOBILE, RENDUE.
//  29.09.2026 — section 4A règle 5 : quatre entrées par profil, plus
//  « Mehr ». Le choix des quatre et les compteurs vivent dans
//  `../mobbar.js` ; ce fichier ne fait que les poser à l'écran.
//
//  POURQUOI CE COMPOSANT EXISTE AU LIEU D'UN BOUT DE JSX DANS App.jsx.
//  `src/legacy/App.jsx` ne m'appartient pas (il est réservé aux
//  intégrateurs) : P3 livre la pièce nommée et dit où elle se monte. Le
//  rapport nomme la structure exacte à ajouter.
//
//  CE QUE LE RENDU DOIT TENIR, ET QU'UN BANC HORS NAVIGATEUR NE PROUVE PAS
//  SEUL : la barre est sous le pouce, chaque cible fait 44 px, la zone sûre
//  du bas est dans son rembourrage, aucun libellé ne déborde, et le contenu
//  de la page ne passe pas dessous. Les quatre premiers points se mesurent
//  sur la feuille (bloc `ANKER-P3-COQUE`, banc `p3.coque.test.js`) ; le
//  dernier est une hauteur réelle, et il reste dû au sweep de P4.
//
//  UN REFUS DIT POURQUOI. Une entrée dont le compteur n'a pas pu être lu
//  porte son motif en `title` et ne dessine PAS de pastille : « aucune
//  décision » et « je n'ai pas pu lire » sont deux phrases différentes.
//  Une entrée dont la vue est refusée au profil n'est pas rendue du tout —
//  `mobbarAnsichten` ne prend que ce que le menu filtré contient.
// ============================================================
import { tt } from "../../../i18n.js";
import { mobbarBauen } from "../mobbar.js";

/**
 * @param {object}   p
 * @param {string}   p.drole    le profil courant
 * @param {Array}    p.nav      le menu DÉJÀ filtré par les droits (forme de `NAV`)
 * @param {Array|null} p.file   la file unique de F5, ou `null` si non lisible
 * @param {string}   p.view     la vue affichée
 * @param {Function} p.onGo     (id) => void — la navigation de la coque (`go`)
 * @param {Function} p.onMehr   () => void — ouvre le menu complet (`setMenuOpen(true)`)
 */
export default function Mobbar({ drole, nav, file, view, onGo, onMehr }) {
  const bar = mobbarBauen({ drole, nav, file: file === undefined ? null : file, view });
  if (!bar.eintraege.length) return null;
  const mehr = bar.mehr;
  return (
    <nav className="mobbar no-print" aria-label={tt("Menü")} data-anker="schale-mobbar">
      {bar.eintraege.map((e) => (
        <button key={e.id} type="button" data-view={e.id}
          data-anker={`schale-mobbar-${e.id}`}
          className={e.aktiv ? "on" : ""} aria-current={e.aktiv ? "page" : undefined}
          title={e.pastille.unbekannt ? tt(e.pastille.titel) : tt(e.label)}
          onClick={() => onGo && onGo(e.id)}>
          <span className="mobbar-ic" aria-hidden="true">{e.icon}</span>
          <span>{tt(e.label)}</span>
          {e.pastille.zeigen
            && <i className="mobbar-n" title={e.pastille.titel} aria-label={e.pastille.titel}>{e.pastille.text}</i>}
        </button>
      ))}
      <button type="button" className="mobbar-mehr" data-anker="schale-mobbar-mehr"
        title={mehr.pastille.unbekannt ? tt(mehr.pastille.titel) : tt("Das ganze Menü öffnen")}
        onClick={() => onMehr && onMehr()}>
        <span className="mobbar-ic" aria-hidden="true">☰</span>
        <span>{tt("Mehr")}</span>
        {mehr.pastille.zeigen
          && <i className="mobbar-n" title={mehr.pastille.titel} aria-label={mehr.pastille.titel}>{mehr.pastille.text}</i>}
      </button>
    </nav>
  );
}
