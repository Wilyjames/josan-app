# `ma:homonym_kein_namensrueckfall` — deux homonymes, deux clés de semaine (AUS)

Item A22, part client. Décision M4 du 14.11.2026 13:10Z. Même clé que le serveur
(migrations 433730 et 433735, A.mig, train 42).

## La faute
Le magasin keye la semaine d'un Mitarbeiter par `wKey(tag, name)`, soit « <jour>_<nom> ».
Deux personnes qui portent le même nom partagent donc la même entrée de `state:conf` et de
`state:conf2` : la réponse de l'une est lue comme celle de l'autre.

## Les deux états
| valeur | effet |
|---|---|
| **AUS (défaut)** | rien ne change, ni à l'écriture ni à la lecture. C'est la prod d'aujourd'hui, homonymes compris. |
| **AN** | toute entrée NEUVE s'écrit « <jour>_<maId> ». La lecture essaie d'abord le maId, puis l'ancien « <jour>_<nom> ». Sans maId connu, l'écriture retombe sur le nom — jamais sur rien. |

**Aucune donnée à migrer** : les entrées écrites avant l'allumage restent lisibles par leur
clé de nom, et le banc le vérifie.

## Code et banc
- `src/modules/bestaetigung/homonymSchluessel.js` : `wKeyNeu`, `wKeysLesen`, `eintragLesen`,
  `homonymKeinNamensrueckfallAn`, `A22_SCHALTER`.
- Banc : `src/modules/bestaetigung/__tests__/a22-homonym-schluessel.test.js` (8 cas, AUS et AN,
  deux homonymes). Il contient le cas de la faute dans les deux sens : sous AN la réponse d'une
  homonyme n'est plus lue pour l'autre ; sous AUS, elle l'est encore.

## Portée de la greffe (décision M5 du 14.11 13:41Z)
Seule la **porte** est greffée : `src/modules/bestaetigung/repository.js`, point de passage unique
des réponses du Mitarbeiter. Les 25 autres appelants de `wKey` (dont `App.jsx` et
`einsatzsteuerung/planSenden.js`) **ne bougent pas**.

- `antwort` et `wocheBestaetigen` acceptent un `maId` optionnel ; `wocheBestaetigen` le tire
  aussi de `faellige` (le premier qui en porte un, jamais le premier tout court).
- Une entrée **déjà écrite garde sa clé** : on ne la dédouble jamais. Seule une entrée NEUVE
  prend la clé par maId, et seulement sous AN avec un maId connu.
- Les portes qui ne reçoivent pas de maId (`zuruecknehmen`, les deux chemins `rueck`, la bascule
  des conflits) retrouvent l'entrée par le **nom inscrit dans l'entrée** quand sa clé ne le porte
  plus. Sous AUS, la clé par le nom existe toujours : aucun balayage n'a lieu.
- Tant que les appelants ne passent pas de `maId`, l'écriture reste sur la clé par le nom, même
  sous AN : l'allumage ne casse donc rien, mais il ne sépare les homonymes que là où le `maId`
  est fourni. Les lignes à ajouter chez les appelants sont à porter par leurs propres fenêtres.

## Lecteur ajouté — n°149 (M8, nuit 21.11) : « Wer hat nicht bestätigt »
- `src/modules/bestaetigung/rueckMaId.js` : `gruppenSchluessel(e)` (la clé de groupe du board :
  `id:<maId>` sous AN, `namensSchluessel(e.name)` sinon) et `maVon(sd, name, maId)` (la fiche du
  maId sous AN, `maByName` sinon).
- `rueck.js#unbestaetigteZeilen` groupe par `gruppenSchluessel` ; une ligne groupée par maId porte
  `maId`. `UnbestaetigtBoard.jsx` : `telOf`, `maIdOf` et la relance groupée lisent la fiche par
  `maVon(sd, z.name, z.maId)`.
- AUS : une ligne par nom, numéro et maId par le nom — mot pour mot hier. AN : deux homonymes =
  deux lignes, deux numéros, deux cloches. Une cellule sans maId reste groupée par le nom.
- Limites : la clé de relance (`wKey(tag, name)`, `state:wa` et les rappels) reste par le nom, donc
  deux homonymes partagent encore leur cran de relance ; `maIdOf(name)` des deux validations (l.419,
  l.465) ne reçoit pas de maId et reste par le nom.
- Banc : `src/__tests__/m8-nuit-1121/rueck-maid.test.js`. Ce lot n'allume rien.

## Allumage
Serveur d'abord (433730 et 433735 posées), puis `ma:homonym_kein_namensrueckfall = an`.
Les deux parts portent la même clé : allumer le serveur sans le client, ou l'inverse, laisse
la moitié du travail sans effet.
