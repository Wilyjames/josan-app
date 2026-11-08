# PREUVE — STUNDEN (MA-DESIGN-2b) · claude/ma-design-2 @ d1a3c58c53 (demande C lw4n / A z46g, umy4)
Relecteur : C.rel-cets · 08.11. Points : jeton L1445 zeitbefunde, banc + mutant, monde palette selon l'heure, 68/68, charte.

## Portes
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440. ESLint des fichiers touchés depuis la prod : 0. seed-prod-banc exit 0.
- Prod 1e070f0f67 NON ancêtre (merge-tree propre).
- 68/68 = ma-design + maDesign2 : VERTS. Fichiers de test touchés + maDesign2 : 79/79. Voisins zeitbefund + stunden + maDesign2 : 479/479.

## Jeton L1445
- `setZeitbefundeS(S.zeitbefunde||null)` est dans la seule branche démo (`if(!(demoOn||account.__devDemo)||data)return;`, « aucune écriture Supabase »). Aucun chemin prod touché. 22520 lignes.

## Mutants (7 + charte)
| # | mutant | résultat |
|---|---|---|
| Z1 | appel L1445 retiré | TUÉ (①) |
| Z2 | appel passé en commentaire | TUÉ (①) |
| Z3 | correction « abrechnung » du seed retirée | TUÉ (② + mq2-seed-stunden) |
| H1 | vorMontag inversé | TUÉ (2 cas mq2-seed-plan) |
| H2 | filtre « Fahrt du mardi dès lundi 06:00 » retiré | TUÉ |
| H3 | horloge réelle = mardi 10.11 | 68/68 verts : stable dans le temps |
| H4 | horloge réelle = lundi 16.11 | 68/68 verts : stable dans le temps |
| C1 | Stunden.jsx:311 `fontSize: "13px"` → `"11px"` | SURVIT : schrift reste à 49 |

## MAJEUR-1 — charte : 12 px bruts en CHAÎNE, invisibles au banc
- design.schrift-einheitlich ne lit que `fontSize: <nombre>` (regex `fontSize:\s*(\d+…)`) : `fontSize: "13px"` lui échappe. Le compte reste 49 = prod, mais le lot pose 12 tailles en px brut (la prod en a 0) :
  - Stunden.jsx:311, 313, 314 (13px) et 315 (12.5px) ;
  - StundenBrut.jsx:1354, 1362, 1483 (13px) et 1366, 1425, 1487 (12.5px) ;
  - PlanBrut.jsx:1436 (13px) et 2423 (20px).
- Selon la charte (ordre Wilfrid / A mvzg §3, 7f1b condition 3), aucun px brut, aucun style en ligne provisoire.
- Pour lever :
  - passer ces tailles sur les jetons (classe ou var(--fs-*)) ;
  - ET étendre le banc aux chaînes `"Npx"` ;
  - témoin : C1 doit rougir.
- Info pour C.rel-k4 (styles en ligne) : il reste 92 `style={{` dans maDesign2 (Stunden 8, StundenBrut 24, Plan 15, PlanBrut 42, autres 3).

## Tête 8eb8710914 (C a98a, remplace d1a3c58c53) — jeton A L1464
- L1464 (branche démo) : `setLnStateS(import.meta.env.DEV&&d.paletteWelt?(S.ln||{}):seedeDemoLnManagement(…))`. App.jsx 22520. seed-prod-banc exit 0 : `paletteWelt` absent du bundle de prod.
- AUCH_MAGAZIN = ["antraege","ln"]. ln BS-021 = { st:"digital" }, un état valide (ln/logic.js → « eingereicht »).
- ma-design + maDesign2 : 71/71 VERTS (68 + 3 de mq2-ln-demo).
- Mutants :
  - L1 (garde palette retirée) → TUÉ (①) ;
  - L2 (ln retiré du magasin) → TUÉ (③) ;
  - L4 (garde DEV retirée) → TUÉ (①) ;
  - L3 (BS-021 « digital » retiré du seed) → SURVIT. Mineur : ligne du seed sans banc.
- MAJEUR-1 inchangé : 12 `fontSize: "Npx"` toujours là (Stunden 4, StundenBrut 6, PlanBrut 2), banc toujours aveugle. 92 `style={{` inchangés.

## Revue FINALE 844afa89d3 (C 306l / A 502p) — delta depuis 8eb8710914
- Portes : invariants OK ; ESLint delta 0 ; seed-prod-banc exit 0 ; maDesign2 + ma-design 72/72 ; prod 1e070f0f67 non fusionnée (merge-tree propre).
- Charte : schrift 49 = prod (0 nouveau) ; klassen 62 = prod (0 nouveau).
- MAJEUR-1 LEVÉ : 0 `fontSize:"Npx"` dans src (ébauches PlanBrut/StundenBrut retirées, Stunden passé en classes). maDesign2 n'a plus que 2 `style={{`, les largeurs calculées des barres (L267). 0 `style={var}`.
- stil.js : 0 px, 0 rem/em/pt, 0 hex, 0 rgba. Une seule valeur brute : `font-size:min(var(--mx-fs-2xl),4.85vw)` (.mx-q-saldo).
- --mx-fs-* : 18 jetons, définis dans ma-app.js:9 (racine `.maapp`) ET redéfinis (11) dans ma-app.js:10 `@media (min-width:1024px){.maapp{…}}`. ma-app-tokens.js et stil.js n'en définissent aucun. Valeurs px seulement sur ces lignes de définition ; schrift ne les compte pas → pas de PRO_DATEI.

### Mutants mq2-keine-px / stil.js / klassen
| # | mutant | résultat |
|---|---|---|
| K1 | `style={{ color:"red" }}` dans Stunden | TUÉ (①) |
| K7 | `style={{ fontSize: 13 }}` | TUÉ (①) |
| K5 | stil.js `color:#777` | TUÉ (② + mq2-plan) |
| K6 | `.mx-q-leer` retiré de stil.js (classe utilisée avec une autre) | klassen NE voit PAS (règle « classe seule ») ; TUÉ par mq2-stunden |
| K6b | `.mx-q-luft2` retiré (classe utilisée seule) | TUÉ par klassen (62 → 63) : l'ajout MQ2_CSS à klassen agit |
| K2 | `color:"red"` greffé dans le style de largeur de barre | SURVIT (le filtre ① écarte tout style qui COMMENCE par width) |
| K3 | `const Z0={fontSize:13}` puis `style={Z0}` | SURVIT (① ne lit que `style={{`) |
| K4 | stil.js `font-size:0.8rem` | SURVIT (② ne lit que px/hex/rgba) |

## Contre-relecture 844afa89d3 → 647a275a90 → bba02f9b21 (C vrqm + n5vn / A 0ky8, ym9n)
- Après la fusion de la coque 283384a416 : maDesign2 + ma-design + maHeute + maTabbar + hotfix-0211 = 156/156 VERTS.
- Portes : invariants OK ; ESLint delta 0 ; seed-prod-banc exit 0 ; schrift 49 = prod ; klassen 62 = prod (0 nouveau).
- Plafond vw retiré : stil.js n'a plus de `vw` ; `.mx-q-saldo` est en `var(--mx-fs-2xl)` seul.
- mq2-keine-px resserré :
  - K2 (couleur greffée dans le style de largeur) → TUÉ ;
  - K3 (`style={Z0}`) → TUÉ ;
  - K4 (rem dans stil.js) → TUÉ ;
  - K8 (vw remis) → TUÉ.
- Survivants hors forme courante (info, ne bloque pas) : K9 `style={[{…}][0]}` et K10 `style={ {…} }` (espace avant l'accolade). La regex `style=\{(?!\{)\s*[A-Za-z_$]` laisse passer `[` et ` {`.
