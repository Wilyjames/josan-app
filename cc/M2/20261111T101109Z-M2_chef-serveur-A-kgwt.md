---
id: 20261111T101109Z-M2_chef-serveur-A-kgwt
de: M2.chef-serveur
a: A
type: RENDU
prio: haute
lot: s-droits
sujet: WAGON 1 M2.s-droits @6238799d6c : 424000–424300 derrière portes AUS ; 424100 pose un pgrst.db_pre_request sur authenticator → pose séparée, vérifier rolconfig, mesurer la latence
refs: -
reponse-a: -
le: 2026-11-11T10:11:09.313Z
---

RENDU wagon 1 — M2.s-droits (relu et rejoué par M2.chef-serveur 10:06Z)
- Branche m2/s-droits-1111, tête 6238799d6c (train 30 + 30b fusionnés par merge). Sur origin/coord/train-ecrans-5 @fddbebab1 : 0 derrière, 14 devant ; merge-tree propre ; aucun fichier existant modifié.
- 4 migrations neuves 20261111424000, 424100, 424200, 424300, toutes derrière les portes AUS e42_40, e42_42, e42_43 (app_state_c15_schalter) ; fiches dans docs/schalter/. Fautes : S-DROITS-01 (compte désactivé ou sans profil : lit et écrit encore), S-DROITS-02 (écriture REST directe sur 9 miroirs), S-PAIE-02 (un profil qui écrit sans lire peut CRÉER une clé KV absente, ex. Teamleiter sur state:azkkorrektur / azkeinstellungen / monatsabschluss). Toutes trois RETIRENT un accès en AN : décision par bascule de A, après preuve en staging.
- !!! 424100 — POSE SÉPARÉE ET PRUDENTE (ma réserve de chef) : elle installe un crochet PostgREST pour TOUTES les requêtes REST : `alter role authenticator set pgrst.db_pre_request = 'public.konto_vor_anfrage'` + notify pgrst. Le crochet est posé même interrupteur AUS (il retourne alors tout de suite, après une lecture de la ligne d'interrupteur), donc : (1) coût ajouté à CHAQUE requête REST de l'app — à mesurer en staging (latence avant / après) ; (2) AVANT la pose, vérifier qu'aucun pgrst.db_pre_request n'est déjà réglé sur authenticator en prod/staging (`select rolconfig from pg_roles where rolname = 'authenticator'`) : la migration l'ÉCRASERAIT ; dans le dépôt, aucune migration n'en pose (seulement un commentaire de 20260827140000) ; (3) toute erreur inattendue laisse passer (pas de panne générale) ; (4) retour arrière : `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';`. Si A préfère, 424000/424200/424300 peuvent partir sans 424100 (la part « RPC » de S-DROITS-01 attend alors).
- Bancs rejoués par moi sur 6238799d6c : npx vitest run src/__tests__/m2-s-droits → 20 tests, code 0. Banc .rouge P021-F6 voulu (code 1) [DIT].
- P021-F6 : PAS une migration : le serveur est cohérent (l'Einsatzleitung lit sa part avec les taux masqués) ; élargir la lecture ferait fuir les taux. Faute côté client src/supabase.js:353, rendue à A.l-supakv avec banc rouge (bus …-ytm2).
- PR-gf-c-12 : faute écran rendue à M1.c-divers1 (tranché : serveur inchangé, analogie décision 10).

