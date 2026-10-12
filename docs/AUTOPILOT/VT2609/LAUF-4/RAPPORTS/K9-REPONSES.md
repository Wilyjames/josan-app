# K9 répond : les deux règles de l'écran, et qui reprend quoi

Wortlaut 540 et 541. Écrit le 12.10.2026 sur la branche `lauf4-k9-ecran`. Ce fichier ne contient que les deux règles que K5, K6, K7, K13 et la coordination attendent, et la liste de ce qui revient à chacun. Le détail du mécanisme est dans `scripts/v10/lauf4/ecran/README.md` ; les mesures sont dans `K9.md`.

## 1. Les pas d'un geste : la famille d'abord, et seize fichiers au lieu de 621

**La règle.** Un geste n'a pas à nommer ses pas. Le joueur les cherche dans cet ordre, et il ne devine jamais :

1. **Les pas du geste** : `rezept.schritte`, ou `eingabe.schritte`. Un geste qui les porte ne regarde pas plus loin.
2. **Le gabarit de sa famille** : `scripts/v10/lauf4/ecran/rezepte/<familie>.json`, apparié sur `rezept.familie` exacte. À défaut de famille, sur `tor`, et seulement si **un seul** gabarit déclare cette porte ; deux gabarits pour une porte, aucun des deux ne s'applique.
3. **Rien d'autre.** Pas de recherche par id, par mot du `text`, ni par lecture au vol de la recette puppeteer de la maison : une recette n'est pas une liste de pas, et la lire au vol serait deviner.

**Ce que le geste doit porter pour être joué par un gabarit** : `rezept.familie` (ou une porte qu'un seul gabarit déclare), et les valeurs que le gabarit déclare exiger (`braucht`). Une valeur qui manque ne devient jamais du vide : le geste est refusé, cause `rezept`, et la clef manquante est nommée. La preuve porte le gabarit qui a joué (`lu.rezept` vaut `katalog:<familie>`).

**Ce que le geste n'a pas à porter** : les pas. 343 des gestes convertis sont déjà dans cette forme (`rezept.familie` plus `eingabe`).

**Qui reprend quoi.**

| Qui | Quoi |
|---|---|
| K5, K6, K7, K13 | Rien à reprendre sur les gestes dont `rezept.familie` est posée. Pour les autres, ajouter la famille (ou la porte) : c'est une ligne par geste, pas une liste de pas |
| Celui qui écrit les gabarits (M3 à la machine, ou le lot qui prend la famille) | Seize fichiers, un par famille, dont les ancres se LISENT dans la recette de la maison de cette famille (`scripts/v10/schirm/proben/rz-<famille>.schirm.mjs`) et dont le champ `anmerkung` dit où. Les trois premières valent 231 gestes : `rz-el-schicht` (77), `rz-ma-schicht` (77), `rz-el-durchfuehrung` (77), puis `rz-lohn-buero` (30), `rz-fg-team` (19), `rz-ma-antrag` (14), `rz-ks-beleg-pruefen` (10), `rz-ma-kraftstoff-anfrage` (8), `rz-mat-rueckgabe-annehmen` (8), `rz-ks-freigabe` (7) et six familles de moins de sept gestes |
| K9 | Le mécanisme, le format, les gardes et le juge : faits (`rezepte.mjs`, `rezepte/LISEZ-MOI.md`, banc `ecran-rezepte.test.js`) |

Le dossier `rezepte/` naît **vide**, et c'est voulu : un gabarit faux cliquerait et écrirait dans le monde du test, il est donc pire qu'un gabarit absent. Pour mesurer ce qu'une famille débloque, avant tout navigateur : `node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte scripts/v10/lauf4/ecran/rezepte`.

## 2. Les écrans P5 : le lecteur nomme l'écran, le joueur ouvre

**La règle.** On ne donne pas d'adresse à un écran P5, et **les 540 lecteurs n'ont rien à reprendre.** Deux raisons : donner une adresse à un P5 voudrait dire changer l'app (la clause 407 adresse les vues, les sept onglets du Mitarbeiter et trois sortes de choses ouvertes, pas les volets d'un écran), ce que ce lot ne fait pas ; et l'app dit déjà où est la porte de chaque P5, dans `src/diagnose/schirme-nach-abbildung.json` (`tueren[].sicht`, la vue hôte ; `tueren[].anker`, les ancres du volet). `p5.mjs` lit cette table, le joueur arrive par la vue hôte et ouvre le volet par ces ancres, en essayant chacune.

| L'écran nommé par le lecteur | Ce que le joueur fait |
|---|---|
| Un P5 dont la porte nomme une vue (39 sur 52) | Il arrive sur la vue hôte et ouvre le volet par ses ancres |
| Un P5 dont la porte est l'app du Mitarbeiter (6) | Il arrive sur l'onglet (`ma/heute`) et ouvre le volet |
| Un P5 présent partout (6 : `menue`, `nav-lupe`, `mobbar`…) | Aucune arrivée : l'écran courant suffit |
| `cloche` (162 lecteurs) | Aucune arrivée : la cloche est dans la coque (`NotificationBell`, `src/legacy/App.jsx:5536`) ; son panneau s'ouvre par `schale-glocke-knopf` |
| Un id qui est à la fois une vue et un P5 (`lage`, `bilanz`) | La vue gagne : elle a son adresse |

**Qui reprend quoi.**

| Qui | Quoi |
|---|---|
| K5, K6, K7, K13 | **Rien** sur les 540 lecteurs qui nomment un P5. Trois exceptions seulement : `buero-kalender` (sa porte nomme « kalender », qui n'est ni une vue ni un onglet : nommer la vue hôte, `<vue> › buero-kalender`) ; les quatre P5 à plusieurs portes quand la bonne importe (même forme) ; et les ids qui ne sont ni vue, ni onglet, ni P5, mesurés sur les 21 jours : `ma` (9 lecteurs), `radar` (4), `baustellen` (1), `bericht` (1) |
| M3 | Le fichier `P5-A-OUVRIR.json` n'a pas à être rempli à la main : 41 de ses 42 entrées se résolvent par le registre. Attention en le lisant, il devinait l'hôte pour 30 entrées (`"quelle": "deduit du titre, A CONFIRMER"`) et le registre contredit au moins trois devinettes : `dokument-ansicht` est sous `datencenter`, `baustellen-checkliste` et `kontrolle-vorbereiten` sous `plan` |
| K9 | La résolution, le volet ouvert par ses ancres, et le juge qui ne tient plus un P5 pour une faute : faits (`p5.mjs`, banc `ecran-p5.test.js`) |

La forme à préférer quand un doute subsiste, et qui passe avant toute table : `<vue> › <volet>`, par exemple `durchfuehrung › Zeiterfassung`.

## 3. Ce que le juge dit aujourd'hui, pour router le reste

`node scripts/v10/lauf4/ecran/pruefen.mjs`, sur les 21 jours du socle : **3 825 gestes, 1 364 jouables pour de bon, 836 de plus à blanc, 2 118 à reprendre, zéro faute de schéma.** Les causes du reste, par poids, et chacune se voit sans navigateur :

| Occurrences | Cause | Pour qui |
|---|---|---|
| 1 052 | une porte sans pas, mais avec sa famille ou ses ancres ; 836 gestes n'ont QUE cette faute et passent donc déjà à blanc | un gabarit de famille les joue (§1) |
| 816 | une porte sans un seul pas et sans aucune ancre nommée | les lots de gestes : poser `rezept.familie`, puis un gabarit par famille (§1) |
| 310 | un lecteur `mitarbeiter` dont le geste ne nomme aucun homme | les lots de gestes : `eingabe.maId`, ou l'id du geste en « …|M03 » |
| 193 | un essai interdit sans ancre d'action | les lots de gestes : `rezept.anker`, ou ses pas |
| 148 et 148 | `WRONG ACTOR` sans `eingabe.basis` (la cause est dite deux fois : l'essai par la base, et le contrôle) | les lots de gestes : nommer la table ou la rpc de la porte |
| 19 | un écran qui n'est ni vue, ni onglet, ni P5 | les lots de gestes (§2, dernière ligne) |

Ces nombres comptent les CAUSES, non les gestes : un geste peut en porter plusieurs. Le juge les rend geste par geste, avec l'id, à chaque lancement.
