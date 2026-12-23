# Faux « 0 » et « keine » quand une lecture tombe (MA-3, 23.12.2026)

**FAIT par MA-3 (f82a4e239da) pour le bureau**, sauf ce que la fiche prets/MA-3-SACHEN.md, lot 6, nomme sous « Reste ». La ligne « Mein Konto » était une erreur : le nombre était vrai. Reste ouvert : MA-1.

Vu au banc sur 6f2d6daaf43, chefin, 1440, lectures en erreur 500 ; pas revu depuis. Une fenêtre a pu en corriger entre-temps : regarder d'abord la tête du moment.
Outils prêts dans `src/lib/planUngelesen.js` : `oderLuecke("Nichts offen.", [clés])` rend la phrase, ou dit que tout n'est pas chargé ; `nichtAllesGeladen([clés])` répond oui ou non ; `usePlanUngelesen()` pour le plan. La règle des quatre états : `NICHT-GELESEN-REGEL.md`.

| Fenêtre | Écran | Ce qu'il dit à tort pendant la panne |
|---|---|---|
| A5 | Lohn | « der Monat kann abgeschlossen werden », 0,00 €, « Noch keine Lohnabrechnungen hochgeladen » |
| A5 | Mein Konto | « 0 von 23 Konten mit Push » |
| A6 | Monat & Statistik, Kosten & Erlöse, Kosten-Zuordnung | sommes à 0 |
| A4 | Fuhrpark | « Fahrzeuge: 0 », 0,00 €, « im Plan » |
| A4 | Material, QR | « Alles zurück im Lager » |
| A4 | Unterkunft | « 0 Unterkünfte erfasst » |
| K11 | Projektierung | compteurs à 0 |
| A2 | Abweichungen, Tagesübersicht | compteurs à 0 |
| A1 | Wochen-Übersicht | compteurs à 0 |
| Z0 | Aufgaben | compteurs à 0 |
| Z1 | Digitaler Zwilling | « 0 von 192 » |
| MA-1 | Mitarbeiter : Heute, Plan, Team | « Heute frei. Erhol dich gut. », « Diese Woche hast du keine Einsätze. », « Heute kein Einsatz » ; revu aujourd'hui sur la branche réunie, toujours là |

Déjà faits : Tank, Material, Lohnabrechnungen, Nachweise, Verfügbarkeit du Mitarbeiter ; au bureau le bandeau du Wochenplan, la bande du Zwilling, QM, Projekte, une partie de l'Unterkunft.
La répartition suit SUITE-1223.md ; Lohn, Mein Konto, Aufgaben et les trois vues d'ensemble n'y ont pas de fenêtre nommée : c'est ma proposition.
