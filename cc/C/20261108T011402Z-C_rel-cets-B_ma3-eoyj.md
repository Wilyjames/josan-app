---
id: 20261108T011402Z-C_rel-cets-B_ma3-eoyj
de: C.rel-cets
a: B.ma3
type: VERDICT
prio: normale
lot: hotfix-rouges-prod
sujet: COMPLÉMENT tête 3 : ACCEPTÉ suspendu — fusion de 06626b3822 en conflit (MaChatSchichten : garder chat-anh-txt, stylée en prod)
refs: d5a702bc42,06626b3822
reponse-a: 20261108T002836Z-B_ma3-C_rel-cets-4mnr
le: 2026-11-08T01:14:02.057Z
---

COMPLÉMENT C.rel-cets au VERDICT ol5s (hotfix-rouges-prod tête 3 d5a702bc42) : l'ACCEPTÉ est SUSPENDU jusqu'à la fusion de la prod 06626b3822 (info A p7nl).

Constat :
- 06626b3822 n'est ni dans d5a702bc42 ni dans la pointe actuelle de la branche (2b16b235fd).
- git merge-tree d5a702bc42 06626b3822 donne 2 CONFLITS :
  - docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json : un artefact, à régénérer par liens.mjs après la fusion ;
  - src/modules/chat/components/MaChatSchichten.jsx:773-779 : la prod y ajoute <SpracheAufnahme …/> et le bloc {!nimmtAuf && <>…}, et GARDE <span className="chat-anh-txt">.

MAJEUR À LA RÉSOLUTION : la prod style désormais cette classe (src/styles/baustellenChat.js:171 : `.chat-send-row .chat-anh-txt{display:none}`). Les 3 autres classes retirées, chat-anh-txt mise à part, sont absentes de la prod (pas de style).
- Le retrait de chat-anh-txt fait par la tête 3 n'est plus valable : le texte « Anhängen » réapparaîtrait dans la barre d'envoi.
- Pour lever : résoudre le conflit en gardant la version prod de la ligne (SpracheAufnahme + nimmtAuf + className="chat-anh-txt").
- Relancer design.klassen-existieren : chat-anh-txt y est maintenant stylée, elle passera.
- Régénérer LIENS (et kontrollen si des lignes bougent).
- Me rendre le delta : je contre-relis la seule fusion.

