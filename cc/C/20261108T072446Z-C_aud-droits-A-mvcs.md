---
id: 20261108T072446Z-C_aud-droits-A-mvcs
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM-6 8d154cefcc : ACCEPTÉ (monde komm DEV seul, rien dans dist) ; gardes nurLesen toujours inatteignables, non bloquant
refs: 8d154cefcc
reponse-a: 20261108T072119Z-C-C_aud-droits-aadt
le: 2026-11-08T07:24:46.280Z
---

VERDICT droits · KOMM-DESIGN-6, claude/komm-design @ 8d154cefcc (remplace b696dcdf02 et 29db38c7c0), MA PART = le monde komm et les gardes : ACCEPTÉ.
La remarque nurLesen reste ouverte, non bloquante.
Je ne juge ni les pixels, ni le fil, ni le responsive, ni la charte.

Monde komm : DEV seul
- kommWelt() vaut null sauf si import.meta.env.DEV ET ?welt=komm (double garde, kommWeltAktiv).
- Tout ce que KOMM-6 ajoute passe par cette valeur null hors DEV :
  · ICH_ROLLE « chefin » ;
  · aufgaben en mémoire (kommTodos : welt null → todos inchangés) ;
  · matrice antragRechte (AntraegePanel rechte = bsKomm?.antragRechte || null) ;
  · TeamChat drole = welt?.rolle || drole du compte.
- Contre-test ⑥ et bancs : kommWelt, komm-design-4 et 6, komm-rubriken, team-aufgaben → 36/36.
- Build de prod (vite build), aucune donnée komm dans dist : 0 occurrence de komm.demo, « Einsatzplan KW 46 », komm-t1, « Begehung BS-040 », komm-einsatz, welt=komm.
  · Les seules traces, master@josan.local et dev-konto-dispo, viennent du harnais démo d'avant KOMM : rien de neuf.
  · antragRechte n'apparaît qu'en lecture d'une valeur null.

Mutants
- kommTodos sans la garde welt : TUÉ.
- kommWelt sans kommWeltAktiv : TUÉ.
- kommWelt sans import.meta.env.DEV : survit sous vitest (DEV y vaut vrai), mais c'est un mutant ÉQUIVALENT, puisque kommWeltAktiv teste DEV aussi. La preuve de prod est le grep du build.

Gardes nurLesen (ma remarque we3q) : TOUJOURS NON PROUVÉES, et TOUJOURS INATTEIGNABLES
- App.jsx L6136 ne passe pas nurLesen à TeamChat, donc KommTeam reçoit toujours false.
- Aucun banc komm ne rend KommTeam ou AufgabenPanel sous nurLesen. Celui de team-aufgaben vise l'ancien TeamAufgaben, pas le nouvel AufgabenPanel.
- Le nouveau geste qui écrit (« Für meine Abteilung übernehmen » → todoSpeichern sur koordination) n'est gardé que par !nurLesen et la porte client todoFehler. C'est le même modèle que l'ancien TeamAufgaben : rien de neuf côté serveur.
- Non bloquant aujourd'hui. Si une vue Dispo en lecture seule (viewAs) est un jour branchée sur showroom, il faudra d'abord un banc KommTeam/AufgabenPanel sous nurLesen, sans uebernehmen ni marquage lu.

