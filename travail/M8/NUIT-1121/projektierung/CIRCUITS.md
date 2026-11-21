# M8.projektierung — circuits (nuit 20→21.11) — mis à jour 2026-11-21T00:52:36Z

| module | circuit | état |
|---|---|---|
| unterkunft | Belegung (belegen / ✎ / Auszug / retour / entfernen / tagSetzen) → cloche `uk-belegt` du Mitarbeiter | défaut (dates ISO dans la cloche) → lot `m8/nuit-uk-glocke-datum-1121` @b7d5f36118 |
| unterkunft | Freigabe au plan → « Unterkunft suchen » (manager) + « Unterkunft freigegeben » (Mitarbeiter) | défaut (dates ISO) → même lot |
| unterkunft | ce que lit le Mitarbeiter (MEINE UNTERKUNFT, carte de Schicht, « kommend ») : droits | vérifié sain — projection serveur `app_state_ma_unterkunft_sicht` : seulement ses maisons (id, name, adresse, kontakt, baustelle) et SES séjours ; aucun colocataire, aucun montant |
| unterkunft | « Problem melden » du Mitarbeiter → cloches Disposition → in Bearbeitung / erledigt → cloche du Mitarbeiter | vérifié sain (lecture ; garde de vue empruntée, anti-doublon, réponse obligatoire) |
| unterkunft | banc `uk11-austritt-monat-geschlossen` rouge à partir du 01.12 | BANC (horloge non figée ; l'app est juste) → lot `m8/nuit-banc-uk11-1121` @90f75688be |
| unterkunft | Bedarf / Leerstand (cloches `uk-bedarf`, `uk-leerstand`), Belegung-Woche, Buchhaltung, Entscheidung | pas encore lu |
| unterkunft | panneau legacy `MaUnterkunftPanel` (App.jsx:20169) : « 📆 2026-… → … » en ISO | défaut → lot `m8/nuit-uk-datum-reste-1121` @6ac87f8270 (App.jsx l.20167, 1+/1− ; + cloche « Belegung ohne Mitarbeiter-Konto ») |
| projektierung | Abgleich der Besetzung → cloche Einsatzleitung (`projektierung:*`, 5 Erinnerungen + Besetzung), Kasten SiPla, « Plan senden » | vérifié sain (lecture : cloches à id calculé, raeumeAuf par préfixe, garde « source non lue », registre des titres null ≠ []) ; base : src/modules/projektierung 96 fichiers → 0 |
| projektierung | Übernahme in den Wochenplan (champs vides seulement), Schichten-Serie, Besetzung-Vorschlag (postes ouverts, jamais un nom) | vérifié sain (lecture : écriture par updateWeek, droit schreiben.plan, trace au Verlauf, aucun nom posé hors du Wochenplan) |
| projektierung | neue Fassung, Heute zu tun, dossier (zur Prüfung → geprüft), PDF, FA Abschnitt 1 | pas encore lu (interne au bureau, aucun bout chez le travailleur) |
| projekte | Nachtrag : erfasst → Prüfung → eingereicht (cloche GF + Statistiker) → genehmigt/abgelehnt (cloche Projektmanager, « abrechenbar » LN) → abgerechnet / storniert | défaut (les cloches ne s'éteignaient jamais) → lot `m8/nuit-nachtrag-glocken-1121` @ce2bd3c01a (complément hors ligne) |
| projekte | pastille et facette Projekt/Los du Wochenplan (einsatzProjekt.js) | vérifié sain (lecture ; affichage seul, « mehrdeutig » ne devine pas) |
| projekte | Machbarkeit (cloche `mb-ann` au Teamleiter, retirée au verwerfen) | vérifié sain (lecture) |
| projekte | Akte, LV/Lose, Tracker, Kontrolle, QM-Freigabe | pas encore lu |
| kennzahlenSchirm | « Lebendiges Unternehmen » (GF/Admin, lecture seule) | vérifié sain (istAdmin ; une source non lue = « — » ; matrice des responsabilités sans magasin = « nicht benannt », voulu) |
| cockpitMetier | tuiles Lohn / Verwaltung / LN / Material | vérifié sain (mêmes comptes que la pastille du menu, null ≠ 0, aucun montant) |
| statistik | chiffres ← circuits, droits par profil | pas encore lu (base : 264 fichiers projekte+statistik+cockpit+kennzahlen+demo → 0) |
| demo | — | pas encore lu |
| vues GF | lecture | pas encore lu |

## Point d'arrêt (RECYCLE) — pour la fenêtre suivante
Rendus : uk-glocke-datum @b7d5f36118 · nachtrag-glocken @ce2bd3c01a · uk-datum-reste @6ac87f8270 (tous sur la base 5e218490a6 ; lots NEUFS : base 3858760959).
À faire, dans l'ordre :
1. DEMANDE de F3 `uk11-date` (message 20261121T003229Z-…-pqdt), NON traitée : `src/modules/unterkunft/__tests__/uk11-austritt-monat-geschlossen.test.js` rougit à partir du 01.12 (l.30 ferme « 2026-12 », l.46/57/91). Trancher : date du banc, ou défaut d'app (Austritt dans un mois fermé quand ce mois devient le mois courant ; clé `unterkunft:austritt_monat_zu` = an en prod). Piste : `repository.js` autour de la l.912-951 (`ende = clean(stichtag) || heuteIso()`), `monatsTore.js`.
2. Unterkunft, pas encore lu : Bedarf / Leerstand (glocken.js lu : sain à la lecture, pas joué), `UnterkunftWaechter.jsx`, kwBelegung, Buchhaltung, Entscheidung, tankgeld.
3. Restes ISO des cloches Disposition, non pris (aucune lue par un travailleur) : unterkunft/repository.js l.1140, 1225, 1432, 1491, 1676, 1702 ; statistik/befunde.js:299.
4. Statistik (chiffres ← circuits, droits ; Lohn en lecture seule, tout changement = DEMANDE pour M3), demo, vues GF : pas encore lus. Projekte : Akte, LV/Lose, Tracker, Kontrolle, QM-Freigabe : pas encore lus. Projektierung : neue Fassung, Heute zu tun, dossier/PDF : pas encore lus.
Bases mesurées vertes (TZ=Europe/Berlin, --maxWorkers=2) : unterkunft 172 fichiers · projektierung 96 · projekte+statistik+cockpitMetier+kennzahlenSchirm+demo 264.
Notes : la lecture SQL passe par une DEMANDE « MESURE … » à M8 ; les cartes read_from sont dans travail/M8/NUIT-1121/cartes/ (toutes les clés de mes modules sont an en prod) ; `outils/bus.mjs ecrire` échoue si le clone du bus a un fichier modifié non commité (commiter CIRCUITS.md par son chemin AVANT).
