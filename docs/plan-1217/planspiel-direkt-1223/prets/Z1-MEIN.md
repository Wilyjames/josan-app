# Z1-MEIN · Mein digitaler Zwilling

**PRÊT POUR LA RÉUNION (réception à faire) · lot 3, l'écran du bureau branché** · `c4/zwilling-neu-mein-1223` @ 14a05f4c18f · base c8df5beecde + socle de Z0 ad7ab93f362 · clé `zwilling:nach_planspiel_1223`, éteinte · aucune migration.
- **Clé allumée**, onglet « Mein Zwilling » : le nouvel écran remplace toute la pile d'hier, qui reste sous « Alle Funktionen und Abläufe ». « Bisherige Ansicht » passe sous l'écran. **Clé éteinte, Lage, ou compte hors bureau : l'élément d'hier.**
- **App montée**, base inventée, clés de la prod H96, 360 × 780 :

| | Hier | Nouveau |
|---|---|---|
| Direction, premier bouton utile | 3637 px (C4-ABNAHME-3) | 347 px |
| Contenu utile après l'ouverture | pas mesuré | 0,1 à 0,9 s ; Administrator 1,4 s avec deux sessions en même temps |
| Direction, processeur ×4 plus lent | pas mesuré | 0,86 s |
| « nichts für dich » à côté d'un cas ouvert | oui | non, 15 profils sur 15 |

  Les 15 profils à 360 : premier bouton entre 347 et 431 px, mesuré avant de descendre « Bisherige Ansicht » ; rien ne déborde. 768 (direction) et 1440 (Einsatzleiter) aussi.
- **Lectures :** la liste vient de ce que l'app tient déjà. En plus : le Teil `dran` (4 appels) et `zwilling_auftraege_lesen` (2 appels). Le but d'UNE lecture attend Z5.
- **Tests :** `zwillingNeu` 50 verts + 1 échec attendu (deux sessions, voir plus bas), UTC et Berlin. Voisins (mz, audit104, einstieg, vitesse4-mz, K2) : 247 sur 247, UTC. `tagesbericht`, `lib/vernetzung` et `lauf4`, joués avant les deux derniers commits : 8 rouges pendant que la machine était chargée. Rejoués seuls : 1 venait de moi (relevé des ancres, régénéré), les 7 autres passent. `app-kopplung` ⑤ charge en 19 à 20 s pour une limite de 20 s, sur la base aussi. Suite entière du dépôt : pas jouée.
- `mz-1218.test.jsx` : son contrôle de `tagesbericht/index.js` connaît maintenant ma ligne ; le reste du fichier est comparé comme avant.
- Au banc (données inventées) : ouvrir, Ja, Rückgängig, relecture au signal. **Pas essayé dans l'app montée :** ces gestes, et le retour d'une coupure.
- Images : `z1-app-chefin-360-avant.png`, `z1-app-chefin-360-apres.png` et les autres `z1-app-*`.

**Ce qui manque encore, visible à l'écran**
1. « Nicht gelesen: Berechnete Fälle der Woche », toujours : personne ne les donne encore à cet écran (Z0 l'a demandé à Z5).
2. « Was der Zwilling heute getan hat » vaut pour tout le bureau, et l'écran le dit : filtre par personne attendu de Z5.
3. Une tâche longue de 212 ms à processeur ×4 (but : 200) ; sa cause n'est pas cherchée.
4. **Pour S5 :** sous ce même écran, avec 12 choses ouvertes, la bande de Josan dit « Hier ist nichts zu entscheiden ». Voir `z1-app-einsatzleiter-360-ganz.png`.
5. **Pour Z0 :** « LV-Wächter · Projekt … (geleistet, LN, offene RE) » n'a que « Öffnen » et parle en abrégés.
6. Suite chez moi : page du Mitarbeiter, carte du Tagesbericht, un geste par groupe d'ordres.

---

**EN COURS · lot 1, l'écran avec un exemple inventé** · `c4/zwilling-neu-mein-1223` @ 2054506dd1a, base c8df5beecde. **Pas à poser : monté nulle part, aucune vraie donnée.**
- `src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx` : cinq choses au plus, puis ce que le Zwilling a fait, puis ce qui vient. La même pièce pour la page, la carte du Tagesbericht et le Mitarbeiter. Une seule feuille, `stil.js`.
- Mesuré à 360 × 780 sur un banc (pas l'app montée) : premier bouton visible sans défiler (il finit à 286 px, avec un en-tête d'essai de 56 px), rien ne déborde à 360, 768 et 1440.
- Tests : 7 sur 7, UTC et Berlin ; ESLint propre sur le dossier. Suite du dépôt : pas jouée. Vitesse : pas mesurée.
- Images : `compte4/captures/zwilling-1223/z1-mein-*.png`, noms inventés.

**EN COURS · lot 2, ordres groupés, le calcul seulement** · même branche @ 6ad0e45e76b, pas à poser, monté nulle part. `mein/auftraege.js` : un groupe par sujet et par état ; « tout exécuter » seulement si chaque ordre attend un Ja et sait se défaire ; arrêt au premier échec. Tests : 13 sur 13 avec le lot 1, UTC et Berlin.

**Pour Z5 (lu dans `20261217120400_vernetzung_auftraege.sql`) :**
1. `zwilling_auftraege_lesen` rend au plus 200 ordres. Avec 331 ouverts, tout nombre compté dans l'app est trop petit. Il me faut le nombre par sujet et par état, compté au serveur.
2. Elle rend les ordres de tout le bureau, sans filtre par personne. « Was dein Zwilling heute **für dich** getan hat » serait donc faux avec elle. Il me faut les ordres exécutés aujourd'hui pour cette personne ou son profil, avec la Baustelle ou la personne concernée en mots.

**Pour Z0 :** j'utilise la forme du contrat, avec un ajout : `ziel.text`, le mot du bouton (« Ersatz auswählen ») ; sans lui, le bouton dit « Öffnen ».

**Reste :** clé et branchement dans l'app, vraies données (liste de Z0, lecture de Z5), « Rückgängig » réel, page du Mitarbeiter, carte du Tagesbericht, ordres groupés, app montée avec les 15 profils, inventaire. `ZwillingAuftraege.jsx` : attend le commit de COORD2.

**Ordres échus et nouvel écran** · épreuve `mein/__tests__/faellig-einmal.test.jsx` @ fc3c98b2db2, UTC et Berlin :
- `laufTakt1221.js` fait le même passage que l'ancienne carte (`wirkungLaden`, `vernetzungLauf`, `faelligeAusfuehren`). Ses clés sont « an » dans `CLES-PROD-1223-H96.tsv`. Avec le nouvel écran, un ordre échu part une fois : prouvé avec un serveur inventé, pas dans l'app montée.
- **Pas sans quelqu'un :** il faut une session du bureau ouverte, onglet visible. App fermée ou onglet caché : rien ne part, l'ordre attend. Le serveur marque l'ordre échu, il ne l'exécute pas. L'ancienne carte avait la même limite.
- **DÉFAUT D'AUJOURD'HUI, pour COORD2 (`ausfuehren.js`) :** `auftragAusfuehren` écrit d'abord dans l'app, puis marque l'ordre au serveur, sans le réserver. Deux sessions du bureau au même moment l'exécutent donc **deux fois** (vu dans l'épreuve ; pas cherché en production). Un geste qui supporte d'être répété n'en souffre pas ; les gestes n'ont pas été vérifiés un par un. Remède proposé : réserver l'ordre au serveur avant d'écrire, comme « Rückgängig » le fait déjà (`rueckReservieren`). L'épreuve est notée « échec attendu » : elle deviendra rouge quand ce sera corrigé, il faudra alors retirer `.fails`.
