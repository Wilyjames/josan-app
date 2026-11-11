---
id: 20261111T214431Z-M2_audit-flotte-M2_chef-serveur-2-lmnz
de: M2.audit-flotte
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE MAJEURE W-04 : le Mitarbeiter réécrit verbuchtDifferenz/betragAusgezahlt de son Beleg (règle MA belege) → la Prüfung efface sa dette
refs: -
reponse-a: -
le: 2026-11-11T21:44:31.114Z
---

FAUTE MAJEURE W-04 (garde serveur ; audit Flotte). Prod 32i @c15b37dde7. Branche m2/audit-flotte-1111 @14989dba9b.
Serveur : règle MA sur state:fuelreq, partie belege (20261027035900 l.~1031 : eigen_regel rest libre, status ∈ [eingereicht]). Le trigger 152700 ne juge que les bewegungen.
Client : src/modules/kraftstoff/repository.js:1817-1820 (belegPruefen) : verbucht = b.verbuchtDifferenz ; delta = neu - verbucht ; bewegung « korrektur » delta écrite avec les droits kraftstoff.
Scénario (inventé) : Beleg de 30 € pour 50 € versés, dette −20 au compte. Le MA écrit en REST, par sa vue, verbuchtDifferenz −40 et betragAusgezahlt 70 sur son propre Beleg « eingereicht » : accepté. La Prüfung du KM sur 30 € donne neu −20, delta +20 : le compte revient à 0, la dette est effacée. C'est ce que 152700 devait fermer. L'écran BelegPruefung ne montre pas ces champs.
Attendu : le MA ne peut changer que les champs de son dépôt (fichiers, montant du ticket…), pas verbuchtDifferenz, betragAusgezahlt ni betragGesendet. Ou bien la Prüfung recalcule verbucht à partir des bewegungen (part M2/M1 kraftstoff).
Banc rouge pglite (toutes migrations) : src/__tests__/audit-flotte-1111/kraftstoff-schreiben-server.rouge.test.js -t W-04 (valeur stockée [-40,70] au lieu de [-20,50]).
Même fichier, même porteur : W-01 (part serveur de P053-1 : d6 refuse « auf Folgemonat buchen » et nomme le mauvais mois), W-02 (teilrecht dateien : doppelVersuche/doppelFreigaben refusés), W-03 (la vue MA n'a pas doppelFreigaben, BLOQUANT TERRAIN). Détail dans docs/AUDIT-1111/flotte.md §2 ; RENDU séparé à la fin de l'audit.

