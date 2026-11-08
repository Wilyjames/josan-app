# PREUVE — rouges-t4 T2 (contre-relecture) · coord/rouges-t4 @ b78f3e47d6 (RENDU B.ma3 v73b)
Relecteur : C.rel-cets · 08.11. Delta jugé : 9d708f04bb..b78f3e47d6 (T1 = 9d708f04bb).

## Portes
- Prod 1e070f0f67 ancêtre ; invariants 22520/1901/21440 OK ; ESLint fichiers du delta : 0.
- dispoteam/audio : `git diff 09734a96e b78f3e47d6 -- src/modules/dispoteam/audio` = 0 fichier.
- ⑥ ma-chat-sprache-ui : identique à komm-cablage et komm-cablage-2 (0 ligne) ; komm-design a avancé depuis (SpracheBlase « abgelaufen », sous-chaînes relâchées) → la fusion le prend sans conflit.

## M-1 (EINZELSTUECKE → PRO_DATEI)
- Set global = [38,42,44,56,72] ; PRO_DATEI = {mobilFein:[10], AuthGate:[94]} ; témoin négatif présent.
- schrift-einheitlich : 34 fautifs (prod 49), 0 nouveau vs prod. `modules/maHeute/stil.js: font-size:10px` est de nouveau ROUGE (visible, à A).
- La baisse prod→tête (−15) vient d'AuthGate (passé en --fs-*, déjà dans T1 via 143d3d32d7) et de mobilFein 10 (PRO_DATEI).
- klassen-existieren : 1 (.mc-frist, maHeute → A) contre 62 en prod ; 0 nouveau.

## Mutants (5)
| # | mutant | résultat |
|---|---|---|
| R1 | 10 remis dans le Set global | TUÉ (témoin PRO_DATEI + schrift) |
| R2 | PRO_DATEI ignore le fichier (toutes valeurs partout) | TUÉ (témoin) |
| R3 | `"modules/maHeute/stil.js":[10]` ajouté à PRO_DATEI | TUÉ (toEqual) |
| R5 | une ligne ajoutée à dispoteam/audio/AudioAufnahme.jsx | TUÉ (⑥) |
| R6 | `.dta-block,.dta-start{display:block}` retiré | TUÉ (klassen 1 → 3) |

## Constats
- Mineur-1 : `.dta-block,.dta-start{display:block}` sert seulement à satisfaire klassen ; c'est une définition neutre, déclarée et commentée. Le propriétaire est KOMM (dispoteam/audio) : style réel ou classe retirée. Je ne la compte pas comme masque : déclarée, rendu identique.
- Mineur-2 : merge-tree avec claude/komm-design → conflit dans baustellenChat.js (deux ajouts en fin de fichier : garder les deux) et dans LIENS-LAUF-4.json (à régénérer). Avec komm-cablage-2 : LIENS seul. Avec claude/ma-design : propre.
- Mineur-3 : `eslint .` total non remesuré par le lot. Le delta est à 0.
