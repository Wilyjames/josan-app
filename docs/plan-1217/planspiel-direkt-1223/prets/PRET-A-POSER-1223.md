# Compte 4 : tout ce qui est prêt et pas encore en production (22:51)

Production comparée : 24503a60c15. 368 branches `c4/…` : 199 en production, 25 dans la tête A, 49 dans la tête B, 2 dans la réunion de h99, 93 ailleurs (tableau 4).

## 1. Tête A, à poser maintenant : `c4/h98-konto-1223` @ 45c372157e5
Construite, ouverte sans erreur. Page du Leitwerk avec elle : `c4/leitwerk-schnell-seite-1223` @ 3340febddb4. Clé neuve : `fahrgemeinschaft:handfahrten_heute_1223`. Migration : 20261223672000 (filtre médical) et 20261223540200 (un banc rouge, cas QM : A5 corrige ; l'app se pose sans elle).

| Branche | sha | Date | Dernier commit |
|---|---|---|---|
| `c4/eskalation-dokument-1223` | 11bc422ae63 | 23.12-21:56 | Banc de la chaîne (NACH) : la migration de ce lot y est inscrite |
| `c4/fix-ersatz-erfaehrt-1223` | 74ba056fd8e | 23.12-21:05 | Ersatzkette : la carte « Plan senden » se peint aussi sans données |
| `c4/fix-ersatz-erfaehrt-h97b-1223` | afc784943b3 | 23.12-21:25 | Réunion avec h97b (3e990376b56, production), registres refaits |
| `c4/fix-lohn-plan-ungelesen-h97b-1223` | 2928c45179b | 23.12-22:03 | Lohn : une semaine d'un mois d'avant non lue pose une question avant export, Freigabe et Abschluss, au lieu de bloquer p |
| `c4/fix-ma-heute-6h-1223` | 9d9190f2b09 | 23.12-22:04 | Mitarbeiter de nuit : après minuit, la Schicht commencée hier est « Heute » jusqu'à sa fin |
| `c4/fix-neue-fahrt-1223` | aa73685ded6 | 23.12-21:24 | « Neue Fahrt » : la clé de cache écrite en clair, éteinte rien n'est touché |
| `c4/fix-neue-fahrt-h97b-1223` | ae89ad025e8 | 23.12-21:30 | Réunion avec h97b (3e990376b56, production), registres refaits |
| `c4/fix-panne-1223` | 0079ed48e15 | 23.12-22:36 | MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht |
| `c4/fix-plan-abgelehnt-zurueck-1223` | 2cccd3ca6e7 | 23.12-22:15 | Wochenplan : l'écriture d'une autre semaine ne ferme pas non plus la question « Meine behalten » |
| `c4/fix-prognose-quelle-1223` | 128e77f5ca7 | 23.12-22:09 | Prognose (R24) : tant qu'une source n'est pas lue, « wird geladen » ou « nicht gemessen », jamais « 32 von 35 » ;  |
| `c4/fix-ville-etiketten-1223` | d98a5be0c7e | 23.12-16:58 | Alte Stadt: die Schilder rufen sich beim zweiten Öffnen nicht mehr endlos auf (Karte blieb leer) |
| `c4/fix-wartet-netz-1223` | 5a819c70445 | 23.12-18:36 | fix(ma-telefon): « wartet auf Netz » ne reste plus affiché alors que tout est envoyé |
| `c4/fix-worte-nach-antwort-1223` | 882971286e2 | 23.12-21:07 | « gesendet » et « gespeichert » seulement après la réponse du serveur ; l'écran de démarrage dit ce que l'appare |
| `c4/h98-konto-1223` | 7de1e8c774d | 23.12-21:31 | h98 : « Ist-Zeit eintragen » ouvre la bonne Schicht (MA-1, 9ea24466f19) |
| `c4/h98-ma-eins-1223` | 1ed1ed639a2 | 23.12-22:45 | fix(ma-eins): un papier encore valable n'est plus « abgelaufen » ; la carte « Morgen » attend sa place chez le Mitar |
| `c4/h98-ma-nacht-1223` | 9ea24466f19 | 23.12-22:27 | fix(ma-zwilling): « Ist-Zeit eintragen » dans « Alles, was über dich läuft » ouvre la Schicht de ce jour, saisie o |
| `c4/h98-mein-platz-1223` | 5bee5f07adb | 23.12-21:55 | Mein digitaler Zwilling : le banc compte les offenen Punkte comme la page |
| `c4/h98-rechnung-1223` | c6ba7a3a31e | 23.12-20:42 | Retour sur 77cbc1392b2 : chaque compte est son propre témoin au serveur, la mesure partielle d'un profil n'y ferme rien |
| `c4/h98-zeile-1223` | ebee4f56005 | 23.12-22:31 | Réunion : c4/h98-konto-1223 |
| `c4/k11-kette-schnell-1223` | 9b5a45c3bb0 | 23.12-21:59 | Merge remote-tracking branch 'origin/c4/h98-konto-1223' into c4/k11-kette-schnell-1223 |
| `c4/klare-saetze-h97b-1223` | 0a140bc6686 | 23.12-21:57 | Verlauf der Stadt : une Baustelle posée à la fin de la semaine ne change pas le rang des autres, le nom reste (COORD4) |
| `c4/leitwerk-schnell-1223` | e6b1afb7ae1 | 23.12-22:31 | Leitwerk: beim Öffnen zwei Wochen Verlauf, Einstellungen erst auf Wunsch |
| `c4/ma2-prod-woche-1223` | 64a28de962f | 23.12-21:47 | Nach « Öffnen » mit einer Woche kommt die Zeile unter die Augen |
| `c4/qm-1223` | bcbaca2cc50 | 23.12-22:31 | Fiche qm:lage_zuerst_1223 à jour |
| `c4/zwilling-neu-entscheidung-1223` | cd7d936cf5b | 23.12-21:58 | Banc Stammdaten : les deux chiffres « nicht gelesen » déclarés |

## 2. Tête B, juste après : `c4/next-tout-1223` (Z2), h99 et la suite
Construite et ouverte à f21b0020aca ; 1 140 fichiers d'essais en cours. Migrations : 20261223307000, 530000, 540200, 635000. **Pas** 150700 (Sakra, ordre du Chef) ; 520400 : à montrer au Chef.
Clés neuves : `antraege:ersatz_oben_1223` `css:info_unten_1223` `fahrgemeinschaft:fahrer_abwesend_1223` `ln:kopf_alle_baustellen_1223` `ma:krank_heute_1223` `ma:platz_1223` `perf:geraete_versetzt_1223` `ressourcen:platz_1223` `zwilling:kontingent_einmal_1223` `zwilling:rechte_geliehen_1223`.

| Branche | sha | Date | Dernier commit |
|---|---|---|---|
| `c4/ablauf-anlass-1223` | b82b62f13e0 | 23.12-18:48 | Abläufe : un Ablauf né d'un événement nomme son chantier et son client (M5) |
| `c4/app-a1-h98-1223` | 10df6e3602f | 23.12-19:40 | Bank « + Woche » : kennt die Prüfung « Woche nicht gelesen » |
| `c4/app-a1-union-1223` | da40eef3c23 | 23.12-18:24 | Merge commit '91c6572f3cf' into a1-union |
| `c4/app-a1-wochenplan-1223` | 91c6572f3cf | 23.12-18:24 | A1 : Bilder vorher und nachher (erfundene Daten) |
| `c4/app-a2-teamleiter-1223` | 78b9821d613 | 23.12-19:23 | Réunion avec c4/app-gesamt-1223 @ b89e0419b16 : le Regelkreis garde les deux ajouts |
| `c4/app-a3-personal-1223` | 817eaa67817 | 23.12-19:14 | Réunion : c4/app-gesamt-1223 dans A3 ; le banc n430 suit la phrase du départ |
| `c4/app-a5-mitteilungen-1223` | eed4e85c664 | 23.12-19:13 | Lohn : une semaine d'un mois d'avant non lue pose une question avant export, Freigabe et Abschluss, au lieu de bloquer p |
| `c4/app-dokument-blockiert-1223` | 8c2f63ab594 | 23.12-20:56 | Cloche : le document échu qui empêche de travailler passe devant, avec son nom et ce qu'il faut faire (trouvé par A3) |
| `c4/app-gardes-1223` | c2a23f21f64 | 23.12-22:17 | Deux bancs dont le premier import dure 15 à 25 s : délai mesuré |
| `c4/app-gesamt-1223` | 493e00334e5 | 23.12-21:44 | Bancs h99 : l'Absage sans réseau attend sur le téléphone ; Frist-Wirkung joue l'ordre de la production |
| `c4/app-gesamt-next-1223` | 084f3df40cb | 23.12-20:40 | Réunion : matel @ 732688279a4 |
| `c4/app-ma-punkte-1223` | 5cc9ffc76b7 | 23.12-19:55 | Réunion : c4/fix-menues-start-1223 (l'app s'ouvre à nouveau : un accent grave dans menues.js coupait le texte) |
| `c4/app-ma-tete-1223` | 879238b513c | 23.12-18:46 | fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière |
| `c4/app-prognose-quelle-1223` | 90c8352dd4e | 23.12-22:10 | Prognose (R24) : tant qu'une source n'est pas lue, « wird geladen » ou « nicht gemessen », jamais « 32 von 35 » ;  |
| `c4/app-srv-rechte-1223` | 605196d3d00 | 23.12-18:30 | Réunion : c4/app-srv-schnell2-lage-1223 @ 3c6fc18b885 (droits prêtés au moteur du Zwilling, clé éteinte) dans l'app |
| `c4/app-srv-schnell2-1223` | a8746a224a8 | 23.12-18:10 | SRV2 : 20261223635000 — la migration manquante de « Meine Signale » (Unterkunft storniert, Restkosten) ; plus de 404 |
| `c4/app-srv-schnell2-lage-1223` | 3c6fc18b885 | 23.12-18:20 | Droits prêtés : supabase.js lançait dans le Worker sa propre lecture à la connexion ; avec la table prêtée, elle t |
| `c4/app-start-lesen-1223` | 4bf461eb08b | 23.12-18:42 | Ouverture : un autre compte ou la déconnexion ferme la fenêtre de lecture |
| `c4/css-telefon-1223b` | a391ff653fc | 23.12-18:22 | Fusion : c4/app-gesamt-1223 (nouvelle base commune) dans CSS-TELEFON |
| `c4/css-telefon-zwei-tipps-1223` | a391ff653fc | 23.12-18:22 | Fusion : c4/app-gesamt-1223 (nouvelle base commune) dans CSS-TELEFON |
| `c4/css-tout-1223` | 75b9bb27277 | 23.12-22:18 | CSS lot 3 : l'écran ne saute plus au chargement |
| `c4/fix-feierabend-netz-1223` | 1b338e75485 | 23.12-18:25 | Banc des écrans : StatusOffen est vide tant que rien n est refusé, déclaré avec sa raison |
| `c4/fix-schale-1223` | 5283fd8afe8 | 23.12-18:46 | fix(ouverture): une mise à jour coupée dans les premières secondes garde l'ancienne version entière |
| `c4/k11-versetzt-1223` | 3d1f24fdb1b | 23.12-20:10 | Réunion : app-gesamt dd285ea2ae1 ; index des fiches refait |
| `c4/k11-vierzig-1223` | 97237a64641 | 23.12-18:24 | Réunion : app-gesamt à jour (66975ecc891) ; reste de ce lot : « réseau mort » oublié au retour du réseau |
| `c4/k7-bancs-h99-1223` | cb460d2aabe | 23.12-21:12 | Mein digitaler Zwilling : la semaine et ses réponses sont chargées avec le Verlauf, comme dans le Leitwerk |
| `c4/ma-geht-1223` | c018a0539c3 | 23.12-17:30 | Wochenplan : la semaine choisie arrive par une ligne que les gardes savent lire |
| `c4/ma-geht-suite-1223` | 983aae57d0f | 23.12-18:10 | Un Mitarbeiter qui part : la liste de ses Schichten, « Ersatz suchen » pour chacune (suite de fd09ca11cf9) |
| `c4/ma-nachweise-suite2-1223` | 997b3f596a1 | 23.12-19:05 | Nach « Öffnen » zeigt der Rahmen die echte Zeile, nicht die Josan-Zeile am Seitenende |
| `c4/ma-nummern-1223` | fda4fdc78b3 | 23.12-22:31 | feat(ma-plan): un numéro qui manque dit qui le saisit (la Einsatzleitung) et quoi faire si ça presse |
| `c4/ma-plan-px-1223` | 1f61ff82422 | 23.12-20:34 | Plan : « Leistungsnachweise offen » ouvre la feuille sur le Leistungsnachweis ; « Einsatzleitung prüft deine Zeit » |
| `c4/ma-platz-ecrans-1223` | 732688279a4 | 23.12-21:27 | ma:platz_1223, Stunden : la Schicht d'aujourd'hui reste visible, seuls les jours suivants se replient |
| `c4/ma-sachen-lage-1223` | da5e058c008 | 23.12-22:09 | MA-3 : Fahrgemeinschaft, Material et Datencenter ne disent plus 0 quand la source n'est pas lue |
| `c4/ma-sachen-next-1223` | d03056d4a67 | 23.12-20:16 | Réunion : MA-3 lot 8 avec c4/app-gesamt-next-1223 @ d4aa082984e |
| `c4/ma-sachen-panne3-1223` | adf1f64717f | 23.12-21:01 | Merge remote-tracking branch 'origin/c4/app-gesamt-next-1223' into c4/ma-sachen-panne3-1223 |
| `c4/ma-sachen-suite-1223` | 0ab1879f990 | 23.12-19:14 | MA-3 lot 8, gardes : les tests suivent, deux fichiers épinglés rendus |
| `c4/ma-union-1223` | 15ca5eec40d | 23.12-18:50 | MA-1 : banc des lectures tombées, la phrase réunie de Plan |
| `c4/ma2-lage-1223` | c502f477c8d | 23.12-21:12 | Base à jour : c4/app-gesamt-next-1223 @ ab3cbbd9952 ; la clé de l'objet (S1), l'endroit et la semaine (MA-2) ensemble |
| `c4/ma2-start-kaputt-1223` | db6268bdb5a | 23.12-19:58 | Refonte menues.js : l'app redémarre (un accent grave dans un commentaire coupait la feuille de style) |
| `c4/next-tout-1223` | c0604ea24e9 | 23.12-22:42 | Registres refaits après S2, MA-1 et MA-3 |
| `c4/next-z2-1223` | 1c56058e5aa | 23.12-22:11 | Version d'après : cinq ajouts voulus nommés mot pour mot (vues qui s'ouvrent en haut, Krankmeldung bestätigt, Kraftst |
| `c4/s2-zwilling-zustaendig-1223` | 66a8687b21b | 23.12-22:31 | Wochenkontingent, question unique : le Ja échouait dans l'app montée, réparé |
| `c4/smart-josan-fragen-1223` | 8ab8518f645 | 23.12-22:17 | Josan : la question posée au jumeau reste en haut de l'écran, comme toutes les autres |
| `c4/smart-josan-handeln-1223` | 88bf39e3946 | 23.12-19:45 | Feuille critique refaite après la règle de la barre du bas |
| `c4/smart-josan-lage-1223` | 46e8d918a39 | 23.12-17:51 | Garde ma-optionen : l'écriture d'avant la phrase du jour, nommée mot pour mot |
| `c4/sperre-next-1223` | 34b237af5a2 | 23.12-19:52 | Bancs du téléphone : un papier qui bloque le dit (sperrt), et sans Sperre la Schicht reste |
| `c4/z1-entscheidet-1223` | 1fc809d9af8 | 23.12-19:54 | Mein digitaler Zwilling : « Rückgängig » suit darf_rueckgaengig du serveur (migration 662200) |
| `c4/z1-info-1223` | eb0af02c74c | 23.12-19:38 | Réunion : app-gesamt et c4/h98-mein-1223 @ 1d76f9f07eb, dans la version premium de Mein digitaler Zwilling |
| `c4/zwilling-neu-socle-1223` | 846e57c7400 | 23.12-18:53 | Compte à plusieurs profils : la liste d'un profil secondaire vient de la mesure de l'app, plus « nicht gelesen » |
| `c4/h99-konto-1223` | 321e3383a4f | 23.12-22:03 | Mein digitaler Zwilling, Lage : la pièce « verlaufSachen » (Klare Sätze) entre dans les cas, comme le banc la demand |
| `c4/z1-platz-gesamt-1223` | 7067da51261 | 23.12-21:30 | Liste : « Fehlende Rechnungen » ne reste plus « wird geladen » pour toujours chez un profil sans Leistungsnachweise |

## 3. Clés déjà dans la production, encore éteintes
La paie : `lohn:nach_austritt_unbezahlt_1223` et `lohn:austritt_abwesenheit_1223` (ensemble), `lohn:datev_stunden_bezahlt_1223`, `lohn:nachweis_buero_euro_1223`, `lohn:vorschuss_grenze_monat_1223`, `lohn:buero_kondition_monat_1223`, `lohn:vertrag_ab_datum_1223`, `fix:controlling_jahreslohn_1223`. Effet lu à 14:31 : les deux premières ne touchent personne ; `vertrag_ab_datum` peut changer ce mois-ci la paie de 2 personnes (`P7-LOHN.md`).
Les autres : `compte4/CLES-ETEINTES-C4-1223.md` ; K7 donne la liste à jour.

## 4. Pas encore réuni : chaque branche, à réunir ou à écarter avec sa preuve
Une branche d'essai, de page ou remplacée est ici aussi, pour que rien ne se perde. K7 a déjà jugé les plus anciennes (`compte4/INVENTAIRE-LOTS-1223.md`).

**Verdicts de LOTS-RESTES (23.12., 23:30)**, comparés ligne à ligne avec `c4/h98-konto-1223` @ 0c26a5d4d41 et `c4/next-tout-1223` @ 8777f4795b3. RÉUNIE = manquait, maintenant dans `c4/lots-restes-1223` (app) ; les huit premiers lots sont déjà dans `c4/next-tout-1223` (3890d40edbd). PAGE = page du Leitwerk, dans `c4/lots-restes-seite-1223` ; elle n'a pas été construite ici, il manque les données de `echt/bau`. DONNÉE À UN AUTRE = pas jugée ici.

| Branche | sha | Date | Dernier commit | Verdict | Où, ou par quoi |
|---|---|---|---|---|---|
| `c4/a4-direkt-zu-1223` | eb1763d30c4 | 23.12-17:45 | Réunion : « Direkt zu » de Z0 (0e0d9ba3cc5) et d'A4, une seule table pour Kraftstoff et Material | DÉJÀ LÀ | le même commit est dans les deux têtes ; seule la fusion est à part |
| `c4/abnahme-2-essai-1222` | e787c523db4 | 22.12-13:02 | Merge remote-tracking branch 'origin/c2/fix-ville-lente-1222' into c4/abnahme-2-essai-1222 | ESSAI | aucun code propre |
| `c4/abnahme-profile-1222` | 53496599555 | 22.12-14:47 | EN PAUSE : AU-7.7, essai des quinze profils, constats pas encore reportés | DÉPASSÉE | essais ; son correctif de rechargement est remplacé par e9dfd467c38 (lib/neuladung.js) |
| `c4/app-a1-baustelle-1223` | 5a3621e192b | 23.12-20:47 | Carte de la Baustelle : clé lue par sa propre porte, carte des lecteurs à jour | RÉUNIE | manquait : la carte de la Baustelle (baustelle:karte_1223, éteinte) |
| `c4/app-a3-nichtgelesen-1223` | 5fc134cab03 | 23.12-21:34 | Source tombée : plus de faux 0 ni de « keine » sur douze profils | RÉUNIE | manquait en partie ; dans `c4/lots-restes-1223` @ 6342e785531, après les huit lots |
| `c4/app-a4-ressourcen-1223` | 79381961d62 | 23.12-22:26 | Garde d'App.jsx : le commit d'A4 est nommé | DONNÉE À UN AUTRE | pas jugée ici |
| `c4/app-a6-leitung-1223` | 49817e2dcfc | 23.12-21:43 | QM : les listes de choix d'une Abweichung n'ont plus deux cadres ; banc du téléphone | DÉJÀ LÀ | 2a0ab3a4dec est dans next-tout ; donnée à un autre |
| `c4/app-css-buero-1223` | 7a288d54bcb | 23.12-22:39 | Merge branch 'c4/next-tout-1223' of https://github.com/Wilyjames/josan-app into c4/app-css-buero-1223 | DÉJÀ LÀ | 7a288d54bcb est dans next-tout |
| `c4/app-css-vite-1223` | 99b8d64b8ab | 23.12-13:28 | CSS : feuille critique renouvelée, trois gardes suivent la nouvelle écriture | DÉJÀ LÀ | ses 28 lignes d'app sont toutes dans next-tout |
| `c4/app-lage-1223` | 6d4fb7f1fc1 | 23.12-19:54 | Abweichung : le nombre oui, le titre non, chez qui son registre ne la montre pas (Lage, Mein digitaler Zwilling, Seite) | DÉPASSÉE | reprise dans h98-lage-wahr2-1223 (donnée à un autre) |
| `c4/app-ma-z4-1223` | 71d20a8d5a8 | 23.12-17:44 | Réunion : tête de Z4 (569b0e14f5e, app-gesamt-1223 dedans) + MA-TELEFON lots 4 à 6 (c4/app-ma-1223d @ 13ef81dd36e) ;  | DÉJÀ LÀ | une fusion, aucun code propre |
| `c4/app-panne-1223` | 5cee64ecc1a | 23.12-22:40 | MA-TELEFON : une panne ouverte redevient un cas, et l'Einsatzleitung la voit quand elle touche une Schicht | RÉUNIE | manquait : une panne ouverte redevient un cas |
| `c4/app-recette-1223` | b5f987b975a | 23.12-17:17 | RECETTE : les nombres qui changent, vue par vue | ESSAI | bancs de recette seulement |
| `c4/app-start-tete-1223` | c2b27bca75d | 23.12-22:07 | Réunion : la Schicht de nuit d'hier (c4/fix-ma-heute-6h-1223) ; même règle dans heuteSofort.js | DONNÉE À UN AUTRE | pas jugée ici |
| `c4/banc-h94-rapide-1222` | 100b49c08cc | 22.12-13:45 | Fusion de c4/fix-mappe-morgen-1222 @ 57205b1db24 dans c4/banc-h94-rapide-1222 | ESSAI | aucun code propre |
| `c4/direkt-abnahme2-1223` | b8766995a32 | 23.12-07:56 | C4-ABNAHME-2 : h96b, délai de la visite et lecture à moitié faite ; besuch-live à 04:40 | ESSAI | bancs seulement |
| `c4/direkt-abnahme3-1223` | 3b7777bd7e0 | 23.12-22:40 | C4-ABNAHME-3 : ce que chaque profil reçoit des types de documents | ESSAI | bancs seulement ; la branche avance encore |
| `c4/direkt-faelle-h96-1223` | 62c8b34f3e5 | 23.12-06:22 | h96 : page du direct rebâtie depuis le bus ae6dbfaed58, plus le correctif de K5 (Fälle non lus : ni « steht nicht meh | DÉPASSÉE | une page bâtie du matin, remplacée par c6e179dd2af |
| `c4/direkt-h96-tempo-1223` | 56740b12743 | 23.12-06:25 | Banc : une Absage, du geste à l'écran, dans l'app entière | DÉJÀ LÀ | teile/kosten.js et wirtschaft.js, avec « behaelt » en plus |
| `c4/direkt-k11-1223` | 30e954afd66 | 23.12-20:12 | Banc : quarante ouvertures et quarante retours, une trace réelle chacun, posés sur le même instant | ESSAI | bancs seulement |
| `c4/direkt-k5-eilig-1223` | a7628f656f8 | 23.12-05:10 | Planspiel direct : un Teil « eilig » passe avant les courts ; le parcours d'une ressource est à l'écran en 3 à 5 s  | DÉJÀ LÀ | lauf.js et teile/quellen.js, dans une forme plus récente |
| `c4/direkt-k5-rueckkehr-1223` | 6a6abd54755 | 23.12-06:03 | Planspiel direct : après une panne, une erreur d'avant le passage ne garde plus « nicht gelesen » (à relire : garde  | DÉJÀ LÀ | autopilotLesung.js ; il ne manque qu'un commentaire |
| `c4/direkt-naht-1223` | 0b37033601d | 23.12-04:04 | Bancs du direct : la seule entrée est maintenant planspiel:fassung_1223 | DÉJÀ LÀ | toutes ses lignes d'app sont là |
| `c4/direkt-rueckkehr-h96plus-1223` | a7be761a7ae | 23.12-08:30 | Retour du serveur : une grande panne se demande jusqu'au dernier Teil relu (plus d'attente d'une minute quand il en rest | DÉJÀ LÀ | dauerlauf.js et stopp/, dans une forme plus récente |
| `c4/direkt-rueckkehr-ohne-stopp-1223` | 5720a7be374 | 23.12-08:51 | Retour du serveur, autopilote et parcours, sans le Stopp ; épreuve d'une panne au premier temps d'une ouverture | DÉJÀ LÀ | autopilotLesung.js et lauf.js, dans une forme plus récente |
| `c4/direkt-seite-h96-1223` | ee787807664 | 23.12-05:33 | h96 : page du direct rebâtie sur la tête d'essai 401a36d27bf et le bus 95c9325bc6b (bandeau de K12), plus le lit de la | DÉPASSÉE | une page bâtie du matin, remplacée par c6e179dd2af |
| `c4/direkt-seite-h96b-1223` | b79d891ba49 | 23.12-06:25 | h96b : page du direct rebâtie depuis le bus 7f6678f2634, avec les Fälle non lus (K5) et plus de vert quand une source  | DÉPASSÉE | une page bâtie du matin, remplacée par c6e179dd2af |
| `c4/direkt-sofort-h96b-1223` | 52d9997f94a | 23.12-08:03 | C4-PLAN-SOFORT : listes fermées de state:wa et de « gemeldet », les Teile de h96b relus et nommés | ESSAI | listes d'un banc |
| `c4/direkt-stopp-1223` | 23f80ebb3c3 | 23.12-06:53 | K7, L3 : le vrai Stopp par Bereich depuis le Planspiel (planspiel:fassung_stopp_1223, AUS) | DÉJÀ LÀ | planspielFassung/stopp/ (planspiel:fassung_stopp_1223), dans une forme plus récente |
| `c4/direkt-stopp-h96plus-1223` | 8a15d9c9c9b | 23.12-08:53 | Vrai Stopp (L3, clé AUS) par-dessus la branche sans Stopp @ 5720a7be374 | DÉJÀ LÀ | planspielFassung/stopp/, dans une forme plus récente |
| `c4/direkt-tempo-1223` | c2995ff3fcf | 23.12-02:59 | K2 · vitesse : la mémoire de lecture ne passe pas d'un passage à l'autre, prouvé | DÉJÀ LÀ | même contenu, autre sha |
| `c4/erstes-oeffnen-1223` | 9e6d173f264 | 23.12-18:38 | Première ouverture : une clé d'argent, de Nachweise ou de demandes tombée ne ferme plus la ville | DÉJÀ LÀ | reste seulement l'ancien nom « Planspiel » au lieu de « Leitwerk » |
| `c4/essai-ensemble-1222` | 1f1175751a2 | 22.12-12:56 | Correction : le résultat de « Wenn? » plantait (Uebernehmen is not defined) | DÉJÀ LÀ | stunde/anschluss.js, dans une forme plus récente |
| `c4/fix-abgang-plan-1223` | 7bf530fc44f | 23.12-17:49 | Retirer un Mitarbeiter sans droit sur le plan : l'Einsatzleitung l'apprend et le remplace | DÉJÀ LÀ | stammdaten/austrittPlan1223.js |
| `c4/fix-autopilot-bank-h96-1223` | 60c727a8d34 | 23.12-06:47 | Test de l'Autopilot dans Chromium : bouchon pour faul(), le banc n'empaquette plus toute l'app | ESSAI | un banc seulement |
| `c4/fix-controlling-jahreslohn-1223` | f2ed6a771b6 | 23.12-09:05 | Controlling, « Wirtschaftlichkeit » : la somme du travail déposée compte dans « gemessen » (clé fix:controlling_j | DÉJÀ LÀ | bf2f1650248 |
| `c4/fix-ersatzkette-horaire-1222` | ceaa6e3aa30 | 22.12-18:29 | K11 : « Ersatz vorbereiten » rejoué à l'écran sur 95c68090306, captures et résultats (aucun code) | DÉPASSÉE | 95c68090306, même défaut réparé autrement |
| `c4/fix-fahrer-abwesend-1223` | 52e43d0df0b | 23.12-21:00 | Registres : l'enveloppe du conducteur absent est nommée | RÉUNIE | par krank-morgen-1223, dans sa version réparée |
| `c4/fix-fahrer-abwesend-h97b-1223` | 1e2113937c9 | 23.12-21:27 | Réunion avec h97b (3e990376b56, production), registres refaits | RÉUNIE | par krank-morgen-1223 ; « Fahrer noch offen » (9a6b5cc91f6) dedans |
| `c4/fix-glocken-ohne-schalterkarte-1223` | 19e6967ebd3 | 23.12-09:01 | Cloches sans carte : gardes sans ligne ajoutée (des bancs citent des numéros de ligne) | DÉPASSÉE | lib/automatikTor.js garde les mêmes écrans |
| `c4/fix-lohn-plan-ungelesen-1223` | 778e9377b99 | 23.12-19:03 | Lohn : une semaine d'un mois d'avant non lue pose une question avant export, Freigabe et Abschluss, au lieu de bloquer p | DÉPASSÉE | fix-lohn-plan-ungelesen-h97b 2928c45179b |
| `c4/fix-mappe-morgen-h93-1222` | e818d807ead | 22.12-13:42 | App Mitarbeiter : la Schicht de demain ne montre plus le Material d'aujourd'hui | DÉJÀ LÀ | même contenu, autre sha |
| `c4/fix-neuladung-nur-chunk-1222` | 0592ca70512 | 22.12-14:31 | La page ne se recharge plus pour un refus du serveur | DÉPASSÉE | e9dfd467c38 (lib/neuladung.js, istDateiFehler) |
| `c4/fix-plan-cursor-1223` | 422f38bea37 | 23.12-05:10 | Contient la production h95c (95445a3baf6) | DÉJÀ LÀ | lib/geduldigesFeld.js, même règle, sans clé |
| `c4/fix-plan-senden-anzeige-1223` | 26f091771af | 23.12-19:43 | Plan senden : nach jedem Senden liest der Schirm die Woche neu ; 📨 und « 3 / 15 » bleiben nicht mehr stehen | DÉJÀ LÀ | même contenu, autre sha |
| `c4/fix-plan-serverpanne-1223` | 2e9152474a6 | 23.12-20:47 | Wochenplan : une saisie faite pendant une panne du serveur (5xx) reste gardée, se dit et repart ; « gesendet » seulem | DÉJÀ LÀ | 834737721563 |
| `c4/fix-wenn-uebernehmen-1222` | 903036a9165 | 22.12-11:58 | Correction : le résultat de « Wenn? » plantait (Uebernehmen is not defined) | DÉJÀ LÀ | même contenu, autre sha |
| `c4/h96-wirtschaft-1223` | f392e0e0145 | 23.12-06:04 | Fusion de c4/direkt-seite-h96-1223 (ee787807664) dans c4/h96-wirtschaft-1223 | DÉJÀ LÀ | e7dc6ba6085 ; le reste est une page bâtie du matin |
| `c4/h96b-wirtschaft-1223` | 7146610207c | 23.12-08:39 | Planspiel, Wirtschaftlichkeit : la somme déposée par année compte dans « gemessen » ; le résultat dit les mêmes p | DÉJÀ LÀ | e317a0d7ed0 |
| `c4/h96c-wirtschaft-1223` | 3e8b3f59d59 | 23.12-08:39 | Planspiel, Wirtschaftlichkeit : la somme déposée par année compte dans « gemessen » ; le résultat dit les mêmes p | DÉJÀ LÀ | e7dc6ba6085 et e317a0d7ed0 |
| `c4/h97-direkt-1223` | 53a243044f3 | 23.12-17:24 | Réunion : c4/lots-ville-1223 @ 929e61ce9b4 | DÉJÀ LÀ | dans une forme plus récente |
| `c4/h98-lage-wahr-1223` | 438867c74c2 | 23.12-21:06 | Garde heute-buero : la Lage de S5 défaite d'abord | DÉPASSÉE | h98-lage-wahr2-1223 (donnée à un autre) |
| `c4/h98-lage-wahr2-1223` | 2a0e8271839 | 23.12-22:30 | Gardes : les deux commits de S5 dans App.jsx nommés, le test de la Lage suit la page neuve | DONNÉE À UN AUTRE | pas jugée ici |
| `c4/h98-lage-zuerst-1223` | 555fb7f396e | 23.12-22:21 | Lage : la vue d'avance garde les places, rien ne saute | DÉJÀ LÀ | 555fb7f396e est dans next-tout |
| `c4/h98-ma-seite-1223` | f3fa5dcfc8b | 23.12-19:21 | « mindestens » seulement là où un profil ne mesure qu'une partie (Fehlende Rechnungen) ; les Pflichten n'en sont pas | DÉJÀ LÀ | zwillingNeu/kern/teilweise.js, dans une forme plus récente |
| `c4/h98-nachweis-zeile-1223` | 9d44a22f61e | 23.12-22:20 | Réunion de c4/h98-zeile-1223 (53acefb20d0) : une ligne de Nachweis dit l'état et le document, dessous la personne et l | DONNÉE À UN AUTRE | pas jugée ici |
| `c4/h98-rechnung-next-1223` | b26ae116ff0 | 23.12-20:50 | Réunion : c4/h98-rechnung-1223 @ c6ba7a3a31e dans app-gesamt-next ; « nicht vor dem Schichtende » (S5) et les semaine | DÉJÀ LÀ | une fusion, aucun code propre |
| `c4/k1-reste-1223` | b90cf2e3649 | 23.12-09:00 | EN PAUSE : outil K1, ouvre des lieux de la ville par profil et largeur et relève sections, erreurs et débordements | ESSAI | un outil ; son seul code d'app est celui d'essai-ensemble-1222, déjà là |
| `c4/k11-qm-schnell-1223` | 8e4817601a6 | 23.12-21:11 | Ville, Quality Manager : sa réponse arrive avec la ville, plus après tous les calculs | RÉUNIE | par seite-app-1223 |
| `c4/klare-saetze-1223` | f88ecbcf13c | 23.12-20:45 | Verlauf der Stadt, suite : un Vorschlag dit pour qui, pourquoi et ce qu'il change (seulement avec l'écran Bewertung) ;  | DÉPASSÉE | klare-saetze-h97b-1223 (0a140bc6686) |
| `c4/klare-saetze-h98-1223` | 055c2d3acff | 23.12-19:10 | Klare Sätze sur la production d'aujourd'hui (0a73c5d7714) | DÉPASSÉE | klare-saetze-h97b-1223 (0a140bc6686) |
| `c4/krank-morgen-1223` | d427a7fda70 | 23.12-22:36 | Garde ma-optionen : les commits d'App.jsx de la branche nommés un par un | RÉUNIE | manquait : « Kann nicht » au Wochenplan, Fahrer absent (clés éteintes) |
| `c4/leitwerk-schnell-seite-1223` | 3340febddb4 | 23.12-22:32 | Merge remote-tracking branch 'origin/c4/seite-1223' into c4/leitwerk-schnell-seite-1223 | PAGE | base de c4/lots-restes-seite-1223 |
| `c4/ln-lage-zuerst-1223` | a0dc8e84ada | 23.12-18:17 | Leistungsnachweise : en haut, la situation en une phrase et une ligne par cause, avec les sept réponses et la liste exa | DÉPASSÉE | contenue dans h98-lage-wahr2-1223 (donnée à un autre) |
| `c4/lots-ville-1223` | 85cc62c11b4 | 23.12-18:12 | Fusion c4/h97-direkt-1223 53a243044f3 (K7) dans C4-LOTS-VILLE | DÉJÀ LÀ | dans une forme plus récente |
| `c4/lots-ville-h97b-1223` | 96238e0e626 | 23.12-18:13 | C4-LOTS-VILLE : « Wieder selbst machen lassen » depuis la nouvelle page ; journal seul = la Stufe d'avant, jamais plus | DÉJÀ LÀ | dans une forme plus récente |
| `c4/ma-info-1223` | dd85f431bff | 23.12-17:30 | MA-1 : INFO-STANDARD sur Heute, Plan et Schicht, avec la tête du 23.12. (D20 à D23) | DÉJÀ LÀ | D20 à D23, dans une forme plus récente (checkinStatus.js, FeierabendHeute.jsx) |
| `c4/ma-nachweise-1223` | f1b026c1c7a | 23.12-14:11 | MA-2 : document signé dit « Deine Unterschrift ist gesetzt », bouton Bauüberwacher derrière « Mehr » sans place p | DÉJÀ LÀ | dans une forme plus récente |
| `c4/ma-recette-1223` | 2e0088ceab8 | 23.12-22:43 | MA-RECETTE : essais de 22:30 à 23:00 (refus et choix du Wochenplan, nuit, numéros, Tank) | ESSAI | bancs seulement |
| `c4/ma-sachen-1223` | e64743534d0 | 23.12-13:00 | MA-3 repart de la tête du Mitarbeiter (c4/ma-tete-1223 @ 6e64e5631b2) ; plus de mot technique à l'écran | DÉJÀ LÀ | dans une forme plus récente |
| `c4/ma-tete-1223` | 6e64e5631b2 | 23.12-12:43 | MA-1 : une seule source pour « vor Ort », un seul nombre pour la semaine, la dernière réponse du passager | DÉJÀ LÀ | dans une forme plus récente |
| `c4/ma-tete-1223b` | 9b95e052bd5 | 23.12-18:34 | MA-1 : présence ou Fahrgemeinschaft pas lues : Heute et Team le disent ; un geste en attente part aussi à la reconnexi | DÉJÀ LÀ | dans une forme plus récente |
| `c4/ma2-josan-sieben-1223` | 1674b4b58a4 | 23.12-17:32 | Abnahme Smart + Josan: sieben weitere Büroprofile auf eec79b33092, 360 und 1440 | ESSAI | bancs seulement |
| `c4/personalkosten-summe-1223` | 9d4df2c27ad | 23.12-21:56 | Banc de la chaîne (NACH) : la migration de ce lot y est inscrite | RÉUNIE | migration 20261223540100 ; le code part, la clé `planspiel:personalkosten_summe_1223` reste éteinte : le Chef veut lire et approuver chaque changement de droits |
| `c4/qm-ville-1223` | 210b1d890e5 | 23.12-20:26 | Quality Manager : ce qui vient passe avant ce qui est passé, chaque cas porte son chemin, essai dans la vraie page | RÉUNIE | par seite-app-1223 |
| `c4/s2-heute-lesen-1223` | e41cb997c77 | 23.12-19:20 | heute-lesen.sql lit les 36 réglages qui manquaient (Bewertung, Projekte, Standardwerte, Dokument-Typen, Netz, Tagesberi | RÉUNIE | manquait : un outil, 36 réglages de plus |
| `c4/s2-kalender-1223` | 104b158322c | 23.12-21:06 | Leitwerk, page : les cartes ouvertes au toucher sont courtes ; en haut ce qui sert et un bouton, l'information fermée e | PAGE | contenue dans s2-tafeln-1223 (0fdf654f4bf) |
| `c4/s2-karte-1223` | 1c258e2a93b | 23.12-21:06 | Leitwerk, page : les cartes ouvertes au toucher sont courtes ; en haut ce qui sert et un bouton, l'information fermée e | PAGE | contenue dans s2-tafeln-1223 (0fdf654f4bf) |
| `c4/s2-tafeln-1223` | 4fa25cc38ae | 23.12-22:45 | Leitwerk, page : au téléphone, les panneaux et fenêtres sont courts ; ce qui informe est fermé en bas, avec un point | PAGE | manquait dans la page de la tête A ; réunie sur c4/lots-restes-seite-1223 |
| `c4/s2-tankbeleg-1223` | e8797640654 | 23.12-22:13 | Leitwerk, page : « kein Beleg nachgereicht » se range sous « Tankbeleg fehlt », plus sous « Wartet auf eine Prüfun | PAGE | contenue dans s2-tafeln-1223 (e95e78b8970) |
| `c4/s2-uebernehmen-1223` | c95657a5c03 | 23.12-20:03 | Une lecture inventée de la page dans un fichier, avec une semaine suivante (épreuves de « Nächste Woche ») | RÉUNIE | manquait : l'Einsatzleitung lit Zuständigkeit et Verteilung |
| `c4/seite-1223` | 42e4496d841 | 23.12-22:10 | Leitwerk, page : une Abweichung dit « Leitwerk » comme origine, jamais un numéro ; sans cas, le registre s'ouvre simp | PAGE | réunie sur c4/lots-restes-seite-1223 (d03e5a31cac) |
| `c4/seite-app-1223` | c2daae5ecdb | 23.12-22:11 | Quality Manager : essai des gestes de la ville jusque dans l'app (avec la partie d'A2) | RÉUNIE | manquait : les données du Quality Manager pour la ville |
| `c4/seite-erst-1223` | 8257b541514 | 23.12-21:16 | Leitwerk, page : une pièce dit « wird gelesen » tant que la lecture tourne ; « Mein digitaler Zwilling » dans la ba | PAGE | DÉPASSÉE par seite-1223 |
| `c4/smart-josan-abnahme-1223` | dd7ca8e5622 | 23.12-20:43 | ABNAHME-2 : phrases claires, essais à la suite et app montée | ESSAI | bancs seulement |
| `c4/sofort-reste-1223` | c9acabd0ed5 | 22.12-14:37 | C4-PLAN-SOFORT p5 : plus de lookbehind dans ville-chiffres (vieux iPhones), compteur de l'oracle vt2609 à jour | DÉJÀ LÀ | ville-chiffres/modell.js, autres noms de variables |
| `c4/ville-entscheidungen-1222` | bbd9076050a | 22.12-13:40 | K10 : base de contrôle 50f7da4be46 fusionnée | DÉJÀ LÀ | une fusion, aucun code propre |
| `c4/ville-h98-1223` | bf4509411a6 | 23.12-18:52 | Réunion : app-gesamt 7ca26743ee1 (avec h98) dans la ville ; lauf.js et dauerlauf.js gardent la dernière valeur du jour | DÉJÀ LÀ | dans une forme plus récente |
| `c4/ville-und-app-1223` | 07f79abd7ee | 23.12-20:51 | Banc de la Vertretung : la liste des migrations sans l'ancien numéro 630000 | DÉPASSÉE | sa migration 213000 est déjà posée ; les droits passent après, en 661000 (f7a83dfb2cd) |
| `c4/wenn-frisch-h96-1223` | f42a0dccfeb | 23.12-04:00 | « Wenn? » : les coûts relus à l'ouverture et après un changement utile, jamais à cause d'un clic (clé planspiel:w | DÉJÀ LÀ | e7dc6ba6085 |
| `c4/wirtschaft-fix1-1222` | 927db7f511e | 23.12-02:03 | « Wenn? », Mehrkosten : tailles de texte par les paliers de l'app | DÉPASSÉE | finanzen.js et innenW3, réécrits par e7dc6ba6085 |
| `c4/wirtschaft-frisch-1223` | 808d9a8a658 | 23.12-03:51 | « Wenn? » : les coûts relus à l'ouverture et après un changement utile, jamais à cause d'un clic (clé planspiel:w | DÉPASSÉE | finanzen.js et innenW3, réécrits par e7dc6ba6085 |
| `c4/z1-rechte-1223` | 3500d32d183 | 23.12-18:51 | RECHTE-1223, Planspiel : les gestes et le catalogue rendus à la branche de COORD2, qui les porte déjà | RÉUNIE, ATTEND LE CHEF | derrière sa propre clé `planspiel:rechte_pult_1223`, éteinte. **Aujourd'hui** : dans la page du Planspiel, seuls la Geschäftsführung et l'Administrator lisent les réglages, et la Geschäftsführung voit encore des boutons (Soll, Abläufe, Motoren) que le serveur lui refuse. **Après** : tout le bureau peut lire, l'Einsatzleitung règle aussi Fristen, Vertretungen et Zuständigkeiten, et seul l'Administrator règle Soll, Abläufe et Motoren. |
