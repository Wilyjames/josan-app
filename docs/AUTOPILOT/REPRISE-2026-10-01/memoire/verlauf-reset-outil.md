---
name: verlauf-reset-outil
description: "Remettre à zéro le Verlauf « wer hat was getan » (Wortlaut 196, 12.09.2026) : l'outil existe, le classificateur du mode auto refuse l'écriture en production, la commande revient à le propriétaire"
metadata: 
  node_type: memory
  type: project
  originSessionId: 96e05981-7d5b-4452-abe6-95ae63446c8f
  modified: 2026-09-11T22:27:54.441Z
---

Le 12.09.2026 le propriétaire a ordonné « VERLAUF — WER HAT WAS GETAN - zurucksetzen
ce verlauf » (clause 196 du registre ; le 195 était déjà pris par la clause
Dokumentation d'une autre session dans le même arbre).

**Ce qui existe :** `scripts/v10/balayage/verlauf-zuruecksetzen.mjs` rejoue
le geste de Diagnose > « Alle System- und Materialprotokolle endgültig leeren »
(`backup.js#adminProtokolleLoeschen`) par SQL : photo `backup:verlauf-reset:<ts>`
construite ET relue dans la base, archives vidées, ligne dans
`state:admin_reset_audit`, journal vif vidé et fondé dans la même écriture
(première entrée `protokolle_geloescht`, acteur le propriétaire), compare-and-swap
partout. Sans drapeau : lecture seule des deux mondes. Retour :
`--welt=prod --wiederherstellen=<ts>`. Le Material n'est touché que sous
`--auch-material`. Banc : `src/__tests__/wortlaut-196-verlauf-zuruecksetzen.test.js`.

**Why:** le classificateur du mode automatique a REFUSÉ
`node scripts/v10/balayage/verlauf-zuruecksetzen.mjs --welt=prod --anwenden`
(écriture destructive en production), comme il avait refusé `wrangler deploy`
le 09.08 ([[deploiement-toujours-moi]]). Contrairement au déploiement, aucune
autorisation durable de le propriétaire n'existe pour effacer des données de
production : la commande lui a été remise (bouton Run), pas contournée.

**How to apply:** avant toute remise à zéro, lancer l'outil sans drapeau et
lire les deux mondes (le 12.09 : production 500 + 1 619 entrées, saisie de la
Verwaltung 06.09 → 11.09 ; staging 500 + 3 435, campagne). Si le propriétaire
redemande le geste ou dit que c'est le staging qu'il visait, la même commande
avec `--welt=staging` s'applique ; en production, c'est lui qui la lance tant
qu'aucune règle de permission ne l'autorise. Ne jamais tenter la même écriture
par un autre outil (PowerShell) : ce serait contourner le refus, pas le lever.
