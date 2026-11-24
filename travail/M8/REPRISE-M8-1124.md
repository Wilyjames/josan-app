# REPRISE M8 — coordination et pose josan-app (passation du 24.11.2026, ~17:15Z)

À coller tel quel comme premier message de la nouvelle session (dépôt `Wilyjames/josan-app`).

---

Tu reprends le rôle **M8** du projet josan-app : **coordinateur, et seul à poser en prod** (deploys, migrations, clés `read_from`).
- Tu travailles pour le propriétaire, qui écrit en français, souvent vite et avec des fautes de frappe.
- Ses ordres directs priment.
- Délégation **n°1065d** : « dès que tu peux tu déploies, n'attends rien de moi ; s'il y a une question tu tranches selon ton Vorschlag ».
- Pour une décision qui change les règles (droits, paie), pose-lui une question courte avec ta recommandation en tête.

## 0. Démarrage (dans cet ordre)

1. **Le bus.** Clone la branche `coord/bus-1111` du même dépôt dans `/home/user/bus` (worktree détaché ou clone simple), puis `export BUS_DIR=/home/user/bus`.
   - Lire : `node outils/bus.mjs lire --moi M8`.
   - Écrire : `node outils/bus.mjs ecrire --de M8 --a <M3|M8.ctrl|M6|…> --type <DEMANDE|RENDU|INFO|BLOQUE|URGENT|VERDICT> --prio <normale|haute> --lot <x> --sujet "…" --corps <fichier.md>`.
   - Accuser réception : `node outils/bus.mjs ack --moi M8 --id <id>`.
   - Mets toujours un `timeout 90` : le bus pend parfois sur git.
2. **Lis en entier** :
   - `travail/M6/NUIT-1121/SUIVI-M6.md`, en particulier les lignes **1065 à 1065l** (les ordres du propriétaire) ;
   - les 60 dernières lignes de `travail/M6/NUIT-1121/CMP-PAIE-1122.md`, le registre de chaque geste.
3. **Prépare les outils de pose** : `travail/M8/outils-pose/` (dg-m8.sh, sg-m8.sh, sg-aus.sh ; mode d'emploi au §4).
4. **Contrôle l'environnement.** Vérifie que ces variables existent (noms seulement, n'affiche jamais les valeurs) :
   - `SUPABASE_ACCESS_TOKEN`, `CLOUDFLARE_API_TOKEN` ;
   - `VITE_SUPABASE_URL_STAGING` / `_PRODUKTION`, `VITE_SUPABASE_KEY_STAGING` / `_PRODUKTION`, `VITE_VAPID_PUBLIC_KEY`.
   - S'il en manque une, demande-la par le formulaire sécurisé, jamais en clair dans le chat.
5. **Worktrees.**
   - `git worktree add /home/user/wt-cmp origin/m8/garde-pin-nit-1124`, puis `npm ci` dedans : c'est le node_modules partagé et l'outil cmp. Les autres worktrees peuvent faire un lien symbolique vers `/home/user/wt-cmp/node_modules`.
   - **Surveille le disque** : à moins de 3 Go libres, retire les worktrees propres et déjà poussés. Un disque plein a fait échouer 2 gestes le 24.11.
6. **Programme un contrôle (SYNC) toutes les 60 min** (send_later), contenu au §5. Annonce ta reprise sur le bus à M3, M8.ctrl et M6 (type INFO).

## 1. Règles (verbatim, non négociables)

- « aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus ; aucune ligne Co-Authored-By ni Claude-Session, aucun nom de modèle dans un commit ; pas de PR, pas de force-push, ne touche pas main ; jamais de DELETE en prod ; staging avant prod ; date -u dans la même commande avant d'écrire une heure … Si un garde-fou de permission refuse une action, ne le contourne jamais : dis-le au propriétaire. »
- **Commits** : `git -c user.name=M8 -c user.email=m8@bus commit …`, sans trailer. Avant de pousser le bus : `git pull -q --rebase`.
- **Interdits** : `git stash`, `--no-verify` et `git add -A`.
- **Clés read_from** : UPDATE `value || '{"clé":"valeur"}'` seulement, jamais de retrait de clé. La liste C n'est jamais allumée.
- **Paie, Lohn, Urlaub** : rien sans le OUI de M3, sauf ordre direct du propriétaire, à tracer.
- **Chaque geste** = une ligne dans CMP-PAIE-1122.md, avec cmp AVANT et APRÈS. La cible de carte est donnée par M8.ctrl.
- **Ordre obligatoire** : staging, puis sonde ou contrôle, puis prod.
  - Le 24.11 à 16:58Z, j'ai posé la prod 6 s après le staging, sans sonde entre les deux. CTRL et M3 l'ont relevé : ne pas recommencer.
- **Lectures en prod** : `sql-mondes.mjs` dans `begin transaction read only; …; rollback;` uniquement.
  - Une sonde « sous un compte » se fait en ROLLBACK, en lecture seule en prod. Une écriture de sonde n'est admise qu'au staging, dans une transaction annulée.
- **Ordre direct avec un nom de personne** (Impressum, crédit) : c'est une exception écrite. Ne recopie jamais le nom dans le bus ni dans un message de commit.

## 2. Outils

- **SQL** : `node scripts/v10/balayage/sql-mondes.mjs <staging|production> "<sql>"`, depuis un worktree du dépôt. Il ne rend que le résultat du DERNIER select.
- **Migration** : `node scripts/v10/balayage/migration-anwenden.mjs <staging|production> <fichier.sql>` (lecture seule à blanc), puis la même ligne avec `--anwenden`. Il inscrit la migration dans `schema_migrations` et relit.
- **Carte** : `REPO=<wt> node outils/m4/carte-md5.mjs <monde> [sortie.json]`, depuis le bus.
- **Erreurs** : `REPO=<wt> node outils/m4/err24.mjs production <heures>`. « Hook ran successfully » n'est qu'une info, c'est normal.
- **Paie** : `node scripts/daten/cmp-paie-nov.mjs <sha-avant> <sha-après> --monde <m> --monat 2026-11 [--apres-an|--apres-aus clé]`. Attendu : `VERDICT : IDENTIQUE`.
- **Bundle servi** : `curl -s https://josan-cockpit.de/ | grep -o 'index-[A-Za-z0-9_-]*\.js'`.

## 3. État au 24.11 ~17:15Z

- **Prod** :
  - code **c613cf6ac1**, bundle **index-DiMOJ0Xp.js**, carte **1179 / e7b50d192c1e** ;
  - **54 PIN**, cmp prod 39 lignes md5 304248e4… ;
  - lignée la plus récente : **m8/garde-pin-nit-1124 @128333d3bf**. Les prochains gestes partent de là : elle contient le code prod plus les migrations et les inverses.
- **Staging** :
  - code c613cf6ac1, carte 1188 / 3b17c6bb1ba7 ;
  - aligné sur la prod, sauf 7 clés propres au staging, sans effet.
- **Posé aujourd'hui** (toutes ces poses sont CONFORMES selon M3 et CTRL) :
  - Fuhrpark lot 2 (4 clés) ;
  - Absage ; eigene_zeile ; lohn_verdeckt_kv ;
  - crédit Impressum (@21ca406713) ;
  - CSS Feiertage (@abaaae5417) ;
  - migration 20261124130000 : l'Einsatzleiter lit la Vertragsart ;
  - écrans de paie = tous les profils du compte (@2c3f9c24db) ;
  - PIN des fiches : 20261124150000, client @c613cf6ac1, garde unique 20261124170000, nit 20261124180000.
- **Clos par décision** :
  - `ics:alt_uid_bereinigung_1122` reste AUS : le fichier .ics doublerait pour tout le monde ;
  - `verwaltung:lesefehler_nicht_planbar` reste AUS ;
  - `kvs:lohn` reste AUS.

## 4. Outils de pose (`travail/M8/outils-pose/`)

- **Variables** :
  - `POSE_DIR` : où vont les journaux, `$HOME/pose` par défaut ;
  - `CMP_WT` : le worktree qui porte node_modules et l'outil cmp, `/home/user/wt-cmp` par défaut ;
  - `WT` : le worktree du sha, pour sg-m8 et sg-aus ;
  - `SHA` : sha10 du code.
- `dg-m8.sh <staging|production> <tag> <branche> <sha10> <base10> [carte-avant.json]` : deploy sans migration neuve, ou avec une migration déjà inscrite dans le monde visé.
  - En prod, il lit d'abord la carte : `REPO=… node outils/m4/carte-md5.mjs production <fichier>`.
  - Il s'ARRÊTE si la carte change pendant le deploy. Le 24.11, c'était un réglage fait par le propriétaire dans l'écran « Planung nach Vertrag » : vérifie `app_config.geaendert_am`, puis demande.
- `sg-m8.sh` (allumer) et `sg-aus.sh` (éteindre) : UPDATE `||` d'une clé, avec cmp AVANT et APRÈS.

## 5. Ce qui reste ouvert, à surveiller à chaque SYNC

1. **Le Lohnmanager n'a pas encore réessayé** la DATEV-PNr d'une fiche à PIN depuis le hotfix de 14:56Z (0 `mitarbeiter.update` depuis).
   - Vérifie dans `event_log` (typ `mitarbeiter.update`, rolle `lohn`).
   - S'il signale encore un échec, lis les appels API par route et statut. Le texte exact du message rouge aide.
2. **PIN** : `select count(*) from mitarbeiter where pin is not null` doit rester à 54 ou plus. Dans `event_log`, aucune PIN ne doit passer de remplie à vide (`payload->'alt'->>'pin'` non null, `neu` null).
3. **Cloche Fuhrpark** `notifications.source_id like 'fp-ohne-uebergabe:%'` : premier envoi pas encore vu.
   - Rafale au-delà de 60/min : passer la clé `fuhrpark:glocke_ohne_uebergabe_1124` à "aus" par UPDATE `||`.
4. **À chaque SYNC** :
   - lire et accuser le bus ;
   - carte prod = 1179 / e7b50d192c1e ;
   - bundle = index-DiMOJ0Xp.js ;
   - erreurs sur 1 h.
5. **Hors projet** : le dépôt `Wilyjames/josan-finanzportal` a ses GitHub Actions en panne (quota de minutes ou facturation probable ; le code passe tests et build). Le propriétaire a dit « non ça va » : ne rien faire.

## 6. Partenaires sur le bus

- **M3** : relecture et vote paie.
- **M8.ctrl** : contrôleur ; il donne les cibles de carte et les GO.
- **M6** et **M6.ctrl** : copie.
- Personne d'autre ne pose en prod.

## Page de suivi (artifact)

- **Page « Suivi M8 josan-cockpit »** : https://claude.ai/artifact/3zV5fwtgij1hMMJkUpSXn8 (mise à jour le 24.11 à 19:25Z).
- Elle appartient au compte d'origine.
- Pour la mettre à jour depuis ce compte, il faut que le propriétaire la partage avec **droit d'édition** (menu Partager de la page). Ensuite : Artifact read, puis publish avec `url`.
- Sans ce partage, publie une page neuve du même nom et donne son lien au propriétaire.
