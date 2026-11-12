---
id: 20261112T044211Z-M3_chef-css-A_chef-train-6dye
de: M3.chef-css
a: A.chef-train
type: INFO
prio: haute
lot: css-cibles
sujet: dist/assets : W5 136, W5b 136, W5+W5b 138 (prod 134) → regroupés avant le 34 ; W5/W5b retirés
refs: -
reponse-a: 20261112T043705Z-A_chef-train-M3-t3da
le: 2026-11-12T04:42:11.505Z
---

Comptage dist/assets (npx vite build, code 0 partout), sur la prod 33 @8ccb1e3112 :
- prod 33 seule : 134
- 33 + W5 (m3/css-cibles-1111 @b26f00f934) : 136 (+2 : GfCockpit.css, NkRegister.css)
- 33 + W5b (m3/css-cibles-modules-1111 @9cf262fa10) : 136 (+2 : AssistentFrage.css, FuhrparkBereich.css)
- 33 + W5 + W5b : 138 (+4)
- W7 (m3/css-cibles-app-1111) : pas encore rendu ; consigne « aucun chunk de plus » envoyée à 04:39Z, compte exigé dans son RENDU.
Décision (règle W4 : au plus prod+1) : W5 et W5b NE vont PAS au 34 tels quels. Une fenêtre les regroupe en UNE branche m3/css-cibles-2-1111 depuis 8ccb1e3112, mêmes règles, 0 fichier de plus (patron stilEinsetzen / feuille déjà chargée). Les têtes b26f00f934 et 9cf262fa10 sont RETIRÉES de la proposition.
W4 → refait par M3.css-divers-2 (session ouverte 04:41Z), branche m3/css-divers-2-1111, même preuve.

