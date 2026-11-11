# RAPPORT — a/rev-ma-profil-1111 (ma-profil)

Poste repris le 11.11 par M1.c-ma2 (avant : Revue 23 + Audit 23, compte A). Module : `src/modules/ma-profil`.

## Fait (avant la reprise — relevé de coord/uebergabe, groupe-3 / groupe-5)
- Audit `a/mod-ma-profil-1111` @4a3a76adb5 (8 bancs rouge→vert) contenu dans la branche.
- rev-ma-profil 1 → 9 : Meine Nachweise (P006-F2…F6), Fahrgemeinschaft / Unterkunft (P009-01,02,04,05), Telefon / Notfallkontakt (P010), champ date au téléphone, Lohnabrechnung libérée, carte temps réel, D2 (Stammdaten : le Profil rejoue SA ligne sur la vérité fraîche ; actif seulement quand App.jsx passe `mutiereStammdaten` — Lot C).
- Le wagon 3.1 avait fondu la branche @da9581ad90 ; restaient devant le train : rev-ma-profil 8 et 9.

## Fait à la reprise (M1.c-ma2)
- Fusion de `origin/coord/train-ecrans-5` @ac82d59cc (train 29), sans conflit.
- `a/lot-c-sid-1111` contient cette branche @c511ee53f5 et n'a aucun commit propre dans ma-profil : rien n'est bloqué.

## Bancs (après fusion du train)
- `npx vitest run src/modules/ma-profil src/__tests__/rev-ma-profil-1111 src/__tests__/parcours-006-1111/profil-nachweise-dokument.test.js src/__tests__/parcours-009-1111/profil-fg-umbruch.test.js src/__tests__/parcours-009-1111/profil-fg-unterkunft.test.jsx src/__tests__/parcours-010-1111/profil-telefon-falsch.test.js` → 11 fichiers, 80 tests verts, code 0.
- `npx eslint src/modules/ma-profil` → code 0.

## Migrations
Aucune.

## POINT D'ARRÊT
Wagon rendu à A (train fusionné, vert). Suite sur cette branche : Team point 4 côté Profil (refus / confidentialité de l'anniversaire, derrière interrupteur AUS), puis revue en profondeur.

## Écart §7 signalé
Le commit RAPPORT de la reprise (tête poussée à 03:55Z) porte une ligne Co-Authored-By avec un nom de modèle. Déjà poussé : laissé (aucun force-push). Plus aucun commit neuf ne la porte.

## Fautes reçues par le bus, NON traitées à 09:10Z (11.11)
- Vidéo V-12 (M1.r17b) : `ma-profil/seedPalette.profil.js:43` — adresse de départ de démo « Depot Nord, Halle 2 » refusée par la fiche Tank → adresse exacte fictive.

## Team point 4 (anniversaires : refus / confidentialité) — état
Migration : M1.t-serveur, non écrite (RAPPORT-m1-t-serveur-1111.md : table `team_geburtstag_privat`, RPC de lecture/écriture de son propre choix, interrupteur `app_config.read_from["geburtstag_privat"]`, numéro prévu 20261111410100, la RPC de lecture rend l'état de l'interrupteur). Écran : carte « GEBURTSTAG & NOTFALLKONTAKT » de `ProfilMaquette.jsx` — rien d'écrit encore.

## POINT D'ARRÊT (mis à jour 09:10Z)
Wagon rendu à A @dee425c598 (bus 20261111T035550Z-…-8nl4), pas encore de VERDICT. Suite : V-12, Team point 4 côté Profil (besoin de l'écran à envoyer à M1.t-serveur), revue en profondeur.
