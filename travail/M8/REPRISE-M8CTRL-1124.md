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
