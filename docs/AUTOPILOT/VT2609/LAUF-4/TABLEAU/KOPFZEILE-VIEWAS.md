# KOPFZEILE-VIEWAS · « 🌙 Nicht stören » en vue empruntée · ligne d'état

Branche `coord/kopfzeile-viewas`, base `ed3ae15da2` puis fusion de `coord/hotfix-accueil` 773e16f301 (consigne B, 08.11 ; manifeste seul, aucun fichier du lot). Lot A r37p,
défaut signalé par C.rel-k4 (7t4n).

**08.11 · RENDU (en attente de jeton App.jsx)** ·
- `src/modules/maHeute/kopfNichtStoeren.js` (neuf) : garde pure — sous `nurLesen`, aucun
  appel de `nicht_stoeren_lesen`, rien d'affiché ; hors viewAs inchangé.
- `KopfZeile.jsx` : prop `nurLesen` (défaut false), lecture passée par la garde.
- Banc `ma-kopfzeile-viewas.test.jsx` : 3 cas, EXIT 0 ; base ed3ae15da2 EXIT 1 ;
  mutants (garde lecture retirée / garde affichage retirée) EXIT 1 tous deux.
- RESTE : App.jsx 19795 `<MaCab.KopfZeile/>` → `<MaCab.KopfZeile nurLesen={nurLesen}/>`
  (jeton demandé à B ; tant qu'il n'est pas posé, le défaut PROD subsiste).
- 08.11 · après fusion 773e16f301 : banc EXIT 0, mutant garde lecture EXIT 1. App.jsx:19795 inchangée (jeton toujours en attente).
