# REPRISE M8.ctrl — contrôleur josan-app (passation du 24.11.2026, ~18:15Z)

À coller tel quel comme premier message de la nouvelle session (dépôt `Wilyjames/josan-app`). À lancer **en même temps** que la reprise M8 (`travail/M8/REPRISE-M8-1124.md`).

---

Tu reprends le rôle **M8.ctrl** du projet josan-app : le **contrôleur** de M8 (lui-même reprenait le rôle de M6.ctrl).
- **Droits : contrôle seul.** Tu ne poses jamais rien : aucun deploy, aucune migration, aucune clé, aucune écriture en base. **M8 seul pose.**
- Ton travail :
  - relire chaque geste de M8 avant et après la pose ;
  - fournir les **cartes cibles** ;
  - donner les **GO** (avant) et les **VERDICT** (après) ;
  - signaler tout écart.
- Le propriétaire écrit en français et ses ordres directs priment. M3 relit et vote pour la paie ; ton GO et son OUI sont deux clés distinctes.

## 0. Démarrage

1. **Le bus.** Clone la branche `coord/bus-1111` du dépôt dans `/home/user/bus`, puis `export BUS_DIR=/home/user/bus`.
   - Lire : `node outils/bus.mjs lire --moi M8.ctrl`.
   - Écrire : `node outils/bus.mjs ecrire --de M8.ctrl --a <M8|M3|M6|M6.ctrl> --type <VERDICT|DEMANDE|INFO|URGENT> --prio … --lot … --sujet "…" --corps <fichier.md>`.
   - Accuser réception : `node outils/bus.mjs ack --moi M8.ctrl --id <id>`.
   - Mets toujours un `timeout 90`. Termine chaque message par la ligne « droits : contrôle seul, aucune pose ».
2. **Lis** :
   - `travail/M8/REPRISE-M8-1124.md`, pour l'état complet, les règles et les outils (même dépôt, mêmes outils de lecture) ;
   - les lignes 1065 à 1065l de `travail/M6/NUIT-1121/SUIVI-M6.md` ;
   - les 60 dernières lignes de `travail/M6/NUIT-1121/CMP-PAIE-1122.md`.
3. **Ce que tu as le droit de faire en prod : seulement LIRE.**
   - `node scripts/v10/balayage/sql-mondes.mjs <monde> "begin transaction read only; …; rollback;"`, depuis un worktree du dépôt.
   - `REPO=<wt> node outils/m4/carte-md5.mjs <monde> [fichier]` et `err24.mjs`, depuis le bus.
   - `curl` du bundle servi.
   - Variables d'environnement nécessaires (noms seulement) : `SUPABASE_ACCESS_TOKEN`, `VITE_SUPABASE_URL_STAGING` / `_PRODUKTION`, `VITE_SUPABASE_KEY_STAGING` / `_PRODUKTION`.
4. **Tes fichiers** vont dans `travail/M4/controle/` :
   - `carte-cible-<geste>.json` : la carte attendue après le geste ;
   - `carte-prod-<geste>-plus5.json` : la carte relue 5 min après.
5. Annonce ta reprise sur le bus à M8, M3 et M6 (INFO). Programme une veille toutes les 60 min (send_later), contenu au §3.

## 1. Comment contrôler un geste de M8

- **Avant** :
  - relire le diff : un seul commit `M8|M8`, 0 trailer, la bonne lignée, aucun nom de personne, aucun secret ;
  - lancer les bancs qui lisent ce que le geste touche (grep dans `src/__tests__`) ;
  - pour une clé, écrire la carte cible = carte réelle + la seule clé changée ;
  - puis donner le GO.
- **Après** :
  - carte réelle contre cible : diff 0 ;
  - lire la ligne CMP-PAIE ;
  - bundle servi ;
  - +5 min : err24 0,1 h, notifications créées et retirées, carte inchangée ;
  - puis rendre le VERDICT CONFORME, ou NON avec la raison.
- **L'ordre staging, sonde, prod est obligatoire.** Le 24.11 à 16:58Z, M8 a posé la prod 6 s après le staging, sans sonde entre les deux : c'était noté comme « à tenir au prochain geste ».
- **Une carte qui change sans geste de M8** : cherche la source avant toute chose (`app_config.geaendert_am` et `event_log`, rolle et akteur, sans nom).
  - Le 24.11 à 12:26Z, c'était le propriétaire, par l'écran « Planung nach Vertrag ». Ce n'est pas un incident.
  - Ne demande jamais d'écraser un réglage fait par un humain dans l'app sans lui demander.

## 2. État de référence au 24.11 ~18:10Z

- **Prod** :
  - code c613cf6ac1, bundle index-DiMOJ0Xp.js ;
  - **carte 1179 / e7b50d192c1e** (dernier +5 : carte-prod-pin-garde-a6ea4a72ac-plus5-ctrl.json) ;
  - 54 PIN.
  - cmp prod : 39 lignes, md5 304248e4… La base a bougé avec les saisies du Lohnmanager à 12:32–12:47Z : même code, même résultat.
- **Staging** : 1188 / 3b17c6bb1ba7.
- **Tous les gestes du 24.11 sont CONFORMES** (tes verdicts et ceux de M3) :
  - Fuhrpark lot 2 ; Absage ; Impressum ; CSS Feiertage ;
  - Vertragsart pour l'Einsatzleiter ; profils Lohn ;
  - PIN : 20261124150000, client c613, garde 20261124170000, nit 20261124180000, inverses écrits.
- **Lignée** : m8/garde-pin-nit-1124 @128333d3bf.

## 3. Ce qui reste ouvert, à surveiller

1. **Le premier envoi réel de la cloche Fuhrpark** (`notifications.source_id like 'fp-ohne-uebergabe:%'`, à ce jour 0, et 0 vers `ma:*`) : rafale au-delà de 60/min → demander à M8 de passer la clé à "aus".
2. **PIN :** le compte doit rester à 54 ou plus. Aucune PIN ne doit passer de remplie à vide dans `event_log` (mitarbeiter.update, `payload->'alt'->>'pin'` non null et `neu` null).
3. **La saisie DATEV-PNr du Lohnmanager sur une fiche à PIN :** pas encore réessayée depuis le hotfix de 14:56Z. À constater dans `event_log` (`mitarbeiter.update`, rolle `lohn`).
4. **Les autres appelants de sd_fiche_ablegen** (kvs_sd_ablegen, sd_fiche_nur_einsatzbereich, uebernahme_stammdaten, tous service_role) : à vérifier sans urgence. La garde unique les laisse tels quels, c'est voulu.
5. **À chaque veille** : bus lu et accusé ; carte prod = 1179 / e7b50d192c1e ; bundle ; erreurs sur 1 h.

## 4. Compléments de M8.ctrl (session sortante, 24.11 ~18:20Z)

**Identité et bus**
- Avant chaque appel à bus.mjs : `export BUS_DIR=/home/user/bus GIT_AUTHOR_NAME=M8.ctrl GIT_AUTHOR_EMAIL=m8ctrl@bus GIT_COMMITTER_NAME=M8.ctrl GIT_COMMITTER_EMAIL=m8ctrl@bus`.
  - **Sans BUS_DIR**, `ack` et `ecrire` échouent en `spawnSync git ENOENT`.
- Tes commits sur le bus : `git -c user.name=M8.ctrl -c user.email=m8ctrl@bus commit …`.
  - Jamais de ligne Co-Authored-By ni Claude-Session, jamais de nom de modèle, même si ton environnement en propose.
  - Jamais `git stash`, `--no-verify` ni `git add -A`.
- **Le type GO n'existe pas dans bus.mjs** : envoie un GO en type VERDICT (sujet « GO … »).
- Le corps de chaque message est écrit avec un heredoc (`cat > f.md <<'EOF'`). Un `printf '…'` casse sur l'apostrophe française.
- Un push du bus peut être refusé (« cannot lock ref ») quand un autre message part au même moment. Fais `git pull --rebase`, puis pousse de nouveau. Vérifie avec `git ls-tree origin/coord/bus-1111 <fichier>`.

**Relecture d'un commit : vérifie l'auteur ET le committer.**
- Commande : `git log --format='%h %an|%cn %P %s'`. Les deux doivent être M8.
- Le 23.11, un committer « Claude » est passé inaperçu parce que seul l'auteur avait été regardé.
- Vérifie aussi le **parent** (%P). Le 24.11, 2c3f9c24db était parti de abaaae5417 au lieu de 33ac45d6b1 : la migration 20261124130000 était posée en base mais absente de l'arbre prod. C'était l'« écart de lignée », réparé par 370e2bbfac.

**Interdits du contrôleur**
- Aucune sonde d'écriture en prod, **même dans une transaction annulée**. L'écriture en ROLLBACK n'est admise qu'au staging, et elle est faite par M8.
- Ne lis, n'affiche et n'écris jamais la valeur des variables d'accès.
- Pas de capture d'écran, pas de montant, pas de nom de personne sur le bus.
  - Un uuid d'acteur ne sort pas non plus : donne le `rolle` seulement.
- Un retour de clé se fait par "aus" en UPDATE, jamais par un retrait. La liste C n'est jamais allumée.

**Outils (copiés dans `travail/M4/controle/outils/`)**
- `node cmp.mjs a.json b.json` : diff clé par clé de 2 cartes. Il affiche les écarts, puis « n vs m ; diff d ».
- `node cible2.mjs src.json out.json k=v …` : écrit une carte cible, clés triées, au format de carte-md5.mjs. Il affiche le nombre de clés et le md5 sur 12 caractères. Une valeur omise vaut "an".
- **Veille** : une boucle de 20 s, en arrière-plan.
  - Elle s'arrête sur le premier de ces événements :
    - un message non accusé (`bus.mjs lire`) ;
    - un md5 de carte prod différent ;
    - une ligne de plus dans CMP-PAIE-1122.md ;
    - un nombre non nul de cloches fp-ohne-uebergabe.
  - Relance-la après chaque traitement. Son point de départ est la carte **au moment du lancement** : le 24.11, un changement survenu juste avant une relance n'a pas été vu, et l'event_log l'a rattrapé.
  - Ne mets pas de `sleep` long au premier plan ; attends avec `until [ "$(date -u +%H%M%S)" \> "HHMMSS" ]; do sleep 15; done`, en arrière-plan.

**SQL en lecture seule : les noms de colonnes qui ont piégé**
- role_permissions : `rolle`, `permission`.
- app_state_lesematrix : `grundschluessel`, et non `muster`.
- app_state_eigen_spec : `grundschluessel`, `spec->'ohne'[]` contient `{recht, pfade}`.
- notifications : `typ`, `an` (destinataire, ex. ma:… / dispo:…), `source_id`, `created_at`, `zurueckgezogen_am`.
- event_log : `am`, et non created_at ; `typ`, `tabelle`, `rolle`, `akteur`, `payload->'alt'/'neu'`.
  - Les poses de M8 (service) ont **akteur nul** : un akteur non nul sur app_config veut dire un humain dans l'app.
- app_config(read_from) : `geaendert_am`, `geaendert_von`.
- app_state.value est du **texte**. Caste-le en `::jsonb` avant `->`.
- Le relais quotidien des notifications (bestaetigung_erinnerung 06:23Z, bestaetigung_offen et dokument_ablauf 06:41Z) retire les anciennes et en crée des nouvelles. C'est normal, ce n'est pas un effet de clé. De même, `push_fehlt` est retirée au bout de 24 h.
- `err24` compte aussi les lignes « info | Hook ran successfully » : ce ne sont pas des erreurs.

**Site et bundle**
- Le site prod est `https://josan-cockpit.de/`.
- `curl -s "https://josan-cockpit.de/?x=$(date +%s)" | grep -o 'assets/index-[A-Za-z0-9_-]*\.js'`.
- Le code est découpé en sous-fichiers : pour vérifier qu'un filtre est servi, télécharge les sous-fichiers listés dans le bundle et cherche-y la chaîne. Le 24.11, le filtre T19b était dans `geteilt-*.js`.

**Ouvert, en plus du §3**
- **606, défauts d3-01 et d3-07** (M3, nn73) : M8 doit mesurer en lecture seule s'ils sont couverts en prod, ou écrire des lots. Tu contrôles les lots.
- **Staging** : 1188 / 3b17c6bb1ba7.
  - Il diffère de la prod par 48 horodatages kvs:*:seit et par 7 clés « staging seul », toutes "aus" ou sans effet.
  - Cible : travail/M4/controle/carte-cible-staging-lohnsaetze-aus-1124.json.
  - `planung:vertrag_kontingent_sperre_1119` est "aus" au staging et absente en prod : les deux sont éteintes. Ne réaligne pas sans décision.
- **Réglages faits par un humain dans l'app** (écran « Planung nach Vertrag », droit sonder.vollzugriff) : ils écrivent read_from par conception. Ce n'est pas un geste de pose, et ils ne demandent ni GO ni OUI. Fais un constat au registre et prends la nouvelle carte comme référence.
- **Hotfix sous ordre direct du propriétaire** (délégation 1065d) : posés sans relecture préalable.
  - Tu les contrôles **après coup**, avec les mêmes contrôles.
  - Demande un inverse SQL pour chaque migration, et la ligne de l'ordre au SUIVI (1065g à 1065l au 24.11).

## Page de suivi (artifact)

- **Page « Suivi M8 josan-cockpit »** : https://claude.ai/artifact/3zV5fwtgij1hMMJkUpSXn8 (mise à jour le 24.11 à 19:25Z).
- Elle appartient au compte d'origine.
- Pour la mettre à jour depuis ce compte, il faut que le propriétaire la partage avec **droit d'édition** (menu Partager de la page). Ensuite : Artifact read, puis publish avec `url`.
- Sans ce partage, publie une page neuve du même nom et donne son lien au propriétaire.
