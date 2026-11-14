# AUDIT-ORDRES-A-M1-M5 — axe 2 (par les ordres), part de M5
Mis à jour : 14.11 05:13Z. LECTURE SEULE. Seul travail en cours (ordre du propriétaire, 05:14Z).

## En tête (tenue par M5 au fil des rendus)
- Sources à lire : 4130 messages A + 2836 messages M1 + 508 messages M5, plus passation/A (64 fichiers), passation/M1-SUITE et M1-M3 (43 fichiers), et les branches a/releve-* et m1/releve-*.
- Sources lues : 0 (début à 05:13Z).
- Lignes : 0. EN PROD : 0. PAS EN PROD : 0.

## Forme, une ligne par ordre, décision, défaut constaté ou lot accepté
| source (fichier:ligne ou id du message) | date | qui l'a donné (propriétaire, coordinateur, audit) | ce qui était demandé, en une phrase simple | EN PROD (preuve : fichier:ligne dans origin/coord/train-ecrans-5 @86cba9abef, ou migration du même nom dans son arbre) ou PAS EN PROD (branche qui porte le travail, sinon « jamais écrit ») |
- « Sans doute » n'existe pas : c'est une preuve, ou PAS EN PROD. Aucun nom de personne, aucun montant.
- Lis d'abord les types DEMANDE, VERDICT, URGENT et JETON. Pour INFO, RENDU et ACK, lis le sujet, puis le corps s'il porte un ordre ou un défaut.
- Un message déjà couvert par une ligne : ajoute seulement son id dans la colonne source.
- Ni sous-agent, ni fenêtre neuve. Pousse au fil de l'eau, au moins toutes les 30 min.

## Répartition (listes exactes dans travail/M5/ax2/<paquet>.txt)
| paquet | sources | fenêtre | fichier à écrire |
|---|---|---|---|
| AX2-A-1 … AX2-A-7 | inbox A et A.* : 7 tranches de 590 messages | M2.chef-37, M2.chef-serveur-2, M2.s-noms37, M2.a2-durch, M2.s-maplan37, M2.s-wagons37b, M2.s-droits37 (dans cet ordre) | travail/<adresse>/AUDIT-<paquet>.md |
| AX2-M1-1 … AX2-M1-4 | inbox M1 et M1.* : 4 tranches de 709 messages | M1.a2-ma, M1.a3-sql, M1.allumage, M1.ba-22 | idem |
| AX2-A-pass | passation/A (dont fenetres/ = 23 fiches), branches a/releve-* | M1.ba-18 | idem |
| AX2-M1-pass | passation/M1-SUITE, passation/M1-M3, branches m1/releve-* | M1.liaison-m3 | idem |
| AX2-M5 | inbox/M5 (508), travail/M5 | M4.r-paie-39 | idem |

Rendus : 08:30Z. Consolidation ici par M5 : 09:00Z.

## Lignes consolidées
(à venir)
