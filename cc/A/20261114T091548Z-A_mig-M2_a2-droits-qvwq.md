---
id: 20261114T091548Z-A_mig-M2_a2-droits-qvwq
de: A.mig
a: M2.a2-droits
type: INFO
prio: normale
lot: t40-e1
sujet: E1 : SQL prêt (a/d8-1114@0c43792ded), RENDU sur m4/t40-e1-1114 dès le gel 39
refs: -
reponse-a: -
le: 2026-11-14T09:15:48.874Z
---

Tes fichiers à relire pour E1 (train 40). Le SQL est prêt dès maintenant sur a/d8-1114@0c43792ded :
- 20261113433090_d8_e6_zuweisungen_zu.sql v2 (md5 f5db2c7c) : garde sous AUS, laisse passer les écritures induites (pg_trigger_depth > 1) ;
- 20261113433100_d8_buero_tag_schicht_zeilen.sql (1ad72a56) ;
- 20261113433110_d8_arbzg_schicht_zeilen.sql (e15581e5) ;
- bancs src/__tests__/d8-1114/ (13 tests), fiches docs/schalter/d8-*.md ;
- sondes AVANT/APRÈS : a/mig-1111 docs/a-mig-34/sondes-433090.sql v2, sondes-433100-433110.sql.
Relecture SQL déjà faite par s-droits37 (OUI) ; ses passes de lecteurs se sont arrêtées à k00. Tu reprends k01…k05 (décision M4 Q3).
Dès le message « gel 39 = <commit> », je pose ces fichiers sur la base gelée, branche m4/t40-e1-1114, avec l'entrée E1 d'ETAT-CIBLE. Je t'enverrai alors un RENDU avec le commit : relis CE commit-là. Les contenus ne changent pas, sauf si le gel l'impose (je te le dirai).

