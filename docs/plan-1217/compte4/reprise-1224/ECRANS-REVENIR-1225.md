# ORDRE DU CHEF, 25.12.2026 ~09:15 · URGENT, passe avant tout le reste

Ses mots : « bcp decran ont ete mssquer ou casser par le css ds plusieursmodule..mm ds material..trop d ecran ont ete casser et masquer..mm ds le module ln kraftoß..c est le cas ds tte les modules..ces ecran la doivent urgemment revenir...javais demander un audit de fonction sans ecran ainsi que leur correction »

09:16–09:20, encore ses mots : « On pouvait par exemple changer les dates pour voir les changements dans chaque module. … Tout doit être remis comme c'était avant. … Dans tous les modules, il doit y avoir un inventaire des écrans qui ont été cassés et masqués. … Il doit y avoir une comparaison d'avant les CSS et après les CSS pour en déduire ce qui a été masqué. Il doit y avoir un audit profond des fonctions sans écran » · Leistungsnachweise : « On pouvait quitter de Kalenderwoche à Kalenderwoche … pour voir les Antrag et les Rückgabe. Pareil dans le module matériel » · « Ce n'est pas seulement dans les deux modules … j'ai demandé d'améliorer le CSS, mais pas de me bouleverser les écrans ».

**Référence : `de7348af1b2d` (en production le 17.12., avant tous les habillages).** À regarder d'abord dans chaque module : le changement de semaine et de date (WeekPicker de l'entête de page, KwSchalter, Ordnungsleiste), « Ausgabe und Rückgabe », les demandes, les listes et leurs filtres. Il ne suffit pas que le composant soit dans le code : il doit se VOIR et MARCHER à l'ouverture, sans clic de plus qu'avant.
**À chercher en premier comme coupables** : les enveloppes ajoutées dans le JSX (`<Kurz>`, `Platz1223`, `SecFalte`, `GanzUnten`, `EinBlock`, `ImBlock`, `LageZuerst`, `ReicheTafel`), qui replient ou déplacent ce qui était ouvert, puis les `css:…_1219` à `_1223` et les feuilles `*Ruhig1224.css`, `*Ruhig1225.css`.

## Précision de COORD, 09:40, après avoir monté les deux versions
1. **Les cartes du Zwilling en bas de page (`css:neu_unten_1221`) sont un ordre du Chef** (21.12. : « doivent être en bas de page, pour que ça n'encombre pas ce qui était déjà là »). Elles restent en bas. Ce qui doit être en haut, entier et ouvert : **l'écran d'origine**.
2. **La perte est plus vieille que le CSS** : les onglets ont été regroupés par paliers (`ui:entete_alle_1123`, `ui:zentrale_kopf_kompakt`, `ln:ordre_*` du 12.11., `ln:struktur_1203` du 03.12., les « Bereiche » du 03.11.). Un écran qui avait son onglet est devenu un sous-onglet, une puce ou un lien. **Deuxième référence : `b75e55d61fa` (02.11.2026), quand chaque écran avait son onglet.**
3. À rendre pour chaque module : la liste des onglets du 02.11., du 17.12. et d'aujourd'hui ; chaque écran du 02.11. redevient visible comme onglet sous la bande (la bande du haut ne change pas), avec son nom et son nombre. Rien de neuf ne part.
4. Material : « Ausgabe · Rückgabe » est devenu la puce « Material ausgeben & zurücknehmen » ; elle redevient un onglet, avec le choix de la semaine, de la Baustelle et de l'état. « Verlauf », « Bestand & Radar », « Lager-Abgleich », « QR-Verfolgung », « Lage & Analyse », « Material-Lage mit Verbrauch » : visibles sans chercher.
5. Changer la semaine en haut doit changer le contenu de CHAQUE onglet. Le jouer : semaine d'avant, d'après, retour.

## Pourquoi les relevés d'avant n'ont rien vu
Ils comparent avec le 22.12. Or les habillages `css:v2_…_1219` à `_1222`, `css:neu_unten_1221`, `css:v2_quellen_unten_1221`, `css:v2_lage_…_1221` étaient DÉJÀ allumés ce jour-là. La référence était donc peut-être déjà abîmée. Et les relevés comptent des textes et des boutons, pas ce que l'œil voit.

## À faire, chacun ses modules
1. **Référence = la production d'AVANT le premier habillage** (le dernier état avant le 19.12., clés de ce jour-là ; `etude-v2/PROD-STAND-1218.md`), pas le 22.12.
2. Monter les deux, mêmes données inventées, CHAQUE onglet et sous-onglet, 1440 et 390, tous les replis fermés comme à l'ouverture. **Regarder les images à l'œil**, côte à côte.
3. Relever aussi par mesure : élément avec du texte mais `display:none`, `visibility:hidden`, hauteur 0, coupé par `overflow`, couvert par un autre, hors de la page, replié alors qu'il était ouvert, repoussé en bas de page alors qu'il était en haut.
4. Tout ce qui a disparu, est cassé, coupé ou replié sans un ordre écrit du Chef : **le remettre à l'écran, à sa place d'avant**. Un habillage qui casse perd : on corrige la règle, ou on dit la clé à éteindre.
5. Rendre ici (tableau dessous) : module · onglet · ce qui manquait · la cause exacte (fichier:ligne ou clé, date, sur quel ordre) · corrigé par · image avant et après. Un petit sha par module, tout de suite, sans attendre les autres.

| Fenêtre | Modules |
|---|---|
| A4 | Material (tous les onglets, QR compris) · Fuhrpark · Unterkunft · Fahrgemeinschaft |
| FONCTIONS-2 | Kraftstoff (tous les onglets) · Dokumente · Verwaltung · Kunden · Einstellungen |
| LOTS-RESTES | Leistungsnachweise (tous les onglets, Postfach, Versand) |
| FONCTIONS-1 | Lage · Wochenplan · Koordination · Durchführung · Projekte · Projektierung · Team |
| CSS-BUERO | Lohn · Abwesenheiten · Urlaub · Anträge · Personal · Stunden |
| Z2 | Finanzen · Kosten · Wirtschaft · Rentabilität · Statistik · Cockpit |
| Z1 | Stammdaten · QM · Audit · Tagesberichte · Arbeitsunfall |
| ZWILLING-SMART-2 | Bestätigungen (n'était chez personne) |
| MA-TELEFON | toute l'app du Mitarbeiter et du Sakra |
| SMART-2 | Bestätigungen |
| JUMEAU-2 | Kommunikation : Postfach, Showroom, Aufgaben, Chat |
| Z3 | l'outil du point 3 dans `alle-schirme.mjs`, pour qu'aucune pose ne puisse plus cacher un écran sans que l'essai soit rouge |

## Rendus
| Module | Onglet | Ce qui manquait | Cause, depuis quand, sur quel ordre | Corrigé par | Images |
|---|---|---|---|---|---|
