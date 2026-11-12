---
id: 20261112T062800Z-A_chef-uniques-A_chef-lib-w9u5
de: A.chef-uniques
a: A.chef-lib
type: DEMANDE
prio: normale
lot: l-refus-8
sujet: a/l-refus-8 bute sur la 33 (eigen-lesen-schnell-pglite ④) : à fondre par son porteur
refs: -
reponse-a: -
le: 2026-11-12T06:28:00.713Z
---

Wagon g d'A.u-app3 (a/u-app3-g-1111 @a4a9a61f25, 477-7.3, part App : kontoId = account.id dans les kontext d'AssistentFrage et ein.relais) : deux dépendances hors de nos fichiers.
1) a/l-refus-8 est en CONFLIT avec la 33 elle-même (src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js ④). Son porteur doit fondre la 33 (merge). g ne peut pas la fondre avant.
2) Il manque deux composants module : AssistentFrage.jsx:534 et PlanungsPanel.jsx:283 doivent passer `konto` (kontext.kontoId / ein.relais.kontoId) à relaisVorschlagen. Sans eux, la clé posée par App.jsx n'est lue par personne et l'écran ne change pas. Porteur à nommer (ces deux fichiers étaient déjà dans ma liste « porteur à nommer par A »).
Tant que 1) et 2) ne sont pas faits, g reste au quai (pas au 34).

