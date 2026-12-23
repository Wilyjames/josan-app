# P1-PROJEKTE : défauts et manques du module Projekte (23.12.2026)

**En une phrase : la page d'un projet était devenue illisible quand beaucoup de Schichten dépassent la période ; c'est corrigé, avec dix-neuf autres lignes de défauts, et trois lecteurs hors du module lisent des tables toujours vides.**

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
| 13 | Modèle : « abgerechnet » sans protection contre le double appui | Lu dans le code | Même garde que les autres pas | Tests du modèle verts ; double appui pas essayé à l'écran | FAIT 1d5936b41cc |
| 14 | Enregistrer un groupe entier comme un seul Nachtrag | Idée, comportement neuf, avec clé | À décider | | MANQUE |
| 15 | Dokumentation : vider le champ « Funktion » supprimait toute la zone de signature | Vu à l'écran : 2 zones, puis 1 | La zone reste ; « Speichern » attend une Funktion et le dit | Vu à l'écran : 2 zones, saisie et enregistrement justes | FAIT 0cce64aa574 |
| 16 | Dokumentation : lecture tombée, et l'écran disait « Noch keine Dokumentation » avec un bouton pour en créer une | Rouge avant | La panne se dit, « Erneut versuchen » | Vu à l'écran, coupure simulée | FAIT 0cce64aa574 |
| 17 | Après un refus, l'app répondait « Solange der Kunde nicht zugestimmt hat, ist das eine Forderung » ; après un accord à 0 €, « zählt jetzt als Erlös » | Vu à l'écran | Une phrase vraie par cas | Test | FAIT c1440f6521f |
| 18 | « 2026-07-13 » dans la boîte de décision et les cloches ; « 0,00 € » quand aucun prix n'est connu | Vu à l'écran (boîte, montant) | Date allemande ; « Betrag fehlt » | Montant vu à l'écran ; cloche de l'auteur par test | FAIT 87c6ef82604 |
| 19 | Baustellen-Register : période à l'envers, « 02.11 → 31.08 » | Vu à l'écran, test rouge avant | Semaines triées dans le temps | Vu à l'écran : 13.07.26 → 10.01.27 | FAIT 1c1ebe407e0 |
| 20 | Mehrleistungen, « LV einstellen », vue Nachtrag-Modell : lecture tombée = rien, « Ist 0 » ou « OK » | Lu dans le code | La panne se dit ; pas de Nachtrag aus LV pendant ce temps | Un test par écran ; pas essayé à l'écran | FAIT 99c602b0fdf, c5d6c5b2f37, 993b531831f |
| 21 | **« Verbraucht » incomplet sans le dire** : dès qu'une seule fonction a un prix, les heures des autres fonctions ne sont pas comptées, et l'écran montre un total qui a l'air complet | Vu à l'écran : 110.182,50 € affichés, 2 655 heures sans prix, aucun mot | « 2.655 Std. ohne Preis — der Verbrauch laut Plan ist unvollständig », écran et PDF | Vu à l'écran à 1440 et 390 | FAIT 7cb642455fb |
| 22 | Sans aucun prix, les PDF (Projekt, Nachtrag au Kunde) et le Verlauf écrivaient « 0,00 € » | Vu dans les PDF | « — » ; Nachtrag « noch nicht beziffert » | Tests ; « — » vu à l'écran (tuiles) | FAIT 7580ebd4820 |
| 23 | Nachtrag-Modell : « 1000.5 » dans la décision, « 1260 » au NT-Antrag, numéro répété dans la question et le nom du fichier | Vu à l'écran | « 1.000,5 », « 1.260 », une fois | Tests du module | FAIT 54b3a0764e5 |
| 24 | Import du LV : « 15431.17 ≠ GB 999.99 » | Vu à l'écran | « 15.431,17 € ≠ GB 999,99 € » | Test | FAIT c38b6d94cb6 |
| 25 | **« 1.250 » lu 1,25** : montant brut d'une facture (Tracker), Menge genehmigt d'un Nachtrag, Menge d'une Mehrleistung. « 1.250,50 » était refusé | Vu à l'écran pour la facture : 1.250 saisi, 1,25 enregistré ; les deux autres lus dans le code | Lecture des nombres de la maison (`zahlAusDe`) | Vu à l'écran pour la facture : 1.250 → 1250 ; tests pour les trois | FAIT f792368cbf8 |
| 26 | **« 1.250 » lu 1,25 ailleurs dans l'app** : Notfall-Tankung, Beleg accepté en partie, Beleg déposé pour un autre (et litres « 45,5 » pris pour « nicht bekannt »), Kaution d'une Unterkunft, PSA. Projektierung : « 15.000 » volts lu 15, un Bremsweg de « 1.000 » m lu 1 m | Tests, rouge avant | Même lecture (`zahlAusDe`). Un kilomètre garde ses trois décimales : « 12.345 » reste 12,345 | Tests, verts après | FAIT 0fe716b8cd8 |
| 27 | Planspiel : la Menge d'un geste « 1.250 » lue 1,25 ; une hypothèse « 82.5 » lue 825 | Tests, rouge avant | Même lecture | Tests | FAIT 7f47180c428 |
| 28 | **Checkliste et Akte : quand le registre des Akten ne se lit pas, l'écran disait qu'il n'y a pas d'Akte et offrait d'en créer une seconde** | Tests, rouge avant | « Die Akten konnten nicht gelesen werden. » ou « werden noch gelesen » ; pas de bouton | Vu à l'écran pendant la lecture (images) ; la panne complète : tests | FAIT e8f03e9ad99 |
| 29 | Akte : « Nichts offen » sans avoir lu les Akten ; « Wird geladen » sans fin quand les documents ne se lisent pas | Tests, rouge avant | La panne se dit dans chaque liste | Tests | FAIT e8f03e9ad99 |
| 30 | Kontrolle : préparée sans son Aktennummer tant que le registre n'était pas lu ; « QM-Freigabe: offen » sur une panne | Tests, rouge avant | Le bouton attend le registre et dit pourquoi ; « konnte nicht gelesen werden » | Freigabe en panne : vu à l'écran (images) ; le reste : tests | FAIT e8f03e9ad99, en-tête cdece84abd6 |
| 31 | Ouvrir un document pendant une panne : « Dieses Dokument gibt es nicht mehr. Es wurde entfernt … » | Test, rouge avant | « Die Dokumente konnten nicht gelesen werden. » | Test | FAIT e8f03e9ad99 |
| 32 | Akte : les documents portaient le nom interne du modèle (« baustellen-checkliste ») | Test | « Checkliste », « Baustellenkontrolle », « Leistungsnachweis · INFRAGO » | Test | FAIT 4664c591344 |
| 33 | **R5 : « Punkte warten 0, ruhig » avant d'avoir lu** | Test, rouge avant (vu à l'écran par RECETTE) | « wird geladen » ; vaut pour la bande de tous les écrans dont la source se lit à part | Vu à l'écran à 1440 et 390 (images) | FAIT 17f94df633f, 89e901cf5d2 |
| 34 | « 2520 h vereinbart » sans point | Test, rouge avant | « 2.520 h » | Test | FAIT 8bcde946566 |
| 35 | Zahlungseingang d'un Nachtrag : la porte refusait « 1.250,50 » et lisait « 1.250 » comme 1,25. À l'écran, le champ rendait déjà le bon nombre | Test, rouge avant | Même lecture | Test | FAIT 8bcde946566 |
| 36 | Même page, pendant la lecture : « Projekte & Nachträge (0) », et un point vert « Keine geplante Funktion außerhalb des LV … kein Projekt mit LV-Soll » | Vu à l'écran | « (…) » ; le Zwilling attend d'avoir lu | Vu à l'écran à 1440 et 390 (images) | FAIT b31eed083f7 |
| 37 | Checkliste : le brouillon pouvait partir sans son Aktennummer tant que le registre n'était pas lu | Vu à l'écran, test rouge avant | Le bouton attend et dit pourquoi | Test | FAIT c0dd8ce6d79 |
| 38 | Même page, pendant la lecture : la bande « Josan denkt mit » dit « Hier ist nichts zu entscheiden » (`JosanBand.jsx`, commun à tous les écrans, pas à moi) | Vu à l'écran | — | — | À CONFIER |
| 39 | **R5, la vraie cause** : la bande lit seulement la file du serveur. L'app y envoie ses mesures au plus une fois par minute : l'alarme LV, mesurée une seconde trop tard, attendait l'envoi suivant. Mesuré : « 0 ruhig » pendant 55 s, puis 5 | Vu à l'écran | « wird geladen » tant que des points mesurés ici ne sont pas revenus ; « nicht gelesen » si l'envoi est tombé | Vu à l'écran : « wird geladen » pendant 56 s, puis 5 ; tests | FAIT 1292d963c01 |
| 40 | Rechnung brutto : une saisie refusée (« viel Geld ») n'était dite que tout en bas du Los (vu par RECETTE) | Lu dans le code | « Nur Zahlen ≥ 0. Nicht gespeichert. » sous le champ | Vu à l'écran (image), rien écrit en base ; pas de test | FAIT 0f29f944507 |
| 41 | L'attente elle-même : jusqu'à une minute avant de voir les points, à cause du délai d'envoi (`MELDEN_MS`, zwillingZustand) | Mesuré | Pas touché : raccourcir ferait plus d'appels au serveur pour tout le monde | — | À DÉCIDER par COORD4 |

## Essayé à l'écran, sans défaut (monde inventé)
Projet créé, archivé, supprimé (motif et mot de confirmation exigés) · candidat vers Nachtrag, Prüfung, eingereicht, refus sans motif arrêté, genehmigt, abgerechnet avec numéro de facture obligatoire · Nachtrag aus LV (« 1.250,5 » lu juste) · Machbarkeit simulée · Dokumentation créée et enregistrée. Page ouverte avec chefin, projektmanager, statistiker, qm, lnb, teamleiter.
Aussi : les PDF du Projekt, du Nachtrag, du NT-Antrag et de la Dokumentation · import du LV en JSON (fichier faux refusé, bon fichier repris, l'autre Los gardé) · signature, gel, puis nouvelle version de la Dokumentation · montant brut d'un LN dans le Tracker · Nachtrag-Modell : NT-Antrag, Beantragt, Genehmigt, budget 1.800,00 € + 1.000,50 € = 2.800,50 € · prix du Preiskatalog.

**À vérifier dans les vraies données, par qui en a le droit :** des montants de facture ou des Mengen genehmigt mille fois trop petits, enregistrés avant la correction 25. Je n'ai pas lu la prod.

## Le champ Menge et Betrag du formulaire Nachtrag : rien à changer
Ils passent par le champ de la maison (`ZahlFeld`), qui rend déjà un nombre écrit avec un point. Y remettre `zahlAusDe` ferait de « 1.125 » 1125. Laissés tels quels.

## Lu, sans défaut trouvé pour « 1.250 »
Material (Miete, Verlust, Verbrauch), Unterkunft (Verträge, Entscheidung, Parameter), Statistik et Wirtschaft, Baustellen-Postfach, LV (import et texte), Bußgeld, les champs Kraftstoff qui utilisent `ZahlFeld`. Les écrans Lexoffice refusent « 1.250 » au lieu de le lire faux : laissés. Le Lohn est à P7.

## Pas essayé
Import Excel du LV, impression, paiement d'un LN dans le Tracker, Mehrleistung depuis le Kasten. Lignes 26, 27, 29, 31, 32, 34 et 35 : tests seulement. Écrans Akte et Checkliste quand le registre des Akten est en panne complète : tests seulement.

## Compte du 23.12.
Trouvés 41 lignes · corrigés 34 · restants 7 (n° 9, 10, 11, 12, 14, 38, 41).
