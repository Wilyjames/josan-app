# besoins/paie-code-nicht-lohn — 01 (I135, compte 2 → compte 1) · variante acceptée par C1 QUELLEN (REPONSES 03:45)

Remplace le patch `paie-code-casse` (`[lL]ohn|LOHN`), REFUSÉ à raison : il laissait passer lOhn, LoHn, lOHN…

**Ce que fait 01** (`src/__tests__/chiffres-einsatz-1215/`, 2 fichiers, 39 lignes ajoutées, 1 retirée) :
- `_paieCode.js` : `/lohn/i` GARDÉ TEL QUEL ; `NICHT_LOHN = new Set([...])` = 2 CHEMINS EXACTS seulement —
  `src/modules/ln/digitalOhneDokument.js`, `src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js` (« lOhne » camelCase) ;
  `istPaieCode = (f) => /^(src|supabase|scripts)\//.test(f) && /lohn/i.test(f) && !NICHT_LOHN.has(f)`.
- `paie-code-nicht-lohn.test.js` (nouveau) : deux entrées exactement, chacune EXISTE (fichier) ; « ohn » n'y apparaît qu'en « lOhne »
  camelCase (minuscule, puis « Ohne ») ; contre-épreuve : lOhn, LoHn, lOHN, LOHN, lOhN (src/scripts/supabase) et tout VOISIN d'une
  entrée (autre extension, autre dossier, autre casse du nom) restent de la paie.
- Les deux fichiers exclus ne sont lus que par leur NOM (git diff --name-only, existsSync) — jamais ouverts, ni par le banc, ni ici.

**Preuve** (arbre jetable = tête `reprise/pose-1218-n-essai` @82b71f3272 + 01 ; chaque banc seul, `--maxWorkers=1`, UTC ET Berlin) :

| banc | tête seule | tête + 01 |
|---|---|---|
| chiffres-einsatz-1215.test.jsx | ROUGE 1/20 (⑤ : `signalOhneAblauf.js` pris pour de la paie) | **20/20** UTC + Berlin |
| paie-code-temoin.test.js | 2/2 | **2/2** UTC + Berlin |
| paie-code-nicht-lohn.test.js | — | **3/3** UTC + Berlin |
| v2/__tests__/keine-paie.test.js | 1 rouge (zweiterStand.js, préexistant) 436/437 | **inchangé** : le même rouge, 436/437 (01 ne le touche pas) |

Contre-épreuves (ROUGES, comme attendu) :
- fichier factice `src/lib/lOhnZeuge.js` (git add -N, contenu `export const x = 1;`) → chiffres-einsatz ⑤ ROUGE : `[ 'src/lib/lOhnZeuge.js' ]`.
- mutant `/[lL]ohn/` (le patch refusé) à la place de `/lohn/i` → paie-code-nicht-lohn ROUGE : `src/lib/lOhn.js: expected false to be true`.

Appliquer : `git apply docs/plan-1217/compte2/besoins/paie-code-nicht-lohn/01-nicht-lohn.patch` (vérifié `git apply --check` sur 82b71f3272).
