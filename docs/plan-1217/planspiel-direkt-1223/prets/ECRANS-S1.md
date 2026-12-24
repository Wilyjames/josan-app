# ECRANS-S1 · Josan, Assistent, Suche, Durchführung, Stunden, Abwesenheit, Urlaub, Anträge (24.12.2026)

AVANT : a638160e5ba avec les clés du 22.12. AUJOURD'HUI : production h112b (aeadb438519), avec les clés du jour, `css:info_unten_1223`, `seite:ein_block_1224` et `planung:kasten_fluss_1121` éteintes. App montée, monde inventé, 1440 et 390. Profils : Geschäftsführung, Einsatzleitung, Verwaltung, Lohn, Teamleitung. Chaque titre, onglet, tableau, champ et bouton, onglets compris.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Toutes les pages, en bas | « Josan denkt mit », sa phrase, « Lage öffnen » | parti, puis derrière un clic | `seite:ein_block_1224` et la ligne courte du 23.12. ; aucun ordre du Chef ne le demandait | 168c4e86904 |
| Durchführung, 1440 et 390 | « … übereinstimmende gesammelt feststellen » et les contradictions Plan / Ist au-dessus des Beendete Schichten | tout en bas (2820 au bureau) | `css:neu_unten_1221` | 5f688365560 (1321 au bureau) |
| Zeiterfassung, 390 (aussi Abwesenheiten › Zeiterfassung) | toute la semaine dans la page | trois Schichten visibles, le reste dans une boîte qui défile | bcfefa2e3be, `.ze-gitter` dans ln.js | déjà réparé par CSS-TELEFON : 8670d4f4902, dans c4/zurueck-telefon-h108-1224 @ 6b4f26ff60c ; vérifié ici : la semaine est de nouveau dans la page |
| Anträge, 390 | Genehmigt, Abgelehnt, Storniert et Check-in-Protokoll ouverts | fermés | SecFalte, 23.12. | déjà réparé par CSS-BUERO : 3f80f62895e (aussi dans 219cc10cf6a) ; vérifié ici : les quatre sont ouverts |
| Lohn automatisch | la table du mois à 1063 (1440) | à 2127 | Prüfassistent | A5 : f5afe7c26bf ; pas vérifié ici |

**Rien ne manque** : Abwesenheiten, Urlaub, Bestätigungen (les onglets d'Abwesenheit), Josan-Assistent, le volet Josan (1440 et 390) et la recherche (« Enno », « Testdorf », « Urlaub », « TÜV » et champ vide ; Geschäftsführung et Teamleitung).

**Changé, et laissé tel quel**
- Durchführung : 46 lignes au lieu de 58 ont « anwesend », Ist von et Ist bis. Les 12 autres sont des Schichten à venir ; elles disent « kommt noch » et gardent « abwesend ».
- Anträge : les listes descendent d'environ 240, parce que « Ersatz suchen » est maintenant sur la carte.
- Anträge, « … Tauschantrag wartet auf die Entscheidung » (dans la liste de K7) : cette carte informe seulement, elle n'a aucun bouton de décision. Elle était déjà en bas le 22.12. (4391). L'ordre du Chef du 21.12. met les informations en bas : elle reste. La liste Schicht-Tausch, avec ses boutons, est à sa place.
- Mots changés : « Abwesenheit ungeklärt » dit maintenant « Abwesenheit zu bearbeiten ».

**Trouvé en passant** : la recherche écrivait la date d'une Entscheidung « 2026-12-22 ». Corrigé en 6626b03a415 : 22.12.2026, et on la trouve en tapant l'une ou l'autre forme.

**Pas regardé** : les fenêtres qui s'ouvrent dans ces écrans, 768, et un vrai téléphone.

## Suite, 09:45 (production h139 avec mes quatre lots réunis dedans)
- **La bande est-elle en double ?** Non. Une seule par page, et une seule fois « Lage öffnen » : Mein digitaler Zwilling, Zwilling-Steuerung, Durchführung, Bestätigungen, Lohn-Monat, Urlaub, Assistent, Zahlen-Cockpit, Material, Plan, Anträge ; Geschäftsführung à 1440 et 390, Einsatzleitung à 1440, Teamleitung à 390. Aucune bande sur la Lage ni sur Entscheidungen. La page Leitwerk elle-même n'a pas été ouverte.
- **Tableau de RECETTE, mes cinq lignes** :
  - Abwesenheiten « Abwesenheit ungeklärt » : visible sans clic, sous le nom « Zuerst: Abwesenheit zu bearbeiten ».
  - Anträge « Schichttausch wartet auf Entscheidung » : visible, sous le nom « Ein Schichttausch wartet auf deine Entscheidung ».
  - Unbestätigt « Schicht nicht bestätigt » : visible, « Zuerst: Bestätigung noch offen ».
  - Unbestätigt « … Schichten halten voraussichtlich nicht » : là. Le nombre est passé de 5 à 1, parce que les Schichten déjà commencées ou passées ne comptent plus ; la carte le dit.
  - Unbestätigt « Als entschieden markieren » : non retrouvé, ni dans l'ancienne version ni dans la nouvelle, avec mes profils (Geschäftsführung, Einsatzleitung). À RECETTE de dire avec quel profil.

## Le nom d'une Untersuchung dans la réponse de Josan
Demandé par COORD4. Onze phrases posées pour chacun des quinze profils du bureau, monde inventé, code de la production h139.

| Profil | Lit le nom dans la réponse de Josan | A `dokumente.medizinisch.select` |
|---|---|---|
| Administrator, Geschäftsführung, Verwaltung | oui (« Was fehlt … um planbar zu sein? », « Warum ist … nicht planbar? », « Wer ist nicht planbar? », « Bei wem fehlt ein Nachweis? », « Welche Nachweise hat …? », « Wer ist gesperrt? ») | oui |
| Les douze autres | jamais ; refus, ou « Pflichtnachweis » | non |

Josan ne montre donc à personne un nom que ses droits ne lui donnent pas. Rien changé. `profile-eigene-1223` est vert sur h139 (UTC et Berlin) : il nomme ces trois profils. La règle lit le droit lui-même ; la liste des trois sert seulement quand la table des droits n'est pas lue.

## Relevé refait, 24.12. 13:00 (production h198, avec le bon « avant »)
AVANT : a638160e5ba avec les clés du 22.12. corrigées (CLES-AVANT-1222-CORRIGE). AUJOURD'HUI : h198 (e5acfea4572) et le lot 2329e470d26, clés de la production. Onglets compris.
Profils : Geschäftsführung, Einsatzleitung, Verwaltung, Teamleitung à 1440 et 390 ; Lohn à 1440, et ses Anträge à 390.

| Écran | Avant | h198 | Remis |
|---|---|---|---|
| Zeiterfassung, 390 (Durchführung et Abwesenheiten) | toute la semaine dans la page | dans une boîte de 624 pour 22 626 | ab6c06c7c1b. La réparation 8670d4f4902 est notée « EN LIGNE » dans BRANCHES.tsv : elle ne l'est pas ; le grand lot qui la porte (488ada20abf) attend |
| Anträge, 390 : Schicht-Tausch, Vorschuss, Check-in-Protokoll | entiers | chacun dans une boîte de 390 | ab6c06c7c1b, vérifié à l'écran |
| Lohn automatisch, 1440 / 390 : la table du mois | à 1428 / 2356 | à 2444 / 3355 ; à 390 elle défile dans une boîte de 316 (6 264 dedans) | pas fait ici ; écran d'A5, sa réparation f5afe7c26bf est dans « À poser » |

- **Rien ne manque** ailleurs : Abwesenheiten, Urlaub, Bestätigungen, Durchführung, Assistent, Anträge. Mots changés seulement : « Abwesenheit ungeklärt » → « Abwesenheit zu bearbeiten » ; « nicht abschließbar » → « Schichten nicht abschließbar » ; « Digitaler Zwilling » → « Leitwerk ».
- Anträge, 390 : Genehmigt, Abgelehnt, Storniert et Check-in-Protokoll sont ouverts ; un toucher sur le titre les ferme.
- **Leitwerk** (Geschäftsführung, 1440 et 390) : « Lage öffnen » y est une seule fois, tout en bas. Rien en double.
- **Recherche** (Geschäftsführung, 1440 : « Enno », « Testdorf », « Urlaub », « TÜV ») : tout ce qu'elle trouvait le 22.12. y est, et plus (Entscheidungen, nombre de Treffer). À 390 et en Teamleitung : pas comparé cette fois, mon banc n'a pas ouvert la recherche au téléphone.
- **Volet Josan** (Durchführung et Abwesenheiten ; Geschäftsführung 1440 et 390, Einsatzleitung 1440, Teamleitung 390) : « Jetzt zuerst » avec « Öffnen », la question, « Ganzes Gespräch öffnen » sont là. Sous « Was Josan hier sieht », la ligne qui répétait la même Abwesenheit est remplacée par le cas le plus pressant.
