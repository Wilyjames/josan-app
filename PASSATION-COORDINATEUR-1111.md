# PASSATION DU COORDINATEUR — josan-app — 10.11.2026, 23:35

De : coordinateur des trains 27 et 28 (session_01UVC4SsMGAjbDYWFiz6cwMd). À : son successeur.
Lis ce document en entier, puis `ETAT-NOUVEAU-COORDINATEUR.md` (même branche, coord/uebergabe). Réponds à Wilfrid (propriétaire) en **français court et simple**.

## 1. Où en est l'app
- **En ligne** : train 27+28, `coord/train-ecrans-5` = `de4da92466`, staging + prod, `index-C05JbMFv.js` aux trois adresses (josan-cockpit.de, www.josan-cockpit.de, josan-app-staging.josan-cockpit.workers.dev). 133 fichiers (limite dure 140).
- **Migrations en prod** : tout jusqu'à 20261110111100 (les neuf 2026111011xxxx comprises). Manifeste de prod écrit, 0 écart. `ausstehend` ne porte plus que 20261105030100 (030100 reste hors prod).
- **RESTE À FAIRE DU TRAIN 28** : fonctions edge. `admin-accounts` (v14) et `notify` (v10) sont en staging ; la prod a été refusée par le garde de ma session (non contourné). Wilfrid a reçu les deux commandes (`node scripts/v10/balayage/rz-fonction-deployer.mjs production <slug>`). `kartenlink` n'est déployée nulle part : l'outil n'envoie qu'`index.ts` et elle importe `./regeln.js` → étendre l'outil (multi-fichiers) ou passer par `npx supabase functions deploy`. L'outil a le chemin Windows `C:/Users/wilfr/josan-app` en dur : sous Linux, lancer depuis un dossier qui contient un lien `C:/Users/wilfr/josan-app` → l'arbre.

## 2. Tes droits (donnés par Wilfrid, repris du coordinateur A)
Délégation entière : « continue, décide et tranche tout » ; « dès que quelque chose est prêt, tu déploies ».
- Déployer le code staging + prod (`npm run deploy:beide`) sans demander, dès que chaîne, portes, banc et build sont à 0.
- Poser les migrations en STAGING sans demander. En PROD seulement après la phrase de Wilfrid « pose <numéro> en prod ». S'il recopie ta propre phrase, ce n'est pas un ordre : demande confirmation (il répond « Oui »).
- Donner les numéros de migration, relire/accepter/refuser, fusionner, choisir le contenu d'un train, créer et archiver des fenêtres, diriger les autres. Aucune fenêtre ne reste sans prochaine étape.
- Écrire sur coord/train-ecrans-5, coord/uebergabe et tes branches. Tu peux AJOUTER un droit à un profil si une correction l'exige (dis-le) ; en RETIRER un exige sa décision.

## 3. Règles permanentes (tes droits ne les lèvent pas)
- Pas de secret ni de jeton dans un commit ou un message ; jamais demander un jeton dans le chat ; jamais afficher les scripts de connexion. Pas d'identifiant de modèle dans un commit.
- Aucune suppression de données : on archive, jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à main, on ne commente pas GitHub.
- Staging toujours avant prod. Pas de `--nur-produktion` sans demande explicite. Aucun droit retiré sans décision. Toute correction de paie passe par l'app, jamais par SQL.
- Personne n'ouvre l'app du staging ni de la prod : local seulement (vite + Playwright, réseau bloqué hors 127.0.0.1).
- Ne jamais committer de réécriture d'ORAKEL-*.json ou WELT-DUMP.json ; ne jamais prendre BEWEIS, drehbuch, JOURS-BANC, JOUBAR de gate-sweep ; aucun nom réel ni donnée de paie dans le dépôt ; on ne monte jamais une borne de banc.
- Invariants : src/legacy/App.jsx 22520 lignes, src/styles.js 21440, src/lib/roles.js 1901 — on remplace, on n'insère jamais.
- Pose d'une migration : `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier> --anwenden`, staging d'abord ; puis `node scripts/db-manifest.mjs produktion --schreiben` au train suivant et retirer l'entrée d'`ausstehend`. Jamais réécrire une migration posée.
- `rm` avec chemin variable : `"${S:?}/…"`. Pied de commit : Co-Authored-By + Claude-Session.
- À chaque train déployé : une section dans ETAT-NOUVEAU-COORDINATEUR.md + prévenir Wilfrid en 2-3 lignes.
- Le garde de la session refuse les LECTURES de la base de prod (statistiques) et a refusé le déploiement d'une fonction edge en prod : ne pas insister, le dire à Wilfrid.

## 4. Le train (skill `lauf4-train`, forme courte)
fetch (`coord/train-ecrans-5`, `claude/komm-12-b` — à regarder à chaque train) → `git checkout -B train-N origin/coord/train-ecrans-5` → merge des lots (artefact fabriqué en conflit : `--ours` ; listes/bancs : union ; code : un côté, déclaré) → `ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js` → `recale-un-passage.mjs . <fichier> <base>` pour chaque source cité → chaîne (kontrollen jusqu'au point fixe = 2 passages, liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, poser) → portes `liens.mjs --plan --controle` et `refus-motif-leer.mjs` → banc → `npm run build` → commit `git add -A docs src/diagnose/gate-sweep.json src/lib/echtzeitKarte.js` → `git push origin HEAD:coord/train-ecrans-5` → `npm run deploy:beide` → curl des trois adresses.
- **Banc entier** : > 2 h sur 4 cœurs. Le jouer en 6 tranches (`--shard=i/6 --maxWorkers=4 --reporter=json --outputFile=…`), en arrière-plan, **trois tranches par commande au plus** (limite de 2 h par commande : elle a coupé la tranche 6). Rejouer SEULS les fichiers rouges : sous charge, liens.test.js (hook 600 s), r35-akte-anlegen, g-reihe, chat-faden, r34-ma-dokumente tombent et sont verts seuls. Le lot H (banc rapide) doit régler cela.
- Rouges vrais rencontrés et leur remède : `v10.loi ③c` → `node scripts/v10/loi/wortlaut-abdeckung.mjs` ; `w4-reihenfolge-31-32` → ajouter à `NACH_32` toute migration neuve qui greffe une fonction après la 3.2 ; inventaire des rôles (`recht` doit commencer par « bestehend: » ou « neu: », compteurs) ; `m4-rejeu-des-presumes` (recalage nommé) ; manifeste `ausstehend` pour chaque migration non posée.
- Aucun agent local pendant un banc (la machine tombe à genoux) : les fenêtres de lot sont des sessions cloud séparées.

## 5. Train 29 — prêt à relire et fondre
| Branche | Tête | Migration | Note |
|---|---|---|---|
| a/sans-collision-1-1011 | 4cac82cf0a | 20261110120000 | le MA écrit sa ligne ; interrupteur `read_from` AUS ; runbook docs/schalter/eigen-zeile.md ; staging, phrase pour la prod, puis bascule |
| a/statistik-1011 | e6f1488b1d | — | décisions D1, D3–D6 ouvertes |
| a/paie-1011 | 62e78ecc7b | 20261110121000 | 7 surfaces alignées sur le Lohn-Monat ; aucun montant payé ne change ; décisions D-a…D-f |
| a/restes-2-1011 | ac778dbc13 | 20261110112000 | **NE PAS fondre telle quelle** : prendre a/lot-i-sperre-strikt-1111 (qui la restreint à l'exemption Bahnarzt/Psycho) ; le commit Team hors ligne (ac778dbc13) est bon |
Bancs de ces lots : le rouge `vt-lns-lohn-klaerung-freigabe` qu'ils signalent est déjà corrigé dans le train (src/modules/lohn/repository.js, `dokumentSperre`).

## 6. Fenêtres en cours (créées le 10.11 au soir ; règles : REGLES-LOT-1111.md ; audits : MISSION-AUDIT-MODUL-1111.md)
Elles ne font ni PR ni déploiement ni pose. Leur **dernier message est leur rapport** (`list_events` avec kinds assistant/result). Si tu es sur un autre compte, tu ne les joins pas : le seul lien est leur branche.
- **Lots** (base : claude/coord-trains-27-28-pamhni = le train déployé, sauf I et K) :
  - A session_01UVC4Ssp3jvhH243uQQpspe — a/lot-a-miete-zeilen-1111 — Mietmaterial en lignes + Kosten & Erlöse — migr. 20261111101000-101300
  - B session_01UVC4SrbiZBWJkGtMusergV — a/lot-b-tank-antraege-1111 — Tank & Anträge sans collision — 102000-102300
  - C session_01UVC4Sr5mVCrQ5vEbVtLXtJ — a/lot-c-sid-1111 — clé stable `sid` ; **seule fenêtre autorisée dans App.jsx** — 103000-103300
  - D session_01UVC4SrDbXjfihiEWKm6hJm — a/lot-d-feld-merge-1111 — fusion champ par champ, refus sur champs sensibles — 104000-104300
  - E session_01UVC4SswB75Qw7rgsjsZc6L — a/lot-e-praesenz-1111 — « X bearbeitet gerade » — 105000-105300
  - F session_01UVC4SuA71YLzASqaLkJJQK — a/lot-f-lesen-schnell-1111 — lectures serveur lentes — 106000-106300
  - G session_01UVC4SrcDokLLkZebU7hSeZ — a/lot-g-offline-nummern-1111 — hors ligne sûr, numéros serveur — 107000-107300
  - H session_01UVC4StFBaXN6EPVrfuhGCG — a/lot-h-banc-rapide-1111 — banc deux fois plus rapide (à fondre TÔT : il accélère tous les trains)
  - I session_01UVC4SrTk4uvb2Bft1qu7nP — a/lot-i-sperre-strikt-1111 (base a/restes-2-1011) — 108000
  - J session_01UVC4SuBeHL1HVjiCSDfHzk — a/lot-j-geld-sicht-1111 — montants cachés côté serveur, tout ce qui réduit est derrière interrupteur AUS + décision — 109000-109300
  - K session_01UVC4SsAjuzAVjShApXkThY — a/lot-k-paie-reste-1111 (base a/paie-1011) — 110000-110300
  - L session_01UVC4SrrjBY8bJbe82maQbc — a/lot-l-sicherheit-1111 — sécurité serveur — 111000-111300
  - M session_01UVC4Sqxd7YhcvFkNjmfvdg — a/lot-m-ma-schnell-1111 — app MA ultra-rapide — 112000-112300
  - Vidéo session_01UVC4Su7hAByQ8ps3LLzpUU — série de démos de l'app Mitarbeiter (pas de code d'app).
- **50 audits par domaine** : étiquette de session `josan-audit-1111`, titres « Audit NN — <domaine> », branches `a/mod-<nom>-1111`, migrations 202611112NN000-2NN300. Chacune ne modifie QUE son dossier ; les fautes hors périmètre sont DÉCRITES dans son rapport (à regrouper et donner à une fenêtre, surtout celles d'App.jsx → lot C).
- **Comment les fondre** : par trains groupés de 10 à 15 branches (audits à petit diff d'abord, lot H en premier), `git merge-tree --write-tree` avant chaque fonte pour connaître les conflits, bancs des lots après la chaîne. Ordre conseillé : train 29 (§5 + H + I) → train 30 (audits) → train 31 (lots B, C, D, G = le chemin d'écriture, UN PAR UN, interrupteurs AUS) → A, E, F, J, K, L, M.
- Archive chaque session dont la branche est fondue.

## 7. Décisions en attente chez Wilfrid
1. « Sans fonction = Helfer » : j'ai tranché l'exemption seule (lot I) faute de réponse — à lui confirmer.
2. Mietmaterial : ouvrir la vue Buchhaltung à la Lohnbuchhaltung ? Qui lit les montants au Personalbuch ?
3. Fuites F1–F4 (Potenzial € en notification ; Wirtschaftsbuch/Lohnbuch au Teamleiter ; prix du matériel au TL/QM ; montant du Vorschuss) : le lot J les ferme derrière interrupteur ; la bascule est SA décision, profil par profil.
4. Paie : D-a (arrondi des heures au CSV/DATEV), D-e (Feiertag/Urlaub futurs du mois en cours), D-f (arrondi Büro).
5. Statistiques D1, D3–D6 ; historique de groupe pour un membre ré-ajouté ; tables « Verwaltung » brutes en dokumentation (masque médical).
6. Suppression des anciens documents du dépôt (non faite : décision) ; index inutilisé notifications_glocke_lesen_idx ; reset pg_stat_statements en staging.

## 8. Dettes connues
LIENS-LAUF-4.json pèse 56,6 Mo (GitHub avertit à chaque push ; lot H) ; droit `material.miete_geld` et `antraege.vorschuss_betrag_sehen` (lot J) ; s1-waechter à minuit ; « Lohn m3 démo » (introuvable, à préciser par Wilfrid) ; KOMM-12 et A sont sur un autre compte : lien = ce dépôt et Wilfrid.

## 9. Sur la machine du coordinateur sortant (éphémère)
Arbre du train : `.claude/worktrees/train28` (branche locale train-28 = de4da92466). Outils dans le scratchpad (perdus avec le conteneur) : `kette2.sh` (chaîne + portes, codes nus — son contenu est la liste du §4). Rien d'autre n'est à récupérer : tout est poussé.

## 10. AJOUT 23:40 — 50 fenêtres de REVUE (autre modèle) et règle de fonte
- Sur demande de Wilfrid : 50 fenêtres de revue (étiquette `josan-revue-1111`, titres « Revue NN — <domaine> », mission MISSION-REVUE-1111.md). Chacune refait l'audit de son domaine, FUSIONNE `a/mod-<nom>-1111` dans sa branche `a/rev-<nom>-1111`, relit chaque commit de l'audit et corrige ce qui est faux.
- **RÈGLE DE FONTE : pour un domaine, ne fonds QUE `a/rev-<nom>-1111`** (elle contient l'audit vérifié). Ne fonds `a/mod-<nom>-1111` seule que si la revue n'a rien poussé — et alors relis-la toi-même.
- Total : 13 lots + 50 audits + 50 revues + la vidéo = 114 fenêtres. Wilfrid en a demandé 100 de plus : NON LANCÉES — chaque dossier a déjà deux fenêtres ; d'autres écriraient dans les mêmes fichiers. Ce qui accélère vraiment : jouer le banc du train sur plusieurs machines (une fenêtre par tranche `--shard=i/6` sur la branche candidate du train, rapport = code nu + fichiers rouges).
- Train 29 : commencé à 23:40 sur la branche `claude/coord-trains-27-28-pamhni` (candidate) — voir la tête et le dernier commit pour savoir où il en est.

## 11. AJOUT 23:50 — 100 fenêtres de PARCOURS et état du train 29
- Sur demande de Wilfrid : 100 fenêtres « Parcours NNN » (autre modèle, étiquette `josan-parcours-1111`, mission MISSION-PARCOURS-1111.md : 10 profils × 10 zones). Elles UTILISENT l'app en local et n'écrivent AUCUN fichier existant : branche `a/parcours-NNN-1111` = bancs neufs `src/__tests__/parcours-NNN-1111/*.rouge.test.js` (ROUGES VOULUS) + rapport `docs/PARCOURS-1111/NNN.md`.
- **Comment s'en servir** : NE PAS fondre ces branches telles quelles dans un train (leurs bancs sont rouges tant que la faute n'est pas corrigée). Lire les rapports, regrouper les fautes par « domaine propriétaire », les donner à la fenêtre de revue du domaine (ou à une fenêtre neuve) qui corrige et prend le banc avec elle, renommé sans `.rouge`.
- Wilfrid (23:45) : « Laisse-les d'abord finir en profondeur » → ne fondre une branche de lot, d'audit ou de revue qu'après son rapport final.
- **Train 29** (branche locale train-29, poussée sur `claude/coord-trains-27-28-pamhni` dès que la chaîne est commitée) : fondus a/statistik-1011, a/sans-collision-1-1011, a/paie-1011, a/lot-i-sperre-strikt-1111 (qui contient a/restes-2-1011). Migrations en attente (manifeste `ausstehend`) : 20261110112000, 120000, 121000 — à poser en staging, puis phrase de Wilfrid pour la prod ; le code est tolérant avant/après. Reste : banc entier (6 tranches), push sur coord/train-ecrans-5, `npm run deploy:beide`.

## 12. MISE À JOUR 10.11 22:57Z — état à cet instant (ce paragraphe prime sur les §1, §5 et §11 quand ils diffèrent)
- **Migrations** : 20261110112000, 120000 et 121000 sont posées en STAGING et en PROD (phrase de Wilfrid + « Oui »). Plus rien n'attend. Reste à écrire le manifeste de prod dans le train 29 et à vider `ausstehend` de ces trois. Interrupteur de 120000 : AUS, à basculer après le déploiement du train 29 (runbook docs/schalter/eigen-zeile.md, staging d'abord).
- **Train 29** : candidate `claude/coord-trains-27-28-pamhni` @ee22ef58b5 ; chaîne, portes, banc du train, build à 0 ; banc ENTIER en cours (tranches 1-3 puis 4-6). Ensuite : manifeste, push sur coord/train-ecrans-5, `npm run deploy:beide`, curl.
- **Fenêtres** : 13 lots + vidéo, 50 audits, 50 revues, 100 parcours = 214, plus 7 chefs de groupe (agents du coordinateur) qui les suivent toutes les ~20 min et leur donnent la prochaine étape. Consigne passée à toutes : pousser le WIP régulièrement.
- **Retour à A** : Wilfrid donnera le signal « rends la main à A ». Le STATUT DE REPRISE (ETAT-NOUVEAU-COORDINATEUR.md, sous « DEMANDE DE A ») est le document tenu à jour en continu ; il se terminera par « RENDU À A — <heure UTC> ». Corrections à l'inventaire de A : au bas de REPRISE-A-1111.md.
- **Toujours à faire par un compte autorisé** : fonctions edge admin-accounts et notify en PROD ; kartenlink partout.
