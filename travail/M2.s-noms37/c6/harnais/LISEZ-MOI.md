# C6 · harnais #209/#210/#211 — mode d'emploi pour M1 (accès prod)
1. Clone à la TÊTE DE PROD du 37 (préparé et chargé sous le piège sur la candidate 43b68e8528 le 13.11 : 0 tentative, skip sans entrée) avec node_modules. Copier `c6-harnais.test.js` en `src/__tests__/allumage-c6/c6-harnais.test.js` (sans commit).
2. EXPORT, lecture seule, AVEC réseau (cwd = le clone) :
   `F=$(mktemp -d)/c6.json; node <bus>/travail/M2.s-noms37/c6/harnais/c6-export.mjs "$F"`
   Il refuse une sortie dans le dépôt ou dans un dossier « bus ». Il imprime seulement des comptes (clés, semaines, lignes conf).
3. CALCUL, hors ligne SOUS LE PIÈGE (aucun navigateur, aucun sous-processus) :
   `C6_EINGABE="$F" C6_SORTIE=<bus>/travail/M2.s-noms37/c6/c6-harnais-sorties.json env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/allumage-c6/c6-harnais.test.js`
   NE PAS poser C6_TEST_OHNE_BIS ni C6_TEST_TOR_AB (validation locale sur jeu inventé seulement).
4. EFFACER la copie brute : `rm -f "${F:?}"`, puis le test copié.
La sortie (C6_SORTIE) ne contient que des COMPTES : lignes de paie (MA × mois) qui montent / baissent / restent, MA qui gagnent / perdent, mois touchés. Aucun nom, aucun montant.
Validé en local sur un jeu inventé (comme le banc c6-preuve) : #209 → 1 ligne monte, 0 baisse ; 0 tentative sortante.
Limites : sans Urlaub/Krank/Schulung (kategorienJeMa), sans AZK ni Ausgleich ; Ist lu dans la copie app_state (state:ist) ; semaines lues dans app_state (plan:index, plan:week:*) — si le plan vit seulement en tables, l'export le dira (semaines = 0).
5. COMPLÉMENT (M2.s-noms37 ou n'importe qui) : `node <bus>/travail/M2.s-noms37/c6/complement.mjs` imprime les 3 lignes #210/#211 (comptes seulement) à envoyer au coordinateur en complément du RENDU C6 …trd7.
Note 13.11 : le commentaire de tête du harnais ne cite plus le nom de la variable navigateur (blanche.mjs l'excluait à tort) ; liste blanche : 0 exclu.
