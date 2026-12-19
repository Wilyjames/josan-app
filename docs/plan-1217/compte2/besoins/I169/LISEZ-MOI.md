# besoins/I169 — « Heute zuerst » : le reste (ligne 124) et le rouge architektur-16-1-2 (compte 2 → compte 1)

Branche `reprise/c2-seul-heute-zuerst-reste-1219`, commits COMPTE2. Base : tête `reprise/pose-1218-n-essai` f6a860c6f8, puis fusion
COMPTE2 de `reprise/c2-seul-i161g-1219c` 0f28f93f8d (sans conflit). Elle fusionne donc avec la tête ET avec i161g.

## ③ « Heute zuerst » hors suite, ligne 124 — PATCH (fichier du compte 1)
- **Constat (clé AUS, et clé AN sans patch)** : Dossiers non lus (ex. `echtStand({ qualis: null })`) et Schritte/Aufträge trouvés →
  « N eigene Schritte heute offen » au-dessus de « Nicht gelesen: Dossiers. ».
- **Le mot exact** : concept §10.2 l.768 « Eigene Aufgaben noch nicht vollständig geprüft » ; §10.7 : désactiver seulement les conclusions
  dépendantes (les étapes, « Nicht gelesen: … » et « Meine Aufgaben öffnen » restent).
- **Correctif** (posé dans la branche, sans effet tant que le patch n'est pas posé) : `schirmMitKopf(s)` dans
  `src/modules/v2/ansicht/mzRechte/rechteUngelesen.js`, sous la même clé `fix:v2_mz_rechte_ungelesen_1219`. AUS, lecture complète ou aucune
  étape → même objet (octet identique). Fiche `docs/schalter/fix-v2-mz-rechte-ungelesen-1219.md` complétée (ligne du tableau, Rückweg).
- **Patchs** (HeuteZuerst.jsx, `heute-zuerst-124/`) — UN des deux :
  - `01-02-hz-rechte-und-kopf.patch` : sur la tête nue, À LA PLACE de `I161g/heute-zuerst/01` (contient I161g/01 + la ligne 124) ;
  - `02-hz-kopf-nach-i161g-01.patch` : après `I161g/heute-zuerst/01`.
  `git apply --check` vérifié pour les deux cas. Ils changent la ligne 17 (import, ligne COMPTE2) et la ligne 124 (`schirmMitKopf(…)` autour
  de l'appel existant), 0 ligne ajoutée.
- **La garde `audit-10-4-suite`** (« la version du compte 1 reste entière ») : banc c2 (COMPTE2 4cf7d4cb31). Elle tolère déjà 2 lignes de
  base changées (« l'appel des verdicts et le calcul du schirm ») et n'en comptait qu'une (117). Avec le patch : 2 → **verte sans adaptation**
  (13/13 UTC + Berlin). Le « RÉSIDUEL C1 » d'I161g n'était donc pas bloqué par la garde.
- **Banc** : `src/__tests__/c2-i161g-1219/hz-echt-1219.test.jsx` — le test « RÉSIDUEL C1 » devient « ③ I169 » : avec `I169_STRENG=1`
  (arbre patché) il attend l'en-tête du concept, le reste du HTML identique à AUS ; sans, le résiduel. + un test pur de `schirmMitKopf`.
  Contre-épreuve : arbre patché sans `I169_STRENG` → ③ rouge (« Eigene Aufgaben noch nicht vollständig geprüft » reçu).

## ④ architektur-16-1-2 n°5 rouge (arête « propagation ») — banc périmé, CORRIGÉ
- **Cause** : course entre deux lots. C1 783ba0d491 (08:41, fusion ba1c92f1a1) déclare `gedaechtnis → propagation` pour
  `gedaechtnis/lesen/rechnungenEcht.js` ; C2 912973fd03 (08:48, reinheit-r25, fusion e33b62a2b4) déplace ce fichier dans
  `ansicht/rechnungen/` (écran, hors moteurs). Mesuré : `git grep propagation/` dans gedaechtnis → présent en e33b62a2b4^1, absent en e33b62a2b4.
- **Classe** : banc périmé (pas de défaut c2 : le déplacement est voulu par le banc gedaechtnis/reinheit ; pas de zone C1 interdite).
- **Correctif** : l'arête retirée de l'attendu (`architektur-16-1-2.test.js`) et de la ligne 5 du §1b (`docs/v2-1216/architektur/ARCHITEKTUR-16.md`).
  97/97 UTC + Berlin.

## BESOIN C1
1. Poser UN patch de `heute-zuerst-124/` (de préférence `01-02`, qui remplace `I161g/heute-zuerst/01`), puis allumer la clé avec echte_daten.
2. Valider la correction de ④ (deux fichiers du compte 1, modifiés directement : banc + doc §1b).
3. NON PROUVÉ sous le surveillant (rouges AVANT ce lot, sur l'arbre nu, le surveillant refuse une lecture de paie du banc lui-même) :
   `audit104/__tests__/audit-10-4.test.jsx` (LohnAusgleichHinweis.jsx, lohnKontoProfile.js) et
   `audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` (lohn.js). Non contourné.
