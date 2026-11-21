# M8.projektierung — circuits (nuit 20→21.11) — mis à jour 2026-11-21T00:25:51Z

| module | circuit | état |
|---|---|---|
| unterkunft | Belegung (belegen / ✎ / Auszug / retour / entfernen / tagSetzen) → cloche `uk-belegt` du Mitarbeiter | défaut (dates ISO dans la cloche) → lot `m8/nuit-uk-glocke-datum-1121` @b7d5f36118 |
| unterkunft | Freigabe au plan → « Unterkunft suchen » (manager) + « Unterkunft freigegeben » (Mitarbeiter) | défaut (dates ISO) → même lot |
| unterkunft | ce que lit le Mitarbeiter (MEINE UNTERKUNFT, carte de Schicht, « kommend ») : droits | vérifié sain — projection serveur `app_state_ma_unterkunft_sicht` : seulement ses maisons (id, name, adresse, kontakt, baustelle) et SES séjours ; aucun colocataire, aucun montant |
| unterkunft | « Problem melden » du Mitarbeiter → cloches Disposition → in Bearbeitung / erledigt → cloche du Mitarbeiter | vérifié sain (lecture ; garde de vue empruntée, anti-doublon, réponse obligatoire) |
| unterkunft | Bedarf / Leerstand (cloches `uk-bedarf`, `uk-leerstand`), Belegung-Woche, Buchhaltung, Entscheidung | pas encore lu |
| unterkunft | panneau legacy `MaUnterkunftPanel` (App.jsx:20169) : « 📆 2026-… → … » en ISO | non corrigé (App.jsx, fichier unique ; la maquette de profil affiche déjà TT.MM.JJJJ) — à signaler |
| projektierung | Abgleich der Besetzung → cloche Einsatzleitung (`projektierung:*`, 5 Erinnerungen + Besetzung), Kasten SiPla, « Plan senden » | vérifié sain (lecture : cloches à id calculé, raeumeAuf par préfixe, garde « source non lue », registre des titres null ≠ []) ; base : src/modules/projektierung 96 fichiers → 0 |
| projektierung | Übernahme in den Wochenplan (champs vides seulement), Schichten-Serie, Besetzung-Vorschlag (postes ouverts, jamais un nom) | vérifié sain (lecture : écriture par updateWeek, droit schreiben.plan, trace au Verlauf, aucun nom posé hors du Wochenplan) |
| projektierung | neue Fassung, Heute zu tun, dossier (zur Prüfung → geprüft), PDF, FA Abschnitt 1 | pas encore lu (interne au bureau, aucun bout chez le travailleur) |
| projekte | Nachtrag : erfasst → Prüfung → eingereicht (cloche GF + Statistiker) → genehmigt/abgelehnt (cloche Projektmanager, « abrechenbar » LN) → abgerechnet / storniert | défaut (les cloches ne s'éteignaient jamais) → lot `m8/nuit-nachtrag-glocken-1121` @5c52a5b983 |
| projekte | pastille et facette Projekt/Los du Wochenplan (einsatzProjekt.js) | vérifié sain (lecture ; affichage seul, « mehrdeutig » ne devine pas) |
| projekte | Machbarkeit (cloche `mb-ann` au Teamleiter, retirée au verwerfen) | vérifié sain (lecture) |
| projekte | Akte, LV/Lose, Tracker, Kontrolle, QM-Freigabe | pas encore lu |
| kennzahlenSchirm | « Lebendiges Unternehmen » (GF/Admin, lecture seule) | vérifié sain (istAdmin ; une source non lue = « — » ; matrice des responsabilités sans magasin = « nicht benannt », voulu) |
| cockpitMetier | tuiles Lohn / Verwaltung / LN / Material | vérifié sain (mêmes comptes que la pastille du menu, null ≠ 0, aucun montant) |
| statistik | chiffres ← circuits, droits par profil | pas encore lu (base : 264 fichiers projekte+statistik+cockpit+kennzahlen+demo → 0) |
| demo | — | pas encore lu |
| vues GF | lecture | pas encore lu |
