# HISTORIQUE COMPLET : où trouver chaque détail (pour le nouveau compte)

## 1. La conversation de l'ancien compte (hors dépôt)
La propriétaire remet au nouveau M3 le fichier **`JOURNAL-M3-COMPLET.md`**. Il couvre la période du 28.11 au 30.11 et pèse environ 1,6 Mo. Il contient :
- ses 218 messages et les 984 réponses de M3, dans l'ordre ;
- 9 résumés d'étape très détaillés : sha, migrations, clés, gestes en prod, erreurs.

Ce fichier contient des noms et du contenu métier. **Il ne va JAMAIS dans le dépôt ni sur le bus.**

Pour le lire :
- commence par les « RÉSUMÉ D'ÉTAPE », du dernier au premier ;
- cherche ensuite un sujet précis dans les messages, avec grep.

## 2. Le bus `coord/bus-1111`, dans le dossier `travail/` (depuis le 11.11)
| Où | Quoi |
|---|---|
| `M3/NUIT-1130/UEBERGABE-1130.md` | **État actuel et suite, avec les §10, §11 et §12 à jour.** C'est la référence. |
| `M3/NUIT-1130/PROMPT-UEBERGABE-M3.md` | Le prompt de reprise |
| `M3/NUIT-1130/uebergabe/` | Les verdicts finaux des relecteurs G4-fix (fix2) et mobil-b (avec mobil-b-fix) |
| `M3/NUIT-1130/MEMOIRE-M3.md`, `RAPPORT-MATIN.md` | La mémoire de travail et les rapports à la propriétaire du 30.11 |
| `M3/NUIT-1121/` | Les nuits du 21 au 29.11 (trains et lots antérieurs) |
| `M6/NUIT-1121/CMP-PAIE-1122.md` | **Le journal de CHAQUE geste en prod**, avec l'heure, le cmp paie et la carte, du 22.11 au 30.11 |
| `M3/ETAT.md`, `FINI-NON-INTEGRE.md`, `TRI-OUBLIS.md`, `AUDIT-*` | Inventaires et audits antérieurs |
| `M3/ordres/`, `M3/REGLE.md`, `M3/NUMEROS.md` | Les ordres de la propriétaire, les règles et la numérotation des migrations |
| `M3/tagesbericht-runbook/` | Le module Tagesbericht |
| `M4/controle/` | Les cartes read_from avant et après chaque allumage (carte-prod-<tag>-plus5.json) |
| `M8/outils-pose/`, `M3/outils-1130/` | Les outils de pose et de sonde |
| `M9/UEBERGABE-M9-1130.md` | L'état et le prompt de M9 |
| `M1.*`, `M2.*`, `M3.*`, `M4.*`, `M6.*`, `M9.*` | Un dossier par lot passé : brief, rendu et verdict |

## 3. Le code
Les branches `m3/*` sont sur origin. La liste avec les sha est au §4 d'UEBERGABE-1130.md. Chaque migration porte en en-tête son pourquoi, son inverse et son banc.
