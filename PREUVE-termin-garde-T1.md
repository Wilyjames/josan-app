# PREUVE — termin-garde · coord/termin-garde @ 9904c985b2 (RENDU B.tg via B, c83s ; ordre A r0yb)
Relecteur : C.rel-cets · 08.11. Base 162c6977e6. Delta : 1 fichier (ma-chat-termin-ui.test.jsx ⑤, +8/−2).

- ⑤ réécrit : `git diff-tree -r -m` sur la plage figée [22595bea7f, 9ab2a37c32] → aucun fichier dans dispoteam/ ni DispoChatFaeden.jsx. Les autres assertions de ⑤ sont intactes ; aucun test supprimé, aucune borne montée.
- Fichier sur la tête : 5/5 VERTS.
- Mutant M1 : un SHA absent ajouté à la plage → `fatal: bad revision` → ⑤ ROUGE. Un commit manquant ne passe donc pas en silence.
- 9ab2a37c32 (fusion) : `-m` liste 76 fichiers, aucun dans dispoteam/.
- Constats :
  - Le garde porte maintenant sur des commits IMMUABLES : aucun code futur ne peut le faire rougir. C'est une décision A (r0yb), qui revient à archiver la propriété « le lot Termin n'a pas touché Team DISPO ». La protection de Team DISPO contre de futurs changements n'est plus dans ⑤.
  - Clone superficiel : 22595bea7f est à 260 commits de la tête et 9ab2a37c32 à 172. Une session cloud clonée à la profondeur par défaut (50) n'a pas ces objets → ⑤ ROUGE (fatal). L'ancien garde (d853e899c1) avait le même défaut. Mineur.

## Delta 3830480c17 (prre) — clone superficiel
- `git cat-file -e <sha>^{commit}` avant le diff-tree. Si le SHA est absent, ⑤ est ROUGE avec le message « clone superficiel : lancer git fetch --unshallow ».
- Tête : 5/5. Mutant SHA absent → ROUGE avec ce message. ESLint 0. Mineur-2 LEVÉ.
