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
