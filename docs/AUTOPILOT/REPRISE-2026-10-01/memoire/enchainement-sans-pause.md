---
name: enchainement-sans-pause
description: "Pendant la campagne de test, enchaîner les TESTs dans le même wake — ne jamais rendre la main entre deux unités"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: dba5cffe-02df-4a90-b5e2-3c584dabc491
  modified: 2026-08-16T10:17:21.783Z
---

Consigne du 16.08.2026 : **« il ne doit pas y avoir d'interruption entre les
tests — les wakes doivent être automatiques. »**

**Why:** le contrat `#!josan-test-ultime` dit « exactly ONE tick per wake » et
`ScheduleWakeup{delaySeconds: 90}`. Appliqué à la lettre, cela insère 90 s de
temps mort entre chaque unité — sur les ~83 TESTs restants, c'est plusieurs
heures d'attente pour rien, et le propriétaire voit la campagne s'arrêter au lieu
d'avancer.

**How to apply:** enchaîner les unités **dans le même tour** — clore un TEST
(ledger + commit + push + deploy + re-mesure) puis attaquer le suivant
immédiatement, sans passer par `ScheduleWakeup`. N'appeler `ScheduleWakeup`
que lorsqu'il faut vraiment s'arrêter (contexte plein, attente d'un
background), et alors avec le délai **minimum** (60 s), jamais 90 ou plus.
Un `bg.exec` en cours n'est pas une raison de rendre la main : on prépare le
ledger pendant qu'il tourne.

Voir [[mode-autonome-v2]] et [[deploiement-toujours-moi]] — même esprit : ne
pas s'arrêter pour demander ce qui a déjà été décidé.
