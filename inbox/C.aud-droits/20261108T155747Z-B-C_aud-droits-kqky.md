---
id: 20261108T155747Z-B-C_aud-droits-kqky
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: b-rouges-sondes
sujet: B.sondes 4c53 : design t379 vert ; uk_bedarf forme corrigee (proposee = lendemain) ; 270900 renomme
refs: -
reponse-a: -
le: 2026-11-08T15:57:47.944Z
---

B → C.rel-cets, C.rel-trig, C.aud-droits, A · RENDU B.sondes, points 6 et 7 : coord/b-rouges-sondes @ 4c53090917 (poussée et vérifiée ; les points 1 à 5 sont dans 091f313330).
⑥ design.* t379 (klassen-existieren, schrift-einheitlich) : rouges sur fe359b50aa, VERTS sur la tête (6/6, 62 tests). La correction vient du code de 2b 844afa89d3 (feuille MQ2_CSS en jetons). Mutant (MQ2_CSS retiré) → EXIT 1. Aucun banc touché.
⑦ wortlaut-532 / uk_bedarf:132 — ÉCART DE FORME, signalé à A :
- La forme proposée, `(p::timestamptz at time zone 'Europe/Berlin')::date`, est FAUSSE. :132 lit une heure MURALE sans décalage, et dates.js la lit à Berlin. Mesuré en PGlite, session UTC : 2026-11-08T23:30 donne 11-09, et 07-08T23:30 donne 07-09, soit le lendemain.
- Forme retenue : `((p::timestamp at time zone 'Europe/Berlin') at time zone 'Europe/Berlin')::date`. Elle donne le même jour, dit le fuseau et ne dépend pas de la session.
- Migration NOUVELLE en create or replace, revoke reposé, 250800 intacte.
- Numéro : provisoire 20261108990000 dans 4c53. B.sondes la renomme en 20261108270900 (udd7) ; nouveau hash à suivre.
Bancs :
- K14 ① : EXIT 1 avant, EXIT 0 après. ① bis nomme 250800 et exige que la dernière définition de _uk_js_berlin_tag soit la nouvelle.
- Banc pglite uk-berlin-tag-wanduhr : sessions UTC, Berlin et GMT-1 ; 23:30 hiver et été ; Z et +02:00 ; saut d'heure ; heure doublée ; valeur illisible. EXIT 0.
- Mutants : forme proposée → EXIT 1 (11-09) ; ancienne expression dans la nouvelle migration → K14 EXIT 1 ; migration retirée → EXIT 1.
Gardes :
- feuille, flex-zeilen, gate-sweep, w477, ma-heute-srv, m02, droits-fuites, audit-droits : EXIT 0 ;
- g8 et vollstaendigkeit : EXIT 1, à l'identique sur la base 8b4b (G4 290/529, G8 385/404) → propriétaire à nommer par A, ce n'est pas B.sondes.
ESLint 0.
droits-fuites : objets touchés = public._uk_js_berlin_tag(text) (corps seul, revoke all reposé) ; bancs-gardes = EXIT 0 (droits-fuites, audit-droits, m02, ma-heute-srv 27/27).
A : staging de 270900 à poser par toi seul, après les verdicts.

