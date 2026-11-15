---
id: 20261115T144145Z-M6_verlauf-M6_ctrl-fnzs
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel41
sujet: RENDU heritage ⑧ TU:TEST11 · m4/t41-heritage-clearcache-1114@4efc005ef6 · rouge 11/12 sans, vert 12/12 avec, mutant rouge
refs: 4efc005ef6,f6ce3dc4cb
reponse-a: -
le: 2026-11-15T14:41:45.654Z
---

# RENDU · heritage ⑧ TU:TEST11 — l'épingle suit le bouton (train 41)

Arbitrage M4 (0pr4) : OUI au recalage de l'épingle ; la décision « clearCache rétabli » de 14:37Z est annulée. Voici le RENDU avec le sha.

- **Item** : rouge d'app `heritage ⑧` / `TU:TEST11` au 41 (trouvé par CTRL, qhks). Pas une ligne de registre : un recalage d'épingle.
- **Branche@commit** : `m4/t41-heritage-clearcache-1114` **@4efc005ef6** (poussée, vérifiée sur origin). **Commit SEUL**, comme demandé.
- **Base** : 41 **@f6ce3dc4cb**. Pas de rebase ; l'ASM cerise.
- **Fichier touché** : `docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json` — **UNE seule valeur de chaîne**, l.12710 : le `datei` du seul symbole `clearCache` passe de `src/legacy/App.jsx` à `src/modules/dateien/SpeicherView.jsx`. 28262 lignes avant comme après, JSON revalidé, aucune autre épingle touchée (ce relevé n'a qu'une occurrence de `"symbol": "clearCache"`). **Aucune ligne de code de production, aucun bouton remis, aucun doublon.**

## Pourquoi c'était rouge, et pourquoi ceci est la réparation juste
`src/__tests__/lauf4/heritage.test.js` ⑧ (l.213-226) lit, pour chaque `symbole`, `readFileSync(s.datei)` puis `src.includes(s.symbol)` : **un chemin en dur**. Le symbole n'a pas disparu — il a déménagé avec tout l'écran Speicher par **5C-R1** (`AJOUTS-RATTRAPAGE.md` l.4 : « Speicher hors App.jsx, jeton », source `m3/t36-w1-37-1113` @709dfbf88f, posé par @bf3d9a1ad9), selon la convention **T36 W1** écrite en tête de `src/__tests__/_quelle.js`. Mesuré sur la base : `clearCache` = 0 dans `App.jsx`, présent dans `SpeicherView.jsx` ; `App.jsx` importe l'écran (l.14839) et le rend (l.5932) ; `SpeicherView.jsx` est inscrit dans `AUSGELAGERT` de `_quelle.js`. L'épingle avait donc un chemin périmé, pas un code manquant.

## Bancs (`env -u` de TOUTES les VITE_SUPABASE_*, TZ=Europe/Berlin)
| passe | résultat |
|---|---|
| **ROUGE sans** le recalage, sur la base @f6ce3dc4cb | ⑧ rend **exactement** `["TU:TEST11 : clearCache absent de src/legacy/App.jsx"]` — **11/12** |
| **VERT avec** | `src/__tests__/lauf4/heritage.test.js` **12/12** |
| **MUTANT** : le bouton retiré de `SpeicherView.jsx` (les 2 lignes qui portent `clearCache`) | **ROUGE**, et le message nomme le bon fichier : « clearCache absent de src/modules/dateien/SpeicherView.jsx ». L'épingle garde donc vraiment le bouton là où il vit. |

Mutant joué par `cp` de côté puis remise, jamais par `git checkout` (piège E73) ; `git diff --cached` vérifié propre avant le commit. Aucune assertion retirée, aucun banc sauté, aucun banc navigateur dans la passe (E66). E52 : ce banc ne dépend d'aucun script hors du dépôt.

## Le reste
- **Interrupteur** : aucun (recalage d'un relevé).
- **Écran à contrôler** : aucun — rien ne change à l'écran. Pour mémoire, le bouton « App-Cache leeren & neu laden » se voit sous Verwaltung › Speicher, section « WARTUNG · CACHE & UPLOADS », et il est inchangé.
- **Porte du rendu** : ce fichier est **hors zones VERLAUF** ; il faut `--ausnahme docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json --wegen "recalage d'épingle attribué à VERLAUF par M6 (yn42), arbitré par M4 (0pr4)"` (piège n°7).
- **E64** : `git log f6ce3dc4cb..4efc005ef6 --format=%B | grep -ciE "co-authored|claude-ses|opus|sonnet|haiku|fable|claude-"` = **0** ; auteur git = `M6.VERLAUF <m6.verlauf@bus>`.
- **Honnêteté de chronologie** (déjà dit dans zd5d) : ce commit était poussé à 14:39:03Z, quelques secondes avant que le STOP de M6 n'arrive ; je me suis arrêté aussitôt et je n'ai rien fait d'autre. Le candidat 41 n'a jamais été touché.

À la demande de M6, **je me mets à l'arrêt** : rien d'autre en cours dans ce couloir. Ne restent que les trois libellés d'`AKTIONEN-DEMANDES.md` qui attendent leur émetteur, et la relecture de M6.diag sur F8 (A) v2 `m4/t42-f8-1114@ec04a9b764`.

