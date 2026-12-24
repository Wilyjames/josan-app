# Interrupteur `seite:ein_block_1224` — un seul bloc au bas de chaque page, fermé sur une ligne

24.12.2026, A1 (compte 4). Client seulement, aucune migration. Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
- Sous le contenu d'une page, jusqu'à cinq blocs parlaient des mêmes points : la ligne du Zwilling, « Im Digitalen Zwilling zeigen », la grande carte du module (« Punkte warten »), la ligne de Josan, la carte « Was jetzt zählt » (COORD2, 24.12, 01:59).
- La grande carte portait une phrase de concept (« LV-Hülle bis zum Ende der Baustelle vorhergesagt … ») qui ne dit rien du jour.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur, lecture en erreur) : la page d'aujourd'hui.
- AN : un seul bloc, dernier de la page, fermé sur une ligne : « Hier wartet: 4 Zeilen · 12 Fälle » (les cas comme la pastille du menu, Wortlaut 294 ; Leistungsnachweise : quand les deux nombres diffèrent, la même ligne dit pourquoi, « 7 Fälle wie im Menü · 7 weitere: Eingänge ohne Tag, ohne Rechnung »). Rien n'attend mais des panneaux avec leurs boutons sont là : la ligne les nomme (« Mehr zu dieser Seite : Entfernungs-Matrix · Plan / Ist · … »), jamais « Keine weiteren Punkte », le plus urgent, une flèche. Ouvert, dans l'ordre :
  1. « Was wartet » : chaque point une fois. Un cas de la liste commune que la carte de la page dit déjà (la même Schicht, le même article, le même projet, ou le même compte de la semaine) n'est pas compté deux fois ; son détail reste, fermé, sous la carte. Dans le doute, les deux restent. Le rouge vient d'abord : la ligne fermée annonce le premier point de cette liste ;
  2. « Was gut läuft » ;
  3. « Stand » : ce qui informe sans rien demander ;
  4. combien de points attendent sur d'autres pages, avec « Lage öffnen » ;
  5. « Mehr zu dieser Seite » (avec `css:info_unten_1223`, au bureau) : les cartes que cette clé avait seulement descendues, une ligne fermée chacune. Wochenplan : Kosten, Frage an Josan, Entfernungs-Matrix, Optimierbar, Plan / Ist et les autres ; Lohn-Monat, seulement pour qui n'a pas le bouton : « Lohnkosten für die Statistik ». Restent à leur place : « Aggregat ablegen » (un geste de travail), « Plan senden », une simulation en cours, un échange de Schicht en cours ; Planungsqualität, dès qu'elle avertit (Nachweis, TÜV, personne malade), est ouverte sous « Was wartet », chaque cause compte, et une ligne courte au-dessus du bloc fermé la dit (« 5 TÜV · 3 Krank ») ; un toucher y mène, au téléphone aussi ;
  6. « Was wäre wenn? », puis « Im Digitalen Zwilling zeigen ».
- Rien à ajouter : « Keine weiteren Punkte » (la page a sa propre liste au-dessus ; jamais « rien n'attend »).
- Les phrases de concept des modules ne se lisent plus. Comment un nombre est compté est sous « Woher kommt das? ». Ce qui n'a pas pu être lu reste écrit.
- « Später » et « Dossier öffnen » de Josan sont sur la ligne du cas.
- Un lien vers un endroit rangé dans le bloc l'ouvre d'abord.

## Limites
- Affichage seul : aucune règle, aucun droit, aucune lecture de plus.
- Pas sur Lage, Mein digitaler Zwilling et Nachrichten : ces pages sont elles-mêmes la liste. Pas dans l'app des Mitarbeiter.
- Une ligne du Zwilling posée au milieu d'un écran de travail reste à sa place ; Arbeitsunfall et alarme de sécurité ne sont jamais dans une ligne fermée.
- Rentabilität : les alarmes, le tableau « Baustellen-Pilotage » qu'elles ouvrent et les règles restent ouverts. Stammdaten : les réglages restent, ils sont le contenu de la page.
- La bande STEUERUNG de la direction ne change pas.

## Allumer
```sql
update public.app_config set value = value || '{"seite:ein_block_1224": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée : la page d'hier revient au prochain chargement.

Banc : `src/modules/gemeinsam/__tests__/ein-block-1224.test.jsx`.
