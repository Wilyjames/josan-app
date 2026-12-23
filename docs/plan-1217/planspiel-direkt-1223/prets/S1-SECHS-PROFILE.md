# S1 : les questions de Kraftstoff, Material, Fahrgemeinschaft, Projektmanager et Statistiker (QM mesuré)

Branche `c4/smart-josan-fragen-1223` @ ade0b118d46. Se réunit sans conflit avec `c4/app-gesamt-next-1223` @ 084f3df40cb. Aucune migration, aucune clé neuve : tout est sous `josan:zwilling_eins_1223`. Droits inchangés.

84 questions posées dans l'app montée, quatorze par profil. Une trentaine étaient répondues à côté.

| Question | Avant | Maintenant |
|---|---|---|
| Wer hat am meisten getankt? | les demandes ouvertes | qui, combien de fois ; jamais un montant par personne |
| Wie teuer ist der Diesel gerade? | le coût d'une Baustelle | « Den Preis an der Tankstelle kennt die App nicht. » |
| Welche Belege muss ich prüfen? | le Regelkreis | les Tankbelege qui attendent |
| Was ist kaputt? / Wer hat Material verloren? | pas compris | défectueux et perdus |
| Wie viele Handlampen haben wir? | pas compris | stock, au Lager, dehors, minimum |
| Ist für morgen alles bereit? (Material) | le Regelkreis | ce qui manque demain |
| Wo ist noch ein Platz frei? | les **absences** | les places libres, par voiture |
| Wer hat morgen noch keine Fahrt? | ceux qui en ont une | les 2 personnes sans place |
| Wann muss … morgen los? | pas compris | l'heure, avec qui, le Treffpunkt |
| Wann endet Projekt Übung Zwei? | la liste de tous | sa date |
| Was fehlt für Modellingen Hbf? | « keine Schicht für dich » | ce qui manque |
| Wie viele Schichten hatten wir im Dezember? | une seule semaine | le mois ; semaine pas chargée : « Mindestens » |
| Wie viel Umsatz haben wir diesen Monat? | pas compris | le total de l'écran Finanzen ; le mois : « nicht berechnet » ; montants cachés : « nicht gelesen » |

Neuf questions neuves : plan-f13, fuel-f6, fuel-f7, mat-f8, mat-f9, fg-f5, fg-f6, pro-f6, wi-f8.

Trouvé en chemin : pour un projet dit par son nom, sans chantier, le calcul ne regardait aucun nom et aurait pris les chantiers de tous. Seules ses propres Schichten comptent maintenant.

## Reste
- Pas répondu, et dit honnêtement : Tankkarten, Lieferungen, prochain Audit, Unfall, coût d'une heure.
- Encore à côté : « Welche Angebote sind offen? » (aperçu général), « Welcher Kunde hat die meisten Aufträge? » (liste des projets), « Welche Reklamationen sind offen? » chez QM (les Zeitmeldungen), « Welche Projektanfragen sind neu? » (les Anträge).
- « Vergleiche November mit Dezember » donne les bons chiffres mais « −165 Std. » pour un mois de décembre plus haut : ancien domaine, pas touché.

## Tests
3707 verts en UTC et à Berlin (Josan, assistant, planspielFassung, catalogue). 1 rouge connu : `kern-seite.test.js` (42 clés attendues, 38), déjà rouge avant. La série entière n'est pas jouée. App montée : réponses lues, pas d'images neuves ; QM pas rejoué après les changements.
