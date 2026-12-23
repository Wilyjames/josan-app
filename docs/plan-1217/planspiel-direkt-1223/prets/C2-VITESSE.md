# C2-VITESSE (ligne 2) : l'hôte, le Planspiel en direct dans l'app

**PRÊT pour h96c · deux vagues (`direkt/wellen.js`) · c2/direkt-host-1223 @ 4f80746ef43 · posé sur c8df5beecde**
Un changement de l'app se voit en moins de 5 s : 40 passages sur 40, le pire à 4,8 s. Le reste suit ; d'ici là il garde l'ancienne valeur et dit « wird nachgerechnet ».

| Pire de 4 passages, du geste à l'écran | avant (95cbba9b7a7) 1440 / 390 | vague 1, 1440 / 390 | page complète, 1440 / 390 |
|---|---|---|---|
| Absage | 8,2 / 7,8 s | 3,9 / 4,0 s | 15,6 / 15,4 s |
| Schicht | 9,3 / 8,4 s | 4,3 / 4,2 s | 21,4 / 20,9 s |
| Fahrzeug | 8,1 / 6,4 s | 2,9 / 3,3 s | 14,7 / 14,8 s |
| Abwesenheit | 14,8 / 13,5 s | 4,8 / 4,8 s | 22,6 / 25,1 s |
| Freigabe | 11,9 / 12,6 s | 4,1 / 3,6 s | 25,5 / 26,8 s |

Série faite sur 46a6c60f61f (base 95cbba9b7a7) ; après la fusion de h96c, un seul passage à 390 : 2,6 à 3,8 s. Changement pendant une vague en cours (1440) : 4,3 s au pire.
- **La page complète arrive parfois plus tard qu'avant** (Schicht à 390 : 20,9 s au lieu de 8,4 s) : la vague passe devant, et avec plusieurs absences les moteurs cherchent longtemps.
- Vague 1 : plan, cas, sept gares, maisons touchées, personnes et chantiers touchés. Si la recherche du meilleur plan a pris plus de 250 ms la dernière fois, elle passe en vague 2 et « Fälle » est annoncé. Une source tombée, ou un Teil en échec : la vague ne montre rien, le passage entier le dit.
- **État final contre lecture entière** : pas identique. Restent des faits écrits par l'app entre-temps (signaux, journal, ordres) et des valeurs qui suivent l'horloge. La production sans ce lot montre le même genre d'écarts.
- Ouverture (C2-PLAN-BILD) : sa première moitié ne sert jamais de base à une vague.
- Tests : planspielFassung 918/918 (UTC), avec le noyau v2 971/971 (Berlin) ; banc de l'hôte vert à 390 et 1440, et avec l'Administrator à 1440 ; `pruefen-direkt.mjs` 121/121 à 1440 avant la fusion de h96c, pas rejoué depuis ni à 390.
- **Hôte et page vont ensemble** : page rebâtie depuis `seite/` (`direkt-kern.js`, `teile/e1-direkt.js`, `stil-direkt.css` changés). Touchés aussi : `v2/kern/zeit.js` et `verdikt.js`, un résultat déjà calculé est gardé, mêmes valeurs.
- Pas mesuré : vraie base, vrai temps réel, vrai téléphone.

Rejouer : `scripts/planspiel-fassung/wellen.mjs --breite 390 --mal 4 [--mitten] [--gleich] [--speicher] [--teile]`.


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

## 23.12.2026 — Vitesse de toute l'app (branche `c2/app-tempo-1223` @ 812a65bc755, base h96c c8df5beecde)

| Commit | Clé | Ce que ça fait |
|---|---|---|
| 812a65bc755 | aucune | `weekEinsaetze` lit la confirmation d'une personne une fois par semaine (`torBestaetigt` 685 → 314 ms sur 30 s) |
| 56355b2b59c, ae73dfe7423 | `perf:app_tempo_1223` | Lage V2, Tafel, Einsatzleitung, « Josan : … », signaux de Mein Zwilling : le calcul de la semaine au Worker, plus pendant le dessin |
| 369a9c35b75 | aucune | Vorausblick calculé une fois par passage au lieu de deux |
| bb55f57b5f1 | aucune (répare `perf:lauf_worker_1218`) | le Worker recevait deux fonctions, l'envoi échouait à chaque fois : tout se calculait sur le fil principal |
| dc51e6f0a2f | aucune | une conf relue au même contenu ne vide plus le calcul des semaines |
| ee3a2d612c8, 7f6b81798ba | `VITE_PERF_CSS_ENTFALTEN_1223` (build) + `perf:app_tempo_1223` | un ajout dans la page ne refait plus le style de tout |
| 5a1975bf6b8, a62598f8721, d940f75bfc3 | `perf:app_tempo_1223` | les chiffres de la Lage d'abord, le reste après |

Banc : `scripts/c2-vitesse/start-telefon.mjs`, 360×780, processeur ×4, monde inventé. La machine du banc varie de ±1 s d'un passage à l'autre.

| Phase | Mesure au dernier état, clés AN | But |
|---|---|---|
| (a) app visible | 2,9 à 4,6 s | 4 s |
| (b) Lage avec chiffres | 7 à 11 s (le matin, clés AUS : 18 s) | 6 s, pas atteint |
| (c) après les chiffres | le plus long blocage 0,4 à 0,8 s (avant : 0,7 à 1,3 s) | 0,2 s, pas atteint |

Reste connu : le tic de chaque minute redessine toute la Lage (0,7 à 0,8 s) ; menu de la Disposition avant les chiffres (≈ 1 s en tout, dans App.jsx) ;
trois `plan_wochen_lesen` identiques partent ensemble juste après les chiffres ; le Vorausblick encore d'un seul bloc (≈ 0,3 à 0,5 s).
Essayé et retiré : compteurs du menu après les chiffres (−0,6 s avant, +1,5 s après).
Style avec la clé CSS : 0 différence, comptes Geschäftsführung et Mitarbeiter ; la page Tagesbericht n'a pas été ouverte. Suite entière et tests navigateur non lancés.
