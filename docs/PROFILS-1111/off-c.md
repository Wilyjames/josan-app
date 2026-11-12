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

## Scénarios joués (une saisie = une Kraftstoff-Anfrage d'un Mitarbeiter, téléphone 390×844, service worker actif)
Sonde : `node scripts/profils-1111/off-c-03-collisions.mjs [scénario]` (relevé `docs/PROFILS-1111/mesures/off-c-03-collisions.json`).

| scénario | geste | mesure | verdict |
|---|---|---|---|
| doppelklick | deux clics sur « Anfrage senden » | 1 demande au serveur, file vide | VERT (clientRequestId du brouillon, repository.js:559) |
| antwort-weg | le serveur écrit, la réponse est coupée, puis `online` | 1 demande, file vide, aucun « Kollision » à l'écran | VERT |
| zwei-tabs | saisie hors ligne, 2 onglets, réseau revenu dans les deux | 1 demande, file vide dans les 2 onglets | VERT (Web Locks lib/kvSperre.js + garde UEBERHOLT storage.js:1518) |
| online-mehrfach | `online` émis 5 fois | 1 demande | VERT (versandLaeuft, storage.js:1423) |
| reload-mitten | 1re écriture du rejeu retenue, F5, puis relâchée | 1 demande, file vide | VERT |
| fremd-geaendert | hors ligne pendant que le bureau change une autre demande (nouvelle version) | B arrive (1), le changement du bureau est gardé | VERT |
| retour de compte | saisie hors ligne, autre compte, retour | 0 demande, entrée garée sans sortie | ROUGE → PR-off-c-01 |
| horloge fausse | téléphone au 20.10 | createdAt = heure du téléphone | ROUGE → PR-off-c-02 |
| changement d'utilisateur, file non vide | autre compte connecté | 0 écriture sous l'autre compte (R24 tient) | VERT (mesuré dans la sonde 01) |

Joué par lecture du code (pas de sonde navigateur) :
- temps réel qui écrase une saisie au retour : le signal ne fait que relire ; `sGet` sert la valeur en file (storage.js:483, 544). Rien à signaler.
- horloge en retard et filet des changements (`aenderungenSeit`, updated_at posé par le navigateur, supabase.js:392, 548) : déjà connu et borné (S060-2, marge 10 min + tour complet toutes les 30 min, lib/versionsTout.js:23).
- « Neu laden » avec une file non vide : lib/hartNeuLaden.js ne vide que les caches `josan-cockpit-*` ; la file (localStorage / IndexedDB) reste. Hors ligne : = P100-06 = P070-01.
- ancien onglet + nouveau service worker, chunk introuvable : lib/chunkFehler.js (recharge bornée à 1/min, jamais hors ligne) ; public/sw.js garde les fichiers du build précédent (MAX_ASSETS, BUILD_ASSETS). NON joué en navigateur : il faut deux builds différents ; à jouer au passage 2 si un train touche sw.js.
- serveur : idempotence par clientRequestId (porte Kraftstoff) et CAS par `version` (supabase.js:398) ; `updated_at` n'est pas une source de vérité (posé par le client).
