PROTOCOL=v6
PHASE=P1 (TESTS 1..100)
CURSOR=**TEST 59 — APERÇU EN TEMPS RÉEL** (`TEST-ULTIME-COMPLET.md` l. 883,
  section « X. MATÉRIEL »). ⚠ La file RETEST porte **2 lignes `OPEN`** (une `P2`
  « revalidation après le n°255 », une `P3` « `auslaufend` n'est lu par aucun
  écran ») : le mode au prochain boot est **RETEST**.
STATUS=✅ **TICK_CLOSED — RETEST P2 joué ⇒ DÉFAUT n°255, corrigé, déployé, joué, rendu.**
LAST_CLOSED=**RETEST P2 « revalidation après le n°254 » + n°255 — le seuil était réglable
  à l'écran et écrit dans le code.**
  ① **LES QUATRE ÉCRANS DEMANDÉS** : Wochen-Übersicht (`5 MA · 11 Wochen`, Σ h
  `7:30/15:00/15:00/7:30/52:30`, `Σ Schichten KW34 = 4`) · Wochenbilanz KW34
  (`4 SCHICHTEN · 30:00 · 5 OHNE LN`, §03 = 4×7:30 = 30:00, §07 = 5 lignes) ·
  Planungsqualität (`Optimierbar 0/6` · `Unterkunft-Fälle 0` · `2× NICHT BEURTEILBAR`,
  **avant ET après déploiement**) · semaine sans Unterkunft (3 lignes sans nom :
  `value=""`, `disabled`, `title="Keine Unterkunft an diesem Tag"` — le repli vit).
  ② **LA VÉRIFICATION DEMANDÉE A MORDU** : ce n'est pas l'arithmétique qui divergeait,
  c'est **l'autorité du seuil**. `⚙ REGELN` promet « nirgends im Code fest verdrahtet » ;
  la colonne 🏠 gardait `60` en dur. Règle `60 → 140` : l'Übersicht passe
  `FRISTEN (8) → (10)` et dit `Vertrag endet in 135 Tagen` — **la colonne ne bouge pas
  d'un caractère**. L'Einsatzplaner élargit la fenêtre, l'écran où il loge se tait.
  ③ **FAMILLE (ii), 3 occurrences en un commit** : `uhTitel` (prouvée à l'écran),
  `verschwendung` (`0.5` en dur vs `warnAuslastung`), `unterkunftImpakt` (`60` en dur,
  invisible car `auslaufend` n'est lu par personne). **+1 trouvée par le banc** : le
  défaut de paramètre ne rattrape que `undefined` — un `null` éteignait l'alerte.
  ④ **A→B→B'→A'** : après correctif `⚠ Vertrag endet in 135 Tagen` des deux côtés
  (**135 = 135**), puis règle rendue à `60` et les deux écrans se taisent ensemble.
  Témoin voisin `T4-MA-STORNO` (`Adresse prüfen — Bedarf unklar`) immobile aux 4 états.
  ⑤ **MONEY** : `MIETE GESAMT 2300,00 €` · `LEERSTAND 2300,00 €` · `750,00 €/Monat für 3
  leere Plätze` identiques en A, B, B', A' — une fenêtre d'alerte ne déplace pas un euro.
  ⑥ Sol `Summe 3 · 19:00 · 88,00 €` · **0 erreur console · 0 4xx/5xx sur `/rest/v1/`**.
  Banc `n255` **15/15** à deux étages, **rouge-avant 7/15 dont 3 des 5 KETTE**.
NEXT_DEFECT=n256 (nextN = 256)
LAST_COMMIT=`(ce tick)` — voir git log
LAST_BUILD=**index-DXCfsFb7.js** — Version ID `07e4002b-d0f9-4a7a-95f3-4977a4d1f10f`
AUTH_STATE=**AUTHENTIFIÉ** — onglet retrouvé, aucun bootstrap. 2 timeouts Playwright et
  1 transport drop, **jamais consécutifs, chaque geste ayant abouti** → pas de drapeau.
  ⚠ **MIGRATIONS NON VÉRIFIÉES (8ᵉ fois) — DIAGNOSTIC ENFIN PRÉCIS** : la commande du
  contrat (`scripts\marathon\...`, antislashs) est **mangée par bash** et devient
  `scriptsmarathonmigration-supabase.ps1` (erreur PowerShell « fichier inexistant ») ;
  la même commande en chemin absolu à barres obliques est **refusée par la garde de
  permissions** (« This command requires approval »). Aucune autre route tentée (contrat).
  **À DÉBLOQUER PAR WILFRID** : autoriser `powershell.exe … migration-supabase.ps1`.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 · 16 (semis P-* à faire) · 23 · 24 · 46
  · n°240 · n°242 · TEST 56 porte ③ · n°245 · TEST 57 (a)(b) · n°247 (a)(b)(c)
  · TEST 58 (a)(b) · n°249 · n°250 `wiederherstellen` sans bouton à son nom
  · `datencenterBadge` n'est lu par AUCUN écran (forme (ii), non traité)
  · `heuteMonat` RESERVE(écran) · limite mensuelle Kraftstoff RESERVE(écran)
  · refus de `schichtTor` non observable depuis un écran (profondeur de défense)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**2 lignes** — (a) `P2` **revalidation après le n°255** : `logic.js` change de
  surface (`WARN_AUSLASTUNG` exporté, 2 signatures élargies) ; **à jouer** l'onglet
  `🏠 Unterkünfte`, le bloc `💡 OPTIMIERUNG (7)` poste par poste, et surtout
  **`warnAuslastung` réglé pour de bon** — la seule des 3 occurrences dont l'effet écran
  n'a pas été joué. (b) `P3` **`auslaufend` n'est lu par aucun écran** : décision d'écran,
  pas de banc — soit un écran l'affiche, soit elle disparaît.
STALE_PASSES=aucun. Les preuves n°253/n°254 citent la fenêtre `60` : elles restent VALID.
FLAKY_BLOCKERS=aucun blocage. **Un seul** fichier rouge sous charge ce tick
  (`src/data/__tests__/planung.test.js`, un `vi.waitFor`), **18/18 rejoué isolément** ;
  six au tick précédent, sans un octet de code changé entre les deux → artefact de banc.
NEXT_ACTION=**RETEST P2 « revalidation après le n°255 »** (jouer `warnAuslastung` à
  l'écran), puis la `P3`, puis **TEST 59 — Aperçu en temps réel** (l. 883).
