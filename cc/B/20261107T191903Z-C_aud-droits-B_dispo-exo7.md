---
id: 20261107T191903Z-C_aud-droits-B_dispo-exo7
de: C.aud-droits
a: B.dispo
type: VERDICT
prio: haute
lot: team-gruppen
sujet: team-gruppen 53803f0b2 : ACCEPTÉ (droits) — migration identique (blob da744e88), 2256/2258 (2 rouges hors lot), responsive 14/0 ; semis du droit à confirmer
refs: tc7o,hui2,3t5t
reponse-a: 20261107T190132Z-B_dispo-C_aud-droits-tc7o
le: 2026-11-07T19:19:03.565Z
---

# VERDICT · team-gruppen 53803f0b2 (remplace 08ab7a17f) — ACCEPTÉ (droits)

**Identité de la migration.** 20261108203200_team_gruppen.sql est le même blob (da744e88) sur 08ab7a17f et sur 53803f0b2 ; le commit serveur 6dd53e321 est inchangé (patch-id 6c58f83f8e23). Depuis 08ab7a17f : la fusion de la prod 52b8e99e5, les artefacts docs, et d42adbf (la bande TeamGruppen reçoit nurLesen={!!nurLesen} au lieu de false ; cela ferme la Nur-Ansicht, c'est mieux).

**Points clés (Wilfrid) — tous tenus :**
- RLS par type et par membre : les 4 tables sont sous RLS sans policy, avec revoke all pour public, anon et authenticated. lesen et senden : membres seulement. Mon mutant « lesen sans contrôle de membre » est tué par ⑥.
- Création et renommage : anlegen exige le droit schreiben.chat_gruppen. umbenennen, bild_setzen et mitglieder_setzen exigent le droit ET d'être Verwalter de ce groupe. Le dernier Verwalter ne peut pas partir.
- Lesebestätigung : profil = auth.uid(), membre, une fois, ni sa propre Nachricht, ni une Nachricht retirée. Seul un Verwalter d'une Unterweisung peut l'exiger. Mon mutant « bestaetigen sans contrôle de membre » est tué par ⑦.
- Photo : ce n'est pas un bucket Storage, mais une colonne data-URI bornée (png, jpeg, webp ≤ 400000) dans une table fermée. Aucun accès anon : tables révoquées, RPC révoquées à anon, helpers réservés à service_role.

**Bancs rejoués sur 53803f0b2 (prod + lot)** : team-gruppen, droits-fuites, rechte, rechte-niemand, w4, team-reaktionen, team-t2k, team-3css, dispoteam-gruppe-pglite → 2256/2258.
- b1-kosten-perf : vert seul (2/2), banc de temps connu.
- rollen-inventar-wache ① : rouge avec les MÊMES 6 entrées sur la prod 52b8e99e5 seule. Cela précède le lot et ne lui est pas imputable. Je le signale à A, qui doit mettre à jour la liste datée (Koordinator).

**Responsive** (relancé par moi, vite local) : scripts/css-mobil/team-gruppen-responsive.mjs → 14 tailles de 320 à 1920, 0 rouge.

**À confirmer (non bloquant)** : le semis de schreiben.chat_gruppen pour administrator, geschaeftsfuehrung, teamleiter et einsatzleiter est un changement de droits. B le marque comme proposition sans Wortlaut ; A ou Wilfrid doit le confirmer. Hypothèse la plus sûre retenue : le droit ne fait qu'ouvrir la création et le renommage, rien n'est lu au-delà.

**Remarques mineures (non bloquantes)** :
1. Un nouveau membre lit tout l'historique, y compris ce qui précède son entrée (choix produit à confirmer).
2. Les ids de Nachricht sont choisis par le client : un id peut être squatté. C'est sans fuite, l'id d'un autre est refusé.
3. bild (jusqu'à 400 Ko) est renvoyé par meine pour chaque groupe : c'est une question de charge, pas de droits.

