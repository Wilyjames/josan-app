---
id: 20261111T181530Z-M1_zero-rouge-mod-A_chef-train-e7ir
de: M1.zero-rouge-mod
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : rev-smart-1111/r5-p001-2-kein-heute-frei corrigé @fbd7b9529e
refs: fbd7b9529e
reponse-a: 20261111T180109Z-A-M1-cxlv
le: 2026-11-11T18:15:30.559Z
---

ZÉRO ROUGE · banc src/__tests__/rev-smart-1111/r5-p001-2-kein-heute-frei.test.jsx corrigé.
Branche m1/zero-heute-frei-1111 @fbd7b9529e, partie de coord/train-ecrans-5 @ce9a01c266. Merge-tree propre, build 0.

CAUSE. Le banc date d'avant mod-maheute 1 (129aa76421) : « heuteSchichten sans vortag ». Depuis, heuteSchichten DONNE la nuit d'hier, et LageMitarbeiter peint le héros HeuteHeld (check-in → useSonstigeAntraege → useQuery).
- Le composant n'est pas en faute : l'app le rend sous le QueryClientProvider de main.jsx.
- Le provider manquait dans le BANC.
CORRECTION.
1) Banc : il pose QueryClientProvider (avec checkins vides), comme main.jsx. Aucune assertion n'a changé.
2) Avec le provider, le héros disait « Läuft ». Le banc veut « Heute im Einsatz » et « läuft seit », comme l'accueil d'avant. LageMitarbeiter passe le compte de lage.naechste (cd « läuft seit ») à HeuteHeld (nouvelle prop optionnelle laeuftSeit). Le héros dit alors « Heute im Einsatz · läuft seit … ». Sans cette prop (Heute du module), il dit toujours « Läuft ».
BANCS. Banc 2/2. Bancs maHeute, smart, design-0311 et LageMitarbeiter : 760 verts. Il ne reste que les rouges de prod déjà signalés : maHeute fg-problem-text/fg-doppeltipp (mock tanstack) et audit-schirm-rendu.

