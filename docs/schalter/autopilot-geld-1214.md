# autopilot:geld_1214 — Geld-Autopilot (hors paie)

- Clé : `app_config.read_from["autopilot:geld_1214"] = "an"`. N'agit que si la clé maîtresse `zwilling:autopilot_1214` est aussi « an ». L'une ou l'autre AUS = l'app d'aujourd'hui, bit pour bit.
- Migrations : `20261214160000_geld_autopilot_lexoffice.sql` (lot 1) et `20261214160100_geld_autopilot_lot2.sql` (lot 2) ; inverses dans `supabase/rollback/` (aucun effacement).
- Lot 1 : un Tankbeleg en « Wartet auf Freigabe » (Lexoffice) est libéré seul quand le délai d'Einspruch du Netz (`einspruch_stunden`, 24 Std.) est passé sans Einspruch, sans « prüfen »-Grund, et — si `kraftstoff:lexoffice_schon_da_1208` est allumée — après une vérification d'avance sans trouvaille. Plafond 25 par passage, trace « automatisch » dans `geld_autopilot_verlauf`, une cloche par jour au profil Kraftstoff.
- Einspruch : `geld_lexoffice_einspruch_setzen(beleg, teil, aufheben)` (Kraftstoff-Manager, GF, Admin), seulement tant que l'unité attend.
- Carte : `geld_autopilot_heute()` → `heute_automatisch`, `wartet_auf_dich`, `demnaechst` (nombres seulement).
- Paie : rien lu, rien changé.
- Lot 2 (serveur) : job `geld-lexoffice-auto-abgleich` (1×/jour, 04:52 UTC) — le « Mit Lexoffice abgleichen » sans clic (lecture seule chez Lexware, même verrou de 2 min, même fonction Edge) ; nécessaire au lot 1 quand `kraftstoff:lexoffice_schon_da_1208` est allumée.
- Lot 2 (écran) : à l'ouverture de l'écran par un profil qui a le droit, le Vorschlag est pris seul par la porte d'hier (même droit, même mois clos, même Verlauf) : Zuordnung Tankbeleg → Baustelle (Schicht-Baustelle), Leistungszeitraum lu sur la Rechnung, Kosten-Zuordnung (jamais un coût de catégorie Lohn), archivage des semaines closes. `geld_autopilot_vormerken` / `geld_autopilot_erledigt` réservent chaque unité au serveur : une fois, jamais deux navigateurs, jamais après une rücknahme humaine ; trace « automatisch » au Verlauf (raison fixée par le serveur). Limite : cela tourne quand l'écran est ouvert, pas la nuit (le Vorschlag n'existe que dans l'écran).
- Reste humain : choisir à la main, aufheben, Kosten ablehnen / manuell, changer ou défaire un Leistungszeitraum (motif), tout ce qui touche la paie.
- Bancs : `src/__tests__/auto-geld-1214/geld-autopilot-lexoffice-pglite.test.js`, `geld-autopilot-lot2-pglite.test.js`, `geld-autopilot-lauf.test.jsx`, `geld-autopilot-karte.test.jsx`.
