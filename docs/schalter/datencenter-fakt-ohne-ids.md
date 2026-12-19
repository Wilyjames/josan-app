# `datencenter:fakt_ohne_ids` — l'empreinte d'un report ne porte plus les ids

| | |
|---|---|
| Clé | `read_from["datencenter:fakt_ohne_ids"]` |
| Allumé par | la valeur exacte `"an"` (toute autre valeur, et la clé absente : ÉTEINT) |
| État au train 42 | **ÉTEINT** — clé absente, donc rien ne change pour personne |
| Migration | aucune : la colonne `fakt` existe déjà, seul son CONTENU change |
| Item | B4 (train 42), preuves-k3-t3:207 |
| Lu par | `src/modules/datencenter/zurueckstellung.js` (`faktVon`) |
| Banc | `src/modules/datencenter/__tests__/b4-fakt-ohne-ids.test.js` |

## Le défaut

Le report d'une anomalie (Wiedervorlage) vit dans la table **partagée**
`datencenter_zurueckstellungen`, que lit tout appareil ayant la vue du
Datencenter. Son champ `fakt` était :

```
JSON.stringify([a.id, a.wurzeln, a.werte])
```

— les identifiants pseudonymes des pièces et des personnes, **et leurs
valeurs, en clair**, dans une ligne que l'on n'a pas besoin du droit de
*lecture* pour lire. Un profil qui voit le Datencenter sans avoir le droit sur
la paie ou la santé y lisait quand même des ids et des valeurs.

## Ce que l'interrupteur change, allumé

`fakt` ne sert qu'à une question : « le fait a-t-il bougé depuis le report ? »
Allumé, on y écrit une empreinte — `h1:` suivi de 128 bits — au lieu du fait.
La table ne contient donc plus d'id ni de valeur. La question reçoit la même
réponse : même fait, même empreinte ; fait changé, empreinte changée.

Éteint, `faktVon` rend l'ancienne forme, mot pour mot.

## Ce que l'empreinte n'est pas

**Ni un chiffrement, ni un secret.** Elle ne se *lit* pas, mais il n'y a pas de
clé : qui tient déjà un id candidat peut le tester en calculant son empreinte.
Ce que B4 obtient, c'est que la table ne **porte** plus les ids.

Pour aller plus loin il faudrait une empreinte **à clé**, calculée côté
serveur — donc une migration et du SQL, hors du couloir DATENCENTER. À
demander à M4 si le propriétaire le veut.

L'empreinte suit le patron de la maison (`lib/dokument/unterwegs-sync.js`) :
FNV-1a, quatre passes de départs différents, une empreinte de **comparaison**,
jamais une preuve.

## Les reports déjà posés

Ils tiennent. `ausgeblendet` regarde la FORME de l'empreinte rangée : ancienne
forme comparée à l'ancienne, `h1:` comparée à `h1:`. Changer de format ne
réveille donc pas toutes les anomalies rangées. Un report posé avant
l'allumage garde son ancien `fakt` en base jusqu'à son prochain report.

## Écran à contrôler

Material/Lager › Datencenter › Auffälligkeiten — reporter une anomalie à une
date, fermer, revenir : elle est encore rangée ; changer le fait (une pièce
déposée, une valeur qui bouge) : elle revient. Vérifier en base que la
nouvelle ligne `fakt` commence par `h1:` et ne porte aucun id.

## Retour en arrière

Retirer la clé de `read_from`. Les lignes déjà écrites en `h1:` restent
comparables : la lecture suit la forme de chaque ligne.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „datencenter“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5931` (`view==="datencenter"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
