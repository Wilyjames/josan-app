# KONZEPT Le Kraftstoff de la semaine : estimer, défalquer, compter à part

Clauses 416 et 419. Concept court, écrit d'après les cinq réponses de le propriétaire, puis exécuté lot par lot sur la branche w416-kraftstoff (worktree josan-kraft, base origin/v2-socle c9005ce86). Le prompt de reprise nommait ce fichier KONZEPT-KRAFTSTOFF-VERBRAUCH-2026-10-07.md ; la fenêtre coordinatrice l'a nommé ainsi, c'est le même concept.

## 0 Le Wortlaut qui fait foi

Mot pour mot, 07.10.2026 au soir (clause 416) :

« tu dois update egalement le profil kraffstoß..on doit egalement avoir une estimation de la consommation de chaque mitarbeiter par semaine et par jour  en fonction du wochenplan donc chaque mitarbeiter doit avoir une estimation de sa consommation de la semaine. et chaque decaissement du tank est en fonction de son programme de la semaine...si le motif est autre que son planning ( comme material abholung usw....) il est compté a part...mais les decaissement fais par rapport a un schicht journalier doit defalquer sur l estimation de la semaine...et le suivie doit donc se faire comme ca...le repere general c est l estimation de la consommation pour le woche qui s update en temps reels..et chaque montant envoyé se defalque sur l estimation du woche pour avoir un suivie reel...voila un peu le concept optimise le et execute »

Les cinq choix de la boîte de question, mot pour mot (clause 419) : 1 « Trajets du plan × véhicule attribué (Recommandé) » ; 2 « Schicht du jour proposée, le Mitarbeiter confirme (Recommandé) » ; 3 « Liste fermée plus « Sonstiges » avec texte (Recommandé) » ; 4 « Alerte au-delà d'un seuil réglable, et entrée au Prüfassistent (Recommandé) » ; 5 « Dans le profil Kraftstoff, une table par semaine, et sur le profil du Mitarbeiter (Recommandé) ».

## 1 Les cinq réponses, comme règles

| N° | Règle | Où elle vit |
| --- | --- | --- |
| ① | L'estimation d'un Mitarbeiter pour un jour est la somme de ses trajets du plan : chaque Schicht où la colonne « mit Auto » le dit conducteur, aller et retour, depuis le lit du soir (Unterkunft) s'il y en a un, sinon depuis le domicile, vers l'adresse du Kasten ; fois la consommation du véhicule que le Fuhrpark lui attribue ; sans véhicule attribué, la moyenne de la flotte, et l'écran écrit « Flottendurchschnitt ». Une distance que la matrice ne connaît pas s'écrit « nicht berechnet », une adresse absente « Adresse fehlt », un prix absent « Kraftstoffpreis fehlt » : jamais un 0 muet | `wochenVerbrauch`, `fahrtSchaetzen`, `verbrauchDesMitarbeiters` |
| ② | La demande de Tankgeld propose la Schicht du jour du plan (« Heute geplant ») ; le Mitarbeiter la confirme d'un geste, ou choisit une autre Schicht, ou un motif hors planning. Rien ne se choisit à sa place | `schichtDesTages`, étape ① de `KraftstoffAnfrage` |
| ③ | Les motifs hors planning forment une liste fermée : Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges ; Sonstiges exige un mot. Chacun a sa colonne dans le suivi et n'entame pas l'estimation | `FAHRT_MOTIVE`, `motivFehler`, la porte `einreichen` |
| ④ | Le décaissé lié à une Schicht de la semaine se défalque ; le reste peut devenir négatif et se voit. Au-delà d'un seuil réglable (défaut 20 %), une alerte en tête du Leitstand et une ligne « Kraftstoff über der Wochenschätzung » au Prüfassistent du Lohn, de gravité « mittel » : rien n'est bloqué, la clôture du mois ne l'attend pas | `verbrauchAlarme`, `verbrauchPruefPunkte`, `verbrauchRegelnSpeichern` |
| ⑤ | Le suivi se lit dans le profil Kraftstoff (Leitstand, volet « Verbrauch », une table par semaine, tous les Mitarbeiter, jour par jour) et sur le profil du Mitarbeiter (sa propre ligne : estimation, décaissé, reste, hors planning) | `VerbrauchWoche.jsx`, `VerbrauchMeineWoche.jsx` |

Deux règles de lecture complètent ces cinq. Une estimation incomplète (un trajet sans distance) ne rend ni reste ni alerte : un reste calculé sur une moitié de semaine mentirait ; l'écran dit combien de trajets manquent et pourquoi. Une Schicht payée sans aucune Schicht conduite au plan se voit (« ohne Fahrt im Plan ») sans être chiffrée en écart.

## 2 Ce qui existait, et qu'on lit sans le recopier

| Pièce | Rôle ici |
| --- | --- |
| `weekEinsaetze` (`src/lib/woche.js`) et `schichtWaehlbar` (`src/modules/kraftstoff/logic.js`) | Les Schichten de la semaine et celles qui déclenchent des frais (Storniert et Ausfall dehors, non confirmée gardée) ; la colonne « mit Auto » dit qui conduit, comme le repère du Wochenplan |
| `planungsDistanz` et la matrice `state:distanzmatrix` (`src/modules/einsatzsteuerung`) | La seule porte d'une distance vers un écran ; `km: null` avec son motif quand on ne sait pas |
| `maUnterkunftAm` (`src/modules/unterkunft/logic.js`) | Le lit du soir, d'où part le trajet |
| Le Fuhrpark (`fuhrparkRepository.liste`, `listeFuerAnfrage`) | Le véhicule attribué (`mitarbeiterId`) et sa consommation déjà résolue (fiche, Einstellung, Standard) |
| `istGenehmigt`, `betragDerAnfrage`, `schichtKoordinaten` (`src/modules/kraftstoff/logic.js`) | Ce qui est décaissé et pour quelle Schicht ; une demande refusée ou encore à décider ne coûte rien |
| `PruefassistentPanel` et `PRUEF_URSACHE` (`src/modules/lohn`) | La ligne du Prüfassistent, groupée par cause et par personne |
| `fuelPrognose`, `kraftstoffProBaustelle` | Inchangés : la prévision historique par Auto-Schicht et le coût par Baustelle restent ce qu'ils sont ; l'estimation de la semaine est une autre question (par Mitarbeiter, par trajet) et ne les remplace pas |

## 3 Les lots

| Lot | Logique pure | Écran | Porte d'écriture | Ancres | Banc |
| --- | --- | --- | --- | --- | --- |
| A L'estimation | `src/modules/kraftstoff/verbrauchSchaetzung.js` : `planFahrten`, `fahrtSchaetzen`, `verbrauchDesMitarbeiters`, `flottenDurchschnitt`, `wochenVerbrauch` | volet « Verbrauch » du Leitstand | aucune (lecture) | `kraftstoff.verbrauch-tabelle`, `kraftstoff.verbrauch-zeile`, `kraftstoff.verbrauch-quelle` | `w416-verbrauch-schaetzung.test.js` |
| B La Schicht du jour | `schichtDesTages` | `KraftstoffAnfrage.jsx`, étape ① | `kraftstoffRepository.einreichen` (inchangée) | `kraftstoff.schicht-heute`, `kraftstoff.schicht-heute-uebernehmen` | idem |
| C Les motifs | `FAHRT_MOTIVE`, `motivDerAnfrage`, `motivFehler` | `KraftstoffAnfrage.jsx`, étape ① et récapitulatif | `einreichen` refuse un motif inconnu et un Sonstiges sans mot ; une demande sans `motiv` (ancienne, rejeu) passe | `kraftstoff.motiv-schicht`, gabarit `kraftstoff.motiv-<id>` | idem |
| D Le seuil, l'alerte, le Prüfassistent | `verbrauchAlarme`, `verbrauchPruefPunkte`, `VERBRAUCH_SCHWELLE_STANDARD` | volet « Verbrauch » (champ du seuil), alerte en tête du Leitstand, `PruefassistentPanel` | `kraftstoffRepository.verbrauchRegelnSpeichern` : droit `kraftstoff`, 1 à 500 %, second clic nommé `unveraendert`, trace `verbrauch_schwelle_gespeichert` ; lecture `verbrauchRegeln` | `kraftstoff.verbrauch-schwelle`, `kraftstoff.verbrauch-schwelle-speichern`, `kraftstoff.verbrauch-alarm`, `kraftstoff.verbrauch-ueber` | idem, et gate-sweep sur la porte |
| E La table et la ligne du Mitarbeiter | `wochenTage`, `aktuelleWoche`, `zeileDesMitarbeiters` ; le hook `useVerbrauchsWochen` (une seule lecture pour les trois écrans) | `VerbrauchWoche.jsx` (Leitstand), `VerbrauchMeineWoche.jsx` (profil du Mitarbeiter, onglet Meine Anfragen) | aucune | `kraftstoff.reiter-verbrauch`, `kraftstoff.verbrauch`, `kraftstoff.verbrauch-woche-wahl`, `kraftstoff.meine-woche`, `kraftstoff.meine-anfragen`, `kraftstoff.neue-anfrage` | idem, registre P5 (trois écrans) |

Le seuil vit dans le magasin des demandes (`state:fuelreq`, clé `verbrauchRegeln`), sous la même file sérialisée. Le temps réel vient des invalidations existantes : toute action du Leitstand invalide `["kraftstoff"]`, donc le seuil, les demandes et l'estimation se relisent ensemble ; un changement du plan change `data.weeks`, et l'estimation se recalcule au rendu suivant.

Les feuilles sont dans le bloc « CLAUSES 416 ET 419 » à la fin de `src/styles.js`, après « fin WORTLAUT 437 », jetons seulement. Les mots neufs sont dans les six langues.

## 4 Ce qui reste à le propriétaire

Le seuil par défaut : 20 %, comme sa réponse ④ le dit ; il se règle dans le volet « Verbrauch », sans déploiement. La liste des motifs : Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges, comme sa réponse ③ le dit ; un cinquième motif est une ligne de `FAHRT_MOTIVE` et ses six traductions. Les deux sont à confirmer par lui sur clichés.

## 5 Ce qui reste ouvert, nommé

La cloche. L'alerte se lit en tête du Leitstand et au Prüfassistent ; elle ne sonne pas encore dans la file des notifications, parce qu'aucune porte d'écriture ne voit à la fois le plan, la matrice et l'argent (`annehmen` ne lit ni le plan ni la matrice). Le déclencheur juste est la libération d'un Tankgeld qui fait passer la semaine au-dessus du seuil ; il demande que `annehmen` reçoive l'estimation de la semaine de l'écran, ou que la matrice soit lue dans la porte. À trancher avant de le poser.

Les trajets depuis une Unterkunft. La matrice ne se remplit aujourd'hui que pour les paires domicile et Baustelle ; un trajet qui part d'une Unterkunft dit donc « nicht berechnet » tant que la file de remplissage ne connaît pas ces paires. C'est honnête, et c'est un manque de la file, pas de l'estimation.

Les Fahrgemeinschaften. La colonne « mit Auto » dit qui conduit ; un passager déclaré seulement par une Fahrgemeinschaft validée, sans la colonne, n'a pas de trajet, ce qui est juste (son carburant n'est pas le sien). Un conducteur de Fahrgemeinschaft sans la colonne cochée n'a pas non plus de trajet estimé : le plan est la source, comme le propriétaire l'a dit.

La vérification au navigateur (375 et 1280 px, clair et sombre) n'a pas été jouée par cette fenêtre (pas de serveur de développement) ; elle revient à la fenêtre qui pose la branche.
