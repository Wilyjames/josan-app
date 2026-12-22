# Toutes les lectures du Planspiel (C2-PLAN-QUELLEN, 22.12.2026)

Lecture du code h92 et des migrations ; état réel par les requêtes que COORD2 a lancées (`besoins/quellen-plan-1222-ERGEBNIS.md`, 08:46Z). Aucune base réelle touchée par cette fenêtre.
Durées : moyenne / maximum en prod, avant et après h90 mélangés. Limite du serveur : 8 s.

## 1. La ville (host/quellen.js, quellenLeser.js, appDaten.jsx)

Droit « Leitung » = chefin et master, ou la règle du même nom (`fix:rollen_recht_1219`).

| Source | Lecture | Droit | Durée ms | Si elle manque, « nicht gelesen » à | Pourquoi elle peut manquer |
|---|---|---|---|---|---|
| leitstand | leitstandLesen : semaines, LN, heures, Soll, historique, Fristen, projets | bureau ; `state:ist` et projets selon profil | plusieurs lectures | chaîne de l'heure, gares, Baustellen, « Wenn? », Machbarkeit | une clé tombée (timeout_client ×8 sur plan_woche_lesen, ×52 sur kv_zeilen_lesen) ; une semaine tombée est laissée de côté |
| soll | zwilling_soll_lesen | bureau | rapide | Ziele, fiches des gares | réseau (×1) |
| regler | zwilling_regler_lesen | Leitung | 1595 / 7069 | « Einstellen », Vertretung | près de la limite de 8 s |
| selbst | zwilling_selbststaendigkeit_lesen | bureau | 3995 / 7042 | Selbstständigkeit | coupée par le serveur ×4 |
| autonomie | zwilling_autonomie_lesen | Leitung | 1782 / 7638 | Stufe je Signal | droit, lenteur |
| meinZwilling | tagesbericht_mein_zwilling_lesen, zwilling_mein_zwilling_profil_lesen | son propre profil | 302 ; 373 / 2482 | « Mein Platz » | refus ×30 (dernier 17.12) |
| dossiers | state:ketten (ablaufGesten.liste) | bureau | rapide | « Läuft », Abläufe en cours | clé tombée |
| modelle | tagesbericht_ablaeufe_lesen | Leitung | 45 / 312 | Fristen et fonctions des Schritte | droit |
| eskalation | netz_eskalation_lesen | Leitung | 4400 / 6408 | Regelkreis, Kette der Frist | coupée ×3, refus ×1 |
| draehte | tagesbericht_draehte_lesen | bureau | 98 / 313 | Verbindungen | |
| netzVerlauf | netz_zwilling_verlauf | Leitung | 5031 / 7771 | Verlauf, « Was wäre, wenn? » du réseau | **la plus lente : coupée ×11** |
| verteilung | zwilling_katalog_stand | bureau, clé de répartition | 21 / 1381 | à qui va un signal | réseau ×8, clé éteinte |
| ereignisStarts | n3_ereignis_starts_lesen | GF, Admin, Einsatzleitung, clé | 59 / 280 | Abläufe démarrés seuls | droit, clé |
| katalog | zwilling_katalog_lesen | bureau | 935 / 2575 | « Alles finden », lignes du catalogue | |
| verteilungLesung | netz_profil_verteilung_lesen | Leitung | 209 / 600 | répartition v3 | refus ×1 |
| autopilotStufen | autopilot_stufen_lesen | Leitung, clé de l'autopilote | rapide | Stufen de l'Autopilot | droit |
| baustellenNamen, innenStamm | app:stammdaten | bureau | 38 Ko | noms des maisons, des Mitarbeiter | clé tombée (la copie de l'appareil masquait l'échec) |
| fil, pouls, sonnettes | verlauf_seite (host/pulsLesen.js, seitHost) | bureau | 130 / 6300 | « Seit deinem letzten Blick », « Live unterbrochen » | canal coupé : la phrase donne l'heure |

Colonne changée : `n3_prognose_ist` 42703 ×4 (dernier 20.12) : une colonne demandée n'existe pas. Hors du Planspiel lui-même ; « Prognose gegen Ist » (T6) en dépend.
Les 30 RPC existent toutes et `authenticated` peut les exécuter : **aucune RPC absente**.

## 2. Les bâtiments (host/innen*.js)

| Bâtiment | Source | Clé du magasin ou RPC | Vue exigée |
|---|---|---|---|
| Kraftstoff | leitstand, fahrzeuge | state:fuelreq, state:fuhrpark | fuel |
| Fuhrpark | uebersicht, fahrten | state:fuhrpark, state:fuelreq | une vue du parc |
| Material | uebersicht ; verwaltung (PSA) | state:material ; state:verwaltung | material ; psakleidung |
| Unterkunft | unterkuenfte | state:unterkunft (**vide en prod**, 19 caractères) | unterkunft |
| Fahrgemeinschaft | fahrgemeinschaften, vorschlaege, probleme | trois clés **jamais écrites en prod** | fahrgemeinschaft |
| QM | nichtkonformitaeten, auditmappen, schulungen, unfaelle | state:nichtkonformitaeten (vide), state:auditmappen (**jamais écrite**), state:verwaltung, verbandbuch_lesen (refus ×13) | qmcockpit, auditmappe, schulungen |
| Anträge | antraege | state:sonstige_antraege | antr |
| Finanzen | rechnreg | state:rechnreg (22 caractères : vide) | finanzen |
| Kommunikation | nachrichten, faeden | state:dispomsgs | msgs + droit nachrichten |
| Verwaltung | verwaltung | state:verwaltung | dokumente, stamm |
| Berichte | tbStand | tagesbericht_stand | berichte (QM, Leitung au serveur) |
| Wochenplan | sperren | state:antraege | plan |
| Mitarbeiter | Anträge, Tankanfragen, Tagesberichte, LN, Unterkunft, Fahrgemeinschaft, Nachrichten | voir ci-dessus ; tagesbericht_team ; state:msgs (**1,5 Mo**) | la vue de chaque écran |
| Baustelle | Fahrzeuge, Tagesberichte, LN, Unterkunft, Material | voir ci-dessus | la vue de chaque écran |

« Vide » ou « jamais écrite » n'est pas une panne : l'écran doit dire « Noch nichts erfasst ».

## 3. Causes trouvées et réparées

| Cause | Réparation | Clé |
|---|---|---|
| une lecture tombée valait null, sans motif, sans nouvel essai ; une relecture tombée effaçait une bonne valeur | 12 s au plus, relecture, dernière valeur avec son heure, ligne « Daten » sous la ville | `fix:planspiel_quellen_halten_1222` |
| les bâtiments disaient « Objekte: nicht gelesen. » pour un droit absent, une panne ou une donnée inexistante | motif par donnée, « Noch nichts erfasst. » si tout est lu et vide | `fix:planspiel_innen_grund_1222` |
| **faux zéro** : une clé du magasin tombée rend une liste vide, donc « Keine Einträge. » | l'échec est reconnu ; dernière valeur avec son heure | la même |
| **jamais branché** : le bâtiment d'un profil ne recevait pas la règle de ses écrans, donc « Objekte: nicht gelesen. » en permanence (QM, Admin…) | la règle du menu de l'app est passée ; ses écrans sont dessinés | la même |
| 46 signaux et 53 Abläufe figés au 16.12 | listes du code du jour, contrôle automatique | `fix:planspiel_stand_heute_1222` |
| dépôts de fichiers décrits nulle part dans la ville | 53 chemins du jour, du téléphone au bureau, contrôle automatique | `fix:planspiel_belege_heute_1222` |

Rien n'est gardé sans compte connu, ni quand le serveur répond « rien » sans motif : le droit a pu être retiré.
L'état live du Zwilling est dit dans son bâtiment avec ce que la ville a déjà lu (28 jours, tout le réseau, Leitung seulement) : c2/plan-innen-live-1222 @3bb1b44178, même clé.
Aucun droit n'est élargi. La lenteur du serveur est chez C2-VITESSE-SERVEUR (P4 à P7).

Suite du 22.12, c2/plan-quellen-p3-1222 @eaf1c0a058 :

| Cause | Réparation | Clé |
|---|---|---|
| les noms des fonctions (`einstellenStamm`) ne revenaient pas après une panne | tenus et relus comme les autres | `fix:planspiel_quellen_halten_1222` |
| R23 : une source lue il y a six semaines restait « gelesen » | heure de chaque source ; « veraltet » au-delà de la durée de la table de l'app (Wochenplan : 24 heures ; les autres n'ont pas de durée décidée) | `fix:planspiel_quellen_alter_1222` |
| R53 : le compte des Tagesberichte n'était pas dans la ville | « 43 von 176 Tagen eingetragen, … überfällig, … heute noch offen » dans leur bâtiment | `fix:planspiel_tagesberichte_1222` |

## 4. Ce qui n'existe vraiment pas dans l'app

| Donnée | Ce que l'écran dit | Ce qui la réparerait |
|---|---|---|
| Einweisungen | « noch nicht in der App. Dafür gibt es noch keine eigene Liste. » | une liste propre (personne, date, Baustelle, valable jusqu'au). INNEN-W3 les déduit du Wochenplan sous `planspiel:innen_modell_1222` : utile, mais pas une preuve signée |
| Tankkarten | « in der App nicht als eigene Liste geführt » | une liste des cartes par véhicule |
| Belege rattachés à un engagement (`concept:v2_beleg_stand_1220`) | « Belege: nicht gelesen » | aucun lecteur ne dépose `belege` dans l'état ; il faut un lecteur qui réunisse state:fuelreq et state:ln avec leur Schicht |
| Erinnerungen retirées | « Welche Erinnerungen zurückgezogen wurden: nicht gelesen » | SQL écrit au compte 3 (`v2_erinnerungen_zurueckgezogen`), pas encore dans les migrations |
| Refus muet du serveur (Unfälle, Tagesberichte) | « Keine Antwort, oder dein Profil darf diese Daten nicht lesen. » | que ces lectures rendent le code du refus au lieu de null |

## 5. Uploads, Belege, Fotos, Dokumente (H.4)

Source unique : `src/modules/planspiel1215/host/plan1222/belege/wege.js` (53 chemins, 56 fichiers de l'app). `belegWege(domaene, quellen)` rend nom, qui dépose, appareil, qui prüft, états et compte. Contrôle : `scripts/c2-plan-heute/stand.mjs --pruefen`.

À savoir :
- Il n'y a pas d'index utilisable : `state:fileindex` ne garde que des ids, sans date ni état. Le compte vient de chaque registre métier.
- Le même mot n'a pas le même sens : un Leistungsnachweis « geprueft » est **accepté** ; un Tankbeleg « geprueft » est seulement **contrôlé**, il n'a pas d'état « angenommen ».
- 19 chemins gardent le fichier sans que personne ne le contrôle dans l’app, et 6 lisent le fichier sans le garder : l’écran le dit.
- Compte par état dans quatre bâtiments seulement (Kraftstoff, Fuhrpark, Material, Leistungsnachweise d'une Baustelle). Ailleurs « nicht gezählt » : l'intérieur ne lit pas de quoi compter.

## 6. Même valeur partout (§13.5)

- Planspiel et Lage : **même calcul, même valeur** pour la même semaine (banc `plan1222/innen/__tests__/gleicher-wert.test.js`, données inventées, UTC et Berlin).
- Zwilling-Steuerung : semaine passée **plus** semaine en cours. Ce n'est pas une erreur de calcul, l'écran écrit « KW 51–52 ». Un même mot pour deux périodes reste trompeur : au Chef ou à C2-PLAN-STUNDE de choisir une seule période.
- Tagesübersicht (180 Std. au contrôle h90), corrigé par C2-PLAN-STUNDE (clé `fix:ein_fenster_1222`) : elle comptait la journée en cours entière, sans les preuves « Wahrheit ». Ma première explication (semaine entière du plan) était incomplète.
- **« Bestätigt » 75 ou 82,5 Std.**, clé `fix:lesung_vollstaendig_1222`. Cause mesurée dans l'app montée (monde inventé) : quelques secondes après l'ouverture, l'app retire elle-même le « bestätigt » d'une personne krank et l'écrit sur le serveur ; la ville déjà ouverte gardait 82,5, la suivante disait 75. Les deux étaient justes à leur heure. J'avais d'abord nommé une autre cause, l'ordre des réponses : ce chemin existe dans le code, je ne l'ai pas vu se produire dans l'app montée.
- Avec la clé : la ville suit aussitôt ; tant que les Bestätigungen ou la Durchführung manquent, « nicht gelesen » pour toute la semaine, Geplant compris ; après une panne, elle se remet seule (moins de 10 s sur le banc).

## 7. Non vérifié

- 25 fichiers de bancs du Planspiel sont exclus de la suite par `vite.config` : non lancés.
- Le nombre de « nicht gelesen » vus par le Chef avec ses vraies données : mesuré seulement sur une base inventée avec les clés de prod (h90 : 73 mentions pour la GF, 34 Einsatzleitung, 36 Verwaltung).
