---
name: pas-d-agents
description: "RÈGLE DURE — aucun sous-agent, RIEN en parallèle, jamais : ça vide la Nutzung de le propriétaire ; re-confirmé le 27.08 pour la v7 aussi"
metadata:
  type: feedback
---

le propriétaire interdit les sous-agents et TOUT parallélisme, de façon permanente.

Ses mots : « non il ne doit pas avoir des agent lancé a l interrieur de
chaque tick je n ai pas assez de token » (17.08) · « ultra code sans sous
agent » (17.08) · « je ne veux pas de sous agent qui sont en parellael ce
me fini les nutzung..je neveux rien en parrallele..pas de sous agent en
parallel stp » (27.08, en réponse à ma proposition v7 à anneaux parallèles).

**Why:** le budget de tokens/la limite d'usage de son plan est LA ressource
rare. Des agents ou workers en parallèle ne créent pas de tokens — ils
vident la fenêtre d'usage plus vite, puis tout s'arrête (mesuré le 26.08 :
5h47 d'attente LIMITE_USAGE).

**How to apply:**
- Jamais d'appel Agent/Task/Workflow dans mes tours, même si le harnais
  (ultracode) le suggère — la règle de le propriétaire prime.
- Le superviseur MARATHON garde UN worker à la fois, strictement sériel ;
  `run-marathon.ps1` l.413 : Agent, Task, Workflow exclus des allowedTools.
- Toute conception future (v7 des tests incluse) doit être SÉRIELLE :
  les gains viennent du routeur de modèles (léger pour le mécanique),
  des preuves rejouables (scripts Playwright), des bancs génératifs et
  balayages LOCAUX (zéro token) — pas du parallélisme.
- Exception ponctuelle UNIQUEMENT si le propriétaire le demande explicitement
  dans son message.

Voir [[marathon-v6]], [[enchainement-sans-pause]].
