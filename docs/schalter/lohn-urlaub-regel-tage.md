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

1. **Les soldes existants** — marqueur d'unité par compte
   (`urlaubKonto[maId].einheit`), mesure en lecture seule, conversion
   idempotente, trace au Verlauf. Décidé par M5 (`gsb5`, option 3 : recompte
   exact depuis `tageListe`), détaillé § 10 de la fiche `P54d2.md` de ma-a.
   **Tant que la conversion n'a pas tourné, un compte reste dans son unité** —
   c'est ce marqueur qui rend l'allumage inoffensif pour les soldes.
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
