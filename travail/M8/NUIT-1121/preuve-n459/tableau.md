# Preuve n°459 — read_from["abwesenheit:waechter_nicht_beim_lesen_1121"] (tête 3208db2310)

Vraie coque `<App>` (DEMO, en mémoire), profils simulés, clé posée en mémoire. Compteurs (no-op) sur `notificationsRepository.sendeAlle` / `raeumeAuf`, filtrés sur `au-fehlt:`. Monde : 3 Krank genehmigt sans AU (4 / 8 / 17 jours → étages 3 / 7 / 14 ; 5 ids attendus). Horloge 23.11.2026 10:00 Berlin, mesure à 9 s puis après +16 min (au-delà du Nachlauf 15 min).

| Profil (drole) | Écran | AUS sendeAlle / raeumeAuf | AN sendeAlle / raeumeAuf | AN +16 min | Attendu AN | Verdict |
|---|---|---|---|---|---|---|
| admin (master) | Accueil (/lage) @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| admin (master) | Verwaltung › Stammdaten @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| admin (master) | Wochenplan @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| admin (master) | Abwesenheiten @1280 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | 1 / 1 | 1 / 1 | conforme |
| admin (master) | Abwesenheiten @390 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | — | 1 / 1 | conforme |
| gf (chefin) | Accueil (/lage) @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| gf (chefin) | Verwaltung › Stammdaten @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| gf (chefin) | Wochenplan @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| gf (chefin) | Abwesenheiten @1280 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | 1 / 1 | 1 / 1 | conforme |
| gf (chefin) | Abwesenheiten @390 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | — | 1 / 1 | conforme |
| dispo (einsatzleiter) | Accueil (/lage) @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| dispo (einsatzleiter) | Verwaltung › Stammdaten @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| dispo (einsatzleiter) | Wochenplan @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| dispo (einsatzleiter) | Abwesenheiten @1280 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | 1 / 1 | 1 / 1 | conforme |
| dispo (einsatzleiter) | Abwesenheiten @390 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | — | 1 / 1 | conforme |
| teamleiter (teamleiter) | Accueil (/lage) @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| teamleiter (teamleiter) | Verwaltung › Stammdaten @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| teamleiter (teamleiter) | Wochenplan @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| teamleiter (teamleiter) | Abwesenheiten @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| teamleiter (teamleiter) | Abwesenheiten @390 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | — | 0 / 0 | conforme |
| verwaltung (verwaltung) | Accueil (/lage) @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| verwaltung (verwaltung) | Verwaltung › Stammdaten @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| verwaltung (verwaltung) | Wochenplan @1280 | 1 / 1 (5 ids) | 0 / 0 (0 ids) | 0 / 0 | 0 / 0 | conforme |
| verwaltung (verwaltung) | Abwesenheiten @1280 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | 1 / 1 | 1 / 1 | conforme |
| verwaltung (verwaltung) | Abwesenheiten @390 | 1 / 1 (5 ids) | 1 / 1 (5 ids) | — | 1 / 1 | conforme |

fremd (hôte ≠ localhost, bloqué) = 6 — tous vers ['127.0.0.1:9/functions/v1'] (boucle locale, port 9, URL Supabase factice du serveur Vite du banc) ; fremd externe = 0. WebSockets : ['localhost:5193', '127.0.0.1:9'] (127.0.0.1:9 échoue, ERR_UNSAFE_PORT).
Erreurs de page (pageerror) : 0 sur 50 cas. Console error (hors WebSocket) : 6 cas, tous `Failed to load resource: net::ERR_FAILED` sur /stamm (admin, gf, verwaltung) = la requête functions/v1 avortée.

