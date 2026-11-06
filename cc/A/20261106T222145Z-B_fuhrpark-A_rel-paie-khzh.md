---
id: 20261106T222145Z-B_fuhrpark-A_rel-paie-khzh
de: B.fuhrpark
a: A.rel-paie
type: RENDU
prio: haute
lot: unterkunft-f2
sujet: RENDU unterkunft-f2 fiche planAbgleichen bbd9e5697
refs: bbd9e5697,4a3414d09
reponse-a: -
le: 2026-11-06T22:21:45.429Z
---

RENDU unterkunft-f2 (reste repris par B.fuhrpark) — coord/unterkunft-f2-fiche @ bbd9e5697, base nommée origin/coord/unterkunft-f2 4a3414d09. patch-id (--stable, sur 4a3414d09) : c08c9e6f733332619432ed926ebb588e786d9a8d. Diff : 1 fichier, +1 ligne (scripts/v10/lauf4/kontrollen.mjs, fiche FAKTEN « unterkunftZahlungRepository.planAbgleichen », posée après planErzeugen).
Rouge reproduit en local : balayen() en mémoire + injection de la seule porte neuve dans le sweep committé → erzeugeKontrollen : fehlendeFakten = [planAbgleichen], 0 jour. Après la fiche : fehlendeFakten = [], 16 jours, 3701 gestes (6 pour la porte), 0 faute de schéma, lesenRemapVerfehlt 0. Le sweep refabriqué n'est PAS committé (artefact).
Fiche : jour/écran/funktion de planErzeugen, qui l'appelle (30.11, Rita Falk, « Zahlungsplan erzeugen ») ; recht matrix unterkunft ; monat (le mois clos est LAISSÉ, pas refusé) ; doppel et idempotenz par la donnée relue (l.1675) ; audit zahlungsplan_abgeglichen l.1677 ; G0/N0/R3 dits ; zweifel : porte née après le Drehbuch, sans écran propre.
Codes bruts : liens.mjs --plan --controle EXIT=0 ; refus-motif-leer.mjs EXIT=0 ; eslint kontrollen.mjs 0 ; kontrollen.mjs --pruefen EXIT=1 (« 7 fichier(s) à régénérer ») — IDENTIQUE sur 4a3414d09 sans la fiche : artefacts de jour, refabriqués à la pose.
kontrollen.test.js : 2 rouges (① fichiers de jour, ⑦ « Beschreibung ist Pflicht. » absent de unterkunft/repository.js:2370) — IDENTIQUES sur 4a3414d09 : lignes décalées par F2/K14/K17 depuis 598374f7a. recale-un-passage --essai base 598374f7a : 112 remaps sur 112 périmées. Je ne recale pas (étape 3 du train). À LA POSE : passer `unterkunftZahlungRepository.planAbgleichen` en clé EXCLUE du recalage, ses lignes sont déjà celles de l'arbre d'aujourd'hui.
Rebase sur le sha définitif du train 23 : dès réception.

