// ============================================================
//  A15 ② — « LE UNTERKUNFT MANAGER VOIT QU'IL DOIT CHERCHER LE LOGEMENT ».
//
//  Ordre de Wilfrid, 22.10 à 21 h 00, repris dans sa liste de construction du
//  23.10 à 04 h 43 (§0 bis 38267cb2f, ses mots) : « et quand c'est fait le
//  unterkunft manager voit qu'il doit chercher le logement ».
//
//  POURQUOI UN FICHIER NEUF, ET PAS UNE SECTION DE PLUS DANS L'ÉCRAN.
//  `UnterkunftUebersicht.jsx` est cité PAR NUMÉRO DE LIGNE par les artefacts
//  du LAUF 4 — vingt-cinq lignes, la plus haute 794. Une section insérée
//  avant elle décalerait toutes les citations. L'écran gagne donc UNE ligne
//  de montage à la place d'une ligne vide, et le rendu vit ici. Même partage
//  que `monatsTore.js` pour le calcul des mois.
//
//  AUCUN FAIT N'EST CALCULÉ ICI. Les tâches viennent de `planFreigabe.js`
//  (`planFreigaben` → `sucheAufgabe`), qui existait déjà, qui a son banc, et
//  qui les DÉDUIT du dossier de décision — « une source, deux lectures ».
//  Ce fichier ne fait que les MONTRER : pas de second vocabulaire, pas de
//  seconde liste qui divergerait du dossier dès le premier jour.
//
//  CE FICHIER NE LIT RIEN, ET C'EST UNE MESURE, PAS UN GOÛT. Ma première
//  écriture lui donnait un second export qui faisait la lecture lui-même, par
//  `useQuery`, et l'écran le montait. DIX-SEPT CLAUSES EXISTANTES ONT ROUGI :
//  « No QueryClient set ». Les bancs de cet écran le rendent SANS fournisseur,
//  parce que l'écran est PUR — il prend tout en props, et c'est le cockpit
//  (`UnterkunftBereich.jsx`) qui lit, comme `anker.js:7` le dit lui-même. Un
//  enfant lecteur greffé dans un écran pur casse tout ce qui le rend. Les
//  tâches arrivent donc en props, lues et composées à l'étage de la lecture.
//  Le panneau est PUR — mesurable par `renderToStaticMarkup`, le motif de la
//  maison (le dépôt n'a ni jsdom ni testing-library).
//
//  ET LE PANNEAU SE TAIT QUAND IL N'Y A RIEN. Une section vide dit « il y a
//  du travail » là où il n'y en a pas ; `null` n'est pas `[]` non plus : tant
//  que la lecture n'a pas abouti, on ne dit rien du tout, on ne dit pas
//  « aucune recherche en cours » (la règle de l'écran voisin, l.236-238).
// ============================================================
import { tt } from "../../../i18n.js";

/** LE PANNEAU, PUR : les tâches en props, du balisage en retour. Rien à lire,
 *  rien à calculer — et donc mesurable sans navigateur. */
export function SucheAufgabenTafel({ aufgaben = [] }) {
  const liste = Array.isArray(aufgaben) ? aufgaben.filter(Boolean) : [];
  if (!liste.length) return null;
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🔎</span>
        <span className="sec-t" data-anker="unterkunft.uebersicht.suche">
          {tt("UNTERKUNFT SUCHEN")} ({liste.length})</span>
        <span className="grow" /></div>
      <div className="sec-b">
        <div className="hint">{tt("Die Einsatzplanung hat eine Unterkunft freigegeben. Gesucht ist sie noch nicht — wer, welche Nächte, welche Baustelle.")}</div>
        {liste.map((a) => (
          <div key={a.id} className="drow" data-anker="unterkunft.uebersicht.suche.zeile">
            <span className="w150"><span className="wchip amber">{tt("suchen")}</span></span>
            {/* LE NOM EN TETE, LE LIEU EN DETAIL, LES NUITS DANS LEUR
                COLONNE — et chacun UNE SEULE FOIS. `text` les porte tous les
                trois d'un bloc pour la cloche ; l'ecran lit les morceaux que
                `sucheAufgabe` decoupe deja, et n'en recompose aucun. */}
            <span className="grow"><b>{a.wer || a.titel}</b>{" "}
              <span className="fns">{a.ort}</span></span>
            <span className="mono b">{a.naechte == null
              ? tt("offen")
              : `${a.naechte} ${tt("Nächte")}`}</span>
          </div>))}
      </div>
    </section>
  );
}

// ET LE PANNEAU EST AUSSI L'EXPORT PAR DÉFAUT DE SON FICHIER, parce que la
// maison le demande et parce que c'est utile. `src/__tests__/audit-schirm-rendu`
// prend TOUS les composants d'écran des modules, leur donne le monde VT2609 et
// cherche quatre poisons à l'écran (« undefined », « [object Object] », « NaN »,
// « Invalid Date »), les exceptions de rendu et les clés dupliquées. Un fichier
// sans export par défaut doit figurer dans sa liste `SANS_DEFAUT` — c'est-à-dire
// se faire DISPENSER de la mesure. Mon fichier n'en avait pas, et ce banc a
// rougi : je préfère l'export à la dispense. Le même composant porte les deux
// noms ; il n'y a pas deux composants, donc pas deux vérités.
//
// ET DEUX LEÇONS, DONT UNE SUR MON PROPRE FILET.
//  (1) J'avais choisi mes bancs voisins en cherchant MES identifiants : aucun
//      grep de ce genre ne trouve un banc qui balaie un DOSSIER. Un fichier
//      NEUF dans un dossier surveillé demande qu'on joue l'inventaire du
//      dossier, pas qu'on cherche son nom.
//  (2) Ce commentaire-ci était d'abord un bloc, et il citait le motif de
//      fichiers du banc — lequel contient la suite « étoile, barre oblique ».
//      Elle FERME un bloc de commentaire : la fin de ma phrase est devenue du
//      code et le fichier ne s'importait plus (« components is not defined »,
//      l.72). Quatre clauses ont rougi, dont celles de deux écrans qui
//      m'importent. Un commentaire de ligne ne peut pas se faire ça.
export default SucheAufgabenTafel;
