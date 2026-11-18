# TRI CTRL du balayage CLES-NON-ALLUMEES-1118 (05:16:34Z) — 18.11 05:21Z

Base de toutes les cartes : np-0513 (928 + statistik:nachtrag_periode = 929 md5 931bfb6d0aae). Si np n'est pas posée d'abord, je refais les cartes (noms neufs).

## RESTENT AUS (refus ou NON sur pièce)
- zeit:zf_mineurs : NON M5 retenu (5rzp) — règle de paie ZF-m2 non tranchée (Krank sur week-end planifié payé). À M5 + propriétaire.
- ui:responsive_gesamt : « aus » voulu après le constat du propriétaire (17.11, « plus raffinée sur grand écran ») ; ui:responsive_gesamt_fein reste éteinte (ordre). Ne pas toucher sans le propriétaire.
- Pas des interrupteurs : state:koordination, kvs:dispomsgs, komm:antraege_ansicht ; et la liste « sans lecteur client ».

## LOT A — client seul, affichage/garde d'écran, OK CTRL après R9 PASS (1 carte)
plan:nicht_gesendet_hinweis, plan:senden_hinweis, plan:wochenplan_ohne_griff, ln:anschreiben_sperre, planung:zutun_abgelehnt, ma:profil_p57a, diagnose:fehlerlog_maske, auth:konto_ohne_akte_hinweis, abwesenheit:auswirkungen_urlaub, schale:qcm_p1_schirm (captures OK du propriétaire), personal:medizin_dokument_maske (QCM K09.15b a), fuhrpark:bedarf_glocke_nur_voll (sans effet tant que fuhrpark:bedarf_glocke est aus), fahrgemeinschaft:adresse_gilt_ab (sans effet sans données).
→ prod-attendu-lotA-0520-client-CTRL.json : 942 clés, md5 e549faf33543.
R9 : chaque écran à 1280 + 390, console 0 ; medizin_dokument_maske avec un profil SANS droit santé (nom + note masqués) et un AVEC.

## LOT B — touche une écriture ou le serveur : lecteurs pg_proc + triggers staging et prod, chemin d'écriture joué 2 fois, err24 avant/après ; UNE carte par clé, une par minute
 B01 fuhrpark:ereignis_idempotent → 943 md5 553ab91e0a5e
 B02 fuhrpark:aktueller_ma_schreiben → 944 md5 9339e665c88a
 B03 verlauf:akteur_ma_id → 945 md5 f44a2f689da7
 B04 arbeitsunfall:foto → 946 md5 69a7d1c7646e
 B05 chat:teamchat_id_drossel → 947 md5 e10d4150cfdc
 B06 zeitbefund:zf06_restrisiken → 948 md5 4e0f25b3de8e
- chat:teamchat_id_drossel : vérifier d'abord que la migration 20261113433740_a21 est en prod (garde serveur).
- zeitbefund:zf06_restrisiken : sous AN le 2e geste peut REFUSER une écriture Ist ; R9 Ist complète (saisie, correction, Tab) avant AN.

## LOT C — paie : OUI écrit M5 d'abord, pas de carte avant
lohn:urlaub_kuerzung_entscheidung, lohn:klaerung_monat_real, rueck:sperre_alle_schichten (ordre lp05 via M5), statistik:fix_nur_bezahlte_monate, abschluss:monat_veraendert_hinweis ; et les déjà en attente : nachtschicht_gestern_1117, feiertag_arbeitsort, abrechnungen_gruppen, ist_schritte_schreiben_1117 + ln_versionen_marke_1117 (NON M5 jusqu'à une R9 avec compte Lohn seul).
