# Z3-ENTSCHEIDUNG · Entscheidungen

**EN COURS · lot 10** · `c4/zwilling-neu-entscheidung-1223` @ e554ee1798a, base 3ad4ba9ac80, socle 7b de Z0 dedans. Clé `zwilling:nach_planspiel_1223`, éteinte. **Pas à poser** : il manque la migration de Z5 et la cible de vitesse n'est pas tenue à froid.

**Ce qui marche** (app montée, monde inventé, clés de production)
- `/entscheidungen` (Administrator, Geschäftsführung, Qualitätsmanagement) montre les décisions du Planspiel : mêmes données ; ce qui coûte une Schicht d'abord (la plus proche en tête), puis le reste par délai. La page d'hier est sous « Bisherige Ansicht ».
- Lot 8, les mots de la page (`seite/klar.js`) : où, quand, ce qui manque (« Beispielhausen Bf: Helfer fällt morgen aus »), « überfällig seit 07:00 Uhr », aucun code (« für 200 » devient « für Helfer »). Ils sont repris dans `entscheidung/worte.js`, à la main : si la page change, ce fichier est à suivre.
- Lot 10 : la carte montre le problème, le délai, le Vorschlag et le bouton ; à 360 la carte suivante se voit. Les Wege sont sous « 3 Wege ansehen », l'état, la cause et les suites sous « Mehr dazu ». Les heures disent leurs jours ; sans jours connus, elles ne sont pas montrées dans le Vorschlag ni dans « Wenn nichts passiert ».
- Heures perdues : le Fall en compte parfois celles d'une seule personne (7,5) quand un Weg sauve celles de l'équipe (22,5). L'écran montre alors le plus grand des deux. La cause est dans `direkt/teile/faelle_a.js`, pas touché.
- Véhicule proposé (lu dans le code) : le moteur écarte un véhicule en atelier, stillgelegt, pris à la même heure, ou dont le TÜV finit avant la fin du plan lu.
- Lot 9 : l'état, Personal, Fahrzeug, Unterkunft, Material en mots, sans lecture de plus. Montré seulement quand le Fall les porte.
- Chaque Weg dit personnes, heures, véhicule, trajet, lit, Mehrkosten. Sans Weg : pourquoi, le geste qui reste, avec qui le régler.
- Mehrkosten : la règle de la page du Planspiel (`seite/kosten.js`), pour qui voit déjà les montants. Ce qui manque est nommé, jamais 0 €.
- Dossiers du bureau (V2), en lecture : `schirmLesen('entscheidungen')` de Z5. Essayé avec le banc à la place du serveur ; fonction absente, la partie n'est pas montrée.
- Dossier seul pour « Mein digitaler Zwilling » : `EntscheidungDossier`, voir l'inventaire. Essayé dans un banc, pas chez Z1.

**Le bouton « Diesen Weg nehmen »** demande `planspiel:fassung_geste_1223`, **éteinte en production**. Éteinte : aucun bouton qui écrit. Au-dessus des Wege, l'écran dit que la App ne l'inscrit pas encore, et le bouton ouvre l'écran où agir. Suivi dans l'app montée : les 9 cas du monde inventé, tous leurs boutons ouvrent un écran (Wochenplan, Fahrzeuge, Wartung, Dokumente, Abwesenheiten, Lage, Bestätigungen). Allumée dans le banc seulement : le choix passe dans « Mein digitaler Zwilling », la feuille s'y ouvre, un Ja sans « Plan senden » ni « Aufgabe zuweisen » écrit 2 remplacements, la décision revient sous « Entschieden ».

**Mesuré** (direction, 360, processeur ×4)

| | Première décision | Demandes jusque-là |
|---|---|---|
| À froid | 8,5 s (12,9 s avant le calcul partagé) | 93 |
| Résultat gardé, serveur simulé par le banc | 1,0 et 1,4 s | 3 et 5 |

Blocages : jusqu'à 595 ms, la cible de 200 ms n'est pas tenue. **Les 3,8 s annoncées au lot 3 étaient une réouverture, pas une première ouverture.**

**Deux erreurs à moi, corrigées au lot 6**
- Le bouton s'ouvrait aussi par `planspiel:ville_fristen_1222`, allumée en production. Il aurait contourné la clé du geste.
- Sur `/entscheidungen`, la feuille disait que le plan n'était pas chargé.

**Tests** : 91 fichiers touchés, 1 014/1 014 en UTC et à Berlin, audit-gesten compris. Une série plus large (environ 1 000 fichiers), au lot 5, en UTC seulement : 2 rouges `p057-lohn-kommunikation`, les mêmes sur la base seule, et 2 à moi, corrigés depuis. Suite complète du dépôt : pas jouée.

**Fichiers touchés hors de mon dossier** : `koordination/components/GfCockpit.jsx` (2 lignes complétées) et le texte attendu de `gf38-l6-menu.test.js` ; `direkt/teile/faelle_werkzeug.js` (champs ajoutés). `MeinZwillingFokus.jsx` et `EntscheidungAnlegen.jsx` sont rendus tels quels.

**Défaut ancien, pas corrigé** : `hatRecht(name)` sans profil répond toujours non (`setRechteProfil` n'est appelé nulle part) ; « Entscheidung anlegen » reste caché à tous.

**À trancher par le Chef** : ouvrir ou non la page à l'Einsatzleitung (droit `ansicht.entscheidungen`). Rien n'a été élargi.

**Pas essayé** : le sens inverse dans la page du Planspiel, le vrai SQL de Z5, l'écran avec la page de Z1, le sombre dans l'app montée, les liens des sortes absentes du monde inventé (Unterkunft, Niemand eingeteilt, Zusage abgelehnt, Absage gemeldet, Pflicht, Fahrzeug benötigt).

**Reste** : le Nachweis de la Schicht (Leistungsnachweis) n'est pas dans le Fall, donc pas montré ; blocages (pas remesurés aux lots 8 à 10), Fahrt souvent « nicht gelesen », suite complète.
