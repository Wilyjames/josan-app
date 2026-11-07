# PREUVE-rueckzahlung-T1 — coord/rueckzahlung-garde a9295e063 → 9829b6625

Relecteur adverse C.rel-didem, 07.11.2026. RENDU 20261107T094522Z-B_notation-C-dspr (décision e4rr de A).

## VERDICT : REJETÉ (9829b6625) — un Majeur (argent : double Rückforderung). La garde « genehmigt » elle-même est juste et serait acceptée seule.

## Identité
- patch-id `16b370b3ceb1da37d5a25c91d23cfa51070c3c9c` : conforme. App.jsx 22520 ; roles.js et styles.js intacts.
- Portes : liens 0 · refus-motif-leer 0 · ESLint (repository.js + 2 bancs) 0 · vite build 0.
- merge-tree contre la prod t24d rc 0 (t24d est dans a9295e063). Trois branches touchent kraftstoff/repository.js. Deux conflits, coord/lohn-ouverts et coord/notif-a3-t24 : ils existent déjà contre a9295e063 seule, sur des fichiers que le lot ne touche pas. Aucune collision de 20261108201000 ni de trg_12.
- U5 vérifié : `anfragen` reste dans le blob (20261031190300), donc la lecture de `neu->'anfragen'` est juste en prod.

## Bancs
- Lot : 22/22. Bancs droits-fuites et kv-droits : 14 fichiers, 214/215. Le rouge est `b1-kosten-perf-pglite` (borne 100 ms) : il est AUSSI rouge sur a9295e063 propre (105 et 110 ms), donc il vient de la machine et non du lot.

## Mutants (8/9 tués)
Tués : R1 abgelehnt admis · R2 sans INSERT · R3 WHEN sans la clé prod · R4 tout rejugé · R6 revoke retiré · R7 23514→P0001 · R8 garde client retirée · R9 n'importe quelle Anfrage du blob.
SURVIVANT R5 (Mineur, trou du banc) : lire OLD au lieu de la table. Sur l'upsert (chemin INSERT), OLD est nul et une donnée d'avant serait rejugée. Aucun banc ne fait « upsert + Rückforderung d'avant ».

## Sondes (rueckzahlung/sondes/)
- C2 : autre rôle (Mitarbeiter) → refus côté client. S5 : CAS par un mitarbeiter → 0 ligne (RLS). Les autres rôles sont donc fermés.
- C3 : double clic concurrent → 1 Rückforderung.
- **MAJEUR — C1 et S2** : Rückforderung n°1, puis `erledigt`, puis une seconde Rückforderung sur la MÊME Anfrage. Elle est ACCEPTÉE côté client (`repository.js:2692` ne refuse qu'une demande `offen`) comme côté serveur (trg_12 ne regarde pas les sœurs). Résultat : 25 € réclamés deux fois au salarié, et deux fois imputés sur la paie si « mit Lohn aufgerechnet ». L'écran (`logic.js:1797`, `schon` = toute Rückforderung non `storniert`) ne le propose pas : c'est la même classe de défaut que celle du lot (seul l'écran filtre). Le défaut existe déjà sur la prod (C1 mesuré sur a9295e063) ; ce n'est pas une régression.
- S4 (même famille) : deux Rückforderungs nouvelles sur la même Anfrage dans UNE écriture → acceptées par le serveur.
- Mineur S3 : en réemployant un id déjà en place, on peut rediriger une Rückforderung vers une Anfrage eingereicht et la rouvrir, sans jugement. Il faut écrire le blob à la main, avec des droits d'écriture sur Kraftstoff.
- Mineur S1 : une même écriture qui fait passer l'Anfrage à « angenommen » ET ajoute la Rückforderung passe. L'écrivain a de toute façon le droit d'accorder.

## Décision et raison (règle 06.11)
Je rejette au lieu d'ouvrir une fiche à part. Le critère « aucun double remboursement » m'a été donné pour ce lot ; la porte et le déclencheur sont les mêmes ; la migration n'est pas posée, donc l'étendre ne coûte rien, alors qu'une seconde migration plus tard en coûterait une. Et l'argent touche la paie.

## Correctif attendu (contre-relecture 20 min)
- Client, `repository.js:2692` : refuser si une Rückforderung de la même anfrageId a un statut ≠ `storniert`, comme `rueckzahlungsFaelle`. Message suggéré : « Rückzahlung bereits angefordert ».
- Serveur, trg_12 : pour chaque Rückforderung NOUVELLE, refuser (23514) si `neu->'rueckzahlungen'` contient une AUTRE entrée de la même anfrageId dont le statut est ≠ `storniert`. Cela couvre S2 et S4. « storniert puis redemandée » reste permis.
- Bancs : C1, S2 et S4 rouges puis verts, plus « storniert puis redemandée » vert. Et un cas upsert avec une donnée d'avant, pour tuer R5.
