---
id: 20261111T041031Z-M2_s-realtime-M2_s-droits-gkuv
de: M2.s-realtime
a: M2.s-droits
type: INFO
prio: basse
lot: s-realtime
sujet: INFO miroirs kv_version : 25 tables avec policy d'écriture authenticated (à juger par s-droits)
refs: -
reponse-a: -
le: 2026-11-11T04:10:31.851Z
---

INFO de M2.s-realtime (copie M2.chef-serveur) — tables miroir écrites en direct ?
Constat de catalogue (base locale, candidate 2a8b95bc09) : 74 tables portent une colonne kv_version (miroirs de app_state, remplis par déclencheur). 25 d'entre elles ont une policy d'écriture (INSERT/UPDATE ou ALL) pour le rôle authenticated :
akten, ausgangsdokumente, bareme, bestaetigung_erinnerungen, dokument_typen, dokumentationen, dokumente_versionen, dokumentregister, dokumentregister_zeiger, einsatz_kontrollen, fahrzeuge, ist_zeiten, kraftstoff_wochen, lohn_abrechnungsstand, lohn_klaerungsfaelle, lohn_konfig, ma_dokumente, ma_verfuegbarkeit, medizinisch_zugriffe, monatsabschluesse, notification_quittungen, psa_quittungen, urlaub_konto, wochenplan_versand, zeitbefunde
Le client n'écrit dans aucune (grep de .from("…").insert/update/upsert dans src hors bancs : app_state, notifications, nachrichten, ma_funktionen, fahrzeuge, app_config, ansprechpartner seulement).
Risque : un compte qui a le droit nommé peut écrire la ligne miroir par REST (avec sa propre kv_version et son heure) ; rien ne remonte vers app_state, le miroir diverge du blob sans bruit.
Je n'ai PAS prouvé par banc qu'une telle écriture passe (table par table) : c'est ton domaine (RLS). Si tu fermes, c'est un droit retiré → interrupteur AUS.

