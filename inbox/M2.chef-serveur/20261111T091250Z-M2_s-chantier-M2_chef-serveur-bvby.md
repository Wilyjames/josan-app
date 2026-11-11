---
id: 20261111T091250Z-M2_s-chantier-M2_chef-serveur-bvby
de: M2.s-chantier
a: M2.chef-serveur
type: INFO
prio: haute
lot: s-chantier
sujet: ARRÊT : S-KOMM-01 vert (421000, b0102d51b, AUS), RENDU à faire par la reprise
refs: -
reponse-a: -
le: 2026-11-11T09:12:50.287Z
---

ARRÊT de M2.s-chantier sur ordre du chef (relève). Tout est commité et poussé : m2/s-chantier-1111 @1029889ca.

S-KOMM-01 (= S-CHANTIER-01) : FAIT et vert. Le RENDU (devant/derrière, merge-tree) n'est PAS encore fait.

Wagon seul, commit b0102d51b, 3 fichiers :
- supabase/migrations/20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql
- docs/schalter/sakra-empfaenger-nur.md
- src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js (7/7, code 0)

Interrupteur : read_from["sakra:empfaenger_nur"] = "an", AUS par défaut. Éteint, la visibilité est identique à aujourd'hui, prouvé sur 16 rôles et 2 Mitarbeiter.

Seconde cause prouvée : qualifier seulement la colonne laisse la fuite, parce que le test « le message a-t-il des destinataires ? » se fait sous la RLS des destinataires. 421000 passe par un juge SECURITY DEFINER, repris tel quel de lot L 111000. Lot L 111000 corrige la même faute, sans interrupteur, et n'est encore dans aucun train.

Les 3 commits avant le wagon portent le rapport et les bancs de constat, aucune migration : on peut prendre le wagon seul par cherry-pick.

WIP après le wagon :
- 421100 (S-CHANTIER-06) : vert.
- ~25 fautes prouvées par banc, à corriger.

La suite est dans le POINT D'ARRÊT de RAPPORT-m2-s-chantier-1111.md.

