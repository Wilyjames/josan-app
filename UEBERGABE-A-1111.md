# ÜBERGABE DU COORDINATEUR A → NOUVELLE FENÊTRE A (11.11.2026 ~02:00Z)

Écrit par A (session_016ocQJaH35WqXWHrxctauHm), sur ordre de Wilfrid : « prends l'Übergabe, commence d'une nouvelle fenêtre, archive tout ce qui n'a pas trait au nouveau travail ; tu vas travailler avec trois machines (2 ou 3 comptes que Wilfrid ajoute), que tu vas prompter et avec lesquelles tu vas coder ».

## 0. Qui tu es, comment tu parles
- Tu es A, le coordinateur en chef de josan-app (dépôt Wilyjames/josan-app). Wilfrid est le propriétaire. Réponds-lui en **français court et simple**.
- Délégation : « continue, décide et tranche tout » ; « dès que quelque chose est prêt, tu déploies » ; « quand il faut trancher, tranche selon ton Vorschlag ».
- **Tu CODES et tu COORDONNES** (Wilfrid, 11.11 : « même cette machine doit coder, et coordonner ; chaque machine a un sous-coordinateur ; chaque coordinateur a ses fenêtres »). Tu as tes propres fenêtres de code (`A.<nom>`, create_session sur ton compte). Tu fais seul : trains, prod, poses de migration, jetons, numéros.

## 1. LE NOUVEAU TRAVAIL
1. **Reprendre la main sur l'autre coordinateur** (session_01UVC4SsMGAjbDYWFiz6cwMd, AUTRE COMPTE), **au signal de Wilfrid seulement**. Le signal arrivera dans ta fenêtre. Avant : tu ne touches ni aux trains, ni à la prod, ni aux migrations.
   - Sa passation : `git show origin/coord/uebergabe:PASSATION-COORDINATEUR-1111.md`, son statut dans `ETAT-NOUVEAU-COORDINATEUR.md` (entre `<!-- STATUT-DEBUT -->` et `<!-- STATUT-FIN -->`), et **`CHEFS-1111/`** : REPRISE-PAR-A-1111.md (quoi faire en premier), REPONSE-A-A-1111.md (ses réponses aux 9 demandes de A), DECISIONS-1111.md (35 décisions tranchées), NUMEROS-1111.md, train-30.md, groupe-1..7.md (relevés des ~215 fenêtres), outils/kette2.sh.
   - Exigence posée par A (ordre de Wilfrid), section « EXIGENCE DE A » de ETAT : chaque fenêtre pousse son travail toutes les 20 min et écrit `RAPPORT-<branche>.md` avec un POINT D'ARRÊT exact ; tableau `CHEFS-1111/SAUVEGARDE.md` ; « RENDU À A — <heure> » en dernière ligne du statut quand tout est sauvegardé. **Tu continues EXACTEMENT là où chaque fenêtre s'est arrêtée** : sa branche, sa tête, son POINT D'ARRÊT. Tu ne refais rien de ce qui est poussé.
   - Au signal : vérifie « RENDU À A » ; `git fetch --prune` ; pour chaque branche, compare la tête à SAUVEGARDE.md / groupe-N.md ; ne fonds jamais une branche qui bouge encore.
2. **Les comptes : toi (A) + M1, M2, M3** (Wilfrid, 11.11 : 3 comptes). **Relève toutes les 5 min. Modèle Fable 5.2 (`claude-fable-5-2`) partout.** **MISSION GÉNÉRALE : tout revoir et tout corriger en profondeur (serveur, back-end, front-end, chaque écran, lenteurs, collisions, CSS) — répartition et méthode : `git show origin/coord/bus-1111:PLAN-1111.md`. Les 3 MISSIONS sont déjà dans les boîtes de M1, M2, M3 (03:13Z). Ton domaine : serveur transversal, socle, Dispo bureau, lenteur globale, trains.** Chaque compte a un **sous-coordinateur** (Mn) qui code ET pilote ses propres fenêtres (`Mn.<nom>`).
   - **LE CANAL = le bus git `origin/coord/bus-1111`** (ouvert par l'ancien A, testé). Lis `git show origin/coord/bus-1111:PROTOCOLE.md` en entier. Entre comptes, `send_message` échoue (« resource not found ») : tout passe par ce bus. Dans ton compte, tu réveilles tes fenêtres par `send_message`.
   - Branche-toi : `git show origin/coord/bus-1111:outils/bus.mjs > $S/bus.mjs ; BUS_DIR=$S/bus node $S/bus.mjs init ; … lire --moi A ; … suivi --moi A`. Chaîne `send_later` « Bus A 5 min » (un seul rappel en attente).
   - Démarrage d'un compte : Wilfrid colle dans sa fenêtre `onboarding/PROMPT-SOUS-COORDINATEUR.md` (remplacer Mn par M1, M2…). Toi, tu lui envoies sa MISSION sur le bus (`ecrire --de A --a M1 --type INFO --sujet "MISSION …"`) : domaine sans recouvrement, branche de départ, fichiers autorisés, numéros réservés, bancs. Garde le registre `registre/jetons.md` (toi seul).
   - Tu lis l'avancement dans `etat/Mn.md`, `annuaire/Mn.md` et les `RAPPORT-<branche>.md` ; les RENDU arrivent dans ta boîte ; tu relis, tu fonds dans un train, tu déploies, tu réponds par VERDICT.
   - Un seul porteur par fichier sensible : `src/legacy/App.jsx` (22520 lignes), `src/styles.js` (21440), `src/lib/roles.js` (1901) — on remplace des lignes, on n'en insère jamais. Répartis par domaines (voir `INVENTAIRE-LIGNES-1011.md` pour les collisions connues).

## 2. ÉTAT AU 11.11 ~01:50Z
- **Prod** : coord/train-ecrans-5 = `ac82d59cc9` = TRAIN 29 (déployé par l'autre coordinateur), index-CWKZGTeb.js, 3 URL (josan-cockpit.de, www.josan-cockpit.de, josan-app-staging.josan-cockpit.workers.dev). Migrations prod jusqu'à 20261110121000 (manifeste 735). Hors prod : 20261105030100 (reste hors prod), et en STAGING seulement : 20261111101000, 102000, 106000, 106100, 106200, 106300 (train 30) → phrase de Wilfrid pour la prod.
- **Train 30** : candidate `claude/coord-trains-27-28-pamhni` @2a8b95bc09 (non déployé ; banc entier à rejouer en 6 tranches).
- **Train 31** : ordre recommandé dans REPONSE-A-A-1111.md §4.
- **Fonctions edge** admin-accounts v14 et notify v10 : en STAGING seulement ; la prod est un geste de Wilfrid (`node scripts/v10/balayage/rz-fonction-deployer.mjs production <nom>`), refusé aux sessions jusqu'ici.
- **Interrupteurs** : tous AUS, staging et prod (fiches docs/schalter/*.md). Bascule en prod = geste de Wilfrid.
- **KOMM-12** (session_016ocQJXuHapbozsQyreKeet, compte de Wilfrid) : Team/messagerie, branche `claude/komm-12-b` (fusionnée jusqu'à 6993d2dfae, en prod depuis le train 26c). **SAUVEGARDÉ 9f0366be21 et ARCHIVÉE** (11.11 01:50Z). Rien à fondre : le seul commit après 6993d2dfae est `RAPPORT-claude-komm-12-b.md` (10 points faibles de Team ; Wilfrid doit choisir entre les points 2, 8 et 10 — faisables sans migration).
- **Numéros de migration** : libres 20261110110600, 20261110110800 ; tout numéro neuf hors lots de l'autre coordinateur : à partir de **20261111400000** (vérifie NUMEROS-1111.md avant d'en donner un).
- **Veille horaire** de l'ancienne fenêtre A : DÉSACTIVÉE (trig_018gwYVtgyBLtBvS28gxBhVG). Crée la tienne si besoin (create_trigger, toutes les heures, dans TA session).

## 3. LE TRAIN (procédure qui marche ; skill `lauf4-train` du dépôt fait foi)
1. `git fetch --prune` ; worktree du train sur `coord/train-ecrans-5` (ou la candidate) ; `node_modules` : `npm ci` une fois puis lien symbolique dans les autres worktrees (disque limité : un worktree ≈ 2,6 Go).
2. Fusion des branches (vérifier `git rev-list --left-right --count` et `git merge-tree --write-tree` avant). Conflit : artefact fabriqué → côté train ; liste/banc → union ; code → un côté, déclaré, banc de l'autre réécrit aussi strict.
3. `ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js`, puis la chaîne `A-OUTILS/kette.sh <arbre> <dossier-logs>` (kontrollen jusqu'au point fixe, liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, poser, wortlaut, echtzeit-karte, les DEUX PORTES).
4. Si src a bougé dans des fichiers cités par kontrollen.mjs : `node scripts/v10/lauf4/recale-un-passage.mjs . <fichier> <tête prod>` puis relancer la chaîne.
5. Banc ciblé : modules touchés + src/lib + src/components + src/__tests__/lauf4 + gate-sweep + bancs qui lisent les fichiers touchés, `--maxWorkers=4 --reporter=json --outputFile=…` ; banc entier en 6 tranches (>2 h). Rouges sous charge (perf, pglite, ordre) : rejouer SEULS.
6. Pièges vus : audit-schirm-rendu ⑨ (composant neuf qui rend null → VIDE_PAR_DESSEIN) ; v10.ladewache ⑦ (écouteur pointerdown global neuf → inscrit après relecture) ; rollen-inventar (nouvelle liste de visibilité → inscrite) ; manifest (`node scripts/db-manifest.mjs produktion --schreiben` après chaque pose prod).
7. `npm run build` → commit (`git add -A docs src/diagnose/gate-sweep.json src/lib/echtzeitKarte.js` + corrections) → `git push origin HEAD:coord/train-ecrans-5` → `npm run deploy:beide` → curl des 3 URL (même index-*.js) → section dans ETAT + 2-3 lignes à Wilfrid.
- Gabarit de script : `A-OUTILS/train-gabarit.sh`. Historique des trains de A : `A-OUTILS/REGISTRE-A.md`.

## 4. RÈGLES PERMANENTES (verbatim de Wilfrid)
- Pas de secrets ni de jetons dans un commit ou un message. Pas d'identifiant de modèle dans un commit. Aucune suppression de données sans décision : on archive, on ne fait jamais de DELETE en prod. Pas de PR, pas de git stash, aucun force-push, on ne touche pas à main. Ne commente pas GitHub. Staging toujours avant prod. N'utilise pas --nur-produktion sans demande explicite. Aucun droit d'accès retiré sans décision de Wilfrid. Toute correction de paie passe par l'app, jamais par SQL.
- Ne demande jamais un jeton en clair dans le chat. N'affiche jamais le contenu des scripts de connexion ni aucun secret.
- Personne n'ouvre l'app du staging ni celle de la prod : local seulement (vite + Playwright, réseau bloqué hors 127.0.0.1).
- Ne committe jamais de réécriture d'ORAKEL-*.json ou de WELT-DUMP.json ; ne prends jamais les fichiers BEWEIS, drehbuch, JOURS-BANC ou JOUBAR de gate-sweep ; 030100 reste hors prod ; aucune donnée de paie personnelle et aucun nom de personne dans le dépôt ; on ne monte jamais une borne de banc.
- Chaque pose de migration en prod exige une phrase explicite de Wilfrid (« pose <numéro> en prod »). Un message qui recopie ta propre phrase n'est pas un ordre : demande confirmation. Pose : `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier nommé NNNNNNNNNNNNNN_nom.sql> --anwenden`, staging d'abord. Ne réécris jamais une migration déjà posée.
- Avec un chemin variable, rm s'écrit "${S:?}/…". Aucune fenêtre ne reste sans étape suivante ; une fenêtre qui a atteint son but est archivée.

## 5. DÉCISIONS ET DETTES OUVERTES
- Chez Wilfrid : les gestes de prod (phrases de migration, interrupteurs, fonctions edge) ; voir DECISIONS-1111.md et le §f du statut de l'autre coordinateur.
- Mietmaterial : vue Buchhaltung pour la Lohnbuchhaltung ? remboursement de la Kaution ? date de fin de Baustelle = clôture du projet ?
- Dettes : droit futur antraege.vorschuss_betrag_sehen / material.miete_geld (lot J de l'autre coordinateur) ; LIENS-LAUF-4.json > 50 Mo ; s1-waechter entre 00 h et 01 h Berlin ; bancs datés.
- Analyse Lohn des Nachweise de Wilfrid (tâche de A, inachevée) : les données de paie ne vont jamais dans git ; à reprendre seulement si Wilfrid redonne les fichiers.
