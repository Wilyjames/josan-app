# SENS-ESSAI-N — conflits de sens nés de la fusion ESSAI-N-PLUS (lot interne I67, COORDINATION 2)

19.12.2026. Fenêtre C2-SENS-ESSAI-N (même fenêtre que C2-PAIE-JSX). Branche `reprise/c2-sens-essai-n-1219`, partie de
`origin/reprise/c2-essai-n-plus-1219` @ `7e0e41d19a`. Rapport d'origine : `docs/plan-1217/compte2/ESSAI-N-PLUS.md`.
Aucun fichier de paie ouvert. Aucun fichier épinglé touché. Aucune garde affaiblie. Aucune zone interdite touchée.

## §0bis — état des lieux (ce qui existe, sans rien refaire)
- (1) pilot-p3 : `pilot/p3Messung.js` (C2-PILOT-P3, `cc7e048099`) mesure 4 motifs. `pilot/pilot1218.js` (B, compte 1,
  `50749f54ae` « PILOT cohérence ») en a ajouté un 5e, `pilotErzeugtAkt`, dans `AUSSETZ_GRUENDE`.
- (2) pilot-1218 : la garde « seuls PilotBranche.jsx et branche.js importent le module » cherche le TEXTE `pilot1218`
  (git grep). `p3Messung.js` ne l'importe pas : il le nommait seulement dans un commentaire.
- (3) zeit.test et (4) architektur-16-1-2 : `zeit/neuBewertung168.js` (F29 C2-168-APPELANT, `9b3f90e410`) lit une clé
  (`src/lib/schalterKarte.js`) et `anschluss/neuberechnen.js`. Les deux gardes (« zeit pur, reste dans v2 » et §1b
  « un moteur n'importe de anschluss que fingerabdruck.js ») existaient AVANT F29.
  Dans le même banc architektur, une 2e cause : l'arête `ressourcen → personal` de F30 (`ressourcen/rueckkehr.js:25`,
  `personSchluessel`), déjà sur la pose n, n'était pas écrite au §1b.

## Les 4 conflits : qui a raison, et la correction

| # | conflit | qui a raison (concept, PRÊTs) | correction (branche c2, fichiers c2 seulement) | bancs UTC + Berlin |
|---|---|---|---|---|
| 1 | pilot-p3 : 5e motif de B | **B**. Concept 17.3 : 4 motifs de suspension. Concept 17.4 (l. 1342) : « le pilote ne crée aucune affectation, réservation ou communication ». Le 5e motif est fondé. Le PRÊT C2-PILOT-P3 promettait « rien n'est inventé » : le 5e motif doit donc être dit « nicht gemessen », et non 0 | `p3Messung.js` : `P3_FAELLE.pilotErzeugtAkt = []`, car aucun cas de recette ne mesure un acte créé PAR LE PILOTE (R33/R34 mesurent V2 AUS et les écritures du navigateur). Le banc `pilot-p3-1219` suit les 5 motifs, et un cas ⑥ nouveau impose les mêmes clés, dans le même ordre, que `AUSSETZ_GRUENDE` : un motif ajouté plus tard par B sera rouge tout de suite | pilot-p3-1219 **17/17** (avant 8/16) |
| 2 | pilot-1218 : importeurs | **la garde**, qui reste telle quelle. Il n'y a pas d'import, seulement un mot dans un commentaire | le commentaire de `p3Messung.js` ne cite plus le nom du fichier. Aucune liste élargie | pilot-1218 **16/16** (avant 15/16) |
| 3 | zeit.test : zeit doit rester pur | **la garde** (zeit est aktiviert ; la règle date d'avant F29) | `zeit/neuBewertung168.js` → **`neubewertung/neuBewertung168.js`** (dossier de LIAISON, hors des 14 moteurs), avec son banc `neubewertung/__tests__/neuberechnen-1219.test.js`. Seuls deux chemins d'import changent. `zeit/vertraege.js` (aktiviert) n'est pas touché : le banc de F29 vérifie son empreinte. `zeit/index.js` ne l'exportait pas : la sortie du moteur zeit ne change pas | zeit **33/33** (avant 32/33) ; neuberechnen-1219 **13/13** |
| 4 | architektur §1b | (a) **la garde** : corrigée par le déplacement (3). (b) **F30** : l'arête `ressourcen → personal` est légitime (une seule fonction pure de lecture, `personSchluessel`, et pas de cycle : personal n'importe pas ressourcen). La garde dit elle-même « une nouvelle arête oblige à mettre le document à jour » | §1b de `docs/v2-1216/architektur/ARCHITEKTUR-16.md` complété (arête F30 nommée ; `neubewertung/` est un pont, pas un moteur), et la table attendue du banc passe à `ressourcen: ["kern", "personal"]`. Aucun code de moteur modifié | architektur-16-1-2 **97/97** (avant 95/97) |

Fiche `docs/schalter/concept-v2-neuberechnen-1219.md` : les chemins suivent le déplacement. `docs/v2-1216/REGISTRE-LIVRAISON.md`
est régénéré par son script (`node scripts/v2-registre/registre.mjs`) : le module `neubewertung` apparaît, zeit a 9 fichiers.
Il ne faut aucune correction en zone interdite, ni dans un lot gardé par le compte 1 : `docs/plan-1217/compte2/besoins/sens-essai-n/`
ne contient pas de patch.

Bancs voisins relancés (UTC + Berlin) :
- verts : keine-paie 351/351, pilot-branche-1219 13/13, relecture-pilot-branche-1219 2/2, pilot-ecran-1219 21/21 et
  lot6-konvergenz-1218 10/10 ;
- encore rouges, et inchangés : pilot-173-174 et c2-fichen pruefen (n° 3 et 4 ci-dessous).

## Les autres rouges de l'essai : classés, PAS corrigés ici
Numéros du tableau d'ESSAI-N-PLUS.md. Le n° 6b (architektur, arête F30) est réglé ci-dessus, avec le conflit 4.

| n° | banc | catégorie | pourquoi | qui |
|---|---|---|---|---|
| 3 | `pilot/__tests__/pilot-173-174.test.js` (1/17) | **vrai défaut** | 4 fiches arrivées par ④⑤⑥⑦ (pilot-p3, neuberechnen, kontinuitaet-experte, zugang-c1) n'ont pas de clé dans `pilot/plan.js` SCHLUESSEL : le plan de déploiement par profil est incomplet | c2 (C2-ROUGES-POSE-N) |
| 4 | `scripts/c2-fichen/__tests__/pruefen.test.js` (1/7) | **vrai défaut** | 5 fiches incomplètes (« Rückweg : App identisch » ×4, « was in der Datenbank bleibt » ×1) : la règle des fiches n'est pas tenue | c2 (C2-ROUGES-POSE-N) |
| 7 | `anschluss/__tests__/sicht-1218.test.js` (1/17) | **compte 1** (et vrai défaut c2) | `ansicht/zwilling/echt.js` et `reel.js` (c2) lisent echt/lage hors de la porte unique `LAUF_LESER`. La liste vit dans `anschluss/sicht.js`, en zone du compte 1. Le c2 passe par la porte, ou le compte 1 les ajoute avec leur raison | c2 + BESOIN COMPTE 1 (V2-RACCORD) |
| 8 | `ansicht/__tests__/montages-c2-1219.test.jsx` (1/8) | **base à mettre à jour** | « ≤ 4 lignes changées » dans V2LageKopf est compté contre `9f927aafe1`. Les lignes en plus sont celles de V2-MZ lot C (compte 1), dans n. Vert sur integ seule | c2 : base = pose n, ou lignes du compte 1 comptées à part |
| 9 | `karte/__tests__/liste-karte-1219.test.jsx` (1/9) | **base à mettre à jour** | rendu Lage clé AUS comparé à un V2LageVoll « d'avant » qui ignore les ajouts de n. À refiger APRÈS revue du diff de rendu (il ne doit venir que de n) | c2 (C2-LISTE-KARTE) |
| 10 | `karte/__tests__/liste-karte-1219-chromium.test.js` (2/4) | **base à mettre à jour** | même cause que 9, dans Chromium | c2 (C2-LISTE-KARTE) |
| 11 | `warum/__tests__/warum-dossier-aus-1218.test.jsx` (3/4) | **base à mettre à jour** | empreinte sha256 du rendu AUS figée sur rouges-base (15915 octets) ; l'arbre fusionné en fait 15948 (ajouts de n et d'integ). À refiger après revue du diff | c2 (C2-ROUGES-BASE) |
| 12 | `chiffres-einsatz-1215.test.jsx` (1/20) | **base à mettre à jour** | `src/legacy/App.jsx` comparé à une base où le compte 1 ne l'avait pas encore changé | c2 (C2-ROUGES-BASE) |
| 13 | `v2/__tests__/paie-garde-graphe-1219.test.js` (1/5) | **base à mettre à jour** | contre `pose-1217-l`, un banc du compte 1 (`week-einsaetze-gemerkt.test.js`) importe `woche.js` ; contre pose n : 0 fautive. Passer la base à pose n. NE PAS exclure la chaîne (garde paie) | c2 (C2-PAIE-GARDE) |
| 14 | `ansicht/__tests__/zugang-1219.test.jsx` (1/7) | **base à mettre à jour** | `ansicht/stil.js` et `lage/stil.js` comparés à pose-1217-l ; changés depuis par la pose m (`76a0f941e5`) et la pose n | c2 (C2-ZUGANG) |
| 15 | `zugangc1/__tests__/zugang-c1-aus-1219.test.jsx` (1/4) | **base à mettre à jour** | empreintes AUS figées sur la pose m ; lageVoll a changé (ajouts de n, ②, ⑦). À refiger après revue du diff | c2 (C2-ZUGANG-C1) |
| 16 | `inverse/__tests__/inverse-reel-1219.test.jsx` (1/20) | **base à mettre à jour** | « V2Vergleich.jsx inchangé » : n et integ ont complété sa ligne d'imports (union, 0 ligne ajoutée) | c2 (C2-INVERSE-REEL) |
| 17 | `inverse/__tests__/doublon-strategie-1219.test.js` (1/11) | **vrai défaut** | la copie c2 de la partie Strategie de `zwilling/echt.js` a divergé : l'original a reçu `3482bb771c` (fix:v2_wochen_montag_1218) dans n, pas la copie. Ce n'est pas qu'une base ancienne : la copie garde l'ancien calcul | c2 (C2-INVERSE-REEL : reprendre la copie de n, avec banc d'égalité) |
| 18 | `ergebnis/__tests__/ergebnis-1218.test.jsx` (1/5) | **compte 1** | « aucun fichier hors ergebnis/ n'importe l'écran » compte aussi les `__tests__` ; 2 bancs c2 l'importent | BESOIN COMPTE 1 (P) : ignorer les `__tests__` ; sinon c2 : passer par V2Zwilling |

Totaux (14 lignes) : **base à mettre à jour 9** (8, 9, 10, 11, 12, 13, 14, 15, 16) · **vrai défaut 4** (3, 4, 17, et la part
c2 du 7) · **compte 1 2** (7, 18). Aucun ne touche la paie. Ceux qui ont une empreinte (9, 10, 11, 15) ne se refigent
qu'après relecture du diff de rendu.

## BESOIN COMPTE 1
- n° 7 : `anschluss/sicht.js` `LAUF_LESER` (V2-RACCORD). Ajouter `ansicht/zwilling/echt.js` et `reel.js` avec leur raison, ou
  confirmer que le c2 doit passer par la porte unique.
- n° 18 : `ergebnis-1218.test.jsx` (P). Ne pas compter les `__tests__` dans « aucun importeur hors ergebnis/ ».
- Aucun patch : les 4 conflits de sens se corrigent dans des fichiers du compte 2.
