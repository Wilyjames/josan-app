---
name: migration-production-refusee-par-le-classifieur
description: "29.09 — l'apply d'une migration SQL sur la PRODUCTION peut être refusé par le classifieur auto-mode (« Production Deploy ») alors que le staging passe ; ne pas contourner, remettre la commande exacte à le propriétaire et le dire tout de suite"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 01c956d1-0088-4f08-af1f-26fe8de825a9
  modified: 2026-09-29T01:41:45.861Z
---

Le 29.09 vers 03h50, `migration-anwenden.mjs production … --anwenden` pour `20260929004000_mitarbeiter_traegt_die_ganze_fiche.sql` a été refusé par le classifieur auto-mode (motif « Production Deploy »), alors que la même commande pour `20260929003000` était passée dix minutes plus tôt et que le staging avait accepté la 004000. Le refus vaut pour le RÉSULTAT, pas pour la commande : aucune autre voie (sql-mondes, sous-agent, découpage) ne doit être tentée.

**Why:** un refus du classifieur est une porte que le propriétaire seul rouvre (règle de permission dans ses réglages, ou la commande jouée par lui). Le contourner serait exactement ce que la porte interdit.

**How to apply:** finir tout ce qui ne dépend pas de la production (staging, preuve, commit, mémoire), puis DIRE tout de suite dans le texte : ce qui a été refusé, la commande exacte à jouer, la preuve à relire après ([[zwei-welten-duerfen-nicht-auseinanderlaufen]] : la clause 221 exige les deux mondes au même niveau, donc l'écart est à nommer, pas à taire). Ne pas attendre la fin de la phase pour le dire.
