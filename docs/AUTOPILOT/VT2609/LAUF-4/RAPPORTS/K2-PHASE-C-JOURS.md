# LAUF 4 · K2 · le jeu des jours au banc (phase C, première tentative)

Tête `77c7f4acf`, thermomètre d'entrée `JOUBAR-TABELLE.json` (mesuré le 12.10 à 11 h 15 sur `048ddd50e`). Un jour par processus (clause 285), horloge posée à l'heure de chaque geste (leçon R17), aucune base, aucun navigateur, aucun déploiement. Preuves par jour sous `LAUF-4/` (`BEWEIS-BANC-<jour>.jsonl`, `SCHNAPPSCHUSS-BANC-<jour>.json`, `VERGLEICH-<jour>.json`) ; tableau par jour sous `RAPPORTS/JOURS-BANC/<jour>.json` ; joueur appelé par `src/__tests__/lauf4/banc-jourjeu.test.js`.

Les classes sont celles du comparateur. Sans témoin d'écran un écart ne peut valoir que **A** (la logique) ou **M** (le monde) ; mon joueur y ajoute ses propres verdicts quand le geste n'arrive pas jusqu'à l'oracle (FAIL, MONDE, NICHT_SPIELBAR, FEHLER), et c'est ce mot-là que le tableau porte.

## Paquet 1 : les dix premiers jours (26.11 au 05.12)

| jour | joués | verts | écarts | injouables | ms |
|---|---|---|---|---|---|
| 2026-11-26 | 113 | 83 | 30 | 870 | 4 556 |
| 2026-11-27 | 82 | 41 | 41 | 458 | 1 139 |
| 2026-11-28 | 97 | 55 | 42 | 718 | 1 440 |
| 2026-11-29 | 120 | 63 | 57 | 693 | 1 149 |
| 2026-11-30 | 82 | 46 | 36 | 645 | 1 009 |
| 2026-12-01 | 54 | 22 | 32 | 158 | 2 491 |
| 2026-12-02 | 56 | 23 | 33 | 149 | 506 |
| 2026-12-03 | 194 | 68 | 126 | 249 | 21 404 |
| 2026-12-04 | 120 | 61 | 59 | 452 | 11 460 |
| 2026-12-05 | 59 | 44 | 15 | 149 | 307 |
| **total** | **977** | **506** | **471** | **4 541** | **45 461** |

Écarts par classe : MONDE 198, FAIL 176, FEHLER 63, NICHT_SPIELBAR 34. Causes JOUBAR des injouables, cumulées : aucune recette 1 644, essai interdit sans ancre 1 469, basis fautif 658, WRONG ACTOR sans basis 658, schirm illisible 551, lecteur sans konto 1, pas de sorte inconnue 5.

## Quatre faits de ce paquet, et leur propriétaire

1. **Les preuves du 11.10 étaient périmées, et leur J0 mentait.** Le `SCHNAPPSCHUSS-BANC-2026-11-25.json` du dépôt ne portait **aucune** clef `plan:week:` : tout geste de confirmation y lisait « la semaine 23.11-29.11.26 n'existe pas au plan », 44 écarts fantômes sur le seul 26.11. Le J0 est rebâti (`weltBauen` + `kalenderSpielen(2026-11-25)`) et réécrit, et la chaîne des jours repart de lui. À MOI, et c'est fait : le joueur jette l'instantané de la veille sur demande (`K2_J0=1`), parce qu'un instantané qu'on ne sait pas daté du jour ne se croit pas.

2. **LE FAIT QUI COMMANDE TOUT LE PAQUET : aucun geste qui POSE le plan n'est jouable, du 26.11 au 30.11.** Mesure : 115 gestes `planungRepository.writeWeek*` sur ces cinq jours, **0 jouable** (71 déclarés injouables à l'écran, 24 fautifs au juge, le reste écarté). Rien ne pose donc les Schichten du jour, et les gestes qui les SUIVENT ne trouvent rien : 120 des 198 MONDE du paquet sont « aucune Schicht de X à Y le Z au plan » ou « la semaine n'existe pas au plan ». Ce n'est ni un défaut de l'app ni un défaut de mon joueur : **le sous-ensemble jouable n'est pas clos par la causalité du monde**. Un jour ne se joue au banc que si les gestes qui bâtissent son monde sont jouables avec lui. Aux lots de conversion (K5 pour les `ecran.spielbar: false`, K6B/K6C et les recettes pour les 24 fautifs), et à l'état du test pour arbitrer : soit ces poses deviennent jouables, soit le banc les joue en avant-plan du jour sans les compter, ce que je ne décide pas seul. À partir du 03.12 la pose redevient jouable (14 sur 15) et le même jour rend 194 gestes joués.

3. **Onze écrans n'ont pas de lecteur au banc**, 25 gestes du paquet : notation 6, loehne 4, fzfuehrerschein 4, stamm 2, entscheidungen 2, et un chacun pour `ma-tab:heute`, `durchfuehrung › zeiterfassung`, diagnose, dokumente, ueberwachung, bilanz. À MOI. `ma-tab:heute` est fait (un alias de `heute`) ; les dix autres demandent un vrai lecteur et restent dus.

4. **Le défaut de l'app le plus répété du paquet est celui que j'ai déjà consigné** : 16 fois le 26.11 et à chaque jour de confirmation, la cloche de la réponse part sans identité stable (`notifications/ereignisse.js:328-338`, contre `:341-353` qui en frappe une), si bien qu'un double clic ou un rejeu d'outbox pose un second avis identique chez l'Einsatzleitung. L'état, lui, ne double pas. Détail et mesure : `RAPPORTS/K2.md` et `src/__tests__/lauf4/banc-doublon.test.js`. Je ne corrige rien.

Le 03.12 montre un second défaut de l'app, à instruire au paquet suivant : 14 poses de Schicht rendent AUDIT en échec, « aucune entrée au journal » — c'est le constat déjà écrit (la trace `schicht_zugewiesen` est écrite par l'écran, `App.jsx:9518`, et non par la porte), mesuré ici sur des poses RÉELLES.
