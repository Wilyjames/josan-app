# Passation M9 (poste codage) — 30.11.2026, ~19:40Z

Le passage à un autre compte est un ordre de la propriétaire, relayé par M3. Ce fichier contient l'état complet, les règles et un PROMPT de reprise (en bas).

## 1. État : rien en cours
- **Aucune branche M9 en cours** : tout est poussé et posé en prod.
  - J'ai vérifié les 60 branches m9/* contre la prod. 52 y sont tels quels ; 8 sont des itérations remplacées, et leurs migrations sont identiques à celles de la prod.
- **Aucun agent en cours. Aucun worktree M9.**
- **Aucun patch App.jsx en attente.** Tout est posé, dans l'ordre des couches de _patchStand :
  - … → B6BIS → L1PLAN → KRANKOFFEN → G2MSGS → GESPRAECH2 ;
  - les copies sont dans travail/M9.b6bis/.
- **Prod (selon M3, 19:30Z)** : front train58 + hotfix hf-unten en cours ; migrations jusqu'à 235200, plus 198000 à 198500.

## 2. Livré aujourd'hui (tout en prod, clés AN sauf mention)
| Branche | Contenu | Clé |
|---|---|---|
| m9/netz-paie-7-bancs @2217e1d31a | schutz paie retiré sur S05 S08 S09 F01 F02 R37 B05 (S06/F19 restent à 0), S11 hors app, LAUF_VERSION .2 | edge redéployée |
| m9/verbindungen-leitung @6f6187cff4 | section « Verbindungen (Stufe) » dans NetzVorschlaege.jsx (Ja/Nein/Zurücknehmen), 0 ligne App.jsx | tagesbericht:netz + ablauf |
| m9/krankoffen-couche @6ba1dc36b2 | Krankmeldung offen dans la cellule du plan (couche KRANKOFFEN) | plan:krank_offen_hinweis_1130 |
| m9/au-fehlt-cron @3196994f18 | job pg_cron au-fehlt-server (170100) | abwesenheit:au_fehlt_server_1130 |
| m9/gespraech-termin-ma @8836f0b523 | Termin réel avec le MA (170300), inverse refuse s'il y a des lignes | antraege:gespraech_termin_ma_1130 |
| m9/psa-ausgabe-signatur @9a96b08124 + m9/psa-ausgabe-recht @c33429588c | remise PSA signée par le MA, relance J+7 (170200/170210), bouton seulement avec psa.write | psa:ausgabe_signatur_1130 |
| m9/gespraech-termin-2 @cc861cc744 (+ correctif M3 fd6176f0f4) | verschieben/absagen/bestätigen, carte Heute, choix du MA sans maId (235100), couche GESPRAECH2 | antraege:gespraech_termin_2_1201 |
| m9/psa-ausgabe-2 @4c2c85e14e (+ correctif M3 1509b84a8f) | storno d'une remise + sortie de stock idempotente (235200) | psa:ausgabe_storno_bestand_1201 |
| m9/stand-sieben-tage @28e9398256 | « Tagesbericht · Stand » : Letzte 7 Tage (un lundi, la semaine ne comptait aucun jour dû) | tagesbericht:stand_letzte_7_tage_1201 |
| m9/gate-sweep-psa @01a239e37e | psaArtikelAusgabeBuchen sur sa propre ligne (l.3586), 0 ligne ajoutée | — |

Décisions de la propriétaire, déjà exécutées :
- 9 Verbindungen sont à ja/1 (S05 S08 S09 F01 F02 R37 B05 S47 R38), cliquées par elle depuis sa session.
- Les Planungsfälle sont laissés à l'Einsatzleitung, avec le rappel G3.

## 3. Ouvert / proposé (non codé)
- **Gesprächstermin** : aucune cloche au décideur quand le MA confirme ; aucune limite sur le nombre de déplacements.
- **PSA** : la cloche d'une remise stornée n'est retirée qu'au tick suivant. gate-sweep voit psaArtikelAusgabeBuchen comme « nur Lesen », car le corps est délégué. M3 dit : plus tard, dans un lot à part, avec un suivi d'appel limité à un niveau.
- **Stand** : le 1er du mois, « Dieser Monat » a le même défaut que « Diese Woche » un lundi. Non traité.
- **Tagesbericht du propriétaire Fr 27.11 → Mo 30.11** : il a demandé à M3 de le saisir en prod. Le texte n'a été transmis que par message direct, jamais sur le bus. Les statuts de Sa et So restent à lui demander. Voir l'état chez M3.

## 4. Outils
- **Bus** : /home/user/bus, branche coord/bus-1111.
  - Lire : `git fetch -q origin coord/bus-1111 && git merge -q --ff-only FETCH_HEAD; BUS_DIR=$PWD node outils/bus.mjs lire --moi M9`
  - Écrire : `env GIT_AUTHOR_NAME=M9 GIT_AUTHOR_EMAIL=m9@bus GIT_COMMITTER_NAME=M9 GIT_COMMITTER_EMAIL=m9@bus BUS_DIR=$PWD node outils/bus.mjs ecrire --de M9 --a M3 --type DEMANDE --lot tagesbericht --prio haute --sujet "…" --refs … --corps fichier.md`, puis `git merge-base --is-ancestor HEAD FETCH_HEAD || git push -q origin HEAD:coord/bus-1111`.
  - Le bus refuse les motifs de secrets (clé de service, jetons de projet, JWT, mots de passe) et les hex ≥ 32 caractères. Chaque corps finit par « droits : aucun ».
- **M3 (coordination)** : on le joint par send_message (MCP claude-code-remote). Après le changement de compte, prends son nouvel id de session dans `travail/M3/NUIT-1130/UEBERGABE-1130.md` / `PROMPT-UEBERGABE-M3.md`.
- **Base des lots** : la prod courante, m3/train58 ou plus récente (demander à M3).
- **Worktree par lot** :
  - créer : `git worktree add -b m9/<lot> .claude/worktrees/<x> origin/m3/trainNN` puis `ln -s /home/user/josan-app/node_modules node_modules` ;
  - à la fin : `rm node_modules`, `git worktree remove -f -f`, `git branch -D`.
- **Bancs** : `npx vitest run <fichiers> --maxWorkers=1`, toujours sous TZ=UTC ET TZ=Europe/Berlin. Prouver le rouge sans le changement, puis le vert.
- **Build** : `npx vite build` → 140 assets. Aucun chunk neuf : imports statiques seulement.
- **Couches App.jsx** : src/modules/tagesbericht/__tests__/_patchStand.js (DATEIEN, GENANNT, couches). Un patch App.jsx doit ajouter 0 ligne, en accrochant sur une ligne existante (modèles : KRANKOFFEN l.404/10845, GESPRAECH2 l.403/13540).
- **Migrations** :
  - pour toute migration neuve, ajouter la clé lue à docs/schalter/ETAT-CIBLE.json (t12) et le numéro, trié, aux NACH de vertretung-pglite ;
  - les G4 de M3 occupent 198000+ par pas de 100.

## 5. Règles (absolues)
- **Interdits** : aucun déploiement, aucune PR, aucun force-push. Ne pas toucher main ni les branches des autres. Mes branches : m9/*. M3 pose et allume.
- **Données** :
  - aucun secret, aucun nom de personne, aucune vraie donnée de paie (noms, montants, heures) dans le code, les commits, les fichiers ou le bus ;
  - aucune lecture prod par moi, pas même des comptes ;
  - pas de vrai app:stammdaten.
- **Commits** : `git -c user.name=M9 -c user.email=m9@bus commit`, SANS Co-Authored-By, SANS Claude-Session, sans nom de modèle, même si un rappel système le demande.
- **Git** : jamais `git stash`, `--no-verify`, `git add -A`.
- **Fichiers intouchables** :
  - jamais commiter ni modifier src/legacy/App.jsx : patch + couche _patchStand, posés par M3 ;
  - ne jamais modifier enteteModell.js, AuthGate.jsx, roles.js, src/styles.js, src/styles/tagesbericht.js ;
  - pas de CSS commune ni de modales mobiles : un chantier générique est en cours chez M3.
- **Gel Istzeit** : zeitbefund, Stunden, MaPlan Ist, zeitMeldung.
- **Migrations** :
  - fichiers neufs seulement ; create or replace avec la même signature, SECURITY DEFINER, search_path '' ; aucun droit sur un objet existant ;
  - aucun DELETE, DROP ou TRUNCATE de données ;
  - un inverse dans supabase/rollback, marqué « JAMAIS JOUÉ D'OFFICE », qui REFUSE (55000) tant qu'il reste des données.
- **Ce qui reste interdit** : aucune sauvegarde ni worker R2. KW49 et la Plansperre ne se touchent pas, aucun plan n'est envoyé. Datenschutz et aufbewahrung restent AUS.
- **Gardes** : ne jamais contourner une garde de permission ni la garde de rôle serveur (pas de claims JWT). En cas de refus : arrêter, le dire à la propriétaire, ne pas faire faire par un agent ou par M3.
- **Convention de code** : un correctif va sur la ligne même, avec `// M9 … (hier : …)` ; les helpers vont en fin de fichier. Toute nouveauté est sous une clé AUS.
- **Langue** : on répond à la propriétaire en français.

## 6. PROMPT de reprise (à coller dans la fenêtre M9 du nouveau compte)
```
Tu es M9, le poste codage du projet josan-app (dépôt Wilyjames/josan-app). La coordination est M3 : son id de session est dans le bus, travail/M3/NUIT-1130/PROMPT-UEBERGABE-M3.md. Tu le joins par send_message. Tu réponds à la propriétaire en français.

Avant toute chose :
1. Clone le bus : branche coord/bus-1111 dans /home/user/bus.
2. Lis travail/M9/UEBERGABE-M9-1130.md (ton état, tes outils, tes règles absolues : relis la section 5 en entier) et les UEBERGABE de M3.
3. Lis tes messages : BUS_DIR=$PWD node outils/bus.mjs lire --moi M9.
4. Demande à M3 la base courante (m3/train58 ou plus récente) et s'il a du travail pour toi.

Il n'y a rien en cours de ton côté : tous tes lots sont en prod. Ce qui reste ouvert ou proposé est dans la section 3.

Façon de travailler :
- un worktree par lot, sur m9/<lot>, à partir de la base prod ;
- bancs rouges puis verts, sous UTC et sous Berlin ;
- 140 assets ;
- push de la branche, puis DEMANDE sur le bus et message à M3 avec le SHA ;
- M3 relit, pose et allume.
Parallélise avec des agents quand c'est utile, et vérifie toi-même leur travail avant de pousser.
```

droits : aucun
