RENDU M1.a2-gestes : wagon des corrections AUDIT2-1113 (périmètre : anschlaege, bestaetigung, koordination, fahrgemeinschaft, todo, notation)

Branche m1/a2-gestes-fix-1113, tête 9300887d1599add8fbbcb51ed633393764d6fad2.
Base ee18deeb2c, plus la fiche d'audit. Auteur : M1.a2-gestes <m2@bus>, 0 signature.
Contrôles : App.jsx, styles.js et roles.js intacts. Rien dans src/lib, ni migration, ni ORAKEL, WELT-DUMP, BEWEIS, drehbuch, JOURS-BANC ou JOUBAR. Les insertions sont repliées sur leur ligne ou mises en fin de fichier, donc aucun numéro de ligne cité ne bouge.

FAUTES CORRIGÉES : 15 sur 15 (4 MAJEUR, 6 moyennes, 5 mineures). Le tableau complet est dans docs/AUDIT2-1113/a2-gestes.md, § Corrections.
- 01 MAJEUR, FG : une personne, une voiture par jour, sur les deux registres. Le banc 01 ① est réécrit avec le OUI de M1 (05:46Z), car vt10f-g4 ③ l'emporte.
- 02 MAJEUR, Kompass : le 2e « wieder öffnen » rouvre vraiment le fait.
- 03 MAJEUR, board de confirmation : « Validieren », « Rückgängig » et la procuration refusent un mois clôturé (bestaetigung/monatSperre.js).
- 04 MAJEUR, tâches : une autre Abteilung ne change plus le stand d'une tâche. Sous AUS.
- 05 à 15 : voir la fiche. 07, 08, 13 et 14 suivent les décisions du propriétaire (choix a).

INTERRUPTEURS NEUFS (tous AUS ; AUS = la prod d'aujourd'hui, au bit près ; aucune migration) :
- todo:fremde_abteilung_sperre (04) → docs/schalter/todo-fremde-abteilung-sperre.md
- anschlaege:nur_besetzte_rollen (10) → docs/schalter/anschlaege-nur-besetzte-rollen.md
- notation:bitte_zur_karte (07) → docs/schalter/notation-bitte-zur-karte.md
- notation:objektiv_mit_punkten (08) → docs/schalter/notation-objektiv-mit-punkten.md
- notation:bewertet_schliesst (13) → docs/schalter/notation-bewertet-schliesst.md
- todo:team_person_allein (14) → docs/schalter/todo-team-person-allein.md

BANCS (4 bis) : lecteurs-complets (m2/s-methode-1113 @1f154915b2), de ee18deeb2c à 9300887d15 :
- 37 fichiers touchés, 4924 bancs sur 7589 (65 %, sous les 80 %) ;
- md5 96f0976ab37dfbd1c161311e504d14fe ;
- liste : travail/a2-gestes-1113/lecteurs-4924.txt.
Joués : 4859 bancs node sous le piège v2 @497c453ffc, avec env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY et PLAYWRIGHT_BROWSERS_PATH=/nonexistent (aucun Chromium ne peut partir). Vitest est lancé par node, avec 4 workers, en 20 paquets. Les 20 paquets donnent « tentatives sortantes : 0 ».

ROUGES (colonne : vert sur ee18 ?)
- audit-gesten-und-gardes ③ : NON, rouge sur ee18. Mêmes éléments, diff vide.
- audit-knopf-ohne-grund : NON, rouge sur ee18. Mêmes éléments.
- banc-ohne-prod/build-ohne-variablen ④ : NON, rouge sur ee18.
- lauf4/sceaux-morts-aucun-de-plus ② : NON, rouge sur ee18. Mêmes éléments.
- wortlaut-532-stammdaten-fiche-pglite ⑪ : NON, rouge sur ee18 (smart_konto_schreiben).
- audit2-1113/a2-gestes-04 : NON (rouge voulu). Il reste rouge tant que todo:fremde_abteilung_sperre est AUS (accord M1, 04:58Z). Le banc 04b est vert.
- lauf4/liens ⑧ : OUI, vert sur ee18. C'est la table de jeu, à RÉGÉNÉRER PAR kette.sh AU MONTAGE (chef-37, décision M1 05:46Z) : ce sont les liens neufs de mes portes (cloches retirées, interrupteurs lus). liens ⑦ est vert.

NAVIGATEUR → M2.nav37 : 74 bancs de la liste, md5 0bd4ee54308ebfee1aeafbfb26038c8f, dans travail/a2-gestes-1113/nav-74.txt.
- 65 sont reconnus au texte.
- 9 autres ont été coupés par la garde (« Executable doesn't exist at /nonexistent ») : p024 ×3, p029 ×4, p057, p067.
- Je n'en ai joué AUCUN.
