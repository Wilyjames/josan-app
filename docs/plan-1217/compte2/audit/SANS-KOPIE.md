# C2-SANS-KOPIE (I159, compte 2, 19.12.2026) — echte_daten AN : jamais la Kopie

Règle C1 (après l'incident) : aucune clé `concept:v2_*` n'est rallumée en prod avant le hotfix7 ; tout écran V2 lit les
VRAIES données (`concept:v2_echte_daten_1217` AN) et dit « nicht gelesen » quand elles manquent, sans jamais se replier sur
la Kopie (données de copie / démo).

Branche : `reprise/c2-seul-sans-kopie-1219` = essai `reprise/pose-1218-n-essai` @ 94624ae905 (contient le hotfix
37181e7807 MaEcht, non refait) + scène `reprise/c2-seul-aus-octet-global-1219-essai` @ 3e8272d8cf (fusion ; conflit du banc
aus-octet tranché pour 3e8272d8cf, qui porte le correctif cherry-pické 9af55c7c9a). Prod de comparaison : 0cfa530676.

## 1. Le banc
`src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js` — la scène d'aus-octet (vrais composants assemblés, Chromium
sans réseau, porte appTor remplie explicitement : `faul` = fonction), table des droits standard. Clés : toutes les
`concept:v2_*` lues par src/ à « an » + `concept:v2_echte_daten_1217` + `fix:v2_sans_kopie_1219` ; read_from simulé = cette
carte seule. 3 profils (Büro, Disponent, Mitarbeiter) × 18 scènes × 390/1280.
- **D** — données réelles VIDES (appStand jamais déposé, `daten` legacy de la Lage = null, portes Selbst/Überwachung → null) ;
- **E** — contre-épreuve : appStand déposé (`anschluss/__tests__/_echtWelt.js`, inventé) → les données réelles apparaissent
  (Wochenplan, Dossier, Vergleich, Krise, Lage complète) ;
- **F** — lecture réelle qui CASSE (semaine illisible : chaque accès lève) : le chemin où `datenWahl` rend la copie.
- **Kopie-Spur** : bandeau (`data-v2-kopie`, « alle Daten erfunden »), noms et dates des copies (R-A, R-B, Mitarbeiter X,
  Verstärkung Y, 14.12.2026 18:00, Baustelle A/B, Tor 5, k-fakt/k-prog/k-s-), titres d'Übung (« Übung (fiktiv) »,
  « (erfunden) », Übungsannahme, « Gerechnet auf einer Kopie », `data-v2-erfunden`, `data-v2-simulation`). Seule
  exemption : le Pilot (plan d'introduction, texte fixe qui DÉCRIT le cas « Verstärkung Y »).
- Piste I132 confirmée : la scène aus-octet monte la Lage complète par `LageVollAnsicht` avec `quelle.kopie: true` — c'est
  la scène qui force la copie, pas l'app. Ici la Lage complète est montée par son hôte `V2LageVoll` (comme l'app).
- Mitarbeiter (D, E, F) : aucun €, aucun motif d'absence, aucun autre nom que le sien.

## 2. Inventaire par écran

| écran (scène) | lecteur : fichier:ligne (auteur) | chemin des données | repli Kopie | état |
|---|---|---|---|---|
| Lage (`lage`) | `anschluss/EchtAnsicht.jsx:25-29` `useV2Verdikte` (REPRISE) ← `V2LageKopf.jsx:23` | réel (appStand → echteVerdikte) | OUI si le lecteur lève (`anschluss/schalter.js:14-23` `datenWahl` → `fiktiv`) — banc F | **patch C1 03** |
| Terrain Leitung | `terrain/V2TerrainLeitung.jsx:82` → `useV2Verdikte` (REPRISE) | réel | même repli | **patch C1 03** |
| Lage complète (`lageVoll`) | `lage/V2LageVoll.jsx:149-153` (REPRISE) | réel (`v2LageFuerLeser`) | OUI si le lecteur lève — banc F | **patch C1 04** |
| Lage · Tafel | `tafel/V2Tafel.jsx:100-104` (COMPTE2) | réel | OUI si le lecteur lève | **corrigé c2** |
| Wochenplan (`wochenplan`) | `V2WochenplanBand.jsx:63` → `EchtWochenplan` (REPRISE) | réel ; « Keine Woche gelesen » | non (l'élément ne lève pas) | lit vraies données |
| Zeitband (sous Wochenplan) | `zeit/V2ZeitBand.jsx` (COMPTE2) | horloge réelle, « Fakten: nicht gelesen » | non | lit vraies données |
| Dossier (`dossier`) | `V2Dossier.jsx:50` → `EchtDossier` (REPRISE) ; `fiktiv: () => null` | réel | non | lit vraies données |
| Vergleich (`vergleich`) | `V2Vergleich.jsx:67` → `EchtVergleich` (REPRISE) | réel | non | lit vraies données |
| Vergleich · Gewissheit + Abwägung | `choix/Choix.jsx:99-101` `mitChoix` (COMPTE2) | Übung TOUJOURS (`choixWelt.js`) — banc D | OUI | **corrigé c2** |
| Vergleich · Strategie GF | `inverse/InverseEcht.jsx:128-131` `mitInverseEcht` ← `StrategieGF.jsx:66-69` `mitStrategie` (COMPTE2) | réel (`InverseEcht`), non lu → l'Übung « Auftrag N », 128 Std. — banc D | OUI | **corrigé c2** |
| Krise (`krise`) | `V2Krise.jsx:95` → `EchtKrise` (REPRISE) ; Nachweis, Fristen : « nicht gelesen » | réel | non (Krise1640/kriseWelt seulement en copie, clé AUS) | lit vraies données |
| Selbst / Überwachung | `V2Selbst.jsx`, `ueberwachung/V2Ueberwachung.jsx` (zone interdite) | portes serveur → « nicht gelesen » ; les comptes « N am Server » viennent du catalogue du code | non | lit vraies données |
| Stadt (`stadt`) | `stadt/V2StadtSchicht.jsx:79-81` (REPRISE) | copie TOUJOURS (`referenzVerdikte`, `kriseBild`) — banc D | OUI | **patch C1 01** |
| Terrain MA (`terrainMa`) | `terrain/V2TerrainMa.jsx:109-117` `MaEcht` (REPRISE ; hotfix 37181e7807 inclus) | réel (bestaetigung), « nicht gelesen » | latent si `maSicht` lève (non atteint, banc F) | **patch C1 05** (ceinture) |
| Ergebnis (`ergebnis`) | `ergebnis/V2Ergebniskontrolle.jsx` (zone interdite) | aucun lecteur réel → « nicht gemessen » | non | lit vraies données |
| Mein Zwilling (`mz`, `mzMa`) | `mz/V2MeinZwilling.jsx:113` (zone interdite) → `useV2Verdikte(kopieVerdikte)` | réel ; stand absent → « nicht gelesen » | OUI si le lecteur lève — banc F | **patch C1 03** |
| Pilot (`pilot`, `pilotProfil`) | `pilot/pilotHost.jsx` | plan fixe | non (texte du plan) | exemption nommée |
| Steuerung (`steuerung`) | `zwilling/V2Zwilling.jsx:108` | `useZielEcht` | non (banc D) | lit vraies données |
| Szenarien (`szenarien`) | `zwilling/V2Zwilling.jsx:299-301` (REPRISE) | Übung TOUJOURS (Baustellen A, B, C) — banc D | OUI | **patch C1 02** |
| Modi (`modi`) | `zwilling/V2Zwilling.jsx` `V2Modi` → `ReelModi.jsx` | réel → « Nicht gelesen » | non | lit vraies données |

Non montés par le banc (aucun import de copie relevé par l'inventaire statique `git grep` des .jsx de v2 qui importent
kopie/tranche172/fiktiv/Welt/beispiel/uebung) : Ausführung, Entscheidung, Stammqualität, Nutzen. Inventaire statique :
25 .jsx importent une copie ; les 8 sans garde echte_daten sont soit corrigés ci-dessus (Choix, StrategieGF, Stadt),
soit montés seulement dans la branche copie (berichtZeile, kriseFinition, Krise1640, KriseBelastung, KriseChronik,
KriseVerantwortlich), soit lisent le réel (InverseEcht → reelWelt).

## 3. Correctifs
- c2 (clé `fix:v2_sans_kopie_1219`, fiche `docs/schalter/fix-v2-sans-kopie-1219.md`, AUS = à l'octet) : `choix/Choix.jsx`,
  `inverse/InverseEcht.jsx` (StrategieGF.jsx intact : sa garde de lignes tient), `tafel/V2Tafel.jsx` (lignes complétées, 0 ligne ajoutée) + `ansicht/ohnekopie/` (lecteur,
  carte « nicht gelesen »).
- C1 / zone interdite : `docs/plan-1217/compte2/besoins/sans-kopie/01…05` + LISEZ-MOI (prouvés par le banc en STRENG).

## 4. Codes nus (chaque fichier seul, --maxWorkers=1 ; grep `failed|skipped|:: *$` vide sauf mention)
| banc | UTC | Berlin |
|---|---|---|
| sans-kopie-1219 (D/E/F + Kopie forcée, 7 tests) | 0 | 0 |
| sans-kopie-1219, SANS_KOPIE_STRENG=1, arbre jetable + patchs 01-05 appliqués (`git apply`) | 0 | 0 |
| sans-kopie-1219, SANS_KOPIE_STRENG=1, sans patchs | 1 (attendu) | — |
| sans-kopie-1219, SANS_KOPIE_OHNE_FIX=1 (clé fix absente) | 1 (attendu : D/E · vergleich + C1) | — |
| sans-kopie-1219, SANS_KOPIE_MUTATION=1 (Kopie réinjectée dans la Lage complète) | 1 (attendu : D/E/F · lageVoll) | — |
| aus-octet-global-1219 (clé c2 AUS = à l'octet) | 0 | 0 |
| ecrans-echt-1218, design.klassen-existieren, rechte-c2-ecrans, c2-maquette-{choix,strategie,tafel}, ecran-choix, rang-aus-empreinte, inverse-reel, strategie-gf, rang-schalter, rahmen-audit08, tafel-1219, tafel-a06-6, tafel-frische, faisable, abwaegung-rang | 0 | 0 |
| audit06-1219, audit54 | 1 | 1 — **déjà rouges sur l'essai nu 94624ae905** (même échec, worktree jetable) : hors lot |

Gardes des fichiers C1 patchés (70 bancs qui les citent) : non rejouées ici — à jouer par le compte 1 à la pose des patchs.
Build factice (11 VITE_SUPABASE_* = https://faux.supabase.co) : code 0, 168 assets, seul hôte supabase : faux.supabase.co.
