// ============================================================
//  SMART · LOT E, PARTIE 1 — LE VOLET « VERBUNDEN ».
//  (Concept Assistent V5 + SMART, version 2, §2.4.)
//
//  « Toute personne, Baustelle, Schicht […] ouvre un volet "Verbunden" qui
//  montre tout ce qui lui est relié à travers les modules, et mène à chacun
//  d'un clic. […] Ce qu'il n'a pas pu lire se dit "nicht gelesen". »
//
//  CE VOLET NE LIT RIEN LUI-MÊME. Il reçoit le résultat de `verbundenFuer`
//  (lib/smart/verbunden.js) et le MONTRE. Aucun appel à un repository, aucun
//  calcul, aucun tri qui lui serait propre : l'ordre des groupes est celui que
//  la fonction a choisi, et il reste le même d'un écran à l'autre.
//
//  TROIS RÈGLES QU'IL TIENT, ET CHACUNE A COÛTÉ UN DÉFAUT AILLEURS.
//
//  ① UN GROUPE NON LU NE DISPARAÎT PAS. Il se montre, grisé, avec « nicht
//     gelesen » et le motif en toutes lettres. Un groupe caché se lirait
//     « rien n'est relié », ce qui est une affirmation — et c'est exactement
//     le défaut que le §2.4 nomme en exigeant la phrase.
//  ② UN GROUPE LU ET VIDE LE DIT AUTREMENT. « Nichts verbunden » n'est pas
//     « nicht gelesen » : le premier est un fait mesuré, le second un aveu.
//  ③ SANS `onGehZu`, PAS DE BOUTON. Un bouton qui ne mène nulle part apprend
//     à cliquer sans effet ; l'entrée reste alors du texte. La consigne du
//     concept est tenue à la lettre : « mène à chacun d'un clic » suppose
//     qu'un clic soit possible.
//
//  LES NOMS ET LES NOMBRES VOYAGENT À CÔTÉ DU TEXTE (`namen`, `zahl`), jamais
//  dedans : c'est ce qui rend la phrase traduisible dans les six langues
//  ([[une-phrase-qui-porte-un-nombre-nest-pas-une-cle]]). Le volet les
//  recompose à l'affichage, et lui seul.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { VERBUNDEN_GRUND, verbundenStand } from "../../../lib/smart/verbunden.js";

// AUDIT2-1113 A2-outils-13 : la clef porte aussi « vide / plein » — un groupe d abord non lu, puis
//  rempli, se remonte et s ouvre (le `useState(!leer)` de `Gruppe` ne se lit qu au premier rendu).
const schluessel = (g, i) => `${g.dimension}:${g.titel}:${i}:${!g.gelesen || !(g.eintraege || []).length ? "leer" : "voll"}`;

/** Une entrée : la phrase, puis ses noms, puis son nombre — chacun à sa place. */
function Zeile({ eintrag, onGehZu }) {
  const hatZiel = !!(onGehZu && eintrag.ziel && eintrag.ziel.view);
  return (
    <li className="vb-zeile" data-anker="verbunden-zeile">
      <span className="vb-text">{tt(eintrag.text)}</span>
      {eintrag.zahl != null && <span className="vb-zahl">{eintrag.zahl}</span>}
      {!!(eintrag.namen || []).length && (
        <span className="vb-namen">{eintrag.namen.join(" · ")}</span>
      )}
      {hatZiel && (
        <button
          type="button" className="vb-geh" data-anker="verbunden-gehzu"
          onClick={() => onGehZu(eintrag.ziel)}
          title={tt("Dorthin gehen")}
        >{tt("Öffnen")}</button>
      )}
    </li>
  );
}

/** Un groupe, repliable. Fermé par défaut quand il n'a rien à montrer : on ne
 *  fait pas ouvrir une liste vide à quelqu'un qui cherche ce qui est relié. */
function Gruppe({ gruppe, onGehZu }) {
  const leer = !gruppe.gelesen || !gruppe.eintraege.length;
  const [offen, setOffen] = useState(!leer);
  const zustand = !gruppe.gelesen ? "ungelesen" : gruppe.eintraege.length ? "voll" : "leer";
  return (
    <section className={`vb-gruppe vb-${zustand}`} data-anker="verbunden-gruppe">
      <button
        type="button" className="vb-kopf" data-anker="verbunden-gruppe-kopf"
        aria-expanded={offen} onClick={() => setOffen((x) => !x)}
      >
        <span className="vb-titel">{tt(gruppe.titel)}</span>
        <span className="vb-dim" title={tt("Dimension")}>{tt(gruppe.dimension)}</span>
        {gruppe.gelesen
          ? <span className="vb-anzahl">{gruppe.eintraege.length}</span>
          : <span className="vb-ungelesen" data-anker="verbunden-ungelesen">{tt("nicht gelesen")}</span>}
      </button>
      {/* ============================================================
          07.10.2026 — LE MOTIF NE SE RANGE PAS DERRIÈRE UN DÉPLIANT.
          Il vivait sous `offen`, et le groupe non lu s'ouvrait replié : la
          phrase qui dit POURQUOI on ne sait rien n'était donc visible qu'après
          un clic. Mesuré par le banc de rendu, qui monte vraiment le composant.
          C'est la faute que la maison connaît sous « la loi du pouce ne voit
          pas les dépliants » : ce qu'un écran doit dire, il le dit sans qu'on
          le déplie. Le motif sort donc du pli ; seules les ENTRÉES y restent.
          ============================================================ */}
      {!gruppe.gelesen && (
        <div className="vb-grund" data-anker="verbunden-grund">
          {tt(VERBUNDEN_GRUND[gruppe.grund] || "Unbekannter Grund.")}
        </div>
      )}
      {offen && gruppe.gelesen && (
        gruppe.eintraege.length
          ? <ul className="vb-liste">
            {gruppe.eintraege.map((e, i) => (
              <Zeile key={`${e.text}:${i}`} eintrag={e} onGehZu={onGehZu} />))}
          </ul>
          // Mesuré et vide : ce n'est PAS la même chose que non lu.
          : <div className="vb-leer" data-anker="verbunden-leer">{tt("Nichts verbunden.")}</div>
      )}
    </section>
  );
}

/** Le volet. `ergebnis` vient de `verbundenFuer` ; `onGehZu(ziel)` est
 *  facultatif — sans lui, aucun bouton n'apparaît. */
export default function VerbundenPanel({ ergebnis, onGehZu = null }) {
  const gruppen = (ergebnis && ergebnis.gruppen) || [];
  const stand = verbundenStand(ergebnis);

  // Aucun groupe : l'objet n'est pas reconnaissable. On le DIT, au lieu de
  // montrer un volet vide qui se lirait « rien n'est relié ».
  if (!gruppen.length) {
    return (
      <div className="vb" data-anker="verbunden-schirm">
        <div className="vb-leer" data-anker="verbunden-kein-objekt">
          {tt("Zu diesem Objekt ist nichts zu zeigen: es ist nicht lesbar.")}
        </div>
      </div>
    );
  }

  return (
    <div className="vb" data-anker="verbunden-schirm">
      <div className="vb-stand" data-anker="verbunden-stand">
        <span className="vb-stand-zahl">{stand.gelesen}</span>
        <span className="vb-stand-text">{tt("von")}</span>
        <span className="vb-stand-zahl">{stand.gesamt}</span>
        <span className="vb-stand-text">{tt("Gruppen gelesen")}</span>
      </div>
      {gruppen.map((g, i) => (
        <Gruppe key={schluessel(g, i)} gruppe={g} onGehZu={onGehZu} />
      ))}
    </div>
  );
}
