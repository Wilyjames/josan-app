# PAIE-JSX — les écrans V2 (.jsx) et la paie

C2-PAIE-JSX (compte 2, lot interne I40), 19.12.2026. Branche `reprise/c2-paie-jsx-1219`, partie de `origin/reprise/c2-integration-1219` @ 3fe2e0148c.
Suite de LANGSAM-C1 P6 : `keine-paie.test.js:11` ne prend que `/\.m?js$/` ; les écrans `.jsx` n'étaient gardés par rien.

**Garde paie.** Aucun fichier de paie n'a été ouvert, lu ni modifié. L'outil (`scripts/c2-paie/graphe.mjs` : `chaine`,
`importsDe`) ne garde que les lignes d'import des fichiers NON paie, et s'arrête au CHEMIN d'un fichier de paie, sans l'ouvrir.
Le banc fait de même (`reinheit(…, { halt })`). Aucune garde n'est relâchée.

Déjà là (non refait) : `keine-paie.test.js`, `kern/__tests__/reinheit.js`, `scripts/c2-paie/graphe.mjs` (I11) et le relevé P6 de LANGSAM-C1.
Ajouté :
- le relevé complet sur 3 têtes ;
- le banc `keine-paie-jsx-1219` ;
- deux options additives à reinheit ;
- le patch prouvé `docs/plan-1217/compte2/besoins/paie-jsx/`.

## 1. Résultat en bref

| tête | .jsx dans v2 (bancs compris) | atteignent la paie | sorties hors v2 utilisées | compte 1 | compte 2 |
|---|---|---|---|---|---|
| pose-1218-m | 82 | 72 | 45 | 45 | 0 |
| c2-integration-1219 | 126 | 113 | 50 | 38 | 12 |
| pose-1218-n-essai | 139 | 123 | 55 | 46 | 9 |

Le trou est bien plus large que V2LageVoll et V2LageKopf. Hors bancs (`__tests__`, même périmètre que keine-paie), il y a
57 écrans sur c2-integration : **49 atteignent la paie, 8 sont sains**. Sur l'union des 3 têtes, 53 écrans distincts.

Pourquoi c'est si large : la règle de reinheit suit aussi les `import()` dynamiques, et l'app commune touche la paie.
- **En import statique** (ce qui entre dans le même paquet), seuls 20 écrans de c2-integration atteignent la paie (13 sur pose-1218-m).
- **Le tronc statique** de l'app ne touche la paie que par 3 arêtes, toutes au compte 1 :
  - `src/lib/roles.js:1` → `lohnKontoProfile.js` ;
  - `src/data/backendFlag.js` → `lohnEntscheide1111.js` ;
  - `src/data/backendFlag.js` → `modules/lohn/lohnGruppeQuelle.js`.

  FaulerBildschirm, verlauf, fixProfileSicht1216, rechteKatalog et fehlerKlartext n'atteignent la paie QUE par elles.
- **En dynamique** : `QuellenBand.jsx:26` (compte 1) → `fahrgemeinschaft|material|fuhrpark/logic.js` → `src/lib/woche.js`,
  partagé par ≈ 50 écrans via `Teile.jsx`. Et `supabase.js` → `backendFlag.js`, ainsi que FaulerBildschirm → `diagnose/errorLog.js`
  → l'app entière (≈ 900 fichiers).

## 2. Propriétaires (le fichier v2 qui fait le premier pas hors v2)
Propriétaire compte 2 = fichier créé par COMPTE2 (`git log --diff-filter=A`).

Côté compte 2, toutes les sorties ne passent QUE par le tronc ci-dessus :
- `fristenHost`, `nachweisHost`, `stammHost`, `tafelHost` et `pilotHost` → `components/FaulerBildschirm.jsx` (`faul`) ;
- `pilot/V2Pilot.jsx:11` → `lib/fixProfileSicht1216.js` (`meineProfile`) ;
- `zwilling/ReelModi.jsx:31` → `import("supabase.js")` ;
- trois bancs, hors périmètre : `strategie-profile-1219`, `audit-10-4` (compare exprès l'original `koordination/logic.js`)
  et `chat-ereignis-1219`, plus l'aide `_c2-maquette-gemeinsam.js:16` (`styles.js` → `styles/refonte/lohn.js`).

**Correction c2 (c) : aucune coupe faite, et c'est voulu.**
- Les 12 écrans qui touchent du c2 ont TOUS aussi une sortie du compte 1 (Teile.jsx → QuellenBand). Couper le c2 ne ferait
  passer aucun cas au vert.
- Couper « à sortie identique » demanderait de recopier le tronc : FaulerBildschirm (216 lignes), puis fehlerKlartext,
  rechteKatalog et roles, avec errorLog, verlauf et le client supabase. Ce serait une copie qui dérive. Ou bien il faudrait
  modifier les hôtes du compte 1 qui montent ces écrans (V2Krise, V2LageKopf, ReglerSeite, V2Zwilling).
- La coupe juste est au tronc : BESOIN COMPTE 1 (§5).
- Il n'y a donc plus aucune chaîne propre au compte 2 : chaque chaîne c2 restante est une chaîne du tronc du compte 1.

## 3. Banc `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js`
- Même règle que keine-paie : même expression PAIE, reinheit, `__tests__` exclus. Il porte sur `.jsx` et `.tsx` (il n'y a pas de `.tsx`).
- `reinheit` reçoit 2 options additives. Par défaut, rien ne change, à l'octet près pour les appelants :
  - `halt` : un fichier de paie est reconnu par son chemin, noté, jamais ouvert ni suivi ;
  - `jsx` : résout aussi `.jsx` et `index.jsx`.
- 49 cas `it.fails` nommés (« chaîne vers la paie (compte 1 | 1+2 · une sortie) ») et 8 cas `it` sains.
  - La liste couvre l'union des 3 têtes, pour que la fusion dans une pose ne rougisse pas sur un écran déjà connu.
  - Une chaîne nouvelle = rouge. Une chaîne coupée = rouge aussi : passer alors le cas en `it`. La liste ne peut que rétrécir.
- Rouge vérifié : les 49 cas échouent vraiment (vitest « 49 expected fail »). Et `2-keine-paie-jsx.patch` (keine-paie étendu)
  donne exactement les 49 mêmes rouges (diff vide).

## 4. Patch compte 1 (d) : `docs/plan-1217/compte2/besoins/paie-jsx/`
Détail et preuves : README.md du dossier.
- **Extraction pure impossible.** Le « pur » de `leitstandRechnen` n'existe pas : `kette` et `einsaetze` sont calculés avec
  woche.js, qu'on ne lit pas.
- **1-lage-port.patch** : V2LageKopf:12 et V2LageVoll:12 importent `leitstandRechnen` de `src/lib/lageRechnenPort.js`
  (pur, sans import). `leitstandPremium/modell.js` s'y inscrit par 1 ligne. Leitstand.jsx n'est pas touché (gardé à l'octet
  par 3 bancs).
  - Banc d'égalité `lage-rechnen-gleich-1219` : HTML identique à l'octet avant et après, en UTC et en Berlin, avec des données réelles.
  - Après le patch, V2LageVoll ne touche plus la paie en import statique.
- **2-keine-paie-jsx.patch** : keine-paie passe à `/\.m?jsx?$/`. À appliquer quand keine-paie-jsx-1219 n'a plus de `it.fails`.
- **Limite honnête.** « Ensuite tous les it.fails passent en it » n'est PAS atteint par le patch Lage seul. Chaque écran garde
  une autre chaîne. Il faut d'abord couper le tronc (§5).

## 5. BESOIN COMPTE 1
1. Appliquer `1-lage-port.patch` (P6 Lage).
2. Couper le tronc statique :
   - `roles.js:1` (`kontoProfile` de `lohnKontoProfile.js`) → le placer dans un voisin non paie ;
   - `backendFlag.js` → `lohnEntscheide1111.js` / `lohn/lohnGruppeQuelle.js` → passer par une porte sans chaîne.
3. Couper `QuellenBand.jsx:26` (dynamique) → `fahrgemeinschaft|material|fuhrpark/logic.js` → `woche.js`.
4. Autres sorties du compte 1, à reprendre une par une (voir §6) :
   - `V2Krise` → `unterkunft/entscheidung.js` ;
   - `V2TerrainMa` → `bestaetigung/hooks.js` ;
   - `planHost` et `PlanAbdeckung` → `verhalten/AppZwilling.jsx` ;
   - `V2Selbst` et `SelbstFaelle` → `selbst/selbst.js` ;
   - `V2MeinZwilling` → `fixProfileSicht1216` ;
   - `V2Ausfuehrung` → `vernetzung/ausfuehren.js`.
5. Quand keine-paie-jsx-1219 n'a plus de `it.fails` : appliquer `2-keine-paie-jsx.patch`.
6. Deux bancs sont déjà rouges sur la base c2-integration (pas de ce lot) :
   - `src/modules/v2/zeit/__tests__/zeit.test.js` (« hors v2, seuls les hôtes nommés importent v2 ») ;
   - `src/modules/v2/anschluss/__tests__/sicht-1218.test.js` (« lecteurs LAUF_LESER »).

   Et `tafel-1219.test.jsx` (« V2LageKopf : seules deux lignes ») est rouge sur la base : 5 lignes changées, 6 avec le patch.

## 6. Liste (a) complète, par tête
Colonnes :
- prop. : propriétaire du premier pas hors v2 ;
- nb .jsx touchés : écrans .jsx (bancs compris) dont la clôture interne v2 contient cette sortie ;
- chaîne : le plus court chemin de la cible jusqu'à un fichier de paie (reconnu par son chemin, non ouvert).

### pose-1218-m — 82 fichiers .jsx, 72 atteignent la paie ; 45 sorties hors v2 (compte 1 : 45, compte 2 : 0)

| prop. | nb .jsx touchés | sortie (fichier v2:ligne d’import) | chaîne jusqu’à la paie (cible non ouverte) |
|---|---|---|---|
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:12` | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:18` | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:19` | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx:26` | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx:27` | `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx:21` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx:81` | `src/lib/zwilling/machbarkeit.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx:83` | `src/modules/kraftstoff/hooks.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx:26` | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/stadt/stadtHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx:168` | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx:175` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/schutz/__tests__/schutz-16-5-1218.test.jsx:13` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 15 | `src/modules/v2/ansicht/V2Krise.jsx:15` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:15` | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:16` | `src/lib/woche.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:17` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 2 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:18` | `src/lib/woche.js` |
| C1 | 4 | `src/modules/v2/ansicht/V2Selbst.jsx:11` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx:19` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx:34` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx:20` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/planHost.jsx:6` | `src/lib/woche.js` |
| C1 | 41 | `src/modules/v2/anschluss/SignalMarken.jsx:22` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/anschluss/__tests__/_rechte.js:5` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:10` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:11` | `src/lib/hotfixAbdeckung1214.js` → `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:12` | `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:13` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:9` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:13` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:23` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx:14` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 6 | `src/modules/v2/ansicht/V2LageKopf.jsx:12` | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/modules/kraftstoff/logic.js` → `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:27` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:27` | `src/lib/woche.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 63 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 7 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx:16` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 8 | `src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx:6` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 9 | `src/modules/v2/ansicht/lage/V2LageVoll.jsx:12` | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |

### c2-integration-1219 — 126 fichiers .jsx, 113 atteignent la paie ; 50 sorties hors v2 (compte 1 : 38, compte 2 : 12)

| prop. | nb .jsx touchés | sortie (fichier v2:ligne d’import) | chaîne jusqu’à la paie (cible non ouverte) |
|---|---|---|---|
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:12` | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:18` | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx:26` | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx:27` | `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx:81` | `src/lib/zwilling/machbarkeit.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx:83` | `src/modules/kraftstoff/hooks.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx:26` | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/stadt/stadtHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 10 | `src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx:6` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 11 | `src/modules/v2/anschluss/__tests__/_rechte.js:5` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 12 | `src/modules/v2/ansicht/lage/V2LageVoll.jsx:12` | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 20 | `src/modules/v2/ansicht/V2Krise.jsx:15` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/V2Selbst.jsx:11` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx:20` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/planHost.jsx:6` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:10` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:11` | `src/lib/hotfixAbdeckung1214.js` → `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:12` | `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:13` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:9` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:13` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:22` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:15` | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:16` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:17` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:18` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx:14` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 51 | `src/modules/v2/anschluss/SignalMarken.jsx:22` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 9 | `src/modules/v2/ansicht/V2LageKopf.jsx:12` | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 9 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx:18` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/modules/kraftstoff/logic.js` → `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:27` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:27` | `src/lib/woche.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 96 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C2 | 1 | `src/modules/v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx:11` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx:304` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx:24` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx:25` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C2 | 10 | `src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js:16` | `src/styles/qualitaet.js` → `src/styles/refonte/index.js` → `src/styles/refonte/lohn.js` |
| C2 | 10 | `src/modules/v2/ansicht/stammqualitaet/stammHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 10 | `src/modules/v2/ansicht/tafel/tafelHost.jsx:7` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 2 | `src/modules/v2/ansicht/pilot/pilotHost.jsx:6` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 21 | `src/modules/v2/ansicht/fristen/fristenHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 21 | `src/modules/v2/ansicht/ressourcen/nachweisHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 7 | `src/modules/v2/ansicht/pilot/V2Pilot.jsx:11` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 9 | `src/modules/v2/ansicht/zwilling/ReelModi.jsx:31` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |

### pose-1218-n-essai — 139 fichiers .jsx, 123 atteignent la paie ; 55 sorties hors v2 (compte 1 : 46, compte 2 : 9)

| prop. | nb .jsx touchés | sortie (fichier v2:ligne d’import) | chaîne jusqu’à la paie (cible non ouverte) |
|---|---|---|---|
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:12` | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:18` | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/anschluss/__tests__/signal-zustaende-1218.test.jsx:19` | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx:26` | `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx:27` | `src/modules/zwillingRegler/verhalten/AppZwilling.jsx` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx:21` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx:81` | `src/lib/zwilling/machbarkeit.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx:83` | `src/modules/kraftstoff/hooks.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx:26` | `src/modules/zwillingZustand/zustand.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/mz/__tests__/mz-e7-1218.test.jsx:22` | `src/modules/material/logic.js` → `src/lib/woche.js` |
| C1 | 1 | `src/modules/v2/ansicht/stadt/stadtHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx:168` | `src/lib/lohnEntscheide1111.js` |
| C1 | 1 | `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx:175` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 1 | `src/modules/v2/schutz/__tests__/schutz-16-5-1218.test.jsx:13` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 10 | `src/modules/v2/anschluss/__tests__/_rechte.js:5` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 10 | `src/modules/v2/ansicht/V2LageKopf.jsx:12` | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:26` | `src/modules/kraftstoff/logic.js` → `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:27` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:27` | `src/lib/woche.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 100 | `src/modules/v2/anschluss/QuellenBand.jsx:32` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 17 | `src/modules/v2/ansicht/lage/V2LageVoll.jsx:12` | `src/modules/zwillingRegler/stundenKette.js` → `src/lib/woche.js` |
| C1 | 20 | `src/modules/v2/ansicht/V2Krise.jsx:15` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 4 | `src/modules/v2/ansicht/V2Selbst.jsx:11` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 4 | `src/modules/v2/ansicht/planHost.jsx:6` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx:19` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx:39` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:10` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:11` | `src/lib/hotfixAbdeckung1214.js` → `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:12` | `src/lib/planungsAssistent.js` → `src/lib/lohn.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:13` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx:9` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:13` | `src/supabase.js` → `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/selbst/SelbstFaelle.jsx:23` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:15` | `src/lib/verlauf.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:16` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:17` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 5 | `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx:18` | `src/lib/woche.js` |
| C1 | 5 | `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx:14` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 58 | `src/modules/v2/anschluss/SignalMarken.jsx:22` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 7 | `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx:20` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C1 | 8 | `src/modules/v2/ansicht/zwilling/BueroEcht.jsx:16` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C1 | 9 | `src/modules/v2/ansicht/ergebnis/ergebnisHost.jsx:6` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx:11` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx:24` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 1 | `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx:25` | `src/data/backendFlag.js` → `src/lib/lohnEntscheide1111.js` |
| C2 | 10 | `src/modules/v2/ansicht/__tests__/_c2-maquette-gemeinsam.js:16` | `src/styles/qualitaet.js` → `src/styles/refonte/index.js` → `src/styles/refonte/lohn.js` |
| C2 | 11 | `src/modules/v2/ansicht/stammqualitaet/stammHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 11 | `src/modules/v2/ansicht/tafel/tafelHost.jsx:7` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 2 | `src/modules/v2/ansicht/pilot/pilotHost.jsx:6` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 21 | `src/modules/v2/ansicht/ressourcen/nachweisHost.jsx:8` | `src/lib/fehlerKlartext.js` → `src/lib/rechteKatalog.js` → `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |
| C2 | 6 | `src/modules/v2/ansicht/pilot/V2Pilot.jsx:11` | `src/lib/roles.js` → `src/lib/lohnKontoProfile.js` |

## 7. Contrôles
- `keine-paie-jsx-1219` : UTC et Europe/Berlin, lancé seul (`--maxWorkers=1`) → 9 passed, 49 expected fail. `grep -E 'failed|skipped|:: *$'` est vide.
- `keine-paie.test.js` : 311/311, en UTC et en Berlin.
- Les 46 bancs qui importent `reinheit.js`, lancés chacun seul en UTC et en Berlin : mêmes résultats que la base. Il n'y a que les
  2 rouges préexistants (zeit, sicht-1218), identiques avant et après.
- Patch : voir le README du dossier (égalité 5/5 UTC et Berlin, `git apply --check` OK sur la branche).
- Build factice (`VITE_SUPABASE_*` = `https://faux.supabase.co`) : 148 assets, 0 hôte réel (seul `faux.supabase.co`).
- Aucune migration, aucune clé, aucun fichier épinglé, aucune zone interdite, aucun fichier de paie.
