# Profil off-c — hors ligne + PWA, tous profils, axe C = COLLISIONS (M2.p-off-c, passage 1)

Base : candidate du train 30 @2a8b95bc09. Branche m2/p-off-c-1111. Local seulement (build de prod, double Supabase PGlite, Chromium, réseau bloqué hors 127.0.0.1, TZ=UTC). Données inventées, aucun nom.

## Outil
- `scripts/profils-1111/off-c-build.mjs` — build de prod hors dépôt (`/tmp/josan-offc-dist`) branché sur le double.
- `scripts/profils-1111/off-c-boot.mjs` — serveur statique + double Supabase ; plusieurs contextes (utilisateurs) et pages (onglets) sur UNE base ; compte des écritures (`w.schreiben`) ; porte `w.tor(req)` : `weiter` | `abbruch` (rien n'arrive) | `nach_abbruch` (le serveur écrit, la réponse est coupée) | promesse (retenir).
- `scripts/profils-1111/off-c-gestes.mjs` — couper/rendre le réseau d'un contexte, saisie Kraftstoff-Anfrage, lecture de la file, demandes au serveur.

## Fautes
| n° | prio | fichier:ligne | mesure | banc | routée | message |
|---|---|---|---|---|---|---|
| PR-off-c-01 | haute | src/lib/storage.js:1029 ; src/components/OfflineLeiste.jsx:295 | 0 écriture pour 1 saisie hors ligne après retour du compte ; entrée garée `konto_rueckkehr`, aucune sortie à l'écran Mitarbeiter | `src/__tests__/profils-1111/off-c-01-retour-compte-file-sans-sortie.rouge.test.js` ; `node scripts/profils-1111/off-c-01-retour-compte.rouge.mjs` | A.l-storage | 20261111T041746Z-M2_p-off-c-A_l-storage-a6ff (double 20261111T041756Z-M2_p-off-c-M2_chef-profils-b-5t1e) |
| PR-off-c-02 | normale | porte serveur `app_state_eigen_schreiben_eintrag` (state:fuelreq) ; src/modules/kraftstoff/logic.js:1301, 1203 | createdAt = horloge du téléphone (écart 31 516 min), demande neuve pas en tête | `node scripts/profils-1111/off-c-02-horloge-fausse.rouge.mjs` | M2.chef-serveur | 20261111T041759Z-M2_p-off-c-M2_chef-serveur-y1ge (double 20261111T041802Z-M2_p-off-c-M2_chef-profils-b-kfg1) |

## Scénarios joués
(voir section « Collisions » plus bas, complétée au fil du passage)
