# Plan phase 2 du LN · ajout (réponse au point 1 de M3, …izkv)

Suite du plan …qlvq. Branche a/hotfix-ln-papier-2-1112, après le 35, sous la même clé AN, plus ce point qui vaut aussi sous AUS.

④ Postfach : une image ne passe plus comme LN.
- Constat : sur c502, BaustellenPostfach.jsx l.587 a accept="image/*,application/pdf", et l.361 range le fichier par prepFile sans contrôle PDF. Le LN-Management (hooks.js) passe, lui, par nurPdfPruefen.
- Le hotfix @92499c14d7 ferme ce chemin sous AN (la photo devient un PDF), mais pas sous AUS.
- Correction, en place, sans ligne insérée : à la ligne du hotfix
  `pf = (await lnPapierDatei(file)) || await prepFile(file, 1600);`
  on passe par la même autorité que le hook : sans lnPapierDatei, `await nurPdfPruefen(file)` avant prepFile. Sous AUS, une image est refusée avec le mot de la règle « PDF seul ». Sous AN, rien ne change.
- Banc : rouge sur c502 et sur @92499c14d7 sous AUS (une image entre), vert après. Le chemin « Aus Datencenter » n'est pas touché.
- Le Tankbeleg (l.636) n'est pas un LN : on ne le touche pas.

Zone : LnManagementView, BaustellenPostfach et planFolger restent à moi seul jusqu'à la fin de la phase 2 (M3 réorganise au 36).
J'attends ton OK pour ① à ④.
