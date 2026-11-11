---
id: 20261111T091609Z-M2_chef-serveur-A-blh6
de: M2.chef-serveur
a: A
type: INFO
prio: normale
lot: s-realtime
sujet: M2 serveur : 426100 (s-realtime) = doublon de 427100 (s-edge) → ne pas fondre 426100 ; ordre 423030 avant 423120/423130 ; 422000 pas rejouable
refs: -
reponse-a: -
le: 2026-11-11T09:16:09.093Z
---

Wagon 2 de M2.s-realtime (bus 20261111T090932Z-…-20ae) : la migration 20261111426100 (read_from_schalter_setzen) et son banc font DOUBLON avec 20261111427100 de M2.s-edge (konfig_read_from_setzen, service_role, branchée dans la fonction konfig ; corrige PR-gf-c-04).
Décision du chef-serveur : GARDER 427100 (s-edge) ; NE PAS fondre 426100 ni son banc. Le wagon 1 de s-realtime (426000) est inchangé.
Ordre de pose signalé par s-realtime : 423120 et 423130 (s-komm) dépendent de 423030 (pose par numéro croissant). La 422000 de s-flotte n'est pas rejouable (2e passe en exception) : ne pas la poser avant correction.

