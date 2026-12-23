// ============================================================
//  J3 (Z1, 13.12.2026) — LA RÉPONSE DE JOSAN SUR TOUTE LA LARGEUR DU MONITEUR DU BUREAU (2560 × 1080, 21:9).
//  Clé `josan:antwort_breit_1213`, AUS par défaut (fiche docs/schalter/josan-antwort-breit-1213.md).
//  La clé interdite ui:responsive_gesamt n'est ni lue ni allumée : l'adaptation vit ici, dans le composant.
//
//  La carte de réponse d'hier (`Antwort` d'AssistentFrage.jsx, que ce fichier ne touche pas) posait tout en une
//  colonne : à 2560 px, le texte occupait ~1000 px à gauche et le reste de la carte restait vide.
//  Sous la clé, la MÊME carte (mêmes éléments, mêmes classes, même ordre dans le document) est rangée en deux
//  colonnes, selon la largeur de la CARTE (container query, donc juste dans le tiroir comme sur la page) :
//    · en tête, sur toute la largeur : l'en-tête Josan et « Verstanden » ;
//    · à gauche, la réponse : phrase de tête (ou les tuiles de D16), Quelle, blocs de faits, « Woher? » ;
//    · à droite, ce qu'on en fait : « Zu beachten », Rückfrage / Verfeinern, Relais, les gestes (l'action principale).
//  Sous 1100 px de carte : une seule colonne, l'ordre d'hier (gauche puis droite = l'ordre d'origine).
//  Dès 1700 px : les blocs de faits se rangent en grille, une liste de 4 faits ou plus passe sur deux colonnes de
//  lecture, la phrase de tête n'est plus bridée, les gestes se partagent la largeur de leur colonne.
//  Le composant appelle `Standard` comme une fonction (la carte d'hier n'a aucun hook) et range ses enfants ;
//  s'il ne reconnaît pas la carte (autre forme), il la rend telle quelle.
//  Jetons existants seulement (--sp-*, --lese) ; une seule feuille, posée une fois.
// ============================================================
import { Children, isValidElement } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ANTWORT_BREIT_SCHALTER = "josan:antwort_breit_1213";
export function antwortBreitAn() {
  try { return schalterAn(ANTWORT_BREIT_SCHALTER) === true; } catch { return false; }
}

/** Les classes qui vont à droite (ce qu'on fait de la réponse) ; tout le reste, sauf la tête, va à gauche. */
const SEITE = ["ja-hinweise", "ja-rueck", "ja-relais", "ja-gesten"];
const OBEN = ["ja-antwort-kopf"];
const hat = (el, liste) => isValidElement(el) && typeof el.props.className === "string" && liste.some((c) => el.props.className.split(/\s+/).includes(c));

export const BREIT_CSS = `
.jab{container-type:inline-size}
.jab-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--sp-3);align-items:start}
.jab-haupt,.jab-seite{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}
@container (min-width: 1100px){
  .jab-raster{grid-template-columns:minmax(0,1.5fr) minmax(320px,1fr);column-gap:var(--sp-5)}
  .jab-seite{position:sticky;top:var(--sp-3)}
}
@container (min-width: 1700px){
  .jab-raster{grid-template-columns:minmax(0,1.7fr) minmax(420px,1fr);column-gap:var(--sp-6)}
  .jab-haupt .ja-bloecke{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:var(--sp-4) var(--sp-6);align-items:start}
  .jab-haupt .ja-kopf{max-width:none}
  .jab-haupt .ja-block:has(> .ja-satz ~ .ja-satz ~ .ja-satz ~ .ja-satz){display:block;columns:2;column-gap:var(--sp-6)}
  .jab-haupt .ja-block:has(> .ja-satz ~ .ja-satz ~ .ja-satz ~ .ja-satz) > :where(.ja-block-t,.ja-karten,.ja-namen,.ja-satz,.ja-mehr,.ja-quelle){break-inside:avoid;margin:0 0 var(--sp-2)}
  .jab-haupt .ja-block > .ja-block-t{column-span:all}
  .jab-seite .ja-hinweis{max-width:none}
  .jab-seite .ja-gesten>.ja-btn{flex:1 1 calc(50% - var(--sp-2))}
}
`;
const STIL_ID = "jab-stil-1213";
export function breitStilEinsetzen() {
  try {
    if (typeof document === "undefined" || document.getElementById(STIL_ID)) return;
    const s = document.createElement("style");
    s.id = STIL_ID;
    s.textContent = BREIT_CSS;
    document.head.appendChild(s);
  } catch { /* sans feuille : la colonne d'hier */ }
}

// Arbitrage Z1 (13.12, revue d'intégration) : au téléphone (≤ 640 px ou doigt), la rangée des onglets de Josan
// (Heute · Unterhaltung · Aufträge · Favoriten · Verlauf) ne défile plus à l'horizontale — refonte/szene.js la met sur
// UNE ligne qui défile, et « Verlauf » sortait du cadre. Sous la clé, elle passe à la ligne ; chaque onglet garde ses
// 44 px de cible et son texte entier. Clé éteinte : aucune feuille (retirée si elle était posée), la rangée d'hier.
export const REITER_CSS = `
@media (max-width:640px),(pointer:coarse){
  :root .shell .content .ja-reiter[data-anker="assistent.reiter"][data-anker],.ja-reiter[data-anker="assistent.reiter"][data-anker]{flex-wrap:wrap;overflow-x:visible;column-gap:var(--sp-4);row-gap:0;max-width:100%}
  :root .shell .content .ja-reiter[data-anker="assistent.reiter"][data-anker]>.ja-reit,.ja-reiter[data-anker="assistent.reiter"][data-anker]>.ja-reit{flex:0 0 auto;min-height:var(--tap,44px);white-space:nowrap}
}
`;
const REITER_ID = "jab-reiter-1213";
/** Pose (clé allumée) ou retire (clé éteinte) la feuille de la rangée des onglets ; ne rend rien. */
export function reiterUmbruch() {
  try {
    if (typeof document === "undefined") return null;
    const da = document.getElementById(REITER_ID);
    if (!antwortBreitAn()) { if (da) da.remove(); return null; }
    if (da) return null;
    const s = document.createElement("style");
    s.id = REITER_ID;
    s.textContent = REITER_CSS;
    document.head.appendChild(s);
  } catch { /* sans feuille : la rangée d'hier */ }
  return null;
}

/**
 *  Range la carte rendue par `Standard` (un <article>) en tête + deux colonnes. `null` si la carte n'a pas la forme
 *  attendue, ou s'il n'y a rien à mettre à droite (la carte d'hier suffit).
 */
export function breitOrdnen(karte) {
  if (!isValidElement(karte) || karte.type !== "article" || typeof karte.props.className !== "string" || !karte.props.className.includes("ja-antwort")) return null;
  const oben = []; const haupt = []; const seite = [];
  let kopfVorbei = false;
  Children.forEach(karte.props.children, (c) => {
    if (!isValidElement(c)) return;
    if (hat(c, OBEN) || (!kopfVorbei && typeof c.type !== "string")) { oben.push(c); return; }   // l'en-tête et « Verstanden » (un composant)
    kopfVorbei = true;
    (hat(c, SEITE) ? seite : haupt).push(c);
  });
  if (!seite.length || !haupt.length) return null;
  const { children, className, ...rest } = karte.props;
  return (
    <article {...rest} className={`${className} jab`} data-breit="">
      {oben}
      <div className="jab-raster">
        <div className="jab-haupt" data-anker="assistent.breit-antwort">{haupt}</div>
        <div className="jab-seite" data-anker="assistent.breit-seite">{seite}</div>
      </div>
    </article>
  );
}

/** La carte d'hier, rangée en largeur sous la clé ; sinon `<Standard … />` tel quel. */
export default function AntwortBreit({ Standard, ...p }) {
  if (!antwortBreitAn() || typeof Standard !== "function") return <Standard {...p} />;
  let karte = null;
  try { karte = breitOrdnen(Standard(p)); } catch { karte = null; }
  if (!karte) return <Standard {...p} />;
  breitStilEinsetzen();
  return karte;
}
