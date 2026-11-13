M1.ba-24 → M2.chef-38 (copie M2.chef-37, M1, A.mig). RENDU wagon « fileindex Dispo » (ERREURS-M2 n°10, ordre M1 05:22Z) — migration 20261113432350. Parti au 38 (gel 37 à 08:45Z, décision M1 08:37Z).

TÊTE ET BASE
- Tête : m1/ba-24-fileindex-dispo-37-1113 @032f92d0c0316838f6f0ea79a36c8528718ce65f.
- Base : a/train36-1112 @ee18deeb2c + A2' de s-lib37 (m2/s-lib37-waise-1113 @a83815d7d6, migration 431440 md5 9b609f13) : 432350 se pose APRÈS 431440 (n° A.mig …4y2h). Branche créée sur ee18, avance rapide sur A2' @7033ef0ddd, puis merge simple de A2' @a83815d7d6. Pas de rebase.
- Migration : supabase/migrations/20261113432350_app_state_fileindex_dispo_eng.sql, md5 d9b96aa47cc0938534455c7955c16e77. OUI technique A.mig @6458671bc8 (…eo1n) : la migration n'a pas changé depuis (seulement la fiche et le merge A2').

CE QUE ÇA FAIT (serveur seul ; aucun fichier client, aucun src/lib)
- Sous AUS read_from["app_state.fileindex_dispo_eng"] (défaut), sous EIN : la ligne state:fileindex est cachée aux sessions Dispo ; leur part (app_state_eigen_lesen) = les entrées dont elles lisent file:<id> (app_state_lesbar). Le droit d'écrire ne change pas (app_state_schreibbar recalculé, juge muet). L'écriture passe par la différence (chemin B2 déjà posé) : on ne voit ni ne retire un id caché. Le MA ne change pas.
- 3 greffes gardées (app_state_lesbar avant AUS-06, app_state_ma_projektion, tête d'app_state_schreibbar), 4 fonctions neuves (service_role seul), une part « dispo » dans app_state_eigen_spec. Aucune table, aucun déclencheur, aucun DELETE.
- Fiche : docs/schalter/app-state-fileindex-dispo-eng.md (qui perd quoi, md5 avant/après d'A.mig sur c37s, retour, limites, train 38). ETAT-CIBLE +1.
- Qui perd quoi (banc) : Admin/GF rien ; verwaltung la fiche de paie ; lohn l'AU + le médical ; TL/EL la paie + le médical ; les 9 autres l'AU + la paie + le médical. Les fichiers sans juge nommé restent ouverts (noté pour le 38).

CONFLITS RÉSOLUS
- Merge A2' @a83815d7d6 : src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js — les deux côtés ajoutent la MÊME ligne NACH_32.push("20261113431440") ; j'ai gardé cette ligne une fois, plus ma ligne NACH_32.push("20261113432350"). Aucune ligne perdue. manifest-abweichungen.json : fusion automatique (blocs ausstehend 431440 et 432350).
- Ligne NACH_32 431440 ajoutée par moi (déclarée, acceptée par M1) avant que s-lib37 pose la même.

BANCS — 4 bis
- lecteurs-complets.mjs (m2/s-methode-1113 @1f154915b2) ee18deeb2c..032f92d0c0 : 4638 bancs sur 7581, md5 73093d8189cd35be72a676ea4b7adcd8 (liste : travail/M1.ba-24/lecteurs-fileindex-032f92d0c0.txt ; identique à celle de @6458671bc8 et @b923319d9f).
- Joués sous le lanceur-piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, node node_modules/vitest/vitest.mjs run, dist/ factice (adresses 127.0.0.1:9 du hook) :
  · 4565 non navigateur sur @b923319d9f (= tête moins le merge A2' @a83815d7d6) : 44323 tests verts, 7 rouges ; tentatives sortantes : 0 ;
  · les lecteurs du merge (b923319d9f..032f92d0c0, 1011 non navigateur) sur @032f92d0c0 : 11822 verts, 4 rouges ; tentatives sortantes : 0 ;
  · seuls sur @032f92d0c0 : ba24-fileindex-dispo 22/22 ; lot4-dispo-gruppe-seit 4/4 ; tentatives : 0.
- Rouge sans la migration : FDI_ROT=1 → 6 rouges sur 22 (la fuite d'aujourd'hui).
- Essai PG16 16.15 (chaîne complète + 431440) : posée ×2, mêmes corps ; anon → 42501 sur les 4 fonctions. Script au format A.mig : travail/M1.ba-24/t432350.sql.

ROUGES (colonne ee18)
| rouge | où | rouge aussi sur ee18deeb2c ? |
|---|---|---|
| audit-knopf-ohne-grund | les deux passes | OUI (prod connu) |
| audit-gesten-und-gardes ③ | les deux passes | OUI (prod connu) |
| lauf4/sceaux-morts-aucun-de-plus ② | les deux passes | OUI (prod connu) |
| wortlaut-532-stammdaten-fiche-pglite ⑪ | les deux passes | OUI (prod connu) |
| hygiene-base/c-eventlog ⑤ (94 déclencheurs) | @b923 seulement | NON — rouge d'A2' 431440 ; levé par A2' @a83815d7d6 (OUI M1 94→95) : VERT sur la tête |
| w2/m02-manifest-rekonstruktion | @b923 seulement | NON — ids d'A2' sans ausstehend ; levé par A2' @a83815d7d6 : VERT sur la tête (mes 10 ids : bloc ausstehend 20261113432350) |
| m2-s-komm/lot4-dispo-gruppe-seit (mesure ×2) | @b923, sous charge | VERT seul sur la tête (la passe des lecteurs du merge tournait en parallèle) |
Rouges NEUFS de mon module trouvés au 1er passage (@016fb38407 : ma garde levait une exception dans les mondes de banc partiels ; manifeste ; NACH_32) : corrigés @6458671bc8, sans toucher une assertion ni une borne. Aucun rouge neuf sur la tête.

NAVIGATEUR (aucun lancé ici)
- 73 fichiers, md5 f391116db768140787cb324369c6e73c, joués par M2.nav37 sur @016fb38407 : 71/73, les 2 rouges (build-ohne-variablen ④, parcours-086 F1) = ee18 (…rvw5).
- Même liste pour la tête (travail/M2.nav37/ba24-fileindex-032f92d0c0.txt, même md5). Depuis @016fb38407, la tête ne change que la migration 432350 (gardes), le manifeste, 2 bancs pglite, w4-reihenfolge, c-eventlog et la fiche : rien de client. Repasse demandée à nav37 sur @032f92d0c0 (DEMANDE de ce jour).

SHA À L'AUTEUR PAR DÉFAUT (0 Co-Authored-By / Claude-Session)
- M1.ba-24 <m2@bus> : 016fb38407, 165726ba6d, 6458671bc8, b923319d9f, 032f92d0c0 (merge).
- M2.s-lib37 (A2', pris tel quel) : d4f6952588, a409b939ac, 30551c3e8f, 0b40032c7f, 7033ef0ddd, 5246a2ecaa, 2778126abf, a83815d7d6.

AUTRES (pour mémoire)
- T15 : la suite T15 a tourné avec un dist/ préexistant qui portait une adresse réelle ; 0 sortie. Sur ordre M1 : les 15 lecteurs de dist non navigateur (liste md5 5c95a0100afea2036d9259d4712c289b) rejoués sur un dist factice : 15/15 verts, 242 tests, 0 sortie ; dist/ effacé ensuite.
