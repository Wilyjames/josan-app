# `audit:meldung_1226` : die letzte Stufe der Audit-Probe

**Clé** : `read_from["audit:meldung_1226"] = "an"`. Livrée AUS. Lue par `src/lib/audit/meldung1226.js` (`auditMeldungAn`). SMART-1, 26.12.2026.

**Pourquoi.** La chaîne « Audit-Probe » a quatre étapes. La dernière, « Meldung vorbereiten », n'avait aucune porte : l'app disait « außerhalb der App ».

**AN.** Dans l'Akte, sous « Audit-Probe », le bouton « Meldung vorbereiten » écrit le texte pour l'Auftraggeber à partir de la probe : ce qui est « Belegt », les Leistungsnachweise encore ouverts, et le nombre des autres points « bei uns noch in Prüfung ». Le détail de ces points (contrôle interne) est au-dessus du champ, « Vor dem Senden klären », pas dans le texte. Et le Nachweis-Paket s'il est au moins aussi récent. Pas encore de probe : le bouton la tire d'abord. La personne change le texte, le copie ou l'ouvre dans son programme d'e-mail. La chaîne dit où le trouver. **L'app n'envoie rien et n'enregistre rien.** Une probe plus récente que le texte est signalée ; rien de ce qui a été tapé n'est perdu.

**Profil** : qui ouvre déjà l'Akte et sa section Audit-Probe. Aucun droit changé.

**AUS (Rückweg)** : clé absente ou autre valeur : l'Akte et la chaîne d'hier. Aucune migration.

**Bancs** : `src/lib/audit/__tests__/meldung-1226.test.js`, `src/modules/projekte/__tests__/audit-meldung-1226-chromium.test.js`.
