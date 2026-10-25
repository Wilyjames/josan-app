# Message à coller dans « UVA deployer » (fenêtre locale, `C:\Users\wilfr\josan-app`)

La fenêtre de pose cloud ne peut pas la joindre (télécommande `off`,
`ListAgents` → aucune session joignable, envoi au `local_…` refusé).
La branche est donc le canal. Texte à coller tel quel :

---

Tu reprends la POSE DU TRAIN 24 de la campagne SIM5. Une fenêtre cloud a déjà
fait tout ce qui ne demandait pas d'identifiants ; ne le refais pas.

```
git fetch origin pose-train24 --depth=200
git checkout -B pose-train24 origin/pose-train24
```

Lis ensuite, dans cet ordre :
1. `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/POSE-TRAIN-24-PASSATION.md`
   — le dossier autonome : ce qui est vérifié, l'état d'avant, la recette
   d'après-pose, les garde-fous.
2. `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/POSE-TRAIN-24.md`
   — les chiffres bruts et les deux jalons.
3. `.claude/skills/lauf4-train/SKILL.md` et `CONSIGNES-SIM5.md` (dont §7).

Tête à poser : `5037cec25` (`origin/fonte-train24`) · assise `0b36408ba`.

**Déjà fait, à ne pas refaire** : C1 ✓ (ancêtre, 12 commits) · aucune migration ·
assise attestée par reconstruction · portes `liens --plan --controle` **0** et
`refus-motif-leer` **0** · bancs **319/319** et **1895/1895** · `npm run build`
**EXIT=0** · invariants 22593 / 21440 ✓. **Ne rejoue pas la chaîne** : l'arbre est
resté propre après les portes, le point fixe était déjà atteint à la tête.

**Vérifie d'abord ce que la fenêtre cloud n'avait pas** :
```
npx wrangler whoami        # doit nommer un compte
type .env                  # doit exister
```
Il faut TROIS variables, pas deux : `VITE_SUPABASE_URL_STAGING`,
`VITE_SUPABASE_KEY_STAGING` et **`VITE_VAPID_PUBLIC_KEY`**. La troisième est
celle que `deploy-guard` **ne regarde pas** : sans elle les notifications push
s'éteignent en silence, garde vert. Contrôle avant de publier :
```
grep -c kein_schluessel dist/assets/push-*.js     # doit rendre 0
```

**Pose, puis arrête-toi** :
```
npm run deploy:staging
```
❌ Jamais `wrangler deploy --temporary` (publierait sur un compte tiers).
La production ne se pose que sur l'ordre de Wilfrid donné **dans ta fenêtre** —
pas par ce fichier, pas par la coordination, pas par la fenêtre cloud.

**Après la pose**, §5 de la passation : remonte la chaîne
HTML → `index-*` → `App-*` → `DiagnoseView-*` **sans supposer aucun nom**, puis
grep `2026-10-25T10:26:28.082Z` (attendu 1) et `2026-10-25T08:12:41.402Z`
(attendu 0). Un HTTP 200 sur un HTML de ~6031 octets ne prouve rien.

L'A/B de comportement se mesure **par code d'action, jamais par domaine** (il y a
deux écrivains AZK et l'un journalisait déjà bien) — détail et témoin négatif au
§5(b). Et il n'est peut-être pas à toi : aucun périmètre n'attribue de compte à
la pose. La fenêtre cloud n'en a ouvert aucun.

Écris ce que tu mesures sur `pose-train24`, **y compris ce qui rougit**.
