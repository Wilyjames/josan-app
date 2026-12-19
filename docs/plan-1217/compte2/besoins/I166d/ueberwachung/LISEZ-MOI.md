# I166d (2) · ueberwachung-r8 et ueberwachung-r8-pglite sans lecture de paie — PROPOSITION du compte 2

`src/modules/v2/ansicht/ueberwachung/**` est une ZONE INTERDITE au compte 2 : la correction est ce patch, à poser par son propriétaire
(`git am`, base `reprise/c2-seul-paie-bancs-1219` @ b5890f4504, elle-même sur la tête c3faf871e2 ; ne touche que les deux bancs).

## Ce qui change (RÈGLE C1 07:44Z)
- **Avant toute lecture**, chaque chemin est jugé : `PAIE_NAME` (importé de `docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs`, la
  référence, comme `rechte/rollen-recht-1219`) et `MIGRATION_PAIE` (le motif de `scripts/paie-garde.mjs`, une migration dont le nom
  contient `lohn`). Un chemin de paie lève « paie : … n'est jamais lu » au lieu d'être ouvert.
- `ueberwachung-r8` : les migrations parcourues (cron.schedule), les `beleg` des producteurs navigateur et les deux lignes citées passent
  par `lies()` ; le filtre `/lohn/i` d'origine est gardé. + 2 tests : contre-épreuve (chaque chemin de paie refusé avant lecture) et
  origine des motifs.
- `ueberwachung-r8-pglite` : `lies()` refuse un chemin de paie avant lecture ; + 1 contre-épreuve.
- **git grep** : aucun dans ces deux bancs (rien à exclure par `PAIE_AUSSCHLUSS`).
- **vi.mock** : aucun module de paie n'est chargé. Les graphes d'import de `ueberwachung-r8` (`register.js`, `modell.js`) et de
  `ueberwachung-r8-pglite` (`m2-s-droits/_welt.js`) ne contiennent aucun fichier de paie (3 et 4 fichiers). Le surveillant le
  confirme. Un `vi.mock` serait donc sans objet.

## Preuve sous le surveillant de paie
Le surveillant vient de `reprise/c-paie-scripts-1219` @ 6389f71fe3 et n'est pas committé :
`node --import paie-garde.wache.mjs node_modules/.bin/vitest run <f> --maxWorkers=1`. Patch appliqué, chaque fichier seul :

| Banc | UTC | Europe/Berlin |
|---|---|---|
| `ueberwachung-r8` | 10/10, `[wache] 268 lectures, 0 paie` | 10/10, `[wache] 268 lectures, 0 paie` |
| `ueberwachung-r8-pglite` | 8/8, `[wache] 271 lectures, 0 paie` | 8/8, `[wache] 271 lectures, 0 paie` |

Sans le patch, sous le même surveillant, les deux bancs étaient déjà sans lecture de paie (8/8 et 7/7, « 0 paie ») : le patch rend la
règle explicite et testée (contre-épreuves) au lieu de dépendre des noms de fichiers choisis.
