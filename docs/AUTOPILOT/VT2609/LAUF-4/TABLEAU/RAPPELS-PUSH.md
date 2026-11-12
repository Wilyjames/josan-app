# Lot RAPPELS-PUSH (rappels serveur + push téléphone) — branche `coord/rappels-push` (base 0da52d588 = k3/deploy-t21)

## État
- 06.11 · PLAN envoyé au coordinateur, AUCUN code. Plan : `RAPPELS-PUSH/PLAN.md`.
- 06.11 · Décisions : R2 OUI, R3 NON ; conflit PushEinladung réglé par K3 au train 22. Livré :
  - résolution exacte (PLAN §3, fichier `PushEinladung.fusion.jsx.txt`) + banc `src/__tests__/rappels-push/push-einladung-fusion.test.js` ;
  - R2 `src/__tests__/rappels-push/rappels-push-integration-pglite.test.js` ;
  - analyse des abonnés (PLAN §4 bis) + `lecture-abonnes.sql`.
  - Les deux bancs sont ROUGES sur cette branche seule (voulu : ils attendent les lots) ; ils sont verts sur la fusion ma-erreichbarkeit + dispoteam-modern + anrufen-glocke.
  - Propositions P2 à P4 : aucune codée, en attente de l'accord du coordinateur.
- 06.11 · le propriétaire, dans cette fenêtre : « ok fait p3 et p4 ». Livrés : migration 20261106150350 (non posée), carte QR sur PC (Lage), ligne de l'admin (PushOptIn), 2 bancs, captures. Détails dans PLAN §7.
- 06.11 · Kit de pose 150350 et Q3 livrés (0476af68c). Q3 tranché : archivage des comptes test par R8, pas de code (PLAN §8). En attente de la relecture de c7f509d98 et du train 22 pour P2 et la relance de l'invite.
- 06.11 · Branche `coord/rappels-p2` : P2 et relance de l'invite (rythme 1/7/30, D5, plafond une par jour avec la carte QR, priorité QR sur PC), CSS des liens de l'invite, union du train prouvée pour K3 (PLAN §9).
- 06.11 · Relecture de c7f509d98 ACCEPTÉE ; mineurs m1 à m7 corrigés au-dessus (nouvelle migration 150351 pour m3, rollback-150350.sql pour m4), PLAN §10.
