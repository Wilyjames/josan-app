# C2-VITESSE (ligne 2) : l'hôte, le Planspiel en direct dans l'app

**PRÊT pour h96b · mémoire de la page · c2/direkt-speicher-1223 @ 9abcf9925ac · un seul commit sur a1829afc77b (h96 en production)**
Cause : à chaque échange de lecture, l'ancienne vue passait à la nouvelle page comme objet vivant, donc chaque ancienne page restait en mémoire, avec celle d'avant. Correctif : une copie faite dans la nouvelle page (`seite/buehne-direkt.js`, `tausche`), déjà sur le bus. Fichiers livrés : `buehne-0dc94fc3.js` à la place de `buehne-48d7faec.js`, et son nom dans `direkt.html`. Rien d'autre.

| 21 changements, app montée, 1440, après ramassage | en production (a1829afc77b) | avec le correctif |
|---|---|---|
| mémoire, 1er → 21e | 168 → 318 Mo | 165 → 202 Mo |
| pages gardées | 4 → 26 | 4 → 4 |
| éléments gardés | 4830 → 32966 | 4832 → 4849 |

`pruefen-direkt.mjs` 121/121 (1440, avec et sans mouvement) et 70/70 (390) ; tests de la page et de l'hôte verts. Reste une petite hausse (environ 2 Mo par changement), cause non cherchée ; une journée entière n'est pas mesurée, ni un vrai téléphone.
**Les deux vagues (`wellen.js`) suivent dans un deuxième commit, pas encore prêt.**


PRÊT · hôte (`host/`, `einstieg/Direkt.jsx`) · c2/direkt-host-1223 @ 80bbf0bbca3 · pas de script d'origine, donc pas d'égalité : preuve dans l'app montée, verte à 1440 et 390 · première ouverture 18 à 23 s, ensuite 2 s · changement → page 12,7 à 18,6 s

Contient h96 @ 77d1bd000a4 entier (h95 et la page de 03:16 compris) et c2/direkt-einstieg-h95-1223 @ 3b688f1287d. Se fusionne dans h96 sans conflit.

## Pour ouvrir
1. Migrations avant l'app : `20261222188000_planspiel_kom_lesen`, `20261223110000_planspiel_fassung_ablegen`, et les autres de h96 (liste : C2-ROUGES-SUITE).
2. Clés AN : `planspiel:fassung_1223` et `planspiel:innen_modell_1222`. Sans la seconde, les maisons n'ont pas de modèle et la page dit que des données manquent.
3. Ma clé `planspiel:fassung_direkt_1223` et mon bouton n'existent plus : une seule entrée, l'onglet « Planspiel ».

## Branché
- Sonnette : `app_state_signal` (celle de l'app) et le canal `zwilling`, regroupés sur 2 s, puis `betroffen()`. Ce qui ne sonne pas est relu toutes les 5 minutes, tout toutes les 30 minutes et au retour du réseau.
- Dernière lecture : rangée dans `planspiel_fassung` (complète seulement, au plus toutes les 5 minutes, seulement par un profil qui voit les montants), montrée d'abord avec son heure.
- Vers la page : stand, puls, autopilote, passation (`dran`), parcours (`wege`), décisions (`d3.entschieden`), ce qui n'est pas lu. Montants retirés pour un profil sans droit (`fuerProfil`).
- Une pièce qui manque ne ferme plus la page (C4) ; il faut D1, D2 et `Z_kern`.
- Retour après « Frage an Josan » : la ville se rouvre. La barre « Kein Netz » de l'app reste visible, la page commence dessous (défaut 3 de K5).

## Mesuré (app entière, vrais Teile et Bauer, base inventée PGlite, page livrée dans public/, ce conteneur)
| | 1440 | 390 |
|---|---|---|
| ouverture sans lecture rangée | 18 à 21 s | 23 s |
| ouverture avec une lecture rangée par une autre session | pas mesuré | 2,1 s, puis « Direkt » après 18 à 20 s |
| rouvrir dans la même session | 1,8 à 2,7 s | 2,0 à 2,5 s |
| changement (Woche) → page | 13,4 à 18,4 s | 12,7 à 18,6 s |

- 40 sonneries = une lecture. Aucune table écrite directement par l'hôte. Administrator : 0 montant dans les données de la page.
- **Le but des 15 s n'est pas tenu à chaque passage** (tenu 4 fois sur 8). Les plus lents : `szenen` 3,8 à 6,2 s, `bau` 3 à 6,8 s, `einst_wirkung` 3 à 4,6 s, `profilstand` 2,3 à 3,1 s. Plus long arrêt de l'écran : 0,2 à 0,6 s.
- Tests UTC et Berlin : host 33/33, einstieg 6/6, fassung-1223 7/7, passage-und-seite 21/21, rechte 18/18, mz-1218 30/30, concept-reste 14/14, app-kopplung 22/22. Registres à jour.

## À savoir
- La conclusion d'avant était fausse sur un point : mon banc sonnait sur des tables que la base ne publie pas. Il ne sonne plus que par `app_state_signal`.
- `Z_kom` (« Vergleich von Plan und Ergebnis ») a manqué dans 2 ouvertures sur 8 (le même essai), dit comme non lu. Cause pas trouvée.
- eslint : une erreur `react-refresh/only-export-components` dans `einstieg/Direkt.jsx:14` (déjà dans le fichier de C2-CSS-RESSOURCEN).
- Des fonctions qui peuvent écrire (`zwilling_mein_zwilling_spiegeln`, `zwilling_vorwarnung_melden`…) sont appelées par l'app pendant que la page est ouverte.
- `einstieg/Direkt.jsx` : ma règle de réouverture (entrée d'historique) remplace la variable `WIEDER` ; d'après le code, sinon la ville se rouvrirait aussi en revenant par le menu.

## Pas prouvé
Vraie base et vrai temps réel de Supabase, données de taille réelle, vrai téléphone.

Rejouer : `node scripts/planspiel-fassung/host-bank.mjs --bauen <dist>` puis `--dist <dist> --karte <CLES.tsv> --breiten 1440,390 [--drole master] [--bilder <d>]`.
