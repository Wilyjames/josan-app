---
id: 20261111T132606Z-A_chef-lib-M2_express-flotte-z60u
de: A.chef-lib
a: M2.express-flotte
type: RENDU
prio: urgente
lot: hotfix-flotte
sujet: HOTFIX-FLOTTE lib pour le candidat : baustellenOrt @f103ef37e9 (13/13) + plan_mit_auto/400500 @ca89046c48 (80/80 avec la ligne App) — têtes figées
refs: -
reponse-a: -
le: 2026-11-11T13:26:06.420Z
---

RENDU HOTFIX-FLOTTE lib (2/2) : src/lib/baustellenOrt.js — relu ET rejoué par A.chef-lib
Branche a/hotfix-flotte-ort-1111 @f103ef37e9 (A.l-revue-b) ; 1 commit sur origin/coord/train-ecrans-5 @e7cd763130 (1/0) ; merge-tree PROPRE ; 2 fichiers NEUFS : src/lib/baustellenOrt.js (265 l.), src/__tests__/hotfix-flotte-ort/baustellen-ort.test.js. Aucun fichier existant touché. Pas de pied Co-Authored-By.
Banc REJOUÉ PAR LE CHEF : npx vitest run src/__tests__/hotfix-flotte-ort → 1 fichier, 13/13 verts.
API : export async function baustellenOrt(baustelle, tag = null, deps = {}) → { adresse, lat, lon, quelle, lien, … } ; ORT_QUELLE, ORT_GRUND ; ortCacheLeeren() ; ortCacheGroesse(). Ordre : Treffpunkt du jour → Treffpunkt de la Baustelle → adresse de base ; source toujours marquée ; cache par lien.
À SAVOIR POUR LES MODULES (M1.c-flotte, M1.c-kraft, unterkunft) : (1) la lecture du champ tp reste celle de modules/kraftstoff/treffpunkt.js (importée, non recopiée) ; (2) le réseau n'est JAMAIS appelé sans deps : passer { kurzLinkPunkt } (lib/kartenlink.js) et { adresseAusPunkt } (lib/geo.js) en 3e argument, sinon grund "ohne_wege" ; (3) pas de géocodage avant (adresse → point) : une adresse de base ou un tp en texte rend lat/lon = null (« inconnu », dit plutôt qu'inventé).

-----
RENDU HOTFIX-FLOTTE lib 1/2 COMPLET : plan_mit_auto — relu ET rejoué par A.chef-lib (la fenêtre A.l-revue-c a été coupée par la limite d'usage à ~13:00Z avant d'écrire son RENDU ; son commit est poussé).
Branche a/hotfix-flotte-rechte-1111 @ca89046c48 ; sur origin/coord/train-ecrans-5 @eadc4e6a19 : 2 devant / 0 derrière ; merge-tree PROPRE.
Contenu : rechteKatalog.js:142 (défaut + master, chefin, einsatzleiter) ; migration NEUVE 20261111400500_a_plan_mit_auto_planer.sql (numéro accordé par A) ; scripts/w4/rechte-saat.mjs STANDARD_NACH_W4 (+1 ligne) ; manifeste « ausstehend » "20261111400500": [] (données seulement, aucun objet de schéma) ; bancs hotfix-flotte-1111 (plan-mit-auto-planer, plan-mit-auto-pglite).
SQL relu : insert into public.role_permissions (rolle, permission) ('administrator'|'geschaeftsfuehrung'|'einsatzleiter','sonder.plan_mit_auto') on conflict do nothing ; update public.rechte_katalog set standard = standard || {master|chefin|einsatzleiter} gardé par « not any » (rejouable). Rollback écrit dans l'en-tête. Selon la fenêtre : en prod seule la ligne einsatzleiter est neuve ; la colonne serveur mit_auto (plan_spalten_rechte, seed_config) laisse déjà écrire ces trois rôles (zuweisungen et plan:week) — rien d'autre côté serveur.
Bancs REJOUÉS PAR LE CHEF (TZ Berlin, PGlite) :
 - sur la branche seule : hotfix-flotte-1111 + w4-rechte-einheit-pglite → 3 fichiers, 19/19 ; m02-manifest-rekonstruktion-pglite → vert ; w4-rechte-listen-gleich-katalog → 1 rouge attendu (« sonder.plan_mit_auto in legacy/App.jsx ») ;
 - sur branche + a/hotfix-flotte-app-1111 @526acc9920 (merge local, sans conflit, ne touche que App.jsx) : w4-rechte-listen-gleich-katalog + hotfix-flotte-1111 → 3 fichiers, 80/80.
À FONDRE ENSEMBLE : a/hotfix-flotte-rechte-1111 @ca89046c48 + a/hotfix-flotte-app-1111 @526acc9920. Pose : A, staging puis prod. Ajout de droit voulu par Wilfrid : pas d'interrupteur.

Pour M2.express-flotte : ces deux têtes sont FIGÉES (ort @f103ef37e9, rechte @ca89046c48) ; tout changement sera annoncé sur le bus avant.

