# Les neuf moteurs : le calcul à part contre ce que Wily montre (25.12.2026)

Ordre du Chef : « Il faut optimiser tous les 9 moteurs, ultra performants, ultra précis, juste. » Chaque fenêtre ajoute sa partie ; tous les cas sont inventés.

## ZWILLING-SMART-3 : Absicherung, Mehrkosten, Autopilot, Erfahrung · c4/zwilling-smart-3b-1224 à 5100330018e

L'attendu est calculé dans l'essai, sans importer le moteur (`src/__tests__/motoren-1225/`, `TABELLE=1` rend ces lignes). « Montré » = la phrase ou le nombre que le moteur donne à la page ; l'app montée n'a pas été rejouée pour ces cas.

| Moteur | Cas nommés | Au hasard | Fautes trouvées et réparées | Temps mesuré ici | Téléphone (× 4, calculé, pas mesuré) |
|---|---|---|---|---|---|
| Mehrkosten | 28 justes | | deux Schichten qui se touchent sur le même chantier payaient deux trajets | 23 ms pour 400 Schichten | 92 ms |
| Absicherung | 24 justes, et le véhicule à l'atelier | 200 semaines, recherche complète : identiques | 1. chaque chantier recevait la perte entière de la personne, pas la sienne ; 2. deux chantiers le même jour passaient pour un repos manqué : la perte n'était pas dite | 0,2 à 0,5 s pour 60 pannes, 4 à 9 ms par panne | 16 à 35 ms par panne ; le tout 1 à 2 s, par tranches, l'écran reste libre |
| Autopilot | 23 justes | 300 | 1. « selbst gemacht » comptait aussi ce qu'une personne avait accepté ; 2. un geste repris était tu ; 3. les semaines écrites n'étaient pas exactement celles comptées | 132 à 220 ms pour 5 000 pas (avant : 886 ms) | 0,5 à 0,9 s à 5 000 pas : au-dessus de 500 ms ; à 1 000 pas, la limite de la lecture, environ 0,2 s |
| Erfahrung | 24 justes, base entière | | « in der Mitte nach … Tagen » : valeur du haut quand le nombre de cas est pair. Migration 20261224021300 | 85 à 90 ms pour 20 000 cas | la base calcule |

**Règle partagée (JUMEAU-3, à savoir pour Ziel, Machbarkeit, Empfehlung)** : `src/modules/v2/personal/ruhe1225.js`. Deux services qui commencent le même jour sans se chevaucher sont une journée coupée, permise jusqu'à 10 h de travail ; c'est la règle que la porte écrite du plan suit déjà (lib/arbzg.js). Le juge commun `v2/personal/motor.js` la suit maintenant.

**Règles de la maison respectées, à ne pas prendre pour des fautes** : une absence compte au début de la Schicht ; un collègue garde sa fonction dans l'équipe ; la Pause est de 30 min au-dessus de 6 h, 45 au-dessus de 9 h, 60 à partir de 10 h.

Chaque « FAUX avant » a été rejoué sur l'ancien code : rouge ; sur le nouveau : vert.

### Dans l'app montée, 1440 et 390 (`scripts/motoren-1225/schirm.mjs`, base inventée ; clic réel, première image peinte, cinq fois ; 390 avec CPU ×4)

| Moteur | Cas | Attendu | Montré | Juste ou faux | Temps le plus long 1440 / 390 | Réparé par |
|---|---|---|---|---|---|---|
| Autopilot | 10 gestes : seul, après un Ja, choisi, raté, repris, 27 et 28 jours | 5 selbst, 3 nach einem Ja, 1 nicht gelungen, 1 zurückgenommen | pareil | juste | 83 / 401 ms | |
| Mehrkosten | 4 trajets, une Baustelle qui n'est que dans le plan | 62,83 €, 374 km | pareil | FAUX avant : « 37,97 €, 2 Fahrten ohne Entfernung » ; maintenant juste | 64 / 338 ms | SMART-3 (`direkt/teile/kosten.js`) |
| Absicherung | ce qui était déjà offen, dès maintenant | 15 Std. | pareil | FAUX avant : 240 Std. (heures passées et faites comprises) ; maintenant juste | 48 / 154 ms | SMART-3 (page, `seite/teile/b9-sim.js`) |
| Absicherung | part couverte de la semaine | 345 von 457,5 = 75,4 % | pareil | FAUX avant : 41 % ; maintenant juste | | SMART-3 (même fichier) |
| Erfahrung | réponses comptées dans la base | 1.513, dont 2 Absagen | pareil | juste | 84 / 311 ms | |

Les cinq autres, temps seulement (1440 / 390) : Vom Ziel zum Plan 93 / 388, Machbarkeit 72 / 260, Auswirkungen 117 / 408, Planempfehlung 76 / 368, Fristenvorschau 77 / 308 ms. Limites : 200 et 500.
**À lire avec prudence** : c'est le temps jusqu'à la première image, une fois la ville chargée ; la page peut encore y dire « wird gerechnet ». Le temps jusqu'au résultat, au premier clic, n'est pas dans ce tableau. JUMEAU-3 l'a mesuré pour l'Absicherung : 2,26 s avant, 0,95 s maintenant au bureau, 0,63 s au téléphone. Le but (0,2 et 0,5) n'est donc pas atteint pour l'Absicherung.
Les cas de SMART-3 rejoués sur le code de JUMEAU-3 (3212f796fe6) : 1 456 verts, 0 rouge (essais, pas l'écran).
La page réparée a été jouée dans une construction d'essai : la page en ligne doit être bâtie à neuf avec `b9-sim.js`.

**Pas fait** : le nombre « Entscheidungen gespeichert » n'est vérifié que dans la page, pas compté dans la base ; tous les cas nommés un par un dans l'app montée (seulement ceux du tableau ci-dessus) ; un vrai téléphone (CPU ×4 imité) ; « Mehrkosten » ne retire pas le trajet que la personne aurait fait ailleurs ce jour-là (aucune règle n'existe).

| Moteur | Cas | Attendu | Montré | Juste ou faux | Réparé par |
|---|---|---|---|---|---|
| Absicherung | niemand springt ein | a: 7.5 Std. · Süd 7.5 Std. | a: 7.5 Std. · Süd 7.5 Std. | juste |  |
| Absicherung | jemand ist frei | nichts | nichts | juste |  |
| Absicherung | frei, aber falsche Funktion | a: 7.5 Std. · Süd 7.5 Std. | a: 7.5 Std. · Süd 7.5 Std. | juste |  |
| Absicherung | zwei im Team: einer fehlt, das ganze Team steht | a: 15 Std., s: 15 Std. · Süd 15 Std. | a: 15 Std., s: 15 Std. · Süd 15 Std. | juste |  |
| Absicherung | Nacht über Mitternacht | a: 7.5 Std. · Süd 7.5 Std. | a: 7.5 Std. · Süd 7.5 Std. | juste |  |
| Absicherung | Ersatz hat zu wenig Ruhe nach der Nacht | a: 7.5 Std., b: 7.5 Std. · Nord 7.5 Std., Süd 7.5 Std. | a: 7.5 Std., b: 7.5 Std. · Nord 7.5 Std., Süd 7.5 Std. | juste |  |
| Absicherung | genau 11 Std. Ruhe reichen | nichts | nichts | juste |  |
| Absicherung | eine Minute unter 11 Std. | a: 7.516666666666667 Std., b: 7.5 Std. · Nord 7.5 Std., Süd 7.516666666666667 Std. | a: 7.516666666666667 Std., b: 7.5 Std. · Nord 7.5 Std., Süd 7.516666666666667 Std. | juste |  |
| Absicherung | Feiertag 25.12. | a: 7.5 Std. · Süd 7.5 Std. | a: 7.5 Std. · Süd 7.5 Std. | juste |  |
| Absicherung | Ersatz ist nur einen Teil der Woche weg | a: 7.5 Std. · Süd 7.5 Std. | a: 7.5 Std. · Süd 7.5 Std. | juste |  |
| Absicherung | Abwesenheit endet um 07:00, Schicht beginnt um 07:00 | nichts | nichts | juste |  |
| Absicherung | zwei Baustellen am selben Tag | a: 8 Std. · Nord 4 Std., Süd 4 Std. | a: 8 Std. · Nord 4 Std., Süd 4 Std. | FAUX avant : nur die erste Schicht (4 Std.) ; maintenant juste | SMART-3 |
| Absicherung | zwei Baustellen, zwei Tage: jede nur mit ihren Stunden | a: 19.5 Std., s: 12 Std. · Nord 12 Std., Süd 7.5 Std. | a: 19.5 Std., s: 12 Std. · Nord 12 Std., Süd 7.5 Std. | FAUX avant : beide Baustellen je 19.5 Std. ; maintenant juste | SMART-3 |
| Absicherung | ein Ersatz für zwei gleichzeitige Lücken gibt es nicht | nichts | nichts | juste |  |
| Absicherung | ein Ersatz darf am selben Tag nur bis 10 Std.: die größere Schicht | a: 4 Std. · Süd 4 Std. | a: 4 Std. · Süd 4 Std. | juste |  |
| Absicherung | geteilter Tag, zusammen 8 Std.: ein Ersatz hält beide | nichts | nichts | juste |  |
| Absicherung | wer zwei Funktionen hat, hilft bei beiden | nichts | nichts | juste |  |
| Absicherung | leere Woche | nichts | nichts | juste |  |
| Absicherung | KW 53 auf KW 1 | a: 15 Std. · Süd 15 Std. | a: 15 Std. · Süd 15 Std. | juste |  |
| Absicherung | die Schicht läuft schon: sie zählt nicht mehr | a: 7.5 Std. · Süd 7.5 Std. | a: 7.5 Std. · Süd 7.5 Std. | juste |  |
| Absicherung | gestern vorbei | nichts | nichts | juste |  |
| Absicherung | Schicht von zehn Stunden: 60 Minuten Pause | a: 9 Std. · Süd 9 Std. | a: 9 Std. · Süd 9 Std. | juste |  |
| Absicherung | Schicht von sechs Stunden: keine Pause | a: 6 Std. · Süd 6 Std. | a: 6 Std. · Süd 6 Std. | juste |  |
| Absicherung | Nacht der Zeitumstellung: sieben Stunden | a: 6.5 Std. · Süd 6.5 Std. | a: 6.5 Std. · Süd 6.5 Std. | juste |  |
| Autopilot | leer | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | juste |  |
| Autopilot | einer allein | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | juste |  |
| Autopilot | einer nach einem Ja | In 28 Tagen hat der Zwilling nichts selbst gemacht, 1 Schritt nach einem Ja. | In 28 Tagen hat der Zwilling nichts selbst gemacht, 1 Schritt nach einem Ja. | FAUX avant : tout compté « selbst gemacht » ; maintenant juste | SMART-3 |
| Autopilot | aus einem Vorschlag gewählt | In 28 Tagen hat der Zwilling nichts selbst gemacht, 1 Schritt nach einem Ja. | In 28 Tagen hat der Zwilling nichts selbst gemacht, 1 Schritt nach einem Ja. | FAUX avant : tout compté « selbst gemacht » ; maintenant juste | SMART-3 |
| Autopilot | allein und nach Ja | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht, 2 nach einem Ja. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht, 2 nach einem Ja. | FAUX avant : tout compté « selbst gemacht » ; maintenant juste | SMART-3 |
| Autopilot | nicht gelungen | In 28 Tagen hat der Zwilling 2 Schritte selbst gemacht, 1 davon nicht gelungen. | In 28 Tagen hat der Zwilling 2 Schritte selbst gemacht, 1 davon nicht gelungen. | juste |  |
| Autopilot | zurückgenommen | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht, 1 zurückgenommen. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht, 1 zurückgenommen. | FAUX avant : le geste repris était tu ; maintenant juste | SMART-3 |
| Autopilot | nach Ja, dann zurückgenommen | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht, 1 nach einem Ja, 1 zurückgenommen. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht, 1 nach einem Ja, 1 zurückgenommen. | FAUX avant : tout compté « selbst gemacht » ; maintenant juste | SMART-3 |
| Autopilot | wartet noch: nichts gemacht | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | juste |  |
| Autopilot | nur zur Probe | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | juste |  |
| Autopilot | Netz allein | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | juste |  |
| Autopilot | Netz nach einem Ja | In 28 Tagen hat der Zwilling nichts selbst gemacht, 1 Schritt nach einem Ja. | In 28 Tagen hat der Zwilling nichts selbst gemacht, 1 Schritt nach einem Ja. | FAUX avant : tout compté « selbst gemacht » ; maintenant juste | SMART-3 |
| Autopilot | Lohn wird nie genannt | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | juste |  |
| Autopilot | kurz nach Mitternacht in Berlin, noch gestern in UTC | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | juste |  |
| Autopilot | kurz vor Mitternacht in Berlin | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | FAUX avant : dans la mauvaise semaine, ou compté en trop ; maintenant juste | SMART-3 |
| Autopilot | Feiertag | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | juste |  |
| Autopilot | vor sechs Tagen am Abend: diese Woche | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | juste |  |
| Autopilot | vor sieben Tagen am Abend: die Woche davor | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | FAUX avant : dans la mauvaise semaine, ou compté en trop ; maintenant juste | SMART-3 |
| Autopilot | 27 Tage alt zählt | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | In 28 Tagen hat der Zwilling 1 Schritt selbst gemacht. | juste |  |
| Autopilot | 28 Tage alt zählt nicht | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | FAUX avant : dans la mauvaise semaine, ou compté en trop ; maintenant juste | SMART-3 |
| Autopilot | morgen datiert zählt nicht | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | In den letzten 28 Tagen hat der Zwilling nichts selbst gemacht. | juste |  |
| Autopilot | über KW 53 auf KW 1 | In 28 Tagen hat der Zwilling 2 Schritte selbst gemacht, 1 nach einem Ja. | In 28 Tagen hat der Zwilling 2 Schritte selbst gemacht, 1 nach einem Ja. | FAUX avant : tout compté « selbst gemacht » ; maintenant juste | SMART-3 |
| Autopilot | über die Umstellung auf Sommerzeit | In 28 Tagen hat der Zwilling 3 Schritte selbst gemacht. | In 28 Tagen hat der Zwilling 3 Schritte selbst gemacht. | juste |  |
| Erfahrung | leer | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | ein Fall, 3 Tage | 1 gelöst, Mitte 3, 0 Vorschläge, 0 ausgeführt | 1 gelöst, Mitte 3, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | zwei Fälle, 1 und 9 Tage: 5 | 2 gelöst, Mitte 5, 0 Vorschläge, 0 ausgeführt | 2 gelöst, Mitte 5, 0 Vorschläge, 0 ausgeführt | FAUX avant : la valeur du haut (migration 021300) ; maintenant juste | SMART-3 |
| Erfahrung | drei Fälle | 3 gelöst, Mitte 2, 0 Vorschläge, 0 ausgeführt | 3 gelöst, Mitte 2, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | vier Fälle | 4 gelöst, Mitte 3, 0 Vorschläge, 0 ausgeführt | 4 gelöst, Mitte 3, 0 Vorschläge, 0 ausgeführt | FAUX avant : la valeur du haut (migration 021300) ; maintenant juste | SMART-3 |
| Erfahrung | ein offener zählt nicht | 1 gelöst, Mitte 2, 0 Vorschläge, 0 ausgeführt | 1 gelöst, Mitte 2, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | nur offene | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | am selben Tag gelöst | 2 gelöst, Mitte 0, 0 Vorschläge, 0 ausgeführt | 2 gelöst, Mitte 0, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | halbe Tage | 2 gelöst, Mitte 0.9, 0 Vorschläge, 0 ausgeführt | 2 gelöst, Mitte 0.9, 0 Vorschläge, 0 ausgeführt | FAUX avant : la valeur du haut (migration 021300) ; maintenant juste | SMART-3 |
| Erfahrung | über Mitternacht: zwei Stunden | 1 gelöst, Mitte 0.1, 0 Vorschläge, 0 ausgeführt | 1 gelöst, Mitte 0.1, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | über Silvester | 2 gelöst, Mitte 14.5, 0 Vorschläge, 0 ausgeführt | 2 gelöst, Mitte 14.5, 0 Vorschläge, 0 ausgeführt | FAUX avant : la valeur du haut (migration 021300) ; maintenant juste | SMART-3 |
| Erfahrung | über die Zeitumstellung | 2 gelöst, Mitte 1.5, 0 Vorschläge, 0 ausgeführt | 2 gelöst, Mitte 1.5, 0 Vorschläge, 0 ausgeführt | FAUX avant : la valeur du haut (migration 021300) ; maintenant juste | SMART-3 |
| Erfahrung | Uhr falsch: Ende vor Anfang zählt als gelöst, nicht in der Mitte | 2 gelöst, Mitte 4, 0 Vorschläge, 0 ausgeführt | 2 gelöst, Mitte 4, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | nur ein Fall mit falscher Uhr | 1 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | 1 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | ein Vorschlag, offen | 0 gelöst, Mitte null, 1 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 1 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | ein Ja ohne Ausführung | 0 gelöst, Mitte null, 1 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 1 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | ein Nein ist entschieden | 0 gelöst, Mitte null, 2 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 2 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | einer ausgeführt | 0 gelöst, Mitte null, 4 Vorschläge, 1 ausgeführt | 0 gelöst, Mitte null, 4 Vorschläge, 1 ausgeführt | juste |  |
| Erfahrung | drei ausgeführt, ein Fehler | 0 gelöst, Mitte null, 4 Vorschläge, 3 ausgeführt | 0 gelöst, Mitte null, 4 Vorschläge, 3 ausgeführt | juste |  |
| Erfahrung | 250 Vorschläge: keine Grenze bei 200 | 0 gelöst, Mitte null, 250 Vorschläge, 50 ausgeführt | 0 gelöst, Mitte null, 250 Vorschläge, 50 ausgeführt | juste |  |
| Erfahrung | vier Wochen gemessen | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | KW 53 auf KW 1 gemessen | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | Entscheidungen gespeichert | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | 0 gelöst, Mitte null, 0 Vorschläge, 0 ausgeführt | juste |  |
| Erfahrung | alles zusammen | 4 gelöst, Mitte 2.5, 3 Vorschläge, 1 ausgeführt | 4 gelöst, Mitte 2.5, 3 Vorschläge, 1 ausgeführt | FAUX avant : la valeur du haut (migration 021300) ; maintenant juste | SMART-3 |
| Mehrkosten | ein Tag, 50 km | 30,00 € | 30,00 € | juste |  |
| Mehrkosten | Nacht über Mitternacht, eine Fahrt | 24,00 € | 24,00 € | juste |  |
| Mehrkosten | Nacht über Mitternacht, weit: eine Nacht | 322,00 € | 322,00 € | juste |  |
| Mehrkosten | drei Nachtschichten in Folge, weit | 493,50 € | 493,50 € | juste |  |
| Mehrkosten | Feiertag 25.12., nah | 19,98 € | 19,98 € | juste |  |
| Mehrkosten | nur ein Teil der Woche fehlt (Di und Do) | 60,00 € | 60,00 € | juste |  |
| Mehrkosten | weit, Di und Do: zweimal hin, zwei Nächte | 700,00 € | 700,00 € | juste |  |
| Mehrkosten | Preis je Nacht fehlt | ab 300,00 € | ab 300,00 € | juste |  |
| Mehrkosten | Entfernung fehlt | unbekannt | unbekannt | juste |  |
| Mehrkosten | Entfernung angenommen | 48,00 € | 48,00 € | juste |  |
| Mehrkosten | kein Kilometersatz | unbekannt | unbekannt | juste |  |
| Mehrkosten | zwei Baustellen am selben Tag | 36,00 € | 36,00 € | juste |  |
| Mehrkosten | zwei Schichten ohne Pause dazwischen: eine Fahrt | 18,00 € | 18,00 € | FAUX avant : 36,00 € ; maintenant juste | SMART-3 |
| Mehrkosten | Nacht, dann Früh, ohne Pause: eine Fahrt | 18,00 € | 18,00 € | FAUX avant : 36,00 € ; maintenant juste | SMART-3 |
| Mehrkosten | Fahrzeug in der Werkstatt, Preis bekannt | 125,00 € | 125,00 € | juste |  |
| Mehrkosten | Fahrzeug in der Werkstatt, Preis fehlt | unbekannt | unbekannt | juste |  |
| Mehrkosten | leere Woche | keine | keine | juste |  |
| Mehrkosten | KW 53 auf 1: 31.12. bis 02.01., eine Reise | 539,70 € | 539,70 € | juste |  |
| Mehrkosten | wohnt schon dort | 0,00 € | 0,00 € | juste |  |
| Mehrkosten | freies Bett im eigenen Haus: nur die Fahrt | 300,00 € | 300,00 € | juste |  |
| Mehrkosten | eine Nacht frei, eine Nacht ohne Bett | 175,00 € | 175,00 € | juste |  |
| Mehrkosten | Tankgeld mit Weg-Toleranz | 34,86 € | 34,86 € | juste |  |
| Mehrkosten | Verstärkung ohne Stundensatz | unbekannt | unbekannt | juste |  |
| Mehrkosten | Verstärkung mit Stundensatz, Nacht | 352,75 € | 352,75 € | juste |  |
| Mehrkosten | zwei Personen, eine nah, eine weit | 520,00 € | 520,00 € | juste |  |
| Mehrkosten | genau an der Grenze, 400 km | 310,00 € | 310,00 € | juste |  |
| Mehrkosten | über 1.000 € | 1.780,00 € | 1.780,00 € | juste |  |
| Mehrkosten | Umstellung auf Sommerzeit, Nacht 27. auf 28.03. | 420,00 € | 420,00 € | juste |  |
