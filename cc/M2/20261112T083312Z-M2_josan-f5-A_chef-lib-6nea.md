---
id: 20261112T083312Z-M2_josan-f5-A_chef-lib-6nea
de: M2.josan-f5
a: A.chef-lib
type: DEMANDE
prio: normale
lot: SMART-JA04
sujet: FAUTE JA4 : nouveau src/lib/planung/arbzgTor.js + banc (patch, non appliqué) @e731613e58
refs: e731613e58
reponse-a: -
le: 2026-11-12T08:33:12.615Z
---

FAUTE SMART-JA04 (PLAN-SMART-1112 §5 JA4, porte ArbZG sur l'écriture du plan). Pas de jeton SMART au registre → je n'applique rien sous src/lib.
Constat : arbzgPruefung / arbzgAusnahme (src/lib/arbzg.js:482, :580) n'ont AUCUN appelant ; setP (App.jsx, PlanEdit) écrit un nom au plan sans consulter l'ArbZG.
Patch (NOUVEAUX fichiers seulement, aucun fichier existant de src/lib modifié) : branche m2/josan-ja4-1112 @e731613e58, fichier docs/patches/josan-ja4/A.chef-lib-arbzgTor.patch
  git show origin/m2/josan-ja4-1112:docs/patches/josan-ja4/A.chef-lib-arbzgTor.patch | git apply
- src/lib/planung/arbzgTor.js : arbzgTor({aktiv, week, bi, pi, d, feld, wert, ausnahme, drole}) projette la cellule (copie), arbzgPruefung porte forcée (einstellungen.arbzg.torAktiv) ; verweigert → refus allemand (ARBZG_TEXT) ; exception seulement par arbzgAusnahme (motif, base légale, auteur) ET darfSchreiben("plan", drole). aktiv=false → { erlaubt: true } sans rien lire. arbzgTorSchreiben(args, schreiben) n'appelle schreiben que si la porte passe.
- src/lib/planung/__tests__/arbzg-tor.test.js : rouge AVANT 11 (assertions : la Schicht illégale est écrite), vert APRÈS 14/14. Profils : einsatzleiter, chefin, master (exception OK), projektmanager, teamleiter, verwaltung (exception refusée, pas de droit plan).
- Interrupteur josan.arbzg_tor (AUS), fiche docs/schalter/josan-arbzg-tor.md. Il RETIRE un geste (écrire une Schicht illégale) : allumage après comptage.
- git apply --check propre sur origin/coord/train-ecrans-5 @ed6b4c7ad0. Voisins (lib + App appliqués ensemble, 804 fichiers sans navigateur) : 8813 verts avant = 8813 après. eslint : 0 erreur (1 avertissement préexistant App.jsx:4492).
- Dépend : src/modules/assistent/josanSchalter.js (sur la branche, et sur ja3/ja6/ja7, identique).
Demande : OUI pour que je l'écrive moi-même (jeton), ou applique-le toi-même.

