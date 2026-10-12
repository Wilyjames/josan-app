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

## 2. Ce que le juge dit aujourd'hui, pour router le reste

`node scripts/v10/lauf4/ecran/pruefen.mjs`, sur les 21 jours du socle : **3 825 gestes, 1 364 jouables pour de bon, 836 de plus à blanc, 2 118 à reprendre, zéro faute de schéma.** Les causes du reste, par poids, et chacune se voit sans navigateur :

| Occurrences | Cause | Pour qui |
|---|---|---|
| 1 052 | une porte sans pas, mais avec sa famille ou ses ancres ; 836 gestes n'ont QUE cette faute et passent donc déjà à blanc | un gabarit de famille les joue (§1) |
| 816 | une porte sans un seul pas et sans aucune ancre nommée | les lots de gestes : poser `rezept.familie`, puis un gabarit par famille (§1) |
| 310 | un lecteur `mitarbeiter` dont le geste ne nomme aucun homme | les lots de gestes : `eingabe.maId`, ou l'id du geste en « …|M03 » |
| 193 | un essai interdit sans ancre d'action | les lots de gestes : `rezept.anker`, ou ses pas |
| 148 et 148 | `WRONG ACTOR` sans `eingabe.basis` (la cause est dite deux fois : l'essai par la base, et le contrôle) | les lots de gestes : nommer la table ou la rpc de la porte |
| 19 | un écran qui n'est ni vue, ni onglet, ni P5 | les lots de gestes (voir la règle des écrans P5, livrée juste après) |

Ces nombres comptent les CAUSES, non les gestes : un geste peut en porter plusieurs. Le juge les rend geste par geste, avec l'id, à chaque lancement.
