// ============================================================
//  PostfachWahl — LE SÉLECTEUR DE SOUS-POSTFACH, au-dessus du centre de
//  notifications existant (phase 1 de l'ordre du 24.10.2026).
//
//  « chaque profil doit avoir son Postfach.. mais qui sont des sous-Postfach
//    du Postfach général de l'app » · « même les Mitarbeiter doivent avoir
//    leur Postfach » · « l'administrateur est le Dieu de l'app, il voit
//    tout, il sait tout, il peut tout ».
//
//  CE QU'IL FAIT : il choisit la boîte. Rien d'autre. Il ne marque rien comme
//  lu, il n'appelle pas le repository, il n'a aucune porte d'écriture — et
//  c'est la décision fraîche du 24.10 qui l'exige : « on ne doit pas voir ce
//  que l'admin fait.. toutes les traces de l'admin sont invisibles ». La
//  boîte d'un autre se CONSULTE ; le panneau en dessous retire de lui-même
//  tous ses gestes (la cloche y passe la boîte étrangère comme une vue
//  empruntée, n°302 : « sans handler, pas de bouton »). Ce composant le DIT,
//  en une ligne, pour que personne ne cherche un bouton absent.
//
//  ------------------------------------------------------------
//  24.10.2026 — JOSANWAHL, PAS UN `<select>` NATIF. Correction d'une faute
//  de ce fichier à sa naissance : il posait un `<select>`, et sa première
//  version s'en justifiait par « la voix des `select` de la maison ». C'était
//  faux, et à deux titres. Le menu déroulant d'un `<select>` N'EST PAS
//  stylable : sur Android le système dessine son grand panneau gris
//  par-dessus l'app, ce que Wilfrid a vu deux fois en photo — « Partt dans l
//  app ou c est comme ca doit etre rapidement corriger » — et qui a donné la
//  CLAUSE 459 : plus de liste déroulante native dans l'app, tout passe par
//  `JosanWahl`. Le banc `wortlaut-459-keine-nativen-listen` l'a vu sur toute
//  la suite du train 9, et il avait raison.
//
//  L'exception nommée n'était pas une porte de sortie, et c'est heureux : sa
//  table doit sommer EXACTEMENT au plafond (« ne se releve JAMAIS ») et
//  chaque exception doit encore porter un `<optgroup>` — les trois qui
//  restent sont là pour ça. Un sélecteur de boîte n'a pas d'optgroup : il
//  n'avait aucune raison d'être natif, seulement l'habitude.
//
//  La conversion est celle que `JosanWahl` promet : le nom de la balise et un
//  import. Il prend `value`, un `onChange` de la même forme
//  (`{ target: { value } }`) et des `<option>` comme enfants ; il ajoute ce
//  que le natif ne donnait pas — 44 px par ligne au pouce, les jetons de la
//  maison, le clavier, une feuille qui défile (clauses 442/462) et le nom du
//  choix lu à voix d'écran.
//  ------------------------------------------------------------
//
//  POURQUOI UNE LISTE ET PAS UNE RANGÉE DE BOUTONS : l'Administrator a une
//  boîte par profil (quinze), plus celles des salariés. Une rangée comme le
//  filtre de période ne tiendrait pas dans un panneau de cloche, au téléphone
//  encore moins (Wortlaut 447 : aérer au téléphone). Le conteneur reste celui
//  du filtre voisin (`.nc-filter`) : aucune règle de feuille n'est née ici,
//  donc aucune couleur en dur et aucune graisse 900 n'ont pu naître avec
//  (digue 444).
//
//  Il ne se monte que s'il y a DEUX boîtes ou plus (la cloche s'en charge) :
//  un profil et un salarié n'en ont qu'une, et leur écran reste celui d'hier.
// ============================================================
import { tt } from "../i18n.js";
import JosanWahl from "../modules/gemeinsam/JosanWahl.jsx";
import { postfachLabel } from "../modules/notifications/postfach.js";

export default function PostfachWahl({ pf }) {
  if (!pf || !pf.boxen || pf.boxen.length < 2) return null;
  return (
    <div className="nc-filter">
      <label className="lbl" htmlFor="pf-wahl">{tt("Postfach")}</label>
      <JosanWahl id="pf-wahl" value={pf.box} onChange={(e) => pf.setBox(e.target.value)}
        aria-label={tt("Postfach")}>
        {pf.boxen.map((b) => (
          <option key={b.id} value={b.id}>
            {tt(postfachLabel(b)) + (b.eigen ? " — " + tt("mein Postfach") : "")}
          </option>
        ))}
      </JosanWahl>
      {pf.fremd && <i className="fns">{tt("Nur Ansicht — fremdes Postfach")}</i>}
    </div>
  );
}
