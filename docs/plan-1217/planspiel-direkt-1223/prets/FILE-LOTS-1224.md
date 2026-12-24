# FILE DES LOTS — un lot, une mise en ligne (ordre du Chef, 24.12. 06:51)

Dès qu'un lot est prêt : **une ligne en bas de « À poser »**, poussée tout de suite. COORD2 lit ce fichier toutes les dix minutes, le pose seul, puis écrit l'heure dans « Posés ».
La branche contient la production du moment (`git merge` de la dernière version de « Posés »), rien d'autre qui ne soit pas prêt. Pas de réunion de plusieurs lots. Pas d'attente d'un « BON ».

Forme : `sha | branche | ce que le Chef verra, une phrase | migration (dossier) ou — | clé et valeur, ou —`

## À poser
- 534ebbaf9db (remplace f808ac27e33) | c4/h98-lohn-kette-1224 | La paie avec le jumeau, jusqu'à l'Auszahlung | 20261224000600, posée dans les deux bases à 07:14 | aucune clé neuve
- e3a244494f693df9e559d6c1c7fbc135457af06d | c4/lot-ja-recht-1224 | « Ja » à un ordre : le droit se vérifie d'abord, un compte sans droit n'apprend plus rien de l'ordre (rien de visible pour le Chef) | 20261224001700, seule (supabase/migrations) ; attendre « kein warning » | —
- cddc6a537dd (cddc6a537dd0e0c31104273ea5883239e1c2bce5) | c4/lot-prognose-3000-1224 | Prévision dès la première semaine mesurée, avec le nombre de semaines sur lequel elle s'appuie ; la Spanne vient avec la deuxième. Remplace 9a5105c20ba, à ne pas poser | — (20261224003000 est déjà dans les deux bases ; 20261224001800 ne se pose jamais) | aucune clé neuve
- aeec8da58d62b86bc3ca4d2b6398727713af034a | c4/h98-eine-zahl-1224 | Au téléphone, les trois premières choses de « Bei dir » se lisent à 1,6 s pendant que l'app se charge ; Koordination, Radar et bouton J disent le même nombre ; contient aussi 626af639c0c de Z0 (un nombre pas fini dit « Wird gezählt ») | — | —
- **ATTENDRE, ne pas poser 308c2b829d3** (décision de COORD4, 07:26Z) | c4/h98-krank-gearbeitet-1224 | Krankmeldung et Schicht le même jour ; Z4 ajoute : parti malade en route, les heures faites sont payées comme travail et le reste de la Schicht comme Krank. Son nouveau sha remplace cette ligne | — | `lohn:krank_tag_antwort_1224`, à allumer seulement avec le nouveau sha
- 7dddbe4a723ccead99ba7e0bdd537266e5e32285 | c4/h98-typ-unbekannt-1224 | Ketten et faits publiés : un papier dont le type n'est plus dans les Stammdaten s'appelle « Dokument » avec sa date, même si son nom paraît anodin ; qui a le droit médical lit le vrai nom | 20261224003100 (supabase/migrations), avec l'app, après 20261224000400 qui reste telle quelle ; inverse dans supabase/rollback | aucune clé
- 8de4f3902e2d2bcae13082105232bc1265300e05 | c4/sakra-filter-zurueck-1224 | Sakra, « Zeiterfassung — mein Team » : les trois choix Baustelle, Person et Erfasst von sont de nouveau là, comme avant le 23.12. | — | —
- ee341c9ac831b3ee6efa211307ebff0da411eea0 | c4/s2-ecrans-h108-1224 | Team : la liste des chats a repris sa hauteur, les Baustellen remontent, la page ne glisse plus. Baustellen-Postfach au téléphone : toutes les sections sont de nouveau ouvertes, « Dokument hinzufügen » compris ; les jours des LN attendus se lisent sans clic | — | —
- bbe139722035f9abad0d148a3606155abf181f03 | c4/s2-ln-karte-oben-1224 | Baustellen-Postfach au bureau : la carte des Leistungsnachweise attendus est de nouveau en haut, comme le 22.12. (se réunit sans conflit avec ee341c9ac83 et 01beac38482) | — | —
- **ORDRE DU CHEF** : 1ffcc6638ed0c45704b902c260a5c14f755428bf | c4/lage-alles-sichtbar-1224 | Lage : Festgestellt / Prognose, Umfang, Offene Schichten, Überfällige, Stornos, Ursache prüfen, Optionen vergleichen, les Einsätze (Liste, Karte), Signale et Vertretung sont de nouveau visibles sans clic, sous le haut qui ne change pas | — | aucune clé neuve ; aucune éteinte
- 9e66eb150210def875c1d78f41e0e9a26ba235fe | c4/h98-ma-zone-prod-1224 | Mitarbeiter : un téléphone réglé sur Londres ou New York montre la bonne semaine et toutes ses Schichten ; avant 5 h, « Schöne Nacht » partout ; la date d'un changement en TT.MM.JJJJ | — | —
- 7cc33262f9d2d07452da2712f7a2169812fc6035 | c4/z2-ecrans-1224 (après 3f80f62895e, réuni dedans, et b57acb64781) | Bureau : la liste des chantiers de Kosten & Erlöse et « Erlös je Schicht » de Wirtschaft sont de nouveau entières ; la colonne Potenzial du Pilotage se voit de nouveau ; une ligne en tête mène aux cartes du Zwilling | — | —
- 9f7b1d06919d194ad61deef5299efa7191d14409 | c4/z2-leerstand-1224 (sur b57acb64781 ; se réunit sans conflit avec 7cc33262f9d) | Kosten-Zuordnung : « Vorschlag annehmen » et « Ablehnen » reviennent sur les lignes Leerstand ; le montant reste une seule fois en Gemeinkosten | — | —
- deb8805f581a0c8aeca1c709ca596d5fdd9972c3 (remplace d8f53148870) | c4/lot-bancs-rouges-1224 | Rien de visible : seize bancs du serveur, rouges sur la production, remis au vert (essais et liste des écarts seulement, aucun code de l'app) | — | —
- **ORDRE DU CHEF** : 7aa0253bf3269e4475389055dcc9f359730da275 | c4/entscheidungen-sichtbar-1224 | Entscheidungen : la recherche, les cinq filtres et Öffnen, Übernehmen, Delegieren, Schließen, Dossier de chaque carte sont de nouveau dans la page, en haut, sans clic ; les décisions avec Lösungsweg et la paie suivent dessous | — | aucune clé neuve ; aucune éteinte
- **ORDRE DU CHEF** : 8a9d5909807b95dfd1af062321dda61ec8d8c905 | c4/ma3-ecrans-1224 | Mitarbeiter, Anträge › Leistungsnachweise : toutes les lignes acceptées sont de nouveau là, dans une boîte qui défile, au lieu de dix et « Alle zeigen » | — | —
- f5afe7c26bf3a34fb9e1b6b0232b513213cbf04c | c4/lohn-ecrans-1224 | Lohn-Monat : « Aggregat ablegen » et ses périodes de nouveau en haut ; Lohn (automatisch) : le Prüfassistent de nouveau entier. Contient les écrans remis par CSS-BUERO (3f80f62895e) : poser celui-ci suffit | — | —
- a1265b3457b7cd0af1cda45ab83c238f129cd32b | c4/material-zurueck-1224 (sur b57acb64781) | Material : l'Echtzeit-Übersicht (Material-QR) montre de nouveau 200 lignes au lieu de 60, et 10 au téléphone ; au téléphone, un article planifié tient en trois lignes, tout se lit | — | —
- d18ac77c013b596cd4a756a3710b2a0ec2e4076c | c4/h98-lohn-entscheidungen-1223 | Entscheidungen, « Übernehmen » : à deux en même temps, une seule décision compte et l'autre voit laquelle et par qui ; après une panne, le reste nomme chaque pas ouvert, « Plan senden » compris ; ce qui est déjà en place compte comme fait (Z3 ; contient b57acb64781) | — | —
- bd00539945061e634d2b8f4ab764043531106d1c | c4/akte-verbunden-offen-1224 | Akte d'une Baustelle : ce qui y est relié (Schichten, LN, Aufgaben, Fahrten, Marge) se lit de nouveau sans clic, comme avant le 23.12. | — | —
- d67aba7cb778019e2a408364af96bc4bcdfdefda | c4/lot-verlauf-sparsam-1224 (sur 5377c162bdf) | Verlauf : ouvert, il demande toutes les 30 s seulement les nouvelles lignes ; après une panne il redemande à 30, 60 puis 120 s, et tout de suite au toucher ; un Verlauf de plus de 5000 lignes n'est plus relu en entier | — | —
- 08acdc77901c048095039ccd1890d1c43f7f06b5 | c4/lot-buero-leer-1224 (contient d67aba7cb77, donc après lui ou à sa place) | Bureau : quand le serveur refuse une lecture, Fuhrpark, Unterkunft, Projekte, Finanzen, Lohn, QM, Anträge, Kraftstoff, Material et Bestätigungen disent « nicht gelesen » avec « Erneut laden », au lieu de « 0 » ou « alles in Ordnung » | — | —
- 168c4e86904076ac9a0714c80b56ac17f3c2f64e | c4/josan-band-zurueck-1224 | « Josan denkt mit … Lage öffnen » est de nouveau visible au bas de chaque page (il avait disparu avec le bloc unique, et son bouton était caché derrière un clic) | — | aucune clé neuve ; `seite:ein_block_1224` allumée ou éteinte, la bande est là
- 0f450ec64e5c69f508a1ecd21b8437f5a835ad16 | c4/josan-kannst-du-1224 | Josan : « Kannst du (Person) morgen einplanen? », « Könntest du … », « Bitte … » préparent de nouveau l'ordre au lieu de répondre « nicht sicher verstanden » | — | aucune clé neuve (`josan:zwilling_eins_1223`, déjà allumée)
- **ORDRE DU CHEF** : 5bcff9c0115f56bc2553692819b1183ba4f9fd1e | c4/gfcockpit-sichtbar-1224 | Zahlen-Cockpit : la Kette der Stunde, Festgestellt / Prognose, les Einsätze, les Kennzahlen, la Bilanz et les exceptions sont de nouveau ouverts, à leur place ; au téléphone aussi le Mitarbeiter-Dashboard | — | —
- **ORDRE DU CHEF** : e01ed41bd90a0815ad33edc0746c4333edac0e6c (contient 8a9d5909807) | c4/ma3-tank-material-1224 | Mitarbeiter, Tank et Material : le titre est de nouveau en haut, l'explication reste en bas mais se lit sans toucher | — | aucune clé neuve ; `ma:platz_1223` reste allumée

## En cours de pose
- 21aa09a3b16 | c4/h98-ma-abend-1224 | Mitarbeiter : clavier ouvert dans le chat, grande écriture, Unfallmeldung refusée | — | —

## Posés (production, heure de Berlin)
| Heure | Version | Lot |
|---|---|---|
| 06:57 | e693a0bb127 | h104, réunion (la dernière) |
| 07:05 | 73884fbbf7f | h105 = c4/h98-naechste-1224 @ e95490ce4d8, avec trois clés à 07:10 |
| 08:09 | 5377c162bdf | h109 = c4/planungsassistent-oben-1224 @ e23292700f3 ; `seite:ein_block_1224` éteinte en production à 08:10 (test 08:07) ; `planung:kasten_fluss_1121` éteinte à 08:00 |
| 08:13 | clé seule | `css:info_unten_1223` éteinte (test 08:12, production 08:13:42) : ordre du Chef, « Remets exactement le plan assistant complet comme c'était avant » ; Optimierbar, Planungsqualität, Matrix, Reihenfolge, Plan / Ist remontent. Ne pas la rallumer. |
| 08:17 | 9b842e391e9 | h111 = longues listes @ 01beac38482 |
| 08:21 | d486095fc0f | h110 = « Vorbereitete LN der Projekte » @ 4fb394e9b20 |
| 08:28 | 8d1c9e63159 | h120 = Lexoffice @ cf9c9ac91d8 |
| 08:30 | base seule | 20261224001100, 001200, 001400, 001500, 001600, 001900 dans les deux bases ; empreintes neuves, réponses identiques par rôle avant et après (contrôle en lecture), sauf 1900 : empreinte seulement |
