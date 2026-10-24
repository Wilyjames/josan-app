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
//  POURQUOI UN `select` ET AUCUN STYLE NEUF : l'Administrator a une boîte par
//  profil (quinze), plus celles des salariés — une rangée de boutons comme le
//  filtre de période ne tiendrait pas dans un panneau de cloche, au téléphone
//  encore moins (Wortlaut 447 : aérer au téléphone). Le conteneur est celui du
//  filtre voisin (`.nc-filter`) et le champ prend la voix des `select` de la
//  maison : aucune règle de feuille n'est née ici, donc aucune couleur en dur
//  et aucune graisse 900 n'ont pu naître avec (digue 444).
//
//  Il ne se monte que s'il y a DEUX boîtes ou plus (la cloche s'en charge) :
//  un profil et un salarié n'en ont qu'une, et leur écran reste celui d'hier.
// ============================================================
import { tt } from "../i18n.js";
import { postfachLabel } from "../modules/notifications/postfach.js";
import JosanWahl from "../modules/gemeinsam/JosanWahl.jsx";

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
