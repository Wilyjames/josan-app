**dimension**: Données, performance, démarrage, hors-ligne (principe 7 de la clause 453 : « paraître rapide et stable »)
**resume**: Le démarrage est une chaîne à deux étages : une coquille (index.html + `#boot0` statique + `boot-wache.js`, puis `index` 105 Ko gz + `vendor-start` 135 Ko gz + `rolldown-runtime`) qui rend AuthGate (1 201 lignes, session → profil → monde), puis le monolithe `legacy/App.jsx` (22 520 lignes, 1,49 Mo brut / 451 Ko gz) qui tire statiquement `geteilt` (3,16 Mo brut / 992 Ko gz) et `stil` (styles.js : 1,14 Mo brut / 186 Ko gz). FAIT MESURÉ (build de ce jour, Vite 8.1.4 / rolldown, 5,43 s, 121 fichiers dans dist/assets, 115 .js, 17,5 Mo brut, 4,31 Mo gz) : le chemin critique Dispo pèse 1 827 Ko gz en 6 fichiers avant le menu ; le plan de chunks (scripts/lib/chunk-plan.mjs) est calculé depuis le graphe des modules (6 groupes : vendor-start / stil / start / vendor / geteilt / geteilt-spaet) et gardé par bancs (k4-chunk-plan, r35-chunk-gruppen) et par la borne `MAX_ASSETS = 140` du Service Worker. Les docs mesurent (banc local, PGlite, RTT 150–250 ms) : menu Dispo 2,2–3,0 s, « repos » 4,5–5,7 s, kalt 390 px 4,05–4,90 s (mitarbeiter 5,10–5,15 s au-dessus du seuil de 5 s), warm 390 px 3,0–3,2 s (CPU-bound : script 0,93–1,33 s sous CPU ×4) ; objectifs du propriétaire : warm ≤ 3 s, kalt ≤ 5 s. Les données : la lecture passe quasi entièrement par `sGet` (KV `app_state`, 885 appels hors tests dans 134 fichiers) qui pose version (CAS), miroir localStorage daté, file d'écriture hors-ligne (IndexedDB outbox), repli copié, Lesefehler ; `useQuery` (TanStack) existe dans 96 fichiers / 54 composants et 21 hooks.js de modules mais le QueryClient n'est qu'une couche d'invalidation par-dessus `sGet` ; aucune `useMutation` optimiste (0 `onMutate`), 3 `useMutation` au total. Le temps réel : canal `app_state_rt` (window.storage.subscribe → `echtzeitPlaner`, rafale collectée, débounce 180 ms, drossel 15 s, carte clé→queryKeys de 174 lignes), canal `tabellen_rt` (postgres_changes groupés 250/1500 ms), broadcast privé (débounce 500 ms/topic), filet 20 s (`aenderungsAbgleich`, onglet visible et canal non SUBSCRIBED) et filet 120 s (`versionsTout` : versions d'abord, seules les clés changées relues), `einzelLauf` qui fusionne les passes. Le hors-ligne se dit par `NetzBand` (coquille, inline) et `OfflineLeiste` (file, collisions, refus, comptes étrangers, `WARTET_TEXT`) ; une lecture tombée se dit par `LeseFehlerHinweis` (8 usages seulement) et « nicht gemessen » (296 occurrences) ; `LadeWache` coupe tout spinner à 10 s, `boot-wache.js` à 12 s. Le chargement n'a AUCUN squelette (0 `skeleton/shimmer` dans les 30 couches de style), 0 `startViewTransition`, 0 virtualisation par bibliothèque (4 usages de `SichtbarZeilen`/`SichtbarBlock` maison par IntersectionObserver) ; 358 `toast(` et 28 « Lädt … / wird geladen » dans App.jsx. La mise à jour est automatique (SW `skipWaiting` + message `neue-version` → rechargement après la saisie, `vite:preloadError` → un rechargement dur par minute, Versionswache toutes les 5 min, pastille « App aktualisiert »). Le strangler fig (PLAN-V2 §4.1) est au palier 1-2 : une seule `<Route path="*">`, 24 `*Bereich/*View` extraits dans src/modules (48 modules, 245 composants) mais tous montés depuis App.jsx par `faul()` (58 imports paresseux) ; App.jsx garde 294 useState, 95 useEffect, 147 useMemo, 0 `memo(`, 429 `style={{`, et `PlanEdit` reçoit 43 props. 430 fichiers de bancs citent App.jsx, 116 par numéro de ligne : la contrainte « zeilenneutral » est la première barrière à toute refonte.

## inventaire

### [1]
**element**: Coquille de démarrage statique #boot0 (logo, barre dorée animée, fond navy #0C1826 ; règle :root:has(#boot0) contre le flash blanc, lot E5 05.11)
**ou**: index.html (dist/index.html l.1-80) ; public/boot-wache.js l.1-30
**fait**: FAIT : rendue avant tout JS ; boot-wache parle après 12 s sans App (désinscrit SW, vide caches josan-cockpit-*, recharge). CSP interdit l'inline script → fichier séparé.

### [2]
**element**: Point d'entrée main.jsx
**ou**: src/main.jsx l.12, 54-109, 113-141, 143-173
**fait**: FAIT : importe ankunft, startAnsicht, supabase.js, storage (lesenBuendeln(true)), umzug D5/U8/D9/D6/D7 ; `App = faul(() => import('./legacy/App.jsx'))` ; QueryClientProvider + AppRouter ; enregistre /sw.js (PROD), reg.update() toutes les 60 s + visibilitychange ; sentinelle armée ; installiereChunkNeuladung + installiereVersionswache ; import dynamique registerNachfuehrung.

### [3]
**element**: Router : une seule route attrape-tout
**ou**: src/router.jsx l.11-19
**fait**: FAIT : `<Route path="*" element={legacy}/>` ; grep `<Route` dans src hors tests = 1. Palier 1 du strangler fig, inchangé.

### [4]
**element**: QueryClient central
**ou**: src/data/queryClient.js l.8-25, 38-50, 63-71
**fait**: FAIT : staleTime 30 s, gcTime 5 min, retry 2, refetchOnWindowFocus false, mutations retry 0 ; `cacheIdentitaet` vide le cache au changement de user.id ; `cacheQuelle` vide au changement de carte read_from.

### [5]
**element**: AuthGate — boot session/profil
**ou**: src/AuthGate.jsx l.97-107 (App/MaSchlank préchargés), l.359 (imLeerlauf(appVorladen,1500) quand session===null), l.530-650 (lecture profil + veilleur profilWartefrist), l.1032-1036 (loadingScreen = LadeWache+NetzBand), l.1070 « Profil wird geladen … », l.1116-1118 (`Einstieg = schaleNehmen(...) ? MaSchlank : App`)
**fait**: FAIT : le chunk App part dès le token (appVorladen) ou en Leerlauf sur la Maske ; profil + droles en UNE requête ; maStartVorladen (3 chunks MA) + rechteWecken avec le profil ; tunnel : profil mémorisé par appareil (PROFIL_OFFLINE_KEY) après échéance.

### [6]
**element**: MaSchlank — entrée mince Mitarbeiter (7 Reiter immédiats, App chargée derrière)
**ou**: src/ma/MaSchlank.jsx l.1-45 ; src/lib/maSchlank.js l.1-60
**fait**: FAIT : chunk 2,6 Ko / 1,4 Ko gz ; interrupteur `ma_schlank` : VITE_MA_SCHLANK sinon AN uniquement sur hôte staging, AUS en prod (l.28-35). Donc en PROD le MA charge toujours App + geteilt.

### [7]
**element**: Plan de chunks depuis le graphe
**ou**: scripts/lib/chunk-plan.mjs l.1-111 ; vite.config.js l.38, 90-97
**fait**: FAIT : groupes vendor-start(40)/stil(35)/start(30)/vendor(20)/geteilt(15, hülle)/geteilt-spaet(10) ; START_DAZU rechte.js ; HUELLE_DAZU planFolger.js ; plugin assetGrenze bloque le build si > MAX_ASSETS (140).

### [8]
**element**: Build de ce jour
**ou**: /tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/agents/build.log
**fait**: FAIT : vite build 5,43 s (total 5,88 s réel), 1 964 modules, 32 avertissements INEFFECTIVE_DYNAMIC_IMPORT (repositories importés statiquement par App.jsx ET dynamiquement ailleurs → restent dans geteilt), 121 fichiers assets, SW étampé build CRjdFCXi.

### [9]
**element**: Chunks principaux (brut / gz)
**ou**: dist/assets/
**fait**: FAIT : geteilt 3 162 411 / 992 324 ; App 1 490 888 / 450 804 ; stil 1 137 118 / 186 151 ; geteilt-spaet 719 286 / 209 371 ; vendor-start 471 627 / 135 073 ; index 342 446 / 105 395 ; vendor 55 680 / 20 711 ; gate-sweep 2 469 789 / 179 274 et seiten-abdeckung 1 678 110 / 249 168 (registres JSON de diagnostic, chargés paresseusement par DiagnoseView seulement : src/modules/diagnose/registerLaden.js l.33-34) ; pdf.worker 1,31 Mo ; exceljs 930 Ko ; excel 503 Ko ; pdf 483 Ko ; original (pdf-lib) 442 Ko ; jspdf 392 Ko ; AssistentFrage 282 Ko ; LohnBereich 241 Ko ; sharepoint 234 Ko ; html2canvas 200 Ko.

### [10]
**element**: Graphe statique du boot
**ou**: dist/assets/App-GpliYbgg.js (en-tête), geteilt-CCbyCjOI.js, stil-Bj4bpGms.js
**fait**: FAIT : App importe statiquement rolldown-runtime, vendor-start, stil (+ geteilt) ; geteilt importe index, vendor, vendor-start ; stil importe vendor-start (tokens). Chemin critique Dispo = 1 826,6 Ko gz en 6 fichiers.

### [11]
**element**: Service Worker
**ou**: public/sw.js l.7, 23, 38, 88, 136-178, 320-458
**fait**: FAIT : cache `josan-cockpit-v2`, BUILD étampé ; KERN précaché un par un ; /assets/* cache d'abord (immuables) ; pages réseau d'abord avec échéance NETZ_FRIST_MS 1 500 ms puis cache ; /fonts/* cache d'abord + revalidation ; gardes fehlgeleitet/abgelehnt/206 ; `?frisch` laissé passer ; activate : purge, alteSeitenWeg, beschneideCache, postMessage neue-version ; push/notificationclick/pushsubscriptionchange.

### [12]
**element**: Rechargement après déploiement
**ou**: src/lib/neuladung.js l.32-92 ; src/lib/hartNeuLaden.js l.22-42 ; src/lib/versionsWache.js l.1-40 ; src/lib/updateOhneKlick.js l.25-48 ; src/modules/pwa/updateHinweis.js ; src/components/FaulerBildschirm.jsx l.39-120
**fait**: FAIT : vite:preloadError → hartNeuLaden (vide caches josan-cockpit-*, reg.update, reload) une fois par 60 s, attend la fin de saisie (nachDerEingabe, 2 s de tact) ; Versionswache compare le bundle index-*.js servi toutes les 5 min ; pastille « ✓ App aktualisiert » 4 s ; Grenze React : message « Neue Version verfügbar … » si veraltet.

### [13]
**element**: Pull-to-refresh maîtrisé (app installée)
**ou**: src/modules/pwa/ziehenZumAktualisieren.js l.20-60
**fait**: FAIT : seuil 90 px, max 140 px, refusé pendant saisie/hors ligne, uniquement standalone/TWA.

### [14]
**element**: Magasin sGet/sSet
**ou**: src/lib/storage.js l.461-513 (sGet), 515 (sGetViele), 573 (sGetPraefix), 788 (sSet), 1137-1420 (file : ausstandBestaetigen/Verwerfen/Senden), 1639 (ausstandBeimStart), 1700-1731 (sSeriell/seriellesRepository), 2152-2174 (fusion 3 voies), 2689 (kontoWerteVergessen)
**fait**: FAIT : ordre de lecture = version inchangée (gleicheVersion) → absent attesté → lecture réseau (groupée via rohBuendel si lesenGebuendelt, bornée mitLeseFrist) → saisie en file passe devant le serveur → MEM → miroir `spiegel:` localStorage. Erreur : sitzungTot → melde ; sinon leseFehlerMelden. HALTEGRUENDE kollision/verweigert attendent un geste.

### [15]
**element**: Lecture KV par les tables (porte kv_tabellen_lesen) et read_from
**ou**: src/data/kvTabellenLesen.js l.1-60 ; src/data/kvLeseQuellen.js ; src/data/backendFlag.js l.1-80, 119-128, 134-176 ; src/supabase.js l.225-295
**fait**: FAIT : `app_config.read_from` (relu toutes les 5 min, poll conditionné à la session) ; préfixe `kvs:<domaine>` = kv|dual|tables ; IMMER_UEBER_TUER = 9 clés lues groupées ; VERDRAHTETE_DOMAENEN = chat, kraftstoff, ln, notifications (+ liste l.119-128) : les autres domaines n'ont pas de branche tables. getViele ≤ 60 clés.

### [16]
**element**: Repositories v2
**ou**: src/data/repositories/ (auditMappe.js, planung.js, stammdatenTabellen.js ; 2 964 lignes) ; src/modules/*/repository.js
**fait**: LECTURE : planung.js = porte unique des semaines, backends kv/dual/tables par drapeau ; les modules portent leur repository mais 51 imports statiques de modules/*/{repository,hooks,logic} dans App.jsx (130 imports modules/ au total).

### [17]
**element**: Plan de chargement du Wochenplan
**ou**: src/lib/ladeplan.js l.29-45 (wochenFenster −240/+420 j), 42 (inBloecken 20), 249-275 (BOOT_ZUSTAND 25 clés, bootZustandLesen), 277-285 (flaggeUndIndex) ; App.jsx l.1498-1636 (effet initial, setLoaded l.1636), l.1643 (vagues de 20 en arrière-plan), l.1724 (relecture par vagues de 6)
**fait**: FAIT : fenêtre immédiate puis hydratation par vagues ; 25 clés state:* en UNE lecture groupée ; drapeau démo + index en une vague.

### [18]
**element**: Temps réel et invalidation
**ou**: src/lib/echtzeitAbgleich.js l.29-30 (20 s, marge 10 min), 33-70 (collecteur/fusion), 141-290 (ECHTZEIT_LEISE, ZIELE, invalidierungFuer, alleDrossel 15 s, echtzeitPlaner) ; src/lib/echtzeitKarte.js (174 l.) ; App.jsx l.1664 (refresh=einzelLauf), 1802 (planer), 1810-1816 (abgleich 20 s), 1824 (versionsTout 120 s), 1827 (storage.subscribe) ; src/data/realtimeTabellen.js l.29-71 ; src/data/broadcast.js l.14-83
**fait**: FAIT : 3 canaux (app_state_rt par clé, tabellen_rt postgres_changes, broadcast privé par topic) + 2 filets (20 s si canal mort, 120 s versions) ; invalidations TanStack par clé racine ; `kuerzlichGeschrieben` ignore son propre écho.

### [19]
**element**: Rattrapage sans chevauchement
**ou**: src/lib/refreshLauf.js l.22-98
**fait**: FAIT : einzelLauf (une passe, les demandes fusionnées), leseBuendel (lectures du même tour groupées par repli), wochenBehalten (objet conservé si semaine identique → pas de redessin).

### [20]
**element**: Hors-ligne à l'écran
**ou**: src/components/NetzBand.jsx l.1-45 ; src/components/OfflineLeiste.jsx l.36-140 (offen, wartend, gruende, halt, fremd, teilAb, beiseite, planGeraet, planRejeu) ; src/lib/ehrlicheRueckmeldung.js l.18-40 (WARTET_TEXT) ; src/components/PlanSpeicherWartet.jsx
**fait**: FAIT : NetzBand (coquille, style inline car styles.js absent) ; OfflineLeiste ne s'affiche que s'il y a quelque chose à dire, compte des clés, OK explicite pour kollision/verweigert, « Prüfen & senden » ; toasts disent « Noch nicht gesendet — wird übertragen … » quand la clé est en file ; « Plan-Speicher wird geladen … » après délai.

### [21]
**element**: Erreurs de lecture
**ou**: src/lib/leseFehler.js l.1-40 ; src/components/LeseFehler.jsx l.18-39 ; src/lib/ladeWache.js l.12-93 ; src/components/LadeWache.jsx
**fait**: FAIT : sGet ne jette jamais ; le Lesefehler est un état de module affiché par LeseFehlerHinweis (« Konnte nicht geladen werden … Erneut laden ») — 8 usages `<LeseFehler` hors tests ; « nicht gemessen » 296 occurrences hors tests ; LadeWache 10 s avec grund sitzung/berechtigung/ratenlimit/server/teil/zeit.

### [22]
**element**: Écran de boot interne à App (deuxième voile)
**ou**: src/legacy/App.jsx l.3034-3040 (`if(!loaded) return <div className="boot">…wird geladen…<PlanSpeicherWartet/><BootWache/>`) ; src/hooks/useAppStil.js l.1-45
**fait**: FAIT : troisième écran d'attente successif (#boot0 → AuthGate « Lädt … »/« Profil wird geladen … » → App .boot « wird geladen ») ; la feuille (≈ 874 Ko texte) est injectée une fois dans <head> (PERF 03.11).

### [23]
**element**: Virtualisation / rendu à la vue
**ou**: src/components/SichtbarZeilen.jsx l.1-30 ; SichtbarBlock.jsx ; SichtAnker.jsx
**fait**: FAIT : IntersectionObserver maison (Stundenlöhne : 7 406 nœuds → lignes posées à l'approche ; mesuré 1 425 champs → 254). 4 usages dans App.jsx ; `@tanstack/react-virtual` et `dexie` prévus par PLAN-V2 §4.1 mais ABSENTS de package.json.

### [24]
**element**: Police et médias
**ou**: public/fonts/inter.css ; index.html (preload inter-latin.woff2) ; src/components/ZugVideo.jsx l.16-40 ; dist/rail-bg.mp4 (1 811 099 o), rail-bg.jpg (81 762 o), profilwahl-bg.jpg (39 673 o)
**fait**: FAIT : Inter variable auto-hébergée 48 Ko (latin) + 85 Ko (latin-ext, unicode-range), font-display swap, cache SW ; vidéo du login posée après 1,5 s, jamais en saveData/reduced-motion, retirée dès la connexion ; 25 <img> dans src, 1 seul loading="lazy".

### [25]
**element**: En-têtes de cache
**ou**: public/_headers (fin de fichier)
**fait**: FAIT : /assets/* et /fonts/* immutable 1 an ; index.html, /, sw.js revalidés.

### [26]
**element**: Monolithe App.jsx
**ou**: src/legacy/App.jsx (22 520 l.) ; l.1032 `export default function App` ; l.5724 `<PlanEdit {...props} …>` ; l.6934 `function PlanEdit({…43 props…})`
**fait**: FAIT : 242 imports, 8 408 lignes de commentaires, 294 useState( (263 sur motif strict `useState(`), 95 useEffect(, 147 useMemo(, 69 useRef(, 37 useQuery(, 23 sGet(, 13 sSet(, 9 useCallback(, 0 memo(, 0 Suspense, 58 `faul(() => import(...))`, 429 `style={{`, 2 435 `className=`, 358 `toast(`, 7 role="status", 1 aria-live, 66 composants déclarés au niveau module.

### [27]
**element**: Données dans les écrans (modules)
**ou**: src/modules (48 modules, 245 .jsx dans */components)
**fait**: FAIT : 96 fichiers avec useQuery (54 composants .jsx, 21 hooks.js sur 22) ; 134 fichiers avec sGet( (885 occurrences) dont 24 composants .jsx ; les hooks de module (useVerwaltung, useMaterial, useNotifications, useMaSchichten …) enveloppent les repositories dans useQuery.

### [28]
**element**: Mesures de boot documentées
**ou**: docs/PERF-BOOT-MESSUNG.md (29.10) ; docs/perf/STAND-30-10.md ; docs/R34-PERF-BOOT-RENDU.md ; docs/R35-PERF-RENDU.md ; scripts/r355/boot-zeit.mjs, warm-zeit.mjs, ma-boot-bank.mjs (seuils kalt 5 000 / warm 3 000 ms, budget MA 600 Ko gz)
**fait**: FAIT (banc local, pas prod) : kalt desktop 3,83–4,20 s ; kalt 390 px 4,05–4,90 s, mitarbeiter 5,10–5,15 s ✗ ; warm desktop 1,77–1,88 s ; warm 390 px 3,00–3,22 s (3/16 ≤ 3 s), mitarbeiter 3,94 s ; warm 390 = CPU-bound (script 0,93–1,33 s). R35 : menu 2,2–3,0 s, repos Dispo 4,5–5,7 s (LN-profils 1er start 5,4–5,7 s ✗), MA 2e start 3,3 s ; statique avant menu 2 044–2 124 Ko gz (13–18 fichiers) ; Staging : login 7–9 s avant groupes → 2,6 s après. MA kalt avant EXT-52 : 14,4 s dont 9,3 s pour geteilt.

### [29]
**element**: Strangler fig PLAN-V2 §4.1
**ou**: PLAN-V2.md l.116-121 ; src/router.jsx ; src/data/queryClient.js ; src/data/repositories/
**fait**: LECTURE : palier 0 (lib/) fait ; palier 1 (Router catch-all) fait ; palier 2 (repositories double-écriture) partiel (planung + 4 domaines câblés + kvs: dual/tables) ; palier 3 (modules extraits sur routes dédiées) NON commencé au sens routes (24 Bereich/View extraits mais montés par App.jsx, 1 route) ; palier 4 non. persistQueryClient/IndexedDB, react-virtual, dexie, vite-plugin-pwa : absents.

## mesures

### [1]
**quoi**: Durée du build complet (vite build + ocr-assets + sw-version)
**valeur**: vite 5,43 s ; total réel 5,88 s ; 1 964 modules
**commande**: cd /home/user/josan-app && (time npm run build) > …/agents/build.log

### [2]
**quoi**: Nombre de fichiers dans dist/assets / .js / .css
**valeur**: 121 / 115 / 0 (aucune feuille CSS : tout le style est du JS)
**commande**: ls dist/assets | wc -l ; ls dist/assets/*.js | wc -l

### [3]
**quoi**: Poids total JS brut / gz
**valeur**: 17 546 940 o (16,7 Mo) / 4 313 463 o (4,1 Mo)
**commande**: cat dist/assets/*.js | wc -c ; gzip -c chaque | awk sum

### [4]
**quoi**: Chunk de styles `stil` (styles.js + tablet.js) brut / gz
**valeur**: 1 137 118 o / 186 151 o
**commande**: wc -c dist/assets/stil-Bj4bpGms.js ; gzip -c | wc -c

### [5]
**quoi**: Chunk App (legacy/App.jsx) brut / gz
**valeur**: 1 490 888 o / 450 804 o
**commande**: wc -c dist/assets/App-GpliYbgg.js

### [6]
**quoi**: Chunk geteilt brut / gz
**valeur**: 3 162 411 o / 992 324 o
**commande**: wc -c dist/assets/geteilt-CCbyCjOI.js

### [7]
**quoi**: Chemin critique Dispo gz (index + runtime + vendor-start + App + geteilt + stil)
**valeur**: 1 826,6 Ko gz, 6 fichiers
**commande**: for f in …; do gzip -c | wc -c; done | awk

### [8]
**quoi**: Avertissements INEFFECTIVE_DYNAMIC_IMPORT du build
**valeur**: 32
**commande**: grep -c INEFFECTIVE_DYNAMIC_IMPORT build.log

### [9]
**quoi**: dist total (avec ocr/ 8 fichiers tesseract)
**valeur**: 50 Mo
**commande**: du -sh dist

### [10]
**quoi**: Taille de dist/index.html
**valeur**: 6,06 Ko (3,04 Ko gz), 3 balises script/modulepreload seulement
**commande**: vite output

### [11]
**quoi**: styles.js source : octets / lignes / lignes de commentaire pleines
**valeur**: 1 487 855 o / 21 440 / 1 864 (+ ≈ 579 Ko de commentaires CSS dans les gabarits, retirés au build par css-kommentare.mjs)
**commande**: wc -c ; grep -c '' ; grep -cE '^\s*(//|/\*|\*)'

### [12]
**quoi**: App.jsx : useEffect( / useState( / useMemo( / useCallback( / useRef(
**valeur**: 93 (motif `useEffect(`), 95 (motif `use…(`) / 263 / 141 / 9 / 69
**commande**: grep -c 'useEffect(' src/legacy/App.jsx ; grep -c 'useState(' …

### [13]
**quoi**: App.jsx : useQuery / sGet( / sSet( / faul( / import( / Suspense / memo(
**valeur**: 39 (37 appels) / 23 / 13 / 53 (58 cibles distinctes) / 74 / 0 / 0
**commande**: grep -c … src/legacy/App.jsx

### [14]
**quoi**: App.jsx : style={{ / className= / toast( / imports / lignes commentaires
**valeur**: 429 / 2 435 / 358 / 242 / 8 408
**commande**: grep -c 'style={{' ; grep -o 'className=' | wc -l ; grep -c 'toast(' ; grep -c '^import' ; grep -cE '^\s*//'

### [15]
**quoi**: Props reçues par PlanEdit
**valeur**: 43 (dont 10 setters d'état parent : setHinweise, setLnState, setStammdaten, mutiereStammdaten, setIst, setQualis, setMsgs, setWaState, setPlanKonflikte, + updateWeek)
**commande**: node -e (parse de la signature l.6934)

### [16]
**quoi**: Fichiers avec useQuery vs sGet( (hors __tests__)
**valeur**: useQuery : 96 fichiers (54 .jsx, 21/22 hooks.js) ; sGet( : 134 fichiers / 885 occurrences (24 .jsx)
**commande**: grep -rl 'useQuery\b' src | grep -v __tests__ | wc -l ; grep -rl 'sGet(' …

### [17]
**quoi**: Routes react-router dans src (hors tests)
**valeur**: 1
**commande**: grep -rn '<Route\b' src --include=*.jsx | grep -v __tests__ | wc -l

### [18]
**quoi**: Écrans Bereich/Zentrale/View extraits dans modules
**valeur**: 24 fichiers ; 48 modules ; 245 .jsx dans modules/*/components
**commande**: find src/modules -name '*Bereich*.jsx' -o -name '*Zentrale*.jsx' -o -name '*View.jsx' | wc -l

### [19]
**quoi**: Squelettes / shimmer / View Transitions / content-visibility dans les styles
**valeur**: 0 / 0 / 0 / 0
**commande**: grep -c 'skelett\|skeleton\|shimmer' src/styles.js src/styles/*.js ; grep -rn startViewTransition src

### [20]
**quoi**: @keyframes / prefers-reduced-motion dans styles.js (+ couches)
**valeur**: 39 (+16) / 25
**commande**: grep -c '@keyframes' src/styles.js

### [21]
**quoi**: Optimistic UI : onMutate / useMutation / mot « optimist »
**valeur**: 0 / 3 / 11 occurrences (4 dans App.jsx)
**commande**: grep -rn onMutate src | grep -v __tests__ | wc -l

### [22]
**quoi**: <LeseFehler usages / « nicht gemessen » / « Lädt …|wird geladen » dans App
**valeur**: 8 / 296 / 28
**commande**: grep -rl '<LeseFehler' src | grep -v __tests__ | wc -l ; grep -rn 'nicht gemessen' src | grep -v __tests__ | wc -l

### [23]
**quoi**: Images : <img dans src / loading="lazy" / vidéo login
**valeur**: 25 / 1 / rail-bg.mp4 1 811 099 o (différée 1,5 s, retirée à la connexion)
**commande**: grep -rho '<img[^>]*src=' src --include=*.jsx | grep -v __tests__ | wc -l

### [24]
**quoi**: Polices
**valeur**: inter-latin.woff2 48 256 o (preload) + inter-latin-ext.woff2 85 068 o (unicode-range), variable 400-900, swap
**commande**: ls -la dist/fonts

### [25]
**quoi**: Fichiers de bancs vitest / fichiers de bancs citant App.jsx / par numéro de ligne
**valeur**: 4 331 / 430 / 116
**commande**: find src -name '*.test.js*' | wc -l ; grep -rl 'App.jsx' src/__tests__ | wc -l

### [26]
**quoi**: MAX_ASSETS du Service Worker vs fichiers assets
**valeur**: 140 vs 121 (marge 19)
**commande**: grep MAX_ASSETS public/sw.js

### [27]
**quoi**: Boot documenté (banc local, STAND-30-10) kalt 390 / warm 390 / kalt desktop / warm desktop
**valeur**: 4,05–4,90 s (mitarbeiter 5,15 ✗) / 3,00–3,22 s (3/16 ≤ 3 s) / 3,83–4,20 s / 1,77–1,88 s
**commande**: docs/perf/STAND-30-10.md

### [28]
**quoi**: Repos (Ruhe) R35 prod-welt, 1er / 2e start
**valeur**: Dispo sans LN 4,8–5,0 / 4,5 s ; LN-profils 5,4–5,7 / 4,8–5,2 s ; MA 14,1 (3 écritures sans geste) / 3,3 s ; Mo lus 2,2 Mo Dispo, 0,3 Mo MA
**commande**: docs/R35-PERF-RENDU.md

### [29]
**quoi**: Supabase requests jusqu'à bedienbar (Dispo / MA) et vagues
**valeur**: 20–23 req / 5–6 vagues ; mitarbeiter 37 req / 8 vagues
**commande**: docs/PERF-BOOT-MESSUNG.md tableau

## problemes

### [1]
**titre**: Trois voiles d'attente successifs, aucun squelette
**detail**: #boot0 (index.html) → AuthGate « Lädt … » puis « Profil wird geladen … » (AuthGate.jsx l.1032-1070) → App `.boot` « wird geladen » (App.jsx l.3034-3040). Chacun est un plein écran navy avec barre : l'utilisateur ne voit rien de structurel (menu, en-têtes) avant `loaded`, qui attend la fenêtre de semaines + 25 clés + stammdaten (l.1498-1636). 0 squelette dans les 30 couches de style, 0 Suspense dans App. Le « menu à 2,6 s » mesuré est en fait le premier contenu réel.
**gravite**: haute
**ou**: src/AuthGate.jsx l.1032-1070 ; src/legacy/App.jsx l.3034-3040, 1498-1636

### [2]
**titre**: Le monolithe App.jsx tire 1,83 Mo gz avant le premier écran, pour tous les rôles
**detail**: App importe statiquement 51 repository/hooks/logic de modules (130 imports modules/) ; donc `geteilt` (992 Ko gz) est dans la hülle du boot pour un Mitarbeiter comme pour la Geschäftsführung. 32 INEFFECTIVE_DYNAMIC_IMPORT : des repositories que d'autres modules chargent paresseusement sont ramenés au boot par App. Warm 390 px est CPU-bound (script 0,93–1,33 s) : c'est le parse/exécution de ces 1,8 Mo, pas le réseau.
**gravite**: haute
**ou**: src/legacy/App.jsx l.1-242 (imports) ; build.log INEFFECTIVE_DYNAMIC_IMPORT ; docs/perf/STAND-30-10.md

### [3]
**titre**: Entrée mince Mitarbeiter (MaSchlank) éteinte en production
**detail**: maSchlankEntscheid rend AN uniquement sur hôte staging ; aucun VITE_MA_SCHLANK dans wrangler/.env. En prod le MA au téléphone charge App + geteilt (mesuré 14,4 s kalt avant EXT-52, 5,10–5,15 s kalt banc, seul rôle > 5 s).
**gravite**: haute
**ou**: src/lib/maSchlank.js l.28-35, 44 ; src/AuthGate.jsx l.1117

### [4]
**titre**: PlanEdit reçoit 43 props dont 10 setters du parent ; 294 useState dans un seul composant App
**detail**: Toute écriture du plan remonte dans l'état de App (l.1032) et redescend par props : un changement de n'importe lequel des 294 états re-rend l'arbre entier (0 `memo(`, 9 useCallback). Pas de store, pas de contexte découpé. C'est la cause structurelle du « long task » mesuré (1 031–1 349 ms Σ à 390 px).
**gravite**: haute
**ou**: src/legacy/App.jsx l.1032-1034, 5724, 6934

### [5]
**titre**: Deux modèles de données cohabitent sans frontière : sGet (885) et useQuery (96 fichiers)
**detail**: TanStack n'est qu'une couche d'invalidation : les queryFn appellent les repositories qui appellent sGet (KV). Le cache TanStack (30 s) et le cache de storage.js (MEM, geprueftWerte, spiegel) sont deux caches superposés avec deux politiques ; `cacheIdentitaet`/`cacheQuelle` les vident entièrement au moindre changement. Aucune mutation optimiste TanStack (0 onMutate, 3 useMutation) : l'optimisme vit dans des setState ad hoc d'App.jsx.
**gravite**: moyenne
**ou**: src/data/queryClient.js ; src/lib/storage.js l.461 ; src/modules/*/hooks.js

### [6]
**titre**: Lesefehler peu relayé à l'écran
**detail**: sGet ne jette jamais et rend le repli `[]`/`{}` ; seul `LeseFehlerHinweis` (8 usages) et le bandeau « Quelle fehlt » distinguent « vide » de « non lu ». Les ~240 autres écrans peuvent afficher « Keine Einträge » sur une lecture tombée (c'est l'Audit G6 37-2 lui-même qui le note).
**gravite**: moyenne
**ou**: src/lib/leseFehler.js ; src/components/LeseFehler.jsx ; grep '<LeseFehler' = 8

### [7]
**titre**: Aucune virtualisation de liste par bibliothèque, 4 usages du mécanisme maison
**detail**: `@tanstack/react-virtual` prévu (PLAN-V2 §4.1) n'est pas installé ; SichtbarZeilen (IntersectionObserver) n'est posé que sur Stundenlöhne et 3 autres ; les longues tables (Verwaltung, Statistik, LN-Management, Dokumentation) rendent tout. Mesuré avant correction : 7 406 nœuds, layout 1,36 s.
**gravite**: moyenne
**ou**: src/components/SichtbarZeilen.jsx l.1-30 ; package.json

### [8]
**titre**: Cinq minuteries et trois canaux temps réel concurrents dans App.jsx
**detail**: abgleich 20 s (l.1816), versionsTout 120 s (l.1824), zaehlen 1,5 s (l.3886), schlag 30 s (l.7069), uhrTick/maUhr 60 s (l.15495, 19543) + canaux app_state_rt, tabellen_rt, broadcast + reg.update() 60 s + Versionswache 5 min + backendFlag 5 min. Chacun est justifié par un défaut daté, mais aucun orchestrateur ne les coordonne ; au téléphone en arrière-plan seuls certains vérifient `document.hidden`.
**gravite**: moyenne
**ou**: src/legacy/App.jsx l.1810-1827, 3886, 7069, 15495, 19543 ; src/main.jsx l.131-139

### [9]
**titre**: Aucune transition entre écrans ; 358 toasts comme principal retour
**detail**: 0 startViewTransition, 0 Suspense ; les écrans paresseux apparaissent brutalement après leur chunk (« Lädt … » l.3144) ; le retour d'action est quasi exclusivement un toast (358 appels), y compris pour des succès silencieux.
**gravite**: moyenne
**ou**: src/legacy/App.jsx l.3144 ; grep toast( = 358

### [10]
**titre**: Styles : 1,14 Mo de JS (186 Ko gz) injectés en un seul <style> de ≈ 874 Ko de texte
**detail**: Le navigateur parse une feuille de 874 Ko à chaque démarrage (une seule fois depuis PERF 03.11, mais entière) ; aucune feuille .css émise par le build (0 .css dans dist/assets) : pas de cache CSS natif, pas de `<link rel=stylesheet>` parallèle au JS, le style arrive APRÈS App (NetzBand/LadeWache doivent être inline). 30 couches concaténées, la dernière gagne : spécificité par ordre.
**gravite**: moyenne
**ou**: src/styles.js ; src/styles/qualitaet.js ; src/hooks/useAppStil.js ; dist/assets/stil-*.js

### [11]
**titre**: SW : page servie du cache après 1,5 s même en ligne lente
**detail**: NETZ_FRIST_MS 1 500 ms : sur réseau lent une page vieille peut être servie (Versionswache 5 min corrige après coup avec un rechargement dur = clignotement). Deux mécanismes (sw neue-version, Versionswache) et trois gardes anti-boucle (neuladung 60 s, FaulerBildschirm diag:neuladen, boot-wache 12 s) se recoupent.
**gravite**: basse
**ou**: public/sw.js l.361, 435-454 ; src/lib/versionsWache.js

### [12]
**titre**: Registres de diagnostic de 4,1 Mo dans dist/assets
**detail**: gate-sweep (2,47 Mo) et seiten-abdeckung (1,68 Mo) sont des JSON de bancs importés paresseusement par DiagnoseView ; ils comptent dans MAX_ASSETS et dans le cache SW (cache-first /assets) une fois ouverts. Inoffensif pour le boot, mais 24 % du poids brut du dossier.
**gravite**: basse
**ou**: src/modules/diagnose/registerLaden.js l.33-34 ; dist/assets/gate-sweep-*.js

### [13]
**titre**: Images sans lazy-loading, logo en PNG
**detail**: 25 <img>, 1 seul loading="lazy" ; logo.png 22 Ko dans la coquille (OK) mais aucune image en WebP/AVIF ; vidéo 1,8 Mo du login différée mais toujours servie en mp4 unique.
**gravite**: basse
**ou**: grep <img src ; dist/*.png, rail-bg.mp4

## opportunites

### [1]
**titre**: Squelette de coquille dès AuthGate « Profil wird geladen » : barre latérale/haut fantôme du rôle mémorisé
**detail**: letzteRolleLesen() (lib/letzteRolle.js) connaît le rôle du dernier profil ; la navigation d'un rôle est pure (modules/schale/gruppen.js, startadressen.js). On peut rendre le squelette du menu + 3 cartes fantômes dès la session connue, et remplacer le troisième voile App `.boot` par le même squelette. Perceived performance sans toucher au chargement réel.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert la clause 453 principe 7 ; menus sacrés n°60 intacts (le squelette n'énumère rien, il préfigure) ; LadeWache 10 s (Hotfix 15) reste autour.

### [2]
**titre**: Activer MaSchlank en production (VITE_MA_SCHLANK=an)
**detail**: Mécanique déjà bancée (r355-ma-schlank-*), 1,4 Ko gz, sept Reiter immédiats, App chargée derrière sans Suspense. Gain mesuré attendu MA kalt : de 5,1 s à < 5 s et ≈ 9 s sur Slow 4G. Un seul réglage de build.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Inhaber K4-MA-SPINNER « Die Mitarbeiter-App dreht und funktioniert nicht » ; objectifs warm ≤ 3 s / kalt ≤ 5 s (Koordinator #43 P4) ; Entscheid #20 6480818663 (Prod AUS) à renverser explicitement.

### [3]
**titre**: Généraliser la « Schale » à tous les rôles : coquille par rôle (menu + en-tête) hors App, App chargée derrière
**detail**: Même patron que MaSchlank (imports uniquement du start-chunk : react, i18n, FaulerBildschirm, tokens) étendu aux 15 rôles Dispo : le menu sacré est visible et cliquable en < 1 s, App arrive derrière. C'est le palier 3 du strangler fig par la coquille plutôt que par les routes.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Menus sacrés n°60 (mêmes IDs, noms, ancres que App.jsx) ; Remount-Befund K4 29.10 (la weiche ne doit pas sauter sous une app en cours).

### [4]
**titre**: Rendre les 51 imports statiques de repositories dynamiques dans App.jsx (par Zentrale)
**detail**: Chaque Zentrale (Lohn, LN, Material, Fuhrpark, Statistik …) charge déjà son écran par faul() mais App importe son repository/hooks statiquement : les 32 INEFFECTIVE_DYNAMIC_IMPORT disparaissent, `geteilt` (992 Ko gz) se scinde, la hülle du boot tombe pour les rôles qui n'ouvrent pas ces Zentralen. Le plan de chunks depuis le graphe suit tout seul (chunk-plan.mjs : « wandert ein Modul … wandert es beim nächsten Build von selbst »).
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert la clause 58/79 (shell léger) et le budget Dispo ≤ 3 Mo (R35) ; contrarie la contrainte zeilenneutral (430 bancs citent App.jsx) → à faire par lignes neutres ou avec mise à jour des bancs.

### [5]
**titre**: Émettre styles.js en vraie feuille .css au build (plugin : extraire le gabarit → dist/assets/stil-<hash>.css + <link rel=stylesheet>)
**detail**: Le texte CSS est statique (0 effet de bord à l'import, main.jsx l.15-16). Une feuille .css est parsée par le moteur CSS en parallèle du JS, mise en cache nativement, et disponible AVANT App (NetzBand/LadeWache/MaSchlank pourraient utiliser les classes). styles.js reste la source (Wortlaut-Belege), seul le build change — même logique que css-kommentare.mjs.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert P18 (commentaires au dépôt, pas au paquet) ; CSP style-src 'unsafe-inline' pourrait même se resserrer.

### [6]
**titre**: Découper l'état d'App : un store par domaine (useSyncExternalStore comme planSpeicherWarten.js) et PlanEdit alimenté par contexte
**detail**: Les 43 props de PlanEdit et les 294 useState sont le levier des long tasks. Palier : 1) contextes Session/Ui/Plan (PLAN-V2 §4.1 nomme déjà trois contexts) ; 2) `memo()` sur les 66 composants module ; 3) PlanEdit lit `week/conf/antraege/…` via hooks. Réduit le re-rendu global à chaque frappe.
**cout**: grand
**risque_regression**: fort
**respecte_wortlaut**: Sert PLAN-V2 §4.1 (strangler fig palier 3) ; menace les bancs qui montent App entier (430 fichiers).

### [7]
**titre**: Unifier les deux caches : queryFn lisant sGet avec `staleTime: Infinity` + invalidation exclusivement par le temps réel (déjà câblé)
**detail**: Aujourd'hui une clé peut être relue trois fois (TanStack stale 30 s, storage gleicheVersion, filet 120 s). Fixer une politique : la version serveur (CAS) est la seule vérité de fraîcheur → TanStack ne refetch que sur invalidation. Supprime des requêtes « parasites » et des redessins.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Clause 531 (« arrange la synchronisation ») ; n°211 (tables par domaine) inchangé.

### [8]
**titre**: Mutations optimistes systématiques avec rollback (TanStack onMutate) pour Bestätigung, Todo, Chat, Material-Ausgabe
**detail**: PLAN-V2 §4.1 l'exige (« optimistic updates (Bestätigung instantanée, rollback si échec) ») ; 0 onMutate aujourd'hui. Le texte WARTET_TEXT (ehrlicheRueckmeldung) reste la vérité quand la clé est en file.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: W1-f « Ehrliche Rückmeldung » : le toast ne doit pas dire « gespeichert » avant le verdict → l'optimisme doit rester visuel (état ‘wird gesendet’), jamais textuel.

### [9]
**titre**: Généraliser LeseFehlerHinweis / LeerOderFehler à tous les états vides (≈ 240 écrans)
**detail**: Un composant `Leer` unique (icône, phrase, action) qui bascule en fehler via useLeseFehler(quelle) ; remplace les `<div className="empty">` dispersés. Perçu : « l'app sait quand elle n'a pas lu ».
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Audit G6 37-2 (K4-L-FEHLERTEXTE) ; principe « nicht gemessen, jamais zéro ».

### [10]
**titre**: Préchargement au survol / au focus des entrées de menu (import() du chunk de la Zentrale)
**detail**: Aucun onMouseEnter/onPointerEnter → import() aujourd'hui ; les cibles faul() sont connues (58). Un `vorladen` par entrée de menu (desktop : hover ; mobile : touchstart) masque 100–300 ms de chunk à chaque changement d'écran. imLeerlauf existe déjà (4 usages).
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Menus sacrés n°60 : aucune entrée ne change, seul un gestionnaire s'ajoute.

### [11]
**titre**: Transitions d'écran légères (View Transitions API avec repli, prefers-reduced-motion déjà respecté 25×) et Suspense local par Zentrale
**detail**: Remplacer « Lädt … » (l.3144) par un squelette de la Zentrale cible + fondu 150 ms ; document.startViewTransition quand disponible.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Ne touche aucune clé-texte ; ZugVideo montre déjà la doctrine reduced-motion.

### [12]
**titre**: Virtualisation des grandes tables avec @tanstack/react-virtual (prévu PLAN-V2 §4.1) ou extension de SichtbarZeilen
**detail**: Cibles : VerwaltungBereich (126 Ko), StatistikBereich (131 Ko), LnManagementView, DokumentationBereich, Verlauf. SichtbarZeilen a prouvé ×5 sur les nœuds.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: PLAN-V2 §4.1 dépendances « Rien d'autre » : react-virtual y est explicitement autorisé.

### [13]
**titre**: persistQueryClient → IndexedDB (prévu §4.1) pour un warm start sans attente de données
**detail**: Le miroir localStorage (5 Mo) est saturé (eventlog_archiv exclu pour cela) ; IndexedDB (outboxIdb existe déjà) permettrait d'hydrater les 25 clés BOOT_ZUSTAND + semaines avant le réseau, puis de revalider par version. Warm 390 passerait sous les 3 s si le CPU est traité en parallèle.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: PLAN-V2 §4.1 (« persistQueryClient → IndexedDB ») ; S57 tunnel ; attention clause 68 (données démo jamais relues) et W2 A04 (cache par identité).

### [14]
**titre**: Images : WebP/AVIF + loading=lazy par défaut ; vidéo du login en 2 débits ou remplacée par l'affiche animée CSS
**detail**: rail-bg.mp4 1,8 Mo est différé mais reste le plus gros média ; sur Slow 4G il concurrence encore le SW/polices après 1,5 s si la connexion traîne.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Aucune décision du propriétaire sur la vidéo relevée ; R3.5 (4)(c) a déjà tranché « affiche d'abord ».

### [15]
**titre**: Simplifier la pile de rechargement (neuladung + FaulerBildschirm + Versionswache + boot-wache) en un seul module `aktualisierung.js` avec une seule garde et un seul texte
**detail**: Quatre gardes anti-boucle, trois textes différents (« Neue Version verfügbar … », « Das Laden dauert zu lange », « App aktualisiert »). Un seul état d'app « Version » affiché dans la coquille.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Wortlaut 371 (update automatique, sans clic) ; 14.10 (« jamais sous les doigts ») ; 03.11 Safari (hartNeuLaden) — tous à conserver mot pour mot.

## contraintes
- Zeilenneutral : 430 fichiers de bancs citent src/legacy/App.jsx, 116 par numéro de ligne ; AuthGate.jsx est cité par numéro de ligne (l.909, commentaire l.30) ; main.jsx garde ses imports « sur cette ligne pour ne décaler aucune citation ». Toute refonte doit soit préserver les lignes citées, soit mettre à jour les bancs en même temps.
- Bancs du plan de chunks : src/__tests__/k4-chunk-plan.test.js (rechte.js dans l'entrée, spaet hors boot, stil/vendor-start séparés), r35-chunk-gruppen.test.js (ordre et priorités des 6 groupes), r355-css-kommentare-build.test.js, k4-asset-grenze (≤ MAX_ASSETS 140 : 121 aujourd'hui, 19 de marge → chaque nouvel écran paresseux en consomme un).
- Bancs de boot : scripts/r355/boot-zeit.mjs (seuil 5 000 ms kalt), warm-zeit.mjs (3 000 ms), ma-boot-bank.mjs (budget MA 600 Ko gz avec ma_schlank AN), scripts/k4/boot-messung.mjs ; critère « bedienbar » = plus de `.boot`, navigation `nav.side-nav`/`.ma-nav`/`nav.tabbar` présente, aucun texte « Lädt … / wird geladen » → un squelette ne doit pas contenir ces mots, et les sélecteurs de nav doivent survivre.
- Les mécanismes de sécurité du démarrage sont des décisions datées à conserver : LadeWache 10 s (Hotfix 15, Inhaber), boot-wache 12 s, S57 tunnel (profil mémorisé par appareil), S70 (login sans réponse), n°338/339 (session expirée dite), W2 A04 (cache vidé au changement d'identité), 14.10 deux portes/deux mondes (Wortlaut 550).
- Service Worker : KERN précaché un par un, gardes fehlgeleitet/abgelehnt/206, `?frisch` laissé passer, `/index.html` copie unique, skipWaiting + message neue-version (14.10 : ne jamais recharger sous les doigts), MAX_ASSETS ; ne pas désinscrire le worker (abonnement push attaché).
- Lecture des données : sGet ne jette jamais (très nombreux appelants), repli copié (repliKopie), saisie en file passe devant le serveur (S10), MEM jamais rendu par référence (S085-5), miroir exclu pour file:/foto:/backup:/eventlog_archiv (quota 5 Mo) ; sGetViele ≤ 60 clés ; BOOT_ZUSTAND est une liste ordonnée dont un banc vérifie l'égalité avec la déstructuration d'App.jsx l.1575.
- Temps réel : debounce 500 ms/topic du broadcast est « OBLIGATOIRE » (tenue à 200 MA) ; tabellenBuendler 250/1500 ms ; alleDrossel 15 s ; kuerzlichGeschrieben ignore l'écho propre ; le canal n'interrompt jamais un abonné.
- Mise à jour : Wortlaut 371 (automatique, sans acceptation), 02.10 (la saisie fait attendre, jamais pour toujours), 14.10 (« ça le déconnecte » → annonce, pas navigate), 03.11 Safari (hartNeuLaden vide josan-cockpit-*), garde 60 s anti-boucle, sessionStorage par onglet.
- Hors-ligne : OfflineLeiste ne s'affiche que s'il y a quelque chose à dire ; les saisies d'un autre compte se disent sans jamais s'envoyer (S86) ; kollision/verweigert attendent un OK explicite ; « sitzung » repart seule (14.10) ; WARTET_TEXT remplace « gespeichert » quand la clé est en file (W1-f).
- Doctrine des textes : la clé EST le texte allemand ; « nicht gemessen » jamais zéro ; LeseFehler « Konnte nicht geladen werden — … nicht unbedingt leer » ; les textes de LadeWache (TEXTE) sont lus par un banc.
- Dépendances : PLAN-V2 §4.1 n'autorise que react-router, @tanstack/react-query (+ persister), @tanstack/react-virtual, dexie, vite-plugin-pwa — « Rien d'autre » ; aucun CDN tiers (CSP, _headers), polices auto-hébergées (12.09).
- Styles : styles.js ne doit avoir aucun effet de bord à l'import (main.jsx importe tokens.js tôt) ; tokens.js doit rester dans vendor-start (STIL_TOKENS) ; les 30 couches de qualitaet.js sont ordonnées (la dernière gagne) ; css-kommentare.mjs ne retire que des commentaires complets dans un seul TemplateElement.
- Le QueryClient est un singleton au-dessus d'AuthGate : queryKeys sans compte ni backend → cacheIdentitaet/cacheQuelle vident tout ; toute persistance (IndexedDB) devra porter identité et carte read_from.
- Démo : setDemo oublie ce que la démo a écrit (Wortlaut 68) ; DEMO = tout en mémoire, aucun abonnement temps réel (broadcast no-op).

## citations_proprietaire

### [1]
**mot_pour_mot**: l update de l app doit se faire automatiquement.. ce n est pas nécessaire que quelqu un l accepte.. ça doit se faire automatiquement..
**ou**: src/lib/updateOhneKlick.js l.2-4 (Wortlaut 371)
**date**: 02.10.2026
**statut**: appliqué (sw.js skipWaiting, nachDerEingabe, planeNachholen)

### [2]
**mot_pour_mot**: quand on fait un update pendant que quelqu'un travaille, ça le déconnecte
**ou**: public/sw.js l.165-166
**date**: 14.10.2026
**statut**: appliqué (le worker annonce `neue-version`, la page recharge après la saisie)

### [3]
**mot_pour_mot**: un changement doit s'appliquer en Echtzeit sans demander mon avis
**ou**: src/lib/storage.js l.20 (HALTEGRUENDE)
**date**: 14.10.2026
**statut**: appliqué (« sitzung » ne retient plus la file)

### [4]
**mot_pour_mot**: Attention à Safari : lorsqu'il y a un update c'est difficile de neu laden l'app […] après l'update ça doit être possible d'ouvrir l'app sur chaque browser
**ou**: src/lib/hartNeuLaden.js l.2-4
**date**: 03.11.2026
**statut**: appliqué (hartNeuLaden, alteSeitenWeg, copie unique /index.html)

### [5]
**mot_pour_mot**: la barre de navigation est problématique en fonction des browser et de la cache ou de ce qui est resté en cache dans le server … la barre est schief … ignorer tout ce qui était en attente dans le server et commencer à zéro
**ou**: src/lib/versionsWache.js l.3-6
**date**: 04.11.2026
**statut**: appliqué (Versionswache 5 min, ?frisch, hartNeuLaden)

### [6]
**mot_pour_mot**: force toujours la première ouverture de l'application à l'accueil.. après une déconnexion et une reconnexion... une reconnexion après une déconnexion pour la disposition doit toujours erstmal mener à l'accueil
**ou**: src/lib/startAnsicht.js l.2-5
**date**: 05.11.2026
**statut**: appliqué (replaceState au démarrage/connexion/déconnexion ; « sinon ça peut tourner indéfiniment et créer des loop »)

### [7]
**mot_pour_mot**: Die Mitarbeiter-App dreht und funktioniert nicht; die Anmeldung funktioniert nicht.
**ou**: src/lib/ladeWache.js l.4-5 (K4-MA-SPINNER Hotfix 15)
**date**: 30.10.2026
**statut**: appliqué (LadeWache 10 s, boot-wache 12 s, ladeGrund)

### [8]
**mot_pour_mot**: l'application en production fait longtemps dans wird geladen
**ou**: public/_headers (bloc 13.09.2026)
**date**: 13.09.2026
**statut**: appliqué (Cache-Control immutable sur /assets et /fonts)

### [9]
**mot_pour_mot**: l'app doit ignorer les systèmes de traduction automatique … la seule langue sur l'app c'est l'allemand
**ou**: index.html (commentaire avant <body>)
**date**: 04.11.2026
**statut**: appliqué (translate=no, notranslate, meta google)

### [10]
**mot_pour_mot**: Ne charge pas toutes les années en une seule fois. Utilise une navigation performante : pagination ; sélection de période ; chargement progressif ; filtres.
**ou**: src/lib/ladeplan.js l.2-4 (Bloc 4, mission 48)
**date**: non datée dans le fichier
**statut**: appliqué (wochenFenster −240/+420 j, vagues de 20)

### [11]
**mot_pour_mot**: chaque processus a sa propre table, il ne doit plus y avoir de problème de collision
**ou**: src/data/backendFlag.js l.1-2 (Wortlaut n°211)
**date**: non datée dans le fichier
**statut**: en cours (read_from par domaine ; 4 domaines câblés + kvs: dual/tables)

### [12]
**mot_pour_mot**: arrange la cloche interne, la synchronisation, notification dans l app
**ou**: src/lib/echtzeitAbgleich.js l.2-3 (Wortlaut 531)
**date**: 10.10.2026
**statut**: appliqué (collecteur de rafale, relevé 20 s)

### [13]
**mot_pour_mot**: quand on va enlever le mode démo, toutes les données des tests ne doivent pas être considérées
**ou**: src/lib/storage.js l.58-59 (Wortlaut 68)
**date**: non datée dans le fichier
**statut**: appliqué (DEMO_GESCHRIEBEN oublié à la bascule)

### [14]
**mot_pour_mot**: le cadre du panel login est surdimensionne en version mobile
**ou**: src/AuthGate.jsx CSS @media(max-width:560px)
**date**: 24.09.2026
**statut**: appliqué

### [15]
**mot_pour_mot**: warm ≤ 3 s, kalt ≤ 5 s bis zur ersten bedienbaren Ansicht
**ou**: docs/perf/STAND-30-10.md (Ziele des Inhabers, via Koordinator #43 P4)
**date**: 30.10.2026
**statut**: partiellement atteint (banc local : 3/16 rôles satisfont les 4 cibles ; warm 390 px 3,00–3,22 s ; mitarbeiter kalt 390 px 5,15 s)