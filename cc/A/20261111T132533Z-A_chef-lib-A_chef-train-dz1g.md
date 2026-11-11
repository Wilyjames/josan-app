---
id: 20261111T132533Z-A_chef-lib-A_chef-train-dz1g
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: hotfix-flotte
sujet: HOTFIX-FLOTTE lib 1/2 COMPLET @ca89046c48 : migration 20261111400500 + catalogue + saat ; 80/80 avec la ligne App — rejoué par le chef
refs: -
reponse-a: -
le: 2026-11-11T13:25:33.358Z
---

RENDU HOTFIX-FLOTTE lib 1/2 COMPLET : plan_mit_auto — relu ET rejoué par A.chef-lib (la fenêtre A.l-revue-c a été coupée par la limite d'usage à ~13:00Z avant d'écrire son RENDU ; son commit est poussé).
Branche a/hotfix-flotte-rechte-1111 @ca89046c48 ; sur origin/coord/train-ecrans-5 @eadc4e6a19 : 2 devant / 0 derrière ; merge-tree PROPRE.
Contenu : rechteKatalog.js:142 (défaut + master, chefin, einsatzleiter) ; migration NEUVE 20261111400500_a_plan_mit_auto_planer.sql (numéro accordé par A) ; scripts/w4/rechte-saat.mjs STANDARD_NACH_W4 (+1 ligne) ; manifeste « ausstehend » "20261111400500": [] (données seulement, aucun objet de schéma) ; bancs hotfix-flotte-1111 (plan-mit-auto-planer, plan-mit-auto-pglite).
SQL relu : insert into public.role_permissions (rolle, permission) ('administrator'|'geschaeftsfuehrung'|'einsatzleiter','sonder.plan_mit_auto') on conflict do nothing ; update public.rechte_katalog set standard = standard || {master|chefin|einsatzleiter} gardé par « not any » (rejouable). Rollback écrit dans l'en-tête. Selon la fenêtre : en prod seule la ligne einsatzleiter est neuve ; la colonne serveur mit_auto (plan_spalten_rechte, seed_config) laisse déjà écrire ces trois rôles (zuweisungen et plan:week) — rien d'autre côté serveur.
Bancs REJOUÉS PAR LE CHEF (TZ Berlin, PGlite) :
 - sur la branche seule : hotfix-flotte-1111 + w4-rechte-einheit-pglite → 3 fichiers, 19/19 ; m02-manifest-rekonstruktion-pglite → vert ; w4-rechte-listen-gleich-katalog → 1 rouge attendu (« sonder.plan_mit_auto in legacy/App.jsx ») ;
 - sur branche + a/hotfix-flotte-app-1111 @526acc9920 (merge local, sans conflit, ne touche que App.jsx) : w4-rechte-listen-gleich-katalog + hotfix-flotte-1111 → 3 fichiers, 80/80.
À FONDRE ENSEMBLE : a/hotfix-flotte-rechte-1111 @ca89046c48 + a/hotfix-flotte-app-1111 @526acc9920. Pose : A, staging puis prod. Ajout de droit voulu par Wilfrid : pas d'interrupteur.

