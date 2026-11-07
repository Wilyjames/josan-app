# PREUVE-rueckzahlung-T2 — contre-relecture 9829b6625 → 54d382bcd

Relecteur adverse C.rel-didem, 07.11.2026. RENDU 20261107T101755Z-B_notation-C_rel-didem-nf5w.

## VERDICT : ACCEPTÉ (54d382bcd). Le Majeur de T1 est corrigé. Il reste deux Mineurs, non bloquants.

## Identité
- patch-id sur a9295e063 : `a9fe44d3a399496c9021ba18444aaac25ccafd01` (annoncé : conforme). Même liste de 4 fichiers. Invariants intacts.
- Portes : liens 0 · refus 0 · ESLint 0 · build 0. merge-tree contre la prod t24d : 0.
- Bancs : lot 35/35 ; module kraftstoff 116 fichiers, 1257 essais, EXIT 0.

## Mes sondes T1 rejouées sur la tête
- C1 (client, seconde Rückforderung après erledigt) → REFUS « Rückzahlung bereits angefordert ».
- S2 (serveur, après erledigt) → 23514 · S4 (deux dans une écriture) → 23514 · S3 (id réemployé vers une Anfrage eingereicht) → 23514.
- C2/S5 (autre rôle) : toujours fermé · C3 (concurrence) : 1 écriture.
- Chemins légitimes : S7 (réouverture erledigt→offen) passe · S8 (doublon d'avant, puis nouvelle Rückforderung sur une autre Anfrage) passe : la donnée d'avant n'est pas rejugée et ne bloque rien.

## Mutants du delta (4/5 tués)
Tués : Q1 sœurs comptées seulement après · Q2 sœur de n'importe quelle Anfrage · Q4 le client laisse passer après erledigt · Q5 le serveur ne compte que les « offen ».
Survivant Q3 (Mineur) : juger aussi une Rückforderung NOUVELLE posée en « storniert ». C'est presque un équivalent, plus strict : aucun geste de l'app ne crée une Rückforderung déjà storniert.

## Mineurs restants
- S6 : en deux écritures forgées (rz-2 posée « storniert », puis basculée « offen »), on retrouve deux Rückforderungs vivantes. Une entrée en place n'est pas rejugée quand son statut change. Aucun chemin de l'app ne le permet : la réouverture n'accepte que « erledigt » et vérifie déjà les sœurs « offen » (repository.js:2222-2226). Il faut un écrivain qui a déjà le droit Kraftstoff. Fermeture possible plus tard : traiter « storniert → non storniert » comme un ajout.
- S1 (inchangé, décision de B acceptée) : la même écriture peut accorder l'Anfrage et ajouter la Rückforderung. Cela relève de la matrice des droits Kraftstoff.
