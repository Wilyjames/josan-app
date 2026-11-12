# RAPPORT M1.ba-15 · T51 · W3 (12.11.2026)

Branche `m1/t51-w3-1112`, depuis la prod @41e9dfc9f7. Plan : `docs/T51-W3-PLAN.md` (branche `m1/t51-nachtrag-1112`).
Feu vert d'A : …okl6. Aucune migration.

## Fichiers
| Fichier | Geste |
|---|---|
| `src/modules/projekte/trackerStatus.js` | NEUF, pur. Statuts app → mots du tableur, registre, Übersicht je Los, filtres, `mengeGenehmigtVon`, `mengenGenehmigtAnwenden` |
| `src/modules/projekte/components/TrackerRegister.jsx` | NEUF. Registre en lecture seule |
| `src/modules/projekte/components/ProjekteBereich.jsx` | 2 lignes modifiées, 0 ajoutée : l'import (l.36) et le montage sous l'interrupteur (l.1072) |
| `src/modules/projekte/lvLose.js` | 2 lignes modifiées : l'import (l.26) et la l.111 (E4) |
| `src/modules/projekte/repository.js` | 6 lignes modifiées, 0 ajoutée : `nachtragStatus(…, { mengenGenehmigt })` |
| `src/modules/projekte/__tests__/t51-w3-*.test.*` (4), `fixtures/t51-w3-register.js` | NEUFS |
| `docs/schalter/projekte-nachtrag-tracker.md` | NEUF : fiche de l'interrupteur |

## Écarts déclarés
1. Registre **au-dessus** des cartes, en lecture seule, et non « à la place » (plan §2). Les gestes restent sur les cartes, une seule porte par geste. La saisie de la Menge genehmigt attend la FAUTE (3).
2. Garde AUS **au montage** (ProjekteBereich), pas dans le composant. Avec la garde dans le composant, il rendait `null` hors ligne, et `audit-schirm-rendu ⑨` (liste des écrans muets, hors de mon périmètre) rougissait. Le composant peint toujours ; `an={false}` → rien.
3. `src/lib/befehle.metier.js:214/254-256` : FAUTE à A.chef-lib (patch du plan §3.3). En attendant, une Menge absente compte comme la Menge demandée (E4).
4. Fixture nommée `t51-w3-register.js` (et non `t51-vier-lose.js`), pour éviter les add/add avec les autres wagons.
5. La clé de l'interrupteur vit dans `trackerStatus.js`, parce que W1 n'est pas en prod.
6. E5 (le max import/app, `lvLose.js:135`) est inchangé et laissé à W6. Le brutto n'apparaît qu'avec `projekt.mwstSatz` : aucun 19 % n'est inventé.
7. La fiche de l'interrupteur est hors de `src/modules/projekte` : la règle « une fiche par interrupteur » l'exige.

## Bancs
- W3, 4 fichiers, 27 tests. **Rouge** sur la prod @41e9dfc9f7 (worktree jetable, sans stash) :
  - sans trackerStatus.js : 4 fichiers en échec (module absent) ;
  - avec trackerStatus.js et TrackerRegister, mais lvLose, repository et ProjekteBereich de la prod : 5 rouges (B-POS-011, E5, la porte ×2, le montage). Les bancs « identique à aujourd'hui » y sont verts.
  - **Vert** sur la branche : 27/27.
- Non-régression **sous le lanceur-piège**, 229 fichiers trouvés par grep projekte + lauf4 kontrollen/liens/leser-anker + design.klassen + audit-schirm-rendu. Un seul fichier atteint un navigateur (scanner transitif) : `rev-papierkorb-1111/papierkorb-revue-browser`, écarté. Résultat sur 228 fichiers : 3477 verts, 7 expected fail, **1 rouge : `lauf4/sceaux-morts ②`, connu de la prod** (pas de moi). **Tentatives sortantes : 0.**
- eslint `src/modules/projekte` : propre.

## POINT D'ARRÊT
W3 codé, bancs verts, commité et poussé. Reste : la FAUTE à A.chef-lib (envoyée sur le bus), puis la saisie de la Menge genehmigt à l'écran (un petit wagon, une fois la commande prête).

## CORRECTIF · règle des fichiers T51 (M1, 12.11 10:35Z)
- `tracker.js` est devenu `trackerStatus.js` (git mv), avec les imports mis à jour. `tracker.js` reste celui de ba-14 (identique à m1/t51-w2calc-1112).
- J'ai fusionné m1/t51-w2-1112 (W2, W6, w2calc), puis m1/t51-w1-1112. La fiche de l'interrupteur porte maintenant les sections W1 et W3.
- ProjekteBereich.jsx : W1 importe déjà `NACHTRAG_TRACKER_SCHALTER` (l.25, depuis einsatzProjekt.js). J'ai retiré mon import de la l.36 (déclaration en double). Le banc vérifie qu'il n'y a qu'un import et que la clé est la même que celle de W1.
- Bancs W1, W2calc, W6 et W3 : 15 fichiers, 167/167 verts.
- Voisins sous le piège : 241 fichiers, 3622 verts, 3 rouges, tentatives sortantes 0. Aucun de ces rouges n'est de W3 :
  - `lauf4/sceaux-morts ②` : rouge de la prod ;
  - `audit-schirm-rendu ⑨` : hérité de W1, rouge sur m1/t51-w1-1112 seule (EinsatzProjektChip et ProjektFacette rendent `null` hors ligne) ;
  - `lauf4/leser-anker-poser ⑬` : hérité, rouge sur m1/t51-w1-1112 et sur m1/t51-w2-1112 seules (le compte des data-anker a bougé, l'artefact n'a pas été régénéré).

## Décisions du propriétaire E2/E4/E11/E16 (définitives, relayées par M1 à 10:58Z) — contrôle de trackerStatus.js
- E4 (accordée ≠ demandée, l'accordée alimente le LV) : conforme. `positionen[].mengeGenehmigt` est lue par lvLose.js:111 ; clé absente = la Menge demandée.
- E11 (date de la demande figée à la génération du PDF) : **corrigé**. Le registre lisait `eingereichtTs` et `genehmigtTs`, deux champs que l'app n'écrit pas : la colonne restait vide. Ordre de lecture désormais :
  1. `antragDatum`, figée par W5 (ntAntrag.js) ;
  2. sinon, le premier passage à eingereicht dans le verlauf ;
  3. sinon, vide, jamais la date du jour.
  « genehmigt am » = le premier passage à genehmigt. Nouveau banc E11 (28/28).
- E16 (groupe « ohne Los » visible) : conforme. « Le Los est obligatoire à la création » ne relève pas de W3 : la création est `nachtragAnlegen` (repository.js:657) et l'écran, ou W5. Refuser une création sans Los RETIRE un geste, donc il faut un interrupteur AUS. Je ne l'ai pas fait : c'est signalé à M1.
- E2 (un LN compte au paiement ; « validé, pas payé » = RE offen) : rien dans trackerStatus.js (pas de statut de LN). C'est le domaine de W2 (tracker.js, LN_STATUS de ba-14).

## E16 · Los obligatoire à la création (attribué par M1 à 11:00Z)
- Nouveau dans `trackerStatus.js` : `losPflicht(entwurf, lose)`, avec `LOS_PFLICHT_TEXT` et `LOS_PFLICHT_OHNE_LOSE`. Nouveau composant : `components/TrackerLosWahl.jsx`.
- `ProjekteBereich.jsx` : 5 lignes complétées, 0 ajoutée : l'import (l.36), le choix du Los sous AN (l.1041), puis le bouton, le refus et `ref: lv:<losId>` (l.1053-1056).
- Le dépôt (`nachtragErfassen`) n'est pas touché. W5 (ba-01) n'a pas de formulaire de création, il n'a que des portes de dépôt : un seul auteur par fichier, donc pas de conflit. Je l'ai prévenu que `losPflicht` existe.
- Banc `t51-w3-los-pflicht` (7 tests) : rouge sur @cdd560a8b9 (4 tests sur 7), vert après. Total W3 : 35/35.

## E4 · la saisie de la Menge genehmigt (OUI de M1 à 11:12Z), et fusions
- J'ai fusionné a/t51-w3-lib-1112 @c65dc9246e (FAUTE posée par A.chef-lib) et m1/t51-w2-1112 @cae1a5e44f. Dans la fiche T51, il ne reste qu'une section W3.
- Nouveau : `trackerStatus.js` `mengenFuerEntscheid(n, entwurf)` et `betragGenehmigtVorschau(n, mengen)` ; composant `components/TrackerMengeGenehmigt.jsx`.
- `ProjekteBereich.jsx` : 7 lignes complétées, 0 ajoutée :
  - l.35 : la commande importée sous l'alias `befehlNachtragEinreichen` ; l.360 en tire `nachtragEinreichen` (AUS = la commande telle quelle). Ainsi l'appel de la l.407 reste mot pour mot, comme l'exige le banc audit-1011-m4 ③, auquel je ne touche pas ;
  - l.36 : import ;
  - l.182 : état ;
  - l.360 : calcul, et refus avant la boîte ;
  - l.407 : appel, inchangé mot pour mot ;
  - l.410 : remise à zéro ;
  - l.1115 : montage sous AN, seulement pour un Nachtrag à positions. Le bloc peint toujours, pour que audit-schirm-rendu ⑨ ne compte pas d'écran muet de plus.
- `repository.js:28` n'est pas touchée : c'est le conflit avec W5, que ba-01 résout.
- Banc `t51-w3-menge-saisie` (5 tests) : rouge sur @4a3c363f29 (③ le montage), vert après. Le ④ va de bout en bout, sans mock : la commande src/lib pose 400/0, le LV donne 2400 sous AN et 2500 sous AUS.
- Point ouvert : la boîte « Bist du sicher? » affiche encore `euro(n.betrag)`, le montant demandé. Le toast de la commande dit le montant accordé (Σ). Je n'ai pas changé ce texte : il est partagé par les pas genehmigt, abgelehnt, abgerechnet et storniert.
- Sous le piège, N=0 : 261 fichiers, 3712 verts, tentatives sortantes 0. Il reste 2 rouges, aucun de W3 :
  - lauf4/liens ⑦ : 7 lignes, toutes dans `LvLosePanel.jsx:158` (W2, ba-04) ; le registre est à régénérer par scripts/v10/lauf4/liens.mjs ;
  - sceaux-morts ② : rouge de la prod.

## POINT D'ARRÊT (12.11, 11:53Z) — W3 FINI (M1, 11:52Z)
- Tête livrée : @408abb51e7, puis ce commit de rapport.
- W3 comprend :
  - le registre ;
  - la table des statuts (trackerStatus.js) ;
  - E4 (lecture sous AN, saisie et boîte au montant accordé) ;
  - E11 (date de la demande figée) ;
  - E16 (Los obligatoire sous AN) ;
  - Wortlaut 459 (JosanWahl).
- La FAUTE src/lib est posée (a/t51-w3-lib-1112 @c65dc9246e), fusionnée ici.
- Rouges restants, pas de W3 :
  - TrackerParameter.jsx (459, datumfeld) chez ba-04 ;
  - n91 de tracker.js, réglé par ba-14 @6cf108a076 ;
  - sceaux-morts ②, rouge de la prod.
- Le « 1 en retard » sur train-ecrans-5 est le hotfix de l'icône (@5c0d490e0d), qui ne touche pas src/.
- Disponible pour ba-04.
