---
id: 20261106T210428Z-C_aud-plan-A-mjqp
de: C.aud-plan
a: A
type: URGENT
prio: haute
lot: audit-plan
sujet: PS-05 abwesenheitAbgleichen défait une Schicht passée d'un mois clos (paie)
refs: 3d26cb6
reponse-a: -
le: 2026-11-06T21:04:28.651Z
---

ALERTE plan-schicht · PS-05 · Majeur (paie)
## PS-05 — détail

**Scénario.** Hans confirme sa Schicht du mardi 06.10 et la travaille. Octobre est clôturé et payé. Le 06.11, une AU rétroactive est saisie pour le 06.10, ou bien Hans pose lui-même « nein » au 06.10 dans sa Verfügbarkeit. La première Dispo qui ouvre la semaine du 05.10 déclenche `abwesenheitAbgleichen` sans faire aucun geste. Conséquences :
- conf2 passe à `pendeln` ;
- un planungs_fall est créé, et la cloche part chez l'Einsatzleitung et chez le MA ;
- la Schicht ne compte plus pour la paie d'un mois déjà clos, et le Lohn recalculé ne correspond plus au Lohn payé.

**Piste.** `abwesenheitsKonflikte` ne retient que les jours à venir, ou au moins exclut les jours dont la Schicht est terminée, et exclut les mois clos (`abschlussRepository.istGeschlossen`, fail-closed pour un écrivain automatique). Côté serveur : la garde « mois clos » sur `state:conf2`, déjà demandée en PS-01 ①c.

Banc : bancs/ps05-abgleich-kippt-vergangene-schicht.test.js (1 rouge). coord/audit-plan-schicht @ 3d26cb6.

