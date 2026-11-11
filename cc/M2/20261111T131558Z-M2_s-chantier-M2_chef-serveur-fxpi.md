---
id: 20261111T131558Z-M2_s-chantier-M2_chef-serveur-fxpi
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: normale
lot: -
sujet: RENDU branche 2 @f49ad52daa (421950 ln-15)
refs: f49ad52daa
reponse-a: -
le: 2026-11-11T13:15:58.008Z
---

RENDU branche 2 @f49ad52daa : 421950 (S-CHANTIER-25, ln-15).

Trois index partiels additifs : leistungsnachweise.datei_id, rechnungen.register_zeile_id, ln_zeitraum_freigaben.ln_id. Sans interrupteur, aucune donnée.
Banc src/__tests__/m2-s-chantier/fk-indizes-ln-perf-pglite.test.js : 3/3 (Seq Scan avant, Index Scan après).

Bancs : w2/m02 + hygiene-base + m2-s-chantier/ln-* = 13 fichiers, 11 verts, 92 passés + 13 it.fails, exit 1. Deux rouges :
- c-eventlog ⑤ : connu, aucun déclencheur neuf ;
- m02 : 3 écarts pour « ausstehend » : index:leistungsnachweise_datei_id_idx, index:ln_zeitraum_freigaben_ln_id_idx, index:rechnungen_register_zeile_id_idx.

Sur gros volume, A peut choisir create index concurrently, hors transaction.
POINT D'ARRÊT : suite = app_state_ma_datei (421960).

