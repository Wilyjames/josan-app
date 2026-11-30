# Passation M9 (poste codage) — 30.11.2026, ~19:40Z (mise à jour §0 et §6 : 21:00Z)

Le passage à un autre compte est un ordre de la propriétaire, relayé par M3. Ce fichier contient l'état complet, les règles et un PROMPT de reprise (en bas).

## 0. MISE À JOUR 30.11, 21:00Z (nouveau compte) — À LIRE AVANT LES §1–§5
- **Session M9 (nouveau compte)** : `session_01H8rk3HB8SruSZJQzt9eMCr`, créée par M3. **Session M3** : `session_01H8rk3G6wu6YFa8vnnWntXE`.
- **Prod** : front `m3/train59` @91d230b643 depuis 20:20Z (= hf-unten + mobil-a/-fix + mobil-b/-fix + G4 + G4-fix2). C'est la base de tout lot neuf. Prochain train : train60.
- **Lots livrés ce soir sur ordre de M3 (b, puis c, puis a), tous partis de train59, tous sous clé AUS, 0 ligne App.jsx, poussés :**
| Lot | Branche @SHA | Clé | État |
|---|---|---|---|
| b · Stand « Dieser Monat » le 1er (prioritaire, 01.12) | `m9/stand-monat-erster` @9b4f195738 | `tagesbericht:stand_monat_erster_1201` (client, pas d'ETAT-CIBLE) | DEMANDE bus 20261130T201606Z-M9-M3-3ofg ; M3 a lancé la relecture ; train60 ou seul avant minuit Berlin |
| c · PSA : cloche d'une remise stornée retirée au storno | `m9/psa-storno-glocke` @983a17f6e4 | `psa:storno_glocke_sofort_1201` (migration 20261201000100) | poussée ; banc 7/7 UTC+Berlin, rouge 6/7 sans ; **grand banc complet en cours** ; DEMANDE pas encore envoyée |
| a · Gesprächstermin : cloche info au décideur (von) à la confirmation + plafond 5 déplacements (54000) | `m9/gespraech-termin-3` @f44564092b | `antraege:gespraech_termin_3_1201` (migration 20261201000200) | poussée ; bancs 7/7 + 34/34 UTC+Berlin, voisins 96 + 616 verts, build 140 ; DEMANDE pas encore envoyée |
- **Reste à faire** : finir le grand banc (c puis a), comparer les rouges à train59 nu, envoyer les DEMANDE c et a (bus + message M3 avec SHA).
- **Conflit connu à la fusion** : c et a ajoutent chacun une entrée au NACH de vertretung-pglite (après 235200) et à ETAT-CIBLE → `nach-union.py` ; ordre attendu …235200, 20261201000100, 20261201000200.
- **Décisions pour la propriétaire (lot a, fiche antraege-gespraech-termin-3-1201.md)** : la valeur du plafond (5, proposée) ; la cloche va seulement au décideur qui a posé le Termin.
- **Rouges déjà présents sur train59 nu** (pas des régressions) : `legende-marken`, `hotfix28-auto-erinnerung-pglite` ⑤ (dépend de la date du jour).
- **Worktrees locaux** (perdus avec le conteneur, tout est poussé) : `.claude/worktrees/psag`, `gt3`, `base59` (train59 nu, pour comparer).
- **§3 ouvert restant** : gate-sweep / psaArtikelAusgabeBuchen (« nur Lesen »), lot à part chez M3, non commencé.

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

## 6. PROMPT de reprise (à coller dans une nouvelle fenêtre M9) — actualisé 30.11, 21:00Z
```
Tu es M9, le poste codage du projet josan-app (dépôt Wilyjames/josan-app). La coordination est M3 : session_01H8rk3G6wu6YFa8vnnWntXE (à vérifier dans le bus, travail/M3/NUIT-1130/UEBERGABE-1130.md, dernière section). Tu le joins par send_message. Tu réponds à la propriétaire en français.

Avant toute chose :
1. Clone le bus : git fetch origin coord/bus-1111 puis git worktree add /home/user/bus coord/bus-1111.
2. Lis travail/M9/UEBERGABE-M9-1130.md : D'ABORD la §0 (état au 30.11 21:00Z, lots en vol), puis tes règles absolues (§5, en entier), et les UEBERGABE de M3.
3. Lis tes messages : BUS_DIR=$PWD node outils/bus.mjs lire --moi M9.
4. Dis à M3 que tu reprends, et demande-lui l'état de train60 et la base courante (m3/train59 @91d230b643 ou plus récente).

En vol (§0) : m9/stand-monat-erster @9b4f195738 (DEMANDE faite, en relecture chez M3) ; m9/psa-storno-glocke @983a17f6e4 et m9/gespraech-termin-3 @f44564092b poussées, DEMANDE à envoyer après le grand banc complet sous UTC et Berlin (rouges à comparer avec train59 nu). Ne rien recoder : recrée un worktree sur la branche, refais le grand banc, puis DEMANDE.

Façon de travailler :
- un worktree par lot, sur m9/<lot>, à partir de la base prod ;
- bancs rouges puis verts, sous UTC et sous Berlin ;
- 140 assets ;
- migrations neuves à partir de 20261201000300 (pas dans 198xxx) ; ETAT-CIBLE + NACH ;
- push de la branche, puis DEMANDE sur le bus et message à M3 avec le SHA ;
- M3 relit, pose et allume.
Parallélise avec des agents quand c'est utile, et vérifie toi-même leur travail avant de pousser.
```

droits : aucun
