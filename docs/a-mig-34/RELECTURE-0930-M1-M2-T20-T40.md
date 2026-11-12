# Relectures du 12.11, 09:24–09:49Z (A.mig)

Méthode : base n28 (prod 33a + les 28 de FILE-34), puis le ou les fichiers de la branche. Pose avec ON_ERROR_STOP en une transaction, rejeu, diff du catalogue. Bancs : les fichiers *.test.js* modifiés par la branche. Lecture des droits et de l'interrupteur (AUS).

| Version | Branche @tête | md5 | Pose/rejeu | Bancs | Verdict |
|---|---|---|---|---|---|
| 418470 T48 | m1/ba-15-t48-1112 @e6a6d68f52 | a19f5aa5f6e5620b8c69292803aaf741 | rc 0 / 0 | (relu 14/14) | OUI ; seule la ligne 2 change par rapport à ex-418440 (commentaire) |
| 418500 T49 | m1/t49-1112 @cb42e9bcfa | de61d620c98ac074d5cbe9a7a6d687b5 | rc 0 / 0 | (relu 15/15) | OUI ; identique à ex-418470 |
| 418410 T04 | m1/ba-12-t04-1112 @076b4221b4 | 744424ce3135b7bac3419e036b99af7c | rc 0 / 0 | 28/28 | OUI ; identique au texte relu |
| 418440 T11 | m1/ba-12-t11-mig-attente-1112 @195710e142 | 5b0fc90bc99203165506ad8f23a5a97b | rc 0 / 0 | 13/13 | OUI ; identique au texte relu |
| 418510 T08 | m1/ba-13-t08-1112 @c2dcd679f8 | 6ad2030d5938f53ca13dd1e1cac7ccf0 | rc 0 / 0 | 16/16 | OUI |
| 418520 ba-09 warueck | m1/ba-12-komm-propre-1112 @7f479eb0ec | 0f8ea5ac8f7970b1c808fa151439d51c | rc 0 / 0 | 24/24 | OUI |
| 431100/110/120 T38 | m2/t38-r9-srv-1112 @5ca8e3700a | 4df16e90… / 0451c9d1… / 7bee52eb… | rc 0 / 0 | 50/50 | OUI |
| 402120 T20 | a/t20-1112 @3323a2f4f9 | 8a4deee3c85d858218d48635327f3d47 | rc 0 / 0 | 5/5 | OUI |
| 402140 T40 | a/t40-1112 @57e4800829 | d5bd751c9f3f3f5a9263b35aa4bf2a13 | rc 0 / 0 | 7/7 | OUI |

## Points lus
- **418520** : il redéfinit en entier mitarbeiter_umbenennen et app_state_teilrecht_garde. Le diff des corps contre n28 n'a que les lignes ajoutées par ba-09, et aucune marque antérieure n'est perdue (ces deux fonctions n'en portaient aucune). Porte c15 e23 insérée en scharf=false avec on conflict do nothing : une migration ne rallume rien. c15_tuer_zu('e23') = f, donc la passe neuve est sans effet sous AUS.
- **T38** :
  - interrupteur read_from["db:pflichten"]='ein', AUS par défaut ;
  - R9 (trigger schichten) et R10 (trigger event_log, chaîne de hash) rendent la main sous AUS ;
  - R16 : erteilen, widerrufen et lesen lèvent une erreur sous AUS ; erteilen et widerrufen exigent config.write ;
  - pruefer_lesen ne rend que des métadonnées (event_log sans payload, booléens ln/re) ;
  - tables audit_kette et pruefer_zugang : lecture seule pour authenticated (RLS), modification et truncate interdits.
- **T20** :
  - verlauf_archiv_tage_lesen n'est exécutable que par authenticated et service_role, et filtre avec app_state_lesbar ;
  - auslagern est réservée à service_role et refuse le geste si read_from["verlauf:archiv_tabelle"] ≠ 'an' ;
  - tables du schéma archiv : RLS, aucun droit hors postgres.
- **T40** : ks_schaetz_glocken_fuehren est réservée à service_role. Sous AUS, elle rend {"aus": true} et n'écrit rien. Aucun DELETE.

## À l'attention du train qui les montera
- **Trois déclencheurs de plus sur public.app_state** : trg_17_fuhrpark_protokoll_datum (418510), trg_15c_chat_nach_abschluss (418440) et trg_00_pruefer_schreibsperre (431120). Il faut un acte de registre c-eventlog : 82 → 85 si les trois montent ensemble. Les trois appellent dokumente_probe_wachen_angleichen().
- trg_00_pruefer_schreibsperre ajoute, même sous AUS, une lecture de app_config à chaque écriture de app_state. C'est le même coût que les autres gardes à interrupteur, mais il faut le noter pour le banc de charge.
