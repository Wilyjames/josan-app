# RAPPORT a/u-app3-d-1111 — 2e fenêtre App.jsx, wagon d

Branche tirée de la 32j (ba579f7185). Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), les bancs de
`src/__tests__/u-app3-1111/`, deux fiches `docs/schalter/`, quatre lecteurs transposés et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc (32j → ici) |
|---|---|---|---|
| 1 | Plan RETEST-216 | l.10169 : la Bereitschaft propose les conducteurs du jour, tirés de `fgVorschlaegeListe` (membres de la Schicht, conducteurs non bloqués) | plan-retest216-fahrer : rouge → vert |
| 2 | Flotte A#41-bis | l.12471 : « Verbrauch Bus » vidé reste vide (`""`) au lieu de devenir 0 | flotte-a41bis-verbrauch-bus : rouge → vert |
| 3 | T-02 | l.129 `PASSWORT_MIN()`, l.3602 et l.21651 : plancher de 10 derrière `read_from["auth:passwort_zehn"]` (AUS = 6 comme avant) | t02-passwort-plancher-schalter : rouge → vert |
| 4 | T-08 (MAJEURE) | l.1073, 1075, 1240, 1246, 1263 et 1288 : chaque `setSession({role:"ma"})` porte `maId` (account.mitarbeiter_id, sinon l'id de la fiche). l.3292 et 19530 : MA reçoit `maId`. l.19580 : `me` se lit par id derrière `read_from["auth:ma_sitzung_id"]` (AUS = par nom ; repli par nom sans id) | t08-ma-sitzung-id-schalter : 3/6 rouges → 6/6 verts |

Interrupteurs : il y en a deux, AUS par défaut, chacun avec sa fiche.
- `auth:passwort_zehn` (docs/schalter/auth-passwort-zehn.md) : T-02 réduit ce qu'un profil peut faire.
- `auth:ma_sitzung_id` (docs/schalter/auth-ma-sitzung-id.md) : T-08 change la fiche que voit un homonyme.
Porter l'id dans la session ne retire rien : ce geste n'a pas d'interrupteur.

Transpositions (commit séparé c8a86d3e27, aucune assertion retirée) : S17 ⑫ et S07 ⑧ (ligne `const me=`), konf2-s37 et
doppelrolle (lignes `setSession`). La même assertion lit la nouvelle forme de la ligne.

## Non posé
- MT-c4 : c'est un doublon du lot C (l.21419). Il est retiré et les lignes 525/21419 sont rendues à la prod.
- AB-11 / AB2-0 : ils DÉBORDENT d'App.jsx, car il faut une lecture « mes signalements » côté dépôt fahrgemeinschaft/fuhrpark, filtrée par auteur, avec un droit serveur prouvé. C'est signalé au chef et j'attends sa décision.
- Signalement : eslint relève une erreur à App.jsx:13614 (`gefahr` en double), déjà sur la 32j et venue de e52b02cf9c (A.u-app1). Ce n'est pas ma ligne.

## POINT D'ARRÊT
Voir le RENDU (bus et chef).
