# A6-LEITUNG : Statistik, Teamleiter, direction, Einstellungen, recherche, exports et PDF (23.12.2026)

**Lot 1 : 9 défauts corrigés, 1 banc remis au vert.** Mesuré dans l'app montée (monde inventé, clés de production H96), 1440, base 3ad4ba9ac80. Corrections sans clé : ce sont des erreurs certaines d'affichage. Aucun montant, aucun droit, aucune donnée ne change.

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 1 | Tagesübersicht, « Trend — letzte 12 Wochen » | montrait des semaines futures | le 23.12., finit le 10.01.2027 | finit avec la semaine en cours, pour les heures et le Gewinn | FAIT |
| 2 | Monat & Statistik, « Ist h » | le Plan compté comme Ist sans le dire | 172:30, égal au Plan, mois pas fini | même valeur, avec « 16 von 23 erfasst » et une phrase sous le tableau (`a6/a6-monat-ist-1440.jpg`) | FAIT |
| 3 | Kosten & Erlöse | chaque Baustelle comptée une fois par semaine | « Baustellen in der Periode 27 » | 6 ; les 27 s'appellent « Wocheneinsätze » (`a6/a6-erloese-1440.jpg`) | FAIT |
| 4 | Koordination, bande « Steuerung » | deux sens sous le même mot | « Aufgaben überfällig 2 », puis « überfällig 0 » ; « 2 offen » à côté de « 12 offen » | « Überfällig in allen Abteilungen 2 », « Aufgaben dieser Abteilung 0 » (`a6/a6-steuerung-1440.jpg`) | FAIT |
| 5 | Kosten-Zuordnung | Gemeinkosten comptées comme décisions ouvertes, alors que les accepter ne change rien | 18 Vorschläge ; le Zwilling, même page : 6 | 6 et 6 ; les 12 autres dans « Bereits zugeordnet », « Gemeinkosten, keine Entscheidung nötig » (`a6/a6-zuordnung-1440.jpg`) | FAIT |
| 6 | Kosten-Zuordnung | mot du code à l'écran | « [material_ausgabe] » | « [Material-Ausgabe] » ; 13 sources ont leur mot | FAIT |
| 7 | Eskalationen & Radar | nom du pictogramme écrit en toutes lettres | « blitz Frist heute… », « info LV-Wächter… » | ⚡, ℹ | FAIT |
| 8 | Rentabilität, Pilotage et Alarme | montants sans période (le choix est loin plus bas) | « Baustellen-Pilotage » | « Baustellen-Pilotage · 2026 » | FAIT |
| 9 | Controlling, textes | « 1 geplante Tage », guillemets français, « Liste unten » alors qu'elle est en haut | vu à l'écran | corrigé | FAIT |
| 10 | Banc `diagnose-register-projektion-lecteurs` | 3 rouges sur 14 ; hors de la suite (liste `serveur-ausschluss`) | 3 rouges | 14 sur 14, UTC et Berlin. Banc périmé, pas un défaut de l'app. Il reste hors de la suite : c'est à COORD2 de l'y remettre | FAIT |

**Lot 2 : exports, recherche, Radar.**

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 11 | Rentabilität, écran, PDF, Excel, CSV | les colonnes ne donnaient pas les coûts | Gemeinkosten dans Kosten, dans aucune colonne | elles sont dans « Sonstige » : la somme des colonnes = Kosten, ligne par ligne et au total | FAIT |
| 12 | Rentabilität, PDF | un « ? » imprimé devant les montants (la flèche ▲▼) | « ? 1.000,00 € » | sans « ? » | FAIT |
| 13 | Toute l'app, pourcentages | milliers illisibles | « -1689508 % » | « -1.689.508 % » | FAIT |
| 14 | Recherche | une ville faisait sortir d'abord ses habitants, et le plafond de 50 pouvait cacher la Baustelle | la personne avant la Baustelle | nom, Baustelle, puis « wohnt dort oder startet dort » | FAIT |
| 15 | Koordination, Radar | « Verantwortlich » et « Auswirkung » vides ; une info dite « nicht gemessen » | mot sans valeur | « LN-Management », « Geld », « mehrere, siehe Liste », « Hinweis » (`a6/a6-lot2-radar-1440.jpg`) | FAIT |
| 16 | Koordination | « 18 LN offen » contre « LN fehlt 16 » | deux nombres, un mot | « 18 LN offen diese Woche » | FAIT |

**Lot 3 : Zahlen-Cockpit, Kosten & Erlöse, Wochenbilanz, Ziele, Überwachung.**

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 17 | Kosten & Erlöse | l'argent reçu appelé tantôt « Erlös », tantôt « Einnahmen » ; dans la Rentabilität, « Erlös » est le facturé | Erlös 0,00 € ici, Erlöse 3,00 € là | ici « Eingegangen (netto) », partout sur l'écran, dans le Bericht et le CSV (`a6/a6-lot3-eingegangen-1440.jpg`) | FAIT |
| 18 | Kosten & Erlöse | semaines rangées comme du texte | 30.11. après 28.12. | dans l'ordre du calendrier | FAIT |
| 19 | Wochenbilanz | 53 Schichten, 58 dans la Wochen-Übersicht et le Cockpit, sans explication | 1 « abgelehnt » nommé, 4 absents tus | « Abwesend (nicht gezählt) 4 » : 53 + 1 + 4 = 58 (`a6/a6-lot3-bilanz-1440.jpg`) | FAIT |
| 20 | Wochenbilanz, Zwilling | « Woche 23.12.–23.12.. » | faux et mal ponctué | « Momentaufnahme: 23.12. » | FAIT |
| 21 | Zahlen-Cockpit, Kompass | « Kein Verantwortlicher hinterlegt » 11 fois, alors que la règle le connaît | 11 | 1 (la règle n'en a pas) | FAIT |
| 22 | Zahlen-Cockpit, LV & Nachträge | « 1 Los im Alarm » et « knappstes Los P-9003 : 100 % Rest » | contradiction | « P-9002 : 14 % Rest (Position 01.01.0010) » | FAIT |
| 23 | Zahlen-Cockpit | « Marge -2440259,3% », « Netto-Stunden 10965 », « 3 Baustelle(n) », « Baustellen gesamt 22 » pour 6 Baustellen | illisible ou faux mot | « -2.440.259,3 % », « 10.965 », « 3 Baustellen », « Baustellen-Tage 22 » | FAIT |
| 24 | Ziele | la semaine partait du jour de l'échéance | « Woche 23.12.–27.12. » | « Woche 21.12.–27.12. » | FAIT |
| 25 | Überwachung | tâche terminée « Organisation noch nicht vorgeschlagen » | 23 fois | seulement sur les 12 ouvertes | FAIT |
| 26 | Stammdaten | « Sie können » alors que l'app dit « du » | Sie | Du | FAIT |

**Lot 4 : onglets de Kosten & Erlöse, Verlauf, Wirtschaft.**

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 27 | Kosten & Erlöse, Bericht et Zeit & Trend | heures du plan dites « geleistet », semaines à venir comprises | « Geleistet: 1882,5 Netto-Stunden » le 23.12. | « Netto-Stunden laut Plan: 1882,5 » et « Der Zeitraum läuft noch … » | FAIT |
| 28 | Kosten & Erlöse, Bericht | une Baustelle en perte donnée comme la meilleure ; une seule perte nommée sur six | « STÄRKSTE BAUSTELLE (-16,13 €) » | plus de « stärkste » s'il n'y a que des pertes ; « VERLUSTBAUSTELLEN: 6, am stärksten … » | FAIT |
| 29 | Kosten & Erlöse, Rentabilität | Selbstkosten calculés sans le Lohn quand il manque | « 100 SI : 1,03 €/h → 1,23 € » | « nicht berechenbar — Lohn fehlt », ou « Lohn fehlt für 60,0 Std. » | FAIT |
| 30 | Kosten & Erlöse, Überblick | Lohn 13.464,25 € en haut, 12.671,25 € dans les tableaux, sans explication | deux nombres | la phrase sous le tableau nomme la différence, 793,00 € (Mindestlohn-Aufstockung) | FAIT |
| 31 | Kosten & Erlöse | « -451522 % », date « 2026-12-23 » | brut | « -451.521,7 % », « 23.12.2026 » | FAIT |
| 32 | Verlauf, écran et CSV | le nom du serveur pour la Rolle | « administrator », « geschaeftsfuehrung » | « Administrator », « Geschäftsführung » | FAIT |
| 33 | Wirtschaft | un budget vide compté comme un budget de 0 € | « Budget 0,00 € », tout en rouge | « kein Budget im Projekt hinterlegt » | FAIT |
| 34 | Wirtschaft, Alarme | mots internes : « Regel 13 », « IDENTISCHER Kosten-Identität (…) » | illisible | phrases en clair | FAIT |
| 35 | Zahlen-Cockpit | « Baustellen-Tage » 22, 23 dans la Bilanz | un mot, deux comptes | « Baustellen-Tage mit LN-Pflicht » ; la Bilanz compte aussi le jour annulé (règle voulue, `woche.test.js`) | FAIT |

**Mesuré, sans défaut** : 390 en clair (direction, Teamleiter, Statistiker, Administrator, Projektmanager) et 1024 (Teamleiter, Statistiker, Einsatzleiter), douze écrans du bloc : aucun débordement ; 390 sombre (direction) : aucun texte illisible trouvé.

## Lot 5 : les exports ouverts pour de vrai (23.12.)
| Nr | Écran | Défaut | Cause | Correction | État |
|---|---|---|---|---|---|
| 36 | PDF Fuhrpark (Übergabe, 2 modèles) | « Łukasz » s'imprimait « Aukasz » | protection des lettres absente | les deux PDF passent par la règle de la maison | FAIT |
| 37 | Lohn : CSV, PDF, Excel, Gesamt, Verlauf | message vert « exportiert » pour un fichier vide | seul le DATEV disait le compte | « Die Datei ist leer: 0 von 17 freigegeben. » ou « teilweise — 14 von 17 freigegeben » ; le fichier ne change pas | FAIT |
| 38 | Rentabilität, PDF | « Im Minus 3 » au-dessus de 6 lignes négatives | les lignes sans Erlös ne sont pas jugées, le PDF ne le disait pas | sous-ligne « 3 ohne Erlös, nicht bewertbar » | FAIT |
| 39 | Toutes les tables PDF | montant coupé avant « € » dans une colonne étroite | espace ordinaire | espace insécable | FAIT |
| 40 | DATEV Buchungsstapel | « erloes, kraftstoff » dans le message ; fichier produit avec 0 écriture | clés internes ; aucun contrôle | les mots des réglages ; 0 écriture = pas de fichier, et la raison | FAIT |
| 41 | Finanzen, CSV Kosten/Erlöse | nombres « 1234.50 » | point décimal | virgule ; un nom qui commence par « = » n'est plus une formule | FAIT |
| 42 | CSV Unterkunft, Kraftstoff, Projektierung | un texte « =… » devenait une formule dans Excel | trois copies sans protection | la fonction commune | FAIT |
| 43 | Kraftstoff, CSV | « im_rahmen », « nicht_berechnet » | clé interne | les mots de l'écran | FAIT |
| 44 | Kraftstoff, CSV | prévision non calculée écrite 0 € | la règle de l'écran (« — ») manquait | case vide | FAIT |
| 45 | Kraftstoff, Buchhaltung | une lecture en panne disait « Wird geladen » pour toujours | erreur ignorée | la panne est dite, l'export dit pourquoi il est gris | FAIT |
| 46 | Dokumentation, PDF interne et Auftraggeber ; livre LN | « Leistungsnachweis fehlt » sur les lignes du jour, « fehlen 0 » dans le résumé | deux règles | « noch nicht fällig » jusqu'à l'échéance, lignes = compte | FAIT |
| 47 | Tous les Excel | 12 colonnes imprimées sur trois feuilles, sans en-tête | aucune mise en page | A4, une largeur, en-tête répété | FAIT |
| 48 | PDF, liste vide ; Verbandbuch | des « — » partout ; date « 2026-12-23 » | — | « Keine Einträge » ; « 23.12.2026 » | FAIT |
| 49 | Rentabilität | « Prognose » a deux sens | — | « Prognose bis Projektende » au Pilotage | FAIT |
| 50 | Recherche | aucune tolérance aux fautes | comportement neuf | clé `suche:tippfehler_1223`, **éteinte** ; mêmes droits, jamais sur un numéro | FAIT |
| 51 | Toutes les listes PDF longues | le total général revenait en bas de chaque page | réglage par défaut | une seule fois, à la fin | FAIT |
| 52 | Nachtrags-Antrag, PDF | la marque « ▶ » des positions demandées disparaissait | signe inconnu de la police | « » » et sa légende | FAIT |
| 53 | Nachtrags-Antrag, PDF | case de signature trop basse pour signer | ligne vide ordinaire | hauteur de signature | FAIT |

## Lot 7 : décisions de COORD4 et INFO-STANDARD (détail : `prets/A6-INFO-CONTROLLING.md`)
| Nr | Écran | Défaut | Correction | État |
|---|---|---|---|---|
| 54 | Kosten-Inventar, 1024 | colonnes « Ergebnis » et « Betrag » hors du cadre, choix sur trois lignes dans un bouton figé | tout tient de 390 à 1440 | FAIT |
| 55 | DATEV Buchungsstapel | dépenses sans compte dites seulement après ; aucun endroit pour donner un compte à un mot de la maison | phrase avant et après, liste, « Konto wählen » ; aucun compte inventé | FAIT |
| 56 | Lohn-Grundlage, papier | en portrait, colonnes de nombres coupées | paysage | FAIT |
| 57 | Lohn-Grundlage, CSV et DATEV | personnes non libérées pas dites | question avant, colonne « Freigegeben » dans la CSV | FAIT |
| 58 | Rentabilität, alarme | Schichten planifiées comptées « geleistet » | « geleistet oder geplant » | FAIT |
| 59 | Loupe | lecture tombée = « Nichts gefunden. » | la panne et le chargement sont dits | FAIT |
| 60 | Loupe | liste coupée à 50 sans un mot | dit | FAIT |

INFO-STANDARD : Rentabilität, Monat, Eingegangen, Kosten-Zuordnung et loupe, deux clés éteintes. Pas fait : la page Wirtschaft.

## MANQUE, trouvés et pas encore corrigés
| Écran | Défaut |
|---|---|


Lot 8 (détail : `prets/A6-LOT8-AUSGABEN.md`) : 11 trouvés, 10 corrigés.

Lot 9 (détail : `prets/A6-LOT9-RENTABILITAET-NOMS.md`) : les deux montants de la Rentabilität ont deux noms.

Lot 10 (détail : `prets/A6-LOT10-LN-TEXT-UEBERLAUF.md`) : fausse alerte du LN corrigée. Papier Lohn-Grundlage : relu, la file ne s'imprime plus (réglé par un lot de A5).

Lot 11 (détail : `prets/A6-LOT11-JEDER-KNOPF.md`) : Material, Unterkunft, QM bouton par bouton ; 2 trouvés, 2 corrigés.

Lot 12 : tête du LN avec toutes ses Baustellen, clé éteinte (`prets/A6-LOT12-LN-KOPF.md`). Lot 13 : page Wirtschaft (`prets/A6-LOT13-WIRTSCHAFT.md`).

Lot 14 : remplir et enregistrer (`prets/A6-LOT14-SPEICHERN.md`) ; 4 trouvés, 4 corrigés, 2 transmis.

Lot 15 : téléphone, Material, Unterkunft et QM (`prets/A6-LOT15-TELEFON.md`) ; 8 trouvés, 8 corrigés, 1 transmis.

Vitesse mesurée, rien à corriger chez moi (`prets/A6-TEMPO.md`).

Total : 93 trouvés, 93 réglés, dont 1 par A5.

LN d'octobre qui mélangent deux Baustellen : script de séparation et retour écrits et essayés, remis à COORD2, pas joués (`prets/A6-LN-AKTE-TRENNEN.md`).

## Pour d'autres fenêtres
- **MA-TELEFON** : la recherche du Mitarbeiter ne trouve ni « Lohn », ni « Urlaub », ni « Einstellungen » ; une Baustelle y donne une longue liste de Schichten répétées.
- **SRV1** : dans l'app montée, l'Einsatzleiter reçoit un refus 403 sur `tagesbericht_vertretungsplan` en ouvrant ses écrans ; la direction reçoit un 400 sur `app_state?select=version`. À vérifier sur l'essai : le banc peut y être pour quelque chose.
- **Fenêtres S** : le bandeau Josan dit « Hier ist nichts zu entscheiden » pendant que la Lage en compte 3 à 11.

- **P7-LOHN** : `n91-euro-in-den-texten` est rouge sur la tête : `src/modules/lohn/bueroNachweisPdf.js:46` compose « € » à la main.

- **Wochenplan** : une saisie de la semaine tombée sur une panne 5xx se perd au rechargement, même avec `fix:plan_funkloch_1223`.
- **Disposition** : App.jsx 14400 et 14603 disent « gesendet » avant la réponse du serveur.

- **Fenêtres S** : la Lage du QM dit « Nichtkonformität », l'écran du QM dit « Abweichung ».

- **A5** : `fichenMitNamen` relit toute la liste du personnel à chaque appel (`prets/A6-TEMPO.md`).

## Pas vérifié
Team & Rollen avec de vrais comptes : pas de compte réel chez nous.

## Pas encore regardé
Un vrai téléphone, un vrai réseau. Kaution, Schlüssel, fichiers joints, Ausgabe de matériel.


## Prüfassistent (ordre COORD4 de 12:05Z) · sha 81b290ef3f8
FAIT : source unique, gestes, phrases, 4 profils (détail : `prets/A6-PRUEFASSISTENT.md`). 12 défauts trouvés, 12 corrigés.
MANQUE : bande « Zwilling · Lohn : 0 Punkte warten » contre 204 ouverts (zwillingRegler) ; statuts de Fahrgemeinschaft du banc `woche.mjs`.

## Lohn (24.12.2026)
Détail : `inventaire/P7-LOHN.md`, `prets/A6-LOHN-1.md`, `prets/A6-CLES-PAIE-1223.md`.
FAIT : recherche des fiches rapide, contrat changé en plein mois, échéance d'un Vorschuss, bloc muet et longue page de « Stundenlöhne », Nachweis coupé à mi-hauteur, somme des Personalkosten, dix clés de paie comparées.
FAIT aussi (`prets/A6-GESTES-1224.md`) : Kaution, Schlüssel, Protokoll, Ausgabe de matériel, « Entscheidung festhalten » : cinq défauts trouvés, cinq corrigés.
FAIT aussi : double clic et réponse perdue sur l'argent et les pièces ; deux défauts de plus, corrigés (Verlust, Rückgabe).
FAIT aussi (`prets/A6-TELEFON-1224.md`) : lot « platz » d'A4 relu à 360 ; Verwaltung et Lohn regardés à 360 et 390.
FAIT aussi : les quatre points du téléphone, sans clé (Stammdaten 7,4 écrans, Lohn-Monat en cartes, explications en bas, PSA).
FAIT aussi : tableaux de Lohn (automatisch), Dokumente et Stundenlöhne en cartes au téléphone (`c4/h98-tabellen-telefon-1224`).
FAIT aussi : migration 20261223550001 (pas posée) ; Freigabe fermée quand une lecture tombe ; Schaden, Lohnabzug, Tankbeleg et Leistungsnachweis cliqués, justes.
FAIT aussi : `lohn:vertrag_ab_datum_1223` et `lohn:vorschuss_neue_faelligkeit_1223` rejouées sur 300 mois chacune, justes ; congés lus au contrat de l'an prochain, corrigé sous `urlaub:vertrag_am_1224` éteinte ; montant changé pendant « Lohn freigeben? » dit avant le Ja.
FAIT aussi (`prets/A6-RELECTURE-Z4-1224.md`) : Z4 relu, faux seul, corrigé ; motif sous 8 heures dans Zeiterfassung ; tête d'A5 bonne ; congés justes côté bureau.
FAIT aussi : 300 mois sur la tête commune, 0 centime d'écart ; « Jahreswechsel buchen » juste avec `urlaub:vertrag_am_1224`.
FAIT aussi (`prets/A6-KRANK-SCHICHT-1224.md`) : règlement en groupe de Z4 cliqué, juste ; Krank et Schicht le même jour, une réponse, un salaire (clé éteinte) ; phrase fausse « abgeschlossener Monat ».
RESTE : relecture de Z4 sur Krank et Schicht ; relire LOTS-RESTES (« Akzeptieren » d'un LN refusé) ; un vrai téléphone.
