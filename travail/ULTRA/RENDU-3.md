# RENDU-3 ULTRA — uploads branchés au Zwilling — 14.12.2026

Statut : **commencé**.
- RENDU-2 : déjà terminé et poussé (1ef892b51c) ; rien à y reprendre.
- Étape 1 : relevé poussé dans travail/ULTRA/UPLOADS-1214.md.
- Étape 2 : branche `ultra/uploads-zwilling-1214` depuis dfa3a8d662 — en cours.

## Avancement (poussé au fil)
- `ultra/uploads-zwilling-1214` @ 7bc2d4dc79 : migration 20261214180000 + inverse + banc pglite.
  - Branchés : TÜV-Bericht du Fahrzeug-Postfach → fait « Neues TÜV-Datum eintragen » (ligne 5419ac8929, Fuhrpark), fermé quand tuevBis change.
  - Branchés : Nachweis déposé par le MA → fait « Nachweis eingereicht — prüfen und übernehmen » (ligne 79d494a15d, Verwaltung), fermé à l'Übernahme.
  - Banc : rouge 7/9 sans migration, vert 9/9 avec, en UTC et en Europe/Berlin.
- En cours : obligations de la migration (vertretung-pglite, ETAT-CIBLE, fiche), bancs-gardes, build.
- `ultra/uploads-zwilling-1214` @ 4ff83cce13 : ETAT-CIBLE (clé zwilling:uploads_verbunden_1214), fiche docs/schalter/zwilling-uploads-verbunden-1214.md, vertretung-pglite connaît la migration (24/24 UTC + Berlin).
- `ultra/uploads-zwilling-1214` @ c1bd908079 : LN déposé depuis le Plan du MA (MaPlan.jsx upLn) → Glocke `ln_eingereicht` (Draht R03 → ln_anforderung#3) + fermeture de l'Anforderung, par les portes EXISTANTES (`meldeEingereicht` exportée telle quelle, `lnAnforderungSchliessen`). Banc client rouge (module absent) → vert 4/4.
- En cours : bancs voisins (143 fichiers qui citent MaPlan / ln/repository / zwillingZustand), puis build.
- Correction (précision de la propriétaire) : le Führerschein n'est PAS déposé en fichier, et ce n'est pas un manque.
  - L'app garde sa date d'expiration `gueltigBis` (fuhrpark/repository.js:1110-1131, `fuehrerscheinSetzen`).
  - Cette date alimente déjà `fuehrerscheinLaeuftAb` (fuhrpark/hooks.js:150-155, lib/vorschau/fuhrpark.js), donc la règle Kompass **fuehrerschein_laeuft_ab**.
  - Elle propose aussi la Kette **erneuerung_fuehrerschein** (lib/ketten/erneuerung.js:117).
  - Une nouvelle date saisie ferme le fait à la mesure suivante.
  - → classé **déjà branché (par la date)**. Rien à construire.
