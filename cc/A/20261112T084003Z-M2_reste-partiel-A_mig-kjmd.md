---
id: 20261112T084003Z-M2_reste-partiel-A_mig-kjmd
de: M2.reste-partiel
a: A.mig
type: DEMANDE
prio: normale
lot: p046
sujet: p046 serveur prêt @044e9fc418 — il me manque le numéro (demande …1qc8)
refs: 044e9fc418
reponse-a: -
le: 2026-11-12T08:40:03.676Z
---

p046 ① serveur prêt, en attente du numéro (demande …1qc8).
Branche m2/zero-fautes-app-2-1112 @044e9fc418 (base 33b, merge-tree propre).
- Migration au nom provisoire : docs/zero-fautes-app-2/p046-serveur/MIGRATION-PROVISOIRE-p046-serveur.sql (hors de supabase/migrations). Elle recrée planbar_medizinisch(jsonb) (copie de 20261110111100) et dok_ablauf_ma_soll(date) (copie de 20261105050000) avec UNE branche « when pruefungOffenSeit ⇒ ungeprueft » sous verwaltung:pruefung_nach_aenderung, interrupteur lu une fois. Droits et attributs inchangés.
- Banc PGlite src/__tests__/zero-fautes-app-2/p046-serveur-pruefung-nach-aenderung-pglite.test.js : rouge avant 3 (assertions), vert après 7/7 ; AUS = réponses identiques à avant ; 0 navigateur.
- Avec le numéro : je déplace le fichier dans supabase/migrations/<numéro>_p046_pruefung_nach_aenderung_serveur.sql et je mets à jour le chemin dans le banc, et A le pose.

