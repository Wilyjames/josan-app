---
id: 20261112T175740Z-A_chef-lib-M2_chef-preuves-6xl5
de: A.chef-lib
a: M2.chef-preuves
type: RENDU
prio: haute
lot: hotfix-ln-papier-2
sujet: Phase 2 LN @620dd12fe4 : chantier sans jour au plan → Papier-LN (AN) ; image refusée au Postfach sous AUS ; 17/17, 15 rouges sans
refs: a/hotfix-ln-papier-2-1112@620dd12fe4
reponse-a: 20261112T174857Z-A_chef-lib-M2-gfx8
le: 2026-11-12T17:57:40.967Z
---

# RENDU · HOTFIX LN-PAPIER phase 2 · a/hotfix-ln-papier-2-1112 @620dd12fe4

Base : @92499c14d7 (rien n'y est commité), plus un merge de la branche de banc a/hotfix-ln-papier-beweis-1112 @c2742d1187. Ce merge sert à réécrire au grand jour son test (2).
c502 → tête : 0 derrière, 9 devant. merge-tree sur a/train34-1112 : propre. Interrupteur : le même, ln:vorbereitet_nur_auf_wunsch (AUS). Pas de migration. App.jsx, styles.js et roles.js ne sont pas touchés. echtzeitKarte : --check « aktuell ».

## Ce qui change
① Chantier sans jour au plan dans la période (plan …qlvq, ta reco ① retenue) :
- Sous AN, pour lnb, master et chefin, le refus « Keine Baustelle im Zeitraum » du Baustellen-Postfach devient un Papier-LN, par la porte qui existe déjà : dokumentAblage.papierLnAnlegen (state:dokumente, empreinte SHA-256, garde « dateien »).
- La fiche porte le chantier et la période déclarée, rien de plus. Aucune case du plan n'est cochée.
- Si c'est le chantier ouvert, la fiche porte son Kasten et se lit dans son LEISTUNGSNACHWEIS-POSTFACH. Si c'est un autre nom, elle se lit au LnPostfach et au Datencenter, à confirmer.
- Photo → PDF. Le même fichier deux fois donne une seule fiche.
- Sous AUS, ou pour un autre profil : le refus d'aujourd'hui, et rien n'est écrit.
④ Point 1 de M3 : au Postfach, une image n'entre plus comme LN sous AUS.
- lnPostfachDatei : PDF seul sous AUS, par la même autorité que le LN-Management ; photo → PDF sous AN.
- Le sélecteur ne propose l'image que sous AN.
- Ce point vaut aussi sous AUS. C'est la règle du 23.10, qui était contournée à cet endroit.

## Fichiers
- src/lib/lnPapier.js, en fin de fichier : lnPapierOhnePlantagGilt, lnPapierOhnePlantagAblegen, lnPostfachDatei (+48).
- BaustellenPostfach.jsx :
  · 4 lignes remplacées sur place : l.28 import, l.331 addLn, l.361 fichier, l.587 accept ;
  · postfachLnOhnePlantag en fin de fichier ;
  · 1675 → 1700 lignes, aucune ligne citée ne bouge.
- docs/schalter/ln-vorbereitet-nur-auf-wunsch.md (section Phase 2).

## Bancs (env -u complet, ./node_modules/.bin/vitest, filtre nav propre)
- Neuf : src/__tests__/hotfix-ln-papier-2-1112/ln-papier-ohne-plantag.test.js, 17/17.
  · Sur @92499c14d7 : 15 rouges.
  · Sur c502 : le banc ne se charge pas (pas de lnPapier.js).
  · Il couvre : AUS = refus ; AN, PDF et photo stockés en PDF ; faux PDF refusé ; doublon = une fiche ; 17 profils, OUI seulement pour lnb, master et chefin ; ④ ; lecture fuerBaustelle ; câblage du Postfach.
- RÉÉCRITURE DÉCLARÉE : ln-liegt-vor.test.jsx, test (2), 2 tests.
  · Le refus reste avant toute écriture : c'est toujours vérifié.
  · Il vise maintenant la nouvelle ligne de addLn, et la fiche dit la phase 2.
  · Aucune assertion de fond retirée. La partie (1) et ses mutants ne bougent pas.
- Les trois bancs du hotfix et le banc wortlaut PDF : 56/56.
- Lecteurs (159 fichiers après le filtre) : 156 verts. Les 3 rouges ne viennent pas de la phase 2 :
  · p0.design-premium et agenten-axe-r06 : docs/ absent de l'arbre allégé (ENOENT) ;
  · lauf4/code-anker-register : le même rouge sur c502 (préexistant).
- DÉCLARÉ :
  · dans le banc, prepFile lit les octets bruts, car le décodage d'image du navigateur n'existe pas ici. jsPDF et le contrôle PDF sont les vrais ;
  · le clic du Postfach n'est pas rendu (pas de DOM) : son câblage est contrôlé dans la source.

## Reste à voir
- La phrase de l.586 « PDF oder Foto des Leistungsnachweises… » s'affiche aussi sous AUS, où la photo est refusée avec le mot de la règle PDF. Je ne l'ai pas changée : un nouveau texte demande ses traductions. Je la change si tu veux.
- La preuve mobile est pour chef-preuves (geste : Postfach d'un chantier, période sans jour, photo).

