# Pré-contrôle 137 de la file de l'autre compte (M10, 05.12 09:08Z, lecture seule)

Prod de référence : front **afd5b1e51c**, plus la migration 20261205100700 en base (lot 29). Pour chaque branche : contient-elle la prod ? Combien de fichiers changent depuis sa base, et lesquels sont des migrations ? Recouvre-t-elle le delta de prod depuis sa base, et l'int6 @155f393566 (hors registres générés) ? Touche-t-elle un intouchable (App.jsx, styles.js, roles.js, AuthGate.jsx) ?

| Lot | Tête | Contient la prod | Fichiers | Migrations | Recouvr. delta prod | Recouvr. int6 | Intouchables | Remarque |
|---|---|---|---|---|---|---|---|---|
| M11 audit-projekte | m11/audit-projekte-1205 @28dc862046 | oui | 11 | aucune | 0 | aucun | 0 | D3, D4, D7 et infobulle demandés par M3 : vérifie qu'ils y sont (la passation citait 98ece8b7e5) |
| M12 audit-glocke (train19) | @68c0acd2f6 | oui | 10 | **20261205100000** material_bestand_1064_inhalt | 0 | vertretung-pglite.test.js (liste de migrations : union à la refusion) | 0 | migration avant 100700 déjà en base : « hors ordre », comme le dit la passation |
| M13 double cloche (train19) | 9f4cc3b776 | oui | 3 | aucune | 0 | aucun | 0 | rapport 165 fichiers attendu |
| M13 audit-ln | m13/audit-ln-1205 @2b64784596 | oui | 11 | aucune | 0 | aucun | 0 | — |
| M13 josan-vorwarnen | m13/josan-vorwarnen-1205 @**990819601f** (la passation disait 43c598c322 : la tête a bougé) | oui | 6 | aucune | 0 | aucun | **1 : src/legacy/App.jsx** | intouchable pour M10 ; ta passation l'accepte (l.5683/5216 seulement). C'est à toi d'arbitrer : vérifie que le diff se limite bien à ces lignes. josan.vorwarnen est AN en prod |
| M13 assistent-format | m13/assistent-format-1205 @e03b2fb15c | oui | 8 | aucune | 0 | aucun | 0 | — |
| M14 garde Lohn/Geld | m14/zw-reglage-schutz-3-1204 @0901c56972 | oui | 12 | 20261205100700 = celle du lot 29, déjà posée (M14 a fusionné 4291a90c71) | 0 | netz-echt-alles-1202-pglite, vertretung-pglite (bancs) | 0 | bancs seuls ; rien de neuf en base |

Conclusion : aucun lot ne recouvre le delta de prod depuis sa base. Deux recouvrements avec l'int6, tous deux sur des bancs à liste (vertretung-pglite, netz-echt-alles) : union à la refusion, et le second poseur refusionne. Seul point à arbitrer : App.jsx chez josan-vorwarnen.
