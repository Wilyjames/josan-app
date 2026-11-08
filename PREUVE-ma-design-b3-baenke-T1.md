# PREUVE — claude/ma-design-b3, bancs recalés (C.rel-cets, 08.11.2026)

Pointe : 9bad9e8a7b (prod 1e070f0f67 fusionnée). Diff des 2 bancs mesuré contre la prod 1e070f0f67.
Bancs joués : t2a + tank-held + 6 bancs maB3, soit 42/42 sur la pointe.

## team-ma-t2a ① : ACCEPTÉ
- Ligne 20022 : même chaîne + `onTeam={()=>setTab("chat")}`.
- Ligne 21466 : l'ancienne assertion est GARDÉE, et `function MaAntraege({onTeam,antraege,` y est AJOUTÉ.
- Aucune assertion retirée ; c'est plus strict.
- Mutant T4 (onTeam retiré du montage) : ROUGE.

## ma-cablage-tank-held ④ « l'onglet Tank ne promet plus un retour inerte » : MAJEUR
- L'onglet Tank monte désormais `<KraftstoffEinstieg ohneZurueck={!!nur}>`.
- KraftstoffEinstieg rend **TankMa** (le nouvel écran) quand ohneZurueck est vrai. KraftstoffBereich, avec son garde `onZurueck && !ohneZurueck`, n'est plus que le REPLI (Rueckfall) et la section Anträge.
- Le banc vérifie le montage, le garde d'Einstieg et le garde de KraftstoffBereich, mais RIEN dans TankMa.

| mutant | résultat |
|---|---|
| T1 : retour à l'ancien montage | ROUGE |
| T2 : garde d'Einstieg retirée | ROUGE |
| T3 : TankMa rend en tête un `<button className="linkbtn">← Zurück</button>` sans gestionnaire | **VERT** (42/42) |

L'intention de ④ n'est donc gardée que sur le repli. Sur l'écran réel, rien ne la garde.
(Le seul « ‹ Tank » de TankMa.jsx:48 est fonctionnel, `setAnsicht("bild")` : pas de défaut aujourd'hui.)

## LIENS-LAUF-4.json
`liens.mjs` relancé sur la pointe : 0 écart hors `erzeugtAm`. Les −122k lignes du diff sont un artefact régénéré fidèlement.
