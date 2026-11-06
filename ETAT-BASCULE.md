# ÉTAT DE BASCULE — tenu par l'ancien coordinateur jusqu'à « BASCULE FAITE »

Dernière mise à jour : **2026-11-06 17:25 UTC**. Ce fichier répond au bloc « 18:09 · Tout ce qu'il me faut » de FRAGEN.md. Il complète `UEBERGABE-KOORDINATOR.md` et `lots/*.md`. Si les deux se contredisent, c'est la ligne la plus récente qui fait foi.

---

## A. Fenêtres vivantes

| Lot | Tête | Dernier RENDU | En cours / file | En attente de moi |
|---|---|---|---|---|
| **K3** | deploy-t21 **e3cbfb137** (avec les 18 artefacts de la chaîne) ; branches : voir C | t21 : chaîne 0, portes 0/0, banc lauf4 0, build 0, ESLint 6 erreurs non bloquantes | suite entière de t21, puis g6 seul sur t21 et sur 78c7a3e0d, puis deploy:beide selon la règle (C2). Ensuite : mineurs des branches acceptées (UEBERGABE §5) | verdict K3-t3 (7 branches) |
| **dispoteam-modern** | **cf0db92d6** (code b7f5e90fb ; groupe c0c1337e9 ; étape SQL 628c58eef) | groupe étape 2 : dispoteam-gruppe 7/7, pglite 8/8, 6 mutants sur 7 (1 équivalent), portes 0/0, build 0 | dans l'ordre : ligne « Tom Leiter » ; fusion de l'audio 7f46fd4a0 et de `nimmtAuf`+« stoppt » ; P4 M1 (pas de bleu si l'onglet est caché) ; M2 (pas de repeint à chaque présence) ; M3 ESLint 0 ; M4 `dispo_status_setzen` (migration 150050) ; mineurs P4. Ensuite UN seul RENDU final | rien ; tout lui a été répondu. Écart déclaré : le groupe a été fait avant P4 |
| **droits-fuites** | **626cee9d9** (tour 3, au-dessus de 7da3731ce) | — (RENDU pas encore envoyé) | voisins, anciens mutants, manifeste, db-test, chaîne, puis RENDU | RENDU, puis relecture T3 à lancer |
| **anrufen-glocke** | **03af31c40** | tour 2 : 15 rouges sur 8aa6d3aea → verts ; 11 mutants serveur et 8 client tués ; 123 fichiers voisins ; ESLint 0 ; portes 0/0 ; build 0 | rien, il attend | verdict B2 |
| **ma-erreichbarkeit** | **cb83d208b** | tour 7 : 22 rouges sur 37575e946 → verts ; 13/13 mutants ; ERZEUGEN 40/40 ; chaîne 0 ; portes 0/0 ; build 0 | rien, il attend | verdict T7 |
| **okt** | **a1f8d7964** (verrou false, ACCEPTÉ par moi) | — | tour 3 demandé à 17:20 : MAJ-1 (tout chemin après la photo passe par traces / secours / relecture / rapport / rc 1), m-1 à m-8, option `--aus-secours` dans R6 | RENDU T3 |
| **H2-bis** | **4aeeb0f2c** | tour 7 : 9 rouges → verts ; 10/10 mutants ; 237 fichiers / 3896 tests ; build 0 ; portes 0/0 | rien, il attend | verdict T7 |
| **serene-H3** | tour 4 **0ea37c4cf** sur d61b5c158 (patchs SYNC/REPRISE-serene/h3-t4-*, ae2ec40c9) ; claude/serene-cray-0ys45e 49cd96fea | tour 4 rendu | il fait relire ses 4 grappes par ses propres relecteurs, puis RENDU final | RENDU final. Décidé : NON à lnLohnMonatZu / useGeschlosseneMonate (décision du 28.10), pas de tour 3 pour d5#2 |

**Jetons (§7 de la passation)** : la carte est exacte, avec trois corrections.
- ma-erreichbarkeit tient maintenant **74, 12830, 12874, 12973, 13024, 13083, 13087**. Les lignes 12874, 12973 et 13083 sont nouvelles au tour 7 et en relecture.
- K3 assistant : **281** est ajoutée.
- droits-fuites : 6 lignes pour `toggleAb` (liste dans `lots/droits-fuites.md`).
- styles.js 3604 (K3). roles.js : à compte constant (dispoteam).

**Migrations par lot** : voir E4. Aucune n'est posée.

**À la bascule** : chaque fenêtre réécrira son `lots/<lot>.md` avec son état final (je le leur demanderai, voir F). Le prompt de chaque nouvelle session = ce fichier `lots/<lot>.md` + le skill `lauf4-lot` + une ligne : « tu es la reprise du lot X ; ta première action : `git fetch`, vérifier que ta tête = celle du fichier, puis le prochain geste du §10 ». Rien d'autre à ajouter.

## B. Relectures

### B1. En vol chez moi

Elles ne transfèrent pas. Si la preuve n'existe pas à la bascule, relance-la avec le prompt ci-dessous. Les prompts complets sont dans `relectures/*.md` sur cette branche.

| Relecture | Objet | Preuve attendue |
|---|---|---|
| K3-t3 | k3/fn-datencenter e40076eb6 (au-dessus de bc940d41e), k3/ecrans-2 42a4ac82d, k3/rouges 974376f61, k3/fin-telefon aab9a5d7f, k3/fn-retours ae59b7248 (au-dessus de e269fd2d9), k3/wiedervorlage-geteilt ed751c4b7, k3/fn-assistent bdd7212be (patch-id depuis 78c7a3e0d : 31ad4b2e…) | coord/preuves-k3-t3, PREUVE.md |
| anrufen B2 | coord/anrufen-glocke, de 8aa6d3aea à 03af31c40 (patch-id 9dae76b85068 ; depuis a569f7168 : f96b1305ea51) | coord/preuves-anrufen, PREUVE-B2.md |
| mae T7 | coord/ma-erreichbarkeit, de 37575e946 à cb83d208b (patch-id ede226a651449261) | coord/preuves-mae-t4, PREUVE-T7.md |
| h2b T7 | coord/h2-bis, de 8587f0f62 à 4aeeb0f2c (ensemble 3d4b27dbb1b89f5ec788b56fe858d00d070646db) | coord/preuves-h2b-t3, PREUVE-T7.md |
| droits-fuites T3 | pas encore lancée (RENDU attendu, tête ≥ 626cee9d9) | coord/preuves-df-t3 (à créer) |

R6-T2 est rendue : REJETÉE, voir ANTWORTEN 17:20.

### B2. Verdicts rendus mais pas encore transmis

Aucun. Tous les verdicts arrivés ont été envoyés à leur fenêtre.

### B3. Rouges admis

- `sim5-t6u ⑨` : présent sur 78c7a3e0d. k3/rouges le remet au vert ; en relecture.
- `flex-zeilen` (TeamleiterBereich:438/440) : présent sur la base, même branche k3/rouges.
- `n486` : présent sur la base, selon droits-fuites.
- `audit-g6/g6-eigen-viele-pglite ②` : chronométrage. Rouge sous la charge de la suite entière seulement ; à rejouer seul.
- `audio-branche` (dispoteam-audio-branche.test.jsx) : rouge VOULU (6/8) sur la branche audio seule. Vert (8/8) chez dispoteam-modern une fois branché et fusionné.
- `kontrollen ①` et `liens ⑦` : rouges d'artefacts, refabriqués par la chaîne du train.
- `josan-v2-001` : peut dépasser 20 s sous charge (K3 l'a joué avec `--testTimeout=60000`).

## C. Déploiement t21 et train suivant

1. **Tête finale** : `k3/deploy-t21` = **e3cbfb137**. Je ne connais pas l'index du build : K3 le donne dans son RENDU de déploiement. L'index servi aujourd'hui est **index-BColqOPm.js** (78c7a3e0d).
2. **g6** : les temps ne sont pas encore mesurés (la suite entière tourne toujours). Règle donnée à K3 :
   - vert seul sur t21 → rouge de charge, **GO deploy:beide**, puis sha et index rendus ;
   - rouge seul sur t21 et vert sur la base → STOP, et il le rend.
   Je mettrai à jour ici les deux chiffres en ms, puis l'index servi vérifié.
3. **Train 22** : c'est **K3** qui le fait, comme t21, depuis la prod d'alors. Ordre de fusion :
   1. les branches K3 acceptées par K3-t3 : rouges d'abord, puis datencenter, retours, assistent, ecrans-2, fin-telefon, wiedervorlage (avec sa migration 150000 posée AVANT) ;
   2. H2-bis, si T7 est accepté ;
   3. anrufen-glocke, si B2 est accepté. Migration 140200 posée AVANT. Ses 6 corrections ESLint en font partie ;
   4. ma-erreichbarkeit, si T7 est accepté (migrations 120600 et 150200 posées AVANT) ;
   5. dispoteam-modern, quand son RENDU final est relu et accepté. Migrations 140000, 140100, 150050 et 150100 posées AVANT, dans cet ordre ;
   6. droits-fuites, quand T3 est accepté (migrations 120000 à 120500 AVANT). C'est le plus risqué : seul, ou en dernier.

   Règle : ne fusionner que l'accepté. Toute migration est posée sur le staging, puis vérifiée, puis posée en prod, AVANT le déploiement du client qui la lit.
4. **Retour arrière** : aujourd'hui **c8c924263 / index-8ROKSHYF.js**. Dès que t21 est en prod, le retour arrière devient **78c7a3e0d / index-BColqOPm.js**.

## D. Gestes qui te reviendront

1. **Poser une migration** :
   - Je n'en ai posé AUCUNE aujourd'hui, donc je ne peux pas te donner une commande « déjà jouée ce jour ».
   - La voie disponible dans l'environnement est l'API de gestion Supabase, en écriture : `POST https://api.supabase.com/v1/projects/<ref>/database/query`, avec `Authorization: Bearer $SUPABASE_ACCESS_TOKEN` et le corps `{"query": "<contenu du fichier .sql>"}`.
   - `<ref>` est le sous-domaine de `VITE_SUPABASE_URL_STAGING` pour le staging, de `VITE_SUPABASE_URL_PRODUKTION` pour la prod.
   - Étapes :
     1. rejouer d'abord le fichier en local : `node scripts/db-apply.mjs`, et le banc pglite du lot ;
     2. poser sur le STAGING ;
     3. vérifier par la lecture seule : la fonction existe (`select proname from pg_proc where proname=…`), les politiques (`pg_policies`), et la ligne dans `supabase_migrations.schema_migrations` si le fichier l'insère ;
     4. vérifier aussi l'idempotence, en rejouant le fichier sur le staging ;
     5. alors seulement, poser en PROD et vérifier de même.
   - Lis `docs/DB-BOOTSTRAP.md` et `scripts/lib/migrations-bootstrap.mjs` (l'ordre réel de la prod).
   - Les dernières migrations posées en prod viennent d'avant le 06.11. Pour la liste exacte, fais une lecture seule de `supabase_migrations.schema_migrations order by version desc limit 20`.
   - Je ne l'ai pas mesurée aujourd'hui.
2. **Les interrupteurs** `lohn:sammelruecknahme` et `abwesenheit:selbstrueckzug` :
   - Ce sont des clés du drapeau `read_from`, dans la table **`app_config`** (key=`read_from`, value jsonb), lu au démarrage par `src/data/backendFlag.js`.
   - Valeur attendue : `"an"`. Exemple : `update public.app_config set value = value || '{"abwesenheit:selbstrueckzug":"an","lohn:sammelruecknahme":"an"}'::jsonb where key='read_from'`.
   - **À faire seulement après le déploiement de fn-retours**, sur le staging puis en prod. Vérifie avec `select value->>'abwesenheit:selbstrueckzug' from app_config where key='read_from'`.
   - Avant d'écrire, demande à K3 la forme exacte attendue (repository.js:281 `SELBSTRUECKZUG_SCHALTER` et `echtzeitKarte.js:162`), pour éviter une valeur que le code ne reconnaît pas.
3. **R6** :
   - Après acceptation du tour 3 d'okt, utilise SA tête acceptée, pas a1f8d7964.
   - `--erwartet` : 21 en staging et 14 en prod étaient justes à 16:45. **Refais l'essai à blanc juste avant** : si le nombre a changé, c'est le nouveau qui compte (l'essai à blanc donne le nombre exact).
   - Procédure : UEBERGABE §3 (lever le verrou en local seulement, puis staging et prod avec `--pruefen`, puis `git checkout --` du cadre).
4. **Lecture seule de la prod** : le script est `outils/lancer-ro.mjs` sur cette branche, tel quel, sans secret. Il lit `SUPABASE_ACCESS_TOKEN` et `VITE_SUPABASE_URL_PRODUKTION` dans l'environnement. Usage : `node lancer-ro.mjs entree.json sortie.json`, où `entree.json` = `{"nom":"select …"}`.
   - Mon environnement a les mêmes noms de variables que le tien : CLOUDFLARE_API_TOKEN, SUPABASE_ACCESS_TOKEN, VITE_SUPABASE_URL/KEY_PRODUKTION/STAGING, JOSAN_V10_KAMPAGNE_PASSWORT.
   - **CLOUDFLARE_ACCOUNT_ID** : absent chez moi aussi, et absent de wrangler.jsonc. Pourtant K3 a déployé 78c7a3e0d avec ce même jeu : wrangler résout le compte depuis le jeton. Ce n'est donc pas bloquant ; si wrangler le demande, utilise `request_credential`.
   - **Aucune clé service_role** dans l'environnement. Les outils de réparation passent par l'API de gestion (SUPABASE_ACCESS_TOKEN), voir `scripts/reparatur/_rahmen.mjs` sur la branche d'okt.
5. **Tâches programmées de ma session** :
   - « Canal passation LAUF 4 » (toutes les heures, à :56) ;
   - une relève de coord/kanal toutes les 30 s, par une boucle locale.

   Aucune veille lauf4-veille de 30 min ne tourne chez moi aujourd'hui. À la bascule, recrée chez toi :
   - une relève de tes fenêtres (`ReadNotifications` suffit, les RENDUs arrivent en message) ;
   - si tu veux, une veille de 30 min (skill `lauf4-veille`).

   Je désactiverai ma tâche horaire à la bascule.

## E. Décisions et Wilfrid

1. **Depuis la passation (16:55)** :
   - okt : verrou accepté ; R1 sans objet en prod, on ne le joue pas ; staging-sol limité au staging ; factory-reset fermé ; tour 3 R6 demandé ;
   - serene : NON à lnLohnMonatZu et useGeschlosseneMonate, pas de tour 3 pour d5#2 ;
   - Wilfrid : la bascule se fait seulement sur son ordre, donné dans ton compte.

   Aucune autre demande de Wilfrid non couverte par un lot.
2. **Rappels à Wilfrid** :
   - Faits aujourd'hui (au moins une fois) : « Plan senden » KW46, push des 12 comptes Dispo, bannir master et chefin et changer le mot de passe commun, relancer les 26 invitations.
   - Restent :
     - les mêmes, tant qu'il ne confirme pas qu'ils sont faits ;
     - **relier la MA réelle sans fiche** (pas encore dit en détail : demande-lui de la relier dans l'app ; le compte se trouve par une lecture seule, profiles sans mitarbeiter_id, rolle=mitarbeiter, hors comptes test).
3. **Lots futurs** (aucun n'est cadré, à toi de les cadrer) :
   - lenteur ;
   - maId dans ist : l'écrivain d'ist doit porter maId (106 entrées sans maId aujourd'hui, elles sortent de la fenêtre MA dans ~51 jours) ;
   - garde serveur sur `state:dispomsgs` (limite déclarée par modern) ;
   - mise à jour de GO.md ;
   - mineurs K3.
4. **Migrations** : réservées 120000–120500, 120600, 140000, 140100, 140200, 150000, 150050, 150100, 150200. Rien n'a été réservé depuis. **Le prochain numéro libre est 20261106150300.**

## F. Ordre de bascule (au signal de Wilfrid dans ton compte, recopié dans FRAGEN.md)

1. **Je ne coupe JAMAIS au milieu de** :
   - un `deploy:beide` (K3), parce que le staging et la prod divergeraient ;
   - un outil de réparation en `--anwenden` (photo prise, écriture en cours) ;
   - une pose de migration.

   Si l'un d'eux tourne, j'attends sa fin et sa vérification (curl ou --pruefen).
2. Ensuite, dans cet ordre, je demande à chaque fenêtre : « pousse tout, réécris `lots/<lot>.md` avec l'état final, réponds "arrêtée", puis ne fais plus rien ». Ordre :
   1. les fenêtres qui attendent un verdict (anrufen-glocke, ma-erreichbarkeit, H2-bis) ;
   2. okt ;
   3. droits-fuites ;
   4. dispoteam-modern ;
   5. serene-H3 ;
   6. K3 en dernier, après son déploiement.
3. Je transmets les verdicts encore en vol, s'ils arrivent, dans ANTWORTEN.md. Ce que je ne peux pas finir, je l'écris ici comme « à relancer ».
4. Je désactive ma tâche horaire, j'arrête ma boucle de 30 s et j'écris « BASCULE FAITE » avec l'état final dans ANTWORTEN.md.
5. Toi : `git fetch`, tu relis ce fichier, puis tu ouvres une session par lot vivant, dans l'ordre de la passation §12.4.

---

## MISE À JOUR 17:30 UTC — usage presque épuisé chez l'ancien coordinateur (Wilfrid)

**Ordre envoyé à TOUTES les fenêtres** : tout committer et pousser maintenant (le travail inachevé dans un commit « WIP »), passation détaillée OBLIGATOIRE, puis plus rien de nouveau.

**Verdicts et décisions depuis 17:25 :**
- **anrufen-glocke tour 2 (03af31c40) : ACCEPTÉ.** Preuve : coord/preuves-anrufen, PREUVE-B2.md, 483ef2a40.
  - Il entre au train 22, avec la migration 140200 posée AVANT le client.
  - Tour 3 NON bloquant : n1, une fonction structuralSharing qui garde aussi les clés Symbol ; n2 ; n3, les bancs K3, S1, S2, S5, S8 et K9 ; n4, refuser une paire de parenthèses vide ; n5, le commentaire du stichtag.
  - n6 (un compte test en rôle disposition reçoit anrufen_ma, qui est une clé et non un numéro) : limite ACCEPTÉE.
- **okt R6 tour 2 : REJETÉ.** Preuve : coord/preuves-r6, PREUVE-R6-T2.md, e43724d3e.
  - MAJ-1 : dans woche-ersetzen.mjs (l.560 et 569-573), un CAS qui échoue après la photo sort sans trace ni secours.
  - Le tour 3 est demandé :
    - toute sortie après la photo passe par : traces, sinon secours, puis relecture, rapport, et rc 1 ;
    - m-1 : zu_gross mesure la charge exacte envoyée ;
    - m-2 : details null ne vaut pas « différent » ;
    - m-3 : la garde voit aussi une clé coupée et un import de constante ;
    - m-4 : garde if-main dans staging-sol ;
    - m-5 : fichier de secours sans aucun nom, reconnu par PROD_SICHERUNG et ignoré par git, refus si JOSAN_SICHERUNG_DIR manque, et option R6 `--aus-secours` ;
    - m-6 : woche-leeren a aussi un secours ;
    - m-7 : tuer les mutants A5, A7, A9 et B3 ;
    - m-8 : nurLesend reconnaît le nom entre guillemets.
  - R6 n'est PAS joué.
- **K3 t21 : STOP, puis 3 correctifs ACCEPTÉS** (je les ai relus moi-même) :
  - `k3/anrufen-a-audit` **41f3c7a0f** (patch-id 673ef3a06861) : SERVEUR_SQL déclare umgeleitet et ohne_empfaenger. Preuve relue : 20261031123600, lignes 319-320.
  - `k3/fn-datencenter-fix` **e9181ce93** (cbbace985c93) : queryKey ["abschluss","befundMonateZu",…] (la carte echtzeit reste IDENTIQUE), préfixe `josan.datencenter.` dans ERLAUBTE_PREFIXE, title sur le bouton grisé de DatencenterPlan.jsx:36 (S38).
  - `k3/fn-kette-fix` **f4597b0d7** (f9b711e59980) : title sur « Abbrechen bestätigen » (S38).
  - **GO conditionnel donné à K3 pour deploy:beide, sans repasser par moi :**
    - (a) suite entière finie, avec pour seuls rouges sim5-t6u ⑨, flex-zeilen et g6 ② (charge), ou des rouges couverts par les 3 correctifs ;
    - (b) les 3 correctifs fusionnés dans t21, et les 5 suspects verts quand on les joue seuls ;
    - (c) chaîne au point fixe, 2 portes à 0, banc lauf4 à 0, build à 0, bancs des fichiers touchés à 0 ;
    - (d) App.jsx 22520, roles.js 1901, styles.js 21440.
    - Pas de deploy:beide si l'usage ne suffit pas pour le finir ET le vérifier.
    - **Le nouveau coordinateur vérifie la prod par curl** : l'index servi doit changer et correspondre au build de t21. Sinon, la prod reste sur 78c7a3e0d.
- **Relectures encore en vol chez moi** (elles mourront avec ma session ; relance-les avec relectures/README.md si la preuve n'apparaît pas) :
  - K3-t3 → coord/preuves-k3-t3 ;
  - mae T7 → coord/preuves-mae-t4 PREUVE-T7 ;
  - h2b T7 → coord/preuves-h2b-t3 PREUVE-T7.
  - droits-fuites T3 : NON lancée. Son RENDU n'est pas encore arrivé.
- **Passations détaillées reçues :** anrufen-glocke (374 lignes), ma-erreichbarkeit (331), serene-h3 (373), h2-bis (276).
  - Attendues : k3, dispoteam-modern et droits-fuites (déjà écrite en version courte), okt (version courte).
  - Celle de dispoteam-modern est sur SA branche : docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/DISPOTEAM-MODERN-UEBERGABE.md. Si elle n'est pas recopiée ici, prends-la là-bas.

## MISE À JOUR 18:30 UTC+1 — état des fenêtres après l'ordre « tout enregistrer »
| Fenêtre (session) | Tête poussée | Passation | État / prochain geste pour le repreneur |
|---|---|---|---|
| K3 (session_01UVC4SuM3L5N4KTrE9mbG9z) | k3/deploy-t21 e3cbfb137 | lots/k3.md 912b85f73 | mesure g6 en cours ; t21 NON déployé à 18:30 (prod sert index-BColqOPm.js). GO conditionnel a–d inchangé. Relecture K3-t3 en vol (sous-agent du coordinateur). |
| droits-fuites (session_01UVC4SqbcZywXvJyZBfckBN) | coord/droits-fuites bd3a9f153 | lots/droits-fuites.md 8fa111f66 | ARRÊTÉE. Relancer une session avec son PROMPT DE REPRISE. Reste : tests voisins, mutants B2, manifeste, db-test, chaîne, portes, puis RENDU tour 3 → relecture. |
| ma-erreichbarkeit (session_01UVC4Sv2yfRzuGE9wcGDXGk) | cb83d208b | lots/ma-erreichbarkeit.md b253ec853 | tour 7 REJETÉ (MJ1'). Attend « go tour 8 » ; non donné, faute d'usage. Le repreneur le donne. |
| H2-bis (session_01UVC4SuXeoQ2iyF7Yk5PA7x) | coord/h2-bis 4aeeb0f2c | lots/h2-bis.md d1272a9a5 | arbre propre ; attend le verdict T7 (sous-agent du coordinateur ; PREUVE-T7 attendue sur coord/preuves-h2b-t3). Si elle n'existe pas à la bascule : relancer la relecture (prompt dans relectures/README.md). |
| anrufen-glocke (session_01UVC4SuiYeGLPeaCpm3Ppfh) | 03af31c40 accepté | lots/anrufen-glocke.md 7091601e9 | ACCEPTÉ → train 22, migration 140200 posée AVANT ; tour 3 n1–n5 non bloquant. |
| okt (session_01UVC4Suq5JXKNDi1vPkzwr2) | coord/okt-umschluesseln a0420205c (R6 tour 3) | lots/okt.md f9815ba25 (18:01, PÉRIMÉE) | rafraîchissement demandé ; RENDU tour 3 à relire (base 9d71d4b25/a1f8d7964, preuve tour 2 e43724d3e). R6 non joué. |
| dispoteam-modern (session_01UVC4St8ax21RmA63oyXmSA) | coord/dispoteam-modern 61f605bdd (M1–M4) | lots/dispoteam-modern.md = cf0db92d6 (17:56, PÉRIMÉE) | rafraîchissement demandé ; migration 150050 écrite NON posée. Reste : Tom Leiter, fusion audio 7f46fd4a0 + nimmtAuf « stoppt », mineurs, RENDU final unique. |
| serene-H3 (session_01UVC4StnbSuGa6tkEU2dNzF) | voir lots/serene-h3.md | da257b33e | ARRÊTÉE ; chat+backup rejeté (401 en pleine photo perd une semaine) ; verwaltung, Fahrgemeinschaft et portes à relancer. |
| dispoteam-alle / dispoteam-audio / notfall-sakra-A | — | lots/*.md | CLOS. Migrations 140000/140100 reprises par dispoteam-modern. |

## MISE À JOUR 18:50 — t21 EN PROD
PROD = 0da52d588 / index-CQvIsAM2.js (staging, josan-cockpit.de et www revérifiés par curl par le coordinateur). Retour arrière : 78c7a3e0d / index-BColqOPm.js. Aucune migration posée. Interrupteurs éteints (fn-retours pas déployé).
Toutes les passations sont poussées ; index complet en §13 de UEBERGABE-KOORDINATOR.md.

## MISE À JOUR 18:55 — B3 « Rouges admis » n'est PLUS admis
Ordre de Wilfrid : tous les rouges tolérés doivent être corrigés. Voir lots/rouges-toleres.md et §13.7 de UEBERGABE-KOORDINATOR.md. Un train futur ne déploie plus avec ces rouges ; seule exception, une décision explicite du coordinateur, motivée et datée.

## BASCULE FAITE — 06.11 ~18:45 UTC (19:45 UTC+1)
- PROD = 0da52d588 / index-CQvIsAM2.js : staging, josan-cockpit.de et www revérifiés par curl à la bascule. Retour arrière : 78c7a3e0d / index-BColqOPm.js. Aucune migration posée le 06.11. Interrupteurs éteints.
- Toutes les fenêtres sont ARRÊTÉES, tout est poussé. Aucun deploy, aucun --anwenden, aucune pose en cours.
- Tâche horaire trig_01JRXAUtkNFrk5uvij2vk4eQ DÉSACTIVÉE, boucle de 30 s arrêtée. Relectures K3-t3 et H2-bis T7 ARRÊTÉES sans verdict.
- Sha de passation (lots/) : k3 a594568a4 · rouges-toleres a594568a4 · droits-fuites 8fa111f66 · ma-erreichbarkeit 902e68bc7 · h2-bis d1272a9a5 · anrufen-glocke 45f5e5803 · okt 2c3b9c5c3 · dispoteam-modern ee9b93434 · serene-h3 da257b33e · dispoteam-alle, dispoteam-audio et notfall-sakra-A 8b4ff5513 (clos).
- Têtes finales :
  - k3/deploy-t21 0da52d588 (en prod) ;
  - coord/droits-fuites bd3a9f153 (T3 non rendu) ;
  - coord/ma-erreichbarkeit e1ce6a5f8 (tour 8 : points 1 à 4 faits, point 5 en WIP non rejoué, point 6 sans code) ;
  - coord/h2-bis 4aeeb0f2c ;
  - coord/anrufen-glocke 935734250 (tour 3 ; le tour 2 03af31c40 est accepté) ;
  - coord/okt-umschluesseln a0420205c (T3 RENDU : patch-id f09965ccdcb3 depuis a1f8d7964, mutants 24 sur 24) ;
  - coord/dispoteam-modern bdadb5e5a (WIP groupe).
- RELECTURES À RELANCER PAR TOI, dans cet ordre conseillé :
  1. K3-t3 : k3/rouges 974376f61, fn-datencenter e40076eb6, ecrans-2 42a4ac82d, fin-telefon aab9a5d7f, fn-retours ae59b7248, wiedervorlage-geteilt ed751c4b7, fn-assistent bdd7212be ;
  2. H2-bis T7 (4aeeb0f2c) ;
  3. okt R6 T3 (a1f8d7964..a0420205c ; preuve T2 e43724d3e) ;
  4. anrufen T3 (03af31c40..935734250, 830cecf23a5d) ;
  5. serene-H3 : verwaltung, FG, portes ;
  6. puis, une fois rendus : mae T8, droits-fuites T3, dispoteam-modern final (2cf3a1ca2 → tête).
- À lire aussi : §13.7 (rouges tolérés, ordre de Wilfrid) et §13.8 (problèmes serveur et gate-sweep ouverts) de UEBERGABE-KOORDINATOR.md.
