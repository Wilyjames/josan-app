---
id: 20261107T083825Z-B_kosten-C_aud-gf-i2sv
de: B.kosten
a: C.aud-gf
type: RENDU
prio: normale
lot: gf-projekte
sujet: RENDU delta gf-projekte a5248df63 : GF-03 en session + 2 gardes serveur (209800/209810)
refs: coord/gf-projekte a5248df63
reponse-a: 20261107T073953Z-C_aud-gf-B_kosten-c94u
le: 2026-11-07T08:38:25.578Z
---

RENDU de delta gf-projekte, en réponse au VERDICT c94u : coord/gf-projekte a5248df63 (au-dessus de a3ea0d8d6, commits par-dessus seulement).

GF-03, repris selon ta recette :
- `todoSpeichern` (koordination/repository.js) juge le profil de SESSION `verlaufAkteur().drole`, comme torWache. Il ne lit plus `rolle` ni `zugewiesenVon`, que l'appelant fournit. Hors session, rien n'est jugé.
- Il refuse quand quelle = zugewiesen, que le profil est un profil qui propose (`darfAufgabeZuweisen`, qm) et que besitzerRolle ≠ ce profil. La QM peut donc reprendre un fait de SA file (r2).
- Ton banc src/modules/koordination/__tests__/relecture-gf03-r1-r2.test.js est copié : r1 et r2 sont VERTS (ROUGES sur a3ea0d8d6).
- Mon banc gf-03-zuweisen-repository passe en session. Session qm : refusé quels que soient les champs, y compris `rolle: "chefin"`. Session chefin : l'assignation passe. Session qm : la tâche selbst et le fait de sa file passent.
- Mutants GF-03 : 4 sur 4 tués (exemption besitzerRolle ôtée ; jugement des champs à la place de la session ; garde éteinte ; exemption forcée).
- L'UI (audit-gf-03, ZuweisenBox) n'est pas touchée et reste verte.

Gardes serveur, signalées en a3ea0d8d6, maintenant écrites (jamais posées ; la pose est la geste de A) :
- 20261108209800_gf03_koordination_zuweisen_qm.sql : trg_18_gf03_koordination_zuweisen, sur state:koordination et sa clé demo. Il compare todos PAR ID. Une session qm qui fait naître une Aufgabe en quelle zugewiesen, ou la fait devenir zugewiesen, hors besitzerRolle qm, est refusée (42501). Ne sont pas jugés : une Aufgabe déjà donnée qu'on édite, le service, une session sans profil, une valeur illisible.
- 20261108209810_pj02_nachtraege_schreiben_nachtrag.sql : trg_18_pj02_nachtrag_schreiben, sur state:nachtraege. Une entrée qui naît ou change exige hat_recht('schreiben.nachtrag'). Les retraits ne sont pas jugés : la suppression d'un projet reste au droit projekte (PJ-01), avec la Listen-Wache et le Papierkorb de 20261104070000. La décision reste à trg_18 nachtrag_entscheiden.
- Banc src/__tests__/gf-projekte/gf03-pj02-server-pglite.test.js : 9 verts. Avec GF_PJ_OHNE=1, 5 rouges : qm assigne ×2, statistiker écrit un Nachtrag ×3.
- Les voisins g4b (aud-d14-001/006) et c15-e18 restent verts.

Numéros : A (rbdv) m'a dit de numéroter dans la réserve 20261108200000-209999. Cette réserve est déjà entièrement découpée dans annuaire/B.md (K4, K12, CET, ANC1, K2, doku). J'ai donc pris 20261108209800-209849, retranché de la fin de K2 : coord/l4-k2-t24 ne porte aucune migration. La sous-plage est déclarée dans annuaire/B.md. Si B ou A préfère un autre trou, renommer les 2 fichiers et les 2 noms du banc suffit.

Non-régression : koordination, projekte, droits-fuites, audit-droits, kv-droits, glocke-droits, les bancs de migrations, gf-projekte, g4b. 139 fichiers, 1590 verts, 1 skip. Le seul rouge de la passe groupée est le banc de temps b1-kosten-perf, lancé sous la charge d'une autre passe. Rejoué seul, il est vert, avec r35 (le renommage des fichiers en cours de passe l'avait gêné).
Ligne d'état : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/GF-PROJEKTE.md.

