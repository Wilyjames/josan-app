PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **2 lignes `OPEN`** (une P2 et
  une P3, neuves, posées par CE tick) : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P2 tranché, corrigé (n°253), déployé, rejoué.**
LAST_CLOSED=**RETEST P2 « le contrat d'une Unterkunft a DEUX autorités » → n°253.**
  ① **TRANCHÉ : un fait, une autorité — le Vertrag fait foi**, `u.vertragsEnde`
  devient le repli legacy comme `u.kostenMonat` depuis le n°100. MOTIF (ordre 2) :
  le n°100 avait tranché le *montant* et laissé le *terme* ; l'onglet 📄 déclare
  lui-même que le contrat « macht das Soll des Monats » ; et `planErzeugen`
  fabriquait DÉJÀ un proxy `{vertragsEnde: v.bis}` pour `monateVon`.
  ② **DIFFÉRENTIEL A→B→A'** joué en production : KPI `0`/`FRISTEN (8)` → contrat
  P-* créé par l'écran (2026-08-18 → 2026-09-30, 1,00 €) → KPI `1`/`FRISTEN (10)`
  avec la MÊME carte affichant `1,00 €/MONAT` au-dessus de `📄 Vertrag 2027-02-01
  → 2027-03-31` → contrat beendet → retour exact à `0`/`(8)`/`2300,00 €`.
  ③ **BALAYAGE** : `monatsKostenAm`, `verschwendung` (cède l'échéance à
  `vertragsAlarm`, sinon doublon), `monateVon`, `unterkunftImpakt`,
  **`statistik/sammler.js` l. 292** (appelait `monateVon` SANS les contrats juste
  au-dessus de la ligne qui chiffrait au contrat), `UnterkunftHaeuser` l. 266.
  ④ **MIS À NU** : `zahlungsStand` sondait l'attendu UNE fois au 15 du dernier
  mois — un contrat fini en septembre rendait 0 € au sondage de décembre et **toute
  la dette d'août-septembre disparaissait**. Chaque mois porte son propre Soll.
  ⑤ **L'ÉCRAN A CORRIGÉ LE BANC** : après le 1ᵉʳ correctif (banc VERT,
  `index-DAcPx_g1.js`) la carte contredisait encore le loyer — la puce était un écho
  brut de la fiche. 2ᵉ correctif : `📄 Vertrag 2026-08-18 → 2026-09-30`.
  ⑥ Trois maisons sans contrat **inchangées au centime** (`800` · `500×3` · `1000`).
  **0 erreur console · 441/441 `/rest/v1/` en `200`.** Banc `n253` **17/17**,
  rouge-avant **13/16**.
NEXT_DEFECT=n254 (nextN = 254)
LAST_COMMIT=`27dd748` — les registres de CE tick partent juste après
LAST_BUILD=**index-BzHGVGly.js** (déployé et vérifié au `script[src]` en production)
AUTH_STATE=**AUTHENTIFIÉ** — session retrouvée sur disque, aucun bootstrap.
  ⚠ Playwright reparti à `about:blank` (4ᵉ fois) + une page perdue en cours de tick :
  re-naviguer suffit, la session survit. ⚠ **MIGRATIONS NON VÉRIFIÉES (5ᵉ fois)** :
  `migration-supabase.ps1` de nouveau refusé par la garde de permissions du worker.
  Aucune autre route vers la base tentée (contrat). **À DÉBLOQUER PAR WILFRID.**
  ⚠ **TRAVAIL HUMAIN DANS L'ARBRE, NON TOUCHÉ** : `package.json`, `package-lock.json`
  et `capacitor.config.json` (9 paquets `@capacitor/*`, appId `de.josancockpit.app`)
  sont apparus EN COURS DE TICK. Non attribuables à la campagne → laissés tels quels,
  commits faits par chemins explicites. C'est aussi l'explication des bancs rouges.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c)
  · TEST 58 (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · `datencenterBadge` n'est lu par AUCUN écran (forme (ii), non traité)
  · `heuteMonat` RESERVE(écran) · limite mensuelle Kraftstoff RESERVE(écran)
  · **NEUVE — `legacy/App.jsx` l. 3575-3581** : `vertraege` hors portée du monolithe
  et une infobulle ne se prouve pas à l'écran (n°149). Juste pour toute maison sans
  contrat. En file `P3`.
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**2 lignes, NEUVES.** ① **P2 — revalidation après n°253** : `zahlungsStand`
  a changé de forme (Soll par mois) et `statistik#kostenAusUnterkunft` alimente
  Rentabilität/Defizit/Kostenmodell. Déjà mesuré côté Unterkunft (identique au
  centime) mais **le Statistiker n'a pas été rouvert à l'écran** — c'est là que la
  borne des mois compte en euros. ② **P3 — `legacy/App.jsx`** (ci-dessus).
STALE_PASSES=aucun non traité. Les preuves touchées par n°253 sont couvertes par la
  ligne de revalidation P2 ci-dessus.
FLAKY_BLOCKERS=aucun blocage, mais **fait nouveau consigné** : la suite complète est
  rouge SOUS CHARGE et le jeu d'échecs CHANGE à chaque tour (27 puis 19 échecs, dont
  25 puis 18 `Test timed out in 5000ms`). Tous verts rejoués isolément ;
  `unterkunft` + `statistik` **547/547**. Cause probable : `npm install` Capacitor
  concurrent. **Règle : ne jamais déclarer défaut un échec de suite complète sans
  l'avoir rejoué isolément.** Voir FLAKY.md.
NEXT_ACTION=**RETEST P2 « revalidation après n°253 » au STATISTIKER** (Rentabilität je
  Baustelle · Kosten & Erlöse, poste `unterkunft`), puis la P3 `legacy/App.jsx`,
  puis TEST 59 — Aperçu en temps réel (l. 883).
