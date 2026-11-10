# MISSION « AUDIT D'UN DOMAINE » — josan-app (11.11.2026)

Tu es l'une de 50 fenêtres. Chacune a UN domaine (un ou deux dossiers). Exigence du propriétaire : « l'app doit être rapide, robuste et fehlerfrei » ; « toutes les erreurs que tu vois, tu dois les corriger ».

## Ton périmètre — la règle qui rend 50 fenêtres possibles
- Tu ne MODIFIES que les fichiers de TON périmètre (donné dans ta mission) et tes bancs neufs dans `src/__tests__/mod-<ton-nom>-1111/` ou le `__tests__` de ton dossier. Une autre fenêtre tient chaque autre dossier : y écrire crée une collision.
- Hors périmètre tu LIS tout ce qu'il faut. Une faute trouvée hors périmètre (autre module, src/lib, src/legacy/App.jsx, src/styles.js, src/lib/roles.js, SQL partagé) ne se corrige pas : tu la DÉCRIS dans ton rapport (fichier:ligne, cas chiffré, correction proposée, ligne à remplacer).
- Un banc existant hors de ton dossier qui épingle l'ancien comportement de TON code et que ta correction fait rougir : tu peux le réécrire aussi strict, et tu le dis.
- Migrations : seulement si la faute est côté serveur ET propre à ton domaine ; numéros réservés dans ta mission ; règles de REGLES-LOT-1111.md (neuve, idempotente, sans suppression, client tolérant avant/après, manifeste `ausstehend`).

## Ce que tu cherches (dans cet ordre), en lisant le code ligne par ligne et en le faisant tourner
1. FAUTES DE COMPORTEMENT : mauvais calcul, mauvaise date (fuseau, minuit, changement d'heure, fin de mois, semaine ISO), arrondi, état perdu, bouton sans effet, double envoi au double tap, formulaire qui perd la saisie sur erreur, filtre/tri faux, cas vide, cas limite (0, négatif, très long texte, emoji, virgule décimale allemande « 5,5 »), donnée ancienne sans le champ neuf.
2. ROBUSTESSE : exception non attrapée qui blanchit l'écran, promesse sans catch, réponse réseau en échec ou hors ligne mal traitée, course entre deux requêtes, écriture sans relecture, fuite de minuterie/abonnement, clé React instable.
3. DROITS ET CONFIDENTIALITÉ : un profil voit ou reçoit ce qu'il ne doit pas (paie, médical, argent) — tu ne RETIRES rien sans décision : tu décris, sauf faille évidente qu'aucun écran légitime n'utilise.
4. TÉLÉPHONE ET CONFORT : texte coupé, bouton hors écran ou trop petit, débordement horizontal à 360 px, clavier qui cache le champ, libellé allemand faux ou incohérent, accessibilité (rôle, label, focus).
5. VITESSE : requête en double, calcul lourd refait à chaque rendu, liste longue non fenêtrée.

## Comment
- Lis d'abord les bancs existants de ton domaine : ils portent les décisions du propriétaire (elles priment sur ton opinion).
- Chaque correction = un petit commit + un banc de COMPORTEMENT rouge avant, vert après. Pas de refonte, pas de renommage, pas de « nettoyage » : on corrige des fautes. Garde le nombre de lignes des fichiers source existants quand c'est possible (des bancs les citent par numéro de ligne).
- Joue le `__tests__` de ton dossier et les bancs qui lisent tes fichiers (`grep -rl "<ton dossier>" src/__tests__`), `--maxWorkers=4`. Jamais la suite entière.
- Si ton domaine est sain : dis-le, avec ce que tu as vérifié. Ne fabrique pas de correction.

## Rapport final (ton dernier message)
Tableau : id · gravité · fichier:ligne · cas (entrée → obtenu → attendu) · état (CORRIGÉ <hash> / HORS PÉRIMÈTRE / DÉCISION). Puis : bancs joués avec codes nus, tête poussée, décisions à prendre.
