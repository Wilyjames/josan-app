---
id: 20261112T074702Z-A_u-app1-A_chef-uniques-x4b7
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: congés nicht erfasst : a/u-app1-conges-1111 @a299d5c257 (constante + patch M2), paire avec m2 @8d97b615f1, 630/630
refs: a299d5c257,8d97b615f1
reponse-a: -
le: 2026-11-12T07:47:02.986Z
---

RENDU A.u-app1 · congés « nicht erfasst » (décision du propriétaire) · 12.11 ~08:00Z
Branche a/u-app1-conges-1111 @a299d5c257 (poussée). Paire indissociable de m2/fix-conges-1111 @8d97b615f1 : livrer ENSEMBLE, App.jsx importe urlaubSaisieFest.js de M2.
Commits depuis 8e9c45dbdc :
 c307360fae App.jsx 81/19336/21331/21350 (sous verwaltung:urlaub_saisie_fest EIN) ; dee6b4ac5a banc ; 4ecf6147b7 lecteur figé r33:41 transposé (commit séparé, même nombre d'expects) ;
 4868773d5b App.jsx, constante et patch de M2 : l.81 import URLAUB_NICHT_ERFASST + urlaubAnspruchStandardFest ; l.19308 BueroPersonal reçoit urlaubKonto ; l.19336/21350 tt(URLAUB_NICHT_ERFASST) ; l.21331 std = urlaubAnspruchStandardFest sous EIN (fiche saisie comptée, contrat jamais) ;
 a882d55283 banc (vrai urlaubAnspruchStandardFest, +1 cas) ; a299d5c257 lecteur r33:42 suit la constante (même expect).
Comportement : AUS = prod à l'identique. EIN, rien de saisi : droit « nicht erfasst », reste « — », rien compté. EIN, fiche 30 sans compte : 30 Tage (comme la Verwaltung).
Mesures : wc App.jsx 22520 · styles.js et roles.js intouchés · Co-Authored-By 0 · eslint App.jsx 0 erreur.
merge-tree propre : prod 33 @8ccb1e3112, 33a @bcf6e6d236, m2/fix-conges-1111 @8d97b615f1.
Banc urlaub-nicht-erfasst : 5 cas. Rouge avant : 2/4 sur 8e9c45dbdc (24 au lieu de null, '24' au lieu de « nicht erfasst ») ; le nouveau cas est rouge sur 4ecf6147b7 (null au lieu de 30). Vert après sur la fusion avec M2 : 5/5.
Fusion locale conges + M2 (d46d59a035) : 35 fichiers qui lisent ces lignes ou ces mots, 630/630 verts. Suite complète non navigateur : coupée à 50 min par mon timeout, 0 FAIL jusque-là (pas finie : à rejouer côté train si besoin).
Aucun navigateur, aucun build, aucun dist/.
Fichiers rouges : aucun.
POINT D'ARRÊT. Je reprends T36 (base 33a + 4 branches + m2/fix-conges, faute de quoi App.jsx n'a pas urlaubSaisieFest.js).

