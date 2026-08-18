PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 58 — BELEGVERLUST ET REMBOURSEMENT** (`TEST-ULTIME-COMPLET.md`
  l. 872). ⚠ La file RETEST a **UNE ligne P2 OPEN** (`geld.js`) : le mode au
  prochain boot est donc **RETEST**, pas TESTS.
STATUS=✅ **TICK_CLOSED — TEST 57 PASS-JOUÉ, défaut n°246 corrigé et re-mesuré.**
  Les six points de la spec sont rendus, et la question de lignage laissée
  ouverte au TEST 54 est **TRANCHÉE**.
LAST_CLOSED=**TEST 57 (adresses, kilomètres et véhicule).** ① Départ/détour/
  arrivée + `↩ und zurück` rendus, l'explication du détour lue au `title`
  (pas à l'innerText). ② L'arithmétique tient sur **trois lignes
  indépendantes** : `53,9 = 43,6 + 10,3` (détour), `43,6/2 = 21,8` (simple),
  et les 3 Vorschläge tombent **au centime** (`8,62 · 6,98 · 5,76`) — la 3ᵉ
  avec le l/100 du **Bus**. ③ Véhicule nommé par type + plaque. ④ Réglages
  réels `8 · 12 · 2` à `input.value` ; **différentiel A→B→A′** `8→10→8` :
  LITER `4.3 → 5.4 → 4.3` et **KOSTEN `7,00 €` immobile** — un réglage ne
  réécrit pas une somme déjà libérée (MONEY par le négatif). ⑤ Trace de la
  main humaine : `Vorschlag 8,62` / `Freigegeben 7,00` + `📝 Arbitrage…`, les
  deux montants gardés. ⑥ `⛽ AUS ANFRAGE` : km détour compris, adresses de la
  demande, euro **libéré**. **DÉFAUT n°246** : deux panneaux du MÊME écran se
  contredisaient — la Wochen-Tabelle affichait les `7,00 €` de T14-MA-B
  pendant que le récapitulatif annonçait `✓ 0 mit freigegebener Anfrage ·
  0,00 €`. Famille **(ii)** : `mitAutoRecap` filtrait sur `f.auto` seul et ne
  lisait les `anfragen` que comme **décoration**. Tranché **sans interpréter**
  parce que `wocheDynamisch`, dans le **même fichier**, traitait déjà une
  Anfrage genehmigt comme source de ligne. Balayage des **11** lecteurs de
  `e.auto` : **un seul** en défaut, les autres bornés au plan par leur propre
  Wortlaut. Après : récap `1 Einsatz · ✓ 1 · 7,00 €`, filtres Tag/Woche/Monat
  re-joués, voisin inchangé.
NEXT_DEFECT=n247 (nextN = 247)
LAST_COMMIT=`44aa766` — n°246 + registres du TEST 57 (poussé sur origin/v2-socle)
LAST_BUILD=**index-CjbboNC5.js**, Version ID `6cdd5cee-1308-4ec8-a3df-abda51ba6f11`
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator. Session retrouvée sur disque,
  aucun AUTH_BOOTSTRAP. ⚠ Playwright était à `about:blank` : naviguer d'abord.
  ⚠ Le tableau Kraftstoff a **deux onglets** : `⛽ Leitstand` et `📊 Auswertung`
  — le récapitulatif « MIT AUTO » vit sous l'Auswertung et a sa **propre**
  navigation de période, indépendante du sélecteur de semaine du haut.
  ⚠ La colonne « mit Auto » du plan se coche **dans le Kasten-Detail**
  (`table.k2-team`, colonne `🚗`), pas dans la mosaïque `.wm-card`.
  ⚠ Les réglages `.fuel-params input` écrivent les Stammdaten **à chaque
  frappe** (`onChange`) — tout différentiel doit être restauré aussitôt.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc
  seul) · n°245 « le refus de `schichtTor` n'est pas observable depuis un
  écran » (banc `n245` 25/25) · **NEUVES — TEST 57** : (a) la **surcharge
  manuelle** de km/Start d'une ligne d'estimation n'a pas pu être jouée — il
  n'existe **aucune** ligne « mit Auto » en base (`🚗 0 Einsätze` partout,
  KW 33 rend « Kein Auto-Einsatz. ») ; exit = semis P-* cochant `🚗` dans le
  Kasten-Detail ; (b) le **refus** d'une adresse non *genau* (n°76) vit dans le
  stepper de la Tank-Anfrage côté MA, pas dans l'Auswertung — le sens positif
  est observé sur 4 adresses réelles.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**UNE ligne P2 OPEN** — `lib/geld.js#calcFuelWeek`/`#fuelBy`
  nourrissent la Rentabilität je Baustelle avec l'**estimation** du plan
  (`e.auto && e.wirk.fuel` × OSM × réglages) et non le montant **libéré**.
  Même famille (ii) que le n°246, mais c'est l'**argent des Baustellen** :
  **volontairement non corrigé** sans mesure d'écran, pour ne pas répéter
  l'erreur que le n°244 a évitée en refusant de recopier le §508/509.
  (La ligne P2 « revalidation après n°246 » a été **close dans le même tick**.)
STALE_PASSES=**aucun.** Le n°246 ajoute des lignes à un panneau en **lecture
  seule** : il n'écrit rien, ne touche ni heures, ni jours, ni euros. Sol
  re-mesuré sur le chunk neuf, identique au centime.
FLAKY_BLOCKERS=aucun. **3ᵉ occurrence** de la famille déjà documentée :
  `planung.test.js` (`vi.waitFor` sur `SYNC_LOG_KEY`) est tombé au 1ᵉʳ passage
  de la suite puis **504/7816 verts** au 2ᵉ, et **18/18 isolé**. L'échec n'est
  pas effacé — il est inscrit dans FLAKY.md avec sa contre-épreuve.
NEXT_ACTION=**RETEST P2 `geld.js`** (l'estimation du plan vs le montant libéré,
  côté Rentabilität je Baustelle) — la file passe avant la progression. Le
  TEST 58 (Belegverlust et remboursement) vient ensuite.
