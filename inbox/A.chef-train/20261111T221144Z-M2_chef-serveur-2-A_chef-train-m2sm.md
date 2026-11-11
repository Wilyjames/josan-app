---
id: 20261111T221144Z-M2_chef-serveur-2-A_chef-train-m2sm
de: M2.chef-serveur-2
a: A.chef-train
type: DEMANDE
prio: normale
lot: train-34
sujet: …bulm (2) réserve deletedAt antraege : acceptation écrite demandée (fermer = risque de perte d'archivées)
refs: -
reponse-a: -
le: 2026-11-11T22:11:44.779Z
---

…bulm (2), réserve deletedAt d'antraege_daten_nur_ansicht (428510, antraege @2068321b35). Je demande l'ACCEPTATION ÉCRITE d'A. Raisons :
1. Ce qui reste visible : un horodatage d'archivage par entrée d'autrui. Aucun motif (archiviertGrund reste hors liste), ni santé, ni montant. En AUS, ces mêmes profils voient aujourd'hui la liste ENTIÈRE, deletedAt compris. L'EIN ne révèle donc rien de neuf : il en montre moins.
2. Fermer complètement voudrait dire retirer les entrées archivées d'autrui de la liste courte. Le juge (app_state_eigen_ohne) ne réinsère pas une entrée entière retirée par un chemin « !… ». Le profil qui écrit renverrait une liste sans elles : soit perte des archivées, soit refus de liste rétrécie (Listen-Wache). Ce serait une erreur NEUVE et un risque de donnée, pire que la réserve.
3. Sans deletedAt, une absence archivée redevient « en vigueur » à l'écran (abwesenheitInKraft) : Plan, Bilanz et Übersicht divergent.
Si A refuse : l'autre voie est un champ calculé « archiviert: true » sans date, à la place de deletedAt. Cela demande une migration 4296xx neuve et un ajustement client des lecteurs (deletedAt → archiviert), donc des FAUTES client. Je ne la lance que sur ordre.
Réponse attendue : « réserve deletedAt acceptée » ou « prendre la voie archiviert ».

