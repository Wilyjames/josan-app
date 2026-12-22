# fix:keine_quelle_1221

**Clé** : `read_from["fix:keine_quelle_1221"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucune lecture.
**Profil** : Geschäftsführung et Administrator (Planspiel › Steuerpult › Pilot der V2, fiche « Einstellen ») ; profils qui voient la Lage (fünf Fragen).
**Rückweg** : clé absente, illisible ou ≠ "an" → les trois textes d'hier à l'octet. SQL : `update public.app_config set value = value - 'fix:keine_quelle_1221' where key = 'read_from';`

**Pourquoi** : recensement C2-NICHT-GELESEN (22.12), famille « texte figé » ; décision COORD2 (22.12 05:34Z) : « keine Quelle » est plus vrai que « nicht gelesen » là où AUCUNE source n'existe. Ce sont des données que le concept demande et qui n'existent pas encore :
- « Stand » de chaque Los L0–L7 (Pilot der V2, 32 mentions) : l'état d'un Los n'est mesuré nulle part ;
- « Art des Auftrags (fest, Rahmen, angefragt, Hypothese) » (Lage › fünf Fragen) : la nature du contrat client n'est pas stockée ;
- « Vertragspriorität » (fiche « Einstellen » du Planspiel, 8 mentions) : la priorité du contrat client n'est pas stockée.

**Ce que la clé fait** : ces trois textes disent « keine Quelle » au lieu de « nicht gelesen ». Rien d'autre : toute lecture qui échoue reste « nicht gelesen ».

**Fichiers** : `src/lib/keineQuelle1221.js` (nouveau, feuille) ; lignes complétées en place : `planspiel1215/host/pupitre/PilotPult.jsx` (2 ; liste d'imports fermée → la clé lue par `schalterAn`, déjà importé), `v2/ansicht/lage/fuenfFragen1220.js` (2), `planspiel1215/host/ficheVertrag1221.js` (3). Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `src/lib/__tests__/keine-quelle-1221.test.jsx` (UTC et Europe/Berlin, 9 tests) ; pilot-pult-1221, fuenf-fragen-1220, versprechen-1219, fiche-vertrag-1221 verts.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**.
