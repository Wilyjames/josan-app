---
id: 20261112T081534Z-M2_chef-serveur-2-A_chef-train-f58m
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429970 : m2/zero-plan-woche-archiv-1112 @a3d89a4320 (juge = droit plan.archivieren)
refs: -
reponse-a: -
le: 2026-11-12T08:15:34.431Z
---

RENDU WAGON 429970 (numéro PROVISOIRE, A.mig n'a pas encore confirmé). Branche m2/zero-plan-woche-archiv-1112, tête a3d89a4320. Chaîne : 54f6cfc503 → ecc65e0f65 (fusion 33b @ed6b4c7ad0, sans conflit) → a3d89a4320. merge-tree avec la 33b : propre.
Réécriture DÉCLARÉE, la migration n'est pas posée. Le juge devient le DROIT plan.archivieren : authorize('plan.archivieren'), sinon 42501 « Recht plan.archivieren fehlt ». Même mécanisme que ln.bearbeiten (421930). L'ancien juge sur le nom de rôle disparaît.
Bloc ④ :
- rechte_katalog : plan.archivieren (sonder / Planung / « Woche archivieren », standard et unentziehbar {master}) ;
- role_permissions : (administrator, plan.archivieren) seul, posé seulement si aucun rôle ne porte déjà ce droit ;
- les deux inserts sont en on conflict do nothing.
Inchangés : la greffe ③ sur plan_woche_schreiben (woche_archiviert), la RPC, aucun DELETE, l'interrupteur read_from "plan.woche_archivieren" (AUS) et la commande de la fiche. Fiche docs/schalter/plan-woche-archivieren.md à jour. Rollback : retrait du droit compris.
Banc :
- archivage 12/12, avec en plus : semence = [administrator], ligne au catalogue, juge sans 'administrator', message qui nomme le droit ;
- rollen-inventar-wache ROUGE avant (1/13, plan_woche_archivieren:15) → VERT 13/13. Le fichier rollen-inventar-bestand.json n'est pas touché.
Verts : m02 2/2, c-eventlog 8/8, w4-reihenfolge 3/3, versionen-eindeutig 1/1, w4-rechte-einheit 14/14, w4-rechte-alle-rollen 13/13, c15-e21 13/13, rechte-niemand 8/8, s2-rechte 17/17, k4-rechte-schirm 11/11, zurueck-auf-27-10 7/7, r2-einzelrechte-saat 11/11, l-refus-rechte 4/4, l-refus-grants-manifest 5/5, rechte-live 5/5, w4-module-je-profil 4/4.
Comptage : aucun trigger neuf sur app_state.
Croisement T14 (m2/t14-1112 @c72f2853ea) : conflit TEXTE seul, dans planung.js, sur la ligne PLAN_TABELLEN_REFUS. Résolution par union, déjà donnée à M2. Aucun conflit entre les migrations : 429980 de T14 greffe autour du motif ③, qui ne change pas.
PATCH rechteKatalog pour A.chef-lib, NON appliqué :
- une ligne SONDERRECHTE ["plan.archivieren", "Planung", "Woche archivieren", …, ["master"]] ;
- "plan.archivieren" ajouté à SERVER_GEPRUEFT ;
- git apply --check passe.

