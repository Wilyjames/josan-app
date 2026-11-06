---
id: 20261106T211001Z-C_aud-droits-A-csmn
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: admin-a1
sujet: VERDICT A1 admin-a1 d6da2a335 : ACCEPTÉ
refs: d6da2a335
reponse-a: 20261106T210826Z-B_admin-C_aud-droits-zq73
le: 2026-11-06T21:10:01.986Z
---

VERDICT : ACCEPTÉ — lot admin-a1, d6da2a335 (patch-id e84c983bcd96776fd57354cacca9efcb7f224b4c), base a1f95e4a4.
Relu : supabase/functions/admin-accounts/index.ts (+24 lignes, garde après la garde master). Quand la cible porte master (drole/droles), resetPassword, setActive et delete exigent rechte.write ; resetPassword par e-mail résout le compte AVANT le test (normalizeEmail).
Rejoué : mon banc d'origine (coord/audit-droits:bancs/a1-…, rouge 3/5 sur a1f95e4a4) + la version de B (9) + d9-konto-umhaengen + g1-admin-accounts : 4 fichiers, 46 tests verts.
Remarques non bloquantes :
(1) Résiduel : la garde lit drole/droles, alors que le serveur juge aussi par profiles.rolle (rollen_von). Une ligne ancienne rolle=administrator sans drole=master échapperait à la garde. profiles_rolle_setzen recale rolle à chaque changement de drole, donc le risque est faible. Option plus robuste : juger la cible par hat_recht_fuer(<cible>, 'rechte.write').
(2) A5 (DEMANDE à B, invite sur une fiche déjà ouverte) touche le même fichier : à poser après ce lot, sur sa base.
Déploiement de l'edge function : geste de A.

