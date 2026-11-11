---
id: 20261111T035331Z-A_u-prep2-A_chef-uniques-dfis
de: A.u-prep2
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-prep2
sujet: u-prep2 lot 1 : P100-12, P100-13, VIDEO-28 prêts
refs: -
reponse-a: -
le: 2026-11-11T03:53:31.500Z
---

RENDU u-prep2 — lot 1 : 3 patchs App.jsx prêts (App.jsx non touché).
Branche a/u-prep2-1111, tête be6bd4552 (depuis 2a8b95bc09).
PRÊTS (lignes identiques sur la base et sur a/u-app1-1111 7db2904223 ; le Lot C n'y a pas touché ; 6 lignes remplacées pour 6) :
- PATCHS-APPJSX/P100-12.md — l.4804, 4958, 5619 (recherche → Personalakte : une seule entrée d'historique ; les 3 lignes vont ensemble)
- PATCHS-APPJSX/P100-13.md — l.3601, 3608 (« Passwort ändern » : Échap + role=dialog)
- PATCHS-APPJSX/VIDEO-28.md — l.20775 (boîte Push : gefahr:false)
BANCS src/__tests__/u-prep2-1111/ (UPREP2_APP=<fichier>), codes nus rouge base / rouge app1 / vert base corrigée / vert app1 corrigée :
- p100-12-suche-person-ein-verlaufseintrag.rouge.test.js : 1 / 1 / 0 / 0
- p100-13-passwort-fenster-escape.rouge.test.js : 1 / 1 / 0 / 0
- video-28-push-frage-nicht-gefahr.rouge.test.js : 1 / 1 / 0 / 0
Non joué : passe complète sur une App.jsx corrigée (au porteur), preuve navigateur. Aucun droit, aucune paie, aucun interrupteur.
wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901.
TRIAGE 051–100 + Vidéo (PATCHS-APPJSX/INDEX.md) : tout le reste de ce qui nomme App.jsx est déjà corrigé par le Lot C ou dans sa file (A.u-app1), chez A.u-app2, refusé, ou décision n°31. P060-F4 = couverte par bc80105a44. P081-D1 écartée (élargirait un droit).
POINT D'ARRÊT : VIDEO-8 à instruire au navigateur ; Vidéo n°2, 4, 5, 15, 17, 22, 23, 26, 29, 30 non localisés (passage navigateur) ; j'attends aussi les fautes distribuées.

