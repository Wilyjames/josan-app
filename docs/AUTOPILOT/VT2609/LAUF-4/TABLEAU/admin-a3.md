# admin-a3 — A3 (compte supprimé, repli JWT) et m-2 (notify zurueckziehen)

- Base : bed9473e4 (k3/deploy-t24d). Fichiers : migration 20261107135200 ; supabase/functions/notify/index.ts ; src/__tests__/audit-droits/ (a3 repris de coord/audit-droits, m2 nouveau).
- A3 : table system konto_geloescht (uuid + heure), remplie par trg_97_konto_geloescht (AFTER DELETE ON profiles, ENABLE ALWAYS) ; aktuelle_rollen() (greffe pg_get_functiondef) rend '{}' quand rollen_von est NULL ET que l'uid est tracé comme supprimé. Décision : pas « uid sans profil → '{}' » tout court, qui cassait 48 tests de 13 bancs jouant sub + user_role sans profil.
- m-2 : notify zurueckziehen borne aussi un profil Dispo SANS droit (rollen_von(uid) + role_permissions, comme app_state_ma_sitzung). Toute erreur = borné.
- Bancs : a3 rouge → vert ; m2 rouge → vert ; push-kette-notify-tor vert ; mutants 7/7 ; droits-fuites (arbre ce17d6730 + lot + 140300) 221/221.

État 2026-11-07 : RENDU chez C.aud-droits (copie A).
