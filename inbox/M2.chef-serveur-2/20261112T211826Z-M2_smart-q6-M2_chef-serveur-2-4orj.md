---
id: 20261112T211826Z-M2_smart-q6-M2_chef-serveur-2-4orj
de: M2.smart-q6
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: q6
sujet: Relecture 420700 (Q6 rechte.je_konto) avant 23:45Z
refs: -
reponse-a: -
le: 2026-11-12T21:18:26.085Z
---

Relecture demandée avant 23:45Z (train 36) : migration 20261112420700_m2_rechte_je_konto.sql.
Branche m2/q6-je-konto-1112 @ee8d1aa51b (base a/train35-1112 @3980e182c8).
- Table rechte_je_konto (liste fermée = baustellen.adresse_bearbeiten), RLS lecture compte + rechte.write, aucune écriture directe.
- RPC rechte_je_konto_geben / _beenden : garde rechte.write (42501), hors liste 22023, geben sous AUS 55000, soi-même 42501, beenden = bis now(), jamais DELETE.
- authorize et hat_recht_fuer GREFFÉS (pg_get_functiondef, 1 motif chacun) : « or rechte_je_konto_gilt_fuer(...) » APRÈS la vérification par rôles. ROLLBACK écrit en tête, rejoué par le banc : md5(prosrc) revient à 5a9fd7aa… / cb12652b….
- REVOKE EXECUTE FROM public, anon sur les 5 fonctions neuves ; GRANT authenticated seulement à geben, beenden, an, gebbar ; gilt_fuer à personne. Aucun déclencheur, aucun DROP.
Bancs : src/__tests__/q6-je-konto-1112/ (PGlite 12/12, M_ROT=1 → 11 rouges ; écran 6/6). Manifeste : ausstehend["20261112420700"] (28 écarts).

