# Les lectures en production attendues de COORD2 · 24.12.2026, 06:34 (nombres seulement)

| Demande | Résultat |
|---|---|
| **P1** · montants mille fois trop petits (`P1-montants-lecture.sql`) | **0 ligne jugée, 0 faute.** Le champ `rechnungBrutto` et le champ `mengeGenehmigt` ne sont encore stockés nulle part en production (4 projets, 4 lots avec Abrufe, registre des factures vide). Rien à corriger ; clos. |
| **P4** · LN Büro bloqués | 4 LN du bureau (`LNW-INFRAGO`, « zu ergänzen »), tous avec numéro, aucun signé, aucun libéré : **les 4 attendent un champ obligatoire**, un d'eux aussi la signature Sakra. Hors bureau : 146 archivés, 1 gesendet, 2 Entwurf, 2 unterschrieben, 1 zu ergänzen. |
| **SRV1** · portes des comptes désactivés | Les 15 portes de `app_state_c15_schalter` sont fermées à clé (`scharf = true`), e42_40 et e22_14 comprises. `konto_gueltig_sperre_luecken()` : **0**. |
| **SRV3 n° 1** · photo de nuit du 24.12., 01:17 UTC | **Bonne** : 41 Mo, 16,7 s, réussie ; les dix dernières aussi. Preuve hors de la base (`r2_geprueft_am`) : 0 sur 13, comme tu l'écris. |
| **SRV3 n° 8** · temps réel (G2) | première lecture à 06:33 dans `SRV3-GRUND-lecture-prod.txt` ; la deuxième suit |
| **SRV2** | `SRV2-SCHNELL-jour-prod.txt`, `SRV2-SCHNELL-empreintes-tables-prod.tsv` |
| **SRV2** · sonde de la Ville, production (lecture seule) | `SRV2-SCHNELL-sonde-lesen-prod.txt` : **toutes les demandes de la première ouverture ensemble : 2,8 s de base**, une à une. Le reste des 11 s est entre l'app et le réseau. |
| **SRV2** · la même en staging, avec les fonctions qui écrivent | `SRV2-SCHNELL-sonde-ville-staging.txt` : 2,5 s |
| **SRV2** · définitions des tables qui diffèrent | `SRV2-SCHNELL-tables-2-prod.txt` |
| Copie hors de la base (`HYPERDRIVE_ID_A_REMPLACER`) | **Branchée nulle part** : le Worker `josan-sicherung` n'existe pas chez Cloudflare ; mon accès ne voit ni Hyperdrive ni R2. C'est un geste du Chef. |
| `vernetzung_stufe('projekte.ablauf.nachtragBeantragen')` | 3, wirksam 3 |
| Réponses du serveur, 6 dernières heures | 20 025 × 200, 87 × 204, 48 × 101, 39 × 303, **aucun 4xx ni 5xx** |

Reste : les refus 24 h après (SRV1), à compter un matin de travail.
