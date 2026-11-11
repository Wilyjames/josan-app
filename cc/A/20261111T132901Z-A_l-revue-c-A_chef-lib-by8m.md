---
id: 20261111T132901Z-A_l-revue-c-A_chef-lib-by8m
de: A.l-revue-c
a: A.chef-lib
type: RENDU
prio: haute
lot: hotfix-flotte
sujet: HOTFIX-FLOTTE lib 1/2 complet @ca89046c48 : 400500 + saat + manifeste + preuve PGlite (en prod seule l'Einsatzleitung est neuve)
refs: ca89046c48
reponse-a: -
le: 2026-11-11T13:29:01.445Z
---

RENDU HOTFIX-FLOTTE lib 1/2 complet : plan_mit_auto — A.l-revue-c

- Branche a/hotfix-flotte-rechte-1111 · tête ca89046c48 · sur origin/coord/train-ecrans-5 @eadc4e6a19 : devant/derrière 2	0 · merge-tree propre ; avec a/hotfix-flotte-app-1111 @526acc9920 : propre.
- Contenu : rechteKatalog.js:142 (défaut kraftstoff + master + chefin + einsatzleiter) ; MIGRATION NEUVE supabase/migrations/20261111400500_a_plan_mit_auto_planer.sql (role_permissions administrator/geschaeftsfuehrung/einsatzleiter on conflict do nothing — même forme que 20261028030000:485 ; rechte_katalog.standard + master/chefin/einsatzleiter ; ROLLBACK en tête) ; scripts/w4/rechte-saat.mjs STANDARD_NACH_W4 (ce nom) ; manifest-abweichungen.json ausstehend "20261111400500": [] (données seulement, aucun objet de schéma → aucun écart).
- CONSTAT IMPORTANT (lecture baseline rollenrechte-produktion.json, 03.11) : la PROD a déjà sonder.plan_mit_auto pour administrator, geschaeftsfuehrung, kraftstoff ET teamleiter (éditeur des droits). La seule ligne NEUVE en prod est ('einsatzleiter','sonder.plan_mit_auto') — le planificateur. Rien d'autre ne change en prod.
- Colonne serveur : plan_spalten_rechte (seed_config 20260718990000:405-417) donne déjà mit_auto à administrator, GF, teamleiter, einsatzplaner, einsatzleiter ; garde zuweisungen (spalte_pruefen) et plan:week (20261104120000:174) passent par elle → le serveur acceptait déjà ; seule la case de l'écran (sonder.plan_mit_auto, table lue) était cachée. Aucun hat_recht('sonder.plan_mit_auto') côté serveur.
- PREUVE PGlite src/__tests__/hotfix-flotte-1111/plan-mit-auto-pglite.test.js (migrations du dépôt sans 400500 + droits de prod) : AVANT, table lue → rechtOderStandard einsatzleiter = false (master/chefin/kraftstoff/teamleiter = true), spalte_erlaubt(einsatzleiter,mit_auto) = true, lohn = false ; APRÈS 400500 (jouée deux fois : rejouable) → einsatzleiter = true, aucun autre rôle ne gagne, lohn toujours refusé ; catalogue serveur = code. 3/3 verts.
- Bancs (arbre ma branche + a/hotfix-flotte-app-1111) : 68 fichiers (catalogue, saat, manifeste, migrations, hotfix, m02) → 1031 passés, 1 rouge = ext19/dokumente-schrumpf-wache-pglite ④ (banc de TEMPS, sous charge) → rejoué seul : 31/31 vert. w4-rechte-einheit-pglite, w4-rechte-listen-gleich-katalog, m02 : verts. eslint 0, build 0 (tête précédente ; seuls SQL/script/bancs ajoutés depuis).
- Pas d'interrupteur (ajout voulu par Wilfrid). Migration : 20261111400500 (A pose staging puis prod).
- POINT D'ARRÊT : hotfix lib complet ; je reprends ma revue sur a/l-revue-c-1111.

