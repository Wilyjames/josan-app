---
name: agents-modele-sonnet-ou-opus
description: "Tout agent lancé (Agent, Workflow) doit porter un modèle explicite Sonnet ou Opus ; jamais d'héritage implicite du modèle de la conversation"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 1e60e2af-7151-418f-8b3a-a259139d5a85
  modified: 2026-09-24T07:59:26.816Z
---

le propriétaire, 24.09.2026, pendant la Zuordnung Lexware : « j'espère que les agents utilisés sont soit des Sonnet soit des Opus ». Les trois agents de la session du 23.09 (Gmail, index Josan-Mails, boîte accounting) avaient été lancés sans paramètre `model` et avaient hérité du modèle de la conversation (Fable 5.1).

**Why:** le propriétaire choisit lui-même les modèles qui travaillent pour lui ; un agent lancé sans modèle prend celui de la conversation, qui n'est pas forcément Sonnet ou Opus.

**How to apply:** à chaque appel `Agent`, passer `model: "sonnet"` (fouille, indexation, tâches mécaniques) ou un Opus (jugement, rapprochement délicat) ; dans un Workflow, fixer aussi le modèle de chaque agent. Voir [[pas-d-agents]] et [[agents-de-fond-mangent-la-ram]].

**Précision du 24.09 (09 h 30) : OPUS 5, PAS 5.5.** L'alias `opus` résout vers `claude-opus-5-5` (vérifié dans les transcripts : `"model":"claude-opus-5-5"`). le propriétaire : « non ça doit être en opus 5 … pas 5.5 ». Dans un Workflow, écrire `model: 'claude-opus-5'` (identifiant accepté, vérifié par un agent témoin puis dans le transcript). L'outil `Agent` n'accepte que les alias (sonnet/opus/haiku/fable) : pour un Opus 5, passer par un Workflow. Toujours relire `"model"` dans `subagents/workflows/<run>/agent-*.jsonl` après le lancement.
**Changer de modèle sans perdre le travail** : un agent arrêté en cours ne laisse rien dans le cache de reprise (seuls les agents FINIS se rejouent). Condenser chaque transcript (`scratchpad/uebergabe.mjs` : réflexions, commandes, résultats tronqués) et donner le fichier au successeur (« lis-le d'abord, ne refais pas ce qui est établi »).
