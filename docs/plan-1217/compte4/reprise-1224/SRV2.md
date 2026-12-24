# Reprise SRV2-SCHNELL (compte 4), 24.12.2026, 09:55

## État du 24.12., soir (fenêtre SRV2) : l'audit du serveur
| Lot | Branche @ sha | Migration |
|---|---|---|
| Messages : lecture et envoi | c4/msgs-schnell-1224 @ 7104632604021640bbe0683ff9b957283b177418 | 20261224004600 |
| Un fait redit ne se réécrit plus | c4/fakten-still-1224 @ fe28492a7c7a2b10fb084340601e4a9af3c3a2b4 | 20261224004700 |
| « Mein Zwilling » sans lecture jetée | c4/spiegeln-schnell-1224 @ 398e280b5f5e4e1737de54789f8d4dcc7b08c7e7 | 20261224004800 |
| Le jumeau écrit ses pas en une fois | c4/netz-spiegeln-1224 @ 0662f9233bd274822257a00a1c497f32f4db15ec | 20261224004900, après 004400 |
| Le droit demandé une fois par lecture (V6) | c4/kv-politik-1224 @ e371a83d4a21fba463c71840373623e1a0ade96b | 20261224006400 et 006500 |

Tous dans « À poser ». Résultats : `prets/AUDIT-SERVEUR-1224.md`. Attendent les autres : la deuxième lecture de production (`prets/SRV2-AUDIT-lecture.sql`, lundi vers 11 h, COORD), 20261224001700 (Chef), les pas 3 à 6 du stockage de test (COORD).

## État du 24.12., 14:10 (fenêtre SRV2 du nouveau compte) : à lire avant le reste
| Quoi | Branche @ sha | État |
|---|---|---|
| Brotli, `perf:brotli_1221` | c4/lot-brotli-1224 @ f5badca6ddc | en production depuis 13:05 ; le « br » sur le vrai Cloudflare est contrôlé par COORD |
| Base neuve = production, avec les migrations sans fichier | c4/h98-prod-gleich-1224 @ dd491ef2e52 (contient b10e9d43402) | dans la file ; une seule migration à poser, 20261224004200 : cinq tables entrent dans la photo de nuit |
| Neuf bancs rouges de la production | c4/lot-rouges-erster-fall-1224 | dans la file, essais seulement |
| Photo de nuit de 41 Mo | `prets/SRV2-SCHNELL-3.md`, section 33 | expliquée |
| Fichiers dans le stockage, base de test | `prets/SRV2-SCHNELL-DATEIEN-TEST.md` | les pas 3 à 6 sont écrits en commandes exactes ; COORD les joue |
| Josan sur la ville, fraîche en 0,2 à 0,6 s | c4/josan-stadt-bereit-1224 @ c8c790c3d28 | dans la file, clé `josan:stadt_bereit_1224` éteinte ; `prets/SRV2-JOSAN-VITE.md` |
| 20261224001700 | c4/lot-ja-recht-1224 @ e3a244494f6 | attend le mot du Chef |

Restent rouges sur la production, pas au serveur : `app-kopplung`, `erfassungs-stand`, `entlastung-belegt-1219` (sources anciennes d'App.jsx et de V2).
Bancs PGlite : ils sont hors de la suite du dépôt ; je les joue avec une configuration hors du dépôt, comme avant (Z5-SERVER.md, l. 48).

**Mission :** les fonctions lentes du serveur, une base neuve égale à la production (« prod-gleich »), les rouges du serveur. Ordres de COORD4 ; COORD2 seul pose. Je n'ai accès à aucune vraie base : tout est mesuré sur des bases inventées.

## Branches poussées (rien d'autre en attente sur la machine)
| Branche @ sha | Quoi | État |
|---|---|---|
| c4/lot-stockage-muet-1224 @ a8a670e55b1 | Stockage muet + tout le J5 de MA-2 (24c65c94d01), sur h139 | FILE, h158 chez COORD2. J5 ne se pose pas à part |
| c4/lot-regler-zurueck-1224 @ 6a2d26dbae1 | « Rückgängig » remet un objectif standard | FILE, 91 essais verts |
| c4/lot-bancs-rouges-1224 @ deb8805f581, puis -2 @ 9b0dea478cb, puis -3 @ f027b20fbf7 | Essais seulement ; chacun contient le précédent | FILE ; poser le -3 suffit |
| c4/lot-ja-recht-1224 @ e3a244494f6 | Migration 1700 | Attend le mot du Chef |
| c4/lot-prognose-3000-1224 @ cddc6a537dd | Prévision, app seule | FILE au dernier regard, à vérifier |
| c4/h98-prod-gleich-1224 @ fca45b4af5b | Base neuve = production, réunie avec h139 et bancs -1, -2, -3 (sans f027b20fbf7) | PAS PROUVÉE VERTE |

En production depuis 08:30 : 1100, 1200, 1400, 1500, 1600, 1900. **1800 : jamais.**

## Fini
- Les 3,4 s : la mesure comptait des tables que l'app ne demande pas. Vraie liste : 148 ms direction, 525 ms Einsatzleiter. Clos par COORD4.
- Gains avant/après des migrations, constat `app_state` (181 Mo) : fiche `prets/SRV2-SCHNELL-3.md`, sections 26 à 32.
- Rouges `rls-app-state`, `s1-rls-fermer`, `material-rueckgabe` : essais trop vieux, aucun droit trop large trouvé, réparés.
- Liste des 9 rouges côté app : chez RECETTE.

## À moitié fait
1. **prod-gleich :** la série entière sur h139 a été ARRÊTÉE avant la fin, aucun résultat. Avant, sur h124 : bancs prévus verts, 26 rouges du Tagesbericht, corrigés depuis.
2. **Navigateur :** 38 fichiers, 238 essais verts, 7 rouges, pas encore rejoués seuls. Durée ou délai : mein-profil-schritte-1208, netz-steuerung-tempo-1204 (2), t7-mein-zwilling-profil-1213, zwilling-rejeu-reglage-1203. À examiner : mission20-stufe3-aktiv-1206, zwilling-rejeu-global-1204 (empreinte ancienne).
3. **Fichiers dans le stockage, base de TEST seulement :** protocole `prets/SRV2-SCHNELL-DATEIEN-TEST.md`. Pas 1 fait par COORD2, aucun écart. Pas 2 à 6 à faire.

## Prochain pas exact
1. Réunir f027b20fbf7 et la production du moment dans c4/h98-prod-gleich-1224.
2. Jouer : fichiers de `SRV2-outils/nd.txt`, `src/__tests__/srv2-schnell2-1223`, `src/__tests__/c2-vitesse-serveur-1222`, `src/__tests__/start-rpc-1218`, `src/__tests__/kollision-0311/aufraeumen-indizes-pglite.test.js`, `src/lib/zwilling/__tests__/netz-p6-paie-an.test.js`, `src/modules/planspiel1215/lesen/__tests__/signale.test.js`, `src/modules/tagesbericht/__tests__`. Environ 20 minutes. Donner le sha vert à COORD4.
3. Rejouer seuls (`--maxWorkers=1`) les sept rouges du navigateur.

## Pièges
- Arbre partiel sans `docs/` : beaucoup de faux rouges (ENOENT, rapport vide). Ajouter `docs/tagesbericht`, `docs/einsatzsteuerung`, `docs/netz`, `docs/ZWILLING-1213`, `docs/tagesbericht-v2`, `docs/plan-1217/audit`, `docs/plan-1217/PROD-CLES-0602.tsv`.
- Navigateur : `chromium.launch()` cherche une autre version ; `SRV2-outils/browser-setup.mjs` en `setupFiles` donne /opt/pw-browsers/chromium.
- Une seule grande série à la fois : la mémoire a manqué une fois.
- 638000 et 668000 s'arrêtent dans les mondes réduits : les mettre dans `ohne`.
- Restent rouges, pas à moi : `app-kopplung` et `erfassungs-stand` (empreinte ancienne d'App.jsx) ; les deux `m02` (relevé ancien de la production, à relire par COORD2).
- Ne jamais allumer `dateien_file` = `storage` avant la pose de a8a670e55b1, même en test.
- Les bases PostgreSQL locales ne survivent pas à cette machine. Les outils ont des chemins de cette machine, à adapter.

## Ce que j'attends
- **COORD2 :** pose de a8a670e55b1 en test ; un fichier inventé par sorte (paie d'abord, Tankbeleg, Chat, Material) dans la base de test ; sonde relancée ; pas 3 à 6 ; relevé neuf pour `manifest-produktion.json`.
- **Chef, par COORD4 :** 1700 ; et, après l'essai, ne garder qu'un renvoi des fichiers dans la base (`c4/srv2-dateien-zeiger-1223`).
- **S1 :** `prets/ROUGES-1224.md`, pour en prendre les lignes serveur et base.

## Suite, 24.12. au soir
- 007300 corrigée (0006693bb3d) ; 007700, 007800, 007900 (9463cb95ff5) ; 006400 et 006500 en ligne.
- Voix : Vosk (670c2d7b365, réuni par FONCTIONS-2) ; voix d'homme (4764d0477cd, réunie en 383c9df8368) ; espeak-ng gardé (266dd33f9f1).
- Wily au serveur : 008500 (a30d016a2b1), après 007200 de S5.
- Nuit sur le serveur : prets/SRV2-NACHT-SERVEUR.md. Attend la réponse de SMART-3.
- Reste : deuxième lecture B1/B2 de COORD, puis ln_mail_lns, dokumente_ketten_der_ids, kv_tabellen_lesen, contenu de planspiel_buendel (au banc, netz_eskalation_lesen est la plus lourde : netz_reglage_schutz appelée 252 fois). Pas commencé.
