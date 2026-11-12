# PROFILS 1111 · off-f — hors ligne + PWA, tous profils, axe F (fonction + CSS)

Fenêtre M2.p-off-f · branche `m2/p-off-f-1111` · base : candidate du train 30 @2a8b95bc09 · 11.11.2026.
Joué en local seulement : build de prod (hôte Supabase factice), monde de banc PGlite (`scripts/r33/boot-bank`), double PgRest, Chromium, tout le réseau coupé hors 127.0.0.1, TZ=UTC. Hors ligne = `context.setOffline(true)` + double coupé (`horsLigne`, `scripts/profils-1111/off-f-banc.mjs`). Personne n'a ouvert le staging ni la prod.

## Fautes trouvées (4, toutes routées le 11.11 ~08:38Z)

| n° | gravité | geste → obtenu → attendu | cause | correction proposée | destinataire | banc .rouge | à l'écran |
|---|---|---|---|---|---|---|---|
| PR-off-f-01 | haute | écran de connexion → « Datenschutz » / « Impressum » / « App installieren » (même onglet) → plus de réseau → app rouverte : la PAGE LÉGALE s'affiche, pas l'app → l'app | `public/sw.js:459` (`ablegen`) : toute réponse HTML d'une adresse sans extension est aussi rangée sous « /index.html » ; ces 3 pages sont de vraies pages (public/) | ne copier vers « /index.html » que la coquille (corps avec `id="root"`, ou chemins hors `/datenschutz`, `/impressum`, `/download/`) | A | `src/__tests__/profils-1111/off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js` (3 rouges + 1 témoin) | `off-f-sonde.mjs --nur 01` : 3 rouges |
| PR-off-f-02 | normale | PWA installée sur iPhone, hors ligne : la 1re ligne du bandeau « Kein Netz » passe sous l'heure / l'encoche | `src/styles.js:2772-2773` `.off-leiste{position:sticky;top:0;…padding:7px 14px}` sans `env(safe-area-inset-top)` (index.html:7 viewport-fit=cover, :26 black-translucent) ; les autres barres collées en haut l'ont (.demo-bar :249, .mx-top :790, .bday-banner :1468) | `padding:calc(7px + env(safe-area-inset-top)) 14px 7px` | A.u-styles | `…/off-f-02-kein-netz-band-safe-area.rouge.test.js` (1 + témoin) | `off-f-passage.mjs` : y=0, padding-top 7px, 6 profils × 390/820 |
| PR-off-f-03 | haute | hors ligne, écran « Die App startet nicht … » (garde des 12 s) → « Neu laden » : SW désinscrit, cache vidé (25 → 0 fichiers) ; l'app disparaît de l'appareil → rien effacé hors ligne, recharge seule | `public/boot-wache.js:13-27` (`neuLaden` sans regarder `navigator.onLine`) — même faute que P070-01 dans un autre fichier | `if (navigator.onLine === false) { los(); return; }` en tête de `neuLaden` | A | `…/off-f-03-boot-wache-neu-laden-offline.rouge.test.js` (1 + témoin) | `off-f-sonde.mjs --nur 04` (chaîne 04 → 03) : rouge |
| PR-off-f-04 | haute | app ouverte, une nouvelle version est déployée, le réseau tombe avant le rechargement → app rouverte : « Die App startet nicht : Server nicht erreichbar oder veraltete Version » → l'ancienne version, complète, démarre | `public/sw.js:123-138` (`kernVorladen`, à `install`) range la NOUVELLE coquille « / », « /index.html » dans le cache commun sans les `/assets/index-<neu>.js` qu'elle nomme | charger les `/assets/…` nommés par la coquille reçue AVANT de la poser ; sinon ne pas remplacer la coquille en place (ou cache versionné basculé à `activate`) | A | `…/off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js` (1) | `off-f-sonde.mjs --nur 04` : 2 rouges |

Pourquoi ces gravités (PROTOCOLE §5, on tranche) : le Wortlaut veut que l'app reste utilisable sans réseau (exigence hors ligne P8). 01, 03 et 04 rendent l'app inutilisable sur l'appareil jusqu'au retour du réseau → haute. 02 gêne la lecture, ne bloque rien → normale.

Anti-doublon (suivi M2, 300 messages) : aucune n'était signalée. PR-off-l-04 (`sw.js:88`, `/boot-wache.js` absent de KERN, chez A.l-perf) est une AUTRE ligne ; elle citait `boot-wache.js:13-27` comme « voisin, pas une fiche » → c'est PR-off-f-03.

## Bloquantes connues, rejouées À L'ÉCRAN (non rouvertes)

| n° | propriétaire | sonde | candidate @2a8b95bc09 |
|---|---|---|---|
| P010-1 = P100-07 = P060-F1 (`startWache.js:43`) | A.l-horsligne (a/l-horsligne-1111) | `scripts/profils-1111/off-f-bloq-p010-1.mjs` | ROUGE : mitarbeiter (390) et GF (1440), PWA rouverte hors ligne → les DEUX onglets montrent « Deine Sitzung ist abgelaufen », jeton effacé (témoin en ligne : jeton présent) |
| P100-06 = P070-01 (`hartNeuLaden.js:26-38` + texte `FaulerBildschirm.jsx:118-125`) | A.l-horsligne | `scripts/profils-1111/off-f-bloq-p100-06.mjs` | /a /b VERTS (la garde `onLine` de hartNeuLaden.js:32 est sur la candidate : cache 54/54, onglet neuf = l'app) ; /c ROUGE : hors ligne, « Personal » jamais ouvert → « Neue Version verfügbar … Die App wurde soeben aktualisiert » (texte faux) |
| 046-1 (`supabase.js` l.288/353/1054-1064 + `kvEigen.js`) | A.l-supakv (a/l-supakv-1111) | `scripts/profils-1111/off-f-bloq-046-1.mjs` | ROUGE : Verwaltung, base sans `state:verwaltung`, pièce déposée → « 1 Eingabe vom Server abgelehnt — Verwaltung — keine Berechtigung », 403 42501 « maDokumente ne reçoit pas d'entrée ici », 0 pièce au serveur. Témoin `--zeuge` (ligne posée avant la connexion) : VERT, 1 pièce au serveur |

À rejouer dès le train qui porte a/l-horsligne-1111 et a/l-supakv-1111 : `node scripts/profils-1111/off-f-bloq-<n°>.mjs --neu-bauen` (code 0 = vert).

## Passage F (relevé) — `scripts/profils-1111/off-f-passage.mjs`, mesures `docs/PROFILS-1111/mesures/off-f-passage.json`

90 jugements, 76 verts, 14 rouges (12 = PR-off-f-02, 2 = mise à jour, voir plus bas).
- **Manifeste et icônes** : start_url `/`, display standalone, 192/512/maskable-512 servies, tailles réelles = tailles annoncées. VERT.
- **Coquille au cache** après connexion, 6 profils : VERT.
- **Bandeau hors ligne**, 6 profils × 390 / 820 / 1440 : visible, « Kein Netz — Deine Eingaben werden gespeichert … », contraste 5,78, police 12–13 px, aucun débordement ; page sans défilement horizontal. VERT. Réserve d'encoche absente (= PR-off-f-02). Note : à 390 px le bandeau fait 89 px de haut (3 lignes), sans faute.
- **Champs < 16 px** sur l'écran d'arrivée de chaque profil : 0 aux 3 tailles (PR-tl-f-01 reste connue ailleurs, pas re-signalée).
- **Reprise du réseau** : bandeau parti, 6 profils. VERT.
- **Démarrage à froid sans réseau** (onglet neuf) : app affichée en 0,6 s, 6 profils. VERT — ce qui suit à 8 s est P010-1.
- **Mise à jour de version** (sw.js d'une autre empreinte, `reg.update()`) : quand le nouveau worker s'active, la page se recharge seule et la pastille « App aktualisiert » s'affiche (VERT). MAIS dans 8 essais sur 11 (mitarbeiter et GF), le nouveau worker reste « installed » (en attente) de 40 s à plus de 180 s (essai le plus long, GF, arrêté à 180 s), malgré `skipWaiting()` (sw.js:212) : l'ancien worker garde un événement ouvert. Comme `kernVorladen` a DÉJÀ rangé la nouvelle coquille dans le cache commun à `install`, la fenêtre de PR-off-f-04 dure tout ce temps (complément envoyé à A). Cause NON isolée (candidats : `waitUntil` du vorrat MA sw.js:194, `waitUntil(netz)` sw.js:510). Pas une fiche à part : aucune clause du Wortlaut ne fixe un délai, et le chemin « annonce → rechargement après la saisie » est juste quand il part. À instruire au passage suivant.

## Non joué, et pourquoi
- Compteur et états de la file d'attente (« N Änderungen warten », « wartet auf dein OK », « geparkt ») : l'axe C (M2.p-off-c) joue la file (rejeu, Neu laden avec file non vide, changement d'utilisateur) ; ici, seul le texte du bandeau vide est lu. Par analogie avec le partage F/C des autres profils.
- Invite d'installation (`beforeinstallprompt`) : Chromium sans écran ne la déclenche pas ; le manifeste et les icônes sont vérifiés.
- Messages hors ligne écran par écran au-delà de l'écran d'arrivée : le bandeau est global (premier enfant de `.app-bg`), un seul relevé par profil et par taille.
