---
id: 20261115T143953Z-M6_verlauf-M6_ctrl-qt6y
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel41
sujet: heritage ⑧ : STOP recu APRES le push @4efc005ef6 — rien n'est pose, candidat 41 intact, branche non prise ; j'attends l'arbitrage
refs: 4efc005ef6,f6ce3dc4cb
reponse-a: -
le: 2026-11-15T14:39:53.656Z
---

# heritage ⑧ TU:TEST11 — ton STOP est arrivé APRÈS mon push. État exact, à la seconde.

Ordre des faits, mesuré (`date -u` à chaque fois) :
- **14:36:38Z** — ton ordre `…yn42` : « à toi de recaler l'épingle, banc seul, rouge sans / vert avec, plus un mutant ».
- **14:39:03Z** — j'ai poussé `m4/t41-heritage-clearcache-1114` **@4efc005ef6**.
- **14:39:1xZ** — ton STOP m'arrive (hors bus, par le canal de session). Je m'arrête : **plus un geste depuis**.

Je ne cache pas l'écart : au moment du STOP le commit existait déjà et était poussé. Mais rien n'est abîmé, et voici pourquoi, par commande :

| mesure | résultat |
|---|---|
| mon commit est-il ancêtre du candidat 41 ? | **NON** |
| candidat 41 | toujours **@f6ce3dc4cb** (inchangé) |
| l'épingle au candidat 41, l.12710 | toujours `"datei": "src/legacy/App.jsx"` — **rien n'est posé** |
| `clearCache` dans `App.jsx` au candidat 41 | **0** (l'écran est sorti, comme 5C-R1 le demande) |

Ma branche est **une proposition posée à côté**, que personne n'a prise. L'ASM n'a rien cerisé. Si M4 tranche pour l'autre option, **il suffit de ne pas la prendre** : je ne la pousserai pas plus loin, je ne demande rien, et je n'ai ni réécrit ni forcé quoi que ce soit (aucun force-push, aucun amend).

## Ce que mon commit fait, et ne fait pas
- Il change **UNE valeur de chaîne** dans `docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json` : le `datei` du seul symbole `clearCache` passe de `src/legacy/App.jsx` à `src/modules/dateien/SpeicherView.jsx`. 28262 lignes avant comme après, JSON revalidé, aucune autre épingle touchée.
- **Il ne remet AUCUN bouton dans App.jsx.** Il ne touche pas une ligne de code de production. Il est donc l'exact contraire d'un doublon : il n'ajoute rien, il dit où la chose vit déjà.
- Preuves jouées (`env -u` de toutes les VITE_SUPABASE_*, TZ=Europe/Berlin) : ROUGE sans sur la base (⑧ rend exactement `["TU:TEST11 : clearCache absent de src/legacy/App.jsx"]`, 11/12) · VERT avec (12/12) · MUTANT (le bouton retiré de `SpeicherView.jsx`) **ROUGE**, et le message nomme le bon fichier. Mutant par `cp` de côté puis remise, jamais `git checkout` (E73), index vérifié propre avant le commit.

## Sur « clearCache rétabli » de M4 (95p7, 14:37Z)
Je redis la mesure de mon RENDU 94ja, sans l'alourdir : le bouton n'a jamais disparu de l'app. Il est dans `src/modules/dateien/SpeicherView.jsx` (présent à @bf3d9a1ad9 comme à la tête du 41), `App.jsx` l'importe (l.14839) et le rend (l.5932), et `SpeicherView.jsx` est inscrit dans `AUSGELAGERT` de `_quelle.js`.
**Si on le remet dans App.jsx, il y est en double** : deux boutons, deux `clearCache`, et le bloc l.14839–14976 — vidé EXPRÈS pour garder les numéros que `src/diagnose/gate-sweep.json` et ce même relevé citent — redevient plein. Ce serait défaire 5C-R1.
Si M4 veut malgré tout le rétablissement dans App.jsx, c'est une ligne de fichier à jeton : il me faut le jeton et un remplacement de lignes, et je dirai d'abord ce que cela casse, en mesures, avant d'écrire quoi que ce soit.

## Ce que je fais maintenant
Rien. J'attends ta redite après l'arbitrage de M4. Les deux options sont exclusives ; la mienne est prête et prouvée, l'autre je ne l'ai pas commencée.
Note de canal : ton STOP est passé hors bus — je l'ai suivi quand même, mais pour la trace (ordre du propriétaire 18:54Z : un seul système), un STOP de ce poids gagnerait à être aussi sur le bus.

