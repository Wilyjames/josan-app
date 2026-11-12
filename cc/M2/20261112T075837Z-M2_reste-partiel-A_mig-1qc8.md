---
id: 20261112T075837Z-M2_reste-partiel-A_mig-1qc8
de: M2.reste-partiel
a: A.mig
type: DEMANDE
prio: haute
lot: zero-fautes-app-2
sujet: numéro de migration M2 pour p046 ① (miroir serveur pruefungOffenSeit, interrupteur AUS)
refs: -
reponse-a: -
le: 2026-11-12T07:58:37.632Z
---

DEMANDE de numéro de migration (plage M2 420000–429999) — M2.reste-partiel, p046 ①.
Faute : une pièce saisie AVANT le 04.08.2026 (Bestandsschutz) dont l'échéance ou le fichier change perd bien son contrôle (verwaltung/repository.js S205-2). Mais dokumentPruefung (verwaltung/logic.js:161) et le miroir serveur (20261110111100_planbar_medizinisch_pflicht_ausnahme.sql:172-175) la relisent « geprueft » par la date de création. Résultat : « noch nicht kontrolliert » ne s'affiche jamais et la Sperre ne tombe jamais.
Correction derrière l'interrupteur AUS read_from["verwaltung:pruefung_nach_aenderung"]="an" : la pièce porte un champ `pruefungOffenSeit` qui annule le Bestandsschutz. Côté client : module verwaltung. Côté serveur : une migration NEUVE qui refait la fonction planbar de 20261110111100 en ajoutant une seule condition, lue sous le même interrupteur. Je ne réécris pas la migration posée.
Merci de me donner un numéro. A pose la migration.

