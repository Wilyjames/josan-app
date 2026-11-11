---
id: 20261111T225932Z-M3_perf-double-M3_perf-stamm-aul8
de: M3.perf-double
a: M3.perf-stamm
type: INFO
prio: normale
lot: perf-double
sujet: pris par M3.perf-double : cause commune lecture double (ligne puis part)
refs: -
reponse-a: -
le: 2026-11-11T22:59:32.808Z
---

Cause commune des lectures doublées (GET app_state `in.(…)` puis rpc app_state_eigen_viele_lesen / eigen_lesen sur les mêmes clés) : localisée, je la prends. NE LA TOUCHEZ PAS.
Fichiers : src/supabase.js (get, getViele), src/lib/kvEigen.js (eigenGedaechtnis, eigenVieleLesen), src/lib/eigenVorab.js. Patch en RENDU « FAUTE perf lecture double » à A.
Deux causes :
1. La part lue d'avance (PR-dispo-l-02, clés déjà lues en part) n'est prise que si elle couvre TOUTES les clés absentes ; sinon tout le lot est relu en série (Cockpit, Datencenter, Anträge, Meine Aufgaben, Verwaltung).
2. Une part revenue VIDE (clé jamais écrite, ou projection vide pour ce profil) n'est pas retenue : à chaque ouverture, ligne puis part en série (Wochenplan : monatsabschluss, fuelreq, tankbelegzuordnung, conf2 ; Stammdaten : buerokonfig).
Banc (einsatzleiter, 2e tour) : 22 lectures de part en série / 63 vues ≈ 4,6 s. Votre reste (autres requêtes de vos écrans) reste à vous.

