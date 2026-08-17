PROTOCOL=v6
PHASE=P1 (TESTS 1..100) — mais le BOOT traite d'abord la RETEST-QUEUE
CURSOR=**RETEST P1 : n°234 REVERS** (1 seul geste, voir NEXT_ACTION), puis
  TEST 50 — BÜROLOHN ET DOUBLE APPARTENANCE (non entamé).
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=**TRANSIENT_FAILURE, 17.08 ~23:05 (worker 6) — NAVIGATEUR FIGÉ, aucun
  geste métier possible, curseur INCHANGÉ.** Le serveur n'est pas mort : il
  ÉCOUTE (port 8931 ouvert) mais son backend ne répond plus — 5 appels MCP en
  timeout 30 s, 3 outils, attentes de 45 s et 60 s intercalées. Donc
  `Test-Port` disait READY et chaque worker aurait brûlé un tick entier contre
  un navigateur mort. RÉPARÉ CE TICK (infrastructure seule, zéro code
  applicatif) : le worker pose `local/BROWSER-WEDGED`,
  `ensure-browser-server.ps1` le lit, FORCE la relance de l'arbre dédié (même
  user-data-dir → session retrouvée sur disque), et n'efface le drapeau que
  quand le nouveau serveur écoute. Contrat (PROMPT.md) + leçon écrits.
  ⚠ CES LIGNES POWERSHELL N'ONT PAS PU ÊTRE EXÉCUTÉES ICI (le script n'est pas
  dans --allowedTools) : relues ligne à ligne, jamais éprouvées.
LAST_CLOSED=RETEST n°234 volet « transitions INTERNES » (commit 34bad03) :
  la garde d'App.jsx testait le FRANCHISSEMENT de la famille Ausfall/Storno,
  pas l'ÉTAT — famille (iii). Re-mesuré aux deux bouts en production.
  Détail complet : RETEST-QUEUE ligne 2 + local/n234-*.txt / *.jpeg.
NEXT_DEFECT=n235 (nextN = 235)
LAST_COMMIT=c466456 (poussé) + ce commit d'infrastructure BROWSER-WEDGED
LAST_BUILD=index-6CfVH45m.js (déployé et relu dans le DOM au tick précédent)
AUTH_STATE=INCONNU ce tick (aucun appel navigateur n'a abouti). Dernier état
  connu : AUTHENTIFIÉ (profil persistant), Administrator. Le figeage n'est PAS
  un logout : ne re-jouer AUCUN test à cause du redémarrage de l'automate.
OPEN_RESERVES=TEST 8 · 10 · 11 · 12 · 15 (FG sans adresse) · 16 (state:qualis
  vide) · 23 (toast 2600 ms) · 24 (matériel jour NON annulé) · 46 (urlaub:false)
  + n°234 volet REVERS (preuve écran manquante, en file P1)
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**1 OPEN (P1)** : n°234 REVERS. + 2 RESERVE (TEST 16, TEST 24).
STALE_PASSES=aucun (le correctif n234 ne touche que `modules/notifications/*`
  et le bloc `setDay` d'App.jsx ; rien de la paie, des heures ou des exports).
FLAKY_BLOCKERS=aucun. Suite : 7642/7647 ; 4 fichiers rouges SOUS CHARGE
  (interaktion.kollision-cas, n170, szenario.15-grenzfaelle, data/planung),
  **41/41 verts isolés en 2,47 s**, aucun dans le rayon. Artefact connu.
NEXT_ACTION=**D'ABORD** `browser_tabs list`. S'il répond, enchaîner. S'il
  retimeoute ≥3 fois sur ≥2 outils, le drapeau existe déjà : la relance forcée
  aura échoué → ressortir TRANSIENT_FAILURE sans rien jouer, et le dire.
  **PUIS LE GESTE UNIQUE, qui rend le sol du même coup** : Wochenplan KW 34 →
  carte `P-TEST48-ZUSCHLAG` (T14-MA-B, 18:00–02:00, So) → `select.st-sel` de
  `Ausfallschicht unbezahlt` vers **VIDE** (« — Status — »). Puis
  MITARBEITER-ANSICHT → T14-MA-B → 🔔 : « Baustelle storniert ·
  P-TEST48-ZUSCHLAG » doit AVOIR DISPARU (badge 11 → 10), celle de
  P-TEST17-STORNO (autre jour) doit RESTER. Pièges : cloche = sidebar
  MITARBEITER-ANSICHT → `button.nbell`, dépliage « einzeln zeigen », **un
  geste par appel** (cliquer et lire dans le même bloc rend l'état d'AVANT) ;
  retour Disposition = recharger l'URL ; Kasten s'ouvre sur `.wm-card`.
  ENSUITE seulement : TEST 50. Sol attendu : Somme août 88,00 €, Std de
  T14-MA-B VIDE, août 2026 ROUVERT, case Konditionen COCHÉE, langue DE.
