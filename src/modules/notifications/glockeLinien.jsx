// ============================================================
//  HOTFIX CLOCHE (M6, ordre du propriétaire, 17.11.2026) — LE PANNEAU DE LA CLOCHE.
//  Capture prod, téléphone, onglet « Woche » :
//   (1) boutons disparates (« ✓ Zur Kenntnis genommen » énorme et doré, « Öffnen » bleu écrasé) ;
//   (2) « ⏰ Erinnerung · ⏰ 24 h » : émojis, alignement flottant ;
//   (3) le panneau reste DANS la barre du haut (.mainbar : sticky + backdrop-filter = cadre de ses
//       descendants fixed, z 15-20) : la barre d'action de l'écran derrière passe par-dessus ;
//   (4) cartes sans rythme commun.
//  Clé `glocke:panel_v2` (carte read_from, AUS par défaut ; fiche docs/schalter/glocke-panel-v2.md).
//  AUS : le panneau d'avant, octet pour octet. EIN :
//   · le panneau part dans un PORTAIL sur <body>, au-dessus de tout, calé sous la cloche mesurée,
//     borné à l'écran, avec son propre défilement ;
//   · une seule famille de boutons (≥ 40 px, 44 au doigt), une action principale, les autres secondaires ;
//   · icônes au trait à la place des émojis ; « Erinnerung » et « 24 h » forment UNE commande groupée ;
//   · cartes : même marge, même bord, même fond, en clair et en sombre (glockePanel.css).
//  Rien ne change côté données : mêmes gestes, mêmes ancres (data-anker), mêmes appels.
// ============================================================
import { tt } from "../../i18n.js";
import { stdEinheit } from "../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_std_1219, AUS = octet) */ import "./glockePanel.css";

const svg = (kinder) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kinder}</svg>
);
const ICONS = {
  bestaetigen: svg(<path d="M20 6 9 17l-5-5" />),
  ablehnen: svg(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>),
  antworten: svg(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>),
  snooze: svg(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2" /><path d="M5 3 2 6" /><path d="m22 6-3-3" /></>),
  nav: svg(<path d="m9 18 6-6-6-6" />),
};

/** L'icône au trait d'une action (rien pour un genre inconnu). */
export function AktIcon({ kind }) { return ICONS[kind] || null; }

/** « Erinnerung » (3 h) et « 24 h » : une commande groupée, mêmes ancres et mêmes gestes qu'avant. */
export function ErinnernGruppe({ a, n, onAktion, grund }) {
  return (
    <span role="group" aria-label={tt("Erinnerung")}>
      <button data-anker="glocke.aktion-snooze" data-id={n.id} data-wert={a.stunden}
        className={"nc-akt nc-akt-snooze" + (a.prim ? " prim" : "")}
        onClick={(e) => { e.stopPropagation(); onAktion(n, a, { grund }); }}>
        {ICONS.snooze}{tt(a.label)}
      </button>
      <button className="nc-akt nc-akt-snooze nc-snooze-24" data-anker="glocke.aktion-snooze-24" data-id={n.id} data-wert={24}
        title={tt("Auf morgen verschieben")}
        onClick={(e) => { e.stopPropagation(); onAktion(n, { ...a, stunden: 24 }, { grund }); }}>
        {tt("24 " + stdEinheit())}
      </button>
    </span>
  );
}
