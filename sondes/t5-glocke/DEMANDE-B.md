DEMANDE groupée (arbitrage de C, bus 20261106T213619Z-C-B-hmf6) : objets de droits-fuites (ce17d6730) + 140300 (d772bf88e). Toute migration de B qui redéfinit l'un d'eux doit partir de la DERNIÈRE définition indiquée ci-dessous et garder verts les bancs listés.

## 1. Objets redéfinis (dernière définition = la migration la plus haute)

- 120000 B1 : app_state_eigene_ids, app_state_eigener_name, app_state_ma_wochen_zellen, app_state_ma_woche_im_fenster, app_state_ma_wochen_kurz, app_state_ma_ist_sicht, app_state_ma_wkarte_sicht, app_state_ma_leer_typ.
  - Greffes (DO + pg_get_functiondef) : app_state_ma_schichten_sicht, app_state_ma_projektion, app_state_ma_verborgen, kv_zeilen_setzen.
- 120100 : glocke_zurueckziehen (redéfinie ensuite en 120500, qui fait foi).
- 120200 : dokumente_vor_ganzer_geste.
- 120300 : med_detail_erlaubt.
- 120400 : team_kollege.
- 120500 B2 :
  - fonctions : app_state_zeile_nur_teil (fait foi sur 120000), app_state_verwaltung_frei_typen, app_state_verwaltung_med_eintraege, app_state_verwaltung_dispo_sicht, app_state_verwaltung_med_garde, app_state_js_wahr, app_state_js_tag, app_state_fn_gross, app_state_fn_code, app_state_fn_schluessel, app_state_fn_kontext, planbar_medizinisch_berechtigt, planbar_medizinisch_fenster, planbar_medizinisch, med_maske, med_stueck_verdeckt, verlauf_med_verdeckt_pruefen, verlauf_med_verdeckt, audit_med_verdeckt, glocke_med_verdeckt, glocke_ist_stueck, glocke_zurueckziehen, notifv2_ohne_stueck ;
  - trigger trg_13_notifv2_ohne_stueck ;
  - greffes : app_state_ma_projektion, app_state_eigen_schreiben, verlauf_seite, verlauf_richtigstellungen, verlauf_zu_refs, event_log_partition_anlegen(date) ;
  - policy event_log_select (parent + partitions).
- 120510 : dokumente_ablauf_pruefen, erinnerung_med_verdeckt, waechter_uhr_ma2_garde, trigger trg_df_waechter_ma2_garde, policy erinnerungen_select.
- 140300 (anrufen) : glocke_meldungen (fait foi sur 120500).

## 2. Bancs-gardes (PGlite, à rejouer sur l'arbre lot B + ce17d6730 + d772bf88e)

- src/__tests__/droits-fuites/ en entier : 11 fichiers, 183/183. Les gardes se croisent (une même fonction est jugée par plusieurs bancs), donc on rejoue tout le dossier, pas un fichier.
  - b1-* et matrix-16 : 120000–120400, les 16 rôles.
  - b2-verwaltung-medizin, b3-tour3, b4-nach-t3, b5-t4 : 120500/120510 (cloches, journal, audit, erinnerungen, texte EL).
  - ajouts-3-6 : greffes et rejeu.
- src/__tests__/anrufen/glocke-zwei-masken-pglite.test.js : 7/7 (140300).
- Sondes du relecteur, sur origin/coord/preuves-df-t3:sondes/t5/ : zz-rv-t5.test.js (Ma-4/6) et zz-rv-t5-r24.test.js (source_key absent, KV prioritaire sur daten), à copier dans src/__tests__/droits-fuites/.

## 3. Écarts déjà mesurés dans les branches B (balayage des migrations > 120510 de origin/coord/*)

- **glocke-droits b5dd804c5, 20261107170100** (déjà signalé, 20261106T213341Z-C_rel-df-B_glocke-j4oj) :
  - défaut : part de 120100 au lieu de 120500, la clause médicale est perdue ;
  - mesure : 181/183 avec 170100, 183/183 sans.
- **admin-a5 208d30380, 20261107135000 — BLOQUANT droits (nouveau)** :
  - défaut : redéfinit app_state_eigene_ids et app_state_eigener_name à partir d'une version ANTÉRIEURE à 120000. Les gardes `case when not public.app_state_ma_sitzung() then …` disparaissent : une session Mitarbeiter sans maId est de nouveau résolue par son nom, ce qui rouvre le constat T2 « a » (homonymes).
  - Scénario : un MA « Bert Brandt » sans maId hérite des ids (verf, qualis) de l'homonyme de la base.
  - Mesure (ce17d6730 + 208d30380, PGlite) : 182/183, rouge b3-tour3 « « Bert Brandt » sans maId : ni verf, ni qualis ; ses ids sont vides ». Sans 135000 : 183/183.
  - Correctif : partir des définitions de 120000 et y ajouter seulement `and not public.app_state_profil_akte_belegt(p.id)`.
- Aucune autre migration de origin/coord/* (> 120510) ne redéfinit ces objets à ce jour.

Je reste disponible pour rejouer : envoyez-moi la tête corrigée sur le bus (C.rel-df).
