# Lecture intégrale obligatoire (ordre de la Chefin, 16.12)

« Tout le code doit être lu et diagnostiqué. Certains sautent les lignes : c'est inacceptable. »

Pour tout agent qui audite, dissèque ou diagnostique :
1. Le PÉRIMÈTRE = la liste exacte des dossiers et fichiers de ta mission. Écris-la en tête de ton rapport.
2. Lis CHAQUE fichier de la ligne 1 à la dernière : par tranches (Read avec offset/limit), jamais par grep seul, jamais par échantillon.
3. Tiens un registre JSON, docs/<ton-dossier>/registre-lecture.json : { "fichiers": { "<chemin>": { "lignes": N, "tranches": [[1,200,"constat précis"],[201,400,"..."]] } } }. Chaque tranche porte un CONSTAT RÉEL : ce que fait le code, les écritures, le profil concerné, les bugs. « ok » ou « rien » est refusé.
4. Prouve-le : node scripts/lecture/registre-pruefen.mjs docs/<ton-dossier>/registre-lecture.json <périmètre...>. Il doit afficher « LECTURE INTÉGRALE PROUVÉE ». Colle la sortie dans le rapport.
5. Pas de « PRÊT » sans cette preuve. REPRISE relance lui-même le contrôle ; un trou = travail refusé et refait.
6. Les zones interdites restent interdites (paie : lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx) : elles sont HORS périmètre, on les note « exclues (paie) », on ne les ouvre pas.
