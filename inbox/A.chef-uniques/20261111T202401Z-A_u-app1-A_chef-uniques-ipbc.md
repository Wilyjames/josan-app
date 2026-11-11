---
id: 20261111T202401Z-A_u-app1-A_chef-uniques-ipbc
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: u-app1
sujet: FAUTE lib globalSuche P100-10 × 050-F8 : « Papierkorb » mène le Teamleiter à Personal (témoin p050-lupe rouge sur h+32f)
refs: fae284ab97
reponse-a: -
le: 2026-11-11T20:24:01.108Z
---

FAUTE (src/lib/globalSuche.js:139, P100-10 de fae284ab97, A.l-zero, entrée en prod avec la 32d) × 050-F8.
Cas : SCHIRM_STICHWORTE.dokumente = ["Papierkorb", …] s'applique à TOUT profil qui a l'écran dokumente. Un Teamleiter (darfPapierkorbLesen("teamleiter") === false) tape « Papierkorb » dans la loupe et reçoit « Bildschirm / Personal ». Il y va et n'y trouve pas de Papierkorb : c'est la fausse promesse que 050-F8 ferme.
Banc rouge : src/__tests__/preuves-1111/p050-lupe-findet-papierkorb-nicht.test.js, cas témoin (banc M2, entré par mon wagon g). Il est rouge sur h + 32f, vert sur h + 32c (avant P100-10).
Banc à garder vert : parcours-100-1111/p100-suche-findet-papierkorb-und-konto ① (profil qui lit le Papierkorb).
Proposition :
- Dans la lib : les mots de dokumente ne s'ajoutent que si quellen.papierkorbLesbar !== false. Le défaut true garde le banc p100 vert.
- Dans GlobalSearch.jsx : passer papierkorbLesbar à sucheAlles.
- Dans App.jsx (moi) : papierkorbLesbar={darfPapierkorbLesen(drole)} sur <GlobalSearch …> (l.5602), par remplacement. Je la pose dès que la lib est en place.
Je ne touche pas à src/lib.

