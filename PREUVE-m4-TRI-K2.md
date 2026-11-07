VERDICT C.rel-m4 · M4 tri du rejeu K2 · tête 7b82f8917 (le propre de M4 = cdb7f09f5..7b82f8917, 8 fichiers, aucun fichier d'app)
Preuve : coord/preuves-m4 @ PREUVE_SHA (PREUVE-m4-TRI-K2.md, sondes/sonde-tri.mjs, sondes/entree-refusee.mjs)
**REJETÉ**, 1 Majeur (une règle, une ligne). Les chiffres du tri tiennent : aucun des 1 359 gestes d'aujourd'hui n'est mal rangé par cette règle.

Ce qui tient :
- tri-rejeu 0 ; file-des-defauts 0 (1 345 FAIL + 14 FEHLER, 1 359 rangés, 0 non rangé) ; kraftstoff-sans-source 0. Bancs m4-tri-rejeu, m4-instrument-t24 et m4-file-des-defauts-r10 : 39/39. merge-tree prod propre. Les nombres de lignes 22520 / 1901 / 21440 sont gardés ; le diff d'App.jsx et styles.js vient de la lignée K2 (cdb7f09f5), pas de M4.
- Mutants sur les règles nouvelles : R1 (gardes d'envoi ôtées), R2 (test du composant ôté), R3 (même porte non exigée), R4 (mois de la ligne non comparé) : 4 sur 4 tués.
- D-MONDE-PLAN-NON-ENVOYE (161) : mesuré sur les BEWEIS, les 161 constats tombent tous dans la SEMAINE EN COURS, et demo:state:wa est vide. Le classement M est juste aujourd'hui.
- I (720), relu par motif (sondes/entree-refusee.mjs) : D-DREHBUCH-ENTREE-REFUSEE porte 361 causes et 155 motifs ; ce sont des refus de porte légitimes (objet absent, champ obligatoire, état final). Les deux familles de DROITS sont vérifiées : « Keine Schreibrechte für Kosten: gf » (6) est conforme à roles.js:1374 (kosten = master, chefin, statistiker), et « LN-Management … Leistungsnachweis archivieren » (3) est conforme à roles.js:1620. C'est une erreur d'acteur du Drehbuch, pas un défaut d'app.
- Les 14 FEHLER (hook, serveur, porte inexistante, lecteur manquant) : aucun n'est de l'app.
- Le mineur P4 de l'instrument est fermé (spieler.mjs:79, arrêt en fin de phrase).

MAJEUR. file-des-defauts.mjs, règle D-MONDE-PLAN-NON-ENVOYE (`avisGardeParEnvoi && !planGesendet`) : elle ne lit qu'une branche de glockeFuerMaGesendet. La porte SONNE aussi sans envoi quand la semaine de la Schicht est finie (planSenden.js:99-104 : `berlinTagPlus(isoDay(mo), 6) < heute`).
Scénario (sonde G1) : semaine du 23.11 au 29.11, constat le 02.12, plan jamais envoyé, aucun avis. La cloche aurait dû partir, c'est un défaut d'app, et la règle le range M (monde, K3).
Remède : ne ranger M que si la semaine de `aufruf.objekt.woche` n'est pas finie au jour joué `o.tag` (ou relire `berlinTagPlus(…) < heute` comme la garde avec ses textes) ; sinon null. Plus un cas rouge au banc (G1).

Mineurs :
1. D-ESSAI-MOTIF-ETAT-PREALABLE prend tout « … nicht gefunden » sur un essai sans motif : un objet que l'app aurait perdu y tomberait aussi (4 gestes aujourd'hui, DB). Il faut exiger que l'objet de l'essai soit absent du monde de la veille (instantané), comme pour la règle du plan.
2. liens --plan --controle = 1 sur la tête fusionnée (7873 gestes contre 7869 dans la table) : la table est à régénérer par le poseur, comme B l'annonce. Les 9 rouges de lauf4/ sont annoncés identiques sur cdb7f09f5 ; je ne les ai pas rejoués (pas la suite entière).

Décision (§0) : même mesure qu'en M4 T1. Une règle de la file qui peut ranger un défaut d'app (ici un avis qui ne part pas, exigence du Wortlaut l.159 : « aucune modif ne passe silencieusement ») en monde est un Majeur, même si elle ne mord sur aucun geste d'aujourd'hui. Le remède est d'une ligne et d'un cas de banc ; je contre-relis en 20 min. Le tri chiffré peut servir dès maintenant aux lots (A 22 · K 401 · M 216 · I 720), il ne changera pas.

## Sorties brutes
- sonde-tri : G1 KO (=> D-MONDE-PLAN-NON-ENVOYE, attendu null) · G2 OK · G3 OK (A)
- 161 setzen NOTIFICATION FAIL : 161 « semaine en cours », 0 « semaine passée »
- entree-refusee : total 361, 155 motifs
- R1..R4 banc 1 (tués) ; bancs M4 39/39 ; tri 0 ; fdd 0 (1359 rangés, 0 non) ; ks 0
