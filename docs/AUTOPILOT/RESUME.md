PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 57 — ADRESSES, KILOMÈTRES ET VÉHICULE** (`TEST-ULTIME-COMPLET.md`
  l. 864) — MAIS le mode de travail au prochain boot reste **RETEST** : une
  ligne reste `OPEN` (le **P3** ci-dessous), et le BOOT la traite d'abord.
STATUS=✅ **TICK_CLOSED — RETEST P1 (n°244) CLOS (PASS-JOUÉ).** Code touché,
  testé, déployé et re-joué à l'écran. Deux chunks servis dans le tick :
  `index-z6a6bd7C.js` (1er correctif) puis **`index-9eGpAGQS.js`** (après le
  balayage de famille) — les deux relus au `script[src]` AVANT les gestes.
LAST_CLOSED=**RETEST P1 — n°244 : la Schicht ANNULÉE retirée des deux actes du
  Mitarbeiter.** Wortlaut lu AVANT de nommer la règle (06.08 : « …tout ce qui
  concerne le schicht doit etre storniert ou geloscht dans toute l
  application..**meme chez les mitarbeiter** »). Famille **(ii)** : `weekEinsaetze`
  ne filtre rien, c'est au LECTEUR de trier — et **le n°184 n'avait pas fini**
  son balayage (il avait couvert le Plan, pas les actes logés ailleurs).
  Règle : **`niemandVorOrt`**, l'autorité qui portait déjà ce nom (n°185) ;
  `schichtFindetStatt` y **délègue** (ni `wirk.zaehlt`, vrai pour « Ausfall
  bezahlt », ni le §508/509 qui parle de frais). Mesures : Check-in **2 → 1**
  carte, Tausch **3 → 2** options, le `Mi 19.08 STORNIERT` parti des deux, le
  `Do 20.08` conservé — et **le Plan le montre toujours** (on retire l'acte,
  pas l'information). **Balayage → 2ᵉ défaut de la même famille corrigé** :
  `antragFehler` lit `schichtRef`, l'écran ne lui passait que `schichtKey` —
  le « ou » de « Grund ODER Schicht angeben » ne tenait jamais, alors que le
  magasin l'acceptait déjà. Banc `n244` **23/23** (rouge-avant **9/18**).
NEXT_DEFECT=n245 (nextN = 245)
LAST_COMMIT=`a08fe34` — registres du n244 (poussé sur origin/v2-socle ;
  le correctif lui-même est `9567acf`)
LAST_BUILD=**index-9eGpAGQS.js**, Version ID `043839b5-6003-4fcc-a239-a1d8cefb4d8f`
AUTH_STATE=**AUTHENTIFIÉ**, profil Administrator. Session retrouvée sur disque
  au boot (`Profil wählen`), aucun AUTH_BOOTSTRAP. ⚠ Le serveur Playwright
  était à `about:blank` : naviguer d'abord. ⚠ Le **Service Worker sert l'ancien
  chunk** après un deploy : `getRegistrations()` → `update()` → `SKIP_WAITING`,
  puis recharger avec un query neuf (`?n244=2`) et RELIRE le `script[src]`.
  ⚠ MITARBEITER-ANSICHT se replie : cliquer `button.side-grp-h` AVANT l'homme.
  ⚠ « Lohn-Monat » existe en DEUX portes : la latérale est `LOHN-GRUNDLAGE`
  (le BRUT, sans Abzug — n°241) ; le sol `−6,98 / 81,02` est dans
  `Lohn (automatisch)`. ⚠ `[role="tab"]` pour « Belege & Konten ».
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 « brut immobile / versé qui bouge » (banc seul) · n°242 « OCR échoue
  et ne produit AUCUN ticket » (banc seul) · TEST 56 porte ③ `senden` (banc seul).
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**UNE** (le P1 est CLOSED ce tick ; aucune ligne neuve n'est née).
  · **P3 — la règle qui filtre une Schicht vit-elle au magasin ou à l'écran ?**
    La question a GRANDI ce tick : elle ne vise plus une porte mais **trois**.
    `kraftstoffRepository.einreichen` (Bloc 17), et depuis le n°244
    `sonstigeAntraegeRepository.checkinBuchen` (accepte n'importe quel
    `zuweisungRef` sans relire le plan) et `antragStellen` (ne juge que par
    `antragFehler`, qui ignore le statut). **À trancher UNE fois pour les
    trois**, pas trois fois séparément. C'est une décision à écrire, pas une
    mesure à prendre.
STALE_PASSES=**aucun.** Le correctif retire des entrées de deux listes et
  élargit une validation d'écran : aucun calcul d'heures, de jours ou d'euros
  n'est touché. Sol re-mesuré au centime : `Summe 3 · 19:00 · 88,00 € ·
  −6,98 € · 81,02 €`, `16 OFFEN`, `LOHN-GRUNDLAGE 88,00 €`, comptes
  `−28,48 / −0,59 / 0,00 / 0,00`, **0 erreur console**.
FLAKY_BLOCKERS=aucun. Deux passages de la suite complète, **un fichier rouge
  chacun mais PAS LE MÊME** (`planung.test.js`, puis `interaktion.backup-portee`),
  tous deux `Test timed out in 5000ms`. Rejoués isolés : **9/9 en 276 ms** et
  **18/18 en 1,36 s** (contre 8070 ms sous charge). Famille déjà documentée —
  scanners d'arbre source sous contention ; `import` cumulé 763 s puis 1097 s.
  Vérifié aussi structurellement : rien dans `src/data/` ni `src/lib/`
  n'importe `antraege/logic`. Inscrit dans FLAKY.md.
NEXT_ACTION=traiter le **P3** (une décision à écrire, portée sur les trois
  portes) ; **ensuite seulement** TEST 57.
