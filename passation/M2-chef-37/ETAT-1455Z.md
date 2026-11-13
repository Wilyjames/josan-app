# TRAIN 37 — état du chef (M2.chef-37), 13.11 14:55Z

Tête poussée : a/train37-1113 @ 656f5a40cef128c0495b887f7848488f303094d0 (vérifiée par ls-remote). Build 140. Worktree propre.

## Suite entière (7265 propres, md5 c05cc55d, liste découpée en lots s0028-lot-000 à 024)
- 000 à 002 : verts (sur 0028, plus 46 lecteurs du diff verts sur 656f).
- 003 : 300 joués, 2 rouges. design.klassen-existieren (rouge accepté, même message sur 5e92) et ext21/papierkorb-stufe2-pglite (charge, vert seul).
- 004 : 300/300.
- 005 : 300 joués, 1 rouge, lauf4/sceaux-morts-aucun-de-plus (voir plus bas).
- 006 à 008 : en cours chez chef-37 dans ~/wtg à 14:55Z. Pas encore rendus.
- 009 : s-lib37, 300/300. 010 à 012 : s-lib37, pas encore rendus.
- 013 à 016 : a2-droits, 300/300 chacun.
- 017 à 020 : s-maplan37, 300/300 chacun.
- 021 à 024 : a3-lib, 965/965.

## Rouge sceaux-morts ② : 2 sceaux morts de plus que les 10 de 5e92
- BEWEIS-BANC-2026-12-04.jsonl:263 `2026-12-04|einsatzleiter|ohne-m2|rueckRepository.validieren#kontrolle` (PASS)
- BEWEIS-BANC-2026-12-04.jsonl:493 `…|rueckRepository.zuruecknehmen#kontrolle` (FAIL)
- Cause : le wagon a2-gestes-fix a déplacé ces gestes vers `2026-12-03|einsatzleiter|monat-zu|…`.
- Rejeu (tagSpielen, chaîne 406/516, monde SCHNAPPSCHUSS-BANC-2026-12-02, schreiben:false) : les 2 remplaçants tombent en NICHT_SPIELBAR. Les gestes ont un id en prose (« <id d'un retour …> »). Le verdict change, donc pas de [rejeu:] (clause ⑤).
- Rien écrit dans BEWEIS, rien commité.
- Question posée à M4 (bus …M4-c5hr) : (A) déclarer les 2 lignes dans CONNUS sans marque, avec ce motif (recommandé) ; ou (B) revert partiel du drehbuch d'a2-gestes-fix. Pas encore de réponse.

## Reste à faire avant le GO
1. Avoir la réponse de M4 sur (A)/(B), puis appliquer, lancer kette, vérifier build ≤ 140, kontrollen --pruefen EXIT=0, gate-sweep inchangé, et pousser après ls-remote.
2. Faire jouer les lots 006 à 008 et 010 à 012, puis compter prévus = joués = 7265.
3. Rejouer chaque rouge seul, sur la tête et sur 5e92.
4. Envoyer le GO à M4 avec le sha, prévus/joués, les rouges + la colonne 5e92, et le md5 du message design.klassen.
5. Écrire « PASSÉ M2.chef-37 @<tête> » à M4.
