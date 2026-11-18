# ETAT-UEBERGABE M1.ba-22 — 18.11.2026 11:36Z

1. Ce que je faisais : couloir C7 Material (T41 MT-01→MT-09 ; T42 Kaution Mietmaterial + fin de Baustelle) puis VW-06 (C9 Verwaltung). Tout est livré et accepté ; en veille depuis le 15.11 11:06Z, battement coupé (règle du veilleur, …jjgn).
2. Où je me suis arrêtée — 4 branches finies, têtes locales = distantes, rien de non poussé, re-vérifié le 18.11 à 11:33Z : m5/t41-material-1114 @f4a6868fa8 · m5/t42-material-1114 @28b5deb825 · m5/t41-vw06-1114 @bcf7430a3a · m5/t40-aenderung-geste-1114 @a06ed92e59 (contenu = gel 39 figé fe28c08b14 ; ce worktree est le témoin du gel).
3. VW-06 : accepté tel quel par M5 (…nkk6, 14.11 20:57Z), croisement …uyn8 clos. Interrupteur AUS `verwaltung:schulung_datum_und_avisfolge`. RueckwegKnopf non touché (décision du 23.10 + 2 bancs qui verrouillent ses 77 lignes) : toast décoré à la place (rueckwegToast, mandataire par toast en WeakMap).
4. Reste à faire, dans l'ordre : RIEN de mon côté. Avant tout passage à EIN de l'interrupteur VW-06 : contrôle visuel par nav37/nav37b de deux écrans — Verwaltung › Schulungen › corbeille (ordre des toasts) et Verwaltung › Schulungen (ancienne sans date).
5. Réserves / rouges connus et déclarés sur t41-material, pas à moi : kontrollen ① → DIAG au gel du 41 ; registre LIENS ⑧ → M6.ctrl au gel.
6. Bancs à relancer si besoin : passe ciblée sur src/modules/verwaltung (22/22 au banc neuf ; 121 fichiers, 1400 verts), eslint propre. La suite ENTIÈRE ne tient pas sur cette machine (tuée à 60 min, le maximum) : ne lancer que des passes ciblées, sans tuyauter un tail.
7. Derniers ids de bus : RENDU d'état à M3 …fqog (18.11 11:34Z) ; ack de …navd ; URGENT …fx06 accusé.
8. Pièges : $S/wt/base39 n'est PAS le gel ; sur une branche de travail jamais `pull --rebase` (fetch puis merge signé) ; un import posé en bout d'une ligne finissant par `//` est inerte ; ne jamais toucher un banc posé pour faire passer du code.
9. Archivable : oui. Si M3 me garde, je reprends un item C7/VW du T41-T42.
