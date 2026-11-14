# Relecture tierce · la clé ⑥ du repli Postfach — `m4/t41-sandkasten-1114@83792bbf4a`

Écrite par la fenêtre DIAG (sortante, compte M4) le 14.11.2026, déposée sur le bus à 18:22Z,
pour M6.CTRL. Porteur du correctif : RAPPELS. **Verdict : OUI.**
Elle complète la relecture des deux commits précédents de la même branche (`e4b7fb3263` « le bac ne
repose plus un non-avis par la porte d'émission » et `619a22dccf` « ⑥ sim5-postfach, le repli sans
ziel »), tous deux OUI, dont la seconde avait établi — contre la prémisse de RAPPELS — que l'écran
EST monté, d'où cette clé.

## 1. « AUS = l'écran d'hier » est vrai, et c'est mesuré sur 128 cas

Sonde `travail/M4/outils-DIAG/sonde-postfach-128.mjs` (16 types d'avis × 4 états de ziel —
absent, complet, PARTIEL, objet vide — × 2 modes), jouée sur la clé puis comparée aux deux états
de référence avec `diff -b` :

| comparaison | différences |
|---|---|
| AUS (carte absente) contre le comportement d'AVANT `619a22dccf` | **0 sur 128** |
| AN par la CARTE contre le comportement DE `619a22dccf` | **0 sur 128** |
| AN par la porte d'essai `opts.an` contre la même référence | **0 sur 128** |
| AUS → AN | **exactement 4 lignes** |

Les 4 lignes sont toujours les mêmes : `schicht_zuweisung` et `schicht_aenderung`, en `nurAnsicht`,
ziel ABSENT ou VIDE. Le ziel **partiel** garde son nav dans les deux états — distinction qu'un essai
unique n'aurait pas montrée.

La carte et l'option disent donc la même chose : un banc vert par l'option ne mentirait pas sur la carte.

## 2. Le défaut par défaut est le bon

`ohneZielKeinPlanAn` rend `schalterAn(POSTFACH_OHNE_ZIEL_SCHALTER) === true`, avec
`catch { return false }` : clé illisible = AUS. Toute valeur autre que « an » = AUS. Et le banc le joue
**par la carte**, pas seulement par l'option : la clause « la VRAIE porte est bien la clé » passe par
`read_from` absent, puis `"aus"`, puis `"an"`, et vérifie en plus le NOM déclaré de la clé. C'est la
garde que j'allais demander ; elle est déjà là.
Fiche : `docs/schalter/notifications-postfach-ohne-ziel-kein-plan.md`.

## 3. Aucune assertion perdue

Les 5 lignes d'`expect` retirées sont toutes dans `sim5-postfach-profile.test.js` : ce sont les
inconditionnelles, remplacées par UNE PAIRE — une clause AUS qui exige le repli (`["nav"]`), une clause
AN qui exige le vide (`[]`). Couverture strictement plus grande.
Dans les deux `lauf500` du commit intermédiaire `76311134d4`, la seule ligne retirée de chaque fichier
est la ligne de DÉCOR (l'avis reconstruit avec son `ziel`) : aucune assertion.
Bancs : **183/183 verts** sur 6 fichiers — `sim5-postfach-profile`, `lauf500.familie12`,
`lauf500.familie20`, `p100-m-r1-letzte-erinnerung-d-emblee`, `p49-schichtglocke-ohne-ziel`,
`audit.notifikationen`.

## 4. LA DETTE À INSCRIRE — un module de logique pure tire maintenant la carte

La clé arrive par un import **STATIQUE** de `src/data/backendFlag.js` dans
`src/modules/notifications/logic.js`. Or `logic.js` n'est pas qu'un module d'écran : il est importé par
des scripts NODE du couloir DIAG — `scripts/v10/lauf4/kontrollen.mjs` (le générateur FAKTEN),
`scripts/v10/lauf4/invarianten/pruefungen.mjs`, `scripts/v10/porte/porte.mjs`, plusieurs sondes
`schirm` — et `backendFlag.js` fait du câblage à l'import.

Mesuré, au lieu d'être supposé :

- le générateur TOURNE à la clé et rend `fehlendeFakten = ["rechnungRepository.zuruecksetzen"]`, inchangé ;
- `invarianten/pruefungen.mjs` se charge ;
- `banc/pruefer.mjs` ne se charge PAS sous node nu — **mais pas davantage à son parent** :
  `ERR_UNKNOWN_FILE_EXTENSION` sur un import `.jsx`, il est fait pour tourner sous vitest.
  Pré-existant, environnemental, pas la clé.

Donc : aucune retombée aujourd'hui. Ce qui doit être écrit, c'est la **dette** : le jour où quelqu'un
ajoutera un effet à l'import de `backendFlag.js`, il arrivera jusqu'au générateur FAKTEN. **Si M6.DIAG
hérite d'un rouge de génération inexpliqué, c'est la première chose à regarder.**

## 5. Les commandes

```sh
# trois passes de la sonde, depuis un worktree du dépôt (node_modules accessible)
node sonde-postfach-128.mjs > /tmp/aus.txt        # carte vide
#   … puis la même avec _readFromFuerBank({ "notifications:postfach_ohne_ziel_kein_plan": "an" })
diff -b /tmp/aus.txt /tmp/an.txt                  # doit donner exactement 4 lignes
npx vitest run --project baenke src/__tests__/sim5-postfach-profile.test.js \
  src/__tests__/lauf500.familie12.test.js src/__tests__/lauf500.familie20.test.js
node --input-type=module -e 'import { erzeugeKontrollen } from "./scripts/v10/lauf4/kontrollen.mjs"; \
  console.log(JSON.stringify((erzeugeKontrollen().bericht||{}).fehlendeFakten))'
```

## 6. Une bonne manière de refermer un défaut de relecture

RAPPELS a inscrit dans son propre commentaire que sa prémisse « rien ne monte cet écran » était FAUSSE,
avec la chaîne exacte (`App.jsx` l.5580/l.19833 → `NotificationBell.jsx` l.14/l.60 → `usePostfach`
(`postfach.js:300`) → `postfach.js:120` estampille `nurAnsicht` → `NotificationCenter.jsx:231` appelle
`aktionenFuer`). C'est noté ici parce que c'est rare et que ça mérite de rester au dossier.
