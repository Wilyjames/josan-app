# Z1-MEIN · Mein digitaler Zwilling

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
