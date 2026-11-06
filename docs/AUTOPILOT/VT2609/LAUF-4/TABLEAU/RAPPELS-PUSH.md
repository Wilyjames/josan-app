# Lot RAPPELS-PUSH (rappels serveur + push téléphone) — branche `coord/rappels-push` (base 0da52d588 = k3/deploy-t21)

## État
- 06.11 · PLAN envoyé au coordinateur, AUCUN code. Plan : `RAPPELS-PUSH/PLAN.md`.
- 06.11 · Décisions : R2 OUI, R3 NON ; conflit PushEinladung réglé par K3 au train 22. Livré :
  - résolution exacte (PLAN §3, fichier `PushEinladung.fusion.jsx.txt`) + banc `src/__tests__/rappels-push/push-einladung-fusion.test.js` ;
  - R2 `src/__tests__/rappels-push/rappels-push-integration-pglite.test.js` ;
  - analyse des abonnés (PLAN §4 bis) + `lecture-abonnes.sql`.
  - Les deux bancs sont ROUGES sur cette branche seule (voulu : ils attendent les lots) ; ils sont verts sur la fusion ma-erreichbarkeit + dispoteam-modern + anrufen-glocke.
  - Propositions P2 à P4 : aucune codée, en attente de l'accord du coordinateur.
- 06.11 · Wilfrid, dans cette fenêtre : « ok fait p3 et p4 ». Livrés : migration 20261106150350 (non posée), carte QR sur PC (Lage), ligne de l'admin (PushOptIn), 2 bancs, captures. Détails dans PLAN §7.
