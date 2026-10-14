# Convention de famille — durchfuehrungRepository.setzen (3 branches de statut)

Écrit par S2, à la demande de la coordination (pont K4/CET), pour que K4 ait le nom exact
et n'ait pas à deviner. **Ne pas poser directement dans `FAMILLE_VARIANTE`
(scripts/v10/lauf4/kontrollen.mjs) ni dans `TABLEAU/CET.md` depuis cette branche** : ces
deux fichiers appartiennent à K4/CET (CET en est l'unique écrivain par décision de la
coordination du 13.10) ; ce document est la proposition que CET pourra reprendre telle
quelle ou corriger.

## Constat (déjà mesuré et retenu par CET, paquet 19 — voir TABLEAU/CET.md et
scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md, entrée `durchfuehrungRepository.setzen`)

Trois actions, trois boutons mutuellement exclusifs selon l'état de la ligne
(`DurchfuehrungBoard.jsx:529-545`) :

| `eingabe.status` | Ancre réelle | Comportement supplémentaire |
|---|---|---|
| `"durchgefuehrt"` | `df.durchgefuehrt` | si le mois est clos (`imAbschluss`, :531-533), ouvre EN PLUS un formulaire de correction avant d'écrire |
| `"nicht_durchgefuehrt"` | `df.nicht-durchgefuehrt` | ouvre le formulaire grund (JosanWahl) + notiz (textarea) + bouton `bst-ok` |
| `"offen"` | `df.zuruecknehmen` | appelle `feststellungZuruecknehmen`, pas de formulaire propre à la ligne |

`FAMILLE_VARIANTE` (kontrollen.mjs:117-120) n'a aujourd'hui que deux clefs, `principale`
(assignée à la geste « passage » de la porte, kontrollen.mjs:584) et `zweite` (assignée à
la geste « zweitesOnglet », kontrollen.mjs:644) — un schéma pensé pour deux RÔLES de
mesure, pas pour N valeurs d'un même champ `status`. Couvrir les trois branches par
VALEUR demande donc, en plus des noms ci-dessous, que K4 étende la logique d'assignation
(lire `eingabe.status` plutôt que seulement le rôle passage/zweitesOnglet) : ce n'est pas
une simple clef à ajouter au dictionnaire, c'est un branchement par valeur à écrire —
ce document donne les noms, pas le code de dispatch, qui reste chez K4.

## Noms de famille proposés (3, kebab-case, même convention que les 2 entrées existantes
de FAMILLE_VARIANTE — `tausch-kollege-antwort-ja`/`-nein`, `tausch-zurueckziehen-buero`/`-ma`)

| Clef proposée | `eingabe.status` | Nom de famille (`rezept.familie`) | Gabarit |
|---|---|---|---|
| `principale` | `"durchgefuehrt"` | `durchfuehrung-setzen-durchgefuehrt` | à écrire (CET) — recette ci-dessous |
| `zweite` | `"nicht_durchgefuehrt"` | `durchfuehrung-setzen-nicht-durchgefuehrt` | **déjà écrit** — le gabarit de S2 retenu au paquet 19 devient celui-ci sans changer une ligne |
| `troisieme` (clef à ajouter au schéma) | `"offen"` | `durchfuehrung-setzen-zuruecknehmen` | à écrire (CET) — recette ci-dessous |

```js
"durchfuehrungRepository.setzen": {
  principale: "durchfuehrung-setzen-durchgefuehrt",
  zweite: "durchfuehrung-setzen-nicht-durchgefuehrt",
  troisieme: "durchfuehrung-setzen-zuruecknehmen",
},
```

## Recette par branche (reprise de PORTES-SANS-GABARIT.md, déjà écrite par CET — recopiée
ici pour que K4 n'ait pas à ouvrir un second fichier)

- **durchgefuehrt** : `waehle .wp .jw-knopf sur ${eingabe.tag}` ; `klick [data-anker="df.zeile"]:has-text(nom):has-text(datumLabel):has-text(baustelle) [data-anker="df.durchgefuehrt"]` (mois clos : remplir ensuite le formulaire de correction).
- **nicht_durchgefuehrt** : les pas déjà écrits par S2 (gabarit retenu, paquet 19), tels quels.
- **offen** : même ciblage de ligne (nom + datumLabel + baustelle), puis `klick [data-anker="df.zuruecknehmen"]`.

## Même correctif attend deux autres portes de la même famille d'obstacle (« branchement
de statut sans filet »), déjà nommées par CET au registre — mêmes 3 noms non réutilisables
tels quels, mais même schéma à clef `troisieme` si une troisième branche s'y présente :
`durchfuehrungRepository.sakraMeldung` (2 branches, FAUX VERT, S2 a refusé) et
`kontrolleRepository.setzen` (2 branches, FAUX VERT, S2 a refusé). Ces deux-là n'ont besoin
que des 2 clefs existantes (`principale`/`zweite`) — seul `durchfuehrungRepository.setzen`
a besoin d'une troisième.
