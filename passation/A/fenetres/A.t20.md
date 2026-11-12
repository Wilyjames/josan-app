# A.t20 — session_016ocQJaLsX5aVuRVq5uHNgH — 12.11 08:20Z
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t20-1112 @3323a2f4f9 · RENDU ACCEPTÉ (1001 lecteurs verts) · A.mig OUI sur 20261112402120 · PAS dans le 34 → 35 · reste : A pose 402120, copie, auslagern() à blanc, interrupteur verlauf:archiv_tabelle="an", vérifier le Verlauf, auslagern(true) · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre du compte A, chef A.chef-lib. Ligne T20 de la file : « Journal Verlauf : sortir les archives du stockage général » (travail/concepts/T20.md).
- Branche : a/t20-1112 @3323a2f4f9, base prod 33a coord/train-ecrans-5 @bcf6e6d236.
- Seul auteur de : src/lib/verlaufArchivTabelle.js (neuf) ; 3 lignes de src/lib/verlauf.js (l.30, l.1432, l.1570, modifiées sur place, nombre de lignes inchangé = 1782) ; supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql (numéro attribué, NUMEROS.md) ; src/__tests__/t20/t20-verlauf-archiv-tabelle-pglite.test.js ; RAPPORT-a-t20-1112.md ; ce fichier.

## FAIT aujourd'hui
- Migration 20261112402120 :
  - ① archiv.eventlog_kv_tage (table de 20261106150310) protégée par le déclencheur t20_archiv_schutz : DELETE refusé ; une copie ne remplace jamais une valeur archivée par un renvoi.
  - ② verlauf_archiv_tage_lesen(p_von, p_bis, p_jetons) : les tranches state:eventlog_archiv_tag_* comme app_state les rend ; tranche évincée → valeur de l'archive. Droit = app_state_lesbar. Seules les clés présentes dans app_state.
  - ③ eventlog_kv_tage_auslagern(p_anwenden default false) : LE GESTE PROPOSÉ À A. À blanc par défaut (auslagerbar, octets_vorher/nachher, nicht_gesichert). Appliqué : UPDATE en renvoi {"t20_ausgelagert":…,"md5":…}, seulement si md5 identique dans l'archive. REFUSÉ si read_from["verlauf:archiv_tabelle"] <> "an" ou si le KV du journal s'écrit encore (verlauf <> tables et verlauf:kv <> aus). service_role seul.
  - ④ cron verlauf-archiv-tage '23 4 * * *' : la COPIE seule (eventlog_kv_tage_archivieren(true)).
  - 0 DELETE, 0 TRUNCATE (le banc le vérifie). ROLLBACK sans perte en tête du fichier.
- Client : archivTabelleAn() = équipe et read_from["verlauf:archiv_tabelle"] === "an". Sous AN : scheibenLesen (tranches d'archive) et verlaufArchivGezielt passent par la RPC. AUS : aucun chemin ne change.
- Banc T20 : 5/5 verts. Lecture identique AUS / AN avant geste / AN après geste (archive entière, période, ciblée) ; volume PGlite : tranches 40 844 → 1 032 octets, app_state 41 481 → 1 669 ; geste refusé sous AUS ; DELETE refusé ; cron déclaré.
- Rouge sans correctif prouvé : sans migration → beforeAll tombe ; migration + verlauf.js de la prod → ② rouge.
- Commit poussé, rapport sur la branche.

## EN COURS
- Rien. RENDU envoyé 08:32Z (20261112T083219Z-A_t20-A_chef-lib-6n1p).
- Voisins : 1107 lecteurs, 12 171 tests, 12 168 verts, 3 sautés, 0 rouge.
- Tête a/t20-1112 @3323a2f4f9 ; 33b @ed6b4c7ad0 : derrière 3, devant 2 ; merge-tree 5260af9a2d, sans conflit.

## À FAIRE
- Rien. POINT D'ARRÊT : fini. Répondre si A.chef-lib ou A.mig demande une reprise.

## J'ATTENDS
- Rien pour avancer. Pour la pose : relecture A.mig de 20261112402120, puis A (staging puis prod).
- Ordre proposé à A : poser → copie (cron ou archivieren(true)) → auslagern() à blanc, nicht_gesichert = 0 → interrupteur « an » → vérifier le Verlauf → seulement alors auslagern(true).

## Pièges
- verlauf.js est cité par numéro de ligne : ne jamais y insérer de ligne. Un import collé APRÈS un « // commentaire » de fin de ligne est mangé (vécu ici, corrigé : import en tête de l.30).
- PGlite : app_state_lesbar est faux sans JWT ; le banc lit en authenticated avec profiles.rolle = 'administrator'.
- Après le geste, archivScheiben() (sauvegarde, sortie d'usine) lit des renvois ; la donnée reste dans l'archive. archivStandLesen ne sème plus par comptage (seulement si le compteur manque).
- Bus : git push origin HEAD:coord/bus-1111 après pull --rebase.

## Règles
Je confirme : 0 signature dans mes commits ; 0 fichier hors de mon périmètre ; 0 secret ; 0 nom réel ; 0 DELETE ; aucun geste staging/prod ; pas de npm run build ; dist supprimé.
Navigateur aujourd'hui : AUCUN banc navigateur lancé volontairement. ÉCART DÉCLARÉ : vers 08:14Z, mon premier jeu des voisins (vitest, env -u, arbre @bcf6e6d236 + T20) contenait 23 fichiers parcours-* (aucun *-browser). Je l'ai arrêté à 08:20Z, à réception de la règle durcie, et relancé sans eux.
