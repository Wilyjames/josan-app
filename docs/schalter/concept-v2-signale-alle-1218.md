# concept:v2_signale_alle_1218 — Alle Signale in „Meine Signale“ (Ordre du Chef, SIGNALE-SICHTBAR §3)

**Clé** : `read_from["concept:v2_signale_alle_1218"] = "an"` — AUS par défaut (absente). Exige `concept:signale_v2_1216` (sans
elle, « Meine Signale » n'existe pas). **Empfehlung: an** (décision du Chef : tous les signaux visibles). Lue au client seulement
par `src/modules/signale1216/signaleAlle.js` (`signaleAlleAn`) ; aucune migration.

**Profil** : jedes Büro-Profil mit „Mein Zwilling“ (Geschäftsführung, Admin, Teamleiter, Einsatzleitung, Unterkunft,
Fahrgemeinschaft, Statistik, Projektmanager, Kraftstoff, Fuhrpark, Verwaltung, Material, LNB, QM). Lohn: nichts Neues (nur die
eigene Tagesbericht-Erinnerung, unverändert). Ein Mitarbeiter: nichts Neues (Mein Zwilling ist ein Büro-Bildschirm).

**Rückweg** : clé absente ou ≠ "an" → `signaleFuerProfilAlle` rend exactement `signaleFuerProfil` ; « Meine Signale » identique
(banc, pour chaque profil). Aucune donnée écrite : retirer la clé suffit.

## Ce que fait la clé
« Meine Signale » listait les signaux par profil du bureau ; les 28 types adressés à un RÔLE (traeger, auftraggeber, jedes,
mitarbeiter) n'y figuraient chez personne. Clé AN, chacun apparaît AUSSI chez son **porteur du bureau**, lu dans le catalogue
des Abläufe : ① le profil du pas ; ② sinon le profil qui relance (`nachfasser`) ; ③ sinon les profils « auch » du pas, sans
Geschäftsführung ni Admin (la GF : seulement sa propre décision) ; ④ un signal sans pas, pour chacun lui-même (Push fehlt,
Dauerauftrag, Nachricht) : chaque profil du bureau.
- 17 types gagnent un porteur : Unterkunft freigegeben → Unterkunft ; Aufgaben (3) → Teamleiter ; Weitergegebene Frage →
  Teamleiter ; Entscheidung wartet → Einsatzleitung ; Tankbeleg (4) et Kraftstoff entschieden → Kraftstoff ; LN-Unterschrift →
  LNB ; Material-Rückgabe → Material ; Fahrzeug-Zuordnung → Fuhrpark ; Bestätigung-Erinnerung → Einsatzleitung ; Push fehlt,
  Dauerauftrag, Nachricht → jedes Büro-Profil.
- C'est une liste de TYPES (nom, canal, moment) : aucune personne, aucun contenu de cloche, **aucun motif d'absence**
  (« Abwesenheit » seulement), **aucun montant de paie**. Jamais le signal d'un Mitarbeiter chez un autre Mitarbeiter.

## Valeurs par défaut posées
Aucune valeur à régler : la table des porteurs est précalculée dans `signaleAlle.js` (`BUERO_TRAEGER`) et le banc prouve qu'elle
est égale à la règle relue sur le catalogue.

## Ce que la clé ne fait PAS
- 11 types de Mitarbeiter n'ont **aucun porteur du bureau dans le catalogue** (tous leurs pas sont du Mitarbeiter) : Neue
  Schicht, Schicht geändert, Schicht erfasst, Check-in, Fahrgemeinschaft-Info, Anforderung, Unterweisung, PSA-Ausgabe, Antrag
  entschieden, Material-Info, Vertretung übernimmt. Ils restent hors de « Meine Signale » (`SANS_BUERO_TRAEGER`) : **à décider**
  (quel profil du bureau les porte ?), pas deviné ici.
- Aucune cloche nouvelle, aucun envoi. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
- `src/modules/signale1216/__tests__/signale-alle-1218.test.js` (22) : AUS = même sortie pour les 16 profils et dans
  `meinZwillingSignale` ; table = règle sur le catalogue (28 types couverts) ; AN profil par profil (15 du bureau + mitarbeiter) ;
  types sous clé propre seulement clé AN ; aucun type de paie, Lohn et Mitarbeiter inchangés.
