# PREUVE — contre-relecture K3-t4b (06.11.2026)

Relecteur : session `session_016ocQJYViGVBEhhNPCRzsWW`, pour le coordinateur `session_016ocQJaH35WqXWHrxctauHm`. Elle fait suite à PREUVE-T4.md (744872d01).
Prod : a1f95e4a4. Méthode : worktrees jetables dans le scratchpad (node_modules en lien symbolique), et une fusion locale des 6 têtes, jamais poussée.
Aucune branche de lot modifiée, main non plus. Aucun stash, aucun force-push, aucune PR, aucun commentaire GitHub. Aucune connexion à la prod ni au staging, aucun secret, aucune donnée personnelle.

## Verdicts

| # | Branche | ancienne → nouvelle tête | patch-id --stable (ancienne..nouvelle) | Verdict |
|---|---|---|---|---|
| 5 | k3/fn-datencenter-t4 | 134fcf7db → **e87c2877a** | 1f801d115e97… ✓ | **ACCEPTÉ** (le Majeur M4 est levé) |
| 6 | k3/wiedervorlage-t4 | 2046bb33c → **6bd016a3b** | 74f99608ec3f… ✓ | **ACCEPTÉ** |
| 4 | k3/mineurs | 1fbe50314 → **a581c5c06** | 13882c472e25… ✓ | **ACCEPTÉ** (Mineurs) |
| 2 | k3/fn-assistent | ef686c07f → **d3ab434b6** | ab969829623f… ✓ | **ACCEPTÉ** |
| 1 | k3/fn-retours | d2e51fb4e (inchangée) | — | ACCEPTÉ (T4) |
| 3 | k3/ecrans-2 | cdf307e96 (inchangée) | — | ACCEPTÉ (T4) |

- Les quatre nouvelles têtes sont en avance rapide sur l'ancienne (`merge-base --is-ancestor`), avec un commit chacune et aucune réécriture.
- Les têtes ont été lues après `git fetch origin --prune`.

## Contrôles

| Contrôle | Résultat |
|---|---|
| Portes `liens.mjs --plan --controle` / `refus-motif-leer.mjs` | 0 / 0 sur les 4 nouvelles têtes et sur la fusion des 6 |
| `npm run build` | EXIT=0 sur les 4 têtes et sur la fusion |
| ESLint sur les fichiers touchés | EXIT=0 sur les 4 têtes |
| Invariants App.jsx / roles.js / styles.js | 22520 / 1901 / 21440 sur les 4 têtes et sur la fusion |
| merge-tree des 6 têtes contre a1f95e4a4 | 5/6 sans conflit ; fn-retours garde le conflit **pré-existant** `audit-schirm-rendu.test.js` (union, comme en T4) |
| merge-tree des 6 têtes contre 78c7a3e0d | 6/6 sans conflit |

- La fusion séquentielle des 6 sur a1f95e4a4 (union pour le conflit) donne b28eff7e0, jamais poussée.
- Sur cette fusion : audit-schirm-rendu, kontrast, be-recettes-310 et wiedervorlage-pglite, plus `src/modules/{datencenter,abwesenheit,statistik,ketten}`, `src/lib/ketten` et `src/lib/assistent`.
- Résultat : **217 fichiers, 2797 tests, EXIT=0**.

## 5 · fn-datencenter-t4 (e87c2877a)

- `kastenMonate` (zielWahl.js:23-28) passe par `berlinTag(w.monday)` et `berlinTagPlus(mo, 6)` (lib/dates.js:382, :389).
- **Ma sonde R7, rejouée telle quelle** (semaines construites comme `addWeek`, TZ=Europe/Berlin) : **verte, 3/3**.
  - (a) Le lundi 01.06.2026 donne `["2026-06"]`.
  - (b) La semaine du 26.10 au 01.11.2026 est signalée quand novembre est clos.
  - (c) Cas ajoutés par le relecteur : les deux changements d'heure (30.03 et 19.10 → 25.10), le passage d'année 28.12 → 03.01, et un `monday` illisible qui donne `[]`.
- Le banc de la branche passe aussi sous TZ=UTC (15/15) : il ne dépend plus du fuseau de la machine.
- Les tests de la tête rejoués sur les sources de 134fcf7db : 3 failed / 15, EXIT=1. Sur la tête : 15/15.
- Mutants :

| Mutant | Résultat |
|---|---|
| MU1 : retour au calcul UTC (`toISOString().slice(0,10)`) | TUÉ (3) |
| MU2 : dimanche à +5 jours | TUÉ (2) |
| MD4 : bouton de la fiche sans `darfDateien` | TUÉ |
| MD6 : `monatZu` renommé `monatZuX` dans la vue | **TUÉ** (3) ; survivait en T4 |
| MD6b : `monatZu` toujours `null` | TUÉ |
| MD7 : statut `"zu"` au lieu de `"geschlossen"` | **TUÉ** ; survivait en T4 |

## 6 · wiedervorlage-t4 (6bd016a3b)

- `zurueckLesen` lit d'abord la clé du profil, puis l'ancienne clé `josan.datencenter.zurueckgestellt`, tant que la marque `__altUebernommen` est absente. Pour une même anomalie, la clé du profil l'emporte, et la marque est retirée du résultat.
- `zurueckSchreiben` n'écrit que la clé du profil, avec la marque.
- Les seuls écrivains (zurueckRepository.js:72, :94) relisent avant d'écrire (`{ ...zurueckLesen(), … }`). La première écriture reprend donc toute l'ancienne liste, et rien ne se perd.
- Ce que le banc tient :
  - **deux profils** : la Chefin reprend l'ancienne liste, l'Einsatzleiter du même appareil lit encore l'ancienne clé, intacte ;
  - **aucune perte** : un report d'avant reste rangé ;
  - **aucune écriture à la lecture** : `setItem` est espionné et donne `[]` ;
  - l'ancienne clé n'est jamais écrite ni effacée ;
  - un report ramené ne revient pas par l'ancienne clé.
- Les tests de la tête rejoués sur 2046bb33c : 4 failed / 7, EXIT=1. Sur la tête : 7/7.
- Mutants :

| Mutant | Résultat |
|---|---|
| MW4 : écriture sans la marque | TUÉ |
| MW5 : écriture aussi sur l'ancienne clé | TUÉ (3) |
| MW6 : pas de lecture double | TUÉ (4) |
| MW7 : l'ancienne clé l'emporte | TUÉ |
| MW8 : migration à la lecture | TUÉ (2) |
| MW9 : marque ignorée | TUÉ |
| MW10 : la marque fuit dans le résultat | TUÉ (2) |

## 4 · mineurs (a581c5c06)

- Wirtschaft.jsx:668-675 :
  - en erreur **avec** des données en cache, la liste reste peinte et l'avertissement `wirtschaft.befunde.veraltet` (`role="alert"`) s'affiche au-dessus ;
  - en erreur **sans** données, on garde le texte « nicht gelesen » de T4.
- **tt()** : le nouveau texte passe par `tt("Neu laden fehlgeschlagen — die Liste zeigt den zuletzt gelesenen Stand.")`. C'est la même convention que les textes voisins du module (« Befunde werden geladen … », « Befunde nicht gelesen … ») : texte allemand source, aucun registre numéroté touché.
- **Contraste** mesuré avec Playwright et le CSS réel de styles.js, `.app-bg > .sec > .sec-b > p.wis-hinweis` (12 px, `--tx-muted`) :
  - clair : rgb(95,102,114) sur blanc, **5,78:1** ;
  - sombre : rgb(154,164,178) sur #1B222D, **6,34:1**.
  - Les deux sont ≥ 4,5:1.
- Les tests de la tête rejoués sur 1fbe50314 : 1 failed / 9, EXIT=1. Sur la tête : 9/9.
- Mutants :

| Mutant | Résultat |
|---|---|
| MM1 : avertissement retiré | TUÉ |
| MM2 : retour à la forme T4 (`qB.isError` masque le cache) | TUÉ |
| MM3 : avertissement aussi sans cache (`qB.isError &&` seul) | **SURVIT** → Mineur |
| MM4 : texte sans `tt()` | **SURVIT** → Mineur |

## 2 · fn-assistent (d3ab434b6)

- Le diff ne touche que le banc (fn-assistent-tour3.test.js, +44/−1). Sous une matrice `role_permissions` réelle (`setRechteZeilen`), des profils réels perdent la vue « plan », dont l'Einsatzleiter, et le banc vérifie qu'il y en a plus de 3.
  - L'équivalence est alors jugée sur eux.
  - Pour chacune des 4 questions, le refus est nommé sans que le monde soit lu (Proxy qui lève une exception à toute lecture).
- Le second cas n'est **plus dégénéré** :
  - MA7, fachDarfPlan sur une autre vue du socle, est **TUÉ** pour trois vues : `abweichungen`, `konto` et `assistent`.
  - Témoin : sur l'ancien banc (ef686c07f), le même MA7 survit (18/18).
- Autres mutants : MA8 (vue `lohn`) TUÉ (3), MA9 (qm exclu) TUÉ, MA10 (ni garde ni droit de famille) TUÉ (8).
- **MA2**, la garde « plan » seule retirée : survit, et c'est **équivalent**. Le droit de famille est le même prédicat et rend le même objet de refus, avant toute lecture ; voir PREUVE-T4.md.
- Tête : 24/24. L'ancienne tête est verte (18/18), ce qui est attendu puisque le diff ne touche que le banc.

## Constats

### Bloquant
Aucun.

### Majeur
Aucun. Le M4 de T4 (fn-datencenter-t4, `kastenMonate` en UTC) est levé, et MD6/MD7 sont tués.

### Mineur
- **mineurs, MM3** : si l'on affichait l'avertissement sans cache, l'écran dirait à la fois « die Liste zeigt den zuletzt gelesenen Stand » et « nicht gelesen ». Le code actuel est juste (`qB.data !== undefined`), mais aucun banc ne tient cette condition. Il suffirait d'ajouter à ③bis `not.toContain('wirtschaft.befunde.veraltet')`.
- **mineurs, MM4** : la présence de `tt()` sur le nouveau texte n'est vérifiée qu'à la lecture du code.
- **fn-datencenter-t4** : `berlinTag` suppose des semaines écrites par un appareil en Europe/Berlin, ou plus à l'ouest. Un appareil à l'est de Berlin (UTC+3, par exemple) écrirait un minuit local qui tombe la veille à Berlin. C'est la convention de la maison (dates.js, `berlinTag`) ; je ne le classe pas comme défaut.
- Toujours valables, de T4 : le conflit pré-existant de fn-retours (union), et les Mineurs de fn-retours et d'ecrans-2 listés dans PREUVE-T4.md.

## Ce qui n'a pas été fait
- La suite entière : seuls les bancs ciblés et 217 fichiers voisins ont été joués sur la fusion.
- Note de méthode : mon script de rejeu « base » a déplacé une fois le worktree fn-assistent sur ef686c07f, parce que la liste des sources était vide (diff de test seul). Je l'ai vu, j'ai remis la tête d3ab434b6, et tous les mutants fn-assistent ci-dessus ont été rejoués sur d3ab434b6 (24 tests).
