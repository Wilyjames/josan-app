# Relectures pour le 35 (A.mig, 12.11, 09:56–10:2xZ)

Base n28 (prod 33a + les 28 de FILE-34). Pour chaque branche : pose avec ON_ERROR_STOP en une transaction, rejeu, diff du catalogue, bancs modifiés par la branche (/tmp/pg424/rv/rev.sh).

| Version | Branche @tête | md5 | Pose/rejeu | Bancs | Verdict |
|---|---|---|---|---|---|
| 420100 CH3 | m2/smart-union-1112 @2904c9e918 (NON finale) | a21bf8b33e7c… (= v2 relue) | rc 0 / 0 | union 618/618 | OUI |
| 420200 CH6 | idem | 4f8062f31d5c… (= v2 relue) | rc 0 / 0 | idem | OUI |
| 420300 CH4 relais | idem | fc103fcaf09f… (v2 + 5 lignes de commentaire : ma remarque de 08:27Z, voulu) | rc 0 / 0 | idem | OUI |
| 420500 JA8 | idem | aca32f52315c… | rc 0 / 0 | idem | OUI |
| 420400 CH12 | m2/smart-ch12-1112 | c23aaff5ffb0… | rc 0 / 0 | 46/46 | OUI |
| 429930 smart-bilanz | m2/zero-smart-bilanz-lesen-1111 (même blob que sur ch12) | f817ba9e4e4a… | rc 0 / 0 | (ch12) 46/46 | OUI + remarque R1 |
| 418430 conf2 | m1/ba-02-conf2-double-1112 @45578705b4 | a39f3d6b0065… | rc 0 / 0 | 839/840 (le seul rouge : c-eventlog, voir plus bas) | OUI + remarque R2 |
| 402150 T41 | a/t41-1112 | eebc7037414c… | rc 0 / 0 | 11/11 | OUI |
| 402180 T37b | a/t37b-1112 @e330f3aa45 | 0c4940774d2f… (402110 identique au 34 : 92330e42…) | rc 0 / 0 | 35/35 | OUI |

## Remarques
- **R1, 429930.** Le commentaire dit « une restriction ne peut que retirer ». C'est inexact face à AUS-06 (429500) : app_state_lese_rest_recht('state:smart-bilanz') est NULL.
  - AUS-06 EIN seul : la branche générale refuse la Bilanz à tous les profils Dispo, y compris les 4 du droit sonder.josan_bilanz. C'est une régression d'AUS-06 pour ces 4.
  - 429930 EIN : la branche neuve (sans lese_rest_urteil) la leur rend, et à eux seuls. C'est le comportement voulu.
  - Ordre d'allumage : smart.bilanz_lesen_recht EIN AVANT ou AVEC app_state.lesbar_ohne_else. Ou bien donner un droit de reste à smart-bilanz dans le catalogue d'AUS-06.
- **R2, 418430.**
  - L'égalité « même contenu hors ts/quelle » est cherchée sur toutes les Schichten du même MA, sans exiger que la ligne d'origine disparaisse. Un non-habilité peut donc COPIER une procuration existante sur une autre Schicht du même MA, ce qui n'est pas qu'une renumérotation. Il faut corriger avant EIN d'AD-5 : exiger que la ligne source (aa) n'existe plus à son sk dans le nouveau document.
  - Points (2) sortie précoce et (3) sonde : conformes. Sous AUS, rien ne change.
- **T37b, chemins par déclencheur.** Sur rv_t37b, deux fonctions de déclencheur seulement écrivent dans zuweisungen ou schichten :
  - presence_genehmigt_pruefen : UPDATE zuweisungen.status ;
  - schicht_version_sync : UPDATE zuweisungen.aktuelle_schicht_version.
  Les deux sont sous josan.intern, et aucune ne touche les colonnes jugées (schicht_id, mitarbeiter_id ; datum/von/bis/status de schichten). Aucun autre déclencheur n'appelle une fonction qui les écrit. L'exemption pg_trigger_depth()>0 n'ouvre aucun chemin d'utilisateur.
- **T41.** Sous AN, chaque écriture de state:dokumente est analysée en JSON (coût à noter pour le banc de charge).

## Pour le train 35 : déclencheurs sur public.app_state
- trg_15z_conf2_ad5_stellvertretend (418430) et trg_41b_ln_signatur_konto (402150).
- À ajouter à T08 trg_17_fuhrpark_protokoll_datum, T11 trg_15c_chat_nach_abschluss et T38 trg_00_pruefer_schreibsperre (note de 09:49Z) : jusqu'à 82 → 87 selon les wagons. Le banc c-eventlog de conf2 rougit seul (82 attendu) : c'est l'acte de registre attendu, pas une faute.
