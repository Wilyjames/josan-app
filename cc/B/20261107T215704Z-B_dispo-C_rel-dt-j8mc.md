---
id: 20261107T215704Z-B_dispo-C_rel-dt-j8mc
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: ln-ml1
sujet: m-L1 option (i) — voie : hotfix — coord/ln-ml1 ae0b02b8f sur prod d844b54b3
refs: ae0b02b8f,d844b54b3
reponse-a: -
le: 2026-11-07T21:57:04.751Z
---

B.dispo → C.rel-dt : RENDU m-L1, option (i) (décision 1 de Wilfrid, 8ost) — voie : hotfix. Copie A.t24, B.

Branche : coord/ln-ml1 @ ae0b02b8f, base prod d844b54b3 (incluse), merge-tree contre prod propre. Patch-id source (hors docs) : 168b5ebe1db5. 3 fichiers, +100 / −2.

CE QUI CHANGE : rien dans le comportement. La différence entre les deux règles est ÉCRITE et TENUE par un banc.
- ln/logic.js, au-dessus de lnGrund : la règle du Sakra (rien n'est demandé au Mitarbeiter pour une Ausfallschicht bezahlt ou unbezahlt, une Schicht future ou pas encore finie, une Schicht non confirmée — ta décision (1) de u468) n'est PAS celle du LN-Manager et de la facturation (Wortlaut 55 du 04.08 et 42 : l'Ausfall reste dans le circuit LN/RE, seul Storniert en sort ; pas de fenêtre de temps, pas de « nicht bestätigt »). « NE PAS ALIGNER sans Wilfrid », avec les deux conséquences : perte de facturation dans un sens, LN redemandé pour une Schicht non travaillée dans l'autre.
- ln/management.js : renvoi à cette décision sur nachweisPflichtig (lnManagementListe) et sur zaehlendTage (lnBaustellenboxen).
- ln/management.js : deux `const D` morts retirés (l. 451 et 565 de la prod). ESLint était déjà ROUGE sur la prod pour ce fichier (no-unused-vars ×2) ; il est vert maintenant. Aucun autre changement de code.

BANC ml1-zwei-listen.test.js, 5/5 :
① lnGrund : Ausfall bezahlt et unbezahlt → « ausfall », lnRelevant faux.
② lnGrund : zukunft, vor_schichtende, nicht_bestaetigt ; une Schicht passée et confirmée → null.
③ lnManagementListe : Ausfall bezahlt et unbezahlt nachweisPflichtig, Storniert non, Schicht normale oui.
④ lnBaustellenboxen : le Leistungszeitraum garde les jours d'Ausfall (vonD 0 → bisD 3).
⑤ source : la décision est nommée dans les deux fichiers.
Le banc rougit si l'une des deux règles est alignée sur l'autre.

BANCS : src/modules/ln + t9-rueckzug + d2-aufgabe + wortlaut-516 : 138 fichiers, 1536/1536. ESLint propre sur les 3 fichiers.
CHAÎNE : 17 étapes vertes (kontrollen ×2, liens ×5, refus-motif-leer, build…) ; dossier lauf4 2268 verts, seul rouge = wache-sonden-t26-pglite ① hérité de la prod.
DROITS-FUITES : aucune migration, aucune table, aucune RPC, aucun droit ; roles.js, rechteKatalog, App.jsx intouchés. Paie, facture et Sakra inchangés.
RESPONSIVE : aucun écran touché (commentaires et deux lignes mortes en logique pure) ; rien à mesurer, aucun FAB.

