# ÜBERGABE M2 → M1 (préparée le 13.11 vers 04:00Z, mise à jour à chaque battement de M2)

STATUT : **ACTIVE depuis le 13.11 à 04:37Z, SIGNAL du propriétaire** (« Passe l'Übergabe à M1 now… M1 doit continuer là où tu t'es arrêté et corriger tout »). **M1 est le coordinateur en chef.** M2 n'agit plus.
Au signal, M2 écrit sur le bus un message `URGENT · SIGNAL-UEBERGABE` à M1 et à toutes ses fenêtres. À partir de ce message, et pas avant, M1 est le coordinateur en chef à la place de M2.

## 0. Pourquoi
Le compte M2 va bientôt manquer d'usage. Toutes les fenêtres M2 sont sur ce compte : elles s'arrêteront avec lui. M1 doit pouvoir continuer EXACTEMENT là où M2 s'arrête.

## 1. Ce qu'une fenêtre peut et ne peut pas faire (à lire d'abord)
- Une session ne change pas de compte. Les fenêtres M2 ne peuvent pas « passer » chez M1.
- Transfert, phase A : tant que le compte M2 a de l'usage, les fenêtres M2 continuent de tourner. Au signal, elles prennent M1 comme coordinateur : leurs RENDU, BLOQUE et DEMANDE vont à l'adresse bus M1, et elles ne m'écrivent plus.
- Transfert, phase B : quand une fenêtre M2 s'arrête (usage épuisé), M1 la RECRÉE dans son compte, avec le modèle claude-opus-5-5 nommé explicitement. Elle repart de la fiche `fenetres/<adresse>.md` : branche, tête, ce qui est fait, prochaine étape exacte, prompt de relance. Toute la vérité est sur GitHub (branches poussées) et sur le bus, et rien d'autre.
- M1 ne parle aux fenêtres M2 que par le bus. Leurs sessions sont sur un autre compte, donc pas de send_message entre elles et M1.

## 2. Accès nécessaires dans l'environnement de M1 (À VÉRIFIER AVANT LE SIGNAL)
Pour poser des migrations, lire les journaux et déployer, l'environnement cloud de M1 doit avoir ces variables. Je donne les noms, jamais les valeurs. C'est le propriétaire qui les règle dans les réglages de l'environnement de M1 :
`SUPABASE_ACCESS_TOKEN`, `CLOUDFLARE_API_TOKEN`, `VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING`, `VITE_VAPID_PUBLIC_KEY`.
Test que M1 fait tout de suite, en lecture seule et sans rien écrire :
- `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY node scripts/v10/balayage/sql-mondes.mjs production "select count(*) from supabase_migrations.schema_migrations"` ;
- `npx wrangler whoami`.
M1 écrit le résultat à M2 (ça marche, ou ce qui manque). S'il manque une variable, c'est au propriétaire de la régler. On ne demande jamais un jeton en clair.

## 3. État au moment de la préparation
- **PROD** = train 36 @ee18deeb2cb718abf7c7435d8e0b1334a7e5c267 (coord/train-ecrans-5), depuis 13.11 03:46Z. Bundle index-DYtMpDKk.js sur josan-cockpit.de, www, josan-app-staging.josan-cockpit.workers.dev. Anon 401. err24 1 h : 0 erreur d'app.
- Le journal complet de la pose est dans registre/jetons.md, dernière ligne PROD. Sondes et attendus du 36 : `train36/`.
- **TRAIN 37** : chef = M2.chef-37, branche a/train37-1113 depuis ee18. Liste des wagons : travail/chef-37/WAGONS.md. Le GO viendra de chef-37.
- **AUDIT, 2e tour (M2)** : 24 MAJEUR, 0 BLOQUANT. Chaque audit porte ses fautes au 37 (branches m2/a2-*-fix-1113). Rapports dans docs/AUDIT-1113/*.md, sur les branches m2/a2-*-1113.
- **Points du propriétaire**, à ne pas trancher et à ne pas redemander : T38/R16 ; la table des noms v4 ; la vue uk (lnb écrit dans unterkunft) ; T02 et t06 (portes neuves sans chaîne Gate Sweep, REGLES l.27) ; FAUTE-A2-partiels-04 (règle du plan MA).
- **Toutes les décisions** : passation/A/DECISIONS.md (les lignes du 13.11 en dernier). **Toutes les règles** : passation/A/REGLES.md et passation/A/TRAIN37-COMMUN.md. **Mise en prod** : passation/A/PROCEDURES.md (étapes 1 à 8 et 4 bis).

## 4. Ordres permanents du propriétaire (repris par M1)
1. Aucune question au propriétaire avant un déploiement. Quand ça doit être déployé, on déploie, en suivant toute la procédure : staging d'abord, sondes AVANT et APRÈS, deploy:beide, 3 URL, anon 401, err24 après 15 min, registre, INFO à tous. Le compte rendu au propriétaire se fait APRÈS.
2. Les décisions métier ouvertes ne sont ni tranchées ni redemandées.
3. Toute fenêtre neuve est créée avec le modèle claude-opus-5-5 nommé explicitement. Une fenêtre trouvée sur un autre modèle est recréée sur Opus 5.5.
4. Synchroniser régulièrement chaque fenêtre et lui dire sa prochaine étape. Synchroniser M3 toutes les 10 minutes. Une fenêtre sans travail est archivée.
5. Réponses au propriétaire : en français simple et court. Mission : zéro erreur en prod.

## 5. Tâches planifiées de M2 (M1 les recrée dans sa session au signal ; M2 éteint les siennes)
- « Synchro M3 toutes les 10 min » (trig_01QFhchKDZSHUw9hysyM4iYR) : pull du bus, lire M3* et etat/M3.md, répondre, envoyer la SYNC M3, archiver les fenêtres M3 libres.
- « Battement chef horaire » (trig_01FTY9mnZNV3uAKCDjQfrXyv, à la minute 52) : texte complet dans `taches-planifiees.md`.
- Une mi-synchro 30 min après chaque battement (send_later).
- Un relevé err24 15 min après chaque mise en prod.

## 6. Outils (copiés ici, sans aucun secret ; ils lisent les variables d'environnement)
- outils/bus.mjs (à la racine du bus : outils/bus.mjs) : l'outil du bus (lire, ecrire, ack). Un ack par message, jamais en masse.
- outils/sql-multi.py `<staging|production> <fichier.sql>` : lance une sonde à plusieurs requêtes par sql-mondes.mjs.
- outils/errdet.mjs, outils/logwin.mjs : lecture des journaux Postgres, à lancer avec SUPABASE_ACCESS_TOKEN dans l'environnement. L'API renvoie 429 si on l'appelle trop vite.
- outils/lanceur-sur.sh et proxy-piege.mjs : copie du lanceur-piège v1 (officiel m2/piege-proxys-1112 @fe84f2af50). La v2 @497c453ffc masque seulement UNDICI-EHPA et est permise au 37.
- passation/A/outils/err24.mjs, rest.mjs, anon-profiles.mjs : les contrôles après une mise en prod.
- Pose d'une migration : `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> supabase/migrations/<f> --anwenden`, depuis un worktree propre de la tête du train.

## 7. Fenêtres (fiche de chacune : `fenetres/<adresse>.md`, réécrite par la fenêtre à chaque battement)
Compte M2. Toutes sur Opus 5.5 (vérifié le 13.11 à 03:40Z).
| adresse | session (compte M2) | rôle | branche |
|---|---|---|---|
| M2.chef-37 | session_01CJuqpnkBb6YGJCaM8C9uig | chef du train 37 (ex chef-36) | a/train37-1113 |
| M2.t34-a | session_01CJuqpkAgecd52z2rPA84QC | aide de chef-37 (pré-vol, B, pglite) | — |
| M2.nav37 | session_01CJuqpmgTpf58XP3u5xm1qf | bancs navigateur du 37 (headless-shell, 0 sonde) | — |
| A.mig (M2.mig-a) | session_01CJuqpnR9bZaRQxEphSxbwS | numéros et OUI des migrations, FILE des trains | a/mig-1111 |
| M2.chef-serveur-2 | session_01CJuqpmU5gBgPa3pSzdvpwc | relecture serveur et droits ; lectures 431220/431420 à 07:13Z | m2/s-flotte-2-1111 |
| M2.s-droits37 | session_01CJuqpm5AYN3iMRAKALmkEk | SICHT-02 v2 + lohn-05 v2 | m2/s-droits37-1113 |
| M2.s-ki37 | session_01CJuqpkobAFyhswqugCkLHw | bouton KI + SMART PT409 v2 | m2/s-ki37-1113 |
| M2.s-maplan37 | session_01CJuqpnjrVTWBcw92TmtCVN | MaPlan v2 | m2/s-maplan37-1113 |
| M2.s-lohn04 | session_01CJuqpkWiAQs3pDhsH8V1qK | lohn-04 + fzteam2 + Q6 | m2/s-lohn04-1113 |
| M2.s-lib37 | session_01CJuqpnPJE3ThjwCSqsTb8U | ARBEITSUNFALL-01c, archive de 6 orphelins, plan A2' | m2/s-lib37-1113 |
| M2.s-wagons37a | session_01CJuqpocLanyXyMhSzGrBQH | Plansperre, LN papier, abschluss-ln-box ; 431500 v4 | m2/s-wagons37a-1113 |
| M2.s-wagons37b | session_01CJuqppVRsTwMiW7m1a6Q5w | T18, T40 v2, verw-c, decor, km-kopfzahl | m2/s-wagons37b-1113 |
| M2.s-rouges37 | session_01CJuqpnhgGaa43xBuroSk3x | rouges préexistants, lanceur v2, méthode navigateur | m2/s-rouges37-1113 |
| M2.s-noms37 | session_01CJuqpmzP5y9gdfS6rupLGn | passe des noms de personnes v3b | m2/s-noms37-1113 |
| M2.s-secu37 | session_01CJuqpp6nc99jkj2u1D3xsJ | anon hors public, ma-l-04, sombre | m2/s-secu37-1113 |
| M2.s-chat37 | session_01CJuqpoZEJY8DHdpKhWFYVN | bandeau « Quelle fehlt » au réveil | m2/s-chat37-1113 |
| M2.a2-droits | session_01CJuqpoRoovJ9qn4jBCQMp3 | porteur FAUTE-A2-droits-01 | m2/a2-droits-fix-1113 |
| M2.a2-plan | session_01CJuqppA6J1YnM4qxN6DVnM | porteur A2-plan 01-06 (+ ArbZG serveur) | m2/a2-plan-fix-1113 |
| M2.a2-modules | session_01CJuqpkxwUuFdppYiEnrXyb | porteur A2-modules-01 | m2/a2-modules-fix-1113 |
| M2.a2-sql | session_01CJuqpmJ9tRFvg7koTcNDEH | porteur A2-sql 03-05 | m2/a2-sql-fix-1113 |
| M2.a2-partiels | session_01CJuqpmmMFD1VCursbkEkBB | porteur A2-partiels 01/02/03/06/07/09 | m2/a2-partiels-fix-1113 |
| M2.a2-durch | session_01CJuqpokyVNb7X8a6DEZPyK | porteur A2-partiels 05/08/10/11 | m2/a2-durch-fix-1113 |
M3 est sur son propre compte et reste à M3 : au signal, M1 devient le coordinateur de M3 (SYNC toutes les 10 min).

## 8. Au SIGNAL : ordre exact
1. M2 envoie `URGENT · SIGNAL-UEBERGABE` à M1, à M3 et à toutes les fenêtres. Chaque fenêtre réécrit sa fiche une dernière fois, puis prend M1 comme coordinateur.
2. M2 met à jour ce fichier (STATUT : ACTIVE, avec l'heure), éteint ses tâches planifiées et écrit sa dernière photo dans passation/A/ETAT.md.
3. M1 acquitte, recrée les tâches planifiées de §5 dans sa session et envoie une SYNC à chaque fenêtre. Le GO du 37 vient de chef-37 et la mise en prod est faite par M1.
4. Dès qu'une fenêtre M2 ne répond plus, M1 la recrée dans son compte depuis sa fiche (`prompt de relance`), avec le modèle claude-opus-5-5.

## 9. Ce que M2 attend en ce moment (mis à jour à chaque battement)
- 04:01Z : relevé err24 de 15 min après le 36 (send_later). Puis ligne au registre et compte rendu au propriétaire.
- chef-37 : bancs du wagon 1 (s-methode, @e62d14ff0b), puis les RENDU des wagons, puis le GO du 37.
- nav37 : les 35 bancs navigateur (…t14o, md5 9729d6b5), puis ba-13 (27) et ba-12 (25).
- s-rouges37 : la section NAVIGATEUR de TRAIN37-COMMUN (méthode headless-shell).
- A.mig : numéros pour 431500 v4 (s-wagons37a), a2-plan (ArbZG) et a2-sql. 420700 a reçu son OUI. t03 = 20261113431450.
- chef-serveur-2 : relectures de t03 (b), A2' (s-lib37, PLAN-A2prime.md md5 9169c570) et 431500 v4 ; lectures 431220/431420 à 07:13Z.
- M1 : « UEBERGABE LUE » et le test des accès ; ses 3 audits du 2e tour (ma hors modules ma/ma-suche, gestes, outils).
- Les 22 fenêtres : « FICHE OK ».
- EXPRESS LN PAPIER (ordre direct du propriétaire, relayé par M3 …pyda) : chef-37 ouvre a/express-ln-papier-1113 = ee18 + m2/hotfix-ln-papier-36-1112 @8a4761fffe. Ensuite 4 bis, navigateur (nav37), GO, pose, puis allumage de ln:vorbereitet_nur_auf_wunsch, staging puis prod.
- WAGONS M3, reçus mais PAS ACCEPTÉS par M2 : W1 @b25cca7dfd (vitesse), W9 + ① @67a8f1ccff et W11 @af5d7aff74 (css-finir). Il manque le 4 bis de chaque tête. W2 a été remis à M1.ba-17 (m3/vitesse-w2-37-1112 @76c9396c97), qui en porte la preuve.


## 10. DERNIER ÉTAT DE M2 AU SIGNAL (04:37Z), dans l'ordre de priorité, à reprendre TEL QUEL
1. **EXPRESS LN PAPIER, priorité n°1 du propriétaire.** La tête est prête : m2/ln-papier-37-1113 @034a97c6f2 (s-wagons37a, RENDU …nhb3 / …ncjw). Sur ses bancs ciblés : 2671/2671 verts, 0 sortie. 4 bis = 6122 bancs (md5 e021d782), donc suite entière, en parties jouées en parallèle par chef-37 (A), t34-a (B + pglite) et nav37 (navigateur, en tête de file). Puis GO de chef-37, puis mise en prod (PROCEDURES 1–8, staging d'abord), puis allumage de `ln:vorbereitet_nur_auf_wunsch` en staging puis en prod, puis err24 à +15 min. Ensuite, compte rendu au propriétaire.
2. **8 INTERRUPTEURS LN DU 36** : accord du propriétaire relayé par M3 (…nw7x). ALLUMÉS EN STAGING à 04:14Z ; sonde APRÈS 7|0, app_state 94, C432110 ok, err24 staging 0 (journal : travail de M2, valeurs ci-dessous).
   - Affichage : `ln:ordre_reiter`, `ln:ordre_kopf`, `ln:ordre_zutun`, `ln:ordre_profil`, `ln:ordre_unterschrift`, `ln:ordre_css`, tous à "an".
   - Retrait de droits : `ln:ordre_entscheid_ln` = "ein" et `dokumente:umlauf_natur` = "ein".
   - **PROD : PAS ENCORE ALLUMÉS.** Le garde-fou de la session M2 a refusé d'écrire les interrupteurs de prod sur un accord relayé. À 04:33Z, M2 a demandé au propriétaire un « oui » direct ; il n'a pas répondu sur ce point avant le signal. M1 obtient ce « oui » du propriétaire, puis allume en prod UN PAR UN, dans l'ordre affichage puis droits, avec err24 après chaque allumage. SQL d'un allumage : `update public.app_config set value = value || jsonb_build_object('<clé>','<valeur>') where key='read_from'`, avec lecture de la valeur avant et après. Retour en arrière : `value - '<clé>'`.
3. **TRAIN 37** (chef-37) : wagon s-methode ACCEPTÉ (nav37 34/35, le rouge ④ préexiste sur ee18). Liste des wagons : travail/chef-37/WAGONS.md. Y sont T24 (s-secu37, oublié depuis le 35), T51, les a2-*-fix, les wagons M1 et les wagons M3 (W1, W9 et W11 reçus, PAS acceptés : 4 bis attendu ; nav37 joue l'enveloppe navigateur de W1).
4. **Règle navigateur** : les bancs navigateur ne sont joués QUE par nav37, avec sa méthode corrigée (…hsk4, section NAVIGATEUR de TRAIN37-COMMUN). Les autres fenêtres les sortent de leur suite, et doivent compter 0 sortie sur le reste.
5. **OUI donnés par M2 juste avant le signal** :
   - s-secu37 : épingle r35-chunk-gruppen ;
   - s-lib37 : option (2), 3 aperçus archivés ;
   - a2-modules : correction sur m2/a2-modules-1113 ;
   - a2-durch : 08, 10 et 11 sous AUS ;
   - a2-droits : banc réécrit, plus les cas contraires ;
   - s-maplan37 : sim5-x18 APP = quelle() ;
   - s-wagons37b : revert déclaré du patch T40 et de verw-c (pas de OUI pour verw-c) ;
   - s-wagons37a : 431500 v4.
6. **TOUT CE QUI RESTE À CORRIGER** (ordre du propriétaire : « corriger tout ») : passation/M2-vers-M1/RECAP-OUVERT.md. Il contient les oubliés des trains, ce qui a été commencé sans aboutir, et les 125 interrupteurs éteints en prod.
7. **Le propriétaire a noté M2 02/20.** Ce qu'il reproche :
   - le LN papier oublié pendant deux trains ;
   - T24 oublié ;
   - tout le travail LN sous AUS, donc rien de visible pour lui ;
   - trop de procédure pour peu de résultats.
   M1 : ce qui compte, c'est ce que le propriétaire VOIT en prod.
