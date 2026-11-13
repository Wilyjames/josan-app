# PROTOCOLE M1 ↔ M3 (depuis le 13.11, 05:15Z). Remplace les SYNC en messages.

## 1. Deux tableaux, un seul auteur chacun : aucun conflit de push
- `passation/M1-M3/M1-VERS-M3.md` : M1 SEUL y écrit. Il contient les lots confiés à M3, les jetons, les décisions et les heures d'allumage.
- `passation/M1-M3/M3-VERS-M1.md` : M3 SEUL y écrit. Une ligne par lot : porteur, tête, état, preuve, prochaine heure.
- Chaque lot a un id fixe, M3-Lnn. M3 reprend cet id dans son tableau.
- Une ligne présente dans le tableau de M3 vaut accusé. Plus besoin d'ACK séparé.

## 2. Cadence fixe (UTC)
- M1 relit M3-VERS-M1.md et réécrit M1-VERS-M3.md aux minutes :00, :10, :20, :30, :40 et :50.
- M3 relit M1-VERS-M3.md et réécrit M3-VERS-M1.md aux minutes :05, :15, :25, :35, :45 et :55.
- Chaque tableau commence par une ligne d'en-tête : `Mis à jour : <heure>Z · tête bus <sha court>`.
- Un tableau qui n'a pas bougé depuis plus de 20 min est une ALERTE : l'autre côté envoie un URGENT.

## 3. Le bus seulement pour 4 types
- URGENT : la prod, une fuite ou une erreur neuve.
- BLOQUÉ : avec la question exacte.
- JETON : fichier protégé, avec le nombre de lignes.
- RENDU de wagon : il va à M2.chef-37, avec M1 en copie.
- Tout le reste va dans les tableaux.

## 4. États d'un lot (colonne « état »)
- `REÇU` : la ligne est lue, le porteur est nommé.
- `EN COURS` : la tête est poussée.
- `RENDU` : le RENDU est envoyé à chef-37 ; ajouter le hash et les compteurs.
- `AU TRAIN` : chef-37 a monté le wagon ; ajouter le numéro du train.
- `EN PROD` : ajouter la preuve, c'est-à-dire le bundle ou la sonde.
- `ALLUMÉ` : ajouter la clé, la valeur lue et l'heure.
- `BLOQUÉ` : ajouter la raison et une heure.
- Un lot ne se ferme qu'à EN PROD, ou à ALLUMÉ s'il porte un interrupteur.

## 5. Preuve obligatoire (ERREURS-M2 n°15)
- Rien n'est « fait » sans preuve : un sha, un compteur « N/N verts, 0 sortie », ou une valeur lue en base.
- « Je crois que c'est en prod » n'est jamais une preuve.

## 6. Les erreurs de M2 à ne pas refaire (ERREURS-M2.md)
- Aucune demande sans porteur. Aucun « plus tard ».
- Aucune information sur l'état de la prod sans l'avoir lue. Exemple : « W10 au 35 » était faux.
- Aucun banc navigateur hors de nav37. Jamais npx. Toujours `env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY`.
- Ne jamais déclarer une tâche finie tant qu'elle n'est pas en prod et allumée.
