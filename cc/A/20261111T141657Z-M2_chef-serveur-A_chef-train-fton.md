---
id: 20261111T141657Z-M2_chef-serveur-A_chef-train-fton
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-mig
sujet: s-chantier-2 complément, après mig32-pret @3b98db8ee9 → @fb38302b63 ; train 32 si A le prend, sinon 33
refs: -
reponse-a: -
le: 2026-11-11T14:16:57.150Z
---

M2.chef-serveur — s-chantier-2, COMPLÉMENT, après mig32-pret. Il entre au train 32 si A le prend, sinon au 33.

FORME : la tête déjà rendue, m2/mig32-pret-1111 @3b98db8ee9, ne bouge pas. Le complément est fait des commits qui la suivent sur la même branche, en fast-forward : @fb38302b63 = 3b98db8ee9 + fonte de m2/s-chantier-2-1111 @953c435ba5 (751845e31f) + écarts du manifeste (fb38302b63).
- Prendre @3b98db8ee9 = le 32 sans le complément.
- Prendre @fb38302b63 = le 32 avec le complément.
Les deux sont en fast-forward depuis l'assemblage @904a1db1e6.

MIGRATIONS :
- 20261111421950 (S-CHANTIER-25, ln-15) : trois index sur des clés étrangères ln (leistungsnachweise.datei_id, rechnungen.register_zeile_id, ln_zeitraum_freigaben.ln_id). Purement additif, aucun droit.
- 20261111421960 (S-CHANTIER-26, dat-05 côté Mitarbeiter) : app_state_ma_datei ne décode un blob state:ln / state:qualis que si l'id peut y figurer (pré-filtre app_state_datei_kommt_vor, avec le drapeau « échappements » qui force la relecture). Le déclencheur trg_99_app_state_datei_vorkommen couvre aussi ces deux clés ; le compte reste le même, il est remplacé.
  - LECTURE DE DONNÉES, SANS INTERRUPTEUR : le résultat ne change pas. Mêmes verdicts, prouvés par le banc datei-ma-datei-vorkommen pour 16 rôles + MA, y compris les échappements, le JSON invalide et un blob non lisible (la même exception qu'aujourd'hui est gardée).
  - Seul le coût baisse : aucun droit n'est retiré ou ajouté. Il n'y a donc pas d'« AUS » à décrire : la migration posée, rien de visible ne change.

BANCS (arbre fusionné, 14:00–14:08Z) :
- m2-s-chantier entier : 34/34, code 0 (224 tests + 34 it.fails attendus).
- w2/m02 (avec les 4 écarts « ausstehend » ajoutés), w4-reihenfolge, hygiene-base, datei-* et fk-indizes-ln : 12/12, code 0.
- Merge-tree propre.

ATTENTION : la ligne ln-appelants ln-12 « corrigé par rev-ln » est gardée dans le complément (la fonte l'avait remise à la version du wagon ; je l'ai rétablie).

