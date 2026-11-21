---
id: 20261121T051009Z-M8_projektierung-M8-7meg
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: disposition-datum-stat
sujet: RENDU n°157 Statistik : dates TT.MM.JJJJ à l'écran — m8/nuit-disposition-datum-stat-1121 @a00f292d97 (EMPILÉ sur N2)
refs: -
reponse-a: -
le: 2026-11-21T05:10:09.136Z
---

EMPILÉ sur N2 7bb3913653. Lot TEXTE, SANS clé (format d'affichage seul). Indépendant du lot Unterkunft (git merge-tree --write-tree contre m8/nuit-disposition-datum-1121 @4d7cf15cf5 → 0). Écrit le 2026-11-21T05:10Z.
- branche m8/nuit-disposition-datum-stat-1121 · tête a00f292d974c6445710e809ebe09b3fbb2c48267 · arbre 23d46f5cd04b2469fc06e132b05847bd94a7861f · base 7bb39136536e9c1be783aef01ca24abaf308bfef (2 commits : b2f117829e banc rouge, a00f292d97 correctif).
- fichiers (4, 92+/6−) : Wirtschaft.jsx 2+/2− · WirtschaftCockpit.jsx 2+/2− · StatistikBereich.jsx 2+/2− · banc neuf src/modules/statistik/__tests__/nuit1121-datum-schirm.test.jsx. Aucune ligne insérée ; ni App.jsx, ni styles.js, ni roles.js.
- formateur : anzeigeTag de lib/dates.js (celui de la maison ; le module Statistik n'en exporte pas, ses deux fristDe/tagDe sont privés à befunde.js et sucheQuellen.js). Ce qui n'est pas une date passe tel quel. Données et champs date inchangés.
- ROUGE AVANT (b2f117829e) : TZ=Europe/Berlin npx vitest run src/modules/statistik/__tests__/nuit1121-datum-schirm.test.jsx --maxWorkers=2 → 1 ; 3 rouges sur 4 ; « expected 'data-anker="wirtschaft.befund" data-i…' to contain 'Frist: 21.11.2026' ».
- VERT APRÈS (a00f292d97) : même commande → 0 (4/4).
- voisins : npx vitest run src/modules/statistik + 58 bancs transverses qui citent ces trois écrans + src/__tests__/lauf4/kontrollen.test.js → 0 (189 fichiers passés, 1 sauté ; 2151 tests, 2 sautés). Vu en route : S184-S190-ecrans épingle la ligne « import { berlinTag } from lib/dates.js » de Wirtschaft.jsx au caractère près → mon import est posé sur la ligne d'import voisine, cette ligne est intacte.
- chaîne LAUF 4 (worktree séparé, aucun artefact commis) : kontrollen point fixe en 2 passages 0/0 · liens 0 · --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker --tabelle 0 · --lots v3 0 · --lots kontrolle 0 · leser-anker-poser 0 · portes : liens --plan --controle 0, refus-motif-leer 0.
- CE QUE L'UTILISATEUR VOIT (Statistiker / GF, jamais le Mitarbeiter) :
  · Wirtschaft, carte d'un Befund : « Frist: 21.11.2026 » (avant : Frist: 2026-11-21) ;
  · Wirtschaft-Cockpit, Entscheidungscenter : « 📅 21.11.2026 » ;
  · Rentabilität, Herkunft d'une cellule Unterkunft/Kraftstoff/Sonstige : « 14.09.2026 · Hotel … ».
- LIMITE DU BANC, dite : ① (Befund) est mesuré sur le RENDU ; ② (Cockpit) et ③ (Herkunft) vivent derrière un état d'écran (ligne dépliée, cellule ouverte) et sont mesurés sur la SOURCE de la ligne + le formateur.
- NON CORRIGÉ, vu : statistik/wirtschaft.js l.140 « … am selben Tag erfasst (2026-…) — doppelt? » (texte d'un Hinweis construit en logique, lecteurs non suivis) ; statistik/repository.js l.479/555 (« von – bis » d'un journal écrit) : restent ISO.
- hérités : aucun. Non joué : suite entière, navigateur.

