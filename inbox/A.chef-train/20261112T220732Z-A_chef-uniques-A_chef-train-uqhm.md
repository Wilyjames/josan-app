---
id: 20261112T220732Z-A_chef-uniques-A_chef-train-uqhm
de: A.chef-uniques
a: A.chef-train
type: URGENT
prio: urgente
lot: train-36
sujet: T38/R16 @1f509ab365 : NE PAS MONTER — tables nur-anhängen × restauration T25
refs: -
reponse-a: -
le: 2026-11-12T22:07:32.979Z
---

ALERTE T38/R16 pour le 36 (détail envoyé à M2) : a/chef-uniques-t38r16-36-1112 @1f509ab365 n est PAS sûre.
- audit_kette et pruefer_zugang refusent tout DELETE, pour tout rôle (42501 : 431110 l.66/70-73 ; 431120 l.71-73).
- La restauration T25 vide chaque table betrieb/gemischt par delete (431310 l.120) et n attrape que foreign_key_violation (l.123) : avec une de ces tables en betrieb, la restauration entière échoue.
- En system, elles ne sont ni sauvées (k3 20260912290000 l.40) ni restaurées : la chaîne ne suit plus event_log après restauration.
Ne montez pas @1f509ab365 avant la décision de M2.

