# RAPPORT a/edge-1111 — A.edge — dossier de preuve des fonctions edge

11.11.2026, ~04:00Z. Base : `origin/coord/train-ecrans-5` @ac82d59cc9 (train 29). Candidate lue : train 30 @2a8b95bc096b6b0db3583b36861bcefa2138f2a1.
Dans cette session : AUCUN déploiement, AUCUNE connexion à un projet distant, `rz-fonction-deployer.mjs` lu et non lancé, `sql-mondes.mjs` non ouvert. [GIT] = se lit dans le dépôt ; [DIT] = écrit dans un document de passation, sans journal ni sortie d'outil committée.

## VERDICTS
- **admin-accounts** : **DOUTE : code, bancs et dépendances prêts ; la preuve du passage en staging n'est que [DIT] et l'état de la prod (version, corps servi, porte JWT) n'est pas dans git — deux lectures par A (staging + prod) lèvent le doute.**
- **notify** : **DOUTE : même doute, rien d'autre ; la migration 20261110110400 dont elle dépend est dans le manifeste prod [GIT].**

Les trois points communs du doute sont au §3. Aucun contrôle de droit n'est retiré dans les deux diffs.

## 1. admin-accounts

### 1.1 Où est le code, quels commits
- Code : `supabase/functions/admin-accounts/index.ts` (934 lignes, UN fichier, un seul import : supabase-js par esm.sh). [GIT]
- Candidate (« v14 ») : commit `ee0333200f` (10.11 17:39Z, « audit2 serveur EDGE-1 »), blob `6b9f496e77`, 58 413 octets. Ce blob est le même à de4da92466 (tête du train 28, 10.11 22:25Z, une minute avant le passage staging dit à 22:26Z), à ac82d59cc9 (train 29, en prod côté app) et à 2a8b95bc09 (train 30). [GIT]
- Version d'avant (« v13 ») : commit `f18152d9a3` (06.11, admin-a5), blob `4f99d559ea`, 57 739 octets. [GIT]
- Que le staging porte bien le blob `6b9f496e77` sous le numéro 14 : [DIT] seulement. Le lien blob ↔ numéro est une déduction (heure du commit de tête, 22:25:07Z, contre heure dite, 22:26Z).
- Le lot L (c00bd97ae8, 018a9195f9 : resetPassword, champ leurre) a touché le fichier puis a été retiré du train 30 par ca9c91d7b4 : il n'est PAS dans la candidate.

### 1.2 Diff f18152d9a3 → ee0333200f, ligne à ligne (+10 / −1)
- l.733 : la lecture d'avant (`vorZiel`) prend aussi la colonne `role`.
- l.735–743 : dans `setDroles`, si `vorZiel.role !== "disposition"` → **409** `{ error: "Dieses Konto ist kein Dispositions-Zugang: …", grund: "kein_dispo_konto" }`. Avant : la fonction écrivait `role: "disposition"` sans lire le rôle ; un compte Mitarbeiter devenait Disposition par un appel.
- Rien d'autre.

### 1.3 Ce qui change pour l'appelant
- `setDroles` sur un compte Mitarbeiter : 409 au lieu de 200. Même refus et même `grund` que `setRole` (déjà dans la version d'avant).
- L'écran n'offre « ✎ Rollen » que sur les comptes `role === "disposition"` (`src/legacy/App.jsx` l.17807 `roleKonten`, l.18102) : aucun geste d'écran ne perd son effet. `src/lib/kontenFehler.js` affiche le texte du serveur quand `grund` est posé.
- Les neuf autres actions : inchangées.

### 1.4 Droits
- AJOUTÉ : le refus ci-dessus. RETIRÉ : rien.
- Tranché (PROTOCOLE §5) : pas d'interrupteur AUS pour ce refus. Raison : par analogie avec la décision de l'Inhaber du 27.10.2026 (W4 : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin ») — elle est citée dans `admin-accounts/index.ts` l.295–297 ; je ne l'ai PAS trouvée mot pour mot dans `docs/ANFORDERUNGEN-WORTLAUT.md` (cherchée le 11.11) — et avec `setRole` (BUGS-947 n°24, même refus, déjà en ligne) ; c'est la fermeture d'une élévation de droit, aucun profil ne perd un geste que l'écran lui donne.

### 1.5 Variables d'environnement (noms), tables, RPC, migrations
- Variables : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`, `JOSAN_EINLADUNG_OHNE_MAIL`. Aucune nouvelle dans le diff.
- Table : `profiles` (22 accès). Auth admin : getUserById, listUsers, inviteUserByEmail, generateLink, updateUserById, deleteUser ; `auth.getUser`, `resetPasswordForEmail`.
- RPC : `hat_recht_fuer` (20261028030000, manifeste prod oui), `ma_von_source` (20260912210000, oui), `verlauf_anhaengen` (dernière définition dans 20261105030100, qui reste hors prod ; les définitions d'avant — 20261026200700, 20261031161200, 20261031161400 — sont posées, et l'appel `{ p_eintraege: [...] }` est le même que dans la version d'avant). Aucune RPC neuve dans le diff.
- Migration dont la candidate dépend en plus de la version d'avant : **aucune**.

### 1.6 Corps historiques (pour reconnaître ce que la prod sert)
| tête de la ligne du train | date | blob | octets |
|---|---|---|---|
| d909aa7f70 (EDGE-1) | 10.11 | 6b9f496e77 | 58 413 |
| 4b5f42ffe1 (admin-a1/a5) | 07.11 | 4f99d559ea | 57 739 |
| e6fd478a08 | 04.11 | 021447aee6 | 53 165 |
| b865c09fb6 | 04.11 | 36a0a81631 | 37 564 |
| 96c9acc95a (= main) | 02.11 | edf7aae301 | 34 752 |
Marques (`rz-fonction-lire <monde> admin-accounts "<motif>"`) : `vorZiel\.role !==` seulement dans 6b9f496e77 ; `kontoUmhaengen` absent de 36a0a81631 et avant ; `CORS_URSPRUENGE` absent de edf7aae301.

## 2. notify

### 2.1 Où est le code, quels commits
- Code : `supabase/functions/notify/index.ts` (443 lignes, UN fichier, un seul import). [GIT]
- Candidate (« v10 ») : commit `a759d57248` (10.11 17:52Z, « audit2 serveur EDGE-2 »), blob `493243ae21`, 29 242 octets ; même blob à de4da92466, ac82d59cc9, 2a8b95bc09. [GIT]
- Version d'avant (« v9 ») : corps de `a759d57248^` = fusion `42fd2922ed` (train 25, 07.11), blob `50a3e4167f`, 28 553 octets. [GIT]
- Lien blob ↔ numéro 10 en staging : [DIT] + même déduction qu'au §1.1.
- Le lot L (7a1f423664 : interrupteur glocke_fremde_fest, débit par appel) a été retiré par ca9c91d7b4 : PAS dans la candidate.

### 2.2 Diff 50a3e4167f → 493243ae21, ligne à ligne (+15 / −5)
- l.339–354 : pour un Mitarbeiter qui adresse un collègue, les interlocuteurs viennent de `admin.rpc("notify_ma_teilnehmer", { p_ids: [son uuid, sa mitarbeiter_id] })`. Si la RPC rend une erreur ou autre chose qu'un tableau, les deux anciennes lectures de `chat_kv_nachrichten` (limites 1 000 et 10 000) jouent comme avant.
- Rien d'autre. (`sichtbarAb` / `notification_upsert_geplant` étaient déjà dans la version d'avant.)

### 2.3 Ce qui change pour l'appelant
- Un Mitarbeiter qui a écrit plus de 1 000 messages ne reçoit plus 403 sur un avis à un interlocuteur réel. Forme des requêtes et des réponses : inchangée.

### 2.4 Droits
- AJOUTÉ : rien. RETIRÉ : rien. L'ensemble des interlocuteurs est le même ensemble, compté en entier ; il peut être plus grand que l'échantillon tronqué (c'est la correction, pas un droit neuf : la règle « ses Gesprächspartner » ne change pas).
- La RPC est `security definer`, `search_path = ''`, exécution retirée à public/anon/authenticated, donnée à `service_role` seul. [GIT]

### 2.5 Variables d'environnement (noms), tables, RPC, migrations
- Variables : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. Aucune nouvelle.
- Tables : `profiles`, `notifications`, `chat_kv_nachrichten`, `role_permissions`.
- RPC : `notify_ma_teilnehmer` (**neuve** : 20261110110400, manifeste prod **oui**, `supabase/baseline/manifest-produktion.json` l.730 à ac82d59cc9), `rollen_von` (20261031123730, oui), `notification_upsert` (20261023000000, oui), `notification_upsert_geplant` (20261106140000, oui).
- La migration 110400 pose aussi l'index `chat_kv_nachrichten_von_idx`.

### 2.6 Corps historiques
| tête de la ligne du train | date | blob | octets |
|---|---|---|---|
| d909aa7f70 (EDGE-2) | 10.11 | 493243ae21 | 29 242 |
| e4b5c4708e (admin-a3 + dispoteam) | 07.11 | 50a3e4167f | 28 553 |
| cee88d6484 (dispoteam) | 07.11 | 99a34f4615 | 27 389 |
| e6fd478a08 | 04.11 | 3880a07184 | 26 809 |
| b865c09fb6 | 04.11 | 2110ad661f | 26 308 |
| 96c9acc95a (= main) | 02.11 | cd2eee3e98 | 13 043 |
Marques : `notify_ma_teilnehmer` seulement dans 493243ae21 ; `rollen_von` à partir de 50a3e4167f ; `notification_upsert_geplant` à partir de 99a34f4615.

## 3. Preuve du passage en staging du 10.11 22:26Z, et les trois points du doute
- [DIT] « admin-accounts v14 et notify v10 sont en STAGING (10.11 22:26Z) » : `coord/uebergabe` — PASSATION-COORDINATEUR-1111.md l.9, ETAT-NOUVEAU-COORDINATEUR.md l.500 et l.576, REPRISE-A-1111.md l.39, UEBERGABE-A-1111.md l.31, CHEFS-1111/REPRISE-PAR-A-1111.md l.67.
- [GIT] : le code (blobs ci-dessus), les bancs, la migration 110400 et sa ligne dans le manifeste prod, la tête de4da92466 datée 22:25:07Z.
- Absent du dépôt (cherché sur coord/uebergabe, coord/bus-1111, train 29, candidate) : toute sortie `AVANT … / APRES … / → DEPLOYEE` de l'outil, toute sortie de `rz-fonctions-etat` ou `rz-fonction-lire`, tout contrôle d'écran en staging après le passage, toute mention de la porte `verify_jwt` relue.

Les trois points :
1. **Staging non prouvé par un journal.** À faire par A : `rz-fonctions-etat staging` puis `rz-fonction-lire staging admin-accounts "vorZiel\.role !=="` et `rz-fonction-lire staging notify "notify_ma_teilnehmer"` ; committer les trois sorties (elles ne portent aucun secret).
2. **État de la prod inconnu de git.** Le numéro de version de prod n'est pas celui du staging, et rien ne dit quel corps la prod sert (dernier déploiement prod committé pour ces deux fonctions : aucun). Si la prod sert un corps plus ancien que 4f99d559ea / 50a3e4167f, le geste porte plusieurs couches d'un coup (admin-a1/a5 du 06.11, admin-a3 et dispoteam du 07.11) et la cible du retour change. À faire par A avant le GO : `rz-fonctions-etat production` + les `rz-fonction-lire production` avec les marques des §1.6 / §2.6.
3. **Porte JWT.** La décision de l'Inhaber du 05.11 (`docs/BETRIEB-STAGING-MESSREGELN.md` §3a : admin-accounts « redéployer AVEC vérification du jeton ») : son exécution n'est pas tracée ; l'en-tête du fichier dit encore « verify_jwt=false (déployée ainsi) ». Les commandes laissées à Wilfrid n'ont pas de drapeau (l'existant est repris). Je recommande le drapeau explicite égal à la ligne `AVANT`, pour la raison du §5 (faute n°1 de l'outil). Changer la porte est un autre geste que ce dossier.

## 4. Bancs locaux, joués sur la candidate @2a8b95bc096b6b0db3583b36861bcefa2138f2a1
Arbre détaché de la candidate, `npx vitest run <46 fichiers>` : **code 0**, 46 fichiers, 527 tests, 527 verts, 0 rouge, 0 sauté. Liste = tout fichier `*.test.js(x)` de `src/` qui nomme `admin-accounts` ou la fonction `notify`, sauf 5 fichiers `src/__tests__/lauf4/*` (ils ne font que citer le nom ; ils appartiennent au banc du train).
Les bancs qui JOUENT le fichier `index.ts` : audit2-serveur/edge-setdroles-kein-ma-wird-dispo (EDGE-1), audit2-serveur/edge2-notify-teilnehmer-pglite (EDGE-2, RPC jouée dans pglite), audit-g1/g1-admin-accounts, audit-droits/a1, a3, a5, m2, audit-entscheid/d9, s2/s2-edge-funktionen, agenten-q21-edge-notify-konto-adresse, push-kette-notify-tor.

| banc | code | tests |
|---|---|---|
| src/__tests__/abmelden-nur-dieses-geraet.test.js | 0 | 15/15 |
| src/__tests__/agenten-finition-verlauf-codes-ohne-leerzeichen.test.js | 0 | 5/5 |
| src/__tests__/agenten-q21-edge-notify-konto-adresse.test.js | 0 | 17/17 |
| src/__tests__/agenten-r06-das-entzogene-recht-wartet-auf-morgen.test.js | 0 | 15/15 |
| src/__tests__/agenten-szenario-s31-recht-entzogen-bei-lebender-sitzung.test.js | 0 | 17/17 |
| src/__tests__/audit-droits/a1-gf-uebernimmt-administrator.test.js | 0 | 10/10 |
| src/__tests__/audit-droits/a3-geloeschtes-konto-behaelt-rechte-pglite.test.js | 0 | 3/3 |
| src/__tests__/audit-droits/a5-zweitkonto-auf-fremder-akte-pglite.test.js | 0 | 7/7 |
| src/__tests__/audit-droits/m2-notify-zurueckziehen-ohne-recht.test.js | 0 | 4/4 |
| src/__tests__/audit-entscheid/d9-konto-umhaengen.test.js | 0 | 14/14 |
| src/__tests__/audit-g1/g1-admin-accounts.test.js | 0 | 18/18 |
| src/__tests__/audit-g6/g6-backfill-funktionen-pglite.test.js | 0 | 6/6 |
| src/__tests__/audit2-serveur/edge-setdroles-kein-ma-wird-dispo.test.js | 0 | 3/3 |
| src/__tests__/audit2-serveur/edge2-notify-teilnehmer-pglite.test.js | 0 | 5/5 |
| src/__tests__/audit2-serveur/edge4-kartenlink-nur-aktive-konten.test.js | 0 | 7/7 |
| src/__tests__/bugs947/l01/S022-4.test.js | 0 | 4/4 |
| src/__tests__/bugs947/l15/routage-l16-admin-accounts-gardes.test.js | 0 | 8/8 |
| src/__tests__/bugs947/l16/l16-vivants.test.js | 0 | 38/38 |
| src/__tests__/k4/k4-einladung-doppelname.test.js | 0 | 14/14 |
| src/__tests__/n127-zugaenge-im-verlauf.test.js | 0 | 8/8 |
| src/__tests__/n169-kein-zugang-ohne-spur.test.js | 0 | 6/6 |
| src/__tests__/parcours-070-1111/p070-04-konten-fehler-englisch.test.js | 0 | 6/6 |
| src/__tests__/push-kette-notify-tor.test.js | 0 | 19/19 |
| src/__tests__/r34-lese-aufrufe-pglite.test.js | 0 | 4/4 |
| src/__tests__/r355-geo-cache-erst-mit-geste.test.js | 0 | 4/4 |
| src/__tests__/rechte/c13-rolle-folgt-profilwechsel-pglite.test.js | 0 | 7/7 |
| src/__tests__/rechte/c15/c15-38-15-notify-drole-parameter.test.js | 0 | 15/15 |
| src/__tests__/s2/s2-edge-funktionen.test.js | 0 | 12/12 |
| src/__tests__/sim5-abw-notif-fz-tuev-doppelt-pglite.test.js | 0 | 8/8 |
| src/lib/__tests__/admin-accounts-rollen-liste.test.js | 0 | 9/9 |
| src/lib/__tests__/agenten-szenario-doppelrolle-dispo-und-mitarbeiter.test.js | 0 | 15/15 |
| src/lib/__tests__/agenten-szenario-s32-die-liste-luegt-nicht.test.js | 0 | 14/14 |
| src/lib/__tests__/n463-die-einladung-hatte-keinen-rueckweg.test.js | 0 | 12/12 |
| src/modules/antraege/__tests__/agenten-konf2-S29-der-tausch-den-die-sonde-nie-anlegte.test.js | 0 | 14/14 |
| src/modules/antraege/__tests__/agenten-konf2-S30-rueckweg-auf-demselben-recht.test.js | 0 | 15/15 |
| src/modules/diagnose/__tests__/drei-kontrollen-bekommen-ihre-daten.test.js | 0 | 14/14 |
| src/modules/diagnose/__tests__/r33-e3-konten-403-nennt-den-grund.test.js | 0 | 5/5 |
| src/modules/dispoteam/__tests__/dispoteam-p2c-korrektur.test.jsx | 0 | 18/18 |
| src/modules/ketten/__tests__/rev-ketten-1111-wortlaut.test.js | 0 | 9/9 |
| src/modules/notifications/__tests__/agenten-axe-r17-a4-a7-a10-a12-a14-a15-quer.test.js | 0 | 41/41 |
| src/modules/notifications/__tests__/lot522-notify-form-und-refus.test.js | 0 | 12/12 |
| src/modules/notifications/__tests__/n344-das-wort-hoch-trug-keine-pflicht.test.js | 0 | 15/15 |
| src/modules/notifications/__tests__/push-kette-karte-und-spiegel.test.js | 0 | 18/18 |
| src/modules/verwaltung/__tests__/r33-e3-admin-accounts-qm-liest.test.js | 0 | 8/8 |
| src/modules/verwaltung/__tests__/r33-einladung-adresse-korrigiert-und-doppelt.test.js | 0 | 7/7 |
| src/modules/verwaltung/__tests__/r33-zweite-einladung-gleiche-adresse-demo.test.js | 0 | 2/2 |

Limite de ces bancs : ils jouent le TS transformé avec un faux Supabase (ou pglite). Ils ne prouvent ni le démarrage sous Deno, ni l'import esm.sh, ni les variables d'environnement du projet.

## 5. `scripts/v10/balayage/rz-fonction-deployer.mjs` (61 lignes, lu, non lancé ; identique à ac82d59cc9 et 2a8b95bc09)
Usage : `node … <staging|production> <slug> [--no-verify-jwt|--verify-jwt]`.
Ordre :
1. Arguments : monde ∈ {staging, production}, slug présent, drapeaux connus, pas les deux drapeaux ensemble ; sinon usage et code 1.
2. Lit `C:/Users/wilfr/josan-app/supabase/functions/<slug>/index.ts` (chemin en dur). Fichier absent → exception avant tout appel réseau.
3. `AVANT` : GET de la fonction sur l'API de gestion (réf. de projet et jeton pris de `sql-mondes.mjs`) ; affiche version, date, `verify_jwt`.
4. Porte : `--no-verify-jwt` → false ; `--verify-jwt` → true ; sinon celle d'`AVANT` ; si `AVANT` est vide → true.
5. POST multipart `functions/deploy?slug=…` : le fichier `index.ts` SEUL + métadonnées (nom, point d'entrée, `verify_jwt`). Réponse non 200 → `ECHEC <statut>` et code 1.
6. `APRES` : même GET.
7. Verdict : version montée (ou ≥ 1 si la fonction n'existait pas) ET porte relue = porte demandée → `→ DEPLOYEE` ; sinon message et code 1.

Ce qu'il vérifie : le numéro de version et la porte JWT. Ce qu'il ne vérifie PAS : que le corps servi est celui envoyé (c'est `rz-fonction-lire.mjs <monde> <slug> "<motif>"`), que l'arbre lu est le commit voulu, que la fonction démarre, que le staging est passé avant la prod.

Revenir à la version d'avant : l'outil n'a pas de retour par numéro ; on redéploie le fichier du commit d'avant (le compteur monte). Commandes exactes : `docs/schalter/edge-admin-accounts.md` (commit f18152d9a3) et `docs/schalter/edge-notify.md` (commit 42fd2922ed).

Fautes vues dans l'outil (décrites, non corrigées — le fichier n'est pas à moi) :
1. `lire()` rend `null` aussi bien pour « la fonction n'existe pas » que pour « la lecture a échoué » (401, 5xx). Sans drapeau, une lecture `AVANT` ratée suivie d'un POST réussi pose `verify_jwt=true` sur une fonction qui était à `false`. D'où le drapeau explicite.
2. Chemin Windows en dur : sous Linux le chemin est relatif au dossier courant ; il faut un lien `C:/Users/wilfr/josan-app` → l'arbre (déjà noté dans PASSATION l.9).
3. Un seul fichier envoyé : `kartenlink` (importe `./regeln.js`) ne peut pas partir par cet outil (déjà noté). admin-accounts et notify sont d'un seul fichier : non concernées.
4. `rz-fonctions-etat.mjs` n'affiche pas `verify_jwt` : la porte ne se lit aujourd'hui que dans la ligne `AVANT` du déployeur, c'est-à-dire au moment du geste.

## 6. Fautes vues dans `supabase/functions/` (à M2.s-edge, non corrigées)
- `admin-accounts/index.ts` l.23 : le commentaire « verify_jwt=false (déployée ainsi) » peut être périmé depuis la décision du 05.11 (voir §3 point 3). À confirmer par la lecture d'état, puis à corriger par le propriétaire.
- Aucune faute de code trouvée dans les deux diffs.

## 6 bis. Ce qui revient au train 32 (relecture entière de REPRISE-PAR-A-1111.md §4 et de AGENTS, ligne A.t32)
Le lot L (`a/lot-l-sicherheit-1111`) doit être refondu au train 32 après `git revert ca9c91d7b4`. Il change de nouveau les deux fonctions (contre la candidate : admin-accounts +3/−3, notify +30/−1 ; interrupteur `glocke_fremde_fest`, débit de notify, resetPassword, champ leurre) et dépend de ses 17 migrations 111000…111970, posées nulle part. Un passage en prod maintenant sera donc suivi d'un second dossier et d'un second geste pour ces deux mêmes fonctions.

## 7. Migrations
Aucune écrite, aucune posée. Dépendance neuve : 20261110110400 (notify), dans le manifeste prod.

## POINT D'ARRÊT
Dossier rendu à A.chef-train. J'attends : (a) la suite donnée aux trois lectures du §3, (b) la prochaine fonction rendue par M2.s-edge, pour refaire le même dossier. Fichiers : `RAPPORT-a-edge-1111.md`, `docs/schalter/edge-admin-accounts.md`, `docs/schalter/edge-notify.md`.
