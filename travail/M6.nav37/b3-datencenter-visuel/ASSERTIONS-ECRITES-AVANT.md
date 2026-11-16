# B3 — ce que j'affirme AVANT d'avoir lu les chiffres
M6.nav37 · écrit le 2026-11-16T13:51Z, pendant que la série tourne, avant tout relevé.
Base : la source du front du staging (`8b2c35a640`), lue avant toute capture, et la sonde
d'atteignabilité (8 profils, 1440 clair) qui a déjà tourné.

## Ce que la sonde a déjà établi (ce n'est donc plus une affirmation)

Les **huit** profils essayés ouvrent le Datencenter dans mon monde de banc — master, chefin,
teamleiter, verwaltung, material, statistiker, lohn, qm. La liste du code
(`roles.js`) n'en donne que deux (master, chefin) : c'est le menu VIVANT
(`role_permissions`) qui décide, et il accorde plus. Mesuré, pas supposé.

## B1 — l'écran ne change pas

Sur les trois bancs, AUS et EIN donnent les **mêmes** nombres d'éléments visibles, de lignes,
de boutons, de tuiles, et les mêmes boîtes. B3 ne retire rien de l'écran : elle arrête de
DEMANDER des sources. Raison : `hooks.js:145-150`, la clé n'entre que dans `quellenFuerSicht`,
qui borne la LECTURE.

## B2 — la lecture se réduit, et seulement pour les profils sans la paie

Sous EIN, le journal des requêtes doit porter un paramètre `nur=` plus court qu'une lecture
des seize sources, pour `teamleiter` et `verwaltung`. Raison : `sichtbareKategorien(drole)`
(`logic.js:919-924`) ; `ohneLohn` (`logic.js:116`) retire `lohn` au teamleiter, qui n'a pas
`sonder.verdienst_je_person` ; `verwaltung`, hors `ALLES_ROLLEN`, n'a que ses catégories plus
les non confidentielles (`VERTRAULICH` = `au`, `ma_dokument`, `lohn`).

## B3 — le témoin `master` ne bouge pas

Ni à l'écran ni dans le réseau. Raison : il a `sonder.datencenter_alles` ET
`sonder.verdienst_je_person`, donc `sichtbareKategorien` lui rend les seize catégories, et le
bornage ne borne rien. **Si le master bouge, l'écart ne vient pas du voile** et je dois
trouver quoi d'autre le fait.

## B4 — le Stand n'est pas verrouillé

Le nombre de boutons ACTIFS (non `disabled`) ne baisse pas entre AUS et EIN. Raison : la clé
ne touche aucun droit d'écriture ; elle n'entre que dans `enabled` d'une requête de lecture.

## B5 — aucune requête en échec que la clé aurait causée

Le nombre de réponses hors 2xx ne monte pas entre AUS et EIN.

## Ce que je n'affirme PAS

- **Les quatre tuiles à « – » et « Stand nicht gelesen » : je m'attends à ne RIEN voir.**
  `statusUngelesen = b3An && !!statusQ.isError` (`hooks.js:276`) : il faut que la couche de
  suivi soit ILLISIBLE. Dans un monde de banc sain elle se lit. Si c'est le cas, j'écrirai
  « non observable, cause : … », **jamais « 0 défaut »**, et je ne fabriquerai pas une panne
  que la prod n'a pas.
- Rien sur le repli « une catégorie qu'on ne sait pas borner fait tout lire » : il demande une
  couche d'affichage illisible, même raison.
- Rien sur le staging ni la prod : build local, sans clés `VITE_SUPABASE_*` réelles.

## Une prémisse que je nomme avant d'être démenti (ajouté 13:53Z, toujours avant lecture)

B2 et B3 reposent sur les listes STATIQUES `ALLES_ROLLEN` et `LOHN_JE_PERSON`. Or
`rechtOderStandard` (`rechteSpeicher.js:92-96`) lit d'abord la table VIVANTE des droits et ne
retombe sur la liste du code que si elle est absente — exactement ce que la sonde vient de
montrer pour le menu (huit profils au lieu de deux).

Donc : si `master` bouge, ou si `teamleiter` ne bouge pas, **ce ne sera pas une surprise à
expliquer après coup** — ce sera la table vivante qui n'accorde pas ce que la liste du code
laisse croire. Je le dirai ainsi, avec le `nur=` mesuré par profil comme preuve.
