# Lot ma-heute-srv — fenêtre B.k5 (LAUF 4)

Branche : `coord/ma-heute-srv-k5`. Base serveur : `fcb152fd5a` (staging : 250700 et 250800 posées). Coordinatrice : B.

## État des migrations du lot (08.11.2026, 09:10Z)

| Migration | Objet | Verdict |
|---|---|---|
| 20261108250500 | ks-beleg-mahnung (Tank, serveur) | ACCEPTÉE (C.rel-trig, C.aud-droits) ; en staging |
| 20261108250600 | garde des Anträge MA (fileId AU) | ACCEPTÉE ; en staging |
| 20261108250700 | werkstattTermin (Inspektion) | ACCEPTÉE ; en staging ; delta de banc D/P envoyé (34qt) |
| 20261108250800 | uk-bedarf (serveur) | ACCEPTÉE (avec J3) ; en staging |
| 20261108250900 | numéro KA-<n> (table + trigger AFTER + RPC) | ACCEPTÉE (C.aud-droits pma1, C.rel-trig vyfb) |

Passation de 250500 (aktiv, uebernommen) : DEMANDE à A (uzgf), geste documenté dans
docs/W1K2-WAECHTER-UHR.md ; contrôle staging en lecture par A.

Forme servie à B3 : `rpc("kraftstoff_anfrage_nummern_lesen", { p_ids })` →
`[{ anfrage_id, nummer: "KA-17" }]` ; demande absente = pas de numéro (repli).

## Lignes d'état

- RENDU f0ea33e2f5 : 250900 delta (ordre du tableau ; bancs B, A, G, O), banc 11/11 ;
  250700 réserves D et P, banc 7/7 ; régression ciblée verte ; chaîne rc 0.
- RENDU (fusion fcb152fd5a) : 250500–250800 identiques à la base, 250900 seul neuf ; bancs 49/49, chaîne rc 0.
- RENDU k5-r : fusion claude/ma-design e3280666c5 + coord/hotfix-accueil 789859abbb ; .brk-ic/.mtk-ic = var(--mx-ic-m) ;
  banc ma-design/__tests__/ma-v22-k5-icone-18px.test.js 3/3, mutant (--fs-xl) rouge 2/3 ; ESLint 0 ; invariants 22520/1901/21440.
- REPRENDRE ICI : k5-r2 livré (36 px → calc(--sp-6 + --sp-1), banc + mutant) ; porte bandes 120 px + tol3 de uk-leerstand/uk-freigabe : attendre la décision de B.
  attendre la décision de B. Verdict de 250700 D/P (34qt) toujours attendu.
- k5-z : .brk-zeile / .mtk-zeile sans px brut : gap 12 → var(--sp-3), padding 10 16 → calc(var(--sp-2) + var(--sp-1) / 2) var(--sp-4), rayon 16 → var(--sp-4) ; valeurs identiques (12 / 10 / 16 / 16), 0 px de changement.
  banc ma-v22-k5-icone-18px.test.js 7/7 ; mutant (ancienne source de .brk-zeile) rouge ; ESLint 0 ; invariants 22520/1901/21440.
