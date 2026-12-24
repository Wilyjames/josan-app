# Écrans cassés : les retrouver tous et les remettre (24.12., ordre du Chef)

Le Chef, mot pour mot : « avant de faire les changements, tu dois d'abord regarder ce qui était là. Tu dois faire le changement en fonction des fonctions et des écrans qui étaient là. […] Tu dois chercher tous les écrans que tu as cassés dans tous les modules et les remettre. […] Tu dois faire un inventaire de tous les écrans que tu as cassés, de tous les écrans que tu as enlevés et tu me les remets dans tous les modules. »
Et : « Remets urgemment le planning assistant comme c'était dans son ancienne version […] en haut du planning. »

## Ce qu'on sait déjà
Entre a638160e5ba (production du 22.12., 05:11) et e693a0bb127 (production du 24.12.), aucun écran n'est effacé du code. Ils sont repliés, descendus, cachés, vidés, ou leur porte a changé. Donc : regarder l'app montée, pas seulement le code.

## Méthode, la même pour tous
1. AVANT : a638160e5ba, avec les clés de production d'alors (src/__tests__/recette-60-1222/_schluessel-prod.json). Si l'écran manque déjà là : remonter à 5dbcd8167ea (21.12.) puis au 14.12.
2. APRÈS : e693a0bb127, avec les clés allumées aujourd'hui (prets/COMPTE-CLES-1224.tsv).
3. Mêmes données inventées, mêmes profils, 1440 et 390. Noter chaque titre, onglet, tableau, liste, bouton visible AVANT. Le chercher APRÈS : là / replié / descendu / derrière un clic de plus / vide / parti.
4. Remettre à sa place, visible comme avant, tout ce qui n'est plus « là ». Garder ce qui est mieux (le Chef : « Sinon c'est bien ce que tu as fait »). Ne pas toucher l'entête, la barre du bas, le menu.
5. Ce que le Chef a demandé lui-même reste comme il l'a demandé (informations en bas, Leitwerk, Mein digitaler Zwilling).
6. Une réparation = une petite branche sur la version en production, essais du module verts, une ligne à COORD4 : sha · ce qui revient · clé · migration. Tout de suite, sans attendre la fin de l'inventaire.
7. L'inventaire dans prets/ECRANS-<fenêtre>.md : écran · avant · aujourd'hui · cause (clé, commit) · remis (sha).

## Qui regarde quoi
| Fenêtre | Modules |
|---|---|
| LOTS-RESTES | Leistungsnachweise, D'ABORD l'endroit réservé aux LN préparés par projet Büro (LnProjektTafel, onglet « Projekte » du LN-Postfach) et ce qui y mène |
| A1 | Wochenplan, Einsatzplanung, Koordination |
| A4 | Kraftstoff (la Prüfung d'abord) |
| A5 | Lohn : automatisch, Monat, Stundenlöhne, Büro, Vorschuss |
| A6 | Durchführung, Stunden, Abwesenheit, Urlaub, Anträge (bureau) |
| P1 | Projekte, Projektierung, Sicherungspläne |
| S2 | Nachrichten, Team, Aushänge, Baustellen-Postfach |
| S5 | Lage, cockpits de la direction |
| Z0 | Mein digitaler Zwilling, la ville |
| Z1 | Zwilling-Steuerung, Leitwerk (fichiers de COORD2 : constater, dire, ne pas modifier) |
| Z2 | Rechnungen, Erlöse, Wirtschaft, Rentabilität, Statistik |
| Z3 | Fuhrpark, Fahrtenbuch |
| Z4 | Material, PSA, Lager, Miete |
| Z5 | Personal, Nachweise, Unterweisungen, Vorsorge |
| K11 | Unterkunft, Fahrgemeinschaft |
| S1 | Josan, Assistent, Suche |
| MA-1 | App Mitarbeiter : Heute, Plan |
| MA-2 | App Mitarbeiter : Stunden, Lohn |
| MA-3 | App Mitarbeiter : Anträge, Tank, Material, Nachweise |
| MA-TELEFON | App Mitarbeiter : Team, Chat, Profil |
| MA-RECETTE | App Sakra et Teamleiter |
| LOTS-VILLE | Planspiel |
| ABNAHME-2 | Verwaltung, Stammdaten, Dateien, Einstellungen, Konten |
| ABNAHME-3 | Quality, Audit, Arbeitsunfall, Tagesbericht |
| RECETTE | Kunden, Kommunikation, WhatsApp, Verlauf, et les liens d'un écran à l'autre |
| CSS-BUERO | tout ce que ses feuilles (info_unten, neu_unten, platz, ein_block) replient ou descendent, tous modules, 1440 |
| CSS-TELEFON | tout ce que ses feuilles replient ou raccourcissent, tous modules, 390 |
| K7 | chaque clé allumée depuis le 20.12. : ce qu'elle fait disparaître d'un écran |
