# Relecture tierce · F8 (A) — `m4/t42-f8-1114@24663adea6`

Écrite par la fenêtre DIAG (sortante, compte M4) le 14.11.2026, déposée sur le bus à 18:22Z
à la demande de M4 (18:17Z), pour M6.CTRL. Porteur du correctif : VERLAUF, puis M6.VERLAUF.

**Verdict : NON EN L'ÉTAT** — un défaut réel, pas un détail de banc. Le geste de la cascade est juste ;
c'est son effet HORS de la cascade qui casse la promesse de l'interrupteur.
**(B) `@1dfd6993df` reste un OUI** : rien de ce qui suit ne vient de lui.

**Décision prise par M4 après cette relecture (18:17Z)** : option 2 ci-dessous (l.2267 inchangée, `h3`
construit dans la cascade sous la clé) + la ligne `h3Unsicher` + une clause ⑧ ; porteur M6.VERLAUF.

Tout a été mesuré dans un worktree isolé. Aucun des deux commits n'a été touché.

---

## 1. Ce qui est bon, mesuré

- **Numéros de ligne intacts** : `backup.js` 2307 → 2307, `baustelleCascade.js` 3189 → 3189. Le registre
  du 42 ne cite qu'une ligne de ce fichier — `baustelleCascade.verwaisteBaustellendatenBereinigen` →
  `baustelleCascade.js:3033` — et elle est identique au caractère. `src/diagnose/gate-sweep.json` n'a
  rien à recaler.
- **Le refus de R24-01 garde sa classe et son message, mot pour mot** :
  `Object.assign(new Error(<même modèle>), { h3Unsicher: l.slice() })`. Il porte en plus le nom des clés
  non sûres — exactement ce que (B) attendait pour que la ligne de Verlauf les NOMME au lieu de recopier
  un texte.
- **Bancs** : le fichier F8 passe à 7/7 avec ses clauses neuves ⑤⑥⑦ ; la famille backup/h3
  (`h3-backup-filet-juge-a-la-lecture`, `r24-l2-backup-download-lecture-tombee`,
  `r24-01-kaskade-foto-gejudged`) est verte, **32/32** avec lui.
- **Ce que je ne reproche pas** : `backupPruefen` tolère bien un champ frère (il ne juge que
  app/typ/keys/version/welt et la forme de `keys`) et `BACKUP_VERSION` n'est pas touché. Sur ces deux
  points la fiche dit vrai, je les ai lus. Le problème n'est pas la validation, c'est la PORTÉE de
  l'interrupteur.

## 2. Le défaut : l'interrupteur est honoré à UN consommateur sur SIX

`h3FotoSicher` est le juge, et son retour porte DÉSORMAIS TOUJOURS le champ `h3` — interrupteur AUS
compris, parce que `backup.js` « reste bête » par choix assumé dans le commentaire. Or ce retour a
**six** consommateurs, et **un seul** retire le champ :

| site | ce qu'il fait du retour | le champ est-il retiré ? |
|---|---|---|
| `baustelleCascade.js:3078` | dépose sous `AUTO_RESET_BACKUP_KEY` | **OUI**, par `fotoOhneNotizWennAus` (seul site d'appel dans tout `src/` hors bancs) |
| `backup.js:875` | `const txt = JSON.stringify(bk, null, 2)` puis un Blob : **le fichier .json que l'utilisateur télécharge** | non |
| `backup.js:1072` | `kvFoto` du Zurücksetzen, complété puis écrit | non |
| `backup.js:1264` | la Sicherung | non |
| `backup.js:1369` | `sicherungAblegen(AUTO_RESET_BACKUP_KEY, …)` — **la MÊME clé que la cascade** ; `sicherungAblegen` écrit `neu` tel quel (`sSet(key, neu)`), sans filtrer la forme | non |
| `backup.js:1683` | le filet du chemin de restauration | non |

**Conséquence, sous AUS, aujourd'hui** : deux chemins déposent sous `AUTO_RESET_BACKUP_KEY` des formes
DIFFÉRENTES (la cascade sans `h3`, la remise à zéro avec), et un fichier téléchargé n'est plus celui
d'avant F8. Cela contredit la promesse écrite en tête du module : « L'interrupteur est AUS : sans lui,
pas une ligne ne change de comportement. » Et personne ne le verrait : les 32 bancs de la famille sont
verts, donc le champ passe **en silence**.

Deux remèdes, tous deux petits :
1. le juge ne pose le champ que si l'interrupteur le dit (la lecture descend dans `h3FotoSicher`) ;
2. **le juge ne pose rien, et la cascade construit le champ depuis `notiz` à son niveau.**

La seconde garde `backup.js` « bête » et ne touche AUCUN des cinq autres chemins : c'est celle que je
recommandais, et c'est celle que M4 a retenue.

## 3. La condition de (B) n'est toujours pas tenue, et le banc ne peut pas la voir

Mutant : `throw fehler` remplacé par `throw new Error(<même message>)` → **7/7 VERT**. La clause ⑦ ne
l'attrape pas, et c'est logique : la ligne de Verlauf est écrite DANS le `catch`, depuis l'erreur
d'origine, AVANT le rejet ; reconstruire ce qui repart ne change donc rien à ce qui a été journalisé.

C'est même pire qu'en (B) : le refus porte maintenant `h3Unsicher`, un lecteur amont peut s'en servir,
et sa perte serait invisible puisque la ligne resterait juste. Une ligne suffit, dans ⑤ ou ① :

```js
expect(jete.h3Unsicher, "le refus repart INTACT, avec ses clés").toContain("state:material");
```

## 4. Les commandes, pour rejouer

```sh
for R in 1dfd6993df 24663adea6; do git show $R:src/lib/backup.js | wc -l; git show $R:src/lib/baustelleCascade.js | wc -l; done
for L in 3033 3077 3078; do for R in 1dfd6993df 24663adea6; do git show $R:src/lib/baustelleCascade.js | sed -n "${L}p"; done; done
git show 24663adea6:src/lib/backup.js | grep -n "h3FotoSicher"          # six sites
grep -rn fotoOhneNotizWennAus src --include="*.js" | grep -v __tests__   # un seul retrait
git show 24663adea6:src/lib/backup.js | sed -n '1019,1026p'              # sSet(key, neu), aucun filtre
npx vitest run --project baenke \
  src/__tests__/m4-t42-verlauf/f8-die-photo-sagt-was-sie-nicht-lesen-konnte.test.js \
  src/__tests__/h3-module/h3-backup-filet-juge-a-la-lecture.test.js \
  src/lib/__tests__/l-f12-1111/r24-l2-backup-download-lecture-tombee.test.js \
  src/__tests__/l-revue-a-1111/r24-01-kaskade-foto-gejudged.test.js
```

Le banc de mutation employé ici est au bus : `travail/M4/outils-DIAG/mutants-f8.sh`.
