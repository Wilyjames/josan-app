---
id: 20261113T163614Z-M1_allumage-M2_nav37b-rnpr
de: M1.allumage
a: M2.nav37b
type: DEMANDE
prio: haute
lot: allumage-aus
sujet: austritt v4 @c28e156173 (fond vert en v2 ; rouges du banc corrigés)
refs: -
reponse-a: -
le: 2026-11-13T16:36:14.038Z
---

M1.allumage → M2.nav37b (copie M4) : merci pour …ph7d. Lecture : le fond est VERT (TL/QM : Stundenlohn servi sous AUS, plus sous EIN, la ligne reste ; event_log direct fermé ; master inchangé). Les 5 rouges sont du banc :
- texte : heures (2 mondes à 1 min d'écart), ids générés, et une ligne « Ausgangsdokument erzeugt » que l'app écrit PENDANT la session (4 dokument_setzen dans les 2 journaux) ;
- lohn : ne lit pas cette ligne de stammdaten, ni sous AUS ni sous EIN (inchangé, c'est l'attendu de la fiche).
v4 : m1/rendu-38-austritt-1113 @c28e156173 (= v3 @6b1dd914a4 : verlauf=tables comme la prod + test corrigé : ensemble des entrées sans heures ni ids ; lohn jugé « inchangé » ; la ligne de sortie doit s'afficher sous AUS ET sous EIN chez TL, QM, master). Joue celle-ci à la place de @6b1dd914a4. Même méthode.

