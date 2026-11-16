# CONSTAT · les alias B12 « Mitarbeiter N » ne se résolvent pas au monde du banc

Daté : 2026-11-16, 07:16Z. Auteur : M6.DIAG. Train 43, pièce 4/4 (recht-entzogen), ordre M4 75yd et qlji.
Nature : constat MONDE / instrument. Aucun nom de personne ici (règle B12 et règle du bus). 0 migration, 0 app.

## Le cas qui l'a montré

Geste `2026-12-03|lohn|recht-entzogen|lohnKlaerungRepository.anlegen#kontrolle`.

- Son eingabe nomme `name: "Mitarbeiter 5"` (alias B12 du compte m05).
- L'adaptateur (`scripts/v10/lauf4/banc/aufrufer.mjs`, entrée `lohnKlaerungRepository.anlegen`) cherche l'homme par `maDes` → `personVon` → `maVon`.
- `maVon` (`src/__tests__/vt2609/welt/welt.js`) compare à `id`, `name`, `testRolle` du DATENSATZ. Le monde garde les noms (décision M4 du 14.11 : B12 = le texte du plan, le monde reste tel quel, `namen-rollen.mjs`). L'alias ne correspond à rien.
- Verdict au rejeu du 03.12 (veille 02.12, branche m6/diag-t43-1116) : MONDE, motif « aucun Mitarbeiter « undefined » dans le monde ».
- Second défaut, plus petit, dans le motif : il cite `eingabe.mitarbeiter` alors que le geste porte `name`. D'où « undefined ».

La garde de droit (recht-entzogen) n'est donc jamais atteinte : le banc s'arrête avant la porte.

## La portée (mesurée)

- Drehbuch : 862 gestes sur 8036 portent un alias « Mitarbeiter N » dans leur eingabe. Ils touchent 141 portes sur 22 jours.
- Rejeu du 03.12 : 8 lignes dont le motif cite un alias (7 MONDE, 1 FAIL).
- Rejeu du 29.11 : 14 lignes (10 MONDE, 4 FAIL). Trois effets différents :
  1. Une phrase-gabarit `{Lohnabzug de Mitarbeiter 3 (m03), …}` ne retrouve pas l'objet : MONDE.
  2. Une relecture d'écran attend « Mitarbeiter 10 · … » là où l'écran affiche le nom du monde : FAIL ou MONDE.
  3. Un contrôle AUDIT attend le nom du monde et voit l'alias que le geste a écrit : FAIL.
- Il y a aussi un effet SILENCIEUX, sans motif : un retour rueck saisi « Mitarbeiter 2 » est rangé tel quel. La validation l'apparie aux cellules PAR LE NOM (`gleicherName`, `src/modules/bestaetigung/repository.js` validieren). Aucune Schicht n'est couverte, le geste rend « ok », et il ne mesure rien (remède 3, RENDU du 16.11 07:14Z).

Ces lignes ne sont pas des défauts d'app : c'est l'instrument qui ne traduit pas l'alias.

## Ce qui est déjà fait

Pour un seul geste neuf (erfassen-5, 03.12), l'adaptateur `rueckRepository.erfassen` résout le gabarit `{{ma:m09.name}}` au monde (commit dcd1d0e424). Aucun geste existant ne bouge.

## Recommandation (décision M4)

Le remède général est un chantier, pas une retouche : 862 gestes, verdicts qui bougent sur 22 jours.

1. Banc rouge d'abord : `personVon("Mitarbeiter 5")` doit rendre l'homme du compte m05. C'est la règle même de `namen-rollen.mjs` : n = numéro du compte. Rien n'est recopié, aucun nom n'est écrit.
2. Ensuite, `personVon` apprend l'alias (`/^Mitarbeiter (\d+)$/` → `m` + numéro sur deux chiffres → `maVon`). Le motif de `lohnKlaerungRepository.anlegen` cite le champ réellement lu.
3. Rejeu des 22 jours, liste avant/après verdict par verdict. Chaque verdict qui bouge est nommé (même condition que CTRL pour le remède 3).
4. Les relectures et contrôles AUDIT qui comparent un alias à un nom (effets 2 et 3) sont un second lot : ils comparent ce que l'écran montre, donc la traduction se fait côté attendu.

Rien de ceci n'entre au BEWEIS tant que M4 n'a pas tranché.
