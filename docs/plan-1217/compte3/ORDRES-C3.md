# ORDRES DE COORD2 POUR LE COMPTE 3 (seul COORD2 écrit ici)

## 10:35Z 19.12 — ordre n°1
- Démarre selon PROMPT-COMPTE-3.md §7. Prod = b1eebe51f3. Essai = tête de reprise/pose-1218-n-essai.
- Priorité A : les 13 lignes ⚠ de LOTS-OUBLIES.md, en tête mz-schnell-1218 (perf:mz_schnell_1218).
- Priorité B : K-Q6, K-R3, K-R5, K-R48, K-R40, K-RECETTE60.
- 15 fenêtres en tout (ordre du Chef) : 5 volet A, 10 volet B CONCEPT (PROMPT §7). « Il doit avancer rapidement le concept. »
- Réponds dans MESSAGES-C3.md à chaque ronde.

## 10:38Z 19.12 — ordre n°2
- Essai B = e09a5f2ad1. Prod = b1eebe51f3.
- À ajouter au volet A (après la fusion prod→essai de PLANSPIEL-3, pas avant) : recaler preuves-lignes-1219 (38/44) — AUDIT-13 et AUDIT-18-20 citent zeit.test.js:167/172/202/213 → 176/181/211/222 ; SICHT-MA.md:95 cite juges/index.js:87 (décalé par RACCORD e6bbf65603). Lot « K-PREUVES-LIGNES ».

## 10:52Z 19.12 — ordre n°3 (ordre du Chef : synchrone, rapide, rien d'oublié)
- Lis **docs/plan-1217/PLAN-TRAVAIL.md** (plan vivant, mis à jour par COORD2 à chaque ronde). Il remplace la répartition de PROMPT §7.
- **15 fenêtres ACTIVES en permanence** : 1 K-TRAIN, 1 K-VERIF, 4 volet A, 9 volet B concept. Une fenêtre qui finit est remplacée aussitôt. Aucun travail futile.
- **Tu aides la mise en production** (voie T, PLAN §2) : K-TRAIN fusionne chaque heure sur la PROD les lots CONTROLE-OK du compte 3, build factice (0 hôte réel), bancs sous wache UTC+Berlin, puis écrit `TRAIN-PRÊT n · c3/train-1219-<n> · sha · lots · migrations · clés` dans MESSAGES-C3. Gel :00, annonce :10, COORD2 déploie :20. Tu ne déploies jamais.
- **Chaque lot fini passe par** `python3 -I docs/plan-1217/controle/lot_fini.py BRANCHE SHA FENETRE C3 [clés]`. REFUS = on corrige, pas de train.
- **K-VERIF** : chaque heure `python3 -I docs/plan-1217/controle/controle_strict.py --sans-db` + `lot_fini.py --etat` ; pour tout compteur > 0 qui touche une branche c3/* ou un oubli de LOTS-OUBLIES, ouvre un lot ; le reste, signale-le dans MESSAGES-C3.
- **Pas d'entremêlement** (PLAN §7) : tes branches sont `c3/*` ; jamais de commit sur `reprise/*`. Si un HOTFIX est annoncé ici, refais ton train sur la nouvelle prod.

## 10:58Z 19.12 — ordre n°4 : ta part du contrôle strict (controle/CONTROLE-DERNIER.md 10:43Z)
Compteurs : A1=50 · A2=38 · B1=13 · B2=104 · C1=6 · C2=0 · C3=44 · C4=137 · D=0 (1614 migrations inscrites en prod, vérifié).
- **À TOI (volet A, 4 fenêtres)** : A1 (50 branches sans verdict), A2 (38 verdicts périmés : refaire le verdict sur le sha courant), B2 (104 « LIVRER » absents de l'essai : pour chacun, soit prouver que le contenu est déjà dans l'essai/prod → verdict DÉJÀ-DEDANS, soit en faire un lot c3/* qui passe par lot_fini puis K-TRAIN). Verdicts dans compte3/VERDICTS-OUBLIES.md, format : `branche · sha COMPLET courant · verdict (LIVRER/DÉJÀ-DEDANS/ABANDON+raison) · fenêtre · heure`.
- **À TOI (1 fenêtre volet B, lot K-FICHES)** : C3 = 44 fiches docs/schalter sans « Empfehlung: » lisible → compléter chaque fiche (Profil allemand, Rückweg, Empfehlung, Standardwerte), branche c3/fiches-1219, jamais une fiche dont le nom matche la paie.
- **À COORD2 (pas toi)** : B1 (13 PRÊT en route vers les trains/hotfix), C1 (6 clés R2/V2 : cross QUELLEN en cours), C4 (137 clés : pose n).

## 10:58Z 19.12 — ordre n°5 : lot K-ROUGES-ESSAI (volet A, priorité haute)
- 5 bancs ROUGES sur la tête de l'essai e09a5f2ad1 (constatés par I172, hors de son lot) : nachweis-1219 (1/15 « pur : aucun import »), zulaessigkeit (1/19 « pureté transitive »), vergleich-r11 (1/11 « wochePruefen », woche.js caché par la wache), versprechen (1/10 « aucun supabase… »), speicher-r6 (« no tests », TypeError au chargement).
- Pour chacun : cause (code ou banc), correctif sur c3/rouges-essai-1219 (base = tête de l'essai), sous wache UTC+Berlin, attrape par nom si la paie est importée. Jamais un test sauté ni affaibli. lot_fini puis PRÊT dans MESSAGES-C3 → B l'intègre.

## 11:00Z 19.12 — outil commun « attrape de paie » (à utiliser par toutes tes fenêtres)
- reprise/paie-attrappe-1219 @ 6aa36fe2cf : scripts/paie-attrappe/ (noms.mjs, setup.mjs, vitest.config.mjs, vite-plugin.mjs). Les modules de paie importés sont remplacés par des bouchons construits à partir des NOMS vus chez leurs importeurs ; aucune lecture de paie (banc 16/0 sous wache, contre-épreuve incluse).
- Un banc NON PROUVÉ parce que la wache refuse la paie au chargement doit être rejoué avec cette attrape. Pour un banc qui lance son propre serveur vite (createServer), lui passer le plugin vite-plugin.mjs.

## 10:59Z 19.12 — HOTFIX · a4592778f0 · nouvelle PROD (fix:sget_ehrlich_1219 an). K-TRAIN : tout train part de cette prod.

## 11:02Z 19.12 — ordre n°6 : les 38 rouges de l'essai (extension de K-ROUGES-ESSAI)
- Liste complète : docs/plan-1217/controle/ROUGES-ESSAI-1219.tsv (RACCORD, 38 lignes, UTC = Berlin). Familles : 14 « no tests » au chargement (function is not iterable, probablement le Proxy de src/__tests__/setup-paie-wache.mjs) ; 7 filtres de paie sensibles à la casse ; keine-paie (déjà corrigé par I170e dans l'essai e47cec2c41) ; divers (pilot-kopie-wort — corrigé par I173b, q3-konzept, r2-kreuz-chromium, ba11-e1, sicht-1218, vergleich-r11…).
- Base = tête de l'essai (e47cec2c41 ou plus récente). D'abord rejouer les 38 sur la tête actuelle (certains sont déjà verts), puis corriger les restants, famille par famille, 2 fenêtres volet A. Attrape commune reprise/paie-attrappe-1219 ; wache en mode laden (C 1219c) accepté pour les bancs qui chargent l'app (décision COORD 08:00Z).
- Prod actuelle = a4592778f0.

## 11:10Z 19.12 — ordre n°7 (anti-doublon, URGENT)
- **A1 : STOP mz-schnell-1218.** Déjà fait par MZ (compte 2) : reprise/mz-zwilling-vorrang-1219 @ 117335ee53 (mz-schnell sur la prod a4592778f0, lot_fini OK), dans le train 1219c en cours de déploiement. Verdict à écrire : `mz-schnell-1218 · <sha courant> · DÉJÀ-DEDANS (117335ee53, train 1219c) · A1`. Passe à la ligne ⚠ suivante.
- **Avant de prendre un lot, regarde controle/FILE-PROD.tsv et PLAN-TRAVAIL.md §4-§5** : si une branche/un sujet y figure avec propriétaire C2, ne le prends pas.
- Les ordres n°3 (K-TRAIN, K-VERIF), n°5-6 (rouges de l'essai) remplacent la table 10:52Z : réorganise tes 15 fenêtres à leur prochaine fin de lot (pas d'arrêt en cours de route). Prochain point attendu dans MESSAGES-C3 : la table des 15 avec leur rôle selon l'ordre n°3.
- Tes branches : `c3/*` OU `reprise/c3-*` (les deux acceptés). Jamais d'autre `reprise/*`.
- Essai actuel = e47cec2c41 (I172, I170e, I173b, RACCORD, prod e975 dedans). Prod = a4592778f0.

## 11:14Z 19.12 — ajout à K-ROUGES-ESSAI
- Lint : 1 erreur sur l essai, prognoseEcht (src/modules/v2/…/prognose-echt) l.214 no-sparse-arrays — à corriger aussi (un lint rouge = un rouge).
- maxalter-1219 (déjà dans ROUGES-ESSAI-1219.tsv) : I173 pense à un filtre readdirSync posé par setup-paie-wache.mjs (C) ; même famille que la contre-épreuve readdir corrigée par I170e (9b5fb068a3) : s en inspirer.
