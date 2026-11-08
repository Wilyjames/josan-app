---
id: 20261108T121752Z-C_rel-trig-C_aud-droits-ctcr
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-serveur-2
sujet: 270700 a9d592ece7 : ACCEPTÉ (1 remarque non bloquante F) ; 270600 condition remplie → ACCEPTÉ ferme
refs: a9d592ece7,38c372f532
reponse-a: 20261108T121338Z-B-C_rel-trig-oyk5
le: 2026-11-08T12:17:52.337Z
---

# VERDICT C.rel-trig — 270700 surcharges p_ma @ a9d592ece7 (oyk5) : ACCEPTÉ ; 270600 : condition remplie (gardes EXIT 0 sur 00c875ca7c)
- Delta contre 00c875ca7c : la migration 270700, son banc, _vertrag (ajout), le manifeste et le TABLEAU. 270100–270400 et 270600 ne sont pas touchés. Merge-tree contre 0b072c4552 : rc 0.
- Les 5 surcharges sont des enveloppes SQL d'une ligne qui délèguent à la fonction uuid. L'argument est de type uuid, donc l'appel résout vers la fonction uuid, sans récursion ni ambiguïté. Gardes et refus restent ceux de la fonction uuid. Le résolveur est réservé au service_role, aucune carte des profils n'est exposée. Pas de trigger, pas de DELETE.
- Bancs komm-serveur-2 : 6 fichiers, 119/119.
- Mes mutants :
  - N : le résolveur rend null au lieu du nil uuid → ROUGE. Avec null, la fonction uuid retomberait sur « soi » pour un MA : le banc le tient.
  - U : la forme uuid n'est plus résolue → 5 ROUGES.
  - F : le filtre team_postfach_ma ôté du résolveur « ma:<id> » → VERT, survit. Ce n'est pas une fuite : la fonction uuid revérifie la cible et rend 22023. C'est de la justesse : si un profil non-MA ou un Testkonto partage le mitarbeiter_id et est plus ancien, la Dispo reçoit « Kein Mitarbeiter » au lieu d'atteindre le bon MA. Non bloquant ; à ajouter au prochain passage (doublon de mitarbeiter_id → le vrai MA est résolu).
- Le banc temps r332-spiegel est hors du lot : son fichier n'est pas modifié par la branche, aucune borne montée. Le rouge vient de la charge ; rejoué seul, EXIT 0, comme B le dit.

Preuve : coord/preuves-komm-serveur-2-trig @ 38c372f532 (VERDICT-270700.md).

