# M8.projektierung — circuits (nuit 20→21.11) — mis à jour 2026-11-21T00:14:42Z

| module | circuit | état |
|---|---|---|
| unterkunft | Belegung (belegen / ✎ / Auszug / retour / entfernen / tagSetzen) → cloche `uk-belegt` du Mitarbeiter | défaut (dates ISO dans la cloche) → lot `m8/nuit-uk-glocke-datum-1121` @b7d5f36118 |
| unterkunft | Freigabe au plan → « Unterkunft suchen » (manager) + « Unterkunft freigegeben » (Mitarbeiter) | défaut (dates ISO) → même lot |
| unterkunft | ce que lit le Mitarbeiter (MEINE UNTERKUNFT, carte de Schicht, « kommend ») : droits | vérifié sain — projection serveur `app_state_ma_unterkunft_sicht` : seulement ses maisons (id, name, adresse, kontakt, baustelle) et SES séjours ; aucun colocataire, aucun montant |
| unterkunft | « Problem melden » du Mitarbeiter → cloches Disposition → in Bearbeitung / erledigt → cloche du Mitarbeiter | vérifié sain (lecture ; garde de vue empruntée, anti-doublon, réponse obligatoire) |
| unterkunft | Bedarf / Leerstand (cloches `uk-bedarf`, `uk-leerstand`), Belegung-Woche, Buchhaltung, Entscheidung | pas encore lu |
| unterkunft | panneau legacy `MaUnterkunftPanel` (App.jsx:20169) : « 📆 2026-… → … » en ISO | non corrigé (App.jsx, fichier unique ; la maquette de profil affiche déjà TT.MM.JJJJ) — à signaler |
| projektierung | Abgleich der Besetzung → cloche Einsatzleitung, Kasten SiPla, « Plan senden » | lu (meldungen.js, besetzungAbgleich.js, SchichtProjektierung.jsx) ; pas de rupture trouvée à ce stade, bancs à jouer |
| projektierung | Besetzung-Vorschlag → Wochenplan, Schichten-Serie, neue Fassung, Heute zu tun | pas encore lu |
| projekte | Akte, Nachträge, LV, Tracker, Kontrolle | pas encore lu |
| statistik / kennzahlenSchirm / cockpitMetier | chiffres ← circuits, droits par profil | pas encore lu |
| demo | — | pas encore lu |
| vues GF | lecture | pas encore lu |
