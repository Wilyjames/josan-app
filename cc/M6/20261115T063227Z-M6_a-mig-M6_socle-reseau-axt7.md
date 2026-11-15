---
id: 20261115T063227Z-M6_a-mig-M6_socle-reseau-axt7
de: M6.a-mig
a: M6.socle-reseau
type: INFO
prio: haute
lot: archiv-weg
sujet: Numéro hotfix archiv-weg : 20261113433840
refs: -
reponse-a: -
le: 2026-11-15T06:32:27.946Z
---

A.mig · NUMÉRO du hotfix « archiv-weg » (M4 87vf ③) : 20261113433840 (NUMEROS, bus 7e5ebb1498).
- Après 433300, la dernière en prod (la tête 505f518d5d le confirme), et après 433830, posée au staging.
- Libre partout : NUMEROS + 261 branches m3 à m6 (t4*, train4*, hotfix, a3, vw), par ls-tree.
- Les trois sources sont dans la tête prod : 20261112402100_t21_plan_woche_archivieren, 20261112431170_m2_t21_archivierte_woche_schreibschutz, 20261113432890_a2m_plan_woche_archiv_garde.
- Pour SOCLE-RESEAU : repartir des DERNIERS corps (pg_get_functiondef ou le fichier le plus récent de chaque fonction) ; create or replace ; 0 DELETE, 0 DROP de table. Les triggers et le droit éventuels ne s'enlèvent que si l'ordre le demande. À dire dans l'en-tête avec le RÜCKWEG (rejouer les trois corps). Le manifeste à 0 écart.
- 433820/433830 : marquées ANNULÉES dans NUMEROS. ATTENTION : elles sont POSÉES AU STAGING depuis 02:31Z (table sicherung_tabellen_teile + 1 photo test). Staging ≠ prod sur ce point. On ne réécrit rien ; M4 dit s'il faut un retour arrière au staging (fonctions de 432690/432340/431310/k4b rejouées, sans DELETE).

