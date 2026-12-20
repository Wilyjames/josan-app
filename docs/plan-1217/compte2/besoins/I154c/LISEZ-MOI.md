# I154c — anschluss-lesen-1217 : les deux portes A61 (patch, zone interdite)

**Rouge visé.** `src/modules/v2/anschluss/__tests__/anschluss-lesen-1217.test.js`, 1/19 :
« 16.7 · index.js : aucune chaîne vers la paie, woche.js, supabase, réseau ».

**Preuve (19.12.2026, tête d'essai `reprise/pose-1218-n-essai` @ 1173fb4080).**
`reinheit(anschluss/index.js)` (kern/__tests__/reinheit.js : un chemin de paie est reconnu par son NOM, jamais ouvert) :
- 112 fichiers atteints ; `lohn = []` : **aucune chaîne** vers un fichier de paie ni vers `src/lib/woche.js` ;
- `verboten` = exactement deux lignes, toutes deux « nennt supabase » (un nom, pas un import) :
  - `src/modules/v2/kern/appTor.js` — REPRISE **cead9902aa** (A61 (2) : la porte ; le client est déposé par l'app, jamais importé) ;
  - `src/modules/v2/anschluss/vertretungSicht1219.js` — REPRISE **7d82e819c6** (A56 n°29). Ses imports (cités, cible non ouverte
    au-delà) : `../../../lib/schalterKarte.js`, `../../../lib/akteurKarte.js`, `../propagation/sichtbarkeit.js`, `../kern/appTor.js`
    (`appSupabase`). Aucun import de `vertretungQuelle.js` ni d'un fichier de paie.
- aucun « Paket », aucun « importiert …supabase », aucun réseau/stockage.

**Correctif (`anschluss-lesen.patch`, test seul).** Les deux portes sont admises par leur **chemin exact** et pour le seul
motif « nennt supabase » (`PORTEN_A61`, commentaire qui nomme les deux commits). Le refus de la paie et de woche.js reste
**total** et se renforce : `dateien` filtré par PAIE vide **et** `r.lohn` vide (nouvelle attente).

**Prouvé dans un arbre jetable** (git worktree détaché sur 1173fb4080, patch appliqué), fichier seul, `--maxWorkers=1` :
- base : **19/19 UTC, 19/19 Europe/Berlin** ;
- contre-épreuve 1 — une 3e porte (`kern/dritteTor.js`, nomme supabase, importée par vertretungSicht1219.js) → **rouge** (18/19, UTC et Berlin) ;
- contre-épreuve 2 — `appTor.js` importe `src/lib/woche.js` (jamais ouvert) → **rouge** (18/19, UTC et Berlin) ;
- contre-épreuve 3 — `appTor.js` importe un nom de paie `src/lib/lohnZzFaux.js` (fichier factice du banc, reconnu par son nom) → **rouge** (18/19, UTC et Berlin) ;
- retour à la base : 19/19 et 19/19.

**Appliquer (compte 1, zone anschluss) :** `git apply docs/plan-1217/compte2/besoins/I154c/anschluss-lesen.patch`.
Aucun autre fichier touché ; aucune garde de paie affaiblie.
