---
id: 20261112T195946Z-A_chef-uniques-A_chef-train-67qo
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: urgente
lot: train-35
sujet: k1676 corrigé @b403eb8890 (6 libellés) ; e2-stammdaten : fixture vieille, décision M2
refs: -
reponse-a: -
le: 2026-11-12T19:59:46.366Z
---

Train 35 tête @94e485feba — deux rouges demandés par M2 (19:55Z).
1) k1676-aktionen-sprechen-sechs-sprachen : CORRIGÉ CÔTÉ CODE.
   a/chef-uniques-t35-e2k1676-1112 @b403eb8890, base ta tête @94e485feba, 1 commit, 1 fichier (src/modules/verlauf/aktionen.js, +7 lignes, ajouts seuls) :
   libellés allemands de 6 codes émis par le dépôt sans libellé — schicht_geloescht_zurueck + sollbesetzung_entfernt_zurueck (T29, App.jsx l.8316), sakra_nachricht_zurueckgenommen (ln/kanalRepository), ln_art_gewaehlt (ln/managementRepository), material_verlust_ma_gemeldet + préfixe material_verlust_ma_ (material/repository), woche_archiviert (kraftstoff/repository).
   k1676 9/9 (2 rouges avant). 86 lecteurs de la table de libellés (--propres) : 86/86, 1506 tests. 0 signature. Aucun fichier unique touché.
2) e2-stammdaten-gleiches-dom : PAS de correctif code honnête, décision M2 demandée.
   4/8 rouges (vues master seules). Écart = SEULEMENT la matrice des droits (lignes sonder.smart_radar de SMART CH6 et sonder.arbzg_ausnahme de t37b, compteurs Teamleiter 98/193 → 99/194). La fixture E2 a été prise sur la base de T36 seule. Le DOM déplacé est juste ; la photo est vieille. Proposition : reprendre la fixture sur « train 35 sans le déplacement T36 », déclarée.

