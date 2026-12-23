# P1-PROJEKTE : défauts et manques du module Projekte (23.12.2026)

**En une phrase : la page d'un projet était devenue illisible quand beaucoup de Schichten dépassent la période ; c'est corrigé, avec huit autres défauts, et trois lecteurs hors du module lisent des tables toujours vides.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la prod H96), profil projektmanager, 1440 et 390 px.
« Rouge avant » = le test échoue sur c8df5beecde et passe sur la branche.

## Les tables `projekt_*` vides : est-ce voulu ?
**Pour les tables de projets et de Nachträge, oui.** La migration `20260912220000` les a créées pour un déménagement qui n'a jamais été fait. L'app lit et écrit `state:projekte` et `state:nachtraege` ; aucun code trouvé n'écrit dans `projekte`, `projekt_*` (sauf la ligne suivante), `nachtraege`, `nachtrag_verlauf`. Vides, elles ne disent donc rien de faux aux écrans du module, et rien n'est perdu.
- **`projekt_dokumentation` est différente** : elle est bien lue et écrite (`projekt_doku_speichern`). Vide = aucune Dokumentation enregistrée.
- **Mais trois lecteurs hors du module lisent ces tables vides** (défaut 10 ci-dessous).
- Lu dans le code et les fonctions du banc. Le contenu de la prod n'a pas été lu.

## Défauts
| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | Une carte par homme et par Schicht hors période ; les Nachträge sont hors d'atteinte | 453 candidats : page de 90 298 px à 1440, 125 489 px à 390 | Au-delà de 3, une ligne par type et Baustelle, dépliable par 20 ; aucun candidat retiré | 7 357 px et 14 887 px ; sommes et refs vérifiées par test | FAIT 7ef97114f1f |
| 2 | Listes de propositions coupées à 8 sans le dire ; dates « 2026-07-13 » ; « bis » avant « von » accepté sans un mot | Lu dans le code ; dates vues à l'écran | « Alle zeigen (n) », dates allemandes, avertissement | Dates vues à l'écran, bouton testé ; avertissement **pas essayé à l'écran** | FAIT 7ef97114f1f |
| 3 | Ist corrigé : « die Perioden zeigen den Plan » était faux avec la clé de la prod (écran et PDF client) | Test du PDF rouge avant | La phrase suit la clé | Test vert ; écran pas essayé | FAIT 91bb571a3d6 |
| 4 | Nachtrag-Modell : la vue mensuelle ignorait le budget commandé que le cockpit utilise | Rouge avant | Même base | Test vert, clé allumée et éteinte | FAIT 92723b5846c |
| 5 | « von der Auftraggeber » quand aucun nom n'est saisi | Rouge avant | « vom Auftraggeber » | Vu à l'écran | FAIT 32ecc49d647 |
| 6 | « Lose im Vergleich » : un hook après un retour anticipé peut casser l'écran quand le premier LV arrive | ESLint `rules-of-hooks` | Hook placé avant | ESLint propre ; le cas n'a pas été rejoué | FAIT 32ecc49d647 |
| 7 | Une Menge écrite de trois façons (2520 · 2520,000 · 2.520) ; « Letzter bez. LN 0 » | Rouge avant | « 2.520 » partout, « – » | Test vert ; 8 empreintes md5 regelées, avec preuve que seuls ces textes changent | FAIT 585f4a94abc |
| 8 | Titre, Kunde, Projekt-Nr., A-Nummern, Share-ID, SAP ne se corrigent pas après la création | Aucun champ trouvé à l'écran | « Projektdaten bearbeiten », clé `projekte:stammdaten_bearbeiten_1223`, **éteinte** | Clé allumée au banc : titre et A-Nummer changés, relus en base et à l'écran ; clé éteinte : aucun bouton | FAIT dc73704297c |
| 9 | La cloche LV (`lvAlarmeTracker`) ne compte pas un LN envoyé sans Abruf, alors que la fiche du projet le compte | Lu dans le code | Demande de lire `state:dokumente` partout : lourd, à décider | | MANQUE |
| 10 | **Zwilling et V2 lisent des tables toujours vides** : `zwilling_stufe5_messwert` et `zwilling_frist_rejeu_zaehlen` (`nachtrag_verlauf`), `v2/propagation/geldAuftrag.js:159` (`nachtraege`, `nachtrag_verlauf`). « Délai de décision d'un Nachtrag » compte donc 0 au lieu de dire « non mesuré » | Lu dans les fonctions du banc et le code | Hors de mon périmètre : signalé à COORD4 | | MANQUE |
| 11 | Téléphone, carte de la liste : le chevron tombe seul sous l'icône, « Std. » déborde de sa case | `avant-liste-390.jpg` | Pour CSS-TELEFON | | MANQUE |
| 12 | « Marge nicht messbar, kein Erlös erfasst », mais aucun champ trouvé pour saisir un Erlös | Écrans lus | **Question au Chef** ; décision P-15 inchangée | | MANQUE |
| 13 | Modèle : « abgerechnet » sans protection contre le double appui | Lu dans le code | À corriger | | MANQUE |
| 14 | Enregistrer un groupe entier comme un seul Nachtrag | Idée, comportement neuf, avec clé | À décider | | MANQUE |

## Pas encore regardé
Création, candidat vers Nachtrag jusqu'à « abgerechnet », import du LV, PDF, archive et suppression **à l'écran** ; Dokumentation, LV-DB, Akte, Checkliste, Kontrolle, Soll-LV-Matrix, NT-Antrag, Mehrleistung ; profils chefin, lnb, statistiker, qm, teamleiter ; pannes de lecture. Machbarkeit : code du panneau lu, pas essayé.

## Compte du 23.12.
Trouvés 14 lignes · corrigés 8 · restants 6.
