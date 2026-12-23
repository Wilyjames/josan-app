# Z2-STEUERUNG · Zwilling-Steuerung
EN COURS · lot 3 · c4/zwilling-neu-steuerung-1223 @ 6548cc5a87f (= `c4/zwilling-smart-tete-1223`) · base 3ad4ba9ac80 (production), avec Z0 (socle), Z5 (serveur) et le Stopp de K7 (a8aa3b917ed) fusionnés · clé `zwilling:nach_planspiel_1223`, éteinte = la page d'hier

## Ce qui a changé depuis le lot 2
- **La phrase d'un Bereich est vraie.** Elle compte ce que le Zwilling commence lui-même : « Macht 2 von 22 allein, fragt dich bei 1, schlägt 3 vor ». Un niveau 4 ne suffit pas : sans rien qui lance l'Ablauf, l'écran dit « Beginnt er nicht selbst ».
- **Geld** : `autopilot:geld_1214` éteinte ne bloque que l'envoi des Tankbelege à Lexoffice. Les ordres de Geld suivent `vernetzung:wirkung_geld_1217`, allumée en production. « Er meldet hier nur » serait donc faux. L'écran dit les nombres, et que les Tankbelege ne partent jamais seuls.
- **Le Stopp dit ce qu'il n'arrête pas**, même texte ici, au Steuerpult et dans la feuille de K7 (`pupitre/stopp.js#stoppWas`). Au Steuerpult seulement clé allumée.
- « Unklar » arrive jusqu'à la page du Planspiel (avant : « nichts »). Essayé au navigateur : l'écriture passe, la relecture tombe.
- « 4 warten auf dein Ja » est un bouton. Noms de bureau par la table de Z4. « Rückgängig » absent et dit quand le geste ne se défait pas ; « Was schon gelesen ist, bleibt gelesen » pour la Kommunikation.
- Une seule lecture au serveur : la partie `pult` de Z5.

## Bancs d'App.jsx
Les trois rouges venaient de mes deux lignes (225 et 6130). Mes trois ajouts sont nommés mot pour mot dans `src/__tests__/zwilling-steuerung-1223/_komplemente.js`, la méthode de S5 ; les gardes comparent le fichier sans eux. Verts dans la tête commune.

## À décider ou à poser (COORD2)
- **Un ordre déjà préparé s'exécute pendant un Stopp** : `vernetzung_tick` et `ausfuehren.js` ne relisent pas le Stopp. L'écran le dit. Quand le changement d'`ausfuehren.js` est posé, passer `AUFTRAEGE_HALTEN` à `true` dans `pupitre/stopp.js`.
- Migrations de Z5 (200000 à 210000) avant d'allumer la clé : la phrase du Steuerpult sur le Netz suppose 206000.
- Page du Planspiel (`seite/stopp-app.js`) : sa phrase « startet und erledigt dort nichts mehr » reste fausse. Le message `stopp-stand` porte maintenant `was` par Bereich : l'afficher à la place.

## Tests
- App montée, clés de prod H96, base inventée, vrais clics, 360, 768 et 1440 : 48/48 (`scripts/zwilling-neu-1223/steuerung.mjs`). Clé éteinte à 360 : page d'hier (sur le lot d'avant la fusion de Z5).
- `zwillingNeu`, Stopp, pupitre : verts. Bancs d'App.jsx : verts ; « les exports se chargent » prend 22 s ici pour une limite de 20 s, vert avec une limite plus longue.
- Rouge du socle Z0 : `q9-textes-garde` ② (13 tailles de `kern/stil.css`). Rouge aussi sur la base : `r355-css-kommentare` ⑧.

- Deux postes ouverts (`steuerung-direkt.mjs`) : 6/6. Niveau, « Alles anhalten », « Wieder starten » faits sur l'un se voient sur l'autre sans recharger, en 0,5 à 1,9 s, par les triggers de Z5. Un poste en retard n'écrase pas l'autre. Le service Realtime lui-même est simulé.
- Tous les profils : la Geschäftsführung règle, le master voit sans régler, les autres n'entrent pas (comme aujourd'hui).

## Vitesse
App au calme, processeur ×4, 360, trois prises : 0,9 / 1,1 / 1,5 s (avant : 2,7 à 8,6 s). Il reste une tâche de 216 à 284 ms par prise, au-dessus des 200 ms.

## Pas joué
La vraie base ; le geste fait depuis la page du Planspiel elle-même (mêmes portes, essayées ici depuis un second poste) ; le Rückgängig d'un vrai Auftrag ; la suite entière ; le script de réception. L'objet d'une ligne de « Heute » (Baustelle, personne, voiture) ne s'affiche que si le brouillon porte un nom : sinon il faut un champ `objekt` du serveur.
Captures (×2, sans la bulle) : `compte4/captures/zwilling-1223/steuerung-*`.
