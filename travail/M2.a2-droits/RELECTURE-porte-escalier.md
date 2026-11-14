# Relecture porte-escalier (PERF), quatre yeux — M2.a2-droits, 14.11, 14:12Z
Sommet relu : m4/t42-porte-escalier-1114 @92937498ab. Diff utile : 850f0d4ca0..92937498ab (3 fichiers : porte-rendu.mjs +25/-4, couloirs.json +2/-1, banc +75). Aucun trailer dans les 2 commits.

## Banc et ESLint
- `PIEGE_LOG=… lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/perf-porte-1114/porte-rendu.test.js` → **35/35**, tentatives sortantes : 0.
- ESLint sur les 2 fichiers .mjs/.js touchés → 0.

## Les trois points demandés
| point | résultat |
|---|---|
| sans --gel, la porte est stricte mot pour mot | **OK** : eigenesNeben rend faux quand GEL est vide, donc on garde l'ancien chemin `fremd`. Seul le texte du refus gagne « donne --gel <ref> ». Banc ㉑, et mon rejeu B0. |
| un fichier déjà présent au gel est REFUSÉ | **OK** : banc ㉔. Mais ce n'est vrai que si le gel est un VRAI commit, voir le défaut ①. |
| un fichier d'un autre couloir est REFUSÉ | **NON** dans le cas général, voir le défaut ③. Le banc ㉒ ne teste qu'un chemin sans aucune marque. |
| aucune autre règle n'est assouplie | **NON** : une suppression passe maintenant, voir le défaut ②. |

## Défauts (rejoués dans un dépôt jetable, avec le script du sommet)
1. **--gel faux, ça laisse passer.** `--gel deadbeefnope` : imGel vaut toujours faux, donc tout banc marqué devient « à soi ». Rejeu A : point ② **PASSE**. Une faute de frappe ouvre la porte.
   - Correction : `git rev-parse --verify "${GEL}^{commit}"`. S'il échoue, sortir avec le code 2, comme pour --base.
   - Mieux encore : exiger que le gel soit un ancêtre de BASE.
2. **Une suppression passe pour « modifiée par son auteur ».** Un banc marqué, né après le gel, supprimé au t42 : rejeu B → point ② **PASSE**, avec « modifiés par leur auteur : …h6.test.js ». Sans --gel, la même chose donne REFUS (B0). C'est un banc qu'on enlève sans quatre yeux.
   - Correction : `eigenesNeben` seulement si `stand === "M"`. Pour D et R, garder `fremd`.
3. **La marque "perf-" est une sous-chaîne.** `src/__tests__/m3-perf-lohn-1114/lohn.test.js` (M3, né après le gel) : rejeu C → point ② **PASSE** pour PERF. Le dépôt contient déjà des chemins `m3-perf-*` (docs/m3-perf-team-rendu-1112/…, RAPPORT-m3-perf-*).
   - Correction : ancrer la marque au début d'un segment de chemin, par exemple `/(^|\/)perf-/`. Garder "/perf/" tel quel. Pour "porte-rendu", ancrer sur le segment aussi.
   - Ajouter un banc témoin `m3-perf-…` → REFUS.

## Verdict
**À REVOIR.** Le principe est sain et le comportement par défaut (sans --gel) est inchangé, mais les défauts ①②③ assouplissent la porte. Il faut trois corrections d'une ligne chacune, plus trois bancs témoins (gel introuvable, suppression, marque d'un autre couloir).

---
# v2 — @1667b3d8b4, 14:21Z — **ACCEPTÉE**
Diff : 850f0d4ca0..1667b3d8b4, 3 fichiers, aucun fichier d'app, 0 trailer.
Banc v2 sous le piège : **40/40**, tentatives sortantes : 0. ESLint 0.
Porte v1 (92937498ab) + bancs v2 → **4 rouges exactement** : ㉕, ㉕bis, ㉖, ㉗. Les témoins mordent.

Mes rejeux, dans un dépôt jetable, avec le script du sommet :
- ① `--gel deadbeefnope` → code 2, message « introuvable ». `--gel HEAD` (pas un ancêtre de la base) → code 2. Un vrai gel → ② PASSE.
- ② un banc marqué, né après le gel, supprimé → ② **REFUS**.
- ③ src/__tests__/m3-perf-lohn-1114/… → ② **REFUS**.

Remarque sans blocage : imGel lit `${GEL}:…` et non gelSha. C'est équivalent, puisque GEL a été vérifié juste avant.
