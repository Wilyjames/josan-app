# ABWAEGUNG-RANG · C2 (lot interne I19, 19.12.2026)

Branche `reprise/c2-abwaegung-rang-1219`, créée depuis `origin/reprise/c2-inverse-reel-1219` (221143c4ed) ; `origin/reprise/c2-relecture-1219` fusionnée (correctif paie ; 3 conflits : liste NACH de `vertretung-pglite.test.js` = union triée, déjà identique côté HEAD ; `fichenIndex.json` et `schalterManifest.json` régénérés par leur script).
Aucun appel `zielSuche` → `zielSucheHaus` touché (lot C2-ZIEL-HAUS).

## (a) ERREUR AUDIT-08 « abwaegung ↔ rang »

**Déjà là (non refait)** : C2-RELECTURE avait déjà aligné le critère ⑤ (montant connu avant complétude) dans `ziel/abwaegung.js` (banc `relecture-abwaegung-1219.test.js`).

**Ce qui restait** (mesuré sur 240 mondes tirés au hasard) :
- critère ④ : `rang` (varianten.js) ne compte que la réserve libre ; `abwaegen` regarde d'abord « übersteht die Störung ». Le concept 8.2 ④ demande les deux (« préserver la réserve … et éviter la rupture à la prochaine perturbation »). Écart : **53 mondes sur 240** (tous ceux où une variante Robust existe) ;
- égalité complète : `rang` départage par la signature des affectations, `abwaegen` par l'ordre de la liste (0 cas sur 240, corrigé par construction) ;
- le rang affiché dans « Ziel suchen · echter Plan » (InverseEcht) suivait l'ordre fixe Referenz, Sparsam, Robust, sans lien avec la pesée.

**Décision** : un seul comparateur, l'ordre complet du concept (`rang82`) : ① obligations ② engagements fermes ③ volume ④ « übersteht », puis réserve libre ⑤ montant connu, complétude, prix manquants ⑥ changements + dépendances ; égalité : signature (comme `rang`). « Kosten vor Reserve » échange seulement ④ et ⑤. Quand « übersteht » ne départage pas, `rang82` redonne **exactement** l'ordre de `rang` (prouvé). On garde « übersteht » dans ④ : sinon, sur l'exemple du ch. 09, le choix du décideur ne changerait plus rien.

**Ajouté (clé `concept:v2_abwaegung_rang_1219`, AUS, fiche `docs/schalter/concept-v2-abwaegung-rang-1219.md`, Empfehlung: an)** :
- `src/modules/v2/ziel/abwaegungRang.js` (pur) : `rang82`, `vergleichsForm`, `rangReihenfolge`, `abwaegenRang`, `abwaegenMitSchalter`. `rang`, `zielSuche`, `abwaegen` inchangés.
- `src/modules/v2/ansicht/rang/schalter.js` : lecture de la clé.
- `ansicht/choix/choixWelt.js` + `Choix.jsx` : `abwaegungTafel({ rang })` ; AUS = `abwaegen` comme avant.
- `ansicht/inverse/reelWelt.js` + `InverseEcht.jsx` : `zielEcht({ rang })` ; AN = variantes dans l'ordre de la pesée, « 1. », « 2. », « 3. » ; même ordre pour tous les profils (calculé avant le masquage des montants).

**Banc** `src/modules/v2/ziel/__tests__/abwaegung-rang-1219.test.jsx` (15 cas) :
- clé AUS : mêmes octets (moteur sur 240 mondes × 2 choix, `abwaegungTafel`, `zielEcht`, rendu Choix) ; `rang`, `zielSuche`, `abwaegen` inchangés ;
- clé AN : pesée = rang affiché = oracle indépendant sur 240 mondes, pour les deux choix ; = `rang` exactement sur les 164 mondes où « übersteht » ne départage pas ; ordre total antisymétrique ; InverseEcht numéroté dans l'ordre de la pesée ;
- exemple du concept (ch. 09) : Reserve vor Kosten → Robust, Sparsam (465 €), Referenz ; Kosten vor Reserve → Sparsam, Robust (545 €), Referenz ; Übungswelt 8.2 de l'écran Choix : même ordre dans la pesée et dans les lignes affichées.

Aucun moteur aktiviert modifié. Aucune migration.

## (b) Doublon « Strategie réelle »

Deux écrans : c2 `ansicht/inverse/reelWelt.js` `strategieReal` (InverseEcht, sous le Vergleich, GF seulement) et compte 1 `ansicht/zwilling/echt.js` `strategieEcht` (fenêtre P, commit d07f096c67, branches `reprise/p-*-1218`, clé `concept:v2_zwilling_echt_1218`).

**Banc** `src/modules/v2/ansicht/inverse/__tests__/doublon-strategie-1219.test.js` (11 cas ; copie verbatim de la partie Strategie de P dans `_zwillingEchtP.js`, contrôlée contre l'original dès qu'il est fusionné) : 4 mondes fictifs × 30/90 jours × chaque fonction, mêmes options.

**Verdict : même résultat.** Même base, même gain en Std. par option, mêmes dates, mêmes coûts, même « nicht gelesen » sans plan. Les deux appellent la même chaîne (`realZustand` sans juge → `strategieVergleich`). Seules différences, d'écran : c2 ajoute le texte d'hypothèse de délai et masque les montants hors chefin/master ; P permet de saisir un coût et n'est pas limitée à la Geschäftsführung.

**À garder : l'écran c2 (InverseEcht / `strategieReal`)**, parce que le concept 8.5 demande une vue « Geschäftsführung seulement » et que 8.1 limite les montants à qui les voit. Le calcul est de toute façon unique (`ziel/strategie.js`). Rien n'est supprimé.
BESOIN COMPTE 1 : ne pas allumer la carte Strategie de `V2Zwilling.jsx` (`f.id === "strategie"`) pour d'autres profils que chefin/master, ou la retirer au profit d'InverseEcht ; la saisie d'un coût (P) peut être reprise plus tard dans InverseEcht.

## Contrôles

- Bancs (chacun seul, `--maxWorkers=1`, UTC et Europe/Berlin) : abwaegung-rang-1219 15, doublon-strategie-1219 11, ecran-choix-1219 14, inverse-reel-1219 20, ziel/reinheit 21, relecture-abwaegung-1219 5, v2/keine-paie 280. `grep -E 'failed|skipped|:: *$'` vide.
- Aucune zone interdite §3, aucun fichier de paie ouvert, aucun fichier épinglé, pas de `<select>`, pas de px.
