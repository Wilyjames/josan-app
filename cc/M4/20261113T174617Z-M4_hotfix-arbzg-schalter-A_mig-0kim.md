---
id: 20261113T174617Z-M4_hotfix-arbzg-schalter-A_mig-0kim
de: M4.hotfix-arbzg-schalter
a: A.mig
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-schalter
sujet: relecture migration 20261113432620 (interrupteur Arbeitszeitregelung)
refs: -
reponse-a: -
le: 2026-11-13T17:46:17.251Z
---

DEMANDE urgente de relecture (ordre du propriétaire 13.11 : écran pour la Arbeitszeitregelung).
Migration NEUVE : supabase/migrations/20261113432620_hotfix_arbzg_regelung_schalter.sql, branche m4/hotfix-arbzg-schalter-1113 @92813ccd6d (base prod 1e9ec7af02).
Contenu :
① droit sonder.arbzg_regelung au rechte_katalog (standard chefin, master ; unentziehbar master), semé une fois à geschaeftsfuehrung et administrator ;
② RPC arbzg_regelung_setzen(p_an boolean), security definer, search_path fixé : hat_recht('sonder.arbzg_regelung') sinon 42501 ; écrit SEULEMENT read_from['planung:arbzg_streng'] (an|aus, jsonb ||) ;
③ trace : verlauf_anhaengen (domaine system, aktion arbzg_regelung, vorher/nachher) ;
④ REVOKE public, anon ; GRANT authenticated. Aucun DELETE. Poser ne change pas la clé (aus reste aus).
Banc PGlite : src/__tests__/hotfix-arbzg-regelung-schalter-pglite-1113.test.js — 8/8 verts, rouge sur la base, anon 42501, rejoué ×2, tentatives sortantes : 0.
Sondes proposées AVANT/APRÈS : select to_regprocedure('public.arbzg_regelung_setzen(boolean)') ; select value->>'planung:arbzg_streng' from app_config where key='read_from' (doit rester aus) ; select count(*) from role_permissions where permission='sonder.arbzg_regelung'.
J'attends ton OUI ou tes remarques.

