# Interrupteur `verwaltung:schulung_datum_und_avisfolge` — VW-06 (train 41, C9)

14.11.2026, M1.ba-22, train 41. Item VW-06 du registre : « Schulung : l'avertissement
« avis non envoyé » vient APRÈS le succès ; la date est obligatoire dès qu'un champ autre
que « payé » change. »
Client seul, aucune migration, aucun droit ne change, rien n'est stocké.
Code : `src/modules/verwaltung/schulungDatumUndAvis.js` (la clé, `datumPflichtFehler`,
`rueckwegToast`), lu par `src/modules/verwaltung/logic.js` (`schulungFehler`, qui délègue)
et par `src/modules/verwaltung/components/VerwaltungBereich.jsx` (le retour de corbeille).
Banc : `src/modules/verwaltung/__tests__/vw06-schulung-datum-und-avisfolge.test.js` (22 cas).

## Ce que fait l'interrupteur

### ① L'ordre des mots, au retour d'une Schulung de la corbeille
- AUS (défaut) : l'écran crie « ⚠ le Mitarbeiter n'a pas été prévenu », PUIS le bouton dit
  « Schulung wiederhergestellt ». L'alarme arrive avant la nouvelle que le geste a réussi.
- EIN : le succès d'abord, l'avertissement ensuite — comme le fait déjà `schulungLoeschen`
  (VerwaltungBereich l.1557, correctif du 23.10, lot C ①).

**`RueckwegKnopf` n'est PAS touché**, et c'est le point de forme de cet item. La décision du
23.10 (lot C ①) est écrite dans l'écran : « il est cité 18 fois par ligne et son contrat reste
le sien », et DEUX bancs posés verrouillent ses 77 lignes
(`sim5-schulung-trois-portes-lieu-et-date:176`, `t6p-papierkorb-rueckholung-nennt-konflikte:168`).
On décore donc le `toast` qu'on lui passe : `rueckwegToast(toast)` laisse passer chaque mot et
dit juste après celui qu'on lui a confié par `spaeter()`. Comme le bouton dit son succès après
`onGrund`, l'avertissement sort après le succès — sans une ligne de plus dans le bouton.
Un seul mandataire par `toast` (WeakMap), pour que l'écran obtienne le même aux deux endroits
sans variable nouvelle.

### ② La date, dès qu'un champ autre que « payé » change
- AUS (défaut) : la règle du 23.10 (lot C ⑤) — la date est exigée du NEUF, et quand
  `von` / `bis` / `datum` changent. Effacer une date reste un changement, donc refusé.
- EIN : elle est aussi exigée dès qu'un champ AUTRE QUE `bezahlt` change sur un
  enregistrement sans date. « Als bezahlt markieren » reste permis sur un ancien sans date —
  c'est exactement le cas que la relâche du 23.10 protégeait, et il tient.
Le motif ne bouge pas d'un mot : « Datum ist Pflicht — ohne Datum sperrt die Schulung keinen
Tag und niemand wird benachrichtigt ».

## Le verrou des lignes, qui a dicté la forme
Le banc posé `sim5-schulung-avis-ort-und-datum` ⑫ « LE 1:1 » fixe le nombre EXACT de lignes de
`verwaltung/repository.js` (3947), `verwaltung/logic.js` (1473),
`components/VerwaltungBereich.jsx` (3114) et `notifications/ereignisse.js` (2082), parce que
`docs` les cite par numéro de ligne. Tout ce qui est neuf vit donc dans le module neuf ; dans
ces fichiers, des lignes existantes sont REMPLACÉES, jamais ajoutées — y compris les imports,
posés en bout de ligne d'import existante. Le banc de VW-06 re-mesure ces quatre nombres,
pour qu'une insertion se voie tout de suite.

## Contrôle avant d'allumer
- Contrôle visuel par nav37 / nav37b, à 390 et 1440 px, en clair et en sombre, AUS puis EIN :
  - Verwaltung › Schulungen › corbeille › « ↩ Wiederherstellen » sur une Schulung dont l'avis
    ne part pas : l'ordre des deux toasts doit s'inverser, et l'avertissement rester en `warn`.
  - Verwaltung › Schulungen : modifier le thème d'une ancienne Schulung SANS date — sous EIN
    le refus doit apparaître avec son motif ; « Als bezahlt markieren » doit rester possible.
- Vérifier avec le propriétaire que le refus est voulu sur un ancien enregistrement sans date :
  sous EIN, une personne qui corrige un thème devra d'abord saisir la date.
