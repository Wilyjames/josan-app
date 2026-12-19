# Relecture indépendante du Planspiel — C2-RELECTURE-PLANSPIEL (lot F43, compte 2)

Date : 18.12.2026 (soir, Berlin). Base relue : `origin/reprise/pose-1218-m` @ `cea0b203ea`.
Branche : `reprise/c2-relecture-planspiel-1219`.
Périmètre : `src/modules/planspiel1215/lesen/innen/**`, `lesen/katalog1217.js`, `lesen/zentrale.js`, `host/innen*` (lecture seule).
Aucun fichier existant n'a été modifié. Aucune migration, aucune clé. Aucun fichier de paie ouvert.

Banc unique : `src/__tests__/c2-relecture-planspiel/relecture-planspiel.test.js`.
- Par défaut, chaque cas est marqué `it.fails` : le banc reste vert tant que le bug est là.
- La version rouge (`it`) se lance avec `C2_ROUGE=1`. Résultat : 8 rouges sur 8, en UTC et à Berlin, chacun pour la raison attendue.
- Quand le compte 1 aura corrigé un bug, son cas passera au rouge (« expected to fail »). Il faudra alors retirer le `.fails` de ce cas.

## Bugs CONFIRMÉS

| # | Fichier:ligne | Ce qui ne va pas | Gravité | Banc (cas) | Correctif proposé |
|---|---|---|---|---|---|
| B1 | `lesen/innen/mitarbeiter.js:176`, `:197`, `:198` | Pour un compte **Mitarbeiter** (`selbst`), `stand.abwesendTage` et `stand.zahlen.*` comptent **tous** les Mitarbeiter (`Q[k]` n'est pas filtré). Le Mitarbeiter voit le nombre de jours d'absence et de Tankanfragen de ses collègues. Mesuré : `abwesendTage` = 2 au lieu de 0, `schichten` = 3 au lieu de 1. | **Haute** : règle « un Mitarbeiter ne voit que lui-même ». Aujourd'hui latent, car l'hôte passe `selbst: null` et le Mitarbeiter n'a pas accès au Planspiel. Le contrat du lecteur est faux quand même. | B1 | Quand `!sicht.alle`, filtrer chaque source sur `z.ma === sicht.nur` avant `zahl()` et `abwesendTage`. |
| B2 | `lesen/innen/baustelle.js:126-130`, `:167`, `:89` | Un Mitarbeiter (`selbst`) qui a le droit d'ouvrir SA Baustelle y voit les autres personnes de chaque Schicht (« Mitarbeiter 2 », « Mitarbeiter 3 »), **avec leur absence** (`abwesend`). Il voit aussi le compte des collègues (`stand.zahlen.mitarbeiter`, et `werte.mitarbeiter` dans l'aperçu). | **Haute** : un autre est visible, avec son absence. Latent comme B1. | B2 (deux cas) | Pour `b === "mitarbeiter"`, ne garder que `z.ma === selbst` dans `schW`, l'Unterkunft et les comptes. Dans l'aperçu, mettre `werte.mitarbeiter` = 1 ou ne pas le montrer. |
| B3 | `lesen/innen/mitarbeiter.js:158-160` ; `lesen/innen/baustelle.js:207` | Les Abläufe des dossiers (`kette.kontext.ma` / `.baustelle`) sortent `folge.modell.name` et le titre du pas tels quels. Pour un Ablauf d'absence (`d1_app_krankmeldung`, `d1_abwesenheit_au_mahnung`, `d4_arbeitsunfall_melden`…), le bureau lit « **Person B · Krankmeldung bestätigen** » : le **motif** apparaît à côté du nom. `zentrale.js:117-119` a déjà cette garde (« jamais le texte du pas »), mais pas ces deux lecteurs. | **Haute** : motif d'absence visible, avec le nom, pour tout le bureau, dès que les clés `innen_mitarbeiter` / `innen_baustelle` sont AN. | B3 (deux cas) | Reprendre la règle de `zentrale.js` dans `_innen.js` (une seule fois) : si l'id du modèle, son nom ou le titre du pas correspond à `/abwesen\|krank\|urlaub\|arbeitsunf\|\bAU\b/i`, alors `name: "Abwesenheit"`, `schritt: null` et `modellId: null`. |
| B4 | `lesen/innen/_schichten.js:27`, `:48` ; `lesen/innen/wochenplan.js:69`, `:92` | La table « nom → id » est une `Map` : avec deux Mitarbeiter **homonymes** (même nom à la casse et aux espaces près), le **dernier** gagne en silence. Une Schicht notée seulement par `gemeldet` est alors donnée à la mauvaise personne : mauvais « eingeteilt », mauvaise Sperre, mauvaise Baustelle dans l'intérieur Mitarbeiter. | **Moyenne** : donnée réelle attribuée à la mauvaise personne (doublons). | B4 (deux cas) | Construire la table en marquant les noms ambigus (`null` quand un nom a 2 ids ou plus) : un nom ambigu → `ma = null`, jamais deviné. Une seule aide dans `_innen.js`, utilisée par les deux fichiers. |
| B5 | `lesen/innen/finanzen.js:62-64` | `Number("")` et `Number(null)` valent `0`. Une facture dont la colonne `offen` est **vide** ou `null` est donc classée « **bezahlt** », et comptée dans `stand.rechnungen.bezahlt`, alors que sa valeur `offen` s'affiche « nicht gelesen ». | **Moyenne** : une facture impayée ou non lue s'affiche payée (null/vide). | B5 | `const offen = row.offen == null \|\| txt(row.offen) === "" ? NaN : Number(row.offen);`. Le cas « statut seul » ou `unbekannt` s'applique alors. |

## Hypothèses ÉCARTÉES (non prouvées, ou vérifiées saines)

1. **L'exercice écrit dans le réel.** Écarté. Aucun `sSet`, `supabase`, `fetch`, `localStorage` ni `setItem` dans `lesen/innen/**`, `katalog1217.js`, `zentrale.js` ou `host/innen*`. `innenStammdatenLesen` fait seulement un `sGet`.
2. **Résultat non déterministe.** Écarté. Il n'y a ni `Math.random`, ni `Date.now`, ni `new Date()` sans argument. Toutes les listes sont triées par id. `kw.js` calcule tout en `Date.UTC`.
3. **Fuseau UTC/Berlin dans `zentrale.js#berlinTag`.** Écarté. `Intl.DateTimeFormat` est appelé avec `timeZone: "Europe/Berlin"` explicite. Les bancs B1 à B5 donnent le même résultat en UTC et à Berlin.
4. **`isoTag` coupe un horodatage ISO au jour UTC** (Fahrgemeinschaft `p.ts`, Unterkunft). C'est réel, mais l'effet se limite à 1 ou 2 h en bordure de KW, et aucune donnée réelle prouvant un écart visible n'a été trouvée. Non retenu, à surveiller.
5. **Cache périmé `katalog1217Angereichert`.** Écarté. Il est calculé à partir de JSON générés et statiques, et ne peut pas devenir périmé pendant l'exécution.
6. **Mitarbeiter dans le Planspiel par l'hôte.** Écarté pour la prod actuelle. `PLANSPIEL_PROFILE` ne contient pas `mitarbeiter`, `ansichtenVon("mitarbeiter")` vaut `[]` (les lecteurs génériques refusent), et `host/innen.js:219` passe `selbst: null`. B1 et B2 restent des bugs du contrat des lecteurs.
7. **Ville d'un Mitarbeiter par le nom d'une Unterkunft** (`unterkunft.js`, `titel = u.name`). Le nom est saisi par l'utilisateur ; il n'est pas prouvé qu'il porte une ville. Non retenu. Une garde « pas de nom d'Unterkunft à côté d'une Belegung » serait plus sûre.
8. **Ids en double** dans `baustelle.js` (`dokIds` : `tagesbericht:<datum>` pour deux rapports du même jour ; `sperre:<ma>-<jour>` dans `wochenplan.js`). Le nombre `laufend` reste juste. Seule la liste `objekte` d'un Ablauf porte un doublon. Gravité faible, non retenu.
9. **Montants dans Finanzen.** Ce sont des montants de factures clients, pas de paie : la règle COORD 18.12 19:41 les autorise. Aucun champ de paie n'est lu. Écarté.
10. **Zentrale « Getan »** : un ordre de paie devient « Lohn: manuell », et une absence devient « Schritt einer Abwesenheit » (garde sur les ids, qui couvre `krank`, `abwesen` et `arbeitsunf`). Rien de nominatif. Écarté.

## Contrôles

- Banc lancé seul, `--maxWorkers=1`, en `TZ=UTC` et en `TZ=Europe/Berlin` : 1 fichier, 8 « expected fail », `grep -E 'failed|skipped|:: *$'` vide.
- Version rouge (`C2_ROUGE=1`) : 8 rouges sur 8 dans les deux fuseaux. Chaque assertion tombe sur la ligne du bug (voir les commentaires « aujourd'hui : … » dans le banc).

## BESOIN COMPTE 1

Corriger B1 à B5 dans `planspiel1215/lesen/innen/**`, zone interdite au compte 2. Ensuite, retirer `.fails` (variable `fall`) dans `src/__tests__/c2-relecture-planspiel/relecture-planspiel.test.js`, ou passer `C2_ROUGE=1`.
