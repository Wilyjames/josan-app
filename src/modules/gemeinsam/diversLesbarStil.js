// ============================================================
//  12.11.2026 · M3.css-divers-2 — wagon W4b-divers-2 (balayage m3/css-balayage-1111).
//
//  LA FEUILLE DU WAGON, EN UN SEUL TEXTE, SANS UN FICHIER D'ASSET DE PLUS.
//
//  Le wagon W4 posait les mêmes règles dans HUIT feuilles `.css` de module,
//  importées par des composants chargés à part : rolldown en faisait SEPT
//  morceaux CSS de plus et le build s'arrêtait net —
//  « assets/ hat 142 Dateien > MAX_ASSETS 140 (public/sw.js) ».
//  La borne du Service Worker (public/sw.js:38) n'est pas un détail : au-delà,
//  un démarrage chaud redevient froid.
//
//  Ici, les mêmes règles, un seul texte, posé une fois dans <head> par
//  `stilEinsetzen` — patron de `modulSucheStil.js` et de `maHeute/stil.js`.
//  Un fichier `.js` n'émet aucun asset : il entre dans le morceau de son seul
//  importeur. `dist/assets` ne bouge pas (134 fichiers, comme la prod).
//
//  OÙ ELLE EST APPELÉE : `dispoteam/components/DispoTeamLeiste.jsx`, que la
//  coque monte à CHAQUE écran de bureau (legacy/App.jsx:5719) et que le plan
//  des morceaux garde dans la coquille de démarrage
//  (scripts/lib/chunk-plan.mjs, HUELLE_DAZU). Appelée dans le CORPS du
//  composant — donc APRÈS `<AppStil/>` (App.jsx:3079), qui pose
//  `<style id="josan-app-stil">` : à spécificité égale, c'est cette feuille-ci
//  qui l'emporte, exactement comme une feuille de module chargée avec un écran
//  (le constat d'App.jsx:388 sur l'ordre de la cascade).
//
//  Jetons seulement (--tx-muted, --akzent-tx, --hd-nacht-1) : le clair et le
//  sombre suivent `:root`. Aucune couleur en dur, aucun `:has()`, aucune
//  classe neuve — rien que des sélecteurs déjà au gabarit.
//  Ni `styles.js`, ni `styles/**`, ni `App.jsx` ne sont touchés.
//
//  LES HUIT DÉFAUTS, ET LEUR MESURE (balayage, sonde.mjs) :
//   ① diagnose — les libellés des mini-cartes (« Leistungsnachweise offen »,
//     « Dokumente/Scheine laufen ab ») débordaient de +5 à +25 px entre 768 et
//     1440 px : la colonne minimale (150 px) était plus étroite que le plus
//     long mot en capitales (~141 px + 28 px de marges). ≥ 600 px : colonnes
//     d'au moins 176 px ; partout : césure allemande, et coupe en dernier
//     recours plutôt que de déborder.
//   ② dispoteam — « Team online » débordait de +24 px sous le bouton
//     « Team & Nachrichten » à 320 px : la colonne `minmax(0,1fr)` ne fait que
//     70 px et le sur-titre était en `nowrap` (94 px). Il va à la ligne.
//   ③ durchführung — le tiret « — » d'un écart vide était à 2,64:1 (clair) et
//     ~3,9:1 (sombre) : encre atténuée du thème.
//   ④ koordination (G3) — sombre : le « ⓘ » d'un titre d'Entscheidungsfeld
//     était en ardoise sur nuit (3,05:1) : encre atténuée du thème.
//   ⑤ ln — sombre : la période d'une carte (« 🗓 09.11.26 – 11.11.26 ») était à
//     2,99:1 ; le compteur du bereich ACTIF était clair sur or (1,53:1) :
//     encre atténuée du thème, et encre de nuit sur l'or.
//   ⑥ smart (G3) — le catalogue des tâches voilait ses marques : « Frage » /
//     « Auftrag » d'une ligne planifiée à 85 % (4,32 et 4,07:1), et toute une
//     ligne verrouillée à 72 % (« noch nicht lesbar » 4,05, « Das kann: … »
//     3,98 en sombre). Le voile tombe sur les marques ; la ligne verrouillée
//     garde son trait pointillé et un voile léger.
//   ⑦ verlauf — la flèche « → » d'un changement était en or clair (2,36:1 sur
//     blanc) : encre d'accent du thème. Et l'heure « 11.11.2026, 23:46 »
//     dépassait sa case de +3 px à 320 px : sous 400 px, elle peut aller à la
//     ligne après la virgule.
//   ⑧ verwaltung — l'icône d'une liste vide (Bestätigungen, Medizinisch) était
//     voilée à 45 % (1,94:1) : voile réduit, elle reste discrète mais lisible
//     (≥ 3:1, le seuil des graphismes).
//
//  Banc : src/__tests__/css-divers-2-1111/css-divers-browser.test.js
// ============================================================

export const DIVERS_LESBAR_CSS = `
.dg-grid .dg-mini .dg-mini-l{hyphens:auto;overflow-wrap:break-word;min-width:0}
@media(min-width:600px){div.dg-grid{grid-template-columns:repeat(auto-fit,minmax(176px,1fr))}}
.dt-leiste .dt-leiste-kopf .dt-ueber{white-space:normal;min-width:0;overflow-wrap:anywhere}
.pkx-row .pk-diff .pk-leer{color:var(--tx-muted)}
.ef-kopf-t .ef-h3 .ef-info{color:var(--tx-muted)}
.ln-card .ln-card-h .ln-card-tag{color:var(--tx-muted)}
[data-theme=dark] .shell .ln-mgmt.rf-ln[data-anker="ln"] .ln-bereiche>.ln-bereich.an .ln-bereich-zahl{color:var(--hd-nacht-1)}
.kat-zeile.kat-geplant .kat-marke{opacity:1}
.kat-zeile.kat-gesperrt{opacity:.9}
.vlf-e-f .vlf-wandel em{color:var(--akzent-tx)}
@media(max-width:400px){.vlf-e-h .vlf-zeit.w150{white-space:normal}}
.sec-b .vw-leer .empty-ic{opacity:.85}
`;

export const DIVERS_LESBAR_STIL_ID = "divers-lesbar-stil";

/** Pose la feuille du wagon dans <head>, une seule fois. Idempotent ; hors navigateur, ne fait rien. */
export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(DIVERS_LESBAR_STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = DIVERS_LESBAR_STIL_ID;
  st.textContent = DIVERS_LESBAR_CSS;
  doc.head.appendChild(st);
  return true;
}
