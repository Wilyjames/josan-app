# C2-SICHT-MA-TETE (lot I152, compte 2, 19.12.2026) — les 4 règles d'écran du Chef, compte Mitarbeiter, sur la tête de pose

- **Tête** : `origin/reprise/pose-1218-n-essai` @ **f6dfbfac68** (plus récente que 492ef8c0d9, vague 25). Prod de référence : 3da90656fb.
- **Branche** : `reprise/c2-seul-sicht-ma-tete-1219` (bancs et rapport seulement ; **aucun fichier de src/ modifié**).
- **Verdict** : **aucune fuite** sur les écrans V2 qu'un compte Mitarbeiter atteint, ni dans le réglage PROD ni dans le réglage C2. Aucun correctif, donc aucune branche de correctif et aucun patch `besoins/I152/`.

## Les 4 règles (vérifiées sur le texte visible ET les attributs du DOM)

1. jamais de montant de paie (€, `EUR`, « Lohn… », « Stundenlohn », 18,75, 1.234,56) ;
2. jamais de motif d'absence (Krank…, Urlaub…, Kur, Elternzeit, Attest, Arzt…, Unfall…) : au plus « abwesend » ;
3. jamais de ville (Dresden, Erfurt, Leipzig, posées sur les personnes du monde piégé) ;
4. personne d'autre : ni « Bruno », ni « Fremd », ni l'id du collègue, ni l'id de l'HOMONYME d'Anna.

## Réglages de clés

| Réglage | Clés « an » | Source |
|---|---|---|
| PROD | 221 (dont les 11 `concept:v2_*` de la prod) | `scripts/c2-sicht-ma-tete/prod-an-extrait-n.json`, recopié de `reprise/c2-allumage-n-final-1219` (extrait de `ist-prod.json`) |
| C2 | 337 = base de l'ordre c2 (284 : prod + listes d'avant + COORD) + les 53 clés de l'ordre c2 | `scripts/c2-sicht-ma-tete/c2-ordre-extrait.json`, recopié de `simulation-ordre.json` @ 7cb3ac831f |
| C2-kopie (MA seulement) | C2 sans `concept:v2_echte_daten_1217` | la copie inventée de la carte terrain |

En PROD, `concept:v2_ecran_terrain_1217` n'est pas « an » : **le Mitarbeiter ne voit aucun écran V2** (Heute = l'hôte seul, prouvé).

## Inventaire : les écrans V2 que l'app Mitarbeiter atteint

Il s'agit de la fermeture des imports (outil `scripts/c2-sicht-ma/pruefen.mjs`, App.jsx jamais traversé, paie jamais lue). Les racines sont la coque MA (`MA_WURZELN`) et les modules que monte le composant `MA` d'App.jsx (`screen==="ma"`, l. ~19530, relevé en lecture seule). Le banc `inventar.test.mjs` fige cette liste.

| Écran V2 (.jsx) | Par où | Couvert avant I152 | Couvert par I152 |
|---|---|---|---|
| `terrain/V2TerrainMa.jsx` | Heute, relais `v2TerrainHeld` (MaHeute.jsx) | modèle pur (`c2-sicht-ma/sicht-ma-terrain.test.js`) ; Chromium @7cb3ac831f **hors tête**, scène sans données piégées, sans ville ni « Krank/Urlaub » dans le détecteur | **Chromium ①②, monde piégé, PROD/C2/C2-kopie, 390/1280** |
| `maoptionen/MaOptionen.jsx` | sous la carte terrain | `sicht-ma-c2.test.jsx` (rendu serveur) | Chromium ① (ancre `v2.ma.optionen` exigée en C2) |
| `ArbeitsstandMarke.jsx` | dans la carte | `sicht-ma-c2.test.jsx` | Chromium ① |
| `Teile.jsx` (V2Stil, NeuMarke, KopieBand) | dans la carte | — | Chromium ① |
| `quellen/montage.jsx`, `quellen/QuellStempel.jsx` | tampon « Stand 09:00 · Bestätigungen » | — | Chromium ① |
| `anschluss/QuellenBand.jsx`, `warum/Warum.jsx` | importés par Teile.jsx, **non rendus** par la carte MA (aucune ancre) | — | Chromium ① (absence d'ancre relevée) |
| `libellen/LibellZeile.jsx` | importé par KraftstoffZwilling.jsx ; l'app MA (KraftstoffAnfrage) n'en rend que `KraftstoffPlanHinweis` : **non rendu** | — | inventaire seulement |

Ce que le graphe prouve **absent** de l'app MA : pilotHost, tafelHost, stammHost, nachweisHost, fristenHost, ergebnisHost, stadtHost, planHost, mz/host, V2LageKopf, V2Krise, V2Dossier, V2Vergleich, V2Selbst, V2WochenplanBand, V2Zwilling, V2TerrainLeitung, ainsi que `kern/appFaul.js` (la porte des écrans à la demande). De plus, le composant `MA` d'App.jsx n'utilise pas `ZwVh.*` (f5bAppHosts).

## Bancs (`scripts/c2-sicht-ma-tete/`)

- `welt.mjs` : le monde piégé, avec Anna Selbst (le compte), Bruno Fremd (malade, Dresden) et un HOMONYME « Anna Selbst » (autre id, Urlaub, Erfurt). Anna est elle-même en Urlaub le jeudi. Les taux sont posés sur les personnes, les semaines, la mappe et le `q`. La porte de confirmation est **hostile** : appelée avec un autre nom ou un autre id que celui du compte, elle rend les Schichten du collègue. Ses `statusVon` portent les champs Kollegen, Grund, Wohnort, Lohn et Mitarbeiter, ainsi que `wer`/`grund`. Le fichier contient aussi les détecteurs et les réglages.
- `sicht-ma-tete.chromium.test.mjs` : il s'appuie sur la scène `_chromium.js#buendeln` (via `_c2-maquette-gemeinsam.js#vorbereiten`). FaulerBildschirm.jsx, rechte.js et fixProfileSicht1216.js y sont importés en `import * as … from "src/…"`. Aucun hôte réel.
  - ① MA, carte terrain (PROD, C2, C2-kopie × 390/1280) : 0 violation des 4 règles, pageerror 0, réseau 0. En C2 et C2-kopie, l'écran **n'est pas vide** : ancre `v2.terrain.ma` présente, plus de 20 caractères, une ligne Schicht, et `v2.ma.optionen` dessous. En PROD, rien de V2 n'est monté.
  - ② MA, vue empruntée (nurLesen) : l'hôte seul.
  - ③ Büro, réglage C2 : chaque écran V2 du Büro monté **n'est pas vide** (lage + tafel + stammqualitaet, wochenplan, dossier, vergleich, krise + nachweis + fristen, stadt, ergebnis, mz, pilot pour « chefin »). Les mêmes écrans, montés de force pour le profil MA, sont relevés dans le JSON.
  - ④ Contre-épreuve : le même monde piégé, rendu côté Büro, montre motif, ville et autre personne, donc les détecteurs mordent sur le DOM réel. Sur un vrai écran V2 du Büro, le détecteur de paie mord aussi (Lage et Pilot : « Lohn »).
- `inventar.test.mjs` : banc pur qui fige l'inventaire ci-dessus. Un nouvel écran V2 atteint par l'app MA le fait passer au rouge.

**Preuve du rouge (mutation locale, non commise, fichier restauré)** : dans `terrain/maEcht.js`, la mutation fait passer dans `aenderungen[].neu` le `wer`/`grund` de la porte. Le banc ① C2 tombe alors : `expected { motif: ['Krankheit'], autre: ['Bruno'] } to deeply equal {}`. Deux mutations sans effet visible ne l'ont pas fait tomber, et c'est normal : la Baustelle n'est pas dans la phrase, et l'Uhrzeit est réduite à HH:MM par `beginnText`.

### Résultats

| Banc | TZ=UTC | TZ=Europe/Berlin |
|---|---|---|
| `sicht-ma-tete.chromium.test.mjs` (seul, `--maxWorkers=1`) | EXIT=0, 10/10 | EXIT=0, 10/10 |
| `inventar.test.mjs` (seul, `--maxWorkers=1`) | EXIT=0, 4/4 | EXIT=0, 4/4 |

Le grep `failed|skipped|:: *$` sur les quatre journaux donne 0 ligne. Build factice (les 11 `VITE_SUPABASE_*` à https://faux.supabase.co) : EXIT=0, 168 assets, seul hôte supabase = faux.supabase.co.

## Constats (aucun n'est une fuite sur un écran MA)

1. **Lage montée de force pour le profil MA** : le texte « kein Lohn im Zwilling » déclenche la règle 1 sur le **mot** « Lohn », sans aucun montant. L'écran n'est pas dans le graphe MA. Rien à corriger pour I152. Si le Chef veut le mot banni partout, ce texte appartient à la Lage (C1).
2. **Propre absence d'Anna (Urlaub, jeudi)** : sa Schicht du jeudi disparaît de la carte, sans motif et sans le mot « abwesend ». C'est conforme à la règle 2.
3. **Liste blanche de la carte terrain** (`maModell.FELDER`) : Treffpunkt, Funktion et « wichtige Bedingung » passent tels quels. Ce sont les champs de SA Schicht, saisis par la Dispo. Un texte libre de la Dispo (par exemple « wichtige Bedingung : Bruno krank ») sortirait donc. Il ne s'agit pas d'une fuite V2 (c'est la donnée de sa propre Schicht), mais d'une limite à connaître.
4. **Pilot** se garde lui-même : il n'est pas monté pour le profil MA, même de force.

## Non couvert par I152 (hors « écrans V2 ») — à confier si voulu

- `AssistentFrage.jsx` (fichier ÉPINGLÉ, monté dans l'app MA) : par `lib/assistent/wissen/stellen.js`, il atteint de la logique V2 (`anschluss/lage.js`, `anschluss/bueroListen.js`, `resilienz/*`, `zeit/*`, `dossier/entscheidung.js`). Les **réponses texte** de l'assistant à un compte MA ne sont pas éprouvées ici. C'est le seul chemin du graphe MA vers des modules V2 « Büro ». **À auditer par un lot dédié.**
- `MeinZwillingPlatz` → `MeinZwillingMaPremium` (Z1), `DeinStand` (hotfix) et `KraftstoffPlanHinweis` (Z1, montant du trajet de carburant sur SA demande, pas de paie) : ce sont des écrans MA hors V2.

## Harnais réutilisés (non refaits)

- `reprise/c2-int-sicht-ma-c2-1219` @ 6621d08f2a (dans la tête) : `src/__tests__/c2-sicht-ma/*` (MaOptionen, ArbeitsstandMarke, maxAlter, terrain pur, lecteurs Planspiel innen) et `scripts/c2-sicht-ma/pruefen.mjs` (fermeture des imports, reprise telle quelle).
- `reprise/c2-seul-aus-octet-global-1219` @ 8d00abc3d1 (dans la tête) : l'octet AUS global, sans règle MA propre.
- `reprise/c2-seul-allumage-simulation-1219` @ 7cb3ac831f (**hors tête**) : scènes Büro et `prod-an`/ordre repris ici ; son contrôle MA (« MA-T », sans ville ni « Krank/Urlaub ») est remplacé, pour l'écran MA, par le monde piégé d'I152.
- « sicht-ma-delta » (I103) : **absent de la tête**. Il vit sur `origin/reprise/c2-sicht-ma-delta-1219` @ 35f811d2b2, qui n'est pas fusionnée dans la tête. Son objet est Büro : A25 `kennungNamen` (V2TerrainLeitung, que l'app MA n'atteint pas) et A32 Zweite Verantwortung (porte `ansicht.entscheidungen`). Je l'ai rejoué sur la tête f6dfbfac68 **sans le commiter**, en UTC et Europe/Berlin, avec le même résultat : **7/8**. Tous les cas MA sont verts. Le seul rouge est sa contre-épreuve Büro (« la chefin, oui ») : `zweiterSichtbar` exige désormais `recht` injecté par l'hôte (`zweiter/zweiterStand.js` l. 29-33), et le banc ne le passe pas. Sans `recht`, la porte ferme pour tout le monde. **C'est une dérive du banc I103, pas une fuite** (fermé par défaut) : à corriger sur sa branche en passant `recht` (par exemple `hatRecht` de rechte.js).

## Rejouer

```
TZ=UTC           npx vitest run scripts/c2-sicht-ma-tete/sicht-ma-tete.chromium.test.mjs --maxWorkers=1
TZ=Europe/Berlin npx vitest run scripts/c2-sicht-ma-tete/sicht-ma-tete.chromium.test.mjs --maxWorkers=1
TZ=UTC           npx vitest run scripts/c2-sicht-ma-tete/inventar.test.mjs --maxWorkers=1
# JSON détaillé (textes MA, écrans Büro, relevé « Büro monté pour MA ») : SICHT_MA_TETE_AUS=/chemin/sortie.json
```

**BESOIN COMPTE 1** : aucun pour les écrans V2. Il reste à confier l'audit des réponses de l'assistant (AssistentFrage, épinglé) à un compte MA.
