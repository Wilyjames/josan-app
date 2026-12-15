# Liste des valeurs interdites de la maquette (verboten.json)

## Ce que c'est

`verboten.json` liste 75 fragments que la maquette Planspiel V23 affiche alors que l'app dit autre chose. Le test de sûreté
doit vérifier qu'aucun `muster` ne trouve de correspondance dans le HTML rendu par l'app.

Chaque entrée contient les champs `id`, `quelle`, `maquette`, `app`, `muster` et `profil`, plus un champ ajouté, `fundstelle`,
qui indique où le fragment a été trouvé. `muster` est une source RegExp JS, sans drapeau. Elle est compatible ES2018,
car l'entrée `sakra-vor-ort` utilise un lookbehind.

## Comment la liste a été construite

1. Lecture de `audit/befund-profile.json` : la `lesehilfe`, les 192 écarts par profil, les 17 `allgemein` et les 11 `app_unstimmigkeiten`.
   Seuls les écarts `falsch`, `veraltet` et `ungenau` ont été retenus, et seulement ceux qui ont un libellé ou un chiffre net.
   Lecture ensuite de `FOND-V23.md` (E1–E6, §6, §8).
2. Chaque fragment a été cherché par grep dans les textes de la maquette. Les sources fouillées sont les JSON demandés
   (`daten.json`, `stadt.json`, `element-motor.json`, `zahlen-register.json`, `stadt/*.json`), puis les sources JS qui produisent
   le texte rendu (`plan/*.js`, `stadt/*.js`, `*.js`) et le paquet `veroeffentlicht/index.html`. Beaucoup de phrases ne
   vivent que dans des gabarits JS, par exemple `vorn ${n} Hebel als Knöpfe` ou `["Zeilen im Katalog", last]`.
   Pour celles-là, le test se fait sur une phrase rendue à partir du gabarit et des données actuelles (`stadt.json`), et
   `fundstelle` l'indique par « Vorlage gerendert ».
3. Contrôle négatif. Aucun `muster` ne trouve de correspondance dans le code de l'app (`src/**/*.{js,jsx,json,ts,tsx}`,
   sans `planspiel1215` ni `__tests__`), ni dans le champ `app` de sa propre entrée. Ce contrôle a été fait en Python et
   en Node (`new RegExp`). Résultat : 0 correspondance dans l'app pour les 75 motifs.
4. Les motifs sont ancrés sur des mots. Pour les chiffres, on utilise `(?!\d)` plutôt que `\b`, parce que le texte rendu
   colle souvent les cases (« Hebel0Vertretung »). Les mots que l'app emploie aussi sont exclus explicitement :
   - « ohne Hebel » ne correspond pas devant « wird kein Ziel gesetzt » ;
   - « Sakra vor Ort » ne correspond pas après « dem » ni « laut », deux tournures qui existent dans l'app ;
   - pour « Bedingung „Person in Ordnung“ », les guillemets sont obligatoires, donc le motif ne prend pas « Bedingung: Person in Ordnung » de « Mein Regelkreis ».

## Points d'attention

- **Nombre de Hebel d'avant V23.** Les valeurs « Hebel 7 / 10 / 1 / 0 / 2 » viennent des citations de l'audit
  (maquette du 15.12, 14:34 Z). Les fichiers actuels ont déjà les listes Kap. 11 de l'app (`stadt.json`, patch 0002).
  Ces entrées sont gardées comme garde-fou, et leur `fundstelle` le signale. Seul le Projektmanager reste faux
  aujourd'hui : 3 Hebel dans la maquette, 4 dans l'app.
- **Conflit entre FOND §8 et befund lohn#4.** FOND veut que le Soll de la paie (Glied 6) ne s'affiche jamais, d'où
  `Soll · Bahnhof 6` et `Soll-Tafel am Tresor` (E6). L'audit montre que l'app laisse régler le Soll des Ziele Lohn et la
  Frist « Ziel Lohn: Vorschüsse ». Seules les phrases qui nient ce réglage sont interdites (« nie einstellbar »,
  « nicht bedienbar », « grau und ohne Bedienung » pour la Frist et la Stellschraube). « Lohn bleibt außen: grau, kein Link »
  reste permis.
- **Faux positifs possibles.** `Zeilen im Katalog 190` et `… 132` sont des nombres faux dans la maquette, mais ce sont les
  bons totaux de la matrice de l'app pour QM et pour Fahrgemeinschaft. L'app ne les affiche pas sous l'étiquette
  « Zeilen im Katalog ». Pour Lohn, le motif est ancré sur « bekommt 190 Zeilen des Katalogs ».

## Écarts de l'audit qui n'ont pas pu devenir un motif

| Écarts | Pourquoi |
|---|---|
| Tous les `fehlt` (73 : 70 par profil + allgemein#4, #14, #17) | C'est une absence dans la maquette, pas un texte faux : il n'y a aucun fragment à interdire. |
| Nombre de Hebel teamleiter#1 (3), lnb#1 (3), verwaltung#1 (5) | Ces chiffres sont les bons comptes d'autres profils dans l'app (Fahrgemeinschaft et Statistiker 3, GF et QM 5) : « Hebel 3 » ou « Hebel 5 » ferait de faux positifs. |
| Hebel par Ziel (chefin#10, teamleiter#9, einsatzleiter#10, verwaltung#12, lnb#9, projektmanager#7, kraftstoff#10, material#10, unterkunft#9, fahrgemeinschaft#9, qm#12) | Les libellés (« Abwesenheit klären », « Blockade lösen »…) sont de vraies options du Ausnahmen-Regler de l'app (OPTION_ZEILE). L'erreur porte sur l'ordre et le rattachement, pas sur un texte. |
| Stellschrauben de Soll par Ziel que l'app n'a pas (chefin#2, master#2, einsatzleiter#2, verwaltung#2, material#2, fahrgemeinschaft#2, qm#2) | Les noms sont de vrais textes de Ziele de l'app. L'erreur est l'existence du champ. La règle associée « Fälle ≤ Soll → » est couverte par `ziel-faelle-le-soll`. |
| master#5 (Soll System en Std.) | « Std. » et « zugelassene blockierte Stunden je Woche » valent aussi, à juste titre, pour les 6 autres Bedingungen : aucun ancrage propre à System. |
| Échanges avec le Mitarbeiter (chefin#13, teamleiter#12, einsatzleiter#13, lohn#14, verwaltung#15, kraftstoff#13, fuhrpark#12, material#12, allgemein#13) | Les titres sont de vraies lignes du catalogue de l'app. Les comptes (« 9 Einträge », « 0 ») sont trop génériques. |
| teamleiter#10 (« Hält: Organisation »), projektmanager#8, lnb#10, statistiker#7 (Bahnhöfe) | C'est une erreur de structure. Les mots (« Organisation », « Beauftragt », « Bilanz », « Nachgewiesen ») sont ceux de l'app. |
| material#8, fahrgemeinschaft#7 (Ziel non scindé) | « Ziele 2 » et « Ziele 1 » sont génériques. Le texte du Ziel non scindé existe tel quel dans le Regler de l'app. |
| qm#13 (nom « QM »), mitarbeiter#4 (« Der Mitarbeiter », « Vertretung keine ») | Trop courts ou trop génériques : faux positifs certains. |
| allgemein#7 (« Vertretung X (Vorschlag) ») | Les 15 propositions sont justes. Seul l'affichage diffère, et aucun texte n'est propre à la maquette. |
| app_unstimmigkeiten 1–11 | Ce sont des contradictions internes à l'app, pas des valeurs de la maquette. |
| FOND E1 (source de 252) | Le chiffre 252 est juste (copie prod). Seule l'attribution de la source dans les notes est fausse, et elle n'est pas rendue. |
| FOND E2 (« les 9 étapes Lohn ») | La maquette distingue déjà 7 `lohn` et 2 `vier_augen` (`listen.json`, `offen.grund`). Aucun fragment faux n'a été trouvé. |
| FOND E4 (banc moteur) | Échec d'un banc, pas un affichage. |
| FOND E5 (9 étapes à un profil déduit) | C'est un rattachement dans la structure (champ `p`). La phrase qui l'accompagne (« Lohn-Schritt: … festen Liste der Lohn-Wache ») figure telle quelle dans `src/modules/tagesbericht/profilVerteilungV2.json` de l'app : elle a été retirée pour éviter un faux positif. |
| FOND E3 (signaux du Teamleiter) | Couvert seulement par la liste des 5 destinataires rendue dans la fiche du signal. « Meine Signale 6 » n'a pas été retenu : dans l'app, ce compteur compte les signaux ouverts et peut valoir 6. |
