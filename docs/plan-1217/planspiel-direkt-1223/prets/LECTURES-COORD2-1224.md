# Les lectures en production attendues de COORD2 · 24.12.2026, 06:34 (nombres seulement)

| Demande | Résultat |
|---|---|
| **P1** · montants mille fois trop petits (`P1-montants-lecture.sql`) | **0 ligne jugée, 0 faute.** Le champ `rechnungBrutto` et le champ `mengeGenehmigt` ne sont encore stockés nulle part en production (4 projets, 4 lots avec Abrufe, registre des factures vide). Rien à corriger ; clos. |
| **P4** · LN Büro bloqués | 4 LN du bureau (`LNW-INFRAGO`, « zu ergänzen »), tous avec numéro, aucun signé, aucun libéré : **les 4 attendent un champ obligatoire**, un d'eux aussi la signature Sakra. Hors bureau : 146 archivés, 1 gesendet, 2 Entwurf, 2 unterschrieben, 1 zu ergänzen. |
| **SRV1** · portes des comptes désactivés | Les 15 portes de `app_state_c15_schalter` sont fermées à clé (`scharf = true`), e42_40 et e22_14 comprises. `konto_gueltig_sperre_luecken()` : **0**. |
| **SRV3 n° 1** · photo de nuit du 24.12., 01:17 UTC | **Bonne** : 41 Mo, 16,7 s, réussie ; les dix dernières aussi. Preuve hors de la base (`r2_geprueft_am`) : 0 sur 13, comme tu l'écris. |
| **SRV3 n° 8** · temps réel (G2) | première lecture à 06:33 dans `SRV3-GRUND-lecture-prod.txt` ; la deuxième suit |
| **SRV2** | `SRV2-SCHNELL-jour-prod.txt`, `SRV2-SCHNELL-empreintes-tables-prod.tsv` |
| `vernetzung_stufe('projekte.ablauf.nachtragBeantragen')` | 3, wirksam 3 |
| Réponses du serveur, 6 dernières heures | 20 025 × 200, 87 × 204, 48 × 101, 39 × 303, **aucun 4xx ni 5xx** |

Reste : les refus 24 h après (SRV1), à compter un matin de travail.
