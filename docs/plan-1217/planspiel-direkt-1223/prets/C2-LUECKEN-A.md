PRÊT · faelle_werkzeug, faelle_a · c2/direkt-luecken-a-1223 @ 351e9d61af8ac69f7d774258ecf9a81fb4ac17c9 · égalité 148/159, les 11 écarts sont voulus · 8 ms et 330 ms
PRÊT · vergangen, faktdaten (+ bauer/zeitreise) · c2/direkt-vergangen-1223 @ b39e44682053c4aac0f7f1e57dcc5a1c62b588f2 · Teile neufs, sans original à comparer : 52/52 tests · 119 ms et 75 ms
FINI pour la ligne 12 (f0, f2, f3, et la part « Zusage fehlt » de f9). Partage convenu avec C2-PS-WENN-EINS : lui les cas 7 à 25, f4, f6, f7, f8 et le reste de f9.

- **Migration à poser** : 20261222160100_planspiel_fassung_fakten_1223 (inverse jointe). Une fonction de lecture, aucune table, aucune clé. Raison : `zwilling_fakten` est fermée au navigateur, et `zwilling_fakten_lesen` écrit et ne rend que ses propres faits. Direction et Administrator seulement ; un fait protégé ou du seul Lohn garde type, état et dates, son titre et ses données restent fermés. Sans elle, les Fälle disent « nicht gelesen ».
- **Livre** : `faelle_werkzeug` → FW, FAKT, MELDTYP, ORTP, WK. `faelle_a` → FAELLE_A = { faelle (0 à 6 cas), nichtGelesen: [{ sorte, grund }] } : une sorte illisible se dit, les autres restent.
- **Besoin** : BAU, ST, K1216, ABL, VERLAUF, KO, WO, FUNKNAME, SK, EIN, SP, VORSCHLAG, HEUTEROT. EIN.stand doit porter `fuhrpark` : sans lui, aucun calcul de véhicule (le cas TÜV donne alors sa raison « Der Fuhrpark ist nicht gelesen. »).

| Cas | Règle qui le trouve |
|---|---|
| 1 niemand eingeteilt | Schichten de la semaine, dès aujourd'hui, sans personne ; le chantier avec le plus d'heures |
| 2 Stelle unbesetzt | moins de personnes que le plan n'en demande pour une fonction |
| 3 Zusage abgelehnt | condition « Bestätigt: abgelehnt am … », jours à venir. Avant : la première personne « blockiert », donc aussi une simple absence |
| 4 Zusage fehlt | toutes les personnes sans réponse ; le calcul suit celle qui a le plus d'heures |
| 5 TÜV abgelaufen | véhicule au TÜV passé ; Schichten à venir dont c'est le seul véhicule |
| 6 kein passendes Fahrzeug | point rouge du jour dû au véhicule, sinon première Schicht à qui le Vorschlag donne un autre véhicule |

Une sorte absente ne donne aucun cas. Chaque cas porte `sorteId` et `rechnung` { ids, ev, kand, wenn }.

**Les 11 écarts** : 10 au cas 2, où l'original porte des valeurs écrites à la main (lieu, heure, durée, fonction, personne retirée) que le Teil calcule ; 1 au cas 6, « 0 Schichten der Woche » n'est plus affiché. Pour les autres cas, les valeurs écrites à la main dans l'original ont été remplacées par celles de ce monde avant de comparer : l'égalité y prouve les calculs (options, candidats, suites, Abläufe, histoire), pas le choix du cas. Le choix est prouvé par les tests, à deux dates. Dans ce monde, le refus, le point rouge du véhicule, trois faits et l'histoire ont été ajoutés à la main, faute d'exister dans la semaine d'exemple.

**Pour C2-PS-WENN-EINS** : FAKT[].erste_am et letzte_am sont des textes ISO, frist est « JJJJ-MM-TT ». FW donne aussi `meldung(typ, text)` et `nachZeit(liste)` pour les historiques de f9. Tes retouches de f9, déjà écrites par sorte : C2-LUECKEN-A-f9.js.txt, à côté.

Tests : 23/23 en UTC et à Berlin (dont PGlite pour la migration), eslint 0, --pruefen à 0, lot_fini CONTROLE-OK.

## Réserve R3 : dates, semaines, noms, plaques et numéros en dur, 23.12. à 02:00

Recherche de texte dans les 27 branches direkt poussées à cette heure (fichiers neufs ou changés, hors tests et commentaires) : dates, numéros de semaine, `|bloc|jour`, `schicht:n-n`, identifiants de base, plaques, jours nommés, marques ‹…›, et les 16 noms réels que les scripts d'origine portaient (ces noms cherchés aussi dans les tests). **Rien trouvé.** Les seuls `Date.now()` mesurent une durée. Limite : un nombre écrit à la main dans une phrase (« sechs Schichten ») n'est pas vu par cette recherche.

Noms livrés : aucun résultat livré par deux Teile.

## L8 « Le passé » et L16 « Les dates d'un même fait », 23.12.

**Écran** (dans `seite/`) : `vergangen.js`, `faktdaten.js`, `stil-zeit.css`. Fichier commun touché : `reihenfolge.txt`, deux lignes après `dokumente.js`. Sans les blocs `woche` et `daten`, la page reste comme elle est.

**Données** : `vergangen` (braucht Q, gern VERLAUF) → VERGANGEN ; `faktdaten` (braucht Q, gern VERLAUF) → FAKTDATEN ; Bauer `bau-zeitreise` (braucht KENN, gern VERGANGEN, FAKTDATEN) → Z_woche, Z_daten, soit ZUSATZ.woche et ZUSATZ.daten. Mise à jour en direct : `WOCHE.setzen(neu)` et `FAKTD.setzen(neu)`. Aucune migration à moi ; la branche part de c2/direkt-rest-1223 @ d1c65bf4807, deux commits plus récents y manquent (d29b639bb5a, 1ee0d208850).

- **L8** : « Verlauf », bouton « Wochen davor », puis une des 12 semaines. Toute la carte suit : gares en heures, chantiers, grues, bandeau « Wiedergabe · KW … ». Une maison, un chantier, une personne touchés répondent pour cette semaine. Toute action ramène à aujourd'hui.
- **Depuis ta dernière visite** : nombre d'entrées nouvelles et leur liste, dans « Verlauf ». Retenu sur cet appareil seulement.
- **L16** : « Wann war was? » sur la fiche d'un objet : Passiert, Gemeldet, Eingetragen, Gültig. Une date absente dit « nicht eingetragen », « nicht gelesen » ou « hält die App nicht fest ».

**Limites** : pièces, objets et chiffres d'une maison ne sont pas gardés pour le passé, la page dit « nicht gelesen ». Personnes et véhicules y sont gris pour la même raison. Un nom porté par deux personnes montre les Schichten des deux, et le dit. Une Schicht sans personne n'a pas de dates. Dans le monde inventé, le journal est vide et 143 objets sur 340 ont des dates.

**Contrôle** : 52/52 tests UTC et Berlin, eslint 0, --pruefen à 0, lot_fini CONTROLE-OK. Page essayée à 1440 et 390 : 36 contrôles sur 36, 0 erreur, et tout revient à l'identique en quittant la semaine. **Cet essai utilisait des positions de remplacement et des blocs `woche`/`daten` inventés** : je n'ai ni la vraie carte ni `module.json`. À revoir une fois sur ta page.
