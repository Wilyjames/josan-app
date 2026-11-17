# Interrupteur `read_from["lohn:urlaub_regel_tage"]` — les jours de travail de la personne comptent

**AUS par défaut**, et il en faut **DEUX** : `lohn:urlaub_regel` (d1) **et**
celui-ci. L'un éteint, le décompte d'aujourd'hui, à l'octet : un jour d'Urlaub
est chaque jour du lundi au vendredi, pour tout le monde.

## Pourquoi (et pourquoi d1 ne suffisait pas)

Relecture légale M5 (`8ozg` § B) : les règles **b** (anteilig) et **c**
(gesetzliches Minimum) donnent un droit en **jours de travail de la personne**
(3 j/sem → c = 12). Décomptés lun–ven, ces douze jours ne font que
**2,4 semaines** : **sous le minimum légal**, et faux. C'est pour cela que d1
ne les propose même pas, et que d2 commence par le DÉCOMPTE.

## Ce que cette tranche livre

- **`src/lib/arbeitstage.js`** — les jours de travail de la personne, **datés** :
  - `ma.arbeitstage` = liste d'entiers 1..6 (1 = lundi … 6 = samedi). Absent ou
    vide = **lun–ven**, comme aujourd'hui. Le dimanche n'est pas offert.
  - `ma.arbeitstageVerlauf = [{ bis, arbeitstage }]` et `arbeitstageAm(ma, datum)`,
    **calqués à l'identique** sur `vertragVerlauf` / `vertragAm`. Sans la date,
    faire passer quelqu'un à 3 j/sem en novembre **recompterait son congé de
    janvier** — mot pour mot le bug L-B4 que `vertragVerlauf` a fermé.
  - « Arbeitstage pro Woche » = `arbeitstageAnzahl(ma, datum)` — **un seul champ
    sert aux deux** (M5 § B point 1).
  - `arbeitstageWechsel(ma, neu, ab)`, calqué sur `vertragWechsel` : les anciens
    jours sont gardés jusqu'à la **veille** de `ab`.
- **`urlaubstageListe(von, bis, ma)` et `urlaubstage(von, bis, ma)`** suivent la
  personne. `ma` est **facultatif** : sans lui, lun–ven, à l'octet.
  **Les deux suivent ENSEMBLE**, parce que `urlaubstage` garde la **porte
  d'entrée** de la réservation (`verwaltung/repository.js`). Si seule la Liste
  suivait, le samedi d'une personne qui travaille le samedi serait refusé **à la
  porte**, avant d'atteindre la liste.
- **Le passé ne bouge pas** : `wirksameUrlaubstage` préfère toujours la
  `tageListe` gelée d'une demande déjà posée, clé allumée ou non.
- **Le férié qui tombe un jour non travaillé** n'est pas un jour de la personne
  (`logic.js` « Feiertag », tranché par M3 `9xv6`).

## ⚠ La paie sort ENTIÈREMENT de d2 — et ne pas la toucher ne suffisait pas

`lohn/stundenkontoGutschrift.js` crédite l'AZK `Math.round((h * 60) / 5)` — un
**÷ 5 en dur** — en parcourant la semaine par la liste des jours. Les deux
forment une **paire** : 5 jours × h/5 = h, le Soll de la semaine. Il appelait
`urlaubstageListe` : **changer cette fonction l'aurait changé lui aussi**, même
« intouché » (M5, `gsb5` point 3).

Il appelle donc maintenant **`urlaubstageListeLunVen`**, qui ne suit **jamais**
personne. Un appel **nommé** dit pourquoi il ne suit pas la personne ; un
argument omis ne dirait rien et se « corrigerait » tout seul au premier passant.

Sans cela : un jour de congé d'un 3 j/sem dans une semaine **servie** serait
crédité h/5 au lieu de h/3 — pour h = 24, **4,8 h au lieu de 8 h dues, −3,2 h
par jour**, droit dans l'AZK. C'est le bug **03-M1** que ce fichier a été écrit
pour fermer. Le banc ⑱ est **rouge** si quelqu'un lui rebranche la liste qui
suit la personne.

## Droits : AUCUN de neuf, et aucune migration

`ma.arbeitstage` est un champ de **premier niveau** de l'élément Mitarbeiter.
La projection serveur de `app:stammdaten`
(`20261028020400_r32_feldprojektion_stammdaten.sql:121`) range par `rest` tout
champ non nommé dans `teile` → groupe `mitarbeiter`, droits `mitarbeiter.write`,
**déjà posés**. Aucune ligne SQL, aucune migration, `roles.js` intact.
Le loger sous `ma.vertrag` l'aurait fait passer au groupe `lohn` (`lohn.write`) :
un **déplacement de droits**, interdit par l'ordre du propriétaire (`ak0s`).

## `verwaltung/logic.js` ne gagne pas une ligne

Ce fichier est cité **par numéro de ligne** (bancs SIM5 « le 1:1 » :
`sim5-schulung-avis-ort-und-datum`, `sim5-schulung-trois-portes-lieu-et-date`,
qui exigent **1473 lignes exactement**). Les corps des deux listes vivent donc
dans `lib/arbeitstage.js`, et logic.js ne garde que des appels, sur ses propres
lignes. L'import est posé sur une **ligne existante** — et pas derrière un `//`,
qui l'aurait avalé en silence.

## Ce que cette tranche NE fait PAS (et qui a ses propres bancs rouges)

1. ~~Les soldes existants~~ — **livré, tranche 3/3**, voir
   « Les soldes » plus bas. Ce qui n'est PAS fait, et qui ne doit pas l'être
   ici : **la conversion n'a été exécutée nulle part**. La fonction existe,
   éteinte, avec son banc idempotent (M5, `gsb5`).
2. **Les règles b et c** à l'écran, et **les cases** sur la fiche. Reco de ma-a
   (§ 9.3) et de M3 : **Lohn → Büro-Personal** (`BueroPersonal.jsx`, à côté de
   « Urlaub/J. ») — ni Stammdaten, bloqué par la preuve d'identité T36, ni
   App.jsx. **M6 tranche.**

Elles ne sont pas « oubliées » : elles sont nommées ici pour qu'on voie ce qui
manque. **Tant qu'elles manquent, la clé ne doit pas s'allumer.**

## La porte de réservation (livrée, tranche 2/3)

`urlaubVerbuchen` refuse tout net quand `urlaubstage(von, bis) <= 0` — sa
première ligne utile. Tant que cette porte comptait lun–ven, une personne qui
travaille le **samedi** ne pouvait pas poser son samedi : la demande était
rejetée **avant** d'atteindre la liste des jours, et le défaut ne se voyait
nulle part. C'est pour cela que `urlaubstage` suit la personne elle aussi.

`urlaubVerbuchen` et `urlaubStornieren` prennent un `ma` **facultatif** ; sans
lui, lun–ven, à l'octet. `abwesenheit/wirkung.js` le passe à ses trois appels.

`lohn/bueroUrlaubHalbtag.js` **ne le passe pas** : il ne connaît que
`kalender.maId`, pas la fiche. Ses demi-journées du Büro-Kalender restent donc
sur lun–ven — elles portent de toute façon **un jour explicite**, choisi à la
main dans le calendrier, et non une période à décompter. Si cela doit changer,
il faudra lui donner la fiche, et c'est un lot à part.

`verwaltung/repository.js` est cité **par numéro de ligne** lui aussi
(**4122 lignes** exactement) : tout y est en remplacement sur place. Idem
`verwaltung/logic.js` (1473) et `VerwaltungBereich.jsx` (3114).

### Une garde de source ÉVITÉE plutôt que modifiée

`n217-ein-tag-zaehlt-einmal` cherche le texte `urlaubVerbuchen({ maId: m.id`
dans `wirkung.js` pour prouver que la porte d'approbation existe. Mon premier
jet écrivait `{ ma: m, maId: m.id` et la cassait. `maId` est donc resté en
premier : la garde retrouve sa ligne, et **aucune assertion n'a été touchée**.

## Les soldes (livré, tranche 3/3)

### Le piège, en un exemple

Une personne à 3 j/sem, droit 12, qui a posé une semaine civile entière :

| | anspruch | genommen | reste | en semaines |
|---|---|---|---|---|
| aujourd'hui (lun–ven) | 12 | 5 | 7 | **1,4** |
| règle allumée, sans rien faire | 12 | 5 | 7 | **2,33** |

`anspruch` vaut **12 avant et 12 après** (Teilzeit standard 12 ; règle c =
4 × 3 = 12). Le chiffre ne bouge pas, sa valeur double presque, et **personne ne
voit rien à l'écran**. Le sens de l'erreur est **défavorable à la personne** :
c'est du congé dû.

### La garde qui rend l'allumage inoffensif (M5, `gsb5` point 4)

Chaque compte porte **son** unité : `urlaubKonto[maId].einheit`, absent =
`"lun-ven"` (l'état de tous les comptes aujourd'hui — **aucune donnée à
écrire** pour cela). **Le décompte d'un compte suit SON unité, pas la clé
seule** : `repository.js` passe `ma` à `neueUrlaubstage` **seulement** si
`kontoFolgtPerson(konto)`. Clé allumée sans conversion = chaque compte reste
lun–ven, et le cas « ne rien faire » devient impossible **par construction**.

**Une exception, et je la déclare** : un compte **vide** (aucune demande au
registre, rien de pris, aucun report) suit la personne **immédiatement**. La
garde de M5 protège les **soldes existants** ; un compte vide n'en porte aucun.
Sans cette exception, une personne nouvellement embauchée qui travaille le
samedi ne pourrait pas poser son samedi tant que quelqu'un n'aurait pas
« converti » un compte qui ne contient rien.

### Le recompte, pas un prorata (M5, `gsb5` point 1)

Le prorata est une moyenne qui ne vaut que sur des semaines pleines, et il ment
**dans les deux sens** : lu/ma/me posés (3 jours tous travaillés) → vrai coût 3,
prorata 1,8, on **offre** 1,2 jour ; je/ve posés (aucun travaillé) → vrai coût 0,
prorata 1,2, on **prend** 1,2 jour qui n'est pas dû. Le recompte depuis
`gebuchteAntraege[].tageListe` est exact dans tous les cas, et il est
**vérifiable** : les dates sont là, gelées.

### Ce qui n'est JAMAIS touché

- `genommenJahre` des années **closes** — on ne réécrit jamais une année passée ;
- `anspruch` **saisi à la main** — décision humaine dans l'ancienne unité ; elle
  se re-décide, elle ne se convertit pas en silence. Elle est **signalée** ;
- un compte **sans `tageListe`** — aucun recompte deviné. Il garde son unité, et
  il **se voit** dans la mesure (`ohneListe`) ;
- les `tageListe` elles-mêmes : la preuve reste vérifiable après coup.

### L'ordre, qui ne se négocie pas

**Mesurer en lecture seule → montrer au propriétaire → écrire en une fois.**

1. `urlaubEinheit.js` — le marqueur, le recompte, `umstellungMessen()`. Il
   **n'écrit rien et ne lit aucun magasin** : on lui passe les données.
   La mesure dit la vérité **pendant que la clé est éteinte** : c'est à cela que
   servent `istArbeitstagRoh` / `arbeitstageRoh`, qui ne consultent pas les clés.
2. La capture au propriétaire — **hors de ce lot**.
3. `urlaubEinheitSchreiben.js` — `einheitUmstellen()`, la porte d'écriture.
   **Éteinte** : sans les deux clés, elle ne lit même pas le magasin et rend 0.

### Pourquoi un module à part pour l'écriture

M5 (`gsb5`) : « l'écriture passe par l'**APP** — une fonction du repository,
tracée au Verlauf — **jamais par SQL** ». C'est bien cette fonction-là. Elle vit
dans son propre fichier parce que `repository.js` est cité **par numéro de
ligne** (4122, à l'unité) : il ne peut pas gagner une méthode. **Même magasin,
même clé, même trace — seule l'adresse du code diffère.**

### Une mesure qui corrige la fiche `P54d2.md` § 10.9

§ 10.9 dit que le marqueur survit à la bascule d'année « par construction, et
il n'y a rien à ajouter ». **C'est vrai pour la survie** : `urlaubSpeichern`
reconstruit le compte avec `{ ...bisher, … }`, donc un champ déjà **au
magasin** survit — banc ㉑, vert, et il reste écrit pour le jour où quelqu'un
remplacera ce spread par une liste énumérée.

**Ce n'est pas vrai pour l'entrée** : cette même porte lit une liste **fermée**
de champs sur son argument (`anspruch`, `genommen`, `uebertrag`, `jahr`) et jette
le reste. Lui passer `einheit` ne le pose pas — **mesuré, et le banc le dit**.
C'est exactement ce qui manquait : une porte d'**entrée**. Elle existe
maintenant.

### Droits

`droits : urlaubkonto (lecture seule d'un droit existant)` — la même clé que
`urlaubSpeichern` (`roles.js` `urlaubkonto`, posée le 30.10.2026). **Aucune clé
neuve, aucun droit donné ni retiré, `roles.js` intact.** Le contrôle est
facultatif (`drole` absent = l'appelant l'a déjà fait, comme ailleurs dans ce
module) et **refuse** quand il est demandé et manquant.

## Allumage

```sql
insert into app_config (key, value) values ('lohn:urlaub_regel', 'an');
insert into app_config (key, value) values ('lohn:urlaub_regel_tage', 'an');
```

**Les deux sont nécessaires.** Et pas avant que les trois parts ci-dessus
soient livrées, ni avant la capture au propriétaire.

## Retour arrière

```sql
delete from app_config where key = 'lohn:urlaub_regel_tage';
```

Immédiat, sans migration. Les cases posées restent sur les fiches, simplement
plus personne ne les lit.

## Banc

`src/lib/__tests__/p1-p54d2-arbeitstage.test.js`, **22 cas** : ① l'ÉTEINT (les
cases posées ne changent rien ; chaque clé seule ne suffit pas ; sans `ma`,
lun–ven) · ③ la semaine d'un 3 j/sem coûte **trois** jours · ④ le **samedi**
compte, par la liste **et** par `urlaubstage` · ⑨ le passé garde sa `tageListe`
· ⑩ les jours sont **datés** · ⑪ sans cases, lun–ven · ⑱ la paie : aucun appel
à la liste qui suit la personne, et `abwesenheitsTage` rend les mêmes jours.

**Rouge d'abord, prouvé** sur `8b2c35a640`, le seul neuf greffé et le
branchement NON posé : **6 rouges**, tous pour la bonne raison.
**Passe** : 152 bancs (tout ce qui lit `urlaubstage`, `verwaltung/logic.js`,
`stundenkontoGutschrift`, `arbeitstage`, `urlaubVerbuchen`, `resturlaub`) —
**2457 verts, 0 rouge**.

### Bancs de la tranche 3/3

`src/modules/verwaltung/__tests__/p1-p54d2-einheit.test.js`, **20 cas** : le
marqueur absent = lun–ven · le compte vide suit la personne · le recompte exact
(les deux sens du mensonge du prorata) · aucune `tageListe` = rien de deviné ·
`anspruch` saisi signalé, pas converti · années closes intactes · la mesure
**n'écrit rien** (banc ㉔) · `kontoUmstellen` idempotente.

`src/modules/verwaltung/__tests__/p1-p54d2-porte.test.js`, **15 cas** : les 6 de
la porte (tranche 2/3) · ㉑ le marqueur survit à la bascule d'année, et
`urlaubSpeichern` **ne sait pas le poser** · ㉕ l'écriture : éteinte elle ne lit
rien, allumée elle écrit le recompte exact (5 → 1) et pose le marqueur, la trace
nomme **les deux soldes, les deux unités et la règle**, rejouée elle n'écrit
rien et **ne réécrit pas `convertiAm`**, un compte sans demande datée n'est pas
touché, et sans le droit la porte refuse.

**Mordant prouvé par mutation** (le module est neuf : un rouge « d'abord » n'y
dirait que « le fichier n'existe pas »). Quatre mutations, quatre rouges, chacun
sur le bon banc : la porte qui n'écoute plus la clé → ㉕ ÉTEINT ; le marqueur
non posé → ㉕ ALLUMÉ + idempotence ; la mesure qui ne voit plus « déjà
converti » → idempotence ; la trace qui ne dit plus l'unité → la trace.

**Passe de la tranche 3/3** : les **89** mêmes bancs — **1707 verts, 1 ignoré,
0 rouge**. Lignes verrouillées revérifiées : 4122 / 1473 / 3114 / 2082 / 77 /
1902, à l'unité.
