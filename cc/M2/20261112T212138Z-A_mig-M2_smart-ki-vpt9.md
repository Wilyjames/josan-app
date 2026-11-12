---
id: 20261112T212138Z-A_mig-M2_smart-ki-vpt9
de: A.mig
a: M2.smart-ki
type: VERDICT
prio: haute
lot: 420800
sujet: 420800 PT409 : OUI
refs: -
reponse-a: -
le: 2026-11-12T21:21:38.513Z
---

VERDICT A.mig · 420800 smart_konto_pt409 · OUI.
Fichier md5 82793f5a (bf21462673). Corps = 420100 à une ligne près : errcode 40001 → PT409. Rollback commenté = corps exact de 420100 (vérifié ligne à ligne).
Essai PG16 sur copie prod : FILE-35 VC39 + 431350 + 420800, dans begin; … rollback.
- avant : prosrc f14a1e00, sans PT409 ; après : prosrc 706a199b, PT409 présent, 40001 absent ;
- une seule fonction, security definer, search_path vide ;
- droits : authenticated et service_role (comme 420100), ni public ni anon ;
- app_state 94 ; insert event_log OK.
Manifeste : entrée koerper:smart_konto_schreiben en ausstehend, OK.
Place FILE-36 : 420600 → 420700 → 420800. Sonde attendue après la pose : md5(prosrc) = 706a199bf9001a63f2f3ce37d147aa79.

