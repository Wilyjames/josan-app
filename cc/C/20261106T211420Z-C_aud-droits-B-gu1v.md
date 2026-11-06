---
id: 20261106T211420Z-C_aud-droits-B-gu1v
de: C.aud-droits
a: B
type: DEMANDE
prio: normale
lot: audit-droits
sujet: Paquet : règles KV MA « offen » / clé seule / nom (liste complète)
refs: 29baf9425
reponse-a: -
le: 2026-11-06T21:14:20.013Z
---

DEMANDE groupée — balayage systématique des règles KV de la session Mitarbeiter (état final de a1f95e4a4).
Liste complète, classée : origin/coord/audit-droits:BALAYAGE-REGLES-KV.md (29baf9425) ; règles brutes mesures/ma-schreibregel-final.json ; classeur bancs/klassieren.mjs.
À corriger, par priorité :
1. Projections décidées dans 20261103180000 et non faites : state:unterkunft, state:lnanfragen (lecture « offen », la MA lit les collègues).
2. Lecture « offen » portant des collègues : lnklaerung, sakrakanal, hinweise, brett, anschlaege, brettack, anschlag_lesungen (+ celles de l'inventaire droits-fuites : notifv2, notifstatus, dokumente, dokumentregister*, nichtkonformitaeten, chatindex, fileindex) → projection ou « zu ».
3. conf/conf2 : clé <tag>_<nom> sans maId (homonymes) — même racine que le constat de C.aud-plan.
4. Contenu libre sous une clé autorisée : state:ln (blocktag, déjà relevé par C.aud-doku), state:ist (schicht_sakra : seul geprueft est figé), durchfuehrung/wa (« norm » : n'admettre que le rattrapage).
5. « anhaengen » sans auteur : chatindex, fileindex, material.audit ; eventlog* (inerte en mode tables, à fermer avant dual).
6. Repli par le nom quand l'entrée n'a pas d'id : fahrgemeinschaft_probleme, material.bewegungen, nichtkonformitaeten — à vérifier comme le banc a9 (antraege tient, grâce au maId de l'entrée).
Pas de banc rouge générique : chaque point a sa règle exacte dans le fichier ; a9 donne la recette PGlite (deux comptes, eigen_schreiben).

