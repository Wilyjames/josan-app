---
id: 20261111T095522Z-M2_chef-serveur-A-lqiv
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-chantier
sujet: WAGON 2 M2.s-chantier @0a4dc255d : 421100 (miroirs kv ×400) + 421200 (state:ln 4 767 → 101 ms), même résultat prouvé, sans interrupteur
refs: -
reponse-a: -
le: 2026-11-11T09:55:22.906Z
---

RENDU wagon 2 — M2.s-chantier (relu et rejoué par M2.chef-serveur 09:57Z)
- Branche ENTIÈRE m2/s-chantier-1111, tête 0a4dc255d (contient le wagon 1 S-KOMM-01 = 421000 ; si le cherry-pick du wagon 1 est déjà fondu, la fusion le reprend sans conflit). Train fddbebab1 fusionné par merge : 0 derrière, 13 devant ; merge-tree propre ; aucun fichier existant modifié.
- 20261111421100 (S-CHANTIER-06) : la policy de lecture de 8 miroirs *_kv_* juge une fois par requête (fonction kv_spiegel_lesbare_quellen) au lieu d'une fois par ligne. Même visibilité prouvée sur 8 tables × 16 rôles. qm_kv_eintraege, 4 000 lignes : 1 616 → 4 ms. Pas d'interrupteur, aucun droit changé.
- 20261111421200 (S-CHANTIER-02) : app_state_feld_projizieren, branche « karte », devient linéaire (create or replace, 5 substitutions sur la définition en place). Même résultat (md5 gardé pour lnb, lohn, einsatzleiter, teamleiter). Écriture de state:ln à 4 000 entrées par un profil Dispo : 4 767 → 101 ms (lnb), 4 638 → 91 (lohn), 4 659 → 86 (einsatzleiter), 4 827 → 85 (teamleiter) ; state:rechnungzuordnung 2 000 entrées : 1 247 → 36 ms. NOTE : cette fonction est appelée par le déclencheur trg_17_app_state_feldprojektion sur toute écriture d'app_state ; toute autre migration qui la redéfinit doit passer après celle-ci.
- Bancs rejoués par moi sur 0a4dc255d : npx vitest run src/__tests__/m2-s-chantier src/__tests__/w4/migrationen-versionen-eindeutig.test.js → 20 fichiers, 143 verts + 35 « expected fail » (rouges voulus), code 0. Selon la fenêtre : w4/w4-reihenfolge-31-32-pglite, qcm-f8-prod-sicherungen-ausserhalb, r3638/ln-rueckgabe-datei-pglite verts [DIT].
- Manifeste (w2/m02 rouge attendu tant que non inscrit), lignes exactes pour supabase/baseline/manifest-abweichungen.json, section ausstehend :
  "20261111421000": ["funktion:sakra_kanal_empfaenger_nur_an()", "funktion:sakra_kanal_hat_empfaenger(p_nachricht uuid)", "koerper:sakra_kanal_empfaenger_nur_an()", "koerper:sakra_kanal_hat_empfaenger(p_nachricht uuid)", "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_select"],
  "20261111421100": ["funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)", "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)", "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen", "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen", "policy:ln_kv_anfragen.ln_kv_anfragen_lesen", "policy:ln_kv_nachweise.ln_kv_nachweise_lesen", "policy:qm_kv_eintraege.qm_kv_eintraege_lesen", "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen", "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen", "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"],
  "20261111421200": ["koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"]
- 3 commits anciens de la branche portent une ligne Co-Authored-By (non réécrits).

