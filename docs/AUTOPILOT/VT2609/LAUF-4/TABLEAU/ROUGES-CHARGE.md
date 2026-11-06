# ROUGES-CHARGE — lot neuf, 06.11.2026

Ordre de Wilfrid (06.11, 18:55) : les rouges tolérés DOIVENT être corrigés (lots/rouges-toleres.md,
UEBERGABE §13.7). Mandat de ce lot : points 3, 4 et 6. Branche `coord/rouges-charge`, partie de
`0da52d588` (= k3/deploy-t21 = prod). Session `session_016ocQJZtPYz2VMJFVN2ceEe`.
Coordinateur : `session_016ocQJaH35WqXWHrxctauHm`. Clause 548 levée par Wilfrid (relayé par le
coordinateur, 06.11 ~19:57).

Aucune borne n'a bougé : ni ratio, ni testTimeout, ni délai de banc.

## Point 3 — g6-eigen-viele-pglite ② (chronométrage sous charge)
- Cause : alt mesuré en entier (3 passages, min), PUIS neu. Une charge par à-coups qui tombe
  sur la série neu sans toucher la série alt donne neu > alt/2 sans que le code y soit pour rien.
  Une charge CONSTANTE ne le rougit pas (12 boucles : alt 736 / neu 172, vert).
- Rouge prouvé sur la base : charge intermittente (12 boucles, 0,7 s / 0,7 s), rouge 1 fois
  sur 6 (alt 206, neu 135) ; et, DÉTERMINISTE, un essai jetable qui déclenche la charge entre
  les deux séries : ancienne procédure rouge 3/3 (alt 166/neu 130, 202/243, 211/228).
- Correction : 7 PAIRES entrelacées (alt-neu, neu-alt, en alternance), rapport neu/alt par paire,
  MÉDIANE des rapports < 1/2. Même seuil. Même essai jetable : vert 3/3 (médianes 0,31, 0,28, 0,27).

## Point 4 — josan-v2-001 (au-delà de 20 s sous charge)
- Profil : trois bancs (⑥, « aucune clé… », « HORS PORTE ») recalculaient CHACUN
  `matrixAusDemCode(ROOT)` (≈ 7 s seul : lecture et balayage de src/, gate-sweep). Seul : 9,8 s,
  7,7 s, 5,5 s. Sous 12 boucles de charge : 24,4 s, 20,9 s, 20,9 s → ROUGE (EXIT=1, 3 sur 12).
- Correction : la matrice est calculée UNE fois dans le `beforeAll` (borne 300 s existante,
  inchangée) ; les trois bancs la lisent. Sous la même charge : 37 ms, 5 ms, 25 ms → VERT 12/12.

## Point 6 — v10.oeil-sol-propre-port-libre (faux rouge sans dist/)
- `--sol` monte un VRAI `vite preview` : sans `dist/index.html`, oeil.mjs et mobil.mjs refusent
  (exit 2). Rouge prouvé sur la base sans dist/ : 3 sur 3, EXIT=1.
- Tranche : le banc CONSTRUIT `dist/` lui-même (`npm run build`, la commande officielle, ≈ 12 s)
  quand il manque, une fois, dans un `beforeAll`. Jamais sauté : si le build échoue, le banc
  échoue avec la fin de la sortie du build. Un dist/ présent est servi tel quel. Aucun autre banc
  de la suite ne lit ni n'écrit dist/ (vérifié par recherche). Vert sans dist/ au départ : 3/3.
- Pourquoi pas seulement « un message clair » : le message existait déjà (« dist/ absent. Lancer
  d'abord: npm run build ») ; le banc restait rouge dans un conteneur frais, et le critère de fin
  est la suite entière à 0 rouge.

## État
- 06.11 ~19:50 · RENDU 5a031a2c5 (patch-id b79b1de69). Bancs du lot 3 fichiers / 17 tests EXIT=0 (sans dist/ au départ),
  mutants 6/6 morts, ESLint=0, liens=0, refus=0, build=0. flex-zeilen.sweep EXIT=1 (TeamleiterBereich:438/440) :
  hors périmètre, corrigé par K3 974376f61, déjà dans a1f95e4a4 (train 22). Suite entière : au train (RÈGLE VITESSE).
