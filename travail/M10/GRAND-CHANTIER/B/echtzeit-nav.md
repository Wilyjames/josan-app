# B5 — echtzeit-nav (temps réel, service worker, navigation, bande du Ressort, versions)
Agent : M10-B5 (session séparée, ordre de la propriétaire du 04.12). Branche `m10/b-echtzeit-nav-1204`, base prod `origin/m3/hotfix-pjband-1204` @ecb654f141.
Tête livrée : voir la dernière ligne de ce rapport. Aucun fichier interdit touché (App.jsx, styles.js, roles.js, AuthGate.jsx), aucune lecture ni écriture staging/prod, aucune migration, aucune clé neuve (les deux corrections rétablissent le comportement voulu, sans rien changer d'autre à l'écran : hotfix nu).

## Défauts (une ligne par défaut)
| # | circuit | fichier:ligne (base ecb654f141) | scénario concret | gravité | preuve | état |
|---|---|---|---|---|---|---|
| 1 | temps réel (Broadcast privé) | `src/data/broadcast.js:24-81` | `supabase.channel(topic)` rend le canal DÉJÀ ouvert : chaque abonné de `subscribeBroadcast` le retirait pourtant à son départ. « anschlaege » (useAnschlaege : accueil MA, Aufgaben, Team, Brett, KommTeam) et « sakra_kanal » (useSakraKanal : 5 appelants) sont écoutés par plusieurs écrans montés ensemble : le Mitarbeiter ouvre puis ferme le Schwarzes Brett → le compteur d'Aushänge de son accueil n'entend plus rien jusqu'au rechargement, sans un mot (fermeture marquée « voulue »). Le minuteur partagé par topic annulait aussi l'invalidation en attente de l'autre écran ; un fil de chat refermé puis rouvert recevait le canal en partance, jamais rejoint. | moyenne (perte silencieuse du temps réel, rattrapée seulement par les filets / le rechargement) | banc `src/data/__tests__/b5-broadcast-geteilter-kanal-1204.test.js` (vrai RealtimeClient 2.110.2 sur une prise Phoenix de banc) : **rouge 4/6** sur ecb654f141 (②③④⑤), vert 6/6 après | **corrigé @8c1a71d36b** |
| 2 | navigation (geste Retour) | `src/modules/maB3/rueckTaste.js:7-19` | une feuille pose UNE entrée d'historique à l'ouverture, retirée seulement par sa croix. Fermée autrement — clic à côté de la cloche, Échap, clic sur un avis, action (NotificationBell l.116/118/148/179, tous profils ; MaterialMa onArt/onScan/onJump) — l'entrée restait : ouvrir/fermer la cloche 3 fois par un clic à côté = 3 Retours qui ne font rien. Deux feuilles empilées partageaient la même marque : la croix de celle du dessus fermait aussi celle du dessous. | moyenne (téléphone : Retour « cassé », feuille perdue) | banc Chromium `src/modules/maB3/__tests__/b5-rueck-taste-1204-browser.test.js` (vrai React, vrai historique) : **rouge 3/4** sur ecb654f141 (②③④, témoin ① vert), vert 4/4 après ; bancs existants parcours-regeln (P004-08, assertion `maB3Vue === true` gardée) et rappels-p62 verts sans retouche | **corrigé @b27a8ea946** (+ lint de la scène @de51775d0f) |
| 3 | temps réel (droits) | `src/lib/rechte.js:218-223` (`rtKanalAuf`) | le canal « rechte_rt » s'abonne par `.subscribe()` NU : un refus (CHANNEL_ERROR/TIMED_OUT) ne s'inscrit nulle part (même famille que n°342, que le banc n342 Ⓔ ne garde que pour 3 fichiers) ; et une modification de droits faite pendant le trou n'est jamais relue au retour du canal (aucune relecture sur SUBSCRIBED) → le profil garde l'ancien droit jusqu'au rechargement. | basse à moyenne | lecture du code (non rejouée en banc dans ce lot) ; banc proposé : client doublé, rappel de statut CHANNEL_ERROR puis SUBSCRIBED → `kanalZustand("rechte_rt")` renseigné et une relecture `role_permissions` | **transmis à B4** (circuit Rechte) — patch proposé : `.subscribe(kanalStatusLeser("rechte_rt"))` enveloppé pour appeler `geaendert()` au retour à SUBSCRIBED après un refus, et `kanalAbsichtlichSchliessen("rechte_rt")` dans `rtKanalZu` |
| 4 | service worker / versions | `src/main.jsx:137-140` | l'écouteur `pagehide` (`once`) coupe la vérification `reg.update()` toutes les 60 s et au retour au premier plan, y compris quand la page entre au bfcache (`e.persisted`) : une PWA restaurée du bfcache (iOS surtout) ne redemande plus jamais le worker pendant sa vie. Rattrapé par la Versionswache (index.html toutes les 5 min → hartNeuLaden → update) : pas de version bloquée, mais le chemin « neue-version » du worker ne sert plus. | basse | lecture du code seulement (repro bfcache non faite) → **non corrigé** (règle : rien sans preuve) | **transmis à M3** — patch proposé : `window.addEventListener("pagehide", (e) => { if (e.persisted) return; …nettoyage… })` sans `once`, ou réarmer sur `pageshow` persisted |

## Circuits suivis sans défaut prouvé (ce qui a été lu et vérifié)
- `src/supabase.js` `subscribe` (app_state_rt) : un canal, compté par écouteur (Wortlaut 531) — juste. `src/data/realtimeTabellen.js` : canal unique, regroupement borné — juste. `dispoteam/hooks.js` (présence) : relance bornée, `kanalResteEntfernen` gère la course démontage/remontage — juste.
- `src/lib/echtzeitAbgleich.js` (rafale, relevé de secours, frein, échos) : minuteries fermées, curseur borné — juste.
- `public/sw.js` : cache d'abord pour /assets, réseau d'abord 1,5 s pour les pages, coquille neuve seulement avec ses fichiers, gardes type/refus/206, `?frisch` non intercepté ; `workers/assets-tor.js` (404 propre) ; `public/boot-wache.js` ; `lib/neuladung.js`, `hartNeuLaden.js`, `versionsWache.js`, `FaulerBildschirm.jsx`, `ladeWache.js` : chunk disparu → un rechargement, anti-boucle à deux marques, hors ligne sans effacement — juste. Vérifié sur `dist/index.html` : une seule correspondance `index-*.js` (la veille ne peut pas confondre une chunk avec l'entrée).
- Bande du Ressort (`gemeinsam/enteteModell.js`) : toutes les annonces conditionnelles dépendent d'un interrupteur stable pendant le montage ; l'annonce est refaite à chaque rendu (onWahl jamais périmé hors du cas corrigé par ecb654f141) ; la bande « fuel » d'App.jsx est relayée par le Leitstand — aucun cas périmé prouvé.
- Lien profond push `/?notif=` : gardé par `startseiteBeimStart`, consommé par la cloche (replaceState) — juste.

## Bancs (totaux, base + 3 commits)
| banc | UTC | Europe/Berlin |
|---|---|---|
| b5-broadcast-geteilter-kanal-1204 + n342 | 22/22 | 22/22 |
| 40 bancs voisins Broadcast/cloche/chat/Aushänge | 330/330 | 330/330 |
| b5-rueck-taste-1204-browser + parcours-regeln + rappels-p47-p50-p62 | 25/25 | 25/25 |
| 259 bancs des écrans consommateurs du Retour (maB3, ma-design, ma-suche, ma-einreichen, maDesign2, notifications) | 1426/1426 (+1 sauté préexistant) | 1426/1426 (+1) |
| 75 bancs temps réel / PWA / navigation / versions (src/lib, pwa, navigation, src/__tests__) | 704/704 | 704/704 |
| 144 bancs citant sw.js, la bande, le Retour, le rechargement | 1751/1751 (+1) | 1751/1751 (+1) |
| build (adresses factices) | 0, 140 assets (MAX_ASSETS 140 inchangé) | — |
| eslint des fichiers touchés | 0 | — |

## Questions à la propriétaire / M3
1. (M3, n°4) Corriger `main.jsx` (bfcache) dans un train : il n'est pas interdit mais il porte des lignes citées ; je ne l'ai pas touché faute de repro.
2. (B4/M3, n°3) Faut-il que le retour du canal « rechte_rt » relise les droits (comportement neuf → clé AUS ?) ou seulement que le refus se dise ?
3. (stockage, hors lot) Deux onglets ouverts au retour du réseau : chacun vide la file partagée (`ausstandSenden` n'est protégé que DANS un onglet). La relecture juste avant l'écriture limite le doublon au temps d'un aller-retour ; dans cette fenêtre le second onglet peut tomber en « kollision » sur la propre saisie de la personne. Non prouvé ici : à faire instruire par le poste du stockage avant toute correction (verrou `navigator.locks` ?).

Tête livrée : `m10/b-echtzeit-nav-1204` @de51775d0f (poussée). Commits : 8c1a71d36b (défaut 1), b27a8ea946 (défaut 2), de51775d0f (lint de la scène du banc 2).

## Porte visuelle (04.12, M40-BV2, règle de la propriétaire)
**Aucun écran changé par ce lot.** Le diff de `m10/b-echtzeit-nav-1204` @de51775d0f par rapport à la base ecb654f141 ne touche que `src/data/broadcast.js` (abonnement aux canaux), `src/modules/maB3/rueckTaste.js` (entrées d'historique du geste Retour) et trois fichiers de banc. Aucun JSX rendu, aucune classe, aucun style, aucun texte affiché ne change ; aucune clé neuve. Les feuilles (cloche, Material) et les compteurs d'Aushänge s'affichent comme hier : seuls le geste Retour et la réception du temps réel changent de comportement. Pas de capture ni de commit de présentation : rien à corriger.

| défaut (vu sur la capture) | corrigé ? | capture |
|---|---|---|
| — (aucun écran changé) | — | — |
