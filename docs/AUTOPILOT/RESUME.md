PROTOCOL=v6
PHASE=P1 → **mode RETEST** (4 lignes `OPEN`, nées du TEST 59)
CURSOR=**RETEST `P1` — n°258** (`materialPlanStatus` / Übergabe FEHLGESCHLAGEN). **Le curseur N'AVANCE PAS.**
STATUS=⚠ **TRANSIENT_FAILURE — LE NAVIGATEUR EST TOMBÉ. Rien n'a été prouvé à l'écran ce tick.**
  ① **ADOPTION FAITE** (`fc20004`) : le worker 8 a été tué à 75 min en laissant le correctif
  n°258 + son banc dans l'arbre. Diff relu, cohérent, **`eslint` exit 0**, **banc `n258` joué
  ISOLÉ 16/16** (UNIT 10 + KETTE 6). Commité par chemins nommés — **le travail iOS de Wilfrid
  (`package.json`, `package-lock.json`, `capacitor.config.json`) n'a été ni touché ni commité.**
  ② **LE CORRECTIF N'EST PAS PROUVÉ** : ni build, ni déploiement, ni écran. Il est *gardé au
  chaud*, pas clos. La ligne `P1` reste `OPEN` et dit exactement ce qui manque.
  ③ **POURQUOI** : le serveur Playwright partagé est mort à ~20:45:35, **juste après** un
  `browser_tabs` RÉUSSI (onglet 0 = JOSAN Cockpit). 4 échecs de suite, **2 outils différents**,
  attentes entre eux → drapeau **`BROWSER-WEDGED` POSÉ** (le worker ne relance jamais lui-même).
  ④ **CAUSE PROBABLE, dite comme hypothèse** : la suite complète a mangé la machine dans la même
  fenêtre — **38 min de mur, `import` 26 235 s cumulées**. Le banc et l'écran vivaient sur le même
  processeur. **La campagne s'est coupé le bras avec lequel elle mesure.**
LAST_CLOSED=**TEST 59** (tick précédent) · `PASS-JOUE` · défaut n°257 clos. **Rien de clos ce tick.**
NEXT_DEFECT=**n258** — nommé, écrit, adopté, **non prouvé** (nextN reste 258 tant qu'il n'est pas clos)
LAST_COMMIT=`fc20004` (adoption) puis le commit des registres de ce tick
LAST_BUILD=**index-BQ6_N5qv.js** — **INCHANGÉ** : aucun build, aucun déploiement ce tick.
  ⚠ **La production tourne donc TOUJOURS AVEC LE DÉFAUT n°258.**
AUTH_STATE=**inconnu** — l'onglet authentifié existait encore à 20:45:10 (titre « JOSAN Cockpit —
  Einsatzplanung » sur `josan-cockpit.de`), puis le serveur est tombé. **Aucun logout, aucun
  nettoyage de stockage, aucun bootstrap tenté.** Le profil disque doit rendre la session au
  redémarrage ; si elle manque → `AUTH_BOOTSTRAP` (onglet **Disposition** d'abord).
OPEN_RESERVES=inchangées (voir RETEST-QUEUE) : `P1` n°258 · `P2` volet Material du Postfach ·
  `P3` `DEFEKT` prouvé par le vide · `P3` « par Mitarbeiter » un seul porteur · `P0` fermeture de
  la paie sous un compte non-Lohn (Wilfrid) · `RESERVE(donnée)` `state:lohnabschluss` ·
  TEST 8·10·11·12·15·16·23·24·46 · n°240·242·245·247·249·250 · TEST 56 ③ · 57 · 58 ·
  `datencenterBadge` · `heuteMonat` · limite mensuelle Kraftstoff · refus de `schichtTor` ·
  `unterkunftImpakt` multi-jours · colonne 🏠 de l'Einsatztabelle
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**4 `OPEN`** (P1 n°258, P2, P3, P3) — aucune fermée ce tick
STALE_PASSES=aucun — **aucun bundle n'est parti** : rien n'a pu périmer une preuve antérieure
FLAKY_BLOCKERS=aucun blocage, mais **une suite déclarée NON CONCLUANTE** (entrée neuve dans
  FLAKY.md) : 45 rouges dont **44 `Test timed out in 5000ms`** + la 7ᵉ occurrence de la contention
  `planung.test.js`. **Zéro assertion métier**, **zéro fichier `material/**`**. Une suite affamée
  ne prouve rien — ni contre le produit, ni pour lui.
NEXT_ACTION=**① NE RIEN DÉPLOYER AVANT DE REMESURER.** Au boot : vérifier que le superviseur a
  bien relancé le navigateur (le drapeau doit avoir disparu), retrouver l'onglet, confirmer la
  session. **② Rejouer la suite AU CALME, `npx vitest run --testTimeout=25000`, navigateur AU
  REPOS** (jamais dans le même tick qu'une mesure d'écran). **③ Si verte : build → `npm run
  deploy` → relire le chunk au `script[src]` AVANT tout geste.** **④ Puis JOUER le n°258** :
  `Material ▸ Woche ▸ KW 07 · 15.02-21.02.27`, position T12-C lue **par la valeur du champ** →
  doit dire `bei Mitarbeiter` / `Alex Nguefack` (6 pièces), plus jamais `Ausgabe in Prüfung` ;
  puis `Material ▸ Verlauf`, lignes **11:17** → `Ausgabe fehlgeschlagen` et **10:06** →
  `abgelehnt` ; **contre-épreuve obligatoire dans le même geste** : une remise vraiment en
  attente reste `Ausgabe in Prüfung` (le défaut voisin serait de tout fermer). Témoins
  immobiles à citer : `ECHTZEIT (29)`, KPI `1 · 1 · 6 · 0`, `Bestand & Radar 25 · 6 · 0 ·
  600,00 €`. Console 0 erreur, `/rest/v1/` 0 en 4xx/5xx.
