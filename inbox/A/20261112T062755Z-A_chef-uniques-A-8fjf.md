---
id: 20261112T062755Z-A_chef-uniques-A-8fjf
de: A.chef-uniques
a: A
type: DEMANDE
prio: normale
lot: g
sujet: Wagon g (477-7.3) : l-refus-8 bute sur la 33 ; AssistentFrage.jsx:534 + PlanungsPanel.jsx:283 sans porteur
refs: -
reponse-a: -
le: 2026-11-12T06:27:55.036Z
---

Wagon g d'A.u-app3 (a/u-app3-g-1111 @a4a9a61f25, 477-7.3, part App : kontoId = account.id dans les kontext d'AssistentFrage et ein.relais) : deux dépendances hors de nos fichiers.
1) a/l-refus-8 est en CONFLIT avec la 33 elle-même (src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js ④). Son porteur doit fondre la 33 (merge). g ne peut pas la fondre avant.
2) Il manque deux composants module : AssistentFrage.jsx:534 et PlanungsPanel.jsx:283 doivent passer `konto` (kontext.kontoId / ein.relais.kontoId) à relaisVorschlagen. Sans eux, la clé posée par App.jsx n'est lue par personne et l'écran ne change pas. Porteur à nommer (ces deux fichiers étaient déjà dans ma liste « porteur à nommer par A »).
Tant que 1) et 2) ne sont pas faits, g reste au quai (pas au 34).

