# K3 · la table des chemins du soir, prête à poser — et ce qu'elle peut réellement poser

Demandée par la coordination le 14.10.2026. Dérivée sur `l4c-k3`, après fusion de la
seconde fenêtre K3 (dont la décision du 14.10 : « le sol déclare les retenues, il ne les
exécute plus »). Tout nombre vient d'une commande nommée au §6 ; aucun n'est posé à la main.

## 0. Ce que la table est, et le résultat qu'il faut lire d'abord

La table donne, pour chacun des **28 soirs** du Drehbuch, les **23 compteurs** du monde
avec leur **chemin d'oracle** et la valeur dérivée : **644 chemins**. C'est la matière
qu'un geste doit citer pour que son soir soit jugé.

**ET VOICI LE RÉSULTAT QUI COMPTE, mesuré sur les 5 131 valeurs attendues des 86 fichiers
du Drehbuch : AUCUNE n'est posable aujourd'hui.** Non par prudence — par mesure :

1. **Le Drehbuch ne lit presque jamais un agrégat.** Il lit des objets : « Schicht M02
   B05 », « Vorschuss M09 », « Beleg nr 22 », « Urlaubsantrag M07 ». Un compteur du soir
   est une somme. Sur 5 131 valeurs, 48 seulement nomment une famille de compteur, et la
   règle les écarte toutes avec leur motif (§4) : un matricule, un chantier, un numéro
   d'objet, un jour, un mois, un sous-ensemble (« doubles Ausgaben »), ou une valeur qui
   n'est pas un nombre (« 13:00-19:00 »).
2. **La seule citation posable a disparu avec la décision du 14.10.** C'était le 09.12,
   « Kraftstoff-Abzüge total » = 290 → `lohnabzuege.summe`. Le sol n'exécutant plus les
   retenues, ce compteur vaut zéro aux 28 soirs et la règle l'écarte désormais : citer
   l'oracle ici serait citer un zéro que le geste doit lui-même amener.
3. **ET MÊME POSÉE, UNE CITATION N'AURAIT RIEN FERMÉ.** Éprouvé le 14.10 sur une COPIE du
   Drehbuch hors dépôt, avant la décision : la citation se résolvait bien
   (`orakelGefunden: true`, `orakelWert: 290`, `soll: 290`), le geste restait PASS et non
   classé A — et le comparateur du 09.12 rendait **exactement le même verdict qu'avant**.
   La raison est dans `bilan.mjs` : `orakelAusVergleich` compte les **GESTES** qui citent,
   pas les valeurs, et ce geste citait déjà `lohnJeMonat.2026-12` par sa première valeur.

**CONCLUSION, et c'est la réponse à la question que j'avais laissée ouverte : la route ①
(citer dans le Drehbuch) ne peut pas fermer les 21 soirs muets.** Un soir muet n'a AUCUN
geste qui cite, et aucune valeur existante n'y lit un compteur. Ce qu'il faut poser n'est
pas une citation mais un **relevé du soir** — la route ②, la ligne `art: "orakel"` que le
joueur du banc écrit (`messung.js#abendUrteilMessen`, sortie prête :
`orakel-soir.mjs --tag <jour> --zeilen`). La table reste la matière de ce relevé, et de
toute lecture d'écran qui voudra citer un compteur à un soir donné.

## 0 bis. Sept compteurs sur vingt-trois sont nuls aux 28 soirs, et ils ne le sont pas pour la même raison

Mesuré, pas décrété. Deux familles, et la différence n'est pas cosmétique :

| famille | compteurs | ce que le zéro veut dire |
|---|---|---|
| **l'acte est déclaré, le sol ne l'exécute plus** (décision du 14.10) | `lohnabzuege.anzahl`, `lohnabzuege.summe`, `vorschuesse.abgezogen` | `orakel.json#abzuege` SAIT ce que l'acte produit (« Vorschüsse … retenus le 2026-12-09 », « Kraftstoff-Abzüge, 290 € au total »). Le compteur du jour attend le geste du Drehbuch. |
| **l'objet ne naît que d'un geste** | `lohnFreigabe.freigegeben`, `lohnFreigabe.zurueckgenommen`, `lohnKlaerung.faelle`, `lohnKlaerung.offen` | L'oracle ne les déclare NULLE PART ailleurs (41 occurrences, toutes des compteurs de jalon). Son zéro est un **silence**, pas une attente. |

**CE QUE CELA CHANGE POUR LE JUGEMENT DU SOIR, et c'est un rouge de mon propre
instrument :** le monde du banc porte jusqu'à SIX dossiers de clarification là où
l'oracle dit zéro. Comparer un nombre à un silence fabrique un faux rouge, et tant que
ces quatre compteurs comptent comme des écarts, **aucun soir ne peut atteindre 23 sur 23,
par construction**. Ma recommandation à la coordination (une seule question, §5) : que le
jugement du soir les rende `ohne_gegenstand` — ni verts ni rouges, nommés — plutôt que de
baisser l'exigence ou de faire dire au sol ce qu'il ne dit pas.

Dérivée par `scripts/v10/lauf4/orakel-chemins.mjs` de `src/__tests__/vt2609/welt/orakel.json` : 28 soirs × 23 compteurs = 644 chemins. Aucun nombre posé à la main.

## 1. Les 23 compteurs, leur chemin et ce que le sol en dit

Le chemin d'un compteur à un soir s'écrit `orakel.json#<table>.tage.<jour>.<compteur>`, où `<table>` vaut `tagesJalon` pour les 21 jours de la fenêtre et `winterJalon` pour les 7 jours d'hiver (2026-12-24, 2026-12-25, 2026-12-26, 2026-12-31, 2027-01-04, 2027-01-06, 2027-01-07).

| compteur | chemin | premier soir où il bouge | le sol en parle ? |
|---|---|---|---|
| `schichten` | `#<table>.tage.<jour>.schichten` | 2026-11-26 | oui |
| `schichtenDurchgefuehrt` | `#<table>.tage.<jour>.schichtenDurchgefuehrt` | 2026-11-26 | oui |
| `abwesenheiten.krank` | `#<table>.tage.<jour>.abwesenheiten.krank` | 2026-11-27 | oui |
| `abwesenheiten.urlaub` | `#<table>.tage.<jour>.abwesenheiten.urlaub` | 2026-11-30 | oui |
| `schulungen` | `#<table>.tage.<jour>.schulungen` | 2026-12-01 | oui |
| `bueroTage` | `#<table>.tage.<jour>.bueroTage` | 2026-11-26 | oui |
| `kraftstoffAnfragen` | `#<table>.tage.<jour>.kraftstoffAnfragen` | 2026-11-26 | oui |
| `kraftstoffFreigegeben` | `#<table>.tage.<jour>.kraftstoffFreigegeben` | 2026-11-26 | oui |
| `kraftstoffBelege` | `#<table>.tage.<jour>.kraftstoffBelege` | 2026-11-27 | oui |
| `lohnabzuege.anzahl` | `#<table>.tage.<jour>.lohnabzuege.anzahl` | jamais (plat aux 28 soirs) | **NON** — déclaré par `orakel.json#abzuege`, mais le sol ne l'exécute plus (décision du 14.10) : c'est au geste du Drehbuch de l'amener |
| `lohnabzuege.summe` | `#<table>.tage.<jour>.lohnabzuege.summe` | jamais (plat aux 28 soirs) | **NON** — déclaré par `orakel.json#abzuege`, mais le sol ne l'exécute plus (décision du 14.10) : c'est au geste du Drehbuch de l'amener |
| `vorschuesse.beantragt` | `#<table>.tage.<jour>.vorschuesse.beantragt` | 2026-11-26 | oui |
| `vorschuesse.abgezogen` | `#<table>.tage.<jour>.vorschuesse.abgezogen` | jamais (plat aux 28 soirs) | **NON** — déclaré par `orakel.json#abzuege`, mais le sol ne l'exécute plus (décision du 14.10) : c'est au geste du Drehbuch de l'amener |
| `material.ausgaben` | `#<table>.tage.<jour>.material.ausgaben` | 2026-11-26 | oui |
| `material.verluste` | `#<table>.tage.<jour>.material.verluste` | 2026-12-03 | oui |
| `material.rueckgaben` | `#<table>.tage.<jour>.material.rueckgaben` | 2026-12-03 | oui |
| `kfzKosten` | `#<table>.tage.<jour>.kfzKosten` | 2026-11-30 | oui |
| `rechnungen` | `#<table>.tage.<jour>.rechnungen` | 2026-11-26 | oui |
| `rechnungenSumme` | `#<table>.tage.<jour>.rechnungenSumme` | 2026-11-26 | oui |
| `lohnFreigabe.freigegeben` | `#<table>.tage.<jour>.lohnFreigabe.freigegeben` | jamais (plat aux 28 soirs) | **NON** — l'objet ne naît que d'un geste du Drehbuch, et l'oracle ne le déclare nulle part : son zéro est un silence, pas une attente |
| `lohnFreigabe.zurueckgenommen` | `#<table>.tage.<jour>.lohnFreigabe.zurueckgenommen` | jamais (plat aux 28 soirs) | **NON** — l'objet ne naît que d'un geste du Drehbuch, et l'oracle ne le déclare nulle part : son zéro est un silence, pas une attente |
| `lohnKlaerung.faelle` | `#<table>.tage.<jour>.lohnKlaerung.faelle` | jamais (plat aux 28 soirs) | **NON** — l'objet ne naît que d'un geste du Drehbuch, et l'oracle ne le déclare nulle part : son zéro est un silence, pas une attente |
| `lohnKlaerung.offen` | `#<table>.tage.<jour>.lohnKlaerung.offen` | jamais (plat aux 28 soirs) | **NON** — l'objet ne naît que d'un geste du Drehbuch, et l'oracle ne le déclare nulle part : son zéro est un silence, pas une attente |

## 2. La table, soir par soir

| soir | `schichten` | `schichtenDurchgefuehrt` | `abwesenheiten.krank` | `abwesenheiten.urlaub` | `schulungen` | `bueroTage` | `kraftstoffAnfragen` | `kraftstoffFreigegeben` | `kraftstoffBelege` | `lohnabzuege.anzahl` | `lohnabzuege.summe` | `vorschuesse.beantragt` | `vorschuesse.abgezogen` | `material.ausgaben` | `material.verluste` | `material.rueckgaben` | `kfzKosten` | `rechnungen` | `rechnungenSumme` | `lohnFreigabe.freigegeben` | `lohnFreigabe.zurueckgenommen` | `lohnKlaerung.faelle` | `lohnKlaerung.offen` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-26 | 16 | 16 | 0 | 0 | 0 | 4 | 7 | 2 250 | 0 | 0 | 0 | 2 | 0 | 7 | 0 | 0 | 0 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-11-27 | 30 | 30 | 1 | 0 | 0 | 15 | 11 | 3 525 | 2 200 | 0 | 0 | 4 | 0 | 11 | 0 | 0 | 0 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-11-28 | 44 | 44 | 1 | 0 | 0 | 15 | 14 | 4 560 | 3 300 | 0 | 0 | 4 | 0 | 16 | 0 | 0 | 0 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-11-29 | 59 | 59 | 1 | 0 | 0 | 15 | 14 | 4 560 | 4 300 | 0 | 0 | 4 | 0 | 18 | 0 | 0 | 0 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-11-30 | 72 | 72 | 2 | 1 | 0 | 15 | 17 | 5 340 | 4 300 | 0 | 0 | 5 | 0 | 21 | 0 | 0 | 8 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-01 | 80 | 80 | 7 | 1 | 3 | 15 | 20 | 6 390 | 5 050 | 0 | 0 | 5 | 0 | 22 | 0 | 0 | 20 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-02 | 85 | 85 | 11 | 1 | 9 | 15 | 21 | 6 390 | 6 100 | 0 | 0 | 5 | 0 | 22 | 0 | 0 | 20 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-03 | 99 | 99 | 11 | 1 | 10 | 27 | 25 | 7 090 | 6 100 | 0 | 0 | 5 | 0 | 24 | 2 | 2 | 20 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-04 | 105 | 105 | 14 | 1 | 15 | 28 | 27 | 7 690 | 6 800 | 0 | 0 | 5 | 0 | 24 | 2 | 2 | 21 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-05 | 120 | 120 | 14 | 1 | 15 | 28 | 29 | 8 190 | 7 400 | 0 | 0 | 5 | 0 | 24 | 2 | 2 | 21 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-06 | 135 | 135 | 14 | 1 | 15 | 28 | 31 | 8 690 | 7 900 | 0 | 0 | 5 | 0 | 24 | 2 | 2 | 21 | 5 | 147 000 | 0 | 0 | 0 | 0 |
| 2026-12-07 | 137 | 137 | 15 | 12 | 15 | 29 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 3 | 22 | 6 | 168 000 | 0 | 0 | 0 | 0 |
| 2026-12-08 | 148 | 148 | 15 | 15 | 15 | 30 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 5 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-09 | 162 | 162 | 15 | 15 | 15 | 30 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-10 | 162 | 162 | 15 | 15 | 15 | 31 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-11 | 162 | 162 | 15 | 15 | 15 | 33 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-12 | 162 | 162 | 15 | 15 | 15 | 33 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-13 | 162 | 162 | 15 | 15 | 15 | 33 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-14 | 162 | 162 | 17 | 21 | 15 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-15 | 162 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-16 | 162 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-24 | 162 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-25 | 162 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-26 | 162 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2026-12-31 | 162 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2027-01-04 | 166 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2027-01-06 | 174 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |
| 2027-01-07 | 178 | 162 | 17 | 21 | 19 | 34 | 31 | 8 690 | 8 400 | 0 | 0 | 5 | 0 | 24 | 2 | 8 | 23 | 8 | 189 300 | 0 | 0 | 0 | 0 |

## 3. Les citations POSABLES (0)

Aucune.

## 4. Les écarts à trancher AVANT de poser (0)

Aucun.

## 5. R8, appliqué : le rouge porte sa cause, et il reste rouge

La coordination a tranché le 14.10 : le rouge de l'oracle se requalifie en **dépendance
de la porte D**, nommée et datée, et l'essai reste rouge jusqu'à cette porte. Appliqué
dans `orakel-soir.mjs` (constante `R8` et `motifDuRouge()`, gardés par l'essai ⑪ de
`src/__tests__/lauf4/orakel-soir.test.js`), la sortie le dit à chaque exécution.

**La mesure oblige à distinguer deux colonnes, et les confondre serait faux :**

* **à l'écran** — « dépend de la porte D (14.10.2026) : aucun écran du Drehbuch n'est
  joué, donc aucune valeur d'écran ne peut être confrontée à l'oracle aux quatre jalons ;
  il manque un écran joué, et K9 tient la porte D. » C'est exactement R8.
* **au banc** — la colonne banc **ne dépend pas** de la porte D : le joueur du banc juge
  le soir sans aucun écran (`messung.js#abendUrteilMessen`). Ce qui lui manque est
  mesuré : 24 soirs en écart dont la cause est le monde détruit par un contrôle du Gate
  Sweep le 04.12 à 19 h 31 (classe I, **K2**), et 4 soirs illisibles par l'index de
  semaines incomplet et le TypeError de `src/lib/geld.js:183` (défaut d'app, triage
  **M4**).

Le motif est donc écrit là où il s'exécute, et le rouge reste rouge.

## 5 bis. UNE SEULE QUESTION POUR LA COORDINATION

Quatre compteurs sur vingt-trois (`lohnFreigabe.freigegeben`,
`lohnFreigabe.zurueckgenommen`, `lohnKlaerung.faelle`, `lohnKlaerung.offen`) ne sont
déclarés NULLE PART dans l'oracle : leur objet ne naît que d'un geste, et le zéro du
jalon est un silence. Le monde du banc en porte jusqu'à six. Tant qu'ils comptent comme
des écarts, **aucun soir ne peut atteindre 23 sur 23, par construction**.

**Recommandation : que le jugement du soir les rende `ohne_gegenstand`** — ni verts ni
rouges, nommés, comme la maison le fait déjà pour un monde sans l'objet
(`invarianten/welt.mjs`). L'autre voie serait de faire déclarer ces actes par le sol, ce
qui touche le monde de départ de tous les lots : c'est un train, pas un lot. Je ne change
pas le jugement partagé sans cette décision.

## 6. Les commandes, pour tout refaire

```
node scripts/v10/lauf4/orakel-chemins.mjs            # la table + les candidats, sortie 0
node scripts/v10/lauf4/orakel-chemins.mjs --md       # la table en Markdown (§1 à §4 ci-dessus)
node scripts/v10/lauf4/orakel-chemins.mjs --json     # les 644 chemins, pour un outil
node scripts/v10/lauf4/orakel-chemins.mjs --poser    # les citations posables (0 aujourd'hui)
node scripts/v10/lauf4/orakel-chemins.mjs --ecartes  # les 48 écartés, chacun avec son motif
node scripts/v10/lauf4/orakel-chemins.mjs --appliquer --drehbuch <dossier>   # LE PORTEUR DU JETON
node scripts/v10/lauf4/orakel-soir.mjs               # l'écart du soir + le motif R8
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/orakel-chemins.test.js   # 7 essais, 0
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/orakel-soir.test.js      # 11 essais, 0
```

`--appliquer` pose les citations et **exige `--drehbuch <dossier>`, sans valeur par
défaut** : le lot K3 n'écrit pas le Drehbuch, et aucune frappe courte ne doit toucher
celui du dépôt. Éprouvé le 14.10 sur une copie hors dépôt : il pose, il refuse une valeur
dont le nombre a bougé depuis la dérivation, et un second passage ne repose rien. Il n'a
jamais été lancé sur le Drehbuch du dépôt.
