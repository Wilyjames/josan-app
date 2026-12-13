# Audit B — chapitres 9 à 17, annexe, chapitre 11 profil par profil, catalogue

Ce que j'ai lu : le concept (`origin/m3/zwilling-konzept-1213`, lignes 348 à 838), la mission `AUFTRAG-Z1-1213.md`, `KATALOG-1213.json`, et le code de `origin/z1/zwilling-fusion-1213` (eef50815e3) dans un worktree à part, retiré à la fin. Je n'ai rien modifié dans le dépôt et je n'ai lancé aucun banc. Deux sondes en lecture seule sur la prod (`begin transaction read only … rollback`, 13.12 vers 08:10 UTC) : la table `zwilling_katalog`, les clés de `app_config`, les tables du Zwilling (nombre de lignes seulement), le nombre de comptes par profil. Rien sur la paie, aucun nom.

## Résumé

180 lignes : **57 FAIT, 87 PARTIEL, 31 MANQUE, 3 HORS-PORTÉE, 2 EN COURS (raccord 3/6/7)**.

Catalogue : **conforme**. Les 1535 lignes sont dans `zwilling_katalog` en prod, champ par champ identiques au fichier. Les 91 lignes `eig = true` sont intactes : `herkunft = inhaberin`, profils = proposition d'origine, jamais changées, journal des changements vide. Chaque destinataire est l'un des 15 profils de `roles.js`, ou `mitarbeiter`, `sakra`, `cockpit`. Les chiffres du ch. 9 (domaines × sortes) et du ch. 10 (charge par profil, 76 lignes Cockpit) tombent juste.

Constat en prod : toutes les clés de la liste sont allumées. Mais `zwilling_vertretung`, `zwilling_fakten`, `zwilling_autonomie`, `zwilling_autonomie_messung`, `zwilling_frist` et `zwilling_soll` ont **0 ligne**. Chaque profil a au moins un compte actif (Statistiker : 1).

## MANQUE et PARTIEL, rangés par importance pour la propriétaire

1. **Des objectifs de profil affichent « erreicht » alors que le profil ne reçoit plus le fait qui les mesure** (depuis l'étape 8, seul le catalogue décide). Sept cas : GF « LV im Takt » (`lv_alarm` → projektmanager seul), GF « Alle Regelkreise grün » (`aufgabe_*` → teamleiter seul), GF `tausch_offen`, Teamleiter « Ablaufschritt verspätet » (`kette_schritt_wartet` → master, einsatzleiter), Einsatzleitung « Nachweis » (`pflicht_vor_einsatz` → verwaltung), Verwaltung « Stammdaten » (`dokument_auffaelligkeit` → master), Kraftstoff « Anfrage blockiert » (ligne eig `9f00b5cd46` → einsatzleiter, lohn). En plus, « Alles erledigt — dein Glied hält » peut s'afficher à tort.
   *Correction :* dans `src/modules/zwillingRegler/etape4/profilRegelkreis.js`, un objectif dont la règle n'est pas donnée au profil par le catalogue (`katalogGibt` de `stand.js`) passe à « nicht gemessen », et `alleWahr` n'accepte plus que « erreicht ». Ensuite, la propriétaire décide pour les 6 lignes « Vorschlag » concernées (ajouter le profil dans l'écran Verteilung). On ne touche pas à la ligne eig. Clé : `zwilling:profil_regelkreis_1213` (correctif sous une clé `fix:` neuve, selon la maison).
2. **Krankmeldung, Arbeitsunfall et Planänderung ne se propagent pas** (ch. 12 canal d'alarme, ch. 13, ch. 16 tout entier). Le recopiage est coupé (`if false`) et aucun module n'émet ces événements. En prod, le journal `zwilling_fakten` est vide. Seuls Neuer Auftrag, Baustellenende, Aufnahme, Nachweis/TÜV/Führerschein (recopiés) et LN abgelehnt (2 écrans LN) existent. Pour le LN refusé, le Sakra manque.
   *Correction :* faire trancher par la propriétaire l'exclusion « donnée de santé ». C'est une décision de Z1, appuyée sur la clé refusée `rechte:gesundheit_lesen_katalog_1122`, pas écrite dans le concept. Un événement sans motif (« Ausfall », date, Schicht) suffirait. Ensuite, émettre `planaenderung` depuis l'envoi ou le changement du plan (`einsatzsteuerung`) et `arbeitsunfall` (date seule) vers la GF. Ajouter `sakra` à `ln_abgelehnt` dans `zwilling_ereignis_profile`. Vérifier pourquoi le journal est vide en prod. Fichiers : `supabase/migrations/20261213050000_zwilling_ein_zustand.sql` (nouvelle migration additive), `src/modules/zwillingZustand/assistenten.js`, les écrans émetteurs. Clé : `zwilling:ein_zustand_1213`.
3. **Le catalogue ne pilote que 130 lignes sur 1535.** Les 1405 autres (cloches `notifications`, Chat, Mitarbeiter-App, actions) ne changent aucun destinataire. « Meine Schritte » garde l'ancienne source en plus de celle du catalogue. Il n'y a donc pas encore « une seule table lue par tous ».
   *Correction :* rattacher les règles des cloches (`src/modules/notifications`) et de la bande au catalogue (`anker.js` puis `scripts/zwilling/katalog-sql.mjs`), et faire lire `zwilling_meine_ablaeufe` seul quand `zwilling:alt_rueckbau_1213` est allumée (`src/modules/tagesbericht/meinZwillingFokus.js`).
4. **La Vertretung ne joue pour personne.** La table est vide en prod. Seule une fenêtre d'absence du Tagesbericht compte, pas un Urlaub ou une Krankmeldung approuvés dans Abwesenheit.
   *Correction :* préremplir une Vertretung par profil (ch. 15 « tout est prérempli »), proposée à la propriétaire dans l'écran Verteilung. Ajouter à `zwilling_konto_abwesend` les absences approuvées (période seule, sans motif), si la propriétaire l'accepte. Clé : `zwilling:katalog_verteilung_1213`.
5. **Les objectifs du ch. 11 ne sont ni réglables ni chronométrés.** Pas de seuil 2 jours / 48 h / 5 jours : tout cas ouvert compte. 14 objectifs sur 47 restent « noch nicht messbar » (Lohn AU et Vorschuss, PM Nachtrag et hors LV, Unterkunft ×2, Fuhrpark Schaden, Statistiker ×2, Admin ×2, Teamleiter Ziele, Fahrgemeinschaft trajet par personne ; Material et Fahrgemeinschaft ont aussi des objectifs fusionnés). Pas de poids dans la boucle générale, pas de leviers du ch. 11 listés, heures forfaitaires (8 h par cas).
   *Correction :* une table additive des objectifs de profil (valeur, unité, origine), lue par `profilRegelkreis.js`. Appliquer l'âge du cas via `zwilling_frist` (sorte `objektiv`, portée `profil`). Afficher la part du profil dans l'écart général (`ProfilRegelkreis.jsx`). Lister les leviers par leur `katalog_id`. Ajouter les règles manquantes dans `src/lib/entscheidungen.js`. Clés : `zwilling:profil_regelkreis_1213` et `zwilling:regler_1213`.
6. **Leitstand incomplet** (ch. 15) : pas de tuiles d'état, exceptions triées par nombre et non par heures, sans options ni profils touchés, pas de curseur de temps, détail d'un maillon par chantier seulement. La vitesse Entreprise ne se calcule pas : maillons 6 et 7 non mesurés.
   *Correction :* `src/modules/zwillingRegler/components/StundenKette.jsx` et `src/lib/smart/startseite.js` (tri par heures, options), sous `zwilling:stundenkette_1213`.
7. **Regler et autonomie à moitié** : pas d'effets croisés, pas de paramètres pour les maillons, page de paramétrage en lecture seule et sans objectifs. Personne n'écrit l'historique d'autonomie, donc rien ne peut monter au-dessus du niveau 2, et l'échelle du Netz (0-3) reste à part. Pas de comparaison de deux scénarios côte à côte. La cinquième boucle (apprentissage mensuel) n'existe pas.
   *Correction :* `supabase/migrations/20261213090000_zwilling_regler.sql` (migration additive), `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` ; relier le niveau Netz à `zwilling_autonomie_stufe`. Clé : `zwilling:regler_1213`.
8. **Étape 8 incomplète et posée trop tôt** : seul le Kompass est coupé, les anciennes cartes de réglage restent, et il n'y a pas de fiche pour `zwilling:alt_rueckbau_1213`. La mission exige une semaine sans erreur client et l'accord de la propriétaire avant.
   *Correction :* écrire `docs/schalter/zwilling-alt-rueckbau-1213.md`, confirmer l'accord de la propriétaire, et retirer les cartes seulement après la semaine d'observation.
9. **Traces** : Fristen, autonomie et scénarios ne vont que dans `zwilling_regler_verlauf`, pas dans le Verlauf de l'app.
   *Correction :* appeler `logEreignis` comme `laden.js:78` dans `src/modules/zwillingRegler/etape7/stand.js`.
10. **Le Projekt-Soll part du plan, pas de l'enveloppe LV commandée**, et les Soll des profils et des Schichten ne descendent pas du Soll général (ch. 12).
    *Correction :* `stundenKette.js` (maillon 1 depuis `src/modules/projekte/sollLvGruppen1212.js`), sous `zwilling:stundenkette_1213`.

EN COURS, sans plus de détail : l'écran d'accueil unique Lage + Mein Zwilling (raccord 7) ; les gestes et assistants de l'étape 5 (raccords 3, 6, 7), dont le classement des remplacements du lundi matin.

## Tableau complet

| § | exigence (citée courte) | statut | preuve dans le code | écart précis |
|---|---|---|---|---|
| 9 | « Il en sort 1535 lignes » (décision, action, alerte) | FAIT | `supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql:17-87` (table `zwilling_katalog`, JSON recopié) ; sonde prod en lecture seule 13.12 08:10 UTC : 1535 lignes | — |
| 9 | Tableau des 9 domaines (Planung 180 = 64/71/45 … Zentrale 113 = 56/49/8) | FAIT | script sur `KATALOG-1213.json` et sur la table prod : les 9 domaines et les 27 couples domaine × sorte tombent juste | — |
| 9 | Les 1535 lignes du catalogue sont toutes dans `zwilling_katalog` | FAIT | migration 030000 l.81-87 ; comparaison champ par champ (id, d, m, b, e, fr, a, h, art, v) fichier ↔ migration ↔ prod : 0 manquante, 0 en trop, 0 différente | — |
| 9 | Les 91 lignes `eig = true` intactes | FAIT | prod : 91 lignes `herkunft = inhaberin`, `profile = profile_vorschlag = v`, `geaendert_am` vide ; `zwilling_katalog_verlauf` = 0 ligne | La fonction `zwilling_katalog_setzen` (l.~330) laisse la Geschäftsführung ou l'Administrator changer aussi une ligne eig : voulu (« chaque attribution reste modifiable »), mais l'Administrator peut écraser un choix de la propriétaire |
| 9 | Chaque destinataire est un profil de l'app | FAIT | valeurs de `v` : 15 profils de `src/lib/roles.js` (DROLE_LABEL l.42) + `mitarbeiter`, `sakra`, `cockpit` ; aucune valeur inconnue, aucune ligne sans destinataire ; `zwilling_buero_profile()` l.113 | — |
| 9 | « pas de relance de factures, pas de comptabilité externe, pas de commande de matériel » | FAIT | aucune migration ni fichier Zwilling n'écrit hors de l'app ; tables lues : `app_config`, `app_state`, `profiles`, `tagesbericht_*`, `netz_schutz_klasse_von` | — |
| 9 | « Le seul lien avec Lexoffice est l'envoi des Tankbelege » | FAIT | aucun appel Lexoffice dans `src/modules/zwillingRegler`, `zwillingZustand`, ni dans les migrations 1213 | — |
| 10 | La distribution suit les 15 profils + employé + Sakra ; une ligne peut aller à plusieurs profils | FAIT | `zwilling_verteilung(p_katalog_id)` l.~225 ; `profileDerZeile` `src/modules/zwillingRegler/stand.js:31` ; `cockpit` déplié en 15 profils | — |
| 10 | Règles 1 à 10 (profil métier, profils touchés ailleurs, Lohn, GF, Teamleiter, Admin, QM, Arbeitsunfall, Communication, Terrain) | FAIT | appliquées dans la donnée `v` du catalogue, chargée telle quelle | Ce sont des règles de contenu ; le code ne les recalcule pas, il lit `v` |
| 10 | Règle 11 : titulaire absent → ses lignes passent à son remplaçant, puis reviennent | PARTIEL | `zwilling_profil_abwesend` l.151, `zwilling_vertreten_von` l.~170, `empfangsProfile` `stand.js:79`, `entscheidungenNachKatalog` `src/lib/entscheidungen.js:1413` | (1) seule la fenêtre d'absence du Tagesbericht (`tagesbericht_fenster`) compte, pas un Urlaub ou une Krankmeldung saisis dans Abwesenheit ; (2) en prod la table `zwilling_vertretung` est vide : aucune Vertretung réglée, donc la règle ne joue pour personne aujourd'hui |
| 10 | Charge par profil (Administrator 141 … Sakra 22) | FAIT | script : 141/275/170/264/22/100/101/148/190/132/111/70/82/56/114/186/22 | — |
| 10 | « 76 lignes vont à tous les profils du Cockpit » | FAIT | 76 lignes `v` contient `cockpit` | — |
| 10 | « chaque attribution reste modifiable » | FAIT | écran `src/modules/zwillingRegler/components/VerteilungRegler.jsx` ; `zwilling_katalog_setzen` + trace `zwilling_katalog_verlauf` + Verlauf de l'app (`laden.js:78-90`) | Réservé à Geschäftsführung et Administrator |
| 10 | « quatre mécanismes … remplacés par une seule table, le catalogue, lue par tous » | PARTIEL | Kompass : `entscheidungen.js:1394-1440` (étape 8 : le catalogue seul décide d'une règle rattachée) ; bande « Josan denkt mit » : passe par `kompassFuerProfil` (`src/modules/smart/bandSieben.js:114`) ; Meine Schritte : `zwilling_meine_ablaeufe` ajouté à côté ; Netz : `zwilling_fakten_lesen` | (1) seules 130 lignes sur 1535 sont rattachées à un élément de code (46 règles, 53 modèles, 36 étapes de chaîne) ; 1405 lignes (dont les cloches `notifications`, le Chat, la Mitarbeiter-App) ne pilotent aucun envoi ; (2) « Meine Schritte » lit toujours l'ancienne fonction `tagesbericht_mein_zwilling_lesen` et ajoute les étapes du catalogue « zur Kenntnis » (`meinZwillingFokus.js:51`) : deux sources, pas une |
| 10 | « Les étapes d'argent ne sont plus masquées à leur titulaire … protégées par les droits » | FAIT | `zwilling_meine_ablaeufe` l.~370 : aucun filtre paie/geld, seulement titre, nom, Frist ; faits de paie gardés à leur écran (`ZWILLING_GESCHUETZT` `entscheidungen.js:1412`) | — |
| 11 | « Chaque profil tient un maillon ou une condition » | FAIT | `PROFIL_REGELKREISE` `src/modules/zwillingRegler/etape4/profilRegelkreis.js:31-91`, `gliedText` l.149 ; affiché `ProfilRegelkreis.jsx:75` dans la Lage (`Lage.jsx:435`, clé `zwilling:profil_regelkreis_1213`) | — |
| 11 | « Les objectifs … valeurs de départ, à régler par la propriétaire » | MANQUE | objectifs écrits en dur dans `profilRegelkreis.js` ; `zwilling_soll` n'accepte que `gesamt`, `glied:1-7`, `bedingung:*` (migration 060000 l.13) | Aucun écran ni table pour régler un objectif du ch. 11 (ex. « 2 Werktage », « 48 h ») |
| 11 | Les seuils de temps des objectifs (2 jours ouvrés, 48 h, 3 jours, 5 jours ouvrés…) | MANQUE | `profilRegelkreis()` l.119-146 : compte tout cas ouvert, sans âge ; aucune lecture de `zwilling_frist` | Un cas ouvert depuis une heure compte comme un retard de 2 jours |
| 11 | « Tous se mesurent avec les données que l'app possède déjà » | PARTIEL | l'Ist vient de la file du Kompass (règles) | 14 objectifs sur 47 n'ont aucune règle et s'affichent « noch nicht messbar » ; 7 objectifs comptent une règle que le profil ne reçoit plus (voir ci-dessous) et s'affichent « erreicht » à tort |
| 11 | « tous les leviers cités existent dans le catalogue » et sont proposés | PARTIEL | « Jetzt zuerst » = les 3 premiers cas de la file, triés par heures (`profilRegelkreis.js:138-142`), bouton qui ouvre l'écran | Les leviers nommés au ch. 11 ne sont ni listés ni reliés à leur ligne du catalogue (aucun code « Hebel ») ; un profil sans cas ouvert ne voit aucun levier |
| 11 | Écart compté en heures | PARTIEL | `STUNDEN_JE_FALL` l.96 (8 h par cas, « geschätzt ») | Estimation forfaitaire 8 h, jamais mesurée par Schicht réelle dans la boucle de profil |
| 11 | Poids du profil dans la boucle générale | MANQUE | `ProfilRegelkreis.jsx` n'affiche ni part ni poids | — |
| 11 GF | Charge 275 lignes | FAIT | catalogue | — |
| 11 GF | Soll « Aucune décision d'autorité en attente > 2 jours ouvrés (Urlaub, Vorschuss, Sonderfälle) » | PARTIEL | objectif `entscheidung_2t`, règles `abwesenheit_offen`, `tausch_offen`, `lohn_abrechnung_ungesehen` | Seuil de 2 jours absent ; Vorschuss pas mesuré ; `tausch_offen` va au catalogue à `master, einsatzleiter` seulement : la GF ne le reçoit plus depuis l'étape 8 |
| 11 GF | Soll « Enveloppes LV consommées au rythme du chantier » | PARTIEL | objectif `lv_takt`, règle `lv_alarm` | `lv_alarm` va au catalogue au seul `projektmanager` (ligne `fc586ddb5c`) : la GF ne reçoit jamais ce fait → l'objectif affiche « erreicht » à tort |
| 11 GF | Soll « Toutes les boucles des profils au vert ou avec une action en cours » | MANQUE | objectif `kreise_gruen` mesuré par `aufgabe_ueberfaellig`, `aufgabe_blockiert` | Ne lit pas les boucles des 14 autres profils ; ces deux règles vont au seul `teamleiter` → « erreicht » à tort |
| 11 GF | Ist mesuré dans Anträge, Abwesenheit, Projekte, Zeitbefund (« bitte ansehen »), Koordination, Tagesberichte | PARTIEL | file du Kompass seulement | Zeitbefund « bitte ansehen », Projekte (Soll/Ist/Nachtrag), Tagesberichte non lus par la boucle |
| 11 GF | Leviers : Urlaubsantrag, Vorschuss, Wochenkontingent, Planungs-Strategie, « Gesehen » | PARTIEL | voir ligne « leviers » | non listés |
| 11 TL | Charge 170 lignes | FAIT | catalogue | — |
| 11 TL | Soll « Aucune étape d'Ablauf en retard sans action » | PARTIEL | `ablauf_frist` → `kette_schritt_wartet` | Ligne `dbe1536584` = `master, einsatzleiter` : le Teamleiter ne reçoit pas ce fait → « erreicht » à tort. (Le contrôle du déroulé de l'étape 6 existe à part.) |
| 11 TL | Soll « Aucune tâche bloquée depuis plus de 2 jours » | PARTIEL | `blockiert_2t` → `aufgabe_blockiert`, `aufgabe_ueberfaellig` (reçus) | Seuil de 2 jours absent |
| 11 TL | Soll « Objectifs du jour et de la semaine clos » | MANQUE | `ziele_zu` sans règle → « noch nicht messbar » | Les Ziele existent dans Koordination, non lus |
| 11 TL | Ist dans Koordination, Todo, Ketten, Tagesberichte | PARTIEL | file du Kompass | Tagesberichte (Ziele, Aufträge) non lus |
| 11 TL | Leviers : Aufgabe zuweisen, Abschließen, Delegieren/Übernehmen, Ziel anlegen, Organisation akzeptieren | PARTIEL | — | non listés |
| 11 Admin | Charge 141 lignes | FAIT | catalogue | — |
| 11 Admin | Soll « Aucun compte sans Personalakte ni doublon » | PARTIEL | `konto_akte` → `dokument_auffaelligkeit` | Règle sur les documents du Datencenter, pas sur compte sans Personalakte ni doublon |
| 11 Admin | Soll « Aucune erreur client répétée dans le Diagnose » | MANQUE | `diagnose` sans règle | — |
| 11 Admin | Soll « Chaque clé a sa fiche et son retour possible » | MANQUE | `schalter_fiche` sans règle | Et la clé `zwilling:alt_rueckbau_1213` n'a elle-même aucune fiche dans `docs/schalter/` |
| 11 Admin | Ist dans Rechte, Konto, Datencenter, Papierkorb, Rückgängig, Diagnose, Koordination | PARTIEL | Datencenter seulement | — |
| 11 Admin | Leviers : Rechte und Rollen, Aufgabe löschen, Wiederherstellen, Planungs-Strategie | PARTIEL | — | non listés |
| 11 EL | Charge 264 lignes | FAIT | catalogue | — |
| 11 EL | Soll « 0 Schicht à découvert » | PARTIEL | `unbesetzt` → `schicht_problem`, `ma_nicht_planbar` | Pas de règle « Schicht ohne Person » (le besoin sans personne n'est pas mesuré, `stundenKette.js:184`) |
| 11 EL | Soll « Plan confirmé deux jours avant le début de semaine » | PARTIEL | `plan_bestaetigt` → `schicht_unbestaetigt` | Échéance « 2 jours avant » non appliquée |
| 11 EL | Soll « Chaque absence qualifiée le jour même » | PARTIEL | `abwesenheit_tag` → `abwesenheit_offen` (reçu) | « le jour même » non appliqué |
| 11 EL | Soll « Aucune Schicht sans Einweisung ni Nachweis valide » | PARTIEL | `einweisung_fehlt` (reçu) + `pflicht_vor_einsatz` | `pflicht_vor_einsatz` (ligne `2452583a25`) va à `verwaltung` seule : la part « Nachweis » n'arrive pas à l'Einsatzleitung |
| 11 EL | Ist dans Einsatzsteuerung, Wochenplan, Bestätigung, Durchführung, Abwesenheit, Zeitbefund | PARTIEL | file + maillons 2-4 de la chaîne (`stundenKette.js:193`) | Zeitbefund non lu par la boucle |
| 11 EL | Leviers : Ersatz, Plan senden, Krankmeldung, Anwesenheit qualifizieren, Kasten durchgeführt | PARTIEL | — | non listés |
| 11 Lohn | Charge 190 lignes ; « calcul de la paie jamais modifié » | FAIT | aucune table de paie lue (relevé des tables des 6 migrations) | — |
| 11 Lohn | Soll « Monatsabschluss à la date prévue » | PARTIEL | `monatsabschluss` → `monat_nicht_abschliessbar` | Mesure « le mois ne peut pas être clos », pas la date prévue |
| 11 Lohn | Soll « Aucune Ist-Zeit en attente de Freigabe en fin de semaine » | PARTIEL | `ist_freigabe` → `lohn_ist_abweichung` | La règle dit « Ist s'écarte du plan », pas « en attente de Freigabe » ; « fin de semaine » non appliqué |
| 11 Lohn | Soll « Aucun AU manquant après 3 jours » | MANQUE | `au_3t` sans règle | — |
| 11 Lohn | Soll « Vorschüsse décidés sous 2 jours ouvrés » | MANQUE | `vorschuss_2t` sans règle | — |
| 11 Lohn | Ist : Lohn (agrégats), Zeitbefund, Abwesenheit, Anträge, Abschluss | PARTIEL | file seulement | — |
| 11 Lohn | Leviers : Freigeben, Vorschuss, abziehen, Urlaubskonto | PARTIEL | — | non listés |
| 11 Verw. | Charge 148 lignes | FAIT | catalogue | — |
| 11 Verw. | Soll « Aucun Nachweis qui expire avant une Schicht planifiée » | FAIT | `nachweis_schicht` → `nachweis_laeuft_ab`, `pflicht_vor_einsatz` (reçus) | — |
| 11 Verw. | Soll « Aucun Mitarbeiter nicht planbar pour dossier incomplet » | FAIT | `nicht_planbar` → `ma_nicht_planbar` (reçu, ligne eig) | — |
| 11 Verw. | Soll « Stammdaten complètes pour toute personne planifiée » | PARTIEL | `stammdaten` → `dokument_auffaelligkeit` | Ligne `a41fe51345` = `master` seul : la Verwaltung ne reçoit pas ce fait → « erreicht » à tort ; et la règle ne vise pas les Stammdaten |
| 11 Verw. | Ist : Verwaltung, Stammdaten, Dateien, Pflichten, Arbeitsunfall | PARTIEL | file | Arbeitsunfall non lu |
| 11 Verw. | Leviers : Nachweis erneuern, Mitarbeiter anlegen, BG-Anzeige, AU hochladen | PARTIEL | — | non listés |
| 11 LN | Charge 111 lignes | FAIT | catalogue | — |
| 11 LN | Soll « LN envoyé au plus tard 3 jours ouvrés après » | PARTIEL | `ln_3t` → `ln_fehlt`, `ln_freigabe_ohne_empfaenger` | 3 jours ouvrés non appliqués |
| 11 LN | Soll « 0 LN sans signature ni document » | FAIT | `ln_unterschrift` → 3 règles reçues | — |
| 11 LN | Soll « Chaque Rücklauf contrôlé sous 2 jours ouvrés » | PARTIEL | `ruecklauf_2t` → 3 règles reçues | 2 jours non appliqués |
| 11 LN | Ist : LN (Postfach, Büro-LN, Freigabe, Versand, Rücklauf), Zeitbefund | PARTIEL | file + Postfach-Radar publié (`LnPostfach.jsx:235`) | Zeitbefund « An die LNW-Vorbereitung » non lu |
| 11 LN | Leviers : LN freigeben, versenden, Rücklauf prüfen, Vorlage | PARTIEL | — | non listés |
| 11 PM | Charge 70 lignes | FAIT | catalogue | — |
| 11 PM | Soll « Consommation de chaque enveloppe LV ≤ avancement » | PARTIEL | `lv_verbrauch` → `lv_alarm` (reçu) | Alarme « presque épuisée », pas comparaison à l'avancement |
| 11 PM | Soll « Nachtrag déposé avant l'épuisement » | MANQUE | `nachtrag_frueh` sans règle | — |
| 11 PM | Soll « Aucune heure hors LV sans Nachtrag » | MANQUE | `ausser_lv` sans règle | — |
| 11 PM | Ist : Projekte (Soll, LV, Lose, Nachtrag, Kontrolle), Projektierung, Anschläge | PARTIEL | file | — |
| 11 PM | Leviers : Nachtrag, Mehrleistung, Machbarkeit, Soll je Funktion | PARTIEL | — | non listés |
| 11 Kraft. | Charge 100 lignes ; seul lien Lexoffice | FAIT | catalogue | — |
| 11 Kraft. | Soll « Chaque Tankbeleg contrôlé sous 48 h » | PARTIEL | `beleg_48h` → `kraftstoff_offen` (reçu) | 48 h non appliquées ; la règle compte les Anfragen ouvertes |
| 11 Kraft. | Soll « Chaque Beleg libéré envoyé à Lexoffice » | PARTIEL | `lexoffice` → `beleg_fehlt` (reçu) | `beleg_fehlt` = Tankbeleg manquant, pas « libéré mais pas envoyé » |
| 11 Kraft. | Soll « Aucune Anfrage bloquée chez le bureau » | PARTIEL | `anfrage` → `anforderung_ueberfaellig_kraftstoff` | Rattachée à la ligne eig `9f00b5cd46` = `einsatzleiter, lohn` (choix de la propriétaire) : le profil Kraftstoff ne la reçoit pas → « erreicht » à tort |
| 11 Kraft. | Ist : Kraftstoff (Anfragen, Belege, Karten, Leitstand, onglet Lexoffice) | PARTIEL | file | onglet Lexoffice non lu |
| 11 Kraft. | Leviers : Tankbeleg prüfen, Anfrage entscheiden, Zuordnung, An Lexoffice senden | PARTIEL | — | non listés |
| 11 Fuhrp. | Charge 101 lignes | FAIT | catalogue | — |
| 11 Fuhrp. | Soll « 0 véhicule planifié avec TÜV expiré » | FAIT | `tuev` → `fahrzeug_tuev_laeuft_ab` (reçu) | — |
| 11 Fuhrp. | Soll « 0 conducteur planifié sans Führerschein valide » | FAIT | `fuehrerschein` → `fuehrerschein_laeuft_ab` (reçu) | — |
| 11 Fuhrp. | Soll « Chaque Schaden et chaque Arbeitsunfall traité » | MANQUE | `schaden` sans règle | — |
| 11 Fuhrp. | Ist : Fuhrpark (Fahrzeuge, Übergabe, Schäden, Führerschein), Arbeitsunfall | PARTIEL | file | Schäden, Arbeitsunfall non lus |
| 11 Fuhrp. | Leviers : zuordnen, Übergabe, Schaden, Arbeitsunfall bearbeitet | PARTIEL | — | non listés |
| 11 Mat. | Charge 132 lignes | FAIT | catalogue | — |
| 11 Mat. | Soll « Matériel prêt avant chaque Schicht » | FAIT | `bereit` → `material_nicht_bereit`, `bestand_niedrig` (reçus) | — |
| 11 Mat. | Soll « Retours faits après chaque fin de chantier » | PARTIEL | fusionné dans `rueckgabe` → `material_rueckgabe_ueberfaellig` | Deux objectifs du concept fusionnés en un |
| 11 Mat. | Soll « Aucun Mietmaterial en retard de retour » | PARTIEL | même objectif `rueckgabe` | pas distingué du matériel propre |
| 11 Mat. | Ist : Material, besoins du plan, LN (Sh2, Erdung, GSM-R), chaîne Baustellenende | PARTIEL | file | quantités LN non lues |
| 11 Mat. | Leviers : Bereitstellung, Rückgabe, Nachbestellen, zuordnen | PARTIEL | — | non listés |
| 11 Unterk. | Charge 82 lignes | FAIT | catalogue | — |
| 11 Unterk. | Soll « Aucune Schicht éloignée sans décision Unterkunft ou Tankgeld » | FAIT | `entscheidung` → `unterkunft_fehlt` (reçu) | — |
| 11 Unterk. | Soll « Réservations ajustées après chaque changement de plan » | MANQUE | `anpassung` sans règle | — |
| 11 Unterk. | Soll « Aucun logement payé sans occupation » | MANQUE | `leer` sans règle | — |
| 11 Unterk. | Ist : Unterkunft (Häuser, Belegung, Verträge), contrôle avant envoi du plan | PARTIEL | file | Belegung, Verträge non lus |
| 11 Unterk. | Leviers : Entscheidung, Belegung, Vertrag, Parameter | PARTIEL | — | non listés |
| 11 Fahrg. | Charge 56 lignes | FAIT | catalogue | — |
| 11 Fahrg. | Soll « Chaque personne planifiée a un trajet confirmé » | MANQUE | fusionné dans `fahrt` → `fahrt_nach_planaenderung` | La règle ne voit que les groupes après changement, pas chaque personne |
| 11 Fahrg. | Soll « Aucun groupe sans conducteur après un changement » | FAIT | `fahrt_nach_planaenderung` (reçu, ligne eig) | — |
| 11 Fahrg. | Ist : Fahrgemeinschaft, app Mitarbeiter (« Ich komme », « Kann nicht mitfahren ») | PARTIEL | file | réponses de la Mitarbeiter-App non lues |
| 11 Fahrg. | Leviers : Vorschlag bestätigen / ablehnen, Gruppe neu bilden | PARTIEL | — | non listés |
| 11 QM | Charge 114 lignes | FAIT | catalogue | — |
| 11 QM | Soll « Chaque Nichtkonformität évaluée sous 5 jours ouvrés » | PARTIEL | `nk_5t` → `nk_bewertung_offen` (reçu) | 5 jours non appliqués |
| 11 QM | Soll « Aucune Maßnahme en retard » | FAIT | `nk_frist_ueberschritten` (reçu) | — |
| 11 QM | Soll « Efficacité vérifiée pour chaque mesure close » | FAIT | `nk_wirksamkeit_offen` (reçu) | — |
| 11 QM | Soll « Aucune Schicht sans Einweisung » | FAIT | `einweisung_fehlt`, `kontrolle_offen` (reçus) | — |
| 11 QM | Ist : Audit, Kontrollen, Einweisung, Koordination (Prüfung), Arbeitsunfall (Ursache) | PARTIEL | file | Arbeitsunfall non lu |
| 11 QM | Leviers : bewerten, Wirksamkeit, Abschließen, Kontrolle, Einweisung Pflicht | PARTIEL | — | non listés |
| 11 Stat. | Charge 22 lignes | FAIT | catalogue | — |
| 11 Stat. | Soll « Wirtschaftlichkeit de chaque chantier actif à jour » | MANQUE | `wirtschaft` sans règle | — |
| 11 Stat. | Soll « Chaque Befund clos avec son résultat » | MANQUE | `befund` sans règle | — |
| 11 Stat. | Ist : Statistik (Wirtschaft, Befunde) | MANQUE | rien lu | — |
| 11 Stat. | Leviers : Befund abschließen, Pauschale, Rechnung bezahlt/offen | PARTIEL | — | non listés |
| 11 / 15 | « Mein Zwilling » et la Lage deviennent un seul écran | EN COURS (raccord 7) | — | — |
| 12 | Vitesse Entreprise (mois) : part des heures commandées qui arrivent au bilan | PARTIEL | `zwilling_soll` cible `gesamt` ; `STARTWERTE` `stundenKette.js:167` | Maillons 6 (Freigegeben) et 7 (Bilanz) jamais mesurés (`stundenKette.js:190`) : la part « au bilan » ne peut pas être calculée ; pas de rythme mensuel |
| 12 | Vitesse Projet (semaine) : chaîne de l'heure d'un projet | PARTIEL | `wocheMessen` par chantier `stundenKette.js:193` | « Beauftragt » = Schichten du plan, pas l'enveloppe LV commandée |
| 12 | Vitesse Profil (jour) | PARTIEL | `profilRegelkreis` | voir ch. 11 |
| 12 | Vitesse Schicht (heure) : couverte, confirmée, conditions au vert | PARTIEL | `bedingungenMessen` `stundenKette.js:258` relie un fait à une Schicht | Pas de vue « une heure précise » ; les alertes Schicht existantes restent |
| 12 | « Chaque vitesse fixe le Soll de la vitesse en dessous » | PARTIEL | `sollJeGlied` `stundenKette.js:161` (Soll général → maillon) | Le Soll des profils et des Schichten n'est pas descendu du Soll général |
| 12 | Cinquième boucle : chaque mois comparer prévisions et réalité, corriger les seuils, proposer un Soll | MANQUE | rien dans `zwillingRegler`, `etape6/vorausblick.js` ne stocke pas ses prévisions | — |
| 12 | Canal d'alarme direct : Arbeitsunfall ou risque de sécurité → GF immédiatement | MANQUE | `zwilling_ereignis_profile('arbeitsunfall')` existe (migration 050000 l.197) mais le recopiage est coupé (`if false`, l.~400) et aucun module n'émet l'événement | Décision de Z1 (« donnée de santé », clé refusée `rechte:gesundheit_lesen_katalog_1122`), pas écrite dans le concept |
| 13 | « Chaque geste dans l'app devient un événement » relié aux objets | PARTIEL | `zwilling_fakten`, `zwilling_ereignis_melden` (050000) ; émetteurs : LN (`LnPruefPanel.jsx:75-76`, `LnPostfach.jsx:235`) | Sonde prod 08:10 UTC : `zwilling_fakten` = 0 ligne ; seuls 2 écrans LN émettent ; les autres modules n'écrivent rien |
| 13 | Krankmeldung → EL, Lohn, Fahrgemeinschaft, Unterkunft, LN-Management | PARTIEL | profils réglés l.190 ; recopiage `if false` ; `impakt.js:17` « une Krankmeldung n'entre pas » | Rien n'est émis ; restent la chaîne Abwesenheit d'avant et `abwesenheit_offen` (EL, Lohn) ; Fahrgemeinschaft, Unterkunft, LN ne sont pas prévenus |
| 13 | Changement de planning → Unterkunft, Material, Fahrgemeinschaft, Fuhrpark ; recalcul LV | MANQUE | `planaenderung` réglé l.191, jamais émis par aucun module ni recopié | — |
| 13 | Neuer Auftrag → PM, EL, Material, Unterkunft | FAIT | recopié depuis `state:ketten` (`zwilling_ereignisse_spiegeln`, 050000 l.~355), profils l.192 | — |
| 13 | Baustellenende → Material, Unterkunft, LN, PM | FAIT | idem, profils l.193 | — |
| 13 | Aufnahme → Verwaltung, Material, QM, Lohn | FAIT | idem, profils l.194 | — |
| 13 | Nachweis / TÜV / Führerschein expire → Verwaltung ou Fuhrpark ; EL | FAIT | idem (`erneuerung_*` → `nachweis_ablauf`), profils l.195 | — |
| 13 | LN refusé au Rücklauf → LN, Sakra, QM, PM | PARTIEL | `lnAbgelehntEreignisse` `assistenten.js:91` ; profils `lnb, qm, projektmanager` | Le Sakra n'est pas dans la liste (relance non adressée) |
| 13 | Arbeitsunfall → GF alarme, Fuhrpark, Verwaltung, EL, QM | MANQUE | profils réglés l.197, recopiage coupé (`if false`) | voir ch. 12 |
| 13 | Simuler : copie, mêmes actions qu'en vrai, deux scénarios côte à côte, on en retient un, trace | PARTIEL | `zwilling_szenario_*` (090000 l.510-661), « Übernehmen — genau wie durchgespielt » `ReglerSeite.jsx` | Seulement deux sortes (Fristen d'étapes, Vertretung) ; pas de comparaison de deux scénarios côte à côte |
| 14 | Échelle 1-5 par ligne du catalogue, réglée par la propriétaire | FAIT | `zwilling_autonomie` (090000 l.53), `zwilling_autonomie_setzen` (GF seule), onglet « Selbstständigkeit » | — |
| 14 | Reprend l'échelle du Netz 0-3 et le « Ja » de Josan : une seule échelle | PARTIEL | — | Le Netz garde son propre réglage 0-3 ; rien ne relie les deux |
| 14 | Niveau 5 n'existe pas encore | FAIT | refus `0A000` « Stufe 5 gibt es noch nicht » | — |
| 14 | « Tout commence au niveau 1 ou 2 » | FAIT | `zwilling_autonomie_stufe` : 2 pour une Aktion, 1 sinon | — |
| 14 | Monter seulement après un historique mesuré (exécutions, corrections, erreurs) | PARTIEL | `zwilling_autonomie_verlauf` (≥10 / ≥30 exécutions) | Aucun code n'écrit `zwilling_autonomie_messung` (prod : 0 ligne) : aucune ligne ne pourra jamais monter au-dessus de 2 |
| 14 | « Les actions du Zwilling sont journalisées comme celles d'un collaborateur » | MANQUE | `zwilling_autonomie_darf` sans appelant (commentaire « aucun exécuteur n'est branché ») | Le Zwilling n'exécute rien ; les niveaux 3 et 4 n'ont aucun effet |
| 15 L | Leitstand : en tête la chaîne de la semaine, goulot marqué | FAIT | `StundenKette.jsx:151,167` dans `Lage.jsx:432` pour GF et Admin (clé `zwilling:stundenkette_1213`) | — |
| 15 L | Clic sur un maillon : pertes par projet, par profil, par action | PARTIEL | détail `StundenKette.jsx:178` | Par chantier seulement |
| 15 L | Quatre tuiles d'état | MANQUE | — | absentes |
| 15 L | Peu d'exceptions, classées par heures en jeu | PARTIEL | tuiles `startKacheln` `src/lib/smart/startseite.js:39` | Triées par nombre de cas, pas par heures |
| 15 L | Une alerte sans action possible n'est pas affichée | FAIT | `startseite.js:43` (écarte un cas sans `aktion.view`) | — |
| 15 L | Chaque exception : profils touchés, deux ou trois options, un bouton | MANQUE | — | Une tuile = texte + compte + un lien |
| 15 L | Chaque chiffre porte sa fraîcheur | PARTIEL | `frische` sur la chaîne `StundenKette.jsx:152` | Pas sur la boucle de profil ni les tuiles |
| 15 L | Curseur de temps : rejouer une semaine passée, montrer la prévision | MANQUE | — | — |
| 15 MZ | Objectifs, état, poids, trois actions au plus triées par heures débloquées | PARTIEL | `ProfilRegelkreis.jsx` | poids absent ; heures forfaitaires |
| 15 MZ | « Alles erledigt » ne s'affiche que si c'est vrai | PARTIEL | Lage : `ruhig` (`Lage.jsx:408`) ; boucle : `alleWahr` (`profilRegelkreis.js:143`) | `alleWahr` accepte les objectifs « noch nicht messbar » et ceux faussement « erreicht » (règle non reçue) : « Alles erledigt — dein Glied hält » peut s'afficher sans être vrai |
| 15 R | Regler : saisir un objectif, Soll général ou d'un maillon | PARTIEL | `KettenZiele.jsx` (maillons 2-7, Soll confirmé/remplacé) ; `Ziele` = délais des Abläufe | Le Soll général (part au bilan) n'est pas un objectif du Regler |
| 15 R | Ist, atteignable, tous les paramètres qui agissent | PARTIEL | `zwilling_regler_ziel` (090000 l.274) : Ist 4 semaines, atteignable, Fristen d'étape | Pour les maillons de la chaîne : aucun paramètre ; seuls les délais d'étape sont des paramètres |
| 15 R | Effet rejoué sur les quatre dernières semaines | FAIT | `zwilling_ablauf_rejeu(p_tage 28)` (090000 l.199) | pour les objectifs d'Ablauf seulement |
| 15 R | Effets croisés sur les autres maillons | MANQUE | aucun calcul | Le concept le dit « à construire » (Limites), mais l'étape 7 l'exige |
| 15 R | On coche, on valide, la boucle tourne | FAIT | « Durchspielen » / « Übernehmen » `ReglerSeite.jsx` | — |
| 15 P | Paramétrage sur une page : profil, titulaire, Vertretung, objectifs, niveau | PARTIEL | onglet « Übersicht » `ReglerSeite.jsx:464` | Lecture seule ; « titulaire » = nombre de comptes ; pas d'objectifs ; on ne règle rien depuis cette page |
| 15 P | Prérempli ; trois réglages au plus par profil | PARTIEL | Vertretung vide en prod | — |
| 15 P | « Les dizaines de cartes de réglage actuelles disparaissent » | MANQUE | étape 8 ne touche que la file du Kompass (`entscheidungen.js:1418`) | Aucune carte retirée |
| 16 | 05:40 Krankmeldung dans l'app → le Zwilling mesure l'impact (Schicht, LN, trajet, lit) | MANQUE | Krankmeldung exclue du Zwilling (`impakt.js:17`, recopiage `if false`) | — |
| 16 | 05:41 trois remplacements, Schichten confirmées fixes | PARTIEL | existant d'avant (chaîne Ersatz, Planungsassistent) ; classement par effet = raccord 3 | EN COURS (raccord 3) pour le classement |
| 16 | 05:43 une seule carte à l'EL : impact, options classées, un bouton | MANQUE | — | Pas de carte d'impact pour une Krankmeldung |
| 16 | 05:44 tout se met à jour ensemble (plan, remplaçant, Fahrgemeinschaft, Unterkunft, LN, Lohn) | PARTIEL | chaîne Abwesenheit d'avant | Pas de propagation Zwilling (événement non émis) |
| 16 | 05:52 Leitstand au vert ; l'événement rejoint l'historique des prévisions | MANQUE | `zwilling_fakten` vide en prod ; aucune prévision ne lit les faits | — |
| 17 | Étape 1 — catalogue table unique, Vertretung, fin du masquage | PARTIEL | voir ch. 10 | 130 lignes pilotent, 1405 non ; Vertretung non réglée |
| 17 | Étape 2 — un seul état, propagation pour tous les modules | PARTIEL | voir ch. 13 | journal vide en prod ; 4 événements sur 8 seulement |
| 17 | Étape 3 — chaîne mesurée, conditions, goulot ; Soll et Ist déduits | PARTIEL | `stundenKette.js`, `StundenKette.jsx` | maillons 6 et 7 non mesurés |
| 17 | Étape 4 — 15 profils, Soll descendu, écarts en heures, priorités communes | PARTIEL | voir ch. 11 | — |
| 17 | Étape 5 — Zwilling dans chaque module, assistants raccordés | EN COURS (raccord 3/6/7) | bande `ZwillingModulBand.jsx`, aperçu d'impact (3 gestes) déjà posés | — |
| 17 | Étape 6 — prévisions, observateur, anomalies, contrôle du déroulé | PARTIEL | `etape6/vorausblick.js`, `zwilling_ablauf_kontrolle` (080000) | « Les alertes arrivent avant l'écart » : les prévisions ne créent aucun fait dans la file |
| 17 | Étape 7 — Regler, Fristen, simulateur commun, cas durs, effets croisés, autonomie, entraînement | PARTIEL | migration 090000, `ReglerSeite.jsx` | Effets croisés et cas durs absents ; simulateur réduit à 2 sortes ; mode « training » FAIT |
| 17 | Étape 8 — retrait des anciennes cartes et des 4 mécanismes | PARTIEL | clé `zwilling:alt_rueckbau_1213` allumée ; `entscheidungen.js:1418` | Seul le Kompass est coupé ; cartes et « Meine Schritte » d'avant restent ; posée le même jour que les étapes 1-7 alors que la mission (§4) exige une semaine sans erreur client |
| 17 | « Chaque étape arrive avec sa clé, staging puis prod, paie contrôlée identique » | PARTIEL | 11 clés allumées en prod (sonde `app_config.read_from`) | Pas de fiche pour `zwilling:alt_rueckbau_1213` |
| 17 | Base : 53 modèles d'Ablauf, 10 chaînes de propagation | FAIT | `MODELL_ANKER` (53), `KETTEN_ANKER` (10 chaînes) `anker.js:68-136` | — |
| 17 | Garde-fou : paie jamais modifiée, aucune donnée de paie individuelle lue | FAIT | relevé des tables lues par les 6 migrations ; `ZWILLING_GESCHUETZT` ; Lohn-Prüfassistent non branché (`assistenten.js:7`) | — |
| 17 | Garde-fou : toute action passe par les droits et laisse une trace dans le Verlauf | PARTIEL | catalogue et Soll : Verlauf de l'app (`laden.js:78`, `stundenKetteLaden.js:38`) | Fristen, autonomie, scénarios : seulement le journal `zwilling_regler_verlauf`, pas le Verlauf de l'app |
| 17 | Garde-fou : seul ce qui existe dans l'app est mesuré | FAIT | « nicht gemessen » plutôt que zéro (`stundenKette.js`, `profilRegelkreis.js`) | — |
| 17 | Garde-fou : chaque clé a sa fiche et son retour ; rien livré éteint | PARTIEL | fiches `docs/schalter/zwilling-*-1213.md` | `zwilling:alt_rueckbau_1213` sans fiche |
| 17 | Limite : « 91 lignes sur 1535 portent le choix de la propriétaire » | FAIT | 91 `inhaberin` en prod | — |
| 17 | Limite : briques smart à vérifier une par une avant raccordement | HORS-PORTÉE | « leur état exact … est à vérifier une par une » (concept, Limites) | consigne de travail, pas un comportement |
| 17 | Limite : prévoir, détecter, optimiser dépendent de l'historique | HORS-PORTÉE | « sont à construire et dépendent de la quantité d'historique » | — |
| 17 | Limite : traduction en heures et effets croisés à construire | HORS-PORTÉE | « La traduction des écarts en heures et les effets croisés … sont à construire » | Reste exigé par la mission (étapes 3, 7) |
| 17 | Limite : objectifs chiffrés = valeurs de départ | FAIT | `profilRegelkreis.js:29` « valeurs de départ » | non réglables (voir ch. 11) |
| Annexe | Catalogue complet dans `KATALOG-1213.json`, champs id, d, m, b, e, fr, a, h, art, v, eig | FAIT | colonnes `id, domaene, modul, bildschirm, eintrag, erklaerung, ausloeser, heute, art, profile, herkunft` | — |
