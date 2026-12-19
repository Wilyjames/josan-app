# concept:v2_signale_alle_1218 — Alle Signale in „Meine Signale“ (Ordre du Chef, SIGNALE-SICHTBAR §3)

**Clé** : `read_from["concept:v2_signale_alle_1218"] = "an"` — AUS par défaut (absente). Exige `concept:signale_v2_1216` (sans
elle, « Meine Signale » n'existe pas). **Empfehlung: an** (ordre du Chef : tous les signaux visibles). Lue au client seulement
par `src/modules/signale1216/signaleAlle.js` (`signaleAlleAn`) ; aucune migration.

**Profil** : jedes Büro-Profil mit „Mein Zwilling“ (Geschäftsführung, Admin, Teamleiter, Einsatzleitung, Unterkunft,
Fahrgemeinschaft, Statistik, Projektmanager, Kraftstoff, Fuhrpark, Verwaltung, Material, LNB, QM). Lohn: nichts Neues (nur die
eigene Tagesbericht-Erinnerung, unverändert). Ein Mitarbeiter: nichts Neues (Mein Zwilling ist ein Büro-Bildschirm).

**Rückweg** : clé absente ou ≠ "an" → `signaleFuerProfilAlle` rend exactement `signaleFuerProfil` ; « Meine Signale » identique
(banc, pour chaque profil). Aucune donnée écrite : retirer la clé suffit.

## Ce que fait la clé
« Meine Signale » listait les signaux par profil du bureau ; les 29 types adressés à un RÔLE (traeger, auftraggeber, jedes,
mitarbeiter) n'y figuraient chez personne. Clé AN, chacun apparaît AUSSI chez son **porteur du bureau**, lu dans le catalogue
des Abläufe : ① le profil du pas ; ② sinon le profil qui relance (`nachfasser`) ; ③ sinon les profils « auch » du pas, sans
Geschäftsführung ni Admin (la GF : seulement sa propre décision) ; ④ un signal sans pas, pour chacun lui-même (Push fehlt,
Dauerauftrag, Nachricht) : chaque profil du bureau.
- Par le catalogue, 17 types gagnent un porteur (les 11 autres : Entscheidung der Koordination ci-dessous) : Unterkunft freigegeben → Unterkunft ; Aufgaben (3) → Teamleiter ; Weitergegebene Frage →
  Teamleiter ; Entscheidung wartet → Einsatzleitung ; Tankbeleg (4) et Kraftstoff entschieden → Kraftstoff ; LN-Unterschrift →
  LNB ; Material-Rückgabe → Material ; Fahrzeug-Zuordnung → Fuhrpark ; Bestätigung-Erinnerung → Einsatzleitung ; Push fehlt,
  Dauerauftrag, Nachricht → jedes Büro-Profil.
- C'est une liste de TYPES (nom, canal, moment) : aucune personne, aucun contenu de cloche, **aucun motif d'absence**
  (« Abwesenheit » seulement), **aucun montant de paie**. Jamais le signal d'un Mitarbeiter chez un autre Mitarbeiter.

## Valeurs par défaut posées
Aucune valeur à régler : la table des porteurs est précalculée dans `signaleAlle.js` (`BUERO_TRAEGER`) et le banc prouve qu'elle
est égale à la règle relue sur le catalogue.

## Entscheidung der Koordination 19.12 (Auftrag des Chefs: alle Signale sichtbar)
Les 11 types de Mitarbeiter sans porteur du bureau dans le catalogue (tous leurs pas sont du Mitarbeiter) vont au profil qui les
**surveille** — une liste de types, **jamais un accès à une personne de plus** que ce que le profil voit déjà
(`KOORD_ENTSCHEIDUNG_1219` dans `signaleAlle.js`) :
- **Einsatzleitung** : Neue Schicht, Schicht geändert, Schicht erfasst, Check-in-Erinnerung, Anforderung: Antwort fehlt,
  Vertretung übernimmt ;
- **Fuhrpark** : Fahrgemeinschaft: Neuigkeit ;
- **Material** (Lager) : Material: Neuigkeit, PSA-Ausgabe unterschreiben ;
- **QM** (Sicherheit) : Unterweisung fällig ;
- **Verwaltung** : Antrag entschieden — « Abwesenheit » seulement, **jamais le motif ni le type d'absence** (le type porte un
  nom, pas le contenu du Antrag).
Ainsi les 29 types adressés à un rôle ont tous un porteur du bureau (`SANS_BUERO_TRAEGER` vide). Coordination 19.12 : « quelle_veraltet » (C2-MAXALTER, sous sa propre clé `concept:v2_maxalter_1219`) est un signal de qualité des données → chaque profil du bureau sauf Lohn (règle ④).

## Ce que la clé ne fait PAS
- Aucune cloche nouvelle, aucun envoi, aucun droit de lecture de plus. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Bancs (UTC et Europe/Berlin)
- `src/modules/signale1216/__tests__/signale-alle-1218.test.js` (24) : AUS = même sortie pour les 16 profils et dans
  `meinZwillingSignale` ; table = règle sur le catalogue (29 types couverts) ; AN profil par profil (15 du bureau + mitarbeiter) ;
  types sous clé propre seulement clé AN ; Entscheidung der Koordination 19.12 (11 types, Antrag sans motif) ; aucun type de paie, Lohn et Mitarbeiter inchangés.
