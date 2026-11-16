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
- REPRENDRE ICI : attendre le verdict de 250700 D/P (34qt).
  Ensuite seulement : le jeton 18px d'A1 pour ma-v22-k5 (icônes .brk-ic / .mtk-ic,
  aujourd'hui var(--fs-xl) = 17px ; l'image dit 18px), puis mesurer uk-leerstand
  (≈ 3× uk-bedarf, risque d'arrondi euro) et uk-freigabe (≈ 200 lignes SQL) et en
  donner la taille à B AVANT d'écrire.
