# Z3-ENTSCHEIDUNG · Entscheidungen

**EN COURS · lot 7** · `c4/zwilling-neu-entscheidung-1223` @ ee50568a70b, base 3ad4ba9ac80, socle 7b de Z0 dedans. Clé `zwilling:nach_planspiel_1223`, éteinte. **Pas à poser** : il manque la migration de Z5 et la cible de vitesse n'est pas tenue à froid.

**Ce qui marche** (app montée, monde inventé, clés de production)
- `/entscheidungen` (Administrator, Geschäftsführung, Qualitätsmanagement) montre les décisions du Planspiel : mêmes données, délai le plus proche d'abord. La page d'hier est sous « Bisherige Ansicht ».
- Chaque Weg dit personnes, heures, véhicule, trajet, lit, Mehrkosten. Sans Weg : pourquoi, le geste qui reste, avec qui le régler.
- Mehrkosten : la règle de la page du Planspiel (`seite/kosten.js`), pour qui voit déjà les montants. Ce qui manque est nommé, jamais 0 €.
- Dossiers du bureau (V2), en lecture : `schirmLesen('entscheidungen')` de Z5. Essayé avec le banc à la place du serveur ; fonction absente, la partie n'est pas montrée.
- Dossier seul pour « Mein digitaler Zwilling » : `EntscheidungDossier`, voir l'inventaire. Essayé dans un banc, pas chez Z1.

**Le bouton « Diesen Weg nehmen »** demande `planspiel:fassung_geste_1223`, **éteinte en production**. Éteinte : aucun bouton qui écrit, « Diesen Weg trägst du selbst ein ». Allumée dans le banc seulement : le choix passe dans « Mein digitaler Zwilling », la feuille s'y ouvre, un Ja sans « Plan senden » ni « Aufgabe zuweisen » écrit 2 remplacements, la décision revient sous « Entschieden ».

**Mesuré** (direction, 360, processeur ×4)

| | Première décision | Demandes jusque-là |
|---|---|---|
| À froid | 8,5 s (12,9 s avant le calcul partagé) | 93 |
| Résultat gardé, serveur simulé par le banc | 1,0 et 1,4 s | 3 et 5 |

Blocages : jusqu'à 595 ms, la cible de 200 ms n'est pas tenue. **Les 3,8 s annoncées au lot 3 étaient une réouverture, pas une première ouverture.**

**Deux erreurs à moi, corrigées au lot 6**
- Le bouton s'ouvrait aussi par `planspiel:ville_fristen_1222`, allumée en production. Il aurait contourné la clé du geste.
- Sur `/entscheidungen`, la feuille disait que le plan n'était pas chargé.

**Tests** : 89 fichiers touchés, 1 022/1 022 en UTC et à Berlin. Une série plus large (environ 1 000 fichiers), au lot 5, en UTC seulement : 2 rouges `p057-lohn-kommunikation`, les mêmes sur la base seule, et 2 à moi, corrigés depuis. Suite complète du dépôt : pas jouée.

**Fichiers touchés hors de mon dossier** : `koordination/components/GfCockpit.jsx` (2 lignes complétées) et le texte attendu de `gf38-l6-menu.test.js` ; `direkt/teile/faelle_werkzeug.js` (champs ajoutés). `MeinZwillingFokus.jsx` et `EntscheidungAnlegen.jsx` sont rendus tels quels.

**Défaut ancien, pas corrigé** : `hatRecht(name)` sans profil répond toujours non (`setRechteProfil` n'est appelé nulle part) ; « Entscheidung anlegen » reste caché à tous.

**À trancher par le Chef** : ouvrir ou non la page à l'Einsatzleitung (droit `ansicht.entscheidungen`). Rien n'a été élargi.

**Pas essayé** : le sens inverse dans la page du Planspiel, le vrai SQL de Z5, l'écran avec la page de Z1, le sombre dans l'app montée, les liens vers les écrans un par un.

**Reste** : blocages, Fahrt souvent « nicht gelesen », suite complète.
