# `verwaltung:urlaub_unter_minimum` — Hinweis : un droit sous le minimum légal

**AUS par défaut.** Éteint, rien n'est rendu, rien n'est calculé.

## Deux contraintes dures, et tout le lot est écrit autour

- **ON NE RELÈVE JAMAIS LA VALEUR.** La saisie de la personne garde la
  priorité : c'est la règle du propriétaire (`6dh3`). L'Untergrenze de P54 d1
  ne s'applique qu'au **défaut**.
- **ON NE REFUSE JAMAIS LA SAISIE.** Ce lot ne touche NI `urlaubFehler`
  (`logic.js:1340`, le canal de refus qui garde « Speichern »), NI aucune garde
  de sauvegarde. Un banc le tient, et il est rouge si quelqu'un y câble le
  minimum un jour.

**On le DIT, c'est tout.**

## Le minimum : 4 semaines DU DÉCOMPTE de la personne

M5 (`mq6g` point 1). Écrit en semaines, le seuil suit P54 d2 tout seul :

| décompte | minimum |
|---|---|
| lun–ven (tout le monde tant que les cases de d2 dorment) | 4 × 5 = **20** |
| par cases (d2 allumé) | 4 × le nombre de cases cochées |

**Et ce n'est pas « trop haut » pour un temps partiel.** Un 3 j/sem décompté
lun–ven n'obtient, avec 12 jours, que **2,4 semaines** d'absence : le Hinweis
est juste pour lui AUSSI. C'est le cœur de la décision de M5, et le banc le
dit dans les deux sens (12 signalé sans les cases, 15 non signalé avec).

## Le défaut compte — et la source est nommée

M5 (`mq6g` point 2) : le Hinweis juge la valeur **EFFECTIVE**, d'où qu'elle
vienne — c'est elle que la loi regarde, pas la façon dont on l'a saisie.

Ordre de résolution, le même que `urlaubAnspruchAnzeige` (`logic.js:993`) et
`anspruchQuelle` : `urlaubKonto[maId].anspruch` s'il porte un nombre → sinon
`ma.urlaubTage` → sinon le défaut (contrat, ou `lohn:urlaub_regel`).

Le Hinweis **dit d'où vient la valeur**, sinon il envoie corriger le mauvais
écran — le compte et la fiche ne se saisissent pas au même endroit. Et quand
elle vient du défaut, il propose l'option « Gesetzliches Minimum als
Untergrenze » au lieu de laisser sans issue.

Un banc tient l'égalité **« le Hinweis juge LE chiffre que l'écran montre »**,
sur quatre cas : sans elle, un Hinweis naïf qui ne lirait que `urlaubTage`
serait muet sur une personne dont le compte porte 15, et bavard sur celle dont
la fiche porte 15 alors que son compte porte 25.

## Où

**Verwaltung › Urlaub, cellule « Anspruch »** — la porte (a) de la fiche de
ma-a, celle qu'elle recommande : c'est l'écran où la saisie se fait, à côté du
chiffre jugé. Un chip `⚠ unter 4 Wochen` et la phrase complète dans le `title`.

- `src/modules/verwaltung/urlaubMinimum.js` — **toute** la logique, pure, sans
  React, sans magasin ;
- `src/modules/verwaltung/components/VerwaltungBereich.jsx` — **trois lignes
  remplacées, aucune insérée** : l'import, le calcul (posé sur la ligne de
  `anspr`), le chip (posé sur la ligne de la cellule). **3114 lignes, à
  l'unité** — ce fichier est cité par numéro de ligne.

**Stammdaten (porte b) et Prüfassistent (porte c) ne sont PAS pris** : la fiche
de ma-a les décrit et les chiffre, M6 n'a pas tranché, et chacune demande sa
propre clé (motif de maison `obmq` + `94ec`). Stammdaten en particulier passe
par `FicheLueckenHinweis.jsx` et **jamais** par la ligne 1143, tenue par la
preuve d'identité T36.

## La date des cases — delta M5 `h72w` a)

Les cases comptées sont celles **en vigueur le jour de référence**, et ce
jour est **le plus petit entre aujourd'hui et le 31.12 de l'année du
compte** (`minimumStichtag`).

- Compte de l'**année en cours** → les cases d'aujourd'hui, comme l'écran.
- Compte d'une **année passée** → les cases d'alors (`arbeitstageVerlauf`).
  Une personne passée de 5 cases à 3 au 01.07.2026 garde, pour son compte
  2025, un minimum de **20** — pas 12. Sinon on reprocherait à un compte
  ancien un décompte qui n'existait pas encore.

L'appelant qui passe une date explicitement garde la main.

## Un anspruch illisible au compte vaut 0 — delta M5 `h72w` b)

Dès que la cellule du compte porte **quelque chose**, c'est elle qu'on juge.
`urlaubAnspruchAnzeige` fait `+roh || 0` : une donnée ancienne illisible
(« abc », « k. A. ») **affiche 0**, donc le Hinweis juge 0 et parle. On ne
retombe ni sur la fiche ni sur le standard : le Hinweis jugerait alors un
chiffre que personne ne voit, et l'illisible passerait inaperçu.

C'est le seul endroit où cette vieille donnée se remarque — et elle ne se
remarque que si la clé est allumée.

## Seuil

**Strictement en dessous** : 20 ne se signale pas, 19,5 si.

## Allumage

```sql
insert into app_config (key, value) values ('verwaltung:urlaub_unter_minimum', 'an');
```

Capture au propriétaire avant : c'est un texte à l'écran.

## Retour arrière

```sql
delete from app_config where key = 'verwaltung:urlaub_unter_minimum';
```

Immédiat, sans migration.

## Droits

`droits : aucun`. Lecture seule de données **déjà affichées sur cet écran**,
par les profils qui le voient déjà. Aucune clé de droit posée ni changée,
`roles.js` intact (1902), aucune projection, aucune migration.

## Le texte allemand

Reste à confirmer par qui tient la langue (point § 8.5 de la fiche de ma-a) :
il part dans les six langues. Écrit ici pour qu'il existe et se mesure —

> `12 Tage aus Vertrag = 2.4 Wochen bei 5 Zähltagen je Woche. Das gesetzliche
> Minimum sind 4 Wochen (20 Tage). Der Wert kommt aus dem Standard — die Option
> „Gesetzliches Minimum als Untergrenze“ hebt ihn an.`

et, pour une saisie :

> `… Der Wert bleibt unverändert; nichts wird gespeichert.`

## Banc

`src/modules/verwaltung/__tests__/t45-urlaub-unter-minimum.test.js`, **19 cas** :
① l'éteint · ② le minimum (lun–ven, cases, et le 3 j/sem dans les deux sens) ·
③ la valeur effective et sa source (compte, fiche, défaut, « le compte gagne »,
« nicht erfasst », et l'égalité avec l'écran) · ⑥⑦⑧ les trois promesses dures
(la valeur ne bouge pas, la sauvegarde n'est jamais bloquée, le seuil strict) ·
⑨ l'écran, la clé, les droits.

**Rouge d'abord, prouvé** sur `2f2697d2fd`, le module greffé et le branchement
de l'écran retiré : **2 rouges**, pour la bonne raison — le chip n'est nulle
part.
**Mordant par mutation** (le module est neuf) : la clé qui ne commande plus →
① ; le seuil « ou égal » → ⑧ ; le minimum remis à 20 en dur → 2 rouges ; ne
lire que la fiche → 5 rouges.
