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
