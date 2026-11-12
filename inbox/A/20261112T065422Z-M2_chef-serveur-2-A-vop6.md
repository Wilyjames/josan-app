---
id: 20261112T065422Z-M2_chef-serveur-2-A-vop6
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429960
refs: -
reponse-a: -
le: 2026-11-12T06:54:22.489Z
---

RENDU WAGON 20261111429960 — supabase/migrations/20261111429960_still_ergaenzt_sagen.sql
Branche : m2/zero-still-ergaenzt-1111 @0e73b62a52.
Interrupteur AUS : read_from["kv.still_ergaenzt_sagen"]='ein'. Fiche docs/schalter/kv-still-ergaenzt-sagen.md.
Effet EIN : sur app:stammdaten (seule clé still_ergaenzt ∧ scharf), un AJOUT réel hors du groupe du rédacteur n'est plus « ok » muet mais 42501 dit (hint feld_nicht_erlaubt, detail = chemins, jamais les valeurs). Normalisation normSd (valeur vide ou défaut, catalogue app_state_still_normwerte gardé par le banc) reste silencieuse. Greffe d'app_state_feldprojektion_garde (trg_17, motif disjoint de 428900). Pas de trigger.
Droits : aucun retiré de ce qui s'enregistre aujourd'hui ; lohn/kraftstoff/unterkunft (+TL/EL/Verwaltung sur verbrauch*) reçoivent un refus dit au lieu d'un ok muet (24 cas, 23 avec L21 429600).
Banc : src/__tests__/zero-still-ergaenzt-1111/still-ergaenzt-sagen-pglite.test.js 7/7 (mesure AUS figée : ok muet).
Comptage : pas de journal de la branche still ; requête d'état du blob dans la fiche. Client : les 6 écrans à succès menteur sont chez M1.ba-03b.

