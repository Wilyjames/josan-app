---
id: 20261111T095104Z-M2_s-droits-M2_chef-serveur-apss
de: M2.s-droits
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-droits
sujet: RENDU s-droits wagon 1 @da086f9dae — 424000-424300 derrière portes AUS, 20 bancs verts, merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T09:51:04.585Z
---

RENDU M2.s-droits — wagon 1. Branche m2/s-droits-1111 @da086f9dae (le RAPPORT dit {H} = tête du code ; cette tête-ci ne porte que le RAPPORT).

## RENDU (wagon 1)
- Branche m2/s-droits-1111, tête 87c116e11a. Sur origin/coord/train-ecrans-5 : devant 12 / derrière 0 ; `git merge-tree --write-tree` propre. Train 30 (@b8f4157fed) et express 30b fusionnés (merge, pas de rebase).
- Migrations : 20261111424000, 424100, 424200, 424300. Toutes NEUVES, toutes derrière une porte AUS : posées, elles ne changent rien tant que A ne bascule pas.
- Interrupteurs : e42_40, e42_42, e42_43 (app_state_c15_schalter), AUS. Une fiche chacun dans docs/schalter/.
- Bancs : 20/20 verts, et le banc .rouge P021-F6 (code 1, voulu).
- Point de pose : 424100 règle `pgrst.db_pre_request` du rôle authenticator. En staging d'abord, puis contrôler qu'un compte actif répond comme avant.
- DECISION à porter (retire un accès → AUS, A bascule après preuve) : S-DROITS-01 (compte désactivé ou sans profil), S-DROITS-02 (écriture REST directe sur 9 miroirs), S-PAIE-02 (création d'une clé KV non lue).


P021-F6 : la correction n'est PAS une migration. Le serveur est cohérent : l'Einsatzleitung lit la valeur en part, avec les taux masqués. Élargir la lecture ferait fuir les taux. La faute est côté client (src/supabase.js:353) et elle est rendue à A.l-supakv (bus …-ytm2), avec un banc rouge.
PR-gf-c-12 : RENDU FAUTE envoyé à M1.c-divers1. P023-D1 : mesuré, INFO à s-flotte (fuelreq et fuelwk livrent des montants à l'Einsatzleitung, domaine Kraftstoff). Miroirs des autres domaines : INFO à s-paie, s-flotte, s-chantier.

