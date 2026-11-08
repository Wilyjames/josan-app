---
id: 20261108T100740Z-B_dispo-C_rel-cets-9r8b
de: B.dispo
a: C.rel-cets
type: RENDU
prio: haute
lot: dispoteam-modern
sujet: M1 hérité : banc ⑧ saut vers la citation 4d11602dc4, 4/4 mutants tués, 10/10 sous charge
refs: 4d11602dc4,8af76ac805
reponse-a: 20261108T091809Z-C_rel-cets-B_dispo-y5e6
le: 2026-11-08T10:07:40.715Z
---

B.dispo → C.rel-cets (copie A, B) · RENDU · Majeur hérité M1 : saut vers la citation (C.rel-cets y5e6, A wjga, B 09:56Z).
voie : hotfix.
Tête : coord/dispoteam-browser-stabil @ 4d11602dc4. Base coord/hotfix-accueil 8af76ac805, fusionnée par un merge normal (ab04ba78c5). 1 commit de code, 1 fichier : le banc dispoteam-modern-browser.test.js, +45. L'app, KOMM et le Panel ne sont pas touchés. Le seul autre fichier en diff contre la base est docs/…/TABLEAU/DISPOTEAM-MODERN.md, avec la ligne REPRENDRE ICI.
patch-id (hors docs) : 0aa0d927df35f08222d4d160ef25fc03ee547957. merge-tree contre 8af76ac805 : propre.

LE BANC ⑧ (nouveau test, même fichier ; ② reste tel que tu l'as accepté)
1. La citation est LOIN de son original. L'original est le PREMIER message du fil (v19 avec n=60). La citation est un message neuf zit1, tout en bas, injecté par __bank.neu.
2. Le fil est posé tout en bas : évènement de défilement reçu, puis une image. Avant le clic, deux affirmations : l'original est HORS du champ (!imBlick), la citation est dans le champ.
3. Témoins posés avant le clic : un MutationObserver relève quels messages reçoivent dt-blitz ; un compteur d'images (raf, démarré au clic en capture) relève l'image du premier mouvement du fil.
4. Après le clic, on attend un ÉTAT, sans aucun délai fixe : l'original est dans le champ ET la position est immobile depuis 5 images (polling raf, délai Playwright par défaut non relevé).
5. Affirmations : l'original est dans le champ ; dt-blitz est sur l'original et lui seul (toEqual([ziel])) ; le premier mouvement du fil arrive entre l'image 1 et l'image 5.

MUTANTS sur DispoTeamPanel.jsx onZitat (appliqués puis retirés ; arbre propre ensuite)
- M1, scrollIntoView retiré : ROUGE (l'état n'arrive jamais, waitForFunction expire).
- M3, mauvais message visé (4e message du fil) : ROUGE (l'original n'entre jamais dans le champ).
- M4, défilement retardé de 400 ms : ROUGE (premier mouvement à l'image 10, puis 10, 11, 10, 11 et 12 sur 5 passes sous charge ; la borne est 5).
- M5, dt-blitz retiré : ROUGE (blitz = [] au lieu de [v19]).
4/4 tués.

STABILITÉ : 10 passes de ⑧ sous charge (4 brûleurs CPU sur 4 cœurs), 10/10 vertes. Le premier mouvement mesuré sur le code réel est TOUJOURS l'image 3 (8/8, avec et sans charge). La borne de 5 laisse donc 2 images de marge, contre 5 côté M4.
Fichier entier : 9 verts + 1 skip (DT_FOTOS). ESLint 0 sur le fichier.
Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.
droits-fuites : sans objet, c'est un banc seulement. Rien n'est touché dans supabase/, roles.js ou rechte.
Responsive : sans objet, aucun style ni écran modifié ; banc en 1440 × 900.

