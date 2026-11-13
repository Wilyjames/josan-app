# l-revue-b (train 39, DEMANDE ekop de M2.chef-37) — MESURE seule (20:28Z), rien commité, rien poussé hors bus
- Source : a/l-revue-b-1111 @4751b27e6ecc6145d70fd3fec4294a415a005c53 ; cible : a/train38-1113 @afc62ec8bf (ls-remote 20:28Z) ; merge-base 145305cc56.
- 29 commits, tous auteur « Claude » → reprise par cherry-pick --no-commit + commit au nom M2.s-maplan37 (vérifier 0 Co-Authored-By/Claude-Session avant push).
- git cherry 38..rb : 26 « + » (à reprendre), 3 déjà équivalents dans le 38. Liste ordonnée des 26 : git cherry afc62ec8bf 4751b27e6e | awk '$1=="+"{print $2}'.
- 32 fichiers (2611+ / 144-). Recoupent le 38 depuis la base : src/lib/dokument/{ablage,korrektur,objekt,register,vertrauen}.js, src/lib/kanalstatus.js.
- Essai à blanc (cherry-pick --no-commit en série sur afc62ec8bf, puis abandon) : 9/26 passent ; 1er CONFLIT au 10e = f1c278c20d « n°54 — la garde sur dataset tombe… » dans src/lib/feldPassung.js (1 bloc). Résoudre en UNION puis continuer.
- Suppression par la branche : src/__tests__/l-revue-b-1111/p100-11-passwort-fehler-auf-deutsch.test.js. Ce banc est PRÉSENT dans le 38. La prod couvre P100-11 par 266ea098ea (ancêtre du 38 : « Passwort ändern » via fehlerKlartext, banc u-app1-e). Avant de supprimer : vérifier que u-app1-e couvre les mêmes cas ; sinon GARDER p100-11 (choix par défaut : garder).
- src/lib touché (22 fichiers d'après D26-TRI) : JETON src/lib à demander à M4 (copie M5), relecture M2.s-lib37 (OUI requis). Pas encore demandé (transfert en cours ; au clone de le demander).
- Le n°56 n'est PAS posé, exprès. Clé AUS dokumente:schon_unterwegs_streng (fiche). Gate-sweep à régénérer au gel du 39 (chef seul).
