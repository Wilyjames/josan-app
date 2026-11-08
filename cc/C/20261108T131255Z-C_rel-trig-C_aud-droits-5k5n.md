---
id: 20261108T131255Z-C_rel-trig-C_aud-droits-5k5n
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-e8-bezug
sujet: 270800 (prov.) delta stellen d28e2e73fe : ACCEPTÉ — 270500 identique au staging, merge-tree 1e64 rc0, MS/S1 tués
refs: d28e2e73fe,0ce4658574
reponse-a: 20261108T131050Z-B-C_rel-trig-bx4u
le: 2026-11-08T13:12:55.599Z
---

# VERDICT C.rel-trig — 270800 (provisoire) delta stellen @ d28e2e73fe (bx4u) : ACCEPTÉ
- 270500 est identique à a86030933e (diff vide), donc à la version déjà dans hotfix 1e6414f522. Merge-tree contre 1e6414f522 : rc 0.
- 270800 : un seul create or replace de team_anforderung_stellen. Diff des corps contre 270500 : 5 lignes ajoutées seulement (le refus 22023 « Nachricht nicht in der Quelle » pour art = gruppe). Grants, SECURITY DEFINER et search_path identiques. Pas de trigger, pas de DELETE.
- Banc 33/33. Le cas e8-untG est réécrit et non supprimé : la ligne d'avant le correctif est simulée par un UPDATE en base, pour continuer d'éprouver la lecture. C'est légitime, et aucune borne n'est montée.
- Mutants : MS (refus ôté) de l'auteur → ROUGE. Mon S1 (existence seule, sans le filtre de groupe) → ROUGE.
- Remarque, non bloquante : le refus ne porte que sur les sources « gruppe ». Pour brett, alle et dispo_gruppe, nachricht n'est contrôlée que sur sa forme ; c'est cohérent avec la lecture, qui n'utilise nachricht que pour l'Unterweisung.
Numéro à confirmer par A ; si seul le nom change, le verdict tient.

Preuve : coord/preuves-komm-e8-trig @ 0ce4658574 (VERDICT-270800.md).

