# RAPPORT M1.ba-04 · TERRAIN « Fin de journée du Teamleiter » (12.11.2026)

Branche `m1/ba-04-terrain-tl-tag-1112`, depuis la prod 33 @8ccb1e3112. Lecture du code et des bancs, aucun navigateur (garde 6dfaaf9adb absente).
Le Teamleiter de chantier est le **Sakra** (appli MA, `drole` teamleiter) ; le « Teamleiter » de `koordination/` est un poste de bureau.

| Geste | Verdict | Où |
|---|---|---|
| Le Sakra saisit ou corrige les Ist-Zeiten de son équipe, oubli de pointage compris | MARCHE (porte existante, non rejouée ici : zone paie) | App.jsx:20809 `<Zeiterfassung sicht="sakra">` → Zeiterfassung.jsx:370 `istSetzen` → zeitbefund/repository.js:459 (kanal obligatoire, plausibilité, mois clos `abschlussWachePruefen`, Verlauf `zeitbefund_ist_gesetzt`, `meldung` garde qui a saisi) |
| Le MA confirme ou conteste ces heures | À REJOUER par M1.ba-01 (« Meine Vorschüsse + Stunden, Konstat offen », pris 02:10Z) | côté MA : la vue des heures est dans son lot ; côté bureau, `korrigieren` (zeitbefund/repository.js:676) et `korrekturAlsGelesen` (l.740) existent |
| Il remplit le **Bautagebuch** (Wetter, Leistung, Behinderungen) avec des photos, hors ligne compris | **FEHLT** | aucun écran, aucune clé, aucun champ : `grep Wetter\|Witterung\|Behinderung\|Leistungsstand` → rien dans src/modules hors démo et chat. Le Bautagebuch (dokumentation/buecher/einsatzleitung.js:173) est une chronique DÉRIVÉE (Plan, Zusage, Durchführung, Ist, LN) : « RIEN NE SE RECALCULE », aucune saisie du chantier n'y entre |
| Il signale un Mangel ou une Behinderung au Dispo | MARCHE (hors Bautagebuch) | Einreichen › Problem › « Baustelle » → Einsatzleitung (ma-einreichen/ma-c2-verdrahtung.js:61) ; Material, Fahrzeug, Unterkunft, Abweichung (Qualitätsstelle) à côté |
| … ou au client (Auftraggeber) | **FEHLT** | aucune voie vers le client hors la chaîne LN (signature) et le PDF « Bautagebuch für den Auftraggeber » (DokumentationBereich.jsx:187), qui ne porte que la chronique dérivée |
| Le lendemain, le bureau retrouve tout ; PDF ou export | MARCHE pour ce qui existe | Dokumentation › Einsatzleitung : Bautagebuch interne + variante Auftraggeber (repository.js:835, :1091), PDF |

## Ce qui manque, en une phrase
Rien de ce que le chantier VOIT (le temps, ce qui a été fait, ce qui a empêché, les photos) n'a de place : le Bautagebuch raconte le plan et les confirmations, jamais le chantier.

## Proposition (décision du propriétaire, par A) : docs/BA04-TL-TAG-1112/KONZEPT-BAUTAGEBUCH-EINTRAG.md
Rien n'est construit sans décision : c'est une saisie NEUVE avec un droit d'écriture neuf (Sakra) et une sortie vers le client.
