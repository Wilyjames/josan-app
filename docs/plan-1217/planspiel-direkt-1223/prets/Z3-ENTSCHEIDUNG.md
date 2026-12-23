# Z3-ENTSCHEIDUNG · Entscheidungen

**EN COURS · lot 18** · `c4/zwilling-neu-entscheidung-1223` @ 2ddd0f5827f, sur la tête réunie `c4/zwilling-smart-tete-1223` (c3b02919a46). Clé `zwilling:nach_planspiel_1223`, éteinte. **À poser avant** : les migrations de Z5.

**Ce qui marche** (app montée, monde inventé, clés de production)
- `/entscheidungen` (Administrator, Geschäftsführung, Qualitätsmanagement) montre les décisions du Planspiel : mêmes données ; ce qui coûte une Schicht d'abord (la plus proche en tête), puis le reste par délai. La page d'hier est sous « Bisherige Ansicht ».
- Lot 8, les mots de la page (`seite/klar.js`) : où, quand, ce qui manque (« Beispielhausen Bf: Helfer fällt morgen aus »), « überfällig seit 07:00 Uhr », aucun code (« für 200 » devient « für Helfer »). Ils sont repris dans `entscheidung/worte.js`, à la main : si la page change, ce fichier est à suivre.
- **Lots 16 et 18, plus de blocage** (direction, 360, processeur ×4, en alternance avec la version d'avant, 3 passages chacune). La cause était à moi : les Mehrkosten relisaient tout le plan dans la page, et la première liste relisait la semaine. Les deux passent maintenant dans le Worker que la liste a déjà ouvert ; s'il ne démarre pas, la page calcule comme avant. Après l'ouverture, le plus long blocage est de 196 ms (avant : 583 à 812 ms). Première liste 1,3 à 1,9 s (avant : 2,4 à 2,6 s), premier Vorschlag 4,3 à 5,2 s. Textes et montants identiques avant et après sur 15 cas (direction, 21 montants en €) et 12 cas (Qualitätsmanagement, aucun €), au lot 16. **Prix** : à la réouverture, plus de lectures du serveur en arrière-plan (51 au lieu de 34). **Reste** : l'ouverture elle-même, 186 à 373 ms dans la coque de l'app (`ueberlauf`, `kompassFuerProfil`), pas à cet écran.
- **Lot 17, page prête pour l'Einsatzleitung, éteinte.** Clé `zwilling:entscheidungen_einsatzleitung_1223` (fiche `docs/schalter/zwilling-entscheidungen-einsatzleitung-1223.md`), qui demande aussi `zwilling:nach_planspiel_1223`. **Elle élargit ce que ce profil voit** : une vue de plus. Une seule des deux clés : aucun menu ne change (testé sur tous les profils). Joué à 360, 768 et 1440 : 12 cas, aucun €, aucun refus du serveur, 9 boutons suivis, tous ouvrent leur écran, aucun blocage après l'ouverture au-dessus de 173 ms. Le cockpit de la Geschäftsführung (« Bisherige Ansicht ») n'est pas offert à ce profil.
- Lot 17, deux phrases fausses corrigées : « klären mit Einsatzleitung » dit à l'Einsatzleitung elle-même ; « nichts entschieden » alors que le profil ne voit qu'une partie du Verlauf (maintenant « Nichts entschieden, soweit gelesen », avec ce qui manque).
- Sombre dans l'app montée (360 direction, 1440 Einsatzleitung) : aucun texte sous 4,5 de contraste.
- Lot 15, la feuille Ja des Abläufe (écran de Z4), essayée dans l'app montée à 360 et 1440, Geschäftsführung, deux chaînes inventées « Neuer Auftrag », la base relue après chaque clic. Ja : la tâche est écrite, « Rückgängig » la retire. « Später » : rien d'écrit. « Ablauf abbrechen » : raison obligatoire, puis Ja, la chaîne quitte la liste. « Weitergeben » (une autre personne doit prendre l'étape) : rien au premier clic, écrit au Ja. Corrigé : une chaîne préparée disait « jetzt in Arbeit » et n'avait pas de bouton ; « Abbrechen » fermait seulement la feuille ; pas de Nein pour une chaîne ; « Weitergeben » écrivait au premier clic. L'Administrator ouvre la feuille, sans Ja essayé. Einsatzleitung et Projektmanager n'ont pas cet écran. Pas essayé : les autres sortes de chaînes, une étape en échec.
- Lot 14, un seul « meilleur Weg » : la règle est dans `direkt/wegeFolge.js`, prête dans le calcul partagé derrière `zwilling:wege_folge_1223`, **éteinte** (fiche `docs/schalter/zwilling-wege-folge-1223.md`). Dans le monde d'essai, le premier Weg ne change dans **0 cas sur 5** (monde de 9) et **0 sur 11** (monde de 15) ; clé allumée au banc, même ordre. Josan (code lu) : « Wer kann übernehmen? » range déjà pareil (`wochenVorschlag.js`), « Entscheidungen » ne nomme aucun Weg. **À aligner par COORD2 avant d'allumer** : la page du Planspiel calcule son propre conseil (`seite/rechner.js`, `rat`).
- Lot 13 (retours de C4-ABNAHME-3) : la condition d'un Weg est sous le Vorschlag (« Nur, wenn ein Bett gefunden wird. Noch zu klären: … »), les heures disent alors « möglich » et ne sont pas vertes. Un Weg sans obstacle passe d'abord, même s'il sauve moins (ordre confirmé par COORD4). Si la Vertretung n'est pas lisible pour un profil, l'écran dit « Fuhrpark (Vertretung nicht gelesen) ».
- Lot 12, première ouverture sans rien de gardé : la liste des Schichten où il manque quelqu'un vient tout de suite du plan que l'app a en main (« weitere werden gelesen … », sans compte), puis les Wege cas par cas dans un Worker, le cas ouvert d'abord ; le calcul complet remplace tout. Le cas ouvert reste ouvert. Aucune lecture du serveur ajoutée. Sans Worker, les Wege viennent du calcul complet.
- Lot 11 : `scripts/planspiel-abnahme-1222/welt-faelle.mjs` ajoute au monde inventé les six sortes absentes (Unterkunft, Niemand eingeteilt, Zusage abgelehnt, Absage gemeldet, Pflicht, Fahrzeug benötigt). Avec elles et les 9 cas d'avant, les boutons suivis ouvrent tous un écran. Le premier bouton fait ce que dit le Vorschlag (« Bett zuweisen », « Ersatz einteilen »).
- TÜV qui finit au milieu du plan (essayé, XX-UE 107 jusqu'au 25.12.2026) : le véhicule n'est plus proposé, même pour les jours où son TÜV vaut encore. Lot 12 : pour XX-UE 101 l'écran dit « Kein freies Fahrzeug bis 28.12.2026 » et le bouton mène au Fuhrpark (« Neues TÜV-Datum eintragen »). « Fahrzeug nicht gelesen » seulement si le parc n'a pas été lu. Un Weg du moteur sans véhicule n'est plus proposé pour un cas de véhicule.
- Vrai SQL de Z5 (4afcad1ea7d, 14 migrations dans la base en mémoire du banc) : dossiers, options, décision prise et résultat gardé s'affichent, aucune erreur vue.
- Lot 10 : la carte montre le problème, le délai, le Vorschlag et le bouton ; à 360 la carte suivante se voit. Les Wege sont sous « 3 Wege ansehen », l'état, la cause et les suites sous « Mehr dazu ». Les heures disent leurs jours ; sans jours connus, elles ne sont pas montrées dans le Vorschlag ni dans « Wenn nichts passiert ».
- Heures perdues : corrigées à la source par Z0 (socle 9), le Fall compte la Schicht entière. Vu au banc : XX-UE 101 dit 67,5 Std. à la direction et au Qualitätsmanagement (avant : 67,5 et 24).
- Véhicule proposé (lu dans le code) : le moteur écarte un véhicule en atelier, stillgelegt, pris à la même heure, ou dont le TÜV finit avant la fin du plan lu.
- Lot 9 : l'état, Personal, Fahrzeug, Unterkunft, Material en mots, sans lecture de plus. Montré seulement quand le Fall les porte.
- Chaque Weg dit personnes, heures, véhicule, trajet, lit, Mehrkosten. Sans Weg : pourquoi, le geste qui reste, avec qui le régler.
- Mehrkosten : la règle de la page du Planspiel (`seite/kosten.js`), pour qui voit déjà les montants. Ce qui manque est nommé, jamais 0 €.
- Dossiers du bureau (V2), en lecture : `schirmLesen('entscheidungen')` de Z5. Essayé avec le banc à la place du serveur ; fonction absente, la partie n'est pas montrée.
- Dossier seul pour « Mein digitaler Zwilling » : `EntscheidungDossier`, voir l'inventaire. Essayé dans un banc, pas chez Z1.

**Le bouton « Diesen Weg nehmen »** demande `planspiel:fassung_geste_1223`, **éteinte en production**. Éteinte : aucun bouton qui écrit. Au-dessus des Wege, l'écran dit que la App ne l'inscrit pas encore, et le bouton ouvre l'écran où agir. Suivi dans l'app montée : les 9 cas du monde inventé, tous leurs boutons ouvrent un écran (Wochenplan, Fahrzeuge, Wartung, Dokumente, Abwesenheiten, Lage, Bestätigungen). Allumée dans le banc seulement : le choix passe dans « Mein digitaler Zwilling », la feuille s'y ouvre, un Ja sans « Plan senden » ni « Aufgabe zuweisen » écrit 2 remplacements, la décision revient sous « Entschieden ».

**Mesuré** (direction, 360, processeur ×4)

| À froid, monde de 9 cas, mesuré en alternance le 23.12. | Liste lisible | Premier Vorschlag | Tous les cas |
|---|---|---|---|
| Lot 7 (2 passages) | 8,0 et 8,1 s | en même temps | en même temps |
| **Lot 12 (4 passages)** | **1,1 à 1,5 s** | **3,5 à 4,2 s** | 5,2 à 6,1 s |
| Lot 12, vrai SQL de Z5 (1 passage) | 1,4 s | 4,9 s | 6,5 s |
| Lot 12, vrai SQL, résultat gardé (1 passage) | 1,0 s | 1,0 s | 1,0 s |

Buts (liste sous 2 s, Vorschlag sous 5 s) : tenus dans ces passages ; avec le vrai SQL le Vorschlag est juste sous la limite. But de 200 ms : voir lots 16 et 18.

**Lot 7 ou lot 11, la lenteur venait-elle du code ?** Non. Même monde de 9 cas, en alternance : lot 7 = 11,4 / 11,8 / 9,3 s ; lot 11 = 11,5 / 11,7 / 8,6 s. Les 14,5 et 16,9 s venaient du monde de 15 cas. **Monde de 15 cas, remesuré au lot 13** (3 passages à froid) : liste 1,2 à 1,3 s, premier Vorschlag 3,4 à 3,5 s ; avec le vrai SQL de Z5 (1 passage) 1,1 et 3,3 s ; résultat gardé (1 passage) 0,6 s. Blocage à froid 438 à 461 ms, aucun au-dessus de 200 ms avec le résultat gardé.

**Avec le vrai SQL de Z5, monde de 15 cas, processeur ×4 (lot 11, deux séries)** : à froid 14,5 et 16,9 s (89 et 141 demandes) ; résultat gardé 1,3 à 2,4 s (4 à 26 demandes) ; premier passage du Qualitätsmanagement 7,3 et 8,9 s. Blocages jusqu'à 870 ms à froid, 384 ms gardé.

**Les 3,8 s annoncées au lot 3 étaient une réouverture, pas une première ouverture.**

**Deux erreurs à moi, corrigées au lot 6**
- Le bouton s'ouvrait aussi par `planspiel:ville_fristen_1222`, allumée en production. Il aurait contourné la clé du geste.
- Sur `/entscheidungen`, la feuille disait que le plan n'était pas chargé.

**Tests** (lot 18) : 1 009 fichiers à Berlin, 14 892 réussis, 7 rouges et un fichier qui ne se charge pas ; tous existent aussi sur la tête réunie seule (`beiseite-verweigert`, `constats-repli-1219`, `k713-1215`, `kontrollen` ×2, `lohn-konto-profile`, `ablaeufe-v2-1216` ×2). En UTC, la même série a été jouée au lot 17, avant la réunion ; mes rouges d'alors (`roles.js` doit garder 1 901 lignes) sont corrigés. Suite complète du dépôt : pas jouée.

**Fichiers touchés hors de mon dossier** : lots 16 à 18 : `src/lib/roles.js` (une ligne), `kern/rechner.js`, `kern/arbeiter.js`, `kern/anschluss.js`, `kern/faelle.js` ; avant : `ablaeufe/Ablaeufe.jsx` et `steuerung/Eingang.jsx` (`faul()` au lieu de `lazy()` ; la Steuerung et sa page « Bisher » ouvertes dans l'app, la feuille Ja des Abläufe : lot 15), `ablaeufe/sicht.js`, `KetteJa.jsx`, `handRecht.js`, `ablaeufe.css`, `plan1222/hand/HandUebernehmen.jsx` (deux mots de bouton en option) ; `koordination/components/GfCockpit.jsx` (2 lignes complétées) et le texte attendu de `gf38-l6-menu.test.js` ; `direkt/teile/faelle_werkzeug.js` (champs ajoutés, dont `fahrzeugeBis`) ; `kern/faelle.js` et `kern/anschluss.js` de Z0 (l'état frais dit plus tôt, trois Teile à la fois au lieu de deux). `MeinZwillingFokus.jsx` et `EntscheidungAnlegen.jsx` sont rendus tels quels.

**Défaut ancien, pas corrigé** : `hatRecht(name)` sans profil répond toujours non (`setRechteProfil` n'est appelé nulle part) ; « Entscheidung anlegen » reste caché à tous.

**Einsatzleitung** : « oui » écrit dans `DECISIONS-1223.md` ; COORD2 seul allume.

**Pas essayé** : le sens inverse dans la page du Planspiel, l'écran avec la page de Z1.

**Reste** : le Nachweis de la Schicht (Leistungsnachweis) n'est pas dans le Fall, donc pas montré ; Fahrt souvent « nicht gelesen », suite complète.
