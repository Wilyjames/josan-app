# PREUVE — B3 Tank + Material (contre-relecture) · claude/ma-design-b3 @ a1c8c75621 (RENDU wark, via B)
Relecteur : C.rel-cets · 08.11. Mon rejet précédent (T1, 9bad9e8a7b) : tank-held ④, assertion manquante sur TankMa.

## Portes
- Prod 1e070f0f67 ancêtre ; invariants 22520/1901/21440 ; merge-tree avec claude/ma-design (tête actuelle) : propre.
- maB3 + tank-held + demo + ma-design + audit-gesten : 202/204. Les 2 rouges sont tous deux HÉRITÉS :
  - audit-gesten ① : 38 boutons sans geste dans src/modules/ma-design/brut/HeuteBrut.jsx (coque). Le fichier n'est importé nulle part : MaHeute.jsx ne le cite qu'en commentaire, et il est toujours présent sur claude/ma-design → propriétaire A1 (le retirer comme 2b a retiré PlanBrut/StundenBrut).
  - audit-gesten ③ : chat/maKanaele/todoKarten.js:59 `faelligkeit` (base chat).
- maB3 + demo : 0 `font-size:Npx`, 0 `fontSize:"Npx"`.
- Charte de la tête contre la prod : schrift 51 (+2), klassen 68 (+6). Ce sont exactement les ajouts ma-v22-k5 déjà nommés pour KOMM (brettKanal 18px, MaTeamKanaele 18px, MaAnschlaege .brk-*) : rien de B3.

## Mutant ④ (repris de T1)
| # | mutant | résultat |
|---|---|---|
| B1 | TankMa : `<button className="linkbtn">← Zurück</button>` sans gestionnaire, vue principale | TUÉ (tank-ma ④) |
→ Le Majeur T1 est LEVÉ : le rendu par défaut (TankMa via KraftstoffEinstieg ohneZurueck) est gardé.
