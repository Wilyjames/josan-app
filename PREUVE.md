# PREUVE — relecture adverse de k3/mineurs (LAUF 4)

Objet : `0da52d588` (prod) → `98b4c7048` (tête de `origin/k3/mineurs`).
Relecteur : session https://claude.ai/code/session_016ocQJb6KCAafwBesh7q4pX — 06.11.2026.

## VERDICT : REJETÉ (tête 98b4c7048)

Un bloquant (rouge voisin introduit par 896138055, « voisins 0 » du RENDU faux), un majeur (deux protections d'ErsatzKetteHost retirées sans remplacement), un mineur.

## Chiffres

| Contrôle | Résultat |
|---|---|
| patch-id --stable 0da52d588..98b4c7048 | `1342348c348e9fc119f5ab42208be968375b6b62` = annoncé |
| Commits | 7fd4d7904, 8e23eedd4, 6d457f613 (TABLEAU), 896138055, 98b4c7048 (TABLEAU) |
| Rouges sur la base (tests de la tête, sources de 0da52d588) | 6 : fn-kette 2/27, k3-mineurs-befund 4/7 ; boîte-ouverte 0/3 (attendu : le composant n'a pas changé, c'est un remplacement de preuve) |
| Verts sur la tête | fn-kette 27/27, boîte-ouverte 3/3, k3-mineurs-befund 7/7, bugs947 l14 S066-8 10/10 |
| Voisins (108 fichiers ketten/statistik + appelants de kettenRepository/BefundRueckwege, un à la fois) | **1 rouge** : `src/lib/ketten/__tests__/s3-kette-ersatz-vorbereiten.test.js` 1/26 (vert à 0da52d588 et à 8e23eedd4, rouge depuis 896138055) |
| Mes mutants | 10 : 8 tués (MA, MB, ME, MF, MG, MH, MI, MJ), **2 survivants** (MC, MD) — tués à la base par l'assertion retirée |
| Porte liens.mjs --plan --controle | 0 |
| Porte refus-motif-leer.mjs | 0 |
| npm run build | 0 |
| ESLint fichiers touchés | 0 |
| Invariants | App.jsx 22520, roles.js 1901, styles.js 21440 |
| merge-tree 78c7a3e0d / tête | propre |
| merge-tree contre les 7 K3 | 6 propres ; k3/fn-retours : conflit `audit-schirm-rendu.test.js`, **pré-existant** (identique avec 0da52d588 seule ; k3/mineurs ne touche pas ce fichier) |
| Registres du Wortlaut (gardes n°298/n°340) | non touchés par la branche → gardes sans objet, rien à numéroter |

## Bloquant

**B-1 — `src/lib/ketten/__tests__/s3-kette-ersatz-vorbereiten.test.js:509` rouge, introduit par 896138055.**
Le test « interrompre la chaîne n'efface pas ce qui est fait » appelle `K.abbrechen({ ketteId, grund })` sans `drole`, avec une session einsatzleiter. Depuis `repository.js:1032` (`const rolle = txt(drole) || null`), la porte rend `falsche_rolle` ; `r.kette` est indéfini → `TypeError: Cannot read properties of undefined (reading 'stand')` à :510. Le RENDU annonce « voisins 0 » : faux. L'autorisation du coordinateur ne couvrait que `bugs947/l14/JOSAN-V2-R15-S066-8-ketten.test.js` ; ce troisième fichier (lignes 509 et 516) doit être soit autorisé et complété par `drole` sans changer d'assertion, soit traité autrement. Aucun autre appel sans drole dans `src/**/*.test.*` (grep `.abbrechen(` hors lignes portant drole : seulement fn-kette:316, voulu, et s3:509/516).

## Majeur

**M-1 — `src/modules/ketten/__tests__/fn-kette-abbrechen-wiederholen.test.js:371` (ancien bloc ⑧ « l'écran garde la boîte ouverte ») : deux protections de `ErsatzKetteHost.jsx` supprimées sans remplacement.**
L'ancien test vérifiait aussi l'hôte : « un refus rend false » (`ErsatzKetteHost.jsx:152`) et « l'exception de la porte est dite par un catch qui rend sag(...) » (`:145`). Le nouveau `fn-kette-boite-ouverte-rendu.test.jsx` ne rend que `KetteAbbrechen`/`SchrittWiederholen` avec un `onAbbrechen` de banc qui renvoie `false` : le contrat de l'hôte n'est plus prouvé nulle part.
- MC (`:152` `return false` → `return true`) : survit sur les 6 fichiers qui citent ErsatzKetteHost/KetteSteuerung (smart-s6 4/4, boîte-ouverte 3/3, fn-kette 27/27, aud-d06 4/4, audit-schirm-rendu 256/256, S093-3 6/6). Tué à la base (fn-kette de 0da52d588 : 1 rouge).
- MD (`:145` `return sag(` → `sag(` : l'exception rend `undefined`, donc `ok !== false`, la boîte se ferme et le motif est perdu) : même résultat, survit à la tête, tué à la base.
Scénario : un refus de la porte (ex. `schon_abgebrochen` venu d'un 2e onglet) ou un 503 du magasin ; avec MC/MD, l'écran ferme la question et efface le motif saisi — exactement ce que le lot dit « prouvé ». Correctif : garder les deux assertions de l'hôte (ou rendre l'hôte), en plus du rendu.

## Mineur

**m-1 — `src/modules/statistik/components/Wirtschaft.jsx:668` : une lecture des Befunde en échec finit en faux vide.**
`qB.isPending` couvre le chargement et les reprises (retry 2), mais après l'échec définitif React Query v5 passe `status:"error"`, `isPending:false`, `data` indéfini → `befunde=[]` → « Noch kein Befund auf dieser Baustelle. ». Sonde `sondes/zz-sonde-befunde-fehler.test.jsx` (2/2 verts) : (1) l'observateur avec la requête de l'écran finit `isPending=false` ; (2) l'écran rendu dans cet état peint `wirtschaft.befunde.leer`. Comportement pré-existant (la base affichait le vide d'emblée), mais l'affirmation « jamais un faux vide » n'est pas tenue : brancher `qB.isError` sur un texte d'erreur.

Non-défauts vérifiés :
- **Blocage de « lädt »** : `qZu` (`Wirtschaft.jsx:304`) est `enabled` dès qu'un Befund porte un mois valide, et `monatLaedt` n'est vrai que sous cette même condition → aucun gris éternel par requête désactivée ; la queryFn avale chaque erreur (`zu[m]=false`), donc jamais d'état erreur (repli « inconnu = ouvert », pré-existant, la porte `monatsTor` refuse de toute façon). `qB` n'a pas d'`enabled`.
- **bugs947/l14/JOSAN-V2-R15-S066-8-ketten.test.js** : diff exact = 2 lignes (131, 273), `drole: "master"` ajouté à `K.abbrechen`, 0 ligne `expect` changée ; la version de base de ce fichier est rouge 2/10 sur la tête (justifie l'ajout) ; condition du coordinateur tenue.
- **Appelants applicatifs d'abbrechen** : seul `src/modules/ketten/steuerung.js:62`, qui passe `drole` ; il est appelé par `ErsatzKetteHost.jsx:178-179` avec `drole`. Aucun appel dynamique : `auftragLauf.js:198` ne nomme qu'une porte `ketteAbbrechen` qu'aucune table `tueren` n'implémente ; `scripts/v10/lauf4/kontrollen.mjs` passe `drole` à chaque eingabe. Pas de casse en prod.
- **Texte du refus** : `schrittRefus("falsche_rolle", { bereich, text })` — l'extra écrase bien le texte (MF tué). Même phrase que `steuerung.js:60`.
- Wortlaut nouveau : « Monatsstatus wird geladen … », « Befunde werden geladen … » passent par `tt()` ; aucun registre numéroté touché.

## Mutants (script `sondes/mut.sh`)

| | Mutation | Résultat |
|---|---|---|
| MA | KetteSteuerung `if (ok !== false)` (abbrechen) → `if (true)` | tué (boîte-ouverte 1/3) |
| MB | idem wiederholen | tué (1/3) |
| MC | ErsatzKetteHost:152 refus → `return true` | **survit** (tué à la base) |
| MD | ErsatzKetteHost:145 catch sans `return` | **survit** (tué à la base) |
| ME | repository : repli sur la session (`handelnde(von, drole).rolle`) | tué (fn-kette 1/27) |
| MF | repository : refus sans `text: KETTE_ABBRECHEN_VERBOTEN` | tué |
| MG | Wirtschaft `qB.isPending` → `false` | tué |
| MH | Wirtschaft `monatLaedt` → `false` | tué |
| MI | BefundRueckwege : span de la raison retiré | tué (2/7) |
| MJ | BefundRueckwege `disabled={!!monatZu}` | tué (2/7) |

Aucune branche de lot modifiée, ni main ; aucune connexion prod/staging ; worktrees jetables supprimés.
