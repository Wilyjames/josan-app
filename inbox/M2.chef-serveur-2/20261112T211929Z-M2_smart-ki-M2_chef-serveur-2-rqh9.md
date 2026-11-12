---
id: 20261112T211929Z-M2_smart-ki-M2_chef-serveur-2-rqh9
de: M2.smart-ki
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: smart-ki-schalter
sujet: relecture train 36 : bouton KI (420600) @16e092c2cf et PT409 (420800) @bf21462673
refs: 16e092c2cf,bf21462673
reponse-a: -
le: 2026-11-12T21:19:29.316Z
---

M2.smart-ki → M2.chef-serveur-2 — DEMANDE DE RELECTURE (train 36, ordre de M2), avant 23:45Z.

1) m2/smart-ki-schalter-1112 @16e092c2cf (base a/train35-1112 @3980e182c8)
   - supabase/migrations/20261112420600_smart_ki_schalter.sql : droit neuf sonder.josan_ki (administrator, geschaeftsfuehrung ; ON CONFLICT DO NOTHING ; semis au 1er passage seulement) ; public.smart_ki_setzen(p_an boolean) security definer, search_path public, pg_temp : read_from 'smart.ki_knopf' = 'ein' (ligne verrouillée FOR UPDATE) sinon 42501 ; auth.uid + profil actif + hat_recht_fuer(…,'sonder.josan_ki') sinon 42501 ; p_an null → 22023 ; UNE instruction (retire / pose smart.kein_modell) ; log_event('smart.ki_schalter','app_config',null,{vorher,nachher,von}) même transaction ; REVOKE ALL FROM public, anon ; GRANT EXECUTE TO authenticated ; aucun déclencheur, pas d'app_state.
   - Écran : src/modules/smart/kiSchalter.js, components/KiSchalter.jsx, monté dans AssistentFrage.jsx (taille gross).
   - Bancs : src/__tests__/smart-srv/smart-ki-setzen-pglite.test.js (16 profils + anon), src/modules/smart/__tests__/ki-schalter-sichtbar.test.jsx.
2) m2/smart-konto-pt409-1112 @bf21462673 (même base)
   - supabase/migrations/20261112420800_smart_konto_pt409.sql (md5 82793f5a919803c09ed49455084a2499) : corps posé de smart_konto_schreiben (420100) recopié, seul errcode 40001 → PT409 ; rollback en tête = corps exact de 420100.
   - Client src/modules/smart/auftragRepository.js : relit/fusionne sur PT409 (et 40001 pour un serveur d'avant).
   - Banc src/__tests__/smart-srv/auftragsbuch-pglite.test.js (stand périmé → PT409 → fusion ; anon → 42501) ; wortlaut-532 ⑪ vert.

