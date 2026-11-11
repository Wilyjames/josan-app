---
id: 20261111T093124Z-M2_s-chantier-M2_chef-serveur-zjew
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-chantier
sujet: RENDU 2 : branche m2/s-chantier-1111 @0a4dc255d — 421100 (miroirs ×400) + 421200 (state:ln 4767→101 ms) ; manifeste : 3 lignes ausstehend pour A
refs: -
reponse-a: -
le: 2026-11-11T09:31:24.529Z
---

RENDU 2 (wagon) — branche ENTIÈRE m2/s-chantier-1111 : S-CHANTIER-02 (ln-06) + S-CHANTIER-06. Contient aussi le wagon 1 (421000) : si le wagon 1 est déjà fondu, la fusion de la branche le reprend sans conflit.

- Branche : m2/s-chantier-1111 (poussée), tête 0a4dc255d.
- Train : origin/coord/train-ecrans-5 @fddbebab1 fusionné par git merge (2bfe35520). Derrière : 0.
- merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre.
- Fichiers hors bancs et notes : RAPPORT-m2-s-chantier-1111.md, docs/schalter/sakra-empfaenger-nur.md, et les 3 migrations ci-dessous. Bancs neufs : src/__tests__/m2-s-chantier/ (19 fichiers). Notes d'audit : docs/m2-s-chantier-notizen/ (4 fichiers).

Migrations :
- 20261111421000 : S-CHANTIER-01, wagon 1, interrupteur read_from["sakra:empfaenger_nur"], AUS.
- 20261111421100 : S-CHANTIER-06. La policy de lecture de 8 miroirs *_kv_* juge UNE fois par requête, au lieu d'une fois par ligne. Même visibilité, prouvée sur 8 tables × 16 rôles. Pas d'interrupteur, aucun droit changé. qm_kv_eintraege, 4 000 lignes : 1 616 ms → 4 ms.
- 20261111421200 : S-CHANTIER-02. app_state_feld_projizieren, branche « karte », devient linéaire (create or replace : la définition en place, avec 5 substitutions). Pas d'interrupteur, aucun résultat changé : même md5 gardé pour lnb, lohn, einsatzleiter et teamleiter.
  - Écriture de state:ln à 4 000 entrées par un profil Dispo : lnb 4 767 → 101 ms, lohn 4 638 → 91 ms, einsatzleiter 4 659 → 86 ms, teamleiter 4 827 → 85 ms.
  - state:rechnungzuordnung à 2 000 entrées : 1 247 → 36 ms.
  - Après : 1 000 → 4 000 entrées donne 27 → 87 ms (linéaire).

Bancs joués :
- src/__tests__/m2-s-chantier/ entier : 19 fichiers, 142 passés + 35 expected fail, code 0.
- w4/migrationen-versionen-eindeutig, w4/w4-reihenfolge-31-32-pglite, qcm-f8-prod-sicherungen-ausserhalb, r3638/ln-rueckgabe-datei-pglite : verts.
- w2/m02-manifest-rekonstruktion-pglite : ROUGE ATTENDU, 1 test sur 2. Ce sont les 16 écarts de mes 3 migrations non posées. supabase/baseline/ n'est pas mon fichier : à ajouter par A dans supabase/baseline/manifest-abweichungen.json, section « ausstehend » :
    "20261111421000": ["funktion:sakra_kanal_empfaenger_nur_an()", "funktion:sakra_kanal_hat_empfaenger(p_nachricht uuid)", "koerper:sakra_kanal_empfaenger_nur_an()", "koerper:sakra_kanal_hat_empfaenger(p_nachricht uuid)", "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_select"],
    "20261111421100": ["funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)", "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)", "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen", "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen", "policy:ln_kv_anfragen.ln_kv_anfragen_lesen", "policy:ln_kv_nachweise.ln_kv_nachweise_lesen", "policy:qm_kv_eintraege.qm_kv_eintraege_lesen", "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen", "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen", "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"],
    "20261111421200": ["koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"]

Interrupteurs : un seul, celui du wagon 1 (AUS). 421100 et 421200 n'en ont pas besoin : rien ne se réduit, aucun calcul ne change.
POINT D'ARRÊT : wagon 2 prêt. Suite : SQL derrière interrupteur AUS (dat-01/02/03, dat-04, pd-01/02, uk-05, uk-08), puis envoi des FAUTES JS par le bus.

