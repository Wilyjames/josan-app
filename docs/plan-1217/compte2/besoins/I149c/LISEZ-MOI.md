# I149c — ROUGES-TETE-NUE (tête 94624ae905, 19.12.2026)

Chaque banc lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin.

| Banc | Tête nue | Commit cause (bissection) | Propriétaire | Kopie ? | Suite |
|---|---|---|---|---|---|
| `g6-inverse-gardes-1204-pglite` | 9/10 | aa05938a83 (I35 C2-RELECTURE-SQL-C2) : l'inverse de 503600 retire désormais `zwilling_chat_ereignis_an` | COMPTE2 | non (PGlite, vraies migrations) | correctif sur cette branche : la fonction sort de BLEIBEN → 10/10 |
| `kern` (v2/kern) | **20/20** (vert) | — : rendu vert sur la tête par 926377d969 (REPRISE, « A61 · kern pur ») | REPRISE/C1 | non | rien à faire ; le patch I150 (a) n'est pas nécessaire au vert |
| `pilot-173-174` | 16/17 | 85fa90b5cb (REPRISE, V2 A8) : fiche `concept-v2-ergebnis-echt-1219.md` sans clé au plan | REPRISE/C1 (fiche et plan) | non (lit docs/schalter) | patch `01-plan-ergebnis-echt.patch` ci-dessous |

## g6 — pourquoi le correctif ne retire rien

Bissection : ed6c93d741 = 10/10, puis premier rouge = aa05938a83. Depuis ce commit, l'inverse de 20261219503600 RETIRE
`zwilling_chat_ereignis_an()` (« l'inverse ne laisse rien »). La liste BLEIBEN la nommait encore comme une fonction restée
(F55 C2-F55-RESTE, écrit avant I35). Le correctif la sort de BLEIBEN. Le banc est plus strict, pas plus lâche :
`uebrig == BLEIBEN` exactement, donc une fonction restée en trop serait rouge. Aucune assertion n'est retirée,
aucune exemption n'est ajoutée, aucune migration n'est touchée.

## pilot-173-174 — `01-plan-ergebnis-echt.patch` (C1, propriétaire du plan)

Cause : la fiche `concept-v2-ergebnis-echt-1219.md` (85fa90b5cb) est arrivée sans clé dans `plan.js`. Il y a 120 fiches pour
119 clés, et le banc ① « liste exacte » est rouge.

Le patch ajoute une ligne :
`concept:v2_ergebnis_echt_1219`, phase `vorbereitung`, `sieht: PLAN`.
- **Profil**, d'après la fiche : « jedes Profil, das die Zwilling-Steuerung sieht (Recht = Ansicht „plan“) ».
- **Phase**, d'après la règle PILOT-PHASES : la clé est absente du §B et n'est pas en prod, donc EN ATTENTE → vorbereitung.

La ligne est placée juste après `concept:v2_ergebnis_1218`. C1 peut trancher autrement (par exemple `sieht: LEITUNG` comme
`ergebnis_1218`) : le banc ① ne demande que la clé.

Patch posé sur la tête (puis retiré), chaque fichier en UTC et Berlin :
- pilot-173-174 17/17 ; population 46/46 ; pilot-ecran 21/21 ;
- pilot-1218 16/16 ; pilot-profil 27/27 ; pilot-p3 17/17 ; a26 4/4 ; a27 6/6 ; a31 20/20 ; meine-profile-rein 3/3 ;
  pilot-karte-neu 2/2.

population-porte reste à 11/12 : ce rouge existe déjà sur la tête nue et il est corrigé par
`reprise/c2-seul-population-porte-1219` @ a2a2e4370d.

Note : la branche `reprise/c2-int-pilot-liste-1219-tete` @ 1fbfee022b ne corrige PAS ce rouge. Son `plan.js` est identique
à 57ba54048d, comme celui de la tête : il manque la même clé.
