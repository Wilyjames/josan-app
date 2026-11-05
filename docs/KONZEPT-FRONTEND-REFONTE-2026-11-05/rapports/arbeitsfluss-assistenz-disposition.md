**groupe**: assistenz-disposition — Ressort « Assistenz » (lage, assistent, entscheidungen) et Ressort « Disposition » (plan, quartal, bilanz, postfach, datencenter, notation, cockpit)
**date**: 05.11.2026 · lecture du code pour la fenêtre « refonte front » (W4, W7, W8, W9)
**regle**: rien n'est retiré, renommé ni fusionné (n°60) ; aucun écran caché ; seuls l'ORDRE et la PLACE changent ; aucune écriture de données ni règle métier nouvelle. Chaque chiffre est mesuré dans le code ou dit « nicht gemessen ».
**precision**: le profil « Disponent » n'existe pas dans le code : ROLLEN_DEF (src/lib/roles.js:7) ne connaît que `einsatzleiter`, libellé « Einsatzleitung » (roles.js:42). Ici « Disponent » = `einsatzleiter`. La file de décisions porte 33 règles mesurées (ENTSCHEIDUNG_REGELN, src/lib/entscheidungen.js:235-860), et non 15.

---

# RESSORT « ASSISTENZ » (zentralen.js:144-150)

Satz : « Die Lage, der Josan-Assistent und die offenen Entscheidungen. » — eigner `einsatzleiter`. Modules : `lage` (« Was jetzt zählt — der Tag in einem Blick. »), `assistent` (« Fragen an die App, in ganzen Sätzen. »), `entscheidungen` (« Was auf eine Entscheidung wartet. », `leitung: true`). Menu (NAVG, src/legacy/App.jsx:3441), groupe SMART : « Lage », « Josan-Assistent », « Entscheidungen ».

## §1 Qui travaille ici et quand

| Profil | Droit (DISPO_ALLOW) | Atterrissage | Rythme | Ce qu'il attend |
|---|---|---|---|---|
| Einsatzleitung | `lage`, `assistent` par STATS_BASE (roles.js:197, 279) ; PAS `entscheidungen` | `startAnsicht` = `lage` (roles.js:670 `if(menu.includes(LAGE_ANSICHT))return LAGE_ANSICHT`) ; métier `cockpit` (roles.js:621, 676-681) | JOUR : 06-08 h départs et confirmations, puis Rückmeldungen | Schwerpunkt du Kompass : `einweisung_fehlt`, `schicht_unbestaetigt`, `material_nicht_bereit`, `abwesenheit_offen`, `unterkunft_fehlt`, `nachweis_laeuft_ab` (src/lib/kompass.js:148-157) |
| Geschäftsführung | tout ; `entscheidungen` en FIN de liste (roles.js:223 ; commentaire 206-220 : « allow[0] est la vue d'atterrissage ») | `lage` ; métier `gfcockpit` (roles.js:619) | JOUR (file rouge), SEMAINE (Berichte) | `bericht_kritisch`, `nk_wirksamkeit_offen`, `pflicht_vor_einsatz`, `lohn_abrechnung_ungesehen`, `nk_frist_ueberschritten` (kompass.js:155-157) |
| Administrator | tout (roles.js:222) | `lage` ; métier `datencenter` (:618) | — | file entière, « Vollzugriff » (Entscheidungsfeld.jsx:760) |

Mesuré : les profils de la Disposition entrent par la Lage (src/__tests__/hotfix-0211-empfang-fuer-alle.test.js:8-10). L'écran `entscheidungen` n'est monté que par GfCockpit (src/modules/koordination/components/GfCockpit.jsx:1226, monté App.jsx:6102) ; la tuile est filtrée par `nav` dans la bande (ZentraleBand.jsx:4-5 « Rechte inklusive »). L'Einsatzleitung atteint la MÊME file par « Deine Aufgaben » (Lage.jsx:250-297).

## §2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › Bereich › geste | source | AUJOURD'HUI à cet endroit | clics depuis la Lage |
|---|---|---|---|---|---|---|
| A1 | matin, 1er regard | savoir ce qui m'attend | Lage › en-tête › « Guten Morgen, … » + « N Punkte warten auf dich. » | `nOffen` = lignes de `dispoErledigen` non `fertig` (Lage.jsx:233-235 ; startTag.js:110-137) | date, KW, Gruß, « Aktualisiert » (Lage.jsx:224-239), puis `<PushEinladung/>` AVANT tout travail (:241) | 0 |
| A2 | matin | qui est en Einsatz aujourd'hui | Lage › « Heute im Einsatz » › « Woche öffnen » (`start.heute.plan`) | `dispoHeute` (App.jsx:5683, si `allow.includes("plan")`) | carte gauche du raster : Beginn, Baustellen, « unbestätigt » (Lage.jsx:96-135) ; première carte à 48 % de l'écran (esquisse, d-lage) | 1 vers le plan |
| A3 | en continu | traiter les portes du jour | Lage › « Jetzt erledigen » › « Bestätigungen nachfassen », « Rückmeldungen prüfen », « Leistungsnachweise einholen », « Anträge entscheiden », « Nachrichten beantworten » | `dispoErledigen` : 4 sources ad hoc, tri rot › gelb › info › ok (startTag.js:110-137) | carte droite du raster, jauge « x/y bestätigt » (Lage.jsx:138-170) ; chaque ligne mène à l'ÉCRAN, jamais à la ligne | 1 + chercher |
| A4 | matin | le fait n°1 de mon métier | Lage › « Deine Aufgaben » › Kacheln par règle (`start.kachel`) › « Alle » › Kompass | `lageFuer` → `entscheidungenFuer` (entscheidungen.js:1313) trié par KOMPASS_SCHWERPUNKT | troisième bloc (Lage.jsx:250-297) ; Kompass replié dans `<details data-anker="start.alle">` (:290-297) ; y ≈ 945 sur df-lage | 0 + défilement |
| A5 | n'importe quand | question en phrase, ordre à Josan | Josan-Assistent › `AssistentFrage gross` › « Fragen » ; « Was kann ich dich fragen ? » ; HeuteReiter (matin / soir / ordres permanents) | Faktenraum ; `katalogFuer(profil)` (KatalogSchirm.jsx:9-14) ; HeuteReiter.jsx:1-14 | App.jsx:5969 `assistent.tor`, :6006 `katalog.tor`, :6007 `woerterbuch.tor` (Administrator) | 1, ou 0 avec « G puis A » (src/lib/navigation/tasten.js:24) |
| A6 | jour (GF) | trancher un fait | Entscheidungen › « Alle · Kritisch · Meine · Qualität · nicht gemessen » › carte › « Öffnen », « Übernehmen », « Delegieren », « Schließen » (« Mit Grund schließen »), « Dossier öffnen » | `uebernahmeAufgabe` (entscheidungen.js:1392) par la porte `todo` ; `entscheidungSchliessen` | Entscheidungsfeld.jsx:505-536 filtres, :363-430 cinq gestes de même poids, :290 « Betroffene Schichten » DANS la carte, :714 « Unvollständig gezählt », :760 « Vollzugriff » ; 330 px par carte, 19 faits ≈ 6 300 px (esquisse) | 1-2, ou « G puis E » |
| A7 | soir | ce qui reste | Lage › « Mehr » › Vorschau (Reiter heute / woche / monat) › « Deine Dossiers » › « Die sieben Dimensionen » › Bilanz › « Deine Aufträge an Josan » | HORIZONTE (src/lib/smart/lage.js:41) ; `bilanzSichtbar` (App.jsx:4588) | tout replié derrière « Mehr · Vorschau, Dossiers, Josan » (Lage.jsx:307-363) | 1 |

## §3 L'en-tête du Ressort (la scène)

Décision de maison (ENTSCHEIDUNGEN.md §1.5) : jamais de scène navy au-dessus de la salutation ; les pastilles Lage / Assistent / Entscheidungen SOUS la salutation. La Lage est en EIGENER_KOPF (zentralen.js:225). La scène pleine validée le 05.11 (PROMPT-REPRISE-REFONTE.md:55-58) vaut pour la page du Ressort, `assistent` et `entscheidungen`.

**Tuiles** : lage › assistent › entscheidungen (zentralen.js:147-149 = menu SMART) — **inchangé**, c'est l'ordre du jour : où j'en suis, je demande, je tranche. « Entscheidungen » ne se montre qu'aux profils qui la portent (droit intouchable).

| Kennzahl | mot | source mesurée |
|---|---|---|
| 1 | « N offen » | `entscheidungenFuer(profil, welt)` sans `nichtGemessen` (entscheidungen.js:1313 ; = `zaehler.alle`, Entscheidungsfeld.jsx:517) |
| 2 | « N kritisch » | les mêmes faits avec `schwere === "rot"` (ENTSCHEIDUNG_SCHWERE, entscheidungen.js:110) |
| 3 | « N nicht gemessen » | `zaehler.stumm` (Entscheidungsfeld.jsx:521 ; NICHT_GEMESSEN entscheidungen.js:120) — jamais un 0 inventé |

Satz : celui du code (zentralen.js:145). **Geste or** de la page : « Nächsten Schritt öffnen » = `Öffnen` du fait n°1 du Kompass (kompass.js:141-176 ; navigation). Par écran : Lage → le geste de la règle du fait n°1 (carte « Nächster Schritt », P2/P3 gardées par les deux juges ; l'écriture passe par la porte existante du module, jamais par Entrée seule) ; Josan-Assistent → « Fragen » ; Entscheidungen → « Öffnen » du premier fait, les quatre autres gestes à l'encre sur la même ligne, VISIBLES (le « ··· » est rejeté : richten-auge-des-inhabers §a_rejeter 1).

## §4 Sous l'en-tête, écran par écran

| écran | ordre AUJOURD'HUI | ordre PROPOSÉ | pourquoi | non-régression |
|---|---|---|---|---|
| Lage | 1 en-tête Lage.jsx:224-239 · 2 PushEinladung :241 · 3 raster « Heute im Einsatz » + « Jetzt erledigen » :243-248 · 4 « Deine Aufgaben » :250-297 · 5 « Mehr » (Vorschau, Dossiers, Dimensionen, Bilanz, Aufträge an Josan) :307-363 | 1 en-tête · 2 Ressort-Leiste Assistenz sous la salutation · 3 carte « Nächster Schritt » (fait n°1, geste de la règle, « Fertig, wenn … », Frist, « Danach : » 2 lignes) · 4 raster, dont les lignes de « Jetzt erledigen » mènent à la LIGNE (ancre + id, P8) · 5 « Deine Aufgaben » · 6 PushEinladung · 7 « Mehr » | A1-A4 : le travail commence au premier écran (48 % / 63 % au téléphone aujourd'hui) ; l'invitation push n'est pas une tâche | PushEinladung reste (sous « Deine Aufgaben », cloche, Mein Konto) ; ancres `start.*`, `lage.*` conservées ; « N Punkte warten » reste et cite le même compte que la carte (P1) |
| Josan-Assistent | 1 champ + réponse + HeuteReiter App.jsx:5969 · 2 KatalogSchirm :6006 · 3 Wörterbuch (Administrator) :6007 ; la page défile (scrollFein.js:88-96) | identique : champ · « Heute » · catalogue · Wörterbuch | A5 : on parle d'abord (Wortlaut 325) | rien ne bouge ; ancres conservées |
| Entscheidungen | 1 filtres :684 · 2 « Unvollständig gezählt » :714 · 3 cartes 330 px, 5 boutons égaux, tableau encadré :290 · 4 « Vollzugriff » :760 | 1 filtres + tri (Frist / Schwere / Baustelle) · 2 ligne « Unvollständig » en 12 px · 3 carte-ligne premium 72 px (deux rangées, point de gravité, pas de colonnes au cordeau : richten-auge-des-inhabers §a_rejeter 5), un or, quatre gestes à l'encre visibles ; clic = dépliage sur place (ursache, « Fertig, wenn », Betroffene Schichten, Dossier öffnen) · 4 « nicht gemessen » replié en fin (P17) · 5 « Vollzugriff » | A6 : 6 300 px ; hauteur fixe + défilement intérieur (457) | tous les gestes et informations dans la ligne dépliée ; ancres `entscheidung.*` ; filtre « Meine » pour QM (GfCockpit.jsx:1226) |

## §5 Le guidage

- **Prochain pas** : `entscheidungenFuer` (entscheidungen.js:1313) trié par `entscheidungRang` (:1066 ; Abfahrt < 24 h = 900, Impakt sicherheit 300 / geld 200 / termin 100, Verzug, Schwere :979-985) puis par le Schwerpunkt (kompass.js:148). Cible = `zielFuer(regel, profil)` (:1306) : `schicht_unbestaetigt` → `unbest`, `einweisung_fehlt` → `plan`, `material_nicht_bereit` → `material`, `unterkunft_fehlt` → `unterkunft`, `nachweis_laeuft_ab` → `dokumente` (VORSCHAU_ZIEL_JE_PROFIL :198), `abwesenheit_offen` → `abwesenheiten`.
- **Gestes que la cloche sait déjà faire** (src/modules/notifications/logic.js:374-420, `aktionenFuer`) : « Öffnen » (repli), « Zur Kenntnis genommen » (kritisch, toujours en tête), « Erinnerung », antworten (477 : seulement une question avec auteur) ; `nurAnsicht` désarme tout sauf « Öffnen » (« sans handler, pas de bouton », n°302). Ils apparaissent À L'IDENTIQUE dans la carte « Nächster Schritt », les portes et la bande « Josan denkt mit » (P3/P10), sans nouveau chemin de droits.
- **Compteurs** : pastille du menu = `zaehlerFuerMenue` (entscheidungen.js:1349 ; lib/menue.js:21) ; « N Punkte warten » = `dispoErledigen` ; J = `kompass.aufgaben.length` ; cloche = non-lus. Un seul objet cité partout (P1, gardée) ; la scène cite celui-là.
- **Enchaînements** : `schicht_unbestaetigt` → Kommunikation › Bestätigungen (« Erinnern ») → retour Lage, ligne « in Arbeit » (mise à jour optimiste : angle mort des juges) ; `einweisung_fehlt` → Wochenplan › Kasten ; `nachweis_laeuft_ab` → Personal › Dokumente → Wochenplan ; `material_nicht_bereit` → Material → Kasten › Material (`wochenplan.material`, App.jsx:11001).
- **« Was heute zählt »** (mesuré) : les trois premiers faits de `entscheidungenFuer` dans l'ordre du Kompass (texte de la règle, Baustelle · Tag · Person, Frist ou « Keine Frist bekannt ») ; « Zuletzt im Ressort » = les trois derniers Aufschübe / Übernahmen (entscheidungen.js:1392, aufschub.js). File non lue : « Die Warteschlange wurde nicht gelesen. » (Lage.jsx:255).

## §6 Chemins mesurés

| tâche | aujourd'hui | proposé |
|---|---|---|
| Rappeler Timon non confirmé | porte « Bestätigungen nachfassen » (1) › Bestätigungen, 2 671 px, chercher › « Erinnern » (2) › confirmer (3) (richten-nutzer-vor-ort §a_garder 2) | carte « Nächster Schritt » [Erinnern] (1) › Übernehmen (2) |
| « Wer kann morgen ? » à Josan | menu › Josan-Assistent (1) › Fragen (2) ; ou « G puis A » | identique (≤ 2) ; au Wochenplan le champ descend dans la bande du bas (556) : 0 |
| GF : trancher un fait rouge | menu › Entscheidungen (1) › défiler › Übernehmen (2) › feuille (3) | carte « Nächster Schritt » [Übernehmen] (1) › feuille (2) ; filtre « Kritisch » en tête |

**Barre du pouce** (≤ 820 px, ENTSCHEIDUNGEN.md §1.6, « 4 + Mehr ») : `einsatzleiter` : Lage · Wochenplan · Cockpit (métier, roles.js:621) · Mitteilungen · Mehr ; `chefin` : Lage · Zahlen-Cockpit · Entscheidungen · Mitteilungen · Mehr. Jamais recalculée sous le pouce ; le J au-dessus de la barre.

## §7 Ce qui ne doit pas bouger, et questions

- Wortlaut 557 (accueil chaleureux, Kompass replié), 556 (Josan jamais en tête, banc wortlaut-556-josan-nie-oben), 384 (la Lage est l'arrivée), 03.11 « la page doit défiler directement » (Assistent), n°60, droits intouchables (`entscheidungen` reste à master/chefin) ; bancs r3638-startseite-warm, hotfix-0211-empfang-fuer-alle, design-0311/lage-real.
- Rejets à ne pas reproposer : bande repliée au scroll (P21), « ··· » (P3/P11), tableur (P11), balayage (P13), « Tag abschließen » qui écrit (P6), « Team online » en popover (P18).
- **Questions** (une image, une question) : (1) Lage avec la carte « Nächster Schritt » entre la salutation et « Heute im Einsatz » — « Die Einladung zu den Benachrichtigungen rutscht unter Deine Aufgaben : einverstanden ? » (2) Entscheidungen en cartes-lignes de 72 px, un or, quatre liens — « So, oder die Karten von heute ? »

---

# RESSORT « DISPOSITION » (zentralen.js:64-74)

Satz : « Wochenplan, Übersicht, Bilanz, Baustellen-Postfach, Datencenter und Notation. » — eigner `einsatzleiter`. Tuiles aujourd'hui (ordre du code = ordre de la bande, d-cockpit.png) : Wochenplan › Wochen-Übersicht › Wochenbilanz › Baustellen-Postfach › Datencenter › Notation & Stellungnahme › Cockpit. Menu (NAVG App.jsx:3444, 3453) : STEUERUNG « Cockpit » ; PLANUNG « Wochenplan », « Wochen-Übersicht », « Wochenbilanz », « Baustellen-Postfach », « Datencenter », « Notation & Stellungnahme ».

## §1 Qui travaille ici et quand

| Profil | Droits | Écriture | Rythme | Ce qu'il attend |
|---|---|---|---|---|
| Einsatzleitung | `cockpit` en tête, puis STATS_BASE (`plan`, `quartal`, `bilanz`, `postfach`, `datencenter`…), `notation` (roles.js:279) | plan : DISPO_PLAN_SCHREIBT (roles.js:922) ; Ist-Zeiten : `sonder.ist_bestaetigen` (App.jsx:6422) ; Wochen-Abschluss (:6398) ; Bilanz sans 04 AUTO · KRAFTSTOFF (roles.js:971) | JOUR : départs (Cockpit), Ist-Zeiten du soir ; SEMAINE : planifier KW+1, copier, Bilanz du vendredi ; MOIS : Wochen-Übersicht, Archiv, Abschluss | « Ma grille, tout de suite » (758 : « la fenêtre wochenplan est le centre de l'application ») |
| Geschäftsführung | tout (roles.js:223) ; Bilanz 01-09 (:969) ; Schuldfrage (StellungnahmeBereich.jsx:355) | idem + « Schuldfrage entscheiden » | SEMAINE / MOIS : Bilanz, Trend, Notation | les chiffres de la semaine et le critique |
| Teamleiter | lit `plan`, n'écrit plus (roles.js:922, ordre du 24.10) | « Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt » (App.jsx:11165) | — | hors groupe ; non-régression du bandeau |

Écran de métier déclaré : `cockpit` (roles.js:621) ; première tuile de la bande : « Wochenplan » (zentralen.js:67), « Cockpit » dernière (:73). Question n°1 (§7).

## §2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › Bereich › geste | source | AUJOURD'HUI à cet endroit | clics |
|---|---|---|---|---|---|---|
| D1 | matin | départs du jour, non confirmés | Cockpit › anneau « x/y bestätigt » › « HEUTE IM EINSATZ » › « Woche öffnen → » | `heute`, `confN/confGesamt` (App.jsx:6344-6348) | en-tête, 8 Kpi (« Einsätze heute », « Schichten Woche », « Netto-h Woche », « Offene Anträge », « Neue Mitteilungen », « Unbestätigt », « Kritisch », « Warnungen » :6351-6360), puis « HEUTE IM EINSATZ » :6363 | 2 ; la Lage porte déjà « Heute im Einsatz » (A2) |
| D2 | matin | conflits (ArbZG, Nachweise, Problem-Status) | Cockpit › « WARNUNGEN & KONFLIKTE » › « N offene Anträge ansehen → », « N neue Mitteilungen lesen → » | `warns` (:6303-6318 : « mehr als 10 Stunden », « weniger als 11 Stunden Ruhe », « Schicht auf Problem-Status … Ursache klären »), `ziel:{view:"plan"}` | 2e section :6379 | 2 + défilement |
| D3 | soir | confirmer / refuser les Ist-Zeiten | Cockpit › « IST-ZEITEN BESTÄTIGEN (N) » › « bestätigen ✓ » / « ablehnen » (« Grund (Pflicht) ») | `istOffen`, `sonder.ist_bestaetigen` (:6422) ; « fließen in den Lohn dieses Monats » (:6439) | 4e section (:6422-6451) ; d-cockpit.png : la 1re section commence à y = 780/900 | 2 + 2 écrans |
| D4 | jeudi-vendredi | planifier KW+1 : Baustelle, Kasten (Uhrzeit, Kunde, A-Nummer, Treffpunkt, personnes, Funktion), dupliquer | Wochenplan › « + Baustelle » › grille (une Baustelle = une ligne, Früh/Spät/Nacht) › Kasten › « Duplizieren » (`wochenplan.duplizieren-*`) | `week.blocks`, `zeilenOrdnen` (src/lib/wochenplanZeilen.js:1-14), `schichtVollstaendig.js:1-14` (13 codes, rouge foncé 374) | WERKZEUG › HINWEIS › DISPO › SUCHE › PLAN (dispoReihenfolge.js:54-65, détail §4) ; grille à ≈ 2 137 px (esquisse, df-plan) | 2 ou « G puis W » (tasten.js:23), + 2,4 écrans |
| D5 | semaine | remplacer un absent, combler un poste | Wochenplan › Planungsassistent (replié, 490) › « Übernehmen » ; Kasten › ErsatzKette (`kette.fenster`) ; PlanKonflikte (« JAMAIS un choix par défaut muet ») | PlanungsPanel (App.jsx:11322-11336), :12228, :12176 | assistant au-dessus de la grille ; Konflikte, ErsatzKette, SchichtDetail (:12253) sous elle | 2 + ouverture |
| D6 | semaine | envoyer / imprimer | Wochenplan › « Drucken », « Plan als PDF », « Excel (Baukasten) » ; PlanSendenKnopf (planSenden.js) | — | barre :11146-11148, cinq boutons de même taille | 2 |
| D7 | vendredi | ce que la semaine a donné, ce qui manque | Wochenbilanz › « 01 WOCHENÜBERSICHT » (« Baustellen-Tage », « Schichten », « Netto-Stunden », « Mitarbeiter », « Erfolgreich », « Kritisch », « ohne LN », « Doppel (Gemeldet) », « Abgelehnt (nicht gezählt) ») … « 07 OHNE LEISTUNGSNACHWEIS (LN) », « 08 OHNE RECHNUNGSFREIGABE (RE) », « 09 DOPPELSCHICHTEN » | `Bilanz` App.jsx:12334 ; BILANZ_SECS (roles.js:966-971) | neuf sections 01-09 (:12356-12399) ; aucun geste ; d-bilanz.png : 02 à y = 760 | 2 |
| D8 | mois | plusieurs semaines, créer la suivante, archive | Wochen-Übersicht › « Mitarbeiter suchen … » › matrice Mitarbeiter × KW (clic « KW45 » ouvre le plan) › « ＋ KW » › « … +12 » › « Archiv (N) » (> 8 semaines) › « Σ h », « Σ Schichten » | QuartalView App.jsx:12680 ; `openWeek` → `plan` (:5731) | barre :12726-12730, matrice :12731-12748 ; « Bestätigung zurücknehmen » semaine :12819-12822, jour :12914-12917 | 2 |
| D9 | jour | tout le dossier d'UNE Baustelle : LN, Rechnung, Tankbelege, Material, Fotos, Ereignisse, équipe | Baustellen-Postfach › « Suche » › « Baustelle » › KW (« Vorige / Nächste Woche dieser Baustelle », « Diese KW ») › carte (chip « LN & RE komplett » / « offen », « Postfach herunterladen (N) », « Akte », « Checkliste », « Kontrolle vorbereiten ») › « DOKUMENT HINZUFÜGEN » (« LN hochladen », « LN aus dem Datencenter importieren ») | `postfachStueckeBauen` (BaustellenPostfach.jsx:783) ; lecture des mêmes données (:1-12) | racine :1193 ; sélecteur :1196-1225 ; Akte :1266, Checkliste :1269, Kontrolle :1272 ; onze sections :514-1613 (détail §4) ; incrusté sous la grille (App.jsx:12195) | 3 (choisir la Baustelle) ; depuis le Kasten : 1 |
| D10 | jour | retrouver, classer, lever une « Auffälligkeit » | Datencenter › « Dokumente · Dossiers · Zu klären » (blicke.js:39) › « Suchen … » › table « Kategorie · Dokument · Zuordnung » | `dokumenteSuchen` (DatencenterView.jsx:139) ; `dokument_auffaelligkeit` → `datencenter` (entscheidungen.js:840) | neuf blocs avant la table (:444-647, détail §4) ; d-datencenter.png : table hors du premier écran | 2 ou « G puis D » (tasten.js:25) |
| D11 | événement | Stellungnahme, réponse, (GF) Schuldfrage, notes | Notation & Stellungnahme › « STELLUNGNAHMEN » › « Erfassen » › carte › « Antwort erfassen », « Schuldfrage entscheiden », « Verschulden festgestellt » › « ERLEDIGT » › « NOTEN-ÜBERSICHT » › Bewertungsregeln | StellungnahmeBereich.jsx:1-11 ; monté App.jsx:6130 | tête :778-786 ; « Nur Lesen » :792 ; liste :803 ; gestes :340-392 ; ERLEDIGT :824 ; NOTEN :899-901 ; règles :192-244 | 2 |
| D12 | fin de semaine | marquer la semaine abgerechnet | Cockpit › « WOCHEN-ABSCHLUSS · KW » › « als abgerechnet markieren » / « abgerechnet zurücksetzen » (motif) | `abschluss` (App.jsx:6398-6421) | 3e section | 2 + défilement |

## §3 L'en-tête du Ressort (la scène)

**Tuiles proposées** (7, deux rangées 4 + 3 comme aujourd'hui), du jour vers le mois et de l'écriture vers la lecture :

| rang | tuile (mot du menu) | pourquoi | aujourd'hui |
|---|---|---|---|
| 1 | Wochenplan | D4-D6 : « le centre de l'application » (758) ; premier aussi dans le code | 1 |
| 2 | Cockpit | D1-D3, D12 : le matin et le soir du JOUR ; métier déclaré (roles.js:621) | 7 |
| 3 | Baustellen-Postfach | D9 : le dossier d'une Baustelle, tous les jours | 4 |
| 4 | Wochenbilanz | D7 : la lecture du vendredi | 3 |
| 5 | Wochen-Übersicht | D8 : le mois, l'archive, les semaines à créer | 2 |
| 6 | Datencenter | D10 : recherche ponctuelle (raccourci G puis D) | 5 |
| 7 | Notation & Stellungnahme | D11 : sur événement | 6 |

Hypothèse à trancher : si Wilfrid garde l'ordre du code, la seule remontée qui compte est Cockpit en 2 (§7, question 1). Aucun mot ne change ; les `unter` du code restent la phrase des tuiles.

| Kennzahl | mot | source mesurée |
|---|---|---|
| 1 | « N offen im Ressort » (la pastille « 21 », d-cockpit.png) | `zaehlerFuerMenue` sommé sur les vues du Ressort (entscheidungen.js:1349 ; menue.js:21) — règles à cible `plan` : `schicht_problem` (:238), `einweisung_fehlt` (:318) ; à cible `datencenter` : `dokument_auffaelligkeit` (:840) |
| 2 | « N Schichten unvollständig » | `schichtVollstaendig` sur la semaine ouverte (src/lib/schichtVollstaendig.js:1-14 ; pastille de l'en-tête de grille, lesen-wochenplan.md:2) |
| 3 | « x/y bestätigt » | la pastille de la barre d'outils `best.bilanz.gruen / withE.length` (App.jsx:11149) — UNE source ; l'anneau du Cockpit (:6348) et la jauge de la Lage (`ub`) donnent aujourd'hui trois chiffres pour un fait (esquisse : 1/5 · 20 % · 11/25) ; ils restent et citent la même valeur (P1) |

Satz : inchangé (zentralen.js:65). **Geste or** de la page : « Wochenplan öffnen · KW n » (`goto("plan", twi)`, comme :6351). Par écran : Wochenplan → « + Baustelle » (déjà `btn-dark` :11141 ; PROMPT-REPRISE :58) ; Cockpit → « bestätigen ✓ » du premier Ist-Zeit quand `istOffen.length > 0`, sinon « Woche öffnen → » ; Postfach → « LN hochladen » (:576) ; Wochenbilanz → « Leistungsnachweise einholen (N) » = la porte de 07 vers `ln` (navigation) ; Wochen-Übersicht → « ＋ KW » de la semaine suivante (:12737) ; Datencenter → « Zu klären (N) » ; Notation → « Erfassen » (:783) pour l'Einsatzleitung, « Schuldfrage entscheiden » (:355) pour la GF.

## §4 Sous l'en-tête, écran par écran

| écran | ordre AUJOURD'HUI | ordre PROPOSÉ | pourquoi | non-régression |
|---|---|---|---|---|
| Wochenplan | bureau WERKZEUG › HINWEIS › DISPO › SUCHE › PLAN (dispoReihenfolge.js:63) : barre :11140-11160 (« + Baustelle » btn-dark, « Woche kopieren → +7 Tage », « Drucken », « Plan als PDF », « Excel (Baukasten) », « ✓ x/y bestätigt · h », « + Woche ») › « Nur Lesen » :11163 › dépliants Kosten :11208, « Frage an Josan » :11214, « Planungsqualität » :11239, « Entfernungs-Matrix » :11288, « SAAT » :11315, Planungsassistent :11322 › recherche › grille :11950, feuilles :11960-12147, PlanKonflikte :12176, Postfach incrusté :12195, ErsatzKette :12228, SchichtDetail :12253 ; téléphone HINWEIS › WERKZEUG › DISPO › SUCHE › PLAN (:65, 502) | WERKZEUG (un seul or « + Baustelle » ; sombre « Woche kopieren » ; fantômes Drucken · PDF · Excel · + Woche ; la pastille cite la Kennzahl 3) › HINWEIS › rail « Analyse » 48 px, replié par défaut, mémorisé par appareil, portant les DISPO_FALTEN dans l'ordre du code (dispoReihenfolge.js:75-89) avec compteurs › SUCHE (401) › PLAN ≤ 620 px du haut (P22, gardée par les deux juges) ; « Frage an Josan » descend dans la bande « Josan denkt mit » en fin de page (556) ; téléphone inchangé (502) | D4 : grille à 2,4 écrans ; « Josan ne doit jamais être en début de page » violé (y 640-770, esquisse) | dépliants, commandes et champ Josan restent (poids et place seuls) ; ancres `wochenplan.*`, `plan-konflikte-tuer`, `kette.fenster` ; JOSAN_IN_DER_REIHE (dispoReihenfolge.js:102) inchangé |
| Cockpit | en-tête + Ring :6344-6348 › 8 Kpi :6351-6360 › « HEUTE IM EINSATZ » :6363 › « WARNUNGEN & KONFLIKTE » :6379 › « WOCHEN-ABSCHLUSS » :6398 › « IST-ZEITEN BESTÄTIGEN (N) » :6422 › « TREND » :6453 | en-tête (scène soudée) › « IST-ZEITEN BESTÄTIGEN (N) » en premier quand N > 0 (la section n'existe que si `istOffen.length > 0`) › « HEUTE IM EINSATZ » › « WARNUNGEN & KONFLIKTE » › 8 Kpi en tuiles basses 56 px › « WOCHEN-ABSCHLUSS » › « TREND » | D3 : le geste du soir est à deux écrans ; les Kpi sont des portes (`onOpen`), pas des tâches | rien de retiré ; Kpi gardent leurs `onOpen` ; « Woche öffnen → » reste ; l'anneau cite la Kennzahl 3 |
| Baustellen-Postfach | sélecteur :1196-1205 › KW :1210-1225 › carte du Kasten :1222-1291 › « DOKUMENT HINZUFÜGEN » :514 › « LEISTUNGSNACHWEISE & RECHNUNG » :1304 › « KRAFTSTOFF & TANKBELEGE » :1395 › « MATERIAL » :1429 › « MATERIAL AKTUELL VOR ORT (QR) » :1446 › « FOTOS » :1460 › « EREIGNISSE » :1531 › « KOMMUNIKATION » :1544 › « KLÄRUNGEN (LN ↔ EINSATZLEITUNG) » :1581 › « UNTERKUNFT » :1592 › « FAHRGEMEINSCHAFTEN » :1603 › Lohnsperren :1613 | sélecteur + KW inchangés › carte avec un or « LN hochladen » quand le chip dit « offen », « Akte · Checkliste · Kontrolle vorbereiten » à l'encre › « LEISTUNGSNACHWEISE & RECHNUNG » › « KLÄRUNGEN » (une question qui m'attend) › « DOKUMENT HINZUFÜGEN » › les sections de lecture dans l'ordre du code, repliées en une ligne quand vides (« Keine Tankbelege diesem Kasten zugeordnet. » :1425 reste lisible) | D9 : la section LN est loin du sélecteur (d-postfach.png : seul le Kasten visible) ; Wortlaut 620 (« la vue mobile est catastrophique ») | toutes les sections, mêmes titres, mêmes `secIkone` ; « LN entfernen » :1324, Papierkorb :1125-1137 restent |
| Wochenbilanz | 01 :12356 › 02 :12361 › 03 :12366 › 04 :12377 (pas einsatzleiter) › 05 :12378 › 06 :12393 › 07 :12397 › 08 :12398 › 09 :12399 ; aucun geste ; bornes min(70vh, 720px) (151) | 01 › 07 › 08 › 09 (ce qui MANQUE, chaque ligne avec « Postfach öffnen » = `go("postfach")`, geste existant) › 02 › 03 › 04 › 05 › 06 ; les numéros 01-09 restent, seul l'affichage change | D7 : « que manque-t-il ? » ; 07-08 sont les dernières sections (d-bilanz : 02 à y = 760) | neuf sections, mêmes titres, Kpi et droits (roles.js:966-971) ; aucune écriture |
| Wochen-Übersicht | barre :12726-12730 › matrice, « ＋ KW », « … +12 », « Σ h », « Σ Schichten » :12731-12748 | inchangé ; colonne de la KW courante voilée d'or 15 % (PROMPT-REPRISE :59) ; « ＋ KW » suivante = or | D8 : déjà une seule table | rien ne bouge ; « Bestätigung zurücknehmen » (:12819, :12914) garde son motif |
| Datencenter | tête (« Kategorien ordnen », « Papierkorb ») › Info :444 › Reiter › tuiles Neu · In Bearbeitung · Bearbeitet · Archiviert :475-484 › Mein Bereich · Ganzes Haus · Nur unerledigte :496-503 › recherche :513 › « Sortieren nach » :521 › « Text der Dateien lesen » :550 › « Reihenfolge der Kategorien » :556 › chips « Alle (N) » :579 › table :647 | tête › Reiter (« Zu klären (N) ») › recherche + portée sur une ligne › table « Kategorie · Dokument · Zuordnung » à hauteur fixe + défilement (457) › sous la table, repliés : tuiles d'état, tri, « Text der Dateien lesen », « Reihenfolge der Kategorien » ; les chips deviennent le filtre de la colonne « Kategorie » | D10 : table hors du premier écran ; la tâche est « trouver » | « Kategorien ordnen », « Papierkorb », « Info » et chaque réglage restent |
| Notation & Stellungnahme | « STELLUNGNAHMEN » :778-786 › « Nur Lesen » :792 › liste ouverte :803 › « ERLEDIGT » :824 › « NOTEN-ÜBERSICHT » :899 › Bewertungsregeln :192-244 | ordre inchangé ; par carte, un geste plein selon le profil (« Antwort erfassen » :349 / « Schuldfrage entscheiden » :355), les autres à l'encre ; « ERLEDIGT » replié ; notes et règles en bas (DSGVO §3.4) | D11 : l'ordre du code est déjà celui du travail | rien ne bouge ; « Verschulden festgestellt » garde sa Begründung (:390) |

## §5 Le guidage

- **Prochain pas du Ressort** : règles à cible plan / datencenter (`schicht_problem` :238 « Schicht auf Problem-Status — Ursache klären », `einweisung_fehlt` :318, `dokument_auffaelligkeit` :840), Warnungen du Cockpit (:6303-6318, `ziel:{view:"plan"}`), 13 codes de `schichtVollstaendig`. Le Kasten porte déjà son manque en rouge foncé (374) ; la carte « Nächster Schritt » mène à la CASE (`setPlanZiel({bi, weekTag})`, App.jsx:4747, 4842), pas à l'écran.
- **Compteurs et états** : pastille « unvollständig » de la grille ; « ✓ x/y bestätigt » (:11149) ; chips « LN & RE komplett » / « offen » (:1222) ; « N Schuldfrage(n) zu entscheiden » (:781) ; tuiles Neu / In Bearbeitung (:475-478) ; « Nur Lesen » (:11165, :792) dit pourquoi un geste manque.
- **Enchaînements** : Kasten → Postfach incrusté (:12195) → « LN hochladen » (:576) → Leistungsnachweise (règles `ln_*` :255-560) → Lohn-Monat (`lohn_ist_abweichung` :417, `monat_nicht_abschliessbar` :745) ; Ist-Zeiten bestätigt (:6439) → Lohn ; Antrag → Abwesenheiten (`abwesenheit_offen` :341) → Wochenplan (Planungsassistent « Ersetzen » :11329) ; Bilanz 07/08 → Postfach → LN ; Notation → Noten-Übersicht.
- **« Was heute zählt »** (mesuré) : « N Schichten unvollständig · KW n » ; « x/y bestätigt » (:11149) ; « N Ist-Zeiten zu bestätigen » (:6422) ; « N Warnungen & Konflikte » (:6360) ; les faits de la file à cible plan / datencenter. « Zuletzt im Ressort » : les trois derniers gestes du Verlauf sur plan / cockpit / postfach (lib/verlauf.js) — « nicht gemessen » si le Verlauf n'est pas lu.

## §6 Chemins mesurés

| tâche | aujourd'hui | proposé |
|---|---|---|
| Poser une Schicht dans KW+1 | Disposition › Wochenplan (2) › défiler 2 137 px › case (3) › Kasten | « G puis W » ou tuile (1) › case au premier écran (2) |
| Confirmer les Ist-Zeiten du jour | Disposition › Cockpit (2) › 2 écrans › « bestätigen ✓ » (3) › « Ja, bestätigen » (4) | carte « Nächster Schritt » [bestätigen ✓] (1) › « Ja, bestätigen » (2) ; ou Cockpit (1) › section en tête (2) |
| Déposer le LN d'une Baustelle | Disposition › Baustellen-Postfach (2) › Baustelle (3) › défiler › « LN hochladen » (4) | Bilanz 07 › « Postfach öffnen » (1) › or « LN hochladen » (2) ; depuis le Kasten : Postfach incrusté (1) › or (2) |

**Barre du pouce** `einsatzleiter` (≤ 820 px) : Lage · Wochenplan · Cockpit · Mitteilungen · Mehr. Panneaux de la Dispo AU-DESSUS du plan au téléphone, repliés (338, 344, 502 ; dispoReihenfolge.js:65), grille horizontale (348), cibles 44 px.

## §7 Ce qui ne doit pas bouger, et questions

- Wochenplan : 374/375 (une Baustelle = une ligne, trois Spuren, duplication 100 %, rouge foncé), 401 (recherche à côté de la grille), 402, 404, 411, 421-426 (« j aime bcp le wochen plan c est top c est chic »), 422 (les trois émojis du Wochenplan — Werkzeug, Auto, Warnung — gardés), 490 (Planungsassistent replié), 556 (banc wortlaut-556-josan-nie-oben), 338/344/348/474/502 (téléphone), 399/469 (miniatures de même taille), 489 (cockpit incurvé, figé) ; wochenplanPremium et kopfPremium débranchés le 05.11 ; bancs lesen-wochenplan.md:2, scripts/r363/wochenplan-schirm-bank.mjs (rien derrière un « ⋯ » au bureau).
- Wochenbilanz : scrollable et pleine largeur (151, breiteFein.js) ; BILANZ_SECS intouchable. Droits : DISPO_PLAN_SCHREIBT (roles.js:922), `sonder.ist_bestaetigen`, `chefin-schuldfrage` — rien ici ne change un droit.
- Rejets à ne pas reproposer : bande repliée au scroll (P21), « ··· », tableur, balayage, « Tag abschließen » qui écrit.
- **Questions** (une image, une question) : (1) scène Disposition avec Cockpit en 2e tuile — « Soll das Cockpit als zweite Kachel stehen (dein Morgen und dein Abend), oder bleibt die Reihenfolge von heute ? » (2) Wochenplan avec le rail « Analyse » replié, grille au premier écran, « Frage an Josan » en bas — « So ? » (3) Cockpit avec « IST-ZEITEN BESTÄTIGEN » en première section — « Zuerst das, was du heute Abend unterschreibst ? » (4) Wochenbilanz avec 07/08/09 sous 01 — « Was fehlt, direkt nach den Zahlen der Woche ? »
