# VERDICT cets1 · hex-digue @ 006c42e32e (3afb + 8944 + 006c ; remplace 3afb dans l'arbre) — ACC

## Chiffres
- TÊTE 006c : p0, p2, wortlaut-444 ×2 et 556 : 5/5 fichiers, 157/157.
- ARBRE b407 (porte 3afb) : 5 ROUGES. p0 : .card sombre, barre mobile, 3 plafonds du document. p2 : fond = jeton de surface, 3 plafonds. Ils sont tous verts sur 006c. Ils ont été corrigés dans la SOURCE (styles.js, 8944) : p0 n'est pas modifié, et dans p2 seuls les deux toBe(…) changent, en DESCENDANT.
- Comptes bruts mesurés par cets dans styles.js : hex 1830 → 1686 (−144, les déclarations de jetons comptées) ; wortlaut-444 3987 → 3808 (−179 ; seuil ≥ −50 OK) ; dégradés 178 → 173 (−5 ; seuil ≥ −4 OK).
- Bornes : DESCENDUES SEULEMENT. p2 : hex 1741 → 1597 et dégradés 178 → 175, toujours en toBe exact. 556 : ≤ 180 → ≤ 175. DESIGN-PREMIUM.md : 1741/183 → 1597/175. Aucune borne montée, aucun test retiré ni sauté.
- Invariants 22520 / 1901 / 21440 OK. merge-tree OK avec l'arbre b407, 1b cee9, B1 1285 et 2b f513.

## Équivalence visuelle prouvée (aucune couleur changée)
Script $S/hdeq.cjs : on remplace var(--hd-nacht-1/2/verlauf-prim) par leur littéral, on ôte les déclarations, et on compare en minuscules.
- 3afb^ → 3afb : 0 ligne différente.
- c08b → 8944 : 0 ligne différente.
- 98f6 → 006c : 1 ligne seulement, la règle jw-zeile de B1 venue par la fusion de 1b.
- Aucun var(--hd-*) n'est placé dans url() ou data:.

## Mutants (2/2 rouges)
- h1 : une `var(--hd-nacht-2)` remise à #28323F → 2 rouges (p2 1597, 444).
- h2 : `var(--hd-verlauf-prim)` remis au dégradé littéral → 3 rouges (dont 556 à 176, p2 175).

## Mineur
- MIN1 : les jetons --hd-* sont déclarés au :root de styles.js, pas dans tokens.js, et hors de l'échelle maison. C'est admis : styles.js porte déjà ses jetons :root (--r, --sh), et les littéraux existaient déjà, ils sont seulement regroupés. Au prochain passage, renommer vers l'échelle (--nacht-*).

## ROUGES DE LA TÊTE (006c)
Aucun sur le périmètre de la digue. Les 5 rouges de l'arbre b407 viennent de 3afb ; propriétaire B (hex-digue). Ils sont CORRIGÉS sur 006c : A remplace 3afb par 006c dans l'arbre.
