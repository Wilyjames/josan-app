# RAPPORT — M1.ba-10 · audit métier transversal + tour de tous les écrans

Branche `m1/ba-10-transversal-1111`, neuve depuis `origin/coord/train-ecrans-5` @c15b37dde7 (express 32i).
Local seulement : build `npm run build` (adresse Supabase fictive), banc PGlite `scripts/r33/boot-bank` (welt + PgRest), Chromium, tout réseau hors 127.0.0.1 coupé. Aucun geste prod / staging.

## 1. Ne rien refaire — ce qui existe déjà
| sujet | où | suite donnée |
|---|---|---|
| Tutorial (13 chapitres, 16 profils, téléphone) | branche vivante `a/mod-tutorial-1111` (17 commits devant, touche `TutorialSpieler.jsx`, `hostGesten.js`, `SeitenFuehrung.jsx`) ; audit `M1.r23` | non touché, cité |
| PWA (rechargement pendant la photo) | `a/mod-pwa-1111` fondu ; `a/rev-pwa-1111` (RAPPORT seul) | rien à refaire |
| Hors ligne, tous profils | `m2/p-off-f/-l/-c-1111` (M2.chef-profils-b) — aucun ne touche `ma-vorrat.mjs` ni `sw.js` | ma correction ne les recoupe pas |
| Navigation N1–N6 (clauses 407/417) | `NavFaden.jsx`, `Tastenblatt.jsx`, `lib/navigation/merkliste.js`, `GlobalSearch.jsx` (récents/favoris) | mesuré au navigateur, OK (§2) |

## 2. Tableau d'audit — exigence → écran → verdict
| exigence (Wortlaut) | écran / fichier | verdict | preuve |
|---|---|---|---|
| 417 « l'adresse dans le chemin » | coque, `lib/navigation/adresse.js` | OK | Entrée sur un résultat → `/plan/kw29-2026/kasten-0` ; Retour navigateur → `/plan/kw29-2026`, écran rempli (3270 car.) |
| 417 « le fil d'Ariane toujours visible sous le titre » | `src/modules/navigation/NavFaden.jsx`, App.jsx:5593 | OK | 1440 : « Disposition › Wochenplan › KW 29 › ☆ 🔗 Link kopieren » ; 390 : « ‹ Disposition › Wochenplan › KW 29 ☆ 🔗 », 390×55 px sous le titre |
| 417 « la loupe existante s'étend » (palette, clavier seul) | `src/components/GlobalSearch.jsx`, `lib/globalSuche.js` | **FAUX (en partie)** | Ctrl K ouvre le champ, focus dedans ✓ ; « Karls » → « 🛠 Karlsruhe Gbf » → Entrée ouvre **KW 29 (juillet)** alors que la Baustelle est planifiée en KW 46 (semaine courante). Cause `src/lib/globalSuche.js:182-190` (premier du tableau = plus ancien). Routé à A (§4, F-2) |
| 417 « récents et favoris, sur l'appareil, groupe Favoriten en tête » | `lib/navigation/merkliste.js`, App.jsx:5033, `GlobalSearch.jsx:118` | OK | étoile ☆ dans le fil, « Zuletzt geöffnet » / « Favoriten » dans la palette |
| 417 « le jeu court de raccourcis » | `src/modules/navigation/Tastenblatt.jsx` | OK | « ? » ouvre « Tastenkürzel : Ctrl K, Alt ←, Alt →, / » ; Échap ferme |
| 417 « au téléphone, barre du bas inchangée, loupe en haut, geste retour » | `maTabbar/MaNav.jsx`, burger + `side-suche` | OK | MA 390 : 6 onglets ; Dispo 390 : loupe dans le tiroir, fil avec « ‹ » |
| 24 « hors ligne : consulter le planning et préparer les Anfragen sans réseau » | `components/OfflineLeiste.jsx`, `public/sw.js`, `scripts/lib/ma-vorrat.mjs` | **INCOMPLET → CORRIGÉ** | bandeau « Kein Netz … Du siehst zuletzt geladene Daten » ✓ ; hors ligne (2ᵉ ouverture en ligne puis coupure), **Tank** et **Material** du MA tombaient (« Failed to fetch dynamically imported module KraftstoffEinstieg / MaterialMaEinstieg »). Corrigé (§4, F-1) : 6/6 onglets MA hors ligne |
| 24 (côté Dispo) | écrans faul du bureau (Postfach, Datencenter, Unterkunft, Notation, Material, Anträge) | INCOMPLET (observation) | jamais visités en ligne, ils montrent hors ligne un repli propre « Keine Verbindung — dieser Bereich wird geladen, sobald das Netz zurück ist. Nichts ist verloren. » — pas d'écran blanc. La clause vise le chantier (MA) : je n'élargis pas le précache du bureau (poids pour tous) ; tranché par analogie avec la décision faul-hors-ligne du 06.11 (MA seul) |
| 346 « chaque profil a en haut un onglet Tutorial » | menu « Tutorial », `lib/tutorial/kapitel/*.js` | OK | 16 fichiers de chapitres (un par profil + gemeinsam) ; point « Tutorial » en tête du menu Dispo, « onTutorial » côté MA |
| 357/360/361/373 tutorial au téléphone, premium, enrichi | `src/modules/tutorial/*` | cité, non refait | branche vivante `a/mod-tutorial-1111` |
| PWA mise à jour sans perte | `src/modules/pwa/neue-version.js`, `updateHinweis.js` | OK | 558 bancs de mes modules verts au départ |

## 3. Tour complet de tous les écrans — erreurs vues
Script `tour.mjs` (scratchpad ; réutilise `welt.mjs` + `pgrest.mjs`) : connexion de chaque profil, clic de chaque point du menu (et de la tabbar / barre latérale MA), à 390, 820 et 1440 px.

| mesure | valeur |
|---|---|
| passages (profil × largeur) | 50 (16 profils × 3, MA rejoué avec le bon sélecteur) |
| vues ouvertes | 2164 |
| `pageerror` (exception JS) | **0** |
| écrans blancs (< 40 car.) | **0** |
| débordement horizontal (> 4 px) | **0** |
| temps par vue (jusqu'au calme réseau) | médiane 754 ms · p95 1059 ms · max 2070 ms |
| erreurs console / réseau | uniquement des artefacts du banc (ci-dessous) |

Artefacts du banc, pas des fautes de l'app : géocodage externe (`nominatim`, `photon`) coupé par le banc ; `functions/v1/admin-accounts` absent du double (404) ; `storage.objects` absent de PGlite (`app_speicher_statistik`, 400) ; `papierkorb?select=…vorlage:daten->>vorlage` refusé par `pgrest.mjs` (« Bezeichner », P0001) alors que PostgREST accepte `alias:col->>clé` — écrans Personal / Schulungen à 390/820 (master, chefin, verwaltung).

Observations routées (pas dans mes modules) :
- O-1 `scripts/r33/boot-bank/bank.mjs:274` : le sélecteur `NAV` ne connaît ni `nav.mx-tabbar` ni `.mx-side` (tabbar / barre latérale du MA actuel) → le rundgang du Wächter visite **0 vue** du MA (mesuré : « 0 Punkte »). Ajouter `nav.mx-tabbar button, .mx-side button`.
- O-2 `scripts/r33/boot-bank/pgrest.mjs:20` : accepter `alias:col->>clé` dans `select` (sinon faux 400 sur Papierkorb).
- O-3 `src/main.jsx:37-48` : le badge « ⚠ STAGING · TEST » (fixe, bas-droite) couvre le libellé de l'onglet « Material » de la tabbar MA à 390 px sur staging (cliquable : `pointer-events:none` ; absent en prod).
- O-4 banc rouge préexistant sur la tête du train : `src/lib/__tests__/wortlaut-477-notifikationen.test.js` « ⑦ chez l'Administrator … » (rouge sans aucune modification de ma part).

## 4. Fautes trouvées / corrigées / routées
| n° | faute | où | état |
|---|---|---|---|
| F-1 | Hors ligne, onglets Tank et Material du MA ne s'ouvrent pas ; 6 écrans faul rendus par le MA absents du vorrat du SW (`KraftstoffEinstieg`, `MaterialMaEinstieg`, `MaTeamKanaele`, `AlleMitarbeiterKanal`, `ProfilMaquette`, `LageMitarbeiter`) | `scripts/lib/ma-vorrat.mjs` (PWA / hors ligne, mon domaine) | **corrigé** db9d64262d — banc `src/modules/pwa/__tests__/ba10-ma-vorrat-vollstaendig.test.js` rouge (2 ×) → vert ; inventaire figé de `src/__tests__/faul-hors-ligne/sw-ma-vorrat.test.js` étendu de 14 à 20 (la liste est l'objet du changement, aucune borne relâchée) ; navigateur : 6/6 onglets MA hors ligne, 0 erreur |
| T-09 (M2) | Deux onglets du même compte : l'onglet sans geste se ferme à 25 min et la sortie (signOut local) ferme aussi l'onglet actif | `src/components/SitzungsWache.jsx` (battement) | **corrigé** — le battement relit le tampon partagé du compte et reprend un geste plus récent (jamais au-delà de « maintenant ») ; banc M2 `T-09-sitzungswache-zwei-tabs.rouge.test.jsx` rouge → vert ; témoins `ba10-t09-sitzungswache-geteilt.test.jsx` (onglet seul se ferme toujours ; tampon d'un autre compte sans effet ; tampon futur ramené) verts avant et après |
| T-10 (M2) | Le bandeau hors ligne promet « nichts geht verloren » quand la file n'est qu'en mémoire (quota plein, `nurImSpeicher`) | `src/components/OfflineLeiste.jsx` | **corrigé** — `wartetText(n, nurImSpeicher)` : « … nur in diesem Fenster gespeichert: bitte nicht neu laden, bis das Netz zurück ist. » ; banc M2 `T-10-…rouge` rouge → vert ; `ba10-t10-offlineleiste-nur-im-speicher.test.js` 4 × → vert ; texte d'avant inchangé mot pour mot quand la file est sur le disque |
| T-11 (M2) | La Grenze d'un écran faul affiche le message JS brut anglais | `src/components/FaulerBildschirm.jsx:150` | **corrigé** — `grenzFehlerText(fehler)` passe par `lib/fehlerKlartext.js` ; non allemand → « Ein unerwarteter Fehler ist aufgetreten. » ; original en console ; banc M2 `T-11-…rouge` rouge → vert ; `ba10-t11-fauler-bildschirm-klartext.test.jsx` 5 × → vert |
| F-2 | La loupe ouvre une Baustelle dans sa plus ancienne semaine (KW 29) au lieu de la semaine courante (KW 46) | `src/lib/globalSuche.js:182-190` (compte A) | **routé** à A, RENDU « FAUTE … », patch collé ; banc `src/modules/suche/__tests__/ba10-baustelle-woche.rouge.mjs` rouge aujourd'hui, vert avec le patch (vérifié sur copie locale, fichier remis intact) |

## 5. Bancs joués
- `npx vitest run src/modules/{navigation,schale,suche,tutorial,tutorial-integriert,pwa,phasec} src/components src/hooks` : 58 fichiers, 558 tests, 0 (départ).
- `npx vitest run src/modules/pwa src/__tests__/faul-hors-ligne` : 11 fichiers, 121 tests, 0 (après F-1).
- `npx vitest run src/lib src/modules/suche src/components` avec le patch F-2 : 645 fichiers, 7467 tests, 1 rouge = O-4 (préexistant, même rouge sans patch).
- `node src/modules/suche/__tests__/ba10-baustelle-woche.rouge.mjs` : 1 (rouge voulu) ; 0 avec le patch.

Migrations : aucune.

Les trois bancs rouges de M2 (`src/__tests__/audit-transverse-1111/T-09/T-10/T-11`) sont repris tels quels (contenu identique à `m2/audit-transverse-1111` @5dfc9a1499 : la fusion ne peut pas entrer en conflit) et sont verts sur cette branche.

## POINT D'ARRÊT
F-1 livré et poussé ; F-2 routé à A. Prochain pas : (a) fusionner la prochaine tête « TRAIN n en prod » ; (b) passe « textes faux ou anglais » et « double envoi » sur les écrans de mes modules (non commencée) ; (c) verdict de A sur F-2.
