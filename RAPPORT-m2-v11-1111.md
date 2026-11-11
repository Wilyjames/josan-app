# RAPPORT m2/v11-1111 — M2.v11, vérificateur des parcours 051–055 (postes n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (= base de la branche). Passage du 11.11, 03:50Z–04:15Z.

## Fait
- Lu en entier : CONSIGNE-PREUVES-1111, PROTOCOLE (§3, §5, §6, §7), AGENTS-1111 (§3, §4), les 5 rapports `docs/PARCOURS-1111/051…055.md`, les lignes de mes parcours dans groupe-1…7, REPRISE, train-30, TETES ; aucune des 35 décisions ne touche une faute de 051–055.
- 25 fautes listées. « Dite corrigée » cherchée par `git log --all --grep` puis `git merge-base --is-ancestor <hash> 2a8b95bc09` : 12 fautes ont un commit de correction, AUCUN n'est ancêtre du train 30.
- Les 22 bancs `.rouge` des parcours copiés SANS changement dans `src/__tests__/preuves-1111/` (seul le chemin de `_quelle.js` → `p055-_quelle.js`). Aucun banc neuf à écrire : chaque faute dite corrigée a son banc.
- Joués seuls sur la candidate : 22 codes nus 1, tous sur leurs assertions (aucune erreur de chargement).
- Rejoués seuls sur 9 branches de propriétaires (worktrees détachés hors dépôt) : les 12 fautes dites corrigées sont vertes (code 0) sur la branche qui porte leur correctif.
- Aucun fichier de l'app modifié. Aucune faute rouverte, donc aucun RENDU « FAUTE … ».

## Compte par parcours (train 30 @2a8b95bc09)

| parcours | fautes | dites corrigées | PROUVÉES | ROUVERTES | PAS DANS CE TRAIN | SANS BANC (banc écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 051 | 6 | 1 | 0 | 0 | 1 | 0 | 5 | 0 |
| 052 | 6 | 0 | 0 | 0 | 0 | 0 | 6 | 0 |
| 053 | 5 | 4 | 0 | 0 | 4 | 0 | 1 | 0 |
| 054 | 2 | 2 | 0 | 0 | 2 | 0 | 0 | 0 |
| 055 | 6 | 5 | 0 | 0 | 5 | 0 | 1 | 0 |
| **total** | **25** | **12** | **0** | **0** | **12** | **0** | **13** | **0** |

Pourquoi 0 PROUVÉE : la consigne veut le banc vert SUR L'ARBRE FONDU et le correctif ancêtre de la tête. Les 12 correctifs sont sur des branches pas encore fondues ; le vert sur la branche est noté, le verdict final se donne au train qui les porte.

## Les 12 « PAS DANS CE TRAIN » — où est le correctif, à rejouer à quel train

| faute | correctif | branche (tête jugée) | code nu sur la branche | dans l'assemblage du train 31 @8429f3f0c2 ? |
|---|---|---|---|---|
| P051-F5 (= P071-4) | 22f3608dd2 | a/rev-smart-1111 ; jouée sur a/u-app1-1111 @3d245b0d9c | 0 | oui |
| P053-1 porte | 70847ab99a | m1/c-kraft-1111 @70847ab99a | 0 | non |
| P053-1 écran | a409468211 | a/lot-k-paie-reste-1111 @8c24643b19 | 0 (banc d'écran du lot K, 7/7) ; banc du parcours 1 (la porte n'y est pas) | non |
| P053-2 (= P013-F2, P073-F4) | ed856919e9, 105160ba19 | a/corr-g3-divers-1111 @ab3622c046 | 0 | oui |
| P053-3 | b2ae3d9989 (+ ec249ca4c9) | a/rev-components-1111 @7ac855778d | 0 | voile oui, banc repris non |
| P053-5 | cd562af012 | a/lot-k-paie-reste-1111 @8c24643b19 | 0 | non |
| 054-1, 054-2 | 0db2e38adf | a/rev-components-1111 @7ac855778d | 0 (3/3) | non |
| P055-F2 | ad3cf8a341 | a/corr-verwaltung-1111 @d629466273 ; m1/r29b-1111 @7f6aa22c1f | 0 ; 0 | non |
| P055-F3, P055-F6 | 0d6154d056 | a/u-app1-1111 @3d245b0d9c | 0 ; 0 | non |
| P055-F4 | 3a9776d902 | m1/c-antraege-1111 @1a7c31dcf5 | 0 | non |
| P055-F5 | b38422ec7a (+ b95cab55c1) | m1/c-antraege-1111 @1a7c31dcf5 | 0 | non |

## Trois choses vues en prouvant (dites, pas corrigées)
1. **P053-1 tient sur deux branches** (porte chez M1.c-kraft, écran au lot K) : aucune branche ne porte les deux, le banc du parcours est rouge sur le lot K seul. Le verdict ne peut tomber qu'au train qui fond les DEUX.
2. **P051-F5 a été répartie comme ouverte** (M1.r16b → A.l-revue-d → A.l-revue-a, 03:47Z–03:56Z) alors que 22f3608dd2 (P071-4, même ligne `startTag.js`) la corrige déjà et est dans l'assemblage du train 31 : INFO envoyée à A.l-revue-a pour éviter une 2e correction (id dans la section Bus).
3. **P055-F1 (MAJEUR) n'est pas corrigée** : le « peut-être couverte par 9ac12b3fd2 » du relevé du groupe 6 est faux (banc rouge, 3 cas, sur a/u-app1-1111 @3d245b0d9c qui porte ce commit). Elle reste ouverte chez ses propriétaires (fonction `antraegeZuEntscheiden` : M1.c-antraege ; puis App.jsx : A.u-app1). Comptée « ouverte », pas « rouverte » : aucun commit ne l'a dite corrigée.

Tranché sans Wilfrid (PROTOCOLE §5) : une faute corrigée sous le numéro d'un doublon (P051-F5 = P071-4 ; P053-2 = P013-F2 = P073-F4) est comptée « dite corrigée », parce que c'est la même ligne de code et que le banc du parcours y passe au vert — par analogie avec la règle des relevés (« doublon corrigé de … »).

## Bancs joués (un par un, `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/<banc>`), codes nus

| banc | candidate 2a8b95bc09 | branche du correctif |
|---|---|---|
| p051-unbest-whatsapp-ohne-recht.rouge.test.jsx | 1 | — |
| p051-praesenz-bestaetigt-falscher-urheber.rouge.test.js | 1 | — |
| p051-krank-aus-durchfuehrung-still.rouge.test.js | 1 | — |
| p051-zwei-tabs-feststellung-ueberschrieben.rouge.test.js | 1 | — |
| p051-bestaetigt-zwei-nenner.rouge.test.js | 1 | 0 (a/u-app1-1111) |
| p051-grund-label-390.rouge.test.js | 1 | — |
| p052-1-buero-korrektur-von-bis.rouge.test.js | 1 | — |
| p052-2-praesenz-zukunft.rouge.test.js | 1 | — |
| p052-3-buero-rueckfrage-vor-dem-refus.rouge.test.js | 1 | — |
| p052-4-nachweis-grundlohn-zeile.rouge.test.js | 1 | — |
| p053-abzug-vorschlag-vor-monatsschluss.rouge.test.js | 1 | 0 (m1/c-kraft-1111) ; 1 (lot K seul) |
| p053-erinnern-ohne-schreibrecht.rouge.test.jsx | 1 | 0 (a/corr-g3-divers-1111) |
| p053-doppeltipp-frage-durchschlag.rouge.test.js | 1 | 0 (a/rev-components-1111) |
| p053-abzug-zweites-fenster-veraltet.rouge.test.jsx | 1 | — (1 sur m1/c-kraft-1111) |
| p053-abzug-bearbeiter-name.rouge.test.jsx | 1 | 0 (a/lot-k-paie-reste-1111) |
| p054-lupe-material-gesperrt.rouge.test.js | 1 | 0 (a/rev-components-1111) |
| p055-01-vorschuss-nicht-gezaehlt.rouge.test.js | 1 | 1 (a/u-app1-1111, m1/c-antraege-1111) |
| p055-02-urlaubskonto-jahr.rouge.test.js | 1 | 0 (a/corr-verwaltung-1111, m1/r29b-1111) |
| p055-03-monatswache-grund-umsonst.rouge.test.js | 1 | 0 (a/u-app1-1111) |
| p055-04-zwei-fenster-vorschuss.rouge.test.js | 1 | 0 (m1/c-antraege-1111) |
| p055-05-vorschuss-frage-papierkorb.rouge.test.js | 1 | 0 (m1/c-antraege-1111) |
| p055-06-telefon-krank-gilt-sofort.rouge.test.js | 1 | 0 (a/u-app1-1111) |
| (lot K) src/__tests__/parcours-053-1111/abzug-vorschlag-vor-monatsschluss-schirm.test.js | absent | 0 (a/lot-k-paie-reste-1111) |

Ces 22 bancs sont des rouges VOULUS sur cette branche : ils ne doivent pas entrer dans un train avant leurs correctifs (cette branche n'est pas un wagon).

## Bus
- Boîte M2.v11 lue à 03:52Z, 04:07Z, 04:09Z : vide (aucun message à acquitter).
- Envoyé : INFO à A.l-revue-a, id `20261111T040828Z-M2_v11-A_l-revue-a-gn81` (P051-F5 déjà corrigée par 22f3608dd2 — ne pas recorriger).
- Envoyé en fin de passage : INFO à M2.chef-preuves, sujet « COMPTE v11 train 30 » (tableau de compte + tête de la branche).

## POINT D'ARRÊT
**Passage train 30 fini, attend le train suivant.** Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), `git diff --name-only 2a8b95bc09 <tête>`, puis rejouer seuls les 12 bancs « PAS DANS CE TRAIN » (liste ci-dessus) : vert + correctif ancêtre → PROUVÉE ; correctif ancêtre et banc rouge → ROUVERTE, RENDU « FAUTE … » au propriétaire (AGENTS §4). Rejouer aussi p055-01 et les bancs de 051/052/P053-4 si leurs fichiers ont changé (une faute ouverte qui devient « dite corrigée » reçoit alors son verdict).
