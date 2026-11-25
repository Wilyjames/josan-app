# INDEX · banc visuel B Dialog + E Ziele (TB.2 r2) @ 2b088865ae

- Rejoué le 2026-11-25T08:15Z · formats 390 / 360 / 1500 px · thèmes clair (hell) et sombre (dunkel) · deviceScaleFactor 2 · horloge figée 2026-11-25 09:40 Europe/Berlin (= le jour réel) · démo `?demo=dispo`, aucune requête hors localhost.
- Nom : `<format>-<thème>-<an|aus>-<scénario>.png`. `an` = `tagesbericht:modul` + `tagesbericht:dialog` + `tagesbericht:ziele` (sauf `nur-dialog` / `nur-ziele` : une seule des deux) ; `aus` = `tagesbericht:modul` seule. La base a4b30c6b25 n'est pas livrée en capture : seule sa comparaison l'est (dernière section).
- Personnes de démo : Anna (« ich », aussi leitung en démo), Ben, Carla, David — noms INVENTÉS du magasin de démo. `gf-liest-ben` = la GF lit le jour d'hier de Ben (point « Braucht GF » dringend) ; `admin-liest-ben` = le même jour vu par l'Administrator (rôle `admin`, `darf_schreiben` faux) : la démo ne connaît pas ce rôle, le banc le pose en réécrivant EN MÉMOIRE le module de démo servi au navigateur (deux lignes, jamais le dépôt).
- Mesures : débord = `scrollWidth ≤ innerWidth` · cibles = min(l,h) < 44 px (une case à cocher compte avec son label) · contraste texte = pire paire CALCULÉE · `select` = `<select>` natifs · S38 = bouton désactivé visible sans `title`, `aria-label` ni `aria-describedby` · noms = un nom de démo dans les Zielkarten, la Hindernis-Tafel ou les extraits · console = erreurs.

| capture | débord | cibles < 44 | pire contraste | select | S38 | noms (jauges) | console | ce que l'écran montre |
|---|---|---|---|---|---|---|---|---|
| 390-hell-an-mein-heute | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 390-hell-aus-mein-heute | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 |  |
| 390-hell-an-mein-vorgestern | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-hell-aus-mein-vorgestern | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 |  |
| 390-hell-an-braucht-gf | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, An die GF, Abbrechen, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 390-hell-an-weitergeben | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, — bitte wählen —▾, Anbieten, Abbrechen, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 390-hell-an-faden-antworten | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antwort, Stellungnahme, Senden, Abbrechen, Braucht GF, Rückmeldungen, Zurücknehmen, Antworten · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-hell-an-gf-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Senden, Abbrechen, Erledigt ohne Antwort, Zurücknehmen, Rückmeldung schreiben |
| 390-hell-aus-gf-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 0 | 0 | 0 |  |
| 390-hell-an-admin-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1) · rôle admin posé (2 lignes de démo réécrites en mémoire) |
| 390-hell-an-team-cockpit | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | gestes : 3Braucht GF1 dringend, Öffnen, Erledigt · Offene Punkte : Ben Bauer · 24.11. · Rechnungen vorbereiten · dringend Rechn / Anna Arndt · 25.11. · Rückfragen von Baustellen Zwei Baustel / David Dietz · 25.11. · ganzer Tag Öffnen Erledigt |
| 390-hell-aus-team-cockpit | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 |  |
| 390-hell-an-meine-ziele | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · 4 Zielkarte(n) |
| 390-hell-an-hindernis | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · après la case Hindernis : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-hell-an-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — |
| 390-hell-aus-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 |  |
| 390-hell-an-team-ziele-auszug | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · extraits : 17.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 09.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 05.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  · case ouverte Disposition × Rückmeldung fehlt : 3 jour(s), 1 auteur(s) dans la case, 2 dans la fonction |
| 390-hell-an-nur-dialog | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen |
| 390-hell-an-nur-ziele | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-dunkel-an-mein-heute | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 390-dunkel-aus-mein-heute | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 |  |
| 390-dunkel-an-mein-vorgestern | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-dunkel-aus-mein-vorgestern | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 |  |
| 390-dunkel-an-braucht-gf | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, An die GF, Abbrechen, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 390-dunkel-an-weitergeben | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, — bitte wählen —▾, Anbieten, Abbrechen, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 390-dunkel-an-faden-antworten | OK | 0 | 4.88:1 « Marker » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antwort, Stellungnahme, Senden, Abbrechen, Braucht GF, Rückmeldungen, Zurücknehmen, Antworten · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-dunkel-an-gf-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Senden, Abbrechen, Erledigt ohne Antwort, Zurücknehmen, Rückmeldung schreiben |
| 390-dunkel-aus-gf-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 0 | 0 | 0 |  |
| 390-dunkel-an-admin-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1) · rôle admin posé (2 lignes de démo réécrites en mémoire) |
| 390-dunkel-an-team-cockpit | OK | 0 | 5.59:1 « · 24.11. · Rechnungen vorberei » | 0 | 0 | 0 | 0 | gestes : 3Braucht GF1 dringend, Öffnen, Erledigt · Offene Punkte : Ben Bauer · 24.11. · Rechnungen vorbereiten · dringend Rechn / Anna Arndt · 25.11. · Rückfragen von Baustellen Zwei Baustel / David Dietz · 25.11. · ganzer Tag Öffnen Erledigt |
| 390-dunkel-aus-team-cockpit | OK | 0 | 5.91:1 « Person » | 0 | 0 | 0 | 0 |  |
| 390-dunkel-an-meine-ziele | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · 4 Zielkarte(n) |
| 390-dunkel-an-hindernis | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · après la case Hindernis : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 390-dunkel-an-team-ziele | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — |
| 390-dunkel-aus-team-ziele | OK | 0 | 5.91:1 « Person » | 0 | 0 | 0 | 0 |  |
| 390-dunkel-an-team-ziele-auszug | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · extraits : 17.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 09.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 05.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  · case ouverte Disposition × Rückmeldung fehlt : 3 jour(s), 1 auteur(s) dans la case, 2 dans la fonction |
| 390-dunkel-an-nur-dialog | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen |
| 390-dunkel-an-nur-ziele | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-hell-an-mein-heute | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 360-hell-aus-mein-heute | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 |  |
| 360-hell-an-mein-vorgestern | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-hell-aus-mein-vorgestern | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 |  |
| 360-hell-an-braucht-gf | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, An die GF, Abbrechen, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 360-hell-an-weitergeben | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, — bitte wählen —▾, Anbieten, Abbrechen, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 360-hell-an-faden-antworten | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antwort, Stellungnahme, Senden, Abbrechen, Braucht GF, Rückmeldungen, Zurücknehmen, Antworten · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-hell-an-gf-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Senden, Abbrechen, Erledigt ohne Antwort, Zurücknehmen, Rückmeldung schreiben |
| 360-hell-aus-gf-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 0 | 0 | 0 |  |
| 360-hell-an-admin-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1) · rôle admin posé (2 lignes de démo réécrites en mémoire) |
| 360-hell-an-team-cockpit | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | gestes : 3Braucht GF1 dringend, Öffnen, Erledigt · Offene Punkte : Ben Bauer · 24.11. · Rechnungen vorbereiten · dringend Rechn / Anna Arndt · 25.11. · Rückfragen von Baustellen Zwei Baustel / David Dietz · 25.11. · ganzer Tag Öffnen Erledigt |
| 360-hell-aus-team-cockpit | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 |  |
| 360-hell-an-meine-ziele | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · 4 Zielkarte(n) |
| 360-hell-an-hindernis | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · après la case Hindernis : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-hell-an-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — |
| 360-hell-aus-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 |  |
| 360-hell-an-team-ziele-auszug | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · extraits : 17.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 09.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 05.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  · case ouverte Disposition × Rückmeldung fehlt : 3 jour(s), 1 auteur(s) dans la case, 2 dans la fonction |
| 360-dunkel-an-mein-heute | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 360-dunkel-aus-mein-heute | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 |  |
| 360-dunkel-an-mein-vorgestern | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-dunkel-aus-mein-vorgestern | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 |  |
| 360-dunkel-an-braucht-gf | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, An die GF, Abbrechen, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 360-dunkel-an-weitergeben | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, — bitte wählen —▾, Anbieten, Abbrechen, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 360-dunkel-an-faden-antworten | OK | 0 | 4.88:1 « Marker » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antwort, Stellungnahme, Senden, Abbrechen, Braucht GF, Rückmeldungen, Zurücknehmen, Antworten · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-dunkel-an-gf-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Senden, Abbrechen, Erledigt ohne Antwort, Zurücknehmen, Rückmeldung schreiben |
| 360-dunkel-aus-gf-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 0 | 0 | 0 |  |
| 360-dunkel-an-admin-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1) · rôle admin posé (2 lignes de démo réécrites en mémoire) |
| 360-dunkel-an-team-cockpit | OK | 0 | 5.59:1 « · 24.11. · Rechnungen vorberei » | 0 | 0 | 0 | 0 | gestes : 3Braucht GF1 dringend, Öffnen, Erledigt · Offene Punkte : Ben Bauer · 24.11. · Rechnungen vorbereiten · dringend Rechn / Anna Arndt · 25.11. · Rückfragen von Baustellen Zwei Baustel / David Dietz · 25.11. · ganzer Tag Öffnen Erledigt |
| 360-dunkel-aus-team-cockpit | OK | 0 | 5.91:1 « Person » | 0 | 0 | 0 | 0 |  |
| 360-dunkel-an-meine-ziele | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · 4 Zielkarte(n) |
| 360-dunkel-an-hindernis | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · après la case Hindernis : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 360-dunkel-an-team-ziele | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — |
| 360-dunkel-aus-team-ziele | OK | 0 | 5.91:1 « Person » | 0 | 0 | 0 | 0 |  |
| 360-dunkel-an-team-ziele-auszug | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · extraits : 17.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 09.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 05.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  · case ouverte Disposition × Rückmeldung fehlt : 3 jour(s), 1 auteur(s) dans la case, 2 dans la fonction |
| 1500-hell-an-mein-heute | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 1500-hell-aus-mein-heute | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 |  |
| 1500-hell-an-mein-vorgestern | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) |
| 1500-hell-aus-mein-vorgestern | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 |  |
| 1500-hell-an-braucht-gf | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, An die GF, Abbrechen, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 1500-hell-an-weitergeben | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, — bitte wählen —▾, Anbieten, Abbrechen, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 1500-hell-an-faden-antworten | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antwort, Stellungnahme, Senden, Abbrechen, Braucht GF, Rückmeldungen, Zurücknehmen, Antworten · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) |
| 1500-hell-an-gf-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Senden, Abbrechen, Erledigt ohne Antwort, Zurücknehmen, Rückmeldung schreiben |
| 1500-hell-aus-gf-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 0 | 0 | 0 |  |
| 1500-hell-an-admin-liest-ben | OK | 0 | 5.26:1 « Abrechnung · Disposition (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1) · rôle admin posé (2 lignes de démo réécrites en mémoire) |
| 1500-hell-an-team-cockpit | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | gestes : 3Braucht GF1 dringend, Öffnen, Erledigt · Offene Punkte : Ben Bauer · 24.11. · Rechnungen vorbereiten · dringend Rechn / Anna Arndt · 25.11. · Rückfragen von Baustellen Zwei Baustel / David Dietz · 25.11. · ganzer Tag Öffnen Erledigt |
| 1500-hell-aus-team-cockpit | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 |  |
| 1500-hell-an-meine-ziele | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · 4 Zielkarte(n) |
| 1500-hell-an-hindernis | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · après la case Hindernis : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 1500-hell-an-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — |
| 1500-hell-aus-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 |  |
| 1500-hell-an-team-ziele-auszug | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · extraits : 17.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 09.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 05.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  · case ouverte Disposition × Rückmeldung fehlt : 3 jour(s), 1 auteur(s) dans la case, 2 dans la fonction |
| 1500-dunkel-an-mein-heute | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 1500-dunkel-aus-mein-heute | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 |  |
| 1500-dunkel-an-mein-vorgestern | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) |
| 1500-dunkel-aus-mein-vorgestern | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 |  |
| 1500-dunkel-an-braucht-gf | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, An die GF, Abbrechen, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 1500-dunkel-an-weitergeben | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, — bitte wählen —▾, Anbieten, Abbrechen, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) |
| 1500-dunkel-an-faden-antworten | OK | 0 | 4.88:1 « Marker » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antwort, Stellungnahme, Senden, Abbrechen, Braucht GF, Rückmeldungen, Zurücknehmen, Antworten · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) |
| 1500-dunkel-an-gf-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 1 : « Senden » | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Senden, Abbrechen, Erledigt ohne Antwort, Zurücknehmen, Rückmeldung schreiben |
| 1500-dunkel-aus-gf-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 0 | 0 | 0 |  |
| 1500-dunkel-an-admin-liest-ben | OK | 0 | 5.5:1 « Büro » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1) · rôle admin posé (2 lignes de démo réécrites en mémoire) |
| 1500-dunkel-an-team-cockpit | OK | 0 | 5.59:1 « · 24.11. · Rechnungen vorberei » | 0 | 0 | 0 | 0 | gestes : 3Braucht GF1 dringend, Öffnen, Erledigt · Offene Punkte : Ben Bauer · 24.11. · Rechnungen vorbereiten · dringend Rechn / Anna Arndt · 25.11. · Rückfragen von Baustellen Zwei Baustel / David Dietz · 25.11. · ganzer Tag Öffnen Erledigt |
| 1500-dunkel-aus-team-cockpit | OK | 0 | 5.91:1 « Person » | 0 | 0 | 0 | 0 |  |
| 1500-dunkel-an-meine-ziele | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · 4 Zielkarte(n) |
| 1500-dunkel-an-hindernis | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen (1), Antworten, Braucht GF, Rückmeldungen, Zurücknehmen · « Bezug zu Ziel » / « Hindernis » sous 3 tâche(s) · après la case Hindernis : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » · coupé : jw-wert « Rückfragen der Baustellen schn » |
| 1500-dunkel-an-team-ziele | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — |
| 1500-dunkel-aus-team-ziele | OK | 0 | 5.91:1 « Person » | 0 | 0 | 0 | 0 |  |
| 1500-dunkel-an-team-ziele-auszug | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · extraits : 17.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 09.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  / 05.11.2026 · Einsatzplanung der Woche — Demo: Planung steht zwei Tage  · case ouverte Disposition × Rückmeldung fehlt : 3 jour(s), 1 auteur(s) dans la case, 2 dans la fonction |
| 390-hell-an-tastatur-mein | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · Tab : 148 arrêts, 0 sans focus visible |
| 390-hell-an-tastatur-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · Tab : 150 arrêts, 0 sans focus visible |
| 390-dunkel-an-tastatur-mein | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · Tab : 148 arrêts, 0 sans focus visible |
| 390-dunkel-an-tastatur-team-ziele | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · Tab : 150 arrêts, 0 sans focus visible |
| 1500-hell-an-tastatur-mein | OK | 0 | 5.26:1 « Disposition · Abrechnung (Vert » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · Tab : 148 arrêts, 0 sans focus visible |
| 1500-hell-an-tastatur-team-ziele | OK | 0 | 5.26:1 « · » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · Tab : 150 arrêts, 0 sans focus visible |
| 1500-dunkel-an-tastatur-mein | OK | 0 | 4.88:1 « Marker » | 0 | 0 | 0 | 0 | 2 fil(s) ouverts · gestes : Rückmeldungen, Rückmeldungen (1), Zurücknehmen, Antworten, Zurückziehen, Weitergeben …, Notiz an die GF, Braucht GF, Annehmen, Ablehnen · « Bezug zu Ziel » / « Hindernis » sous 4 tâche(s) · Tab : 148 arrêts, 0 sans focus visible |
| 1500-dunkel-an-tastatur-team-ziele | OK | 0 | 5.91:1 « Funktion » | 0 | 0 | 0 | 0 | 4 Zielkarte(n) · Tafel : Disposition 3wiederkehrend — — — 1 — / Abrechnung — 1 — — — — / Verwaltung kleine Gruppe — im Teamwert enthalten / Team gesamt 3 1 — — 1 — · Tab : 150 arrêts, 0 sans focus visible |

## Clé AUS = la base a4b30c6b25, au bit près

| format-thème-scénario | image AUS vs base | DOM du module |
|---|---|---|
| 390-hell-mein-heute | identique (sha f4a3bce0a23d) | identique |
| 390-hell-mein-vorgestern | identique (sha 23273407f5da) | identique |
| 390-hell-gf-liest-ben | identique (sha aff23e589d47) | identique |
| 390-hell-team-cockpit | identique (sha cb7ff621df87) | identique |
| 390-hell-team-ziele | identique (sha cb7ff621df87) | identique |
| 390-dunkel-mein-heute | identique (sha ec9d84d7a74f) | identique |
| 390-dunkel-mein-vorgestern | identique (sha d5470982a1a3) | identique |
| 390-dunkel-gf-liest-ben | identique (sha 68087e275ae0) | identique |
| 390-dunkel-team-cockpit | identique (sha 0de42ff2758c) | identique |
| 390-dunkel-team-ziele | identique (sha 0de42ff2758c) | identique |
| 360-hell-mein-heute | identique (sha 12722b7224cb) | identique |
| 360-hell-mein-vorgestern | identique (sha 054f2eb1f899) | identique |
| 360-hell-gf-liest-ben | identique (sha 95e9691f2d30) | identique |
| 360-hell-team-cockpit | identique (sha 766139996988) | identique |
| 360-hell-team-ziele | identique (sha 766139996988) | identique |
| 360-dunkel-mein-heute | identique (sha 6596fff5d316) | identique |
| 360-dunkel-mein-vorgestern | identique (sha 862578c5d55a) | identique |
| 360-dunkel-gf-liest-ben | identique (sha ab475810caec) | identique |
| 360-dunkel-team-cockpit | identique (sha c43c97660b65) | identique |
| 360-dunkel-team-ziele | identique (sha c43c97660b65) | identique |
| 1500-hell-mein-heute | identique (sha 766d80fc5790) | identique |
| 1500-hell-mein-vorgestern | identique (sha 6953dce8f650) | identique |
| 1500-hell-gf-liest-ben | identique (sha ce24b2fae6df) | identique |
| 1500-hell-team-cockpit | identique (sha df9c4b3ff74f) | identique |
| 1500-hell-team-ziele | identique (sha df9c4b3ff74f) | identique |
| 1500-dunkel-mein-heute | identique (sha c6ef0be7e36b) | identique |
| 1500-dunkel-mein-vorgestern | identique (sha 494f10c7bd67) | identique |
| 1500-dunkel-gf-liest-ben | identique (sha d51be1e0ea2e) | identique |
| 1500-dunkel-team-cockpit | identique (sha 6576a658bd0a) | identique |
| 1500-dunkel-team-ziele | identique (sha 6576a658bd0a) | identique |

**114 captures livrées ; AUS ≡ base : 30/30 comparaisons identiques (image ET DOM).**

## Lecture

- `team-ziele` en AUS : l'onglet « Ziele » n'existe pas sans la clé ; `start=ziele` retombe sur le Cockpit, à l'identique de la base.
- Les « coupé » `jw-wert` sont la valeur longue d'un JosanWahl fermé (« Bezug zu Ziel ») tronquée par des points de suspension : la liste ouverte montre le libellé entier.
- `*-an-team-ziele-auszug` : la case ouverte est choisie par le banc comme une case fonction × Art remplie par UN seul auteur dans une fonction qui en a deux (réserve E de M3-3) ; aucun nom n'y est affiché, mais les trois extraits viennent de la même personne.

