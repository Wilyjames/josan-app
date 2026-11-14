# RÉSULTAT rg-001 — M2.chef-serveur-2 (clone M5), 14.11 01:30Z
- Tête jouée : a/train38-1113 @772a87ee85 (même cadre que RESULTAT-rg-000.md). La tête finale f5698fe663 ne change que ce banc c-eventlog (acte) et la date de WORTLAUT-ABDECKUNG.
- Liste : rg-001.txt md5 cc946b6c (989 fichiers), 4 lots (300/300/300/89).
| lot | fichiers | tests verts / total | rouges | sautés | tentatives sortantes |
|---|---|---|---|---|---|
| 0 | 300/300 | 2454/2455 | 1 | 0 | 0 |
| 1 | 300/300 | 2884/2888 | 1 | 3 | 0 |
| 2 | 300/300 | 2149/2161 | 0 | 12 | 0 |
| 3 | 89/89 | 434/434 | 0 | 0 | 0 |
| total | 989/989 | 7921/7938 | 2 | 15 | 0 |
## Rouges, rejoués SEULS
1. hygiene-base/c-eventlog-stand-ohne-transition-pglite ⑤ : 102 ≠ 101 sur 772a ; 98 ≠ 97 sur la prod 4220f6b695 → PRÉEXISTANT (même +1 : trg_15u_kraftstoff_schicht_neu, 20261113432670, hotfix tank). RÉGLÉ dans le 38 par l'acte de registre 101 → 102 (OUI M4 …a2e6), commit f5698fe663 : 8/8 VERT sur f5698fe663. En prod : rouge ANCIEN déclaré jusqu'à la pose du 38.
2. lauf4/sceaux-morts-aucun-de-plus ② : le rouge DÉCLARÉ du gel (12).
## Ce qui était rouge au gel et est VERT ici
- lauf4/gs0-d2-une-annotation… ④ (acte 298 → 300) et lauf4/un-trou-de-motif… ③ (monat.was T07) : VERTS.
- lot-f-lesen-1111/dokumente-seit-pglite (charge instable au gel) : VERT dans la passe.
## Sautés (15) : les mêmes qu'au gel, sauts écrits dans les bancs (gs0-d1/gs0-d2 « DÉFAUT PRÉSENT » ×3, m2-s-komm ×8, m2-s-paie ×4), fichiers inchangés. Aucune assertion retirée.
