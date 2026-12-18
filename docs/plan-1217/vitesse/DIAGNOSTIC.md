# VITESSE 1218 — DIAGNOSTIC : ce que le démarrage charge et calcule

Ordre de la coordination (18.12, Chefin : « les écrans du jumeau doivent être ultra rapides, l'application aussi… surtout
au démarrage »), point 2. Base `origin/reprise/pose-1217-k` 104d32ce51. Chaque chiffre sort d'un banc de
`scripts/vitesse-1218/` (build réel, clés de prod), rien d'estimé.

## 1. Le JS chargé au démarrage (`analyse.mjs`, `graphe.mjs`, `schnitte.mjs`)

- Page de connexion : 3 fichiers, 1 040 Ko bruts / 316 Ko gz. Rien du jumeau, de la V2, de la Vernetzung ni du Planspiel.
- Mais AuthGate précharge l'app PENDANT la connexion (`appVorladen`) : la fermeture statique du morceau `App` pèse
  13 945 Ko bruts / 3 815 Ko gz (geteilt 8,7 Mo, stil 2,2 Mo, App 2,0 Mo, vendor 1,0 Mo). Sous Fast 3G, c'est ≈ 21 s de
  téléchargement et l'essentiel des 36-40 s avant que la page de connexion réponde (analyse + compilation : 9,2 s de
  CPU sous ×4, le premier poste du profil).
- Dans ces 13,9 Mo : jumeau (zwilling*) 2 093 Ko, Planspiel 1 288 Ko (presque tout = `planspiel1215/lesen/ablaeufeV2_1216.gen.json`,
  151 Ko gz), Vernetzung 470 Ko, V2 330 Ko.

### Pourquoi le jumeau est dans `geteilt`
`geteilt` (scripts/lib/chunk-plan.mjs) = le partagé de la « Hülle » du démarrage : fermeture statique de l'entrée, puis
fermeture statique de chaque `import()` fait PAR le démarrage. Les chemins (graphe.mjs --huelle) :

- `main.jsx → backendFlag.js → vernetzung/leserRpc.js → pontHoerer.js ~> pont.js` : le pont (clé `vernetzung:pont_1218`,
  **AUS en prod**) est un import() du démarrage ; toute sa fermeture entrait dans la Hülle → **≈ 0,9 Mo bruts** dans
  `geteilt` pour une clé éteinte. **Corrigé au lot 1** (relais `pontLaden.js`).
- `App.jsx → smart/Lage.jsx → zwillingRegler/leitstand/Leitstand.jsx → v2/ansicht/V2LageKopf.jsx …, planspiel1215/host/vues/…` :
  la Lage est l'écran de départ de la Chefin et porte le Leitstand, Mein Zwilling (accueil), les vues Planspiel et la tête V2.
- `App.jsx → zwillingRegler/etape5/ZwillingModulBand.jsx → WasWaerePanel → tagesbericht/wasWaere.js → lib/zwilling/ablaufNetz.js
  → katalogTor.js → ablaeufeV2_1216.gen.json` : le catalogue du jumeau (clé `concept:jumeau_ablaeufe_1216`, AN en prod) est lu
  de façon SYNCHRONE par `katalogFuer` ; le rendre asynchrone = refonte de 5 lecteurs, non faite.

### Ce qui a été essayé et retiré (mesuré, plus lent)
- La bande Zwilling (`ZwillingModulBand`, 202 Ko) et les hôtes f5b (79 Ko) à la demande (`faul`) : la bande est montée sur
  CHAQUE écran, même quand elle ne rend rien (elle dépose le monde pour la voix et l'aperçu d'impact, `zwillingMelden`, clé
  `zwilling:raccord_7_1213` AN) ; son morceau à la demande se chargeait donc au démarrage ET tirait `geteilt-spaet`
  (3 Mo bruts). Mesuré (1280, CPU ×4, Fast 3G) : menu +0,9 s, +300 Ko dans la vague. Retiré.
- Règle tirée : un composant monté au premier écran ne gagne rien à être paresseux ; seul ce qui n'est PAS monté (écran
  absent, clé AUS) doit sortir de la Hülle — et sortir de la Hülle envoie son partagé dans `geteilt-spaet`, que les écrans
  à la demande (et le préchargement après connexion) chargent ensuite.

## 2. Le CPU du démarrage (`messen.mjs --profil`, CPU ×4, connexion → calme, temps propre par fichier source)

Total 24,9 s d'échantillons dont 9,2 s « program » (analyse/compilation du JS) et 3,8 s d'attente.

| fichier | temps propre | d'où |
|---|---|---|
| `src/lib/dates.js` | 1 785 ms | 1 616 ms appelés par `lib/lohn.js` (l. 1076), lui-même appelé par `lib/woche.js` `weekEinsaetze` (l. 835) |
| `src/lib/storage.js` | 1 449 ms | le magasin (lectures, fusion) ; 269 ms par `lib/dokument/ablage.js nachfuehren` |
| `react-dom` | 805 ms | rendu |
| `src/lib/entscheidungen.js` | 382 ms | `lib/kompass.js` (194 ms), App.jsx |
| `src/hooks/useAppStil.js` | 318 ms | |
| `planspiel1215/lesen/geschichten.js` | 294 ms | `planspiel1215/host/leser.js` (vues Planspiel de la Lage) |

**Le premier poste de calcul est `weekEinsaetze(week)` (lib/woche.js)**, recalculée pour la même semaine par six appelants
au démarrage : jumeau `leitstand/kette.js` (221 ms, via ProfilZieleVoll), `unterkunft/pruefung.js` (203 ms),
`lib/checkliste.js` via planFolger (193 + 115 ms), `datencenter/deckungLage.js` (171 ms), `lib/vorschauAblauf.js` via
radarSchale (121 ms). ≈ 1,6 s sous ×4. `woche.js` et `lohn.js` sont dans la zone paie (non lus, non touchés) :
**à confier au propriétaire de woche.js** — une mémoïsation par identité de semaine (WeakMap), à condition qu'aucun
appelant ne modifie le résultat, rendrait le même résultat en une seule passe.

Jumeau + Planspiel + V2 + Vernetzung ensemble : ≈ 1,2 s de temps propre (5 %).

## 3. Les requêtes du démarrage (`messen.mjs --protokoll`)

- Sans ralentissement : 158 requêtes Supabase réelles + 158 pré-vols CORS (OPTIONS : l'app et Supabase sont deux origines,
  en/tête `apikey`/`authorization`). Calme à 8,6 s.
- Sous Fast 3G (562 ms par aller-retour, 6 connexions) : la vague de démarrage dure ≈ 25 s (149 requêtes réelles), puis le
  calme ne vient jamais : la relecture COMPLÈTE de `state:dokumente` (toutes les ≈ 30 s) ne finit pas avant la suivante dans
  le monde du banc (8,3 Mo d'app_state) ; à vérifier sur la taille réelle de la production.
- Relectures répétées (8,6 s, sans ralentissement) : `kv_zeilen_lesen [state:notifv2]` 8× (la Glocke), `state:eventlog_stand` 7×,
  liste `plan_wochen` 5×, version de `state:dokumente` 4×, `plan_wochen_lesen` deux fois à la même milliseconde. La lecture
  groupée existante (`lib/rohLesung.js`) ne couvre que les lectures simultanées de `sGet`.
- Jumeau : ≈ 25 requêtes de la vague (lectures `zwilling_*`, `zwilling_fakten_melden` une fois par assistant et par session,
  `zwilling_verteilung_stempel` toutes les 30 s sous `zwilling:verteilung_sofort_1213`). Les 3 écritures
  `zwilling_kette_woche_schreiben` sont propres au banc (historique vide) : en prod, `hotfixKetteHistorie1216` n'écrit que
  si la semaine manque ou diffère.
