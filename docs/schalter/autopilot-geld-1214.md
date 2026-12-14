# autopilot:geld_1214 — Geld-Autopilot (hors paie)

- Clé : `app_config.read_from["autopilot:geld_1214"] = "an"`. N'agit que si la clé maîtresse `zwilling:autopilot_1214` est aussi « an ». L'une ou l'autre AUS = l'app d'aujourd'hui, bit pour bit.
- Migration : `20261214160000_geld_autopilot_lexoffice.sql` ; inverse `supabase/rollback/20261214160000_geld_autopilot_lexoffice_inverse.sql` (aucun effacement).
- Lot 1 : un Tankbeleg en « Wartet auf Freigabe » (Lexoffice) est libéré seul quand le délai d'Einspruch du Netz (`einspruch_stunden`, 24 Std.) est passé sans Einspruch, sans « prüfen »-Grund, et — si `kraftstoff:lexoffice_schon_da_1208` est allumée — après une vérification d'avance sans trouvaille. Plafond 25 par passage, trace « automatisch » dans `geld_autopilot_verlauf`, une cloche par jour au profil Kraftstoff.
- Einspruch : `geld_lexoffice_einspruch_setzen(beleg, teil, aufheben)` (Kraftstoff-Manager, GF, Admin), seulement tant que l'unité attend.
- Carte : `geld_autopilot_heute()` → `heute_automatisch`, `wartet_auf_dich`, `demnaechst` (nombres seulement).
- Paie : rien lu, rien changé.
- Banc : `src/__tests__/auto-geld-1214/geld-autopilot-lexoffice-pglite.test.js`.
