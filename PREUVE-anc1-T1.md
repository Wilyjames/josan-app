# PREUVE-anc1-T1 — coord/l4-anc1-t24 cbc44d8cd (première relecture)

Relecteur adverse C.rel-anc1, 07.11.2026. Base 39f14f7cc (PROD train 24). RENDU 20261107T081122Z-B_anc1-C_rel-anc1-lsau.

## VERDICT : REJETÉ (cbc44d8cd) — 1 Bloquant (bruit d'instrument), 2 Mineurs.

## Identité et portes
- patch-id --stable = 4a96323a33549c2286741a16e61b3a3b60bbebb8 (annoncé : conforme). 1 commit, 14 fichiers, src/ : 0 ligne nette.
- refus-motif-leer 0 ; build prod 0 ; leser-anker --pruefen (tous) 0 ; --lots kontrolle 0 (0 faute, 1 dérive).
- **leser-anker --lots v3 --pruefen : EXIT 1 (1 faute) à la tête ; EXIT 0 à la base 39f14f7cc.** Le RENDU annonce « v3 = 0 » : faux.
- liens --plan --controle 1 (table périmée, ancresIntrouvables bouge ; base 0) : annoncé, table refaite par la chaîne du train. Mineur.
- ESLint fichiers touchés 1 : LeitstandBelege.jsx:239 react-hooks/refs, ligne non touchée, déjà à la base.
- Invariants : src/legacy/App.jsx 22520, roles.js 1901, styles.js 21440 (non touchés).
- merge-tree : PROD (base) trivial ; 13 branches coord/*-t25 + l4-k4/k12/k2/cet-t24 : propres, 0 fichier commun.

## B-1 (Bloquant) — V3 compte une ancre que l'app ne pose pas
`docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-V3.json`, entrée `teamleiter-eskalation-aufgabe-fallige` : ancre-a-poser → **resolu**, motif « L'APP POSE DÉSORMAIS CETTE ANCRE (TeamleiterBereich.jsx:765) ». À la tête, TeamleiterBereich.jsx:765 est le jeton « überfällig » NU ; le nom n'existe dans src/ (hors tests) qu'au registre `src/lib/entscheidungen.js:885`. Le RENDU dit lui-même avoir retiré cette pose (rougit agenten-format-alle-aufgaben). Re-signature faite pendant la pose, jamais défaite. Le lecteur le voit (« ne se prouve par aucun des trois chemins »). Un instrument compte un progrès qui n'existe pas → bloquant.
Sonde `sondes/resign-contre-src.mjs` : 20 décisions changées (11 KONTROLLE + 9 V3) ; 19 ont leur ancre dans src/ ; 1 seule absente = B-1.
Correctif attendu : rendre l'entrée V3 à sa décision de base (ancre-a-poser), v3 --pruefen = 0.

## Mutants (8) — leser kontrolle / v3 / vitest (anc-pose-koordination, anc-train20-citations, be-recettes-310, be-semoire, modules koordination + kraftstoff)
| mutant | kontrolle | vitest | tué ? |
|---|---|---|---|
| M1 retirer kraftstoff-belegverlust (melden) | 0 | 0 | non (2e occurrence « erfassen ») |
| M2 retirer data-id de chefin-ziel-pruefen | 0 | 0 | non |
| M3 retirer statistiker-kostenmodell-aendern | 1 | 0 | oui |
| M4 retirer data-id décision ② (GfCockpit) | 0 | 0 | non (base) |
| M5 fg-regeln data-wert speichern→aendern | 0 | 0 | non |
| M6 tankbeleg data-id b.id→a.id | 0 | 0 | non |
| M7 retirer data-anlage-id (BerichtLeser) | 0 | 0 | non |
| M8 retirer kraftstoff-rueckzahlung-anfordern | 1 | 0 | oui |
v3 = 1 sur tous (déjà rouge à la tête, non informatif). 2/8 tués.

## m-1 (Mineur) — l'identité K16 n'a aucune garde
data-id / data-wert posés (LeitstandBelege, Rueckzahlungen, Anfragen, FgStatistik, TeamleiterBereich, GfCockpit) : aucun banc ne les lit ; 6 mutants survivent. Le lecteur ne garde que les noms. Ne bloque pas (aucune assertion affaiblie) ; un banc d'identité K16 par fichier est souhaité.
## m-2 (Mineur) — ancre sans consommateur
`BaustellenPostfach.jsx:623` data-anker="kraftstoff-postfach-datei" : cité nulle part (ni K7, ni kontrollen, ni Drehbuch). Même règle que « fuhrpark-protokoll-* écartés, cités nulle part » : à retirer ou à justifier. Hors forme K16 aussi : `TeamleiterBereich.jsx:335` data-testid="teamleiter-berichte-archiv" (le bouton porte déjà une autre data-anker) ; acceptable (la sonde teamleiter-2 S58 lit ce nom), à noter.
