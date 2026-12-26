# Numéros de migration, 24.12. (tenu par Z5, sur demande de COORD4)

Prendre le prochain numéro libre, écrire sa ligne, pousser. Un numéro donné n'est jamais redonné. Relevé dans toutes les branches poussées, 24.12., 08:15Z. « Posé » n'est pas lu ici : FILE-LOTS-1224.md et COORD2 font foi.

| Numéro | Migration | Fenêtre |
|---|---|---|
| 20261224000100 à 000600, 001000 à 001900, 003000, 003100 | déjà dans des branches (000200 et 000600 ont servi deux fois) | — |
| 20261224003200 | nachweis_glocke_ohne_gesundheit_1224 (attend le mot du Chef) | Z5 |
| 20261224003300 | planspiel_qm_woche_1224 (était 000700) | LOTS-VILLE |
| 20261224003400 | kontrolle_vorbereiten_1224 (était 000600 dans b69cbe34f39) | LOTS-VILLE |
| 20261224003500 | abwesenheit_nach_maid_1224 (était 20261223550002) | A6 |
| 20261224003600 | vorausblick_ab_erster_woche_1224 (zwilling_vorausblick_fakten seule, décision de COORD4) | Z4 |
| 20261224003700 | paie du mois freigegeben ou fermée, oui ou non (Kraftstoff) | A6 |
| 20261224003800 | schwellen_vom_administrator_1224 (5, 10 et 30 réglables par l'Administrator, valeurs d'aujourd'hui) | Z4 |

**Prochain libre : 20261224003900**

**12:40, COORD : 20261224003900 est à JUMEAU-3. Prochain numéro libre : 20261224004000.**

| 20261224004000 | ln_kw_fehlt_abgelehnter_tag_1224 (le job « LN fehlt » voit un jour refusé dans une carte acceptée) | LOTS-RESTES |

| 20261224004100 | stufe_rueck_administrator_1224 (« Rückgängig » d'une Stufe : le serveur accepte l'Administrator) | A4 |

**Prochain libre : 20261224004200**

| 20261224004200 | fuenf_tabellen_mit_klasse_1224 (cinq tables entrent dans la photo de nuit) | SRV2 |

**Prochain libre : 20261224004300**

| 20261224004300 | ablauf_schritt_an_traeger_1224 (le fait « Ein Schritt wartet » va aussi au profil qui porte le pas) | JUMEAU-2 |

**Prochain libre : 20261224004400**

| 20261224004400 | ablauf_schritt_teile_1224 (un pas partagé en parties a enfin son fait « Ein Schritt wartet », chez les porteurs des parties ouvertes) | JUMEAU-2 |

**Prochain libre : 20261224004500**

| 20261224004500 | traeger_recht_alle_profile_1224 (« Träger ohne Recht » : tous les profils du compte comptent) | COORD, posée test et production 14:50 |

**Prochain libre : 20261224004600**

| 20261224004600 | msgs_schnell_1224 (messages : lecture et envoi sans appel par ligne) | SRV2 |
| 20261224004700 | fakten_still_1224 (`zwilling_fakten_melden` : un fait redit sans changement ne se réécrit pas) | SRV2 |
| 20261224004800 | spiegeln_ohne_lesung_1224 (`zwilling_mein_zwilling_spiegeln` sans la lecture jetée) | SRV2 |
| 20261224004900 | netz_spiegeln_ein_gang_1224 (`zwilling_netz_spiegeln` écrit ses faits en une fois) | SRV2 |

| 20261224005000 | edge_grenzen_1224 (frein des fonctions Edge ln-mail, backfill, lexoffice ; « Erneut senden » une seule fois) | MA-2 |
| 20261224005100 | cloche à la Disposition, réponse à « Kannst du einspringen? » | S5 |

**Prochain libre : 20261224005200**

| 20261224005200 | rollen_einmal_1224 (les rôles d'une personne lus une fois par droit, mêmes droits) | Z1 |
| 20261224005300 | lesbar_ohne_umweg_1224 (`app_state_lesbar` : une clé jugée sans relire les réglages) | Z1 |
| 20261224005400 | grosse_antwort_im_speicher_1224 (grandes réponses sans fichier temporaire) | Z1 |

| 20261224005500 | falsche_alarme_sachen_1224 (LV, Unterkunft, Fahrt, Fahrzeug, Material : plus d'alerte fausse côté serveur) | P1 |

| 20261224005600 | falsche_alarme_personen_1224 (Ausfall, Planungsfall, Dokument läuft ab, AU fehlt : plus d'alerte fausse côté serveur) | Z4 |

**Prochain libre : 20261224005700**

| 20261224005700 | server_selbstheilung_1224 (le serveur rejoue une tâche automatique ratée ou arrêtée ; clé éteinte) | Z0 |

| 20261224005800 | fausses alertes, autres règles (Funktion ungedeckt, Vorwarnung, Auftrag offen, Kettenwoche, Stau, Sicherheitsrisiko) | Z2 |

**Prochain libre : 20261224005900**

| 20261224005900 | sicherung_kommt_zurueck_1224 (copie extérieure par morceaux de table, compteurs, outil des réglages, alerte si la photo de nuit rate) | A4 |

**Prochain libre : 20261224006000**

| 20261224006000 | verlauf_seite_brut_fenster_1224 (l'historique d'un profil par fenêtres de temps, mêmes pages) | Z1 |

| 20261224006100 | zwilling_nachpruefung_1224 (le serveur rejuge les faits « kompass » et ferme ceux qui ne sont plus vrais) | Z0 |

**Prochain libre : 20261224006200**

| 20261224006200 | plan_wochen_ein_text_1224 (`plan_wochen_lesen` : le texte des semaines écrit une fois, même réponse) | Z1 |

| 20261224006300 | glocken_geregelt_1224 (« Dokument läuft ab » : la cloche d'une pièce réglée se retire seule, tout de suite) | Z4 |

**Prochain libre : 20261224006400**

| 20261224006400 | kv_politik_einmal_1224 (tables miroirs : le droit demandé une fois par lecture, mêmes droits) | SRV2 |
| 20261224006500 | realtime_politik_einmal_1224 (règles du direct : le compte demandé une fois par lecture, mêmes droits) | SRV2 |

**Prochain libre : 20261224006600**

| 20261224006600 | kv_zeilen_neu_lesen_1224 (lecture par lignes : ne renvoie pas une valeur que l'app a déjà) | Z1 |

| 20261224006700 | zwilling_nachpruefung_genauer_1224 (Abwesenheit demande par demande, Rechnung fehlt sans LN accepté) | Z0 |

**Prochain libre : 20261224006800**

| 20261224006800 | eskalation_profilname_1224 (la cloche « Aufgabe eskaliert » nomme le profil, plus son code) | JUMEAU-2 |

**Prochain libre : 20261224006900**

| 20261224006900 | oeffnung_buendel_zeilen_1224 (`oeffnung_buendel_lesen` : le paquet d'ouverture livre les lignes, chaque clé une fois) | Z1 |

**Prochain libre : 20261224007000**

| 20261224007000 | search_path_fixe_1224 (S4 : les fonctions de public sans search_path fixe, sans changer un corps ni un droit) | K7 |

**Prochain libre : 20261224007100**

| 20261224007100 | glocken_rest_geregelt_1224 (Glocken, deren Sache geregelt ist : Schicht vorbei, Antrag bei Lohn entschieden, Abwesenheit vorbei, alte Auskunft) | Z4 |

| 20261224007200 | wily_name_1224 (S5 : l'assistant s'appelle Wily dans les textes du serveur : cloches, droits, catalogues ; inverse) |

**Prochain libre : 20261224007300**

| 20261224007300 | geld_stufe1_behalten_1224 (`netz_zwilling_verlauf` : les gestes d'argent du catalogue jugés une fois, pas à chaque lecture) | SRV2 |

**Prochain libre : 20261224007400**

| 20261224007400 | glocke_einspringen_vertretung_1224 (« kann einspringen » : sans l auteur de la demande, la cloche passe par glocke_empfaenger, la Vertretung la reçoit) | Z4 |

**Prochain libre : 20261224007500**

| 20261224007500 | eigen_teil_1224 (la part propre : `app_state_ma_ich`, `app_state_eigen_ist`, `app_state_ohne_mein`, `app_state_ma_wkarte_sicht`, `app_state_ma_projektion`, `app_state_eigen_lesen_sql` ; même réponse) | Z1 |

**Prochain libre : 20261224007600**

| 20261224007600 | ereignis_ausgang_1224 (Aufnahme, Neuer Auftrag, Baustellenende, Nachweis läuft ab se ferment quand c'est réglé ; cloches des Abläufe effacés ; Panne sans liste de véhicules ; « Dokument ») | Z2 |

**Prochain libre : 20261224007700**

| 20261224007700 | auftraege_stapel_1224 (`zwilling_auftrag_weiter_1224` : clore un ordre et réserver le suivant en un appel ; `zwilling_auftraege_anlegen_1224` : créer plusieurs ordres en un appel) | SRV2 |
| 20261224007800 | autonomie_stufen_mengen_1224 (`zwilling_autonomie_stufen_1222` : les niveaux du catalogue en une passe, mêmes niveaux) | SRV2 |

**Prochain libre : 20261224007900**

| 20261224007900 | auftraege_lesen_einmal_1224 (`zwilling_auftraege_lesen` : le droit de décider jugé une fois par geste, même réponse) | SRV2 |

**Prochain libre : 20261224008000**

| 20261224008000 | verlauf_direkt_schnell_1224 (`verlauf_direkt_verdeckt` : les lignes sans montant ni personne répondent tout de suite ; même réponse) | Z1 |

**Prochain libre : 20261224008100**

| 20261224008100 | auftrag_typ_mit_regel_1224 (ordres « Dokumenttyp in den Papierkorb » ouverts : retirés par le système ; l'app rouvre les vrais) | Z2 |

**Prochain libre : 20261224008200**

| 20261224008200 | server_heilung_leichter_1224 (`server_heilung_waechter` : lit une fois par minute les passages NEUFS de pg_cron au lieu de relire tout l'historique pour chacune des 74 tâches ; mêmes décisions) | Z0 |
| 20261224008300 | schritt_traeger_im_fakt_1224 (le fait « Ein Schritt wartet » porte daten.traeger = ses titulaires ; la feuille du pas lit qui le porte) | JUMEAU-2 |
| 20261224008500 | assistent_heisst_wily_1224 (après 007200 de S5 : les Abläufe déjà rangés, leur classe de protection suit ; deux réglages) | SRV2 |

**Prochain libre : 20261224008400**
| 20261224008400 | ks_schaetz_waechter_uhr_1224 (étape 6 de l'alarme carburant au serveur : tic pg_cron + HMAC vers `ks-schaetz-waechter`, et « le serveur a-t-il tourné ? » lu par l'écran) | K7 |

**Prochain libre : 20261224008600**

**Donnés par COORD, 18:01** : 008400 K7 (alarme carburant) · 009600 JUMEAU-1 · 008500 SRV2 (textes Wily) · 008600, 008700 ZWILLING-SMART-4 · 008800, 008900 ZWILLING-SMART-3 · 009000 Z4 (Lexoffice jamais automatique) · 009100 Z1 · 009200, 009300 Z2 (somme du Lohn pour la Statistik) · 009400, 009500 MA-1. **Prochain libre : 20261224009700**
| 20261224009700 | (rendu par Z4 : pas de migration nécessaire, le numéro est libre) | libre |

| 20261224009800 | A4 : Tankbeleg ablehnen und Teilannahme, Kommentar freiwillig (réponse du Chef) | c4/lexoffice-regeln-1224 |

**Prochain libre : 20261224009900**

| 20261224009900 | (rendu par Z1 : le gain était trop petit avec les vraies données, le numéro est libre) | libre |

(voir compte4/reprise-1224/TRAVAIL-DE-CHACUN-1224.md)
| 20261224010700 | statistik_mietpreise_1224 (Chef 18:44, point 9 : le Statistiker voit les prix du Mietmaterial, sans Kaution ni Mietschein) | A4, c4/kosten-fehlen-1224 |

| 20261224010000 | oeffnung_wochen_index_1224 (`oeffnung_buendel_lesen` : la copie des semaines prise par sa clé, au lieu de vérifier tout le magasin ; même réponse) | Z1 |

(voir compte4/reprise-1224/TRAVAIL-DE-CHACUN-1224.md)
| 20261224010600 | recht8_teamleiter_gf_titel_1224 (Chef 18:44, point 8 : fonction de lecture zwilling_wartet_auf_gf_1224, nombre et titre, jamais paie ni santé) ; 010300 pas utilisé (droit 5 sans migration) | Z0, c4/z0-rechte-1224 |

| 20261224010100 | oeffnung_teil_nur_wo_noetig_1224 (`oeffnung_buendel_lesen` : la part propre seulement pour les magasins que le compte ne lit pas en entier ; sur demande de l app neuve) | Z1 |

(voir compte4/reprise-1224/TRAVAIL-DE-CHACUN-1224.md)

| 20261224011500 | messung_leer_ohne_vertraege_1224 (`zwilling_messung_q_leer` : le magasin des contrats absent = lu et vide, basis 0, plus « nicht gemessen ») | JUMEAU-2, c4/jumeau2-suite-1224 |

(voir compte4/reprise-1224/TRAVAIL-DE-CHACUN-1224.md)

| 20261224008800 | zwilling_nacht_teilen_1224 (T3 : table fermée `zwilling_nacht_probe` et deux portes ; le résultat de la répétition d'un bureau est gardé pour les autres ; aucun calcul au serveur) | ZWILLING-SMART-3, c4/zwilling-smart-3-1224 @ 97bc6b94c11 |
| 20261224008900 | (rendu par ZWILLING-SMART-3 : pas utilisé, le numéro est libre) | libre |

| 20261224011700 | sicherung_scheibe_einmal_1224 (`sicherung_export_scheibe` : la liste des morceaux de l’export calculée une fois par tranche au lieu de deux ; mêmes octets, mêmes droits) | K7, c4/k7-sicherung-1224 |

| 20261224010800 | schutz_abdruck_schluessel_1224 (verdicts gardés : l'empreinte ne prend que les clés lues) | Z1, donné par COORD |
| 20261224010900 | oeffnung_wochen_kopie_1224 (`oeffnung_buendel_lesen` : la copie d'une semaine égale au plan ne voyage plus) | Z1, donné par COORD |
| 20261224011200 | oeffnung_kleine_teile_1224 (n3_traeger_ohne_recht, zwilling_vertreten_von) | Z1, donné par COORD |
| 20261224011800 | lectures lentes de la production sans lot, premier paquet | Z1, donné par COORD |
| 20261224012000 | lohnpfaendung_schreibmatrix_1224 (une ligne : `state:lohnpfaendung` dans la matrice d'écriture, domaine lohn) | Z4, c4/lohn-pfaendung-1224, donné par COORD |
| 20261224011900 | planspiel_teile_schnell_1224 (quatre parts lentes des paquets du Planspiel, mêmes réponses ; un index partiel sur notifications) | Z1, c4/z1-planspiel-lesen-1224 |
| 20261224014800 | fakt_katalogzeile_1224 (`zwilling_katalog` +4 lignes, 4 ancres, déclencheur sur `zwilling_fakten`, faits ouverts rattrapés) | JUMEAU-2, c4/jumeau2-suite-1224 |
| 20261224013600 | lexoffice_wieder_bereit_1224 (`kraftstoff_lexoffice_wieder_bereit` : une ligne abandonnée pendant le contrôle redevient « bereit » ; aucun envoi) | A4, c4/a4-lexoffice-gardes-1224 |
| 20261224013700 | dok_ablauf_eine_glocke_1224 (« Dokument läuft ab » : une cloche-liste par personne et par jour ; déjà dit ne repart plus) | Z1, c4/z1-dok-glocke-liste-1224, donné par COORD |
| 20261224013500 | vernetzung_frist_minute_1224 (les délais d'Einspruch finis sont vus chaque minute au lieu de 15 ; sortie immédiate si rien n'est fini ; `vernetzung_naechste_frist` pour l'app) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224, donné par COORD |
| 20261224015000 | dok_ablauf_bestand_liste_1224 (les cloches « Dokument läuft ab » déjà posées, réunies par compte) | Z1, c4/z1-dok-glocke-app-1224, donné par COORD |
| 20261224015100 | dok_eskalation_eine_glocke_1224 (l'escalade du jour d'expiration en une liste) | Z1, c4/z1-dok-glocke-app-1224, donné par COORD |
| 20261224015200 | dok_eskalation_crlf_1224 (l'escalade posée malgré les fins de ligne Windows) | Z1, c4/z1-dok-glocke-rest-1224, donné par COORD |
| 20261224015300 | dok_ablauf_bestand_rest_1224 (les cloches restées dehors) | Z1, c4/z1-dok-glocke-rest-1224, donné par COORD |
| 20261224013400 | lese_sicht_teil_1224 (« que voit ce compte ? » sans calculer la part) | Z1, c4/z1-sicht-teil-1224, donné par COORD |
| 20261224015400 | lohnkosten_server_abschluss_1224 (la somme du serveur lit aussi `state:monatsabschluss` : un mois clos ne change pas) | Z4, c4/lohn-krank-sofort-1224 |
| 20261224015500 | dok_ablauf_bestand_ref_1224 (les cloches d'avant signale_v2, réunies) | Z1, c4/z1-dok-glocke-ref-1224, donné par COORD |
| 20261224015700 | signal_name_krank_tag_1224 (une ligne dans `signal_namen_1223`) | Z1, c4/z1-hebung-einmal-1224 |
| 20261224016100 | komm_rueckweg_1224 (table fermée `komm_rueckweg`, `komm_mit_rueckweg`, `komm_gruppe_angelegt`, `komm_zurueck` : onze gestes du chat d’équipe se reprennent) | JUMEAU-2, c4/jumeau2-suite-1224 |
| 20261224014900 | libre (la nuit au serveur est 015900, dernier mot de COORD à 23:56) | libre |
| 20261224015900 | zwilling_nacht_server_1224 (la nuit au serveur : table de travail fermée, portes du service, horloge 02:10–03:40 ; n'écrit jamais dans le plan) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224, donné par COORD |
| 20261224015600 | lohnpfaendung_lesen_1224 (qui lit une Pfändung ; la retenue neutre pour les autres profils du Lohn) | Z4, c4/lohn-krank-sofort-1224, donné par COORD |
| 20261224016200 | zwilling_ersatz_server_1224 (l'Ersatz sans bureau ouvert, À BLANC : table fermée « le serveur aurait écrit », portes du service, horloge ; n'écrit jamais dans le plan) | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224016000 | zwilling_erinnern_1224 (rappel groupé, une cloche par personne ; table fermée `zwilling_erinnert_1224`) | Z1, c4/z1-erinnern-1224, donné par COORD |
| 20261224015800 | plaene_behalten_zwei_1224 (douze fonctions gardent leur plan ; Mein Zwilling, les absents à remplacer et les cloches retirées plus vite) | Z1, c4/z1-mein-zwilling-1224, donné par COORD |
| 20261224016400 | einmal_rechnen_1225 (porteurs, droits de l'ouverture, tâches d'un Ablauf : calculés une fois) | Z1, c4/z1-einmal-rechnen-1224, donné par COORD |
| 20261224016500 | ablauf_faecher_1225 (les tâches de chaque Ablauf dans leur propre casier) | Z1, c4/z1-memoire-1225 |
| 20261224016600 | glocke_tag_berlin_1225 (la cloche sans identifiant suit le jour de Berlin) | Z1, c4/z1-memoire-1225 |
| 20261224016700 | signal_name_ersatz_eilt_1225 (une ligne dans signal_namen_1223) | Z1, c4/z1-memoire-1225 |
| 20261224016800 | zwilling_ersatz_schreibt_1225 (le serveur inscrit l'Ersatz, « Wily (automatisch) », clé éteinte ; après 016200) | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224017300 | gedaechtnis_loesungen_1225 (la mémoire du compte reçoit la liste « loesungen » : quel bouton la personne prend d’habitude ; mêmes portes, mêmes droits) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224017400 | nur_neues_lesen_1225 (une réponse identique ne voyage plus) | Z1, c4/z1-weniger-abrufe-1225 |
| 20261224017500 | jumeau_katalog_einsatz_freigabe (une ligne au catalogue : « Einsatz-Freigabe-Entscheidung zurücknehmen » ; inverse fournie) | LOTS-RESTES, c4/zug45-listen-1225 |
| 20261224017600 | gedaechtnis_geprueft_1225 (cinquième liste de la mémoire du compte) : POSÉE au TEST et en production le 25.12 à 07:18 ; ne change plus ; l'app n'y écrit plus dès 017800 | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224017700 | zwilling_nacht_woche_1225 (la nuit au serveur joue demain et les six jours suivants ; lecture par qui voit le Wochenplan ; après 008800 et 015900 ; n'écrit jamais au plan) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224017800 | zwilling_geprueft_1225 (petite table : ce qu'un bouton a réglé et que la source relue a confirmé ; cause, numéro, écran, heure ; droits du dossier, effacée après sept jours, ni nom ni raison d'absence) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224017900 | jumeau_katalog_einsatz_freigabe_2 (après 017500 : « erteilen oder ablehnen » pas 1, « zurücknehmen » pas 2) ; inverse, jouée sur base d essai | LOTS-RESTES, c4/zug44-rouges-2-1225 |
| 20261224018000 | zwilling_fund_neu_lesen_1225 (« LN anfordern » : un ordre dont le fait a disparu est noté puis se ferme seul après 24 h ; une fonction de 20261223158000 redéfinie, liste fermée d’un geste ; après 158000) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224018100 | zwilling_fund_neu_konflikt_1225 (la liste de 018000 reçoit un second geste : « Planungsfall erledigen » ; après 018000) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224018200 | zwilling_zeiten_lesen_1225 (combien de temps les choses prennent vraiment : une lecture, des nombres, aucun nom ; pour les propositions du Regler) ; inverse et banc PGlite | Z1, c4/z1-regler-zeiten-1225 |
| 20261224018300 | zwilling_zeiten_werte_1225 (pris par Z1, voir REGLER-100 n° 3) | Z1 |
| 20261224018400 | annoncé dans REGLER-100 n° 3, argent | Z2 |
| 20261224018900 | annoncé dans REGLER-100, les niveaux | S2 |
| 20261224019300 | zwilling_einstellung_sofort_1225 (avant : 018300, 019100 ; un délai, un seuil, un objectif ou un niveau change : signal vide aux autres appareils ; aucune valeur changée) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224020000 | planung_lohn_angekuendigt_1225 (sous planung:nur_einsatzleitung_1225 : un ordre de planification ou de paie déjà annoncé attend un Ja, un neuf naît comme proposition ; après 019900) ; inverse et banc PGlite | Z4, c4/ln-angekuendigt-1225 |
| 20261224020900 | zwilling_auftrag_ueberholt_1225 (un ordre « faellig » déjà fait autrement est rangé par le serveur, sans message ; après 20261223205000 et 20261223140000 ; même clé zwilling:selbst_aufraeumen_1223) ; inverse et banc PGlite | JUMEAU-2, c4/jumeau2-suite-1224 |
| 20261224021000 | abwesend_mit_ja_1225 (absent mais confirmé : le serveur ne lève plus rien seul sous planung:nur_einsatzleitung_1225 tant que l'Ablauf n'est pas réglé à 4 ; plafond 1 → 4 ; après 020700 et 018100) ; inverse et banc PGlite | Z4, c4/abwesend-mit-ja-1225 |
| 20261224021300 | gelernt_mitte_1225 (moteur Erfahrung : « in der Mitte nach … Tagen » : avec un nombre pair de cas, la valeur entre les deux du milieu, plus celle du haut ; une expression de planspiel_motoren_lesen_1223, lecture seule) ; inverse et banc PGlite | ZWILLING-SMART-3, c4/zwilling-smart-3b-1224 |
| 20261224021500 | zwilling_server_rappel_1225 (deux rappels au serveur sans fenêtre ouverte, clé vernetzung:server_rappel_1225 éteinte ; après 20261223147000, 147100, 158000, 205000) ; inverse et banc PGlite | JUMEAU-2, c4/jumeau2-suite-1224 |
| 20261224021600 | ereignis_ende_1225 (Sperrpause, LN refusé, problème du chat, panne : fermés quand leur cause est réglée ; clé zwilling:selbst_aufraeumen_1223 ; après 005600 et 007600) ; inverse et banc PGlite | JUMEAU-2, c4/jumeau2-suite-1224 |
| 20261224022500 | zwilling_server_ablage_1225 (stock d'une remise de PSA annulée, lien d'un document vers un objet disparu : au serveur, même clé vernetzung:server_rappel_1225, même rendez-vous ; après 021500) ; inverse et banc PGlite | JUMEAU-2, c4/jumeau2-suite-1224 |
| 20261224022600 | zwilling_team_zeichen_1225 (qui du bureau a écrit à quel service, et quand ce fut lu ; jamais le texte ; clé zwilling:team_1225) ; inverse et banc PGlite | JUMEAU-2 |
| 20261224022700 | zwilling_gespraech_1225 (la conversation d'un problème : une vraie Gruppe du Team ; la solution choisie s'y écrit ; même clé) ; inverse et banc PGlite | JUMEAU-2 |
| 20261224022400 | live_signal_1225 (une ligne neuve au journal : un signal VIDE sur le thème « verlauf », un par transaction, seulement sous zwilling:live_1225 ; aucune donnée, aucun droit changé) ; inverse et banc PGlite | ZWILLING-SMART-2, c4/zwilling-smart-2-1224 |
| 20261224023200 | zwilling_nacht_kette_1226 (la nuit au serveur : une tranche gardée appelle la suivante, le tic de la minute reste ; après 017700) ; inverse et banc PGlite | Z1, c4/z1-nacht-takt-1226 |
| 20261224024000 | tabellen_klingel_1226 (temps réel : le nom de la table changée, jamais une donnée, plus un signal vide à la personne pour sa cloche ; clé echtzeit:tabellen_1226) ; inverse et banc PGlite | Z4, c4/live-alle-profile-1226 |
