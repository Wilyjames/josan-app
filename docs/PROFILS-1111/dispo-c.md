# PROFIL Einsatzleitung / Dispo · axe C = COLLISIONS (M2.p-dispo-c)

Joué EN LOCAL seulement, sur la candidate du train 30 (`origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09) :
build de prod (`vite build`, staging factice `https://bank.supabase.co`, `VITE_MA_SCHLANK=aus`), monde de banc PGlite
(`scripts/r33/boot-bank/welt.mjs`, toutes les migrations + seed, `TZ=UTC`), Supabase doublé (`pgrest.mjs`),
Chromium Playwright, réseau coupé hors 127.0.0.1 (requêtes étrangères comptées : 0).

## Le pilote (`scripts/profils-1111/dispo-c-lib.mjs`)
- Comptes : `p-rolle-einsatzleiter@bank.test` (Disponent A), un SECOND Einsatzleiter ajouté au monde par le pilote
  (Disponent B, inventé), `p-rolle-mitarbeiter@bank.test` (Mitarbeiter, téléphone 390×844).
- Plusieurs contextes Playwright sur LA MÊME base ; deux pages d'un même contexte = deux onglets du même compte.
- Relais temps réel : après chaque écriture, les lignes changées de `app_state_signal` et des tables de
  `src/data/realtimeTabellenKarte.js` sont annoncées en `postgres_changes` à tous les sockets joints
  (le pilote des parcours laissait le temps réel muet).
- Portes sur les requêtes : `vor` (retenue avant le serveur), `nach` (le serveur a écrit, la réponse attend),
  `verlust` (le serveur a écrit, la réponse est perdue : le client croit à une panne).
- Après chaque scénario : lignes comptées en base hors RLS (tables, `app_state.version`, `updated_at`).

## Écran × scénario × résultat
(en cours — les cinq groupes d'écrans sont joués en parallèle : plan, zeit, antrag, objekt, komm ; ce tableau se remplit à chaque push)

| groupe | écrans | état |
|---|---|---|
| plan | Wochenplan / Einsatzsteuerung : planifier, déplacer, publier, stornieren, tauschen ; démarrage simultané | en cours |
| zeit | Bestätigungen, Durchführung (Ist-Zeiten), Zeitbefund ; Dispo + Mitarbeiter sur la même Schicht | en cours |
| antrag | Anträge (décision), Abwesenheiten, Entscheidungen, Aufgaben, Notation, cloche | en cours |
| objekt | Projekte/Baustellen, Fuhrpark, Fahrgemeinschaft, Unterkunft, Material | en cours |
| komm | Team / Chat, Schwarzes Brett, WhatsApp, Koordination | en cours |
