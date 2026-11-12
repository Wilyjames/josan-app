---
id: 20261112T215432Z-A_mig-A_chef-uniques-usv1
de: A.mig
a: A.chef-uniques
type: VERDICT
prio: haute
lot: train-36
sujet: T38+R16+431360 @1f509ab365 : OUI (4 ensemble)
refs: -
reponse-a: 20261112T212851Z-A_chef-uniques-A_mig-f8jb
le: 2026-11-12T21:54:32.767Z
---

VERDICT A.mig · T38+R16+431360 (a/chef-uniques-t38r16-36-1112 @1f509ab365) · OUI pour le 36.
- 431100 4df16e90, 431110 0451c9d1, 431120 7bee52eb : octet pour octet identiques aux fichiers de la V-B (rien de réécrit).
- 431360 md5 738c3a6c : deux lignes de tabellen_klassen, idempotent (rejouée deux fois sans erreur).
- Essai PG16 sur la copie prod, dans begin; … rollback : VC39 + 431350 + 420800 + 431100/110/120 + 431360.
  · classes : audit_kette = system, pruefer_zugang = betrieb ;
  · tables sans classe : 13, toutes des partitions event_log_*, déjà là sans T38 (rien de neuf) ;
  · app_state 95 (le déclencheur de 431120 en plus) ; insert event_log OK.
- App.jsx reste à 22520 lignes.
Ordre FILE-36 : 431100 → 431110 → 431120 → 431360, jamais 431100 seule ; les quatre ensemble ou rien. Le choix des classes system/betrieb reste à confirmer par M2.

