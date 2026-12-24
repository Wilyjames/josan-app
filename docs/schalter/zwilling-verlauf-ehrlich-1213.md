# zwilling:verlauf_ehrlich_1213

**Clé** : `read_from["zwilling:verlauf_ehrlich_1213"] = "an"` (AUS par défaut). Z1, V394 (13.12.2026) — ligne 394 du concept :
« prévoir, détecter, optimiser dépendent de l'historique ». Clé **client** seulement (aucune migration, aucune porte serveur) :
fiche seule, pas d'entrée dans `ETAT-CIBLE.json` (réservé aux gardes lues par migration).

**AUS** (absente, ≠ « an », carte illisible) : rendu d'hier, à l'octet (prouvé par les bancs `*-verlauf-ehrlich-1213*`).

**AN** : quand l'historique ne suffit pas, l'app le **dit** en allemand, avec la base réelle, au lieu de prédire. Aucune
estimation inventée. Mots et seuils : `src/lib/zwilling/verlaufEhrlichText.js` (pur) ; clé : `src/lib/zwilling/verlaufEhrlich.js`.

**24.12.2026, ordre du Chef : aucun nombre minimal inventé.** Material, Wirtschaft, Projekte et Kraftstoff montrent leur prévision dès la
première valeur et disent sur combien elle repose (« Ø aus 1 ähnlicher Baustelle », « aus 3 gelaufenen Tagen », « Prognose … aus 2 bezahlten
LN », « Basis: 1 berechnete Woche »). Sans aucune valeur : pas de prévision, et l'écran le dit. Les seuils de ces quatre lignes, ci-dessous,
ne valent donc plus. Une exception, qui n'est pas de l'affichage : la couleur et la cloche de la Wirtschaft (« Prognose fällt auf … ») ne
suivent la prévision qu'à partir de 14 jours courus, comme avant.

| Endroit | Historique | Seuil (justifié dans le code) | AN, sous le seuil |
|---|---|---|---|
| Material · « Bedarf aus der Historie » (`material/bestandslage.js` `bedarfPrognose`, `mitBestand`) | Baustellen semblables passées | 3 Baustellen par article | pas de quantité ; « Noch zu wenig Verlauf: 1 ähnliche Baustelle – Prognose ab 3. » ; sans historique : « Noch kein Verlauf … » |
| Netz · « Einstellung testen » et « Steuerung des Netzes » (`lib/zwilling/reglerSimulation.js` `verlaufAbdeckung`, `tagesbericht/rejeuReglage.js` `rejeuAbdeckung`, `components/VerlaufAbdeckung.jsx`) | les 4 dernières semaines du Verlauf | 1 semaine couverte (2 jusqu'au 24.12.) | toujours « Verlauf: n von 4 Wochen (seit TT.MM.) » ; en dessous, l'avertissement ; « Simuliert: 2 von 4 Wochen nachgespielt » |
| Wirtschaft · colonne « Prognose » (`statistik/wirtschaft.js`, `WirtschaftCockpit.jsx`) | le rythme couru de la Baustelle | 14 jours | pas de Prognose ni de signal tiré d'elle ; « Noch zu wenig Verlauf: 3 Tage gelaufen – Prognose ab 14 Tagen. » |
| Projekte · Tracker et Nachtrag-Modell (`projekte/tracker.js`, `nachtragModell.js`, `alarmZentrale.js`, `TrackerLos.jsx`, `TrackerAlarm.jsx`) | LN payés datés | 3 LN | ni Reichweite, ni « Erschöpft voraussichtlich », ni NT-Bedarf ; le texte le dit ; plus de « Prognose gedeckt » sans prognose |
| Kraftstoff · « Kraftstoff-Prognose — laufende Woche » et puce « Anomalie » (écran Verlauf du legacy ; `kraftstoff/prognoseVerlauf.js`, 4 lignes de `src/legacy/App.jsx` MODIFIÉES, aucune ajoutée) | semaines déjà calculées (`state:fuelwk`) | 3 semaines | ni « Prognose Liter / Kosten » ni puce « Anomalie » ; « Noch zu wenig Verlauf: 1 berechnete Woche – Prognose ab 3. » |

Couverture du Netz : de max(`von`, première trace — `uhr.an_seit`, première étape, première proposition, premier geste) au
jour du rejeu, en semaines pleines. Les calculs du rejeu, `rejeuErgebnis` et l'`ergebnis` envoyé avec « Übernehmen » ne
changent pas : seule la phrase à l'écran change.

**Non concernés** (lus) : `lib/lnOptimierung.js` (règles de paie datées, aucun historique — et paie intouchable) ;
`ln/pruefscore.js` (compare LN, plan et Abschluss du même Zeitraum) ; `kraftstoff/wochenPrognose.js` (trajets du PLAN de la
semaine, aucune moyenne passée) ; `lib/bedarfsprognose.js` (plan contre capacité du jour).

**Reste (repérés, non traités ici)** : `lib/planungsVorschlaege.js` (« übliche Besetzung » d'UNE Baustelle : 1 semaine sur 1 =
« üblich » ; `basis.wochen` existe déjà) ; `projekte/projektPremium.js` `stundenStand` (projection linéaire, garde de temps
≥ 10 % seulement) ; les autres rejeux du Netz qui disent « vier Wochen » (`signalSchwelle.js`, `schrittSteuerung.js`,
`stufe3Vorschlag.js`, `signalKanal.js`) — les deux premiers s'affichent DANS les cartes qui portent déjà « Verlauf: n von 4 Wochen ».
