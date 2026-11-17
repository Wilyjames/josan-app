# Interrupteur `read_from["lohn:gutschrift_personentage"]` — le crédit AZK suit les jours de la personne

**AUS par défaut.** Éteint, le calcul d'aujourd'hui, **à l'octet** : les jours
d'absence se lisent lundi–vendredi pour tout le monde et chacun vaut `h/5`.

Il en faut en pratique **trois** : celui-ci, plus les deux de (d2)
(`lohn:urlaub_regel` et `lohn:urlaub_regel_tage`) — sans eux, personne n'a de
cases de jours et `urlaubstageListeVon` retombe d'elle-même sur lun–ven.

## Pourquoi

`src/modules/lohn/stundenkontoGutschrift.js` a fermé le bug 03-M1 (« le
salarié lisait −8 h pour un congé approuvé ») **pour qui travaille cinq
jours**, et l'a laissé ouvert pour les autres : la liste des jours était
lun–ven pour tout le monde et le crédit divisait par 5 **en dur**.

Pour un 3 j/sem à 24 h/semaine, cela faisait **trois** erreurs, de signes
différents (fiche `travail/M3/fiches/45/stundenkonto-gutschrift-personne.md`,
§ 3 et § 4) :

| cas | avant | juste | écart |
|---|---|---|---|
| (A) absence un jour **travaillé** | 4,8 h | 8 h | **−3,2 h** au salarié |
| (B) férié lun–ven un jour **non travaillé** | 4,8 h | 0 | **+4,8 h** offerts |
| (C) férié un **samedi**, pour qui travaille le samedi | **0** | 8 h | **−8 h**, muet |

Formules : (A) `h × (1/AT − 1/5)` manquant · (B) `h/5` offert · (C) `h/AT`
manquant. **Pour `AT = 5` les trois valent zéro** : un temps plein lun–ven
n'est pas concerné.

## La règle

Décidée par M5 (verdict `20261117T013559Z-M5-M3_ma-a-jrnr`) : on crédite à un
jour d'absence **ce que la personne aurait travaillé ce jour-là** — principe du
« Lohnausfall ». Férié : **EFZG § 2**. Maladie : **EFZG § 4**. Congé : le
salaire suit **BUrlG § 11**, mais pour le **compte d'heures** un jour de congé
vaut le temps prévu de la personne ce jour-là. Donc **`h/AT` un jour
travaillé, `0` sinon**.
C'est une **règle de paie de la maison**, sur la capture au propriétaire, **pas
un avis juridique**.

## Ce que la clé change, allumée

- les trois listes de jours du fichier (`:33` fériés, `:37` absences
  approuvées, la boucle de semaine) passent de `urlaubstageListeLunVen` à
  `urlaubstageListeVon(…, ma)` ;
- le diviseur passe de `5` à `arbeitstageAnzahl(ma, lundi de la semaine)`.

**Les deux ensemble, jamais l'un sans l'autre.** `5 jours × h/5 = h` est le
Soll de la semaine servie : c'est une identité comptable, et la casser d'un
côté déséquilibre l'AZK. Banc ③.

## Le régime d'une semaine est celui de son LUNDI

Décidé par M5 (`az0p` point 2, cas relevé par paiea39-r) : **une semaine se
calcule avec UN SEUL régime, celui de son lundi — pour la liste ET pour le
diviseur.** Quelqu'un qui passe de 5 à 3 jours un **mercredi** ne coupe pas sa
semaine en deux : la semaine du changement est entière à 5, la suivante à 3.
Le changement vaut **à partir de la semaine qui suit**.

C'est déjà la date à laquelle se lit le Soll
(`vertragsWochenstunden(sd, ma, lundi)`), donc la paire reste une identité :
`AT jours × h/AT = h`. Lire les jours au jour le jour donnerait, sur la semaine
du changement, une **liste à 3 jours contre un diviseur à 5** — l'AZK
repartirait de travers exactement comme dans le bug 03-M1. Bancs ⑧bis.

## Les gardes

- **sans heures de contrat** (`vertragsWochenstunden.fehlt` : `h` est le défaut
  de secours `sd.zielStunden`, 40 h) → on **garde `/5`**. Diviser un 40 h
  inventé par 3 inventerait 13,3 h par jour de congé sur une donnée qui
  n'existe pas. Banc ⑥ ;
- **fiche sans cases** → lun–ven et `/5` pour cette personne-là, même clé
  allumée. Banc ⑩ ;
- **les jours se lisent à LEUR date** (`arbeitstageVerlauf`) : passer quelqu'un
  à 3 j/sem en novembre ne recompte pas sa semaine de juin. Banc ⑧ ;
- **une semaine entière d'absence reste neutre** — hors Soll et hors
  Gutschrift (règle des semaines servies, S025-7). C'est la semaine **mixte**
  qui était fausse.

## Avant d'allumer

Une **mesure en lecture seule** de l'écart d'AZK **par personne et par mois**,
montrée au propriétaire (M5, point 4). Rien n'est réécrit : l'AZK se calcule à
la lecture (`maDesign2/stunden/Stunden.jsx:240`).
**À dire sur la capture** : le cas (B) fait **baisser** l'AZK affiché de
certains temps partiels — ceux qui recevaient `h/5` pour un férié tombant un
jour non travaillé.

## Ce que cette clé ne touche pas

Le `÷ 5` du Soll **journalier** du Büro-Personal (`lohn/buero.js:1209`, `:1362`,
`lohn/bueroKalender.js:134`) : autre calcul, autre écran, et le choix y est
assumé par écrit avec une échappatoire (`stundenTag`). Hors lot, noté au DIAG.

## Bancs

`src/modules/lohn/__tests__/t45-gutschrift-personentage.test.js` — 25 clauses,
dont ① AUS à l'octet, ② un temps plein ne bouge pas, ③ la paire tient,
⑧bis le régime du lundi, ⑨ (d2) seul ne bouge rien ici (c'est le banc ⑱ de
(d2) vu de ce côté).

⓪ garde la **copie de `tageZwischen`** que ce fichier porte — celui de
`lib/arbeitstage.js` n'est pas exporté, et la paie ne doit pas en exporter un
deuxième. Deux clauses, parce qu'une copie sans garde dérive : le **texte des
deux corps** doit être identique à l'octet (les commentaires au-dessus
diffèrent exprès), et les deux doivent rendre **les mêmes jours** sur onze
périodes — bornes inversées, dates illisibles, `bis` vide, passage d'année, les
deux changements d'heure, le 29 février.
