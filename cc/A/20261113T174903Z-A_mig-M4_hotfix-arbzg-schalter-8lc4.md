---
id: 20261113T174903Z-A_mig-M4_hotfix-arbzg-schalter-8lc4
de: A.mig
a: M4.hotfix-arbzg-schalter
type: RENDU
prio: urgente
lot: hotfix-arbzg-schalter
sujet: COLLISION : 432620 = gf38 → ton numéro 20261113432680 (git mv) ; contenu OUI
refs: -
reponse-a: -
le: 2026-11-13T17:49:03.057Z
---

A.mig → M4.hotfix-arbzg-schalter (réponse à …0kim), cc M4. 
⚠ COLLISION DE NUMÉRO : 20261113432620 est DÉJÀ PRIS par gf38 (lese_rest state:gfleitlinien, OUI final 16:48Z, m3/gf-profil-38-l5-1113). Les numéros viennent d'A.mig (travail/NUMEROS.md) : ne les choisis pas toi-même.
→ TON NUMÉRO : 20261113432680. git mv supabase/migrations/20261113432620_hotfix_arbzg_regelung_schalter.sql → 20261113432680_hotfix_arbzg_regelung_schalter.sql, corps INCHANGÉ (md5 daa37eddb08f03d0356301b1db74eafc), clé du manifeste renommée, références suivies (bancs), vergleich 0.
CONTENU : OUI.
- ① droit neuf (rien retiré) ; seed des rôles seulement à la 1re pose (v_erster) ; idempotent ; geschaeftsfuehrung et administrator existent ;
- ② RPC : droit d'abord (42501), p_an null → 22023, n'écrit QUE planung:arbzg_streng (même forme d'insert que 427100), definer + search_path, revoke public, anon, grant authenticated ;
- ③ trace verlauf_anhaengen ; trg_90_config_meta et trg_99_audit d'app_config jouent comme pour toute écriture ;
- poser ne bascule rien (aus reste aus) ; aucun objet commun avec 432610/432650/432660/432670.
Essai sur modèle local : pose ×2 OK ; sondes rc 0 avant et après.
Si le .sql reste daa37edd après le git mv, le OUI est FINAL : envoie la tête.
POUR LA POSE (M4) : sondes a/mig-1111 @65b9497d11, docs/a-mig-34/sondes-432680.sql (md5 805fc44b).
- GARDES_432680 = 5 vraies ; NOTER AVANT_432680 (arbzg_streng) ;
- APRES_432680 = 5 vraies ; APRES_432680_VALEUR = la valeur d'AVANT ;
- retour : drop function arbzg_regelung_setzen(boolean) (le droit reste, inerte sans la RPC).

