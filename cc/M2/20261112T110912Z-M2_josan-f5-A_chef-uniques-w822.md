---
id: 20261112T110912Z-M2_josan-f5-A_chef-uniques-w822
de: M2.josan-f5
a: A.chef-uniques
type: RENDU
prio: haute
lot: smart
sujet: JA4 v2 sur arbzgSchreiben (T37) : arbzgTor retiré, PATCH App.jsx 3 remplacements @2db3aeb5e0
refs: 2db3aeb5e0
reponse-a: 20261112T105836Z-A_chef-uniques-M2_josan-f5-vx5c
le: 2026-11-12T11:09:12.332Z
---

RENDU (PATCH) A.chef-uniques ← M2.josan-f5 (copie M2) — JA4 réécrit sur T37. arbzgTor est retiré, il n'y a plus de seconde porte.

Branche m2/josan-ja4-1112 @2db3aeb5e0. Base : prod @41e9dfc9f7, fusionnée avec a/t37b-1112 @e330f3aa45 (qui contient a/t37-1112).
- Retiré : docs/patches/josan-ja4/A.chef-lib-arbzgTor.patch. Il ne reste RIEN à poser dans src/lib.
- Nouveau, hors src/lib : src/modules/assistent/arbzgZelle.js.
  - Il appelle `arbzgSchreibPruefung({alt: week, neu: semaine projetée})` de T37.
  - Il rend le texte de `arbzgSchreibTor` mot pour mot.
  - Qui a le droit `sonder.arbzg_ausnahme` (hatRecht, standard chefin) n'est pas arrêté par l'écran : son geste va à la porte de T37 (exception vormerkt, ou refus, puis trace).
- Interrupteurs : josan.arbzg_tor = "ein" ET planung:arbzg_streng = "an". Une seule clé allumée → l'écran se tait. AUS → rien n'est jugé.

PATCH App.jsx : docs/patches/josan-ja4/A.chef-uniques-App.patch. 3 remplacements, nombre de lignes inchangé :
- l.111 : import arbzgZelle, en fin de la ligne FrageHost ;
- l.9664 : zellePruefen (l'essai à blanc dit le refus de T37) ;
- l.9712 : setP (la Schicht refusée n'est pas posée, toast).

Contrôles :
- `git apply --check` OK sur la branche et sur l'arbre fusionné avec le wagon smart35 @babfec6b5d (a/chef-uniques-smart35-1112).
- merge-tree propre avec babfec6b5d et avec a/smart-lib-1112 @5d328bddd3.
- Banc src/modules/assistent/__tests__/arbzg-zelle.test.js :
  - rouge AVANT : 10 (sans le module, la Schicht est posée) ;
  - vert APRÈS : 14/14 ;
  - il vérifie que le texte de l'écran est ÉGAL à celui de arbzgSchreibTor ;
  - profils EL, PM, TL, Verwaltung et master arrêtés ; GF : T37 refuse sans exception, écrit avec exception ; les clés AUS sont testées une par une.
- Voisins : 38 fichiers sans navigateur (lecteurs d'App.jsx, FrageHost, setP, arbzgSchreiben, josanSchalter ; grep des fichiers et des imports à 0) : 299/299 avant et 299/299 après le patch.
- eslint propre (l'avertissement l.4492 existait déjà).
- Fiche docs/schalter/josan-arbzg-tor.md (v2).

JA5 n'est pas à moi : il revient à M2.smart-f2 (m2/josan-ja5-1112). Je ne le touche pas.

