# VERDICT — `chat/gruppen.js` : l'import rétabli, vu à l'écran sur le Profil

**M6.nav37 · 2026-11-16T01:31Z** — demande M4 via M6 (`591b`, point 2 de `104d`). CTRL a jugé `45420d7fb2` CONFORME (`q4fr`).

- Correctif : **`45420d7fb2`** contre sa base **`67876e88ce`**. Diff = `src/modules/chat/gruppen.js`, **1 ligne coupée en deux**.
- 4 bancs par arbre : Profil du Mitarbeiter, **375 et 1280**, clair et sombre. **Deux passes par arbre.**
- Build LOCAL par le harnais, clés `VITE_SUPABASE_*` factices. Rien posé, rien déployé, rien allumé, jamais l'app du staging ni de la prod.

## VERDICT

**CONFORME sur ce que j'ai pu voir — et je dis aussi ce que je n'ai pas vu.**

| geste demandé par M4 | état |
|---|---|
| ① le retour sur le Profil (Nachweise) | **VU, et il passe de cassé à bon** |
| ② la confirmation d'une Unterweisung | **NON ATTEINT en banc local** — raisons au point ④ |

## ① LE RETOUR SUR LE PROFIL : MESURÉ, SUR LES 4 BANCS

| | base `67876e88ce` | correctif `45420d7fb2` |
|---|---|---|
| état du bloc (`data-tn-stand`) | **`unlesbar`** | **absent → la liste est rendue** |
| texte « Zurzeit nicht abrufbar » | **oui** | non |
| lignes de Nachweis | **0** | **1** |
| hauteur du bloc à 1280 | 81,8 px | **113,4 px** (+31,6) |
| hauteur du bloc à 375 | 83,3 px | **133,7 px** (+50,4) |
| erreurs de console | 0 | 0 |
| requêtes sortantes | 0 | 0 |
| débordement de page (375 et 1280) | 0 | 0 |
| police, couleurs, cadre, affichage, marges | identiques | identiques |

La base **échoue** : `nachweise()` jette, l'écran bascule sur « Zurzeit nicht abrufbar ». Le correctif **aboutit** : la liste est rendue, avec sa ligne, et le bloc grandit d'exactement la hauteur de cette ligne. Rien d'autre ne bouge — ni la police, ni les couleurs, ni le cadre, et à 375 la page ne déborde toujours pas.

Vignettes **recadrées sur le seul bloc Nachweise**, dans `vignettes/` : 4 par arbre. Elles ne portent aucun nom de personne — la RPC ne rend que le groupe, le texte et les dates.

## ② LES TROIS TERMES, TOUS NULS DU CÔTÉ BRUIT

| comparaison | écarts |
|---|---|
| bruit de la base : passe 1 contre passe 2 | **0** sur 4 bancs |
| bruit du correctif : passe 1 contre passe 2 | **0** sur 4 bancs |
| base contre correctif, passe 1 | les écarts du tableau ci-dessus |
| base contre correctif, passe 2 | **les mêmes, à l'identique** |

## ③ POURQUOI « 0 ERREUR CONSOLE » N'AURAIT PAS SUFFI — À LIRE

Les **deux** arbres donnent **0 erreur de console**, le cassé comme le corrigé. `ProfilTeamNachweise` appelle `…then(ok, ko)` : l'erreur de liaison est **attrapée**, jamais imprimée, et l'écran bascule en silence sur « Zurzeit nicht abrufbar ».

**Si je m'étais tenu au critère tel qu'il est écrit, j'aurais rendu « 0 erreur console, conforme » sur l'arbre CASSÉ.** Ce qui dit la vérité, c'est l'attribut que l'écran pose lui-même, `data-tn-stand`. Je le signale pour la suite du balayage « code avalé par `//` » (`omwn` ③) : ce défaut-là se voit à l'état de l'écran, pas au journal.

## ④ CE QUE JE N'AI PAS ATTEINT, ET POURQUOI

La confirmation d'une Unterweisung. Trois portes, trois fermetures :

1. **Disposition, vue `showroom`** : `[data-anker="team.gruppen"]` n'y est jamais monté — cette ancre appartient à `TeamGruppen.jsx`, que la Disposition n'utilise pas.
2. **`KommTeam`** : les groupes y deviennent des **lignes de conversation** bâties par `kommGruppen` (l.609) ; elles ne portent pas d'ancre par groupe, et le bouton `team.gruppe.bestaetigen` (l.295) n'apparaît qu'une fois la conversation ouverte.
3. **Coque MA, écran Team (palette B1)** : la liste lit `gruppenServer.meine()` **hors monde palette seulement** (`maTeamB1/teamLeser.js` l.37, `ohnePalette`) ; le banc local est en palette, d'où `ma-team-b1.fil-leer` malgré mon semis.

**Je ne dis pas que ce geste est cassé, ni qu'il va bien : je ne l'ai pas vu.** Ce que je peux dire : `nachweise()` (l.117) et `bestaetigen()` (l.116) tirent `geteiltLesen` et `geteiltSchreiben` de **la même ligne d'import**, celle qu'avalait le `//`. Le point ① prouve donc que la ligne est rétablie et que ses liaisons existent à l'exécution — il ne prouve pas le geste ②. À M4 de décider si ① suffit, ou s'il faut un banc qui ouvre la conversation du groupe dans la Disposition.

## ⑤ LE SEMIS, ET CE QU'IL M'A APPRIS

Le monde local n'a aucun groupe d'équipe, et `TeamGruppen` fait `return null` sans groupe : un écran vide y est **correct**. J'ai donc semé **en local seulement** (accord M6) un groupe `unterweisung`, le MA dedans, un message à confirmer, et sa confirmation — parce que `team_gruppen_meine_nachweise()` lit `team_gruppen_bestaetigungen` : le Profil montre ce que le MA **a déjà confirmé**, pas ce qui lui reste à faire. Noms du groupe et du texte techniques, aucun nom de personne (E78).

Trois de mes propres chemins étaient faux au départ, et c'est ce qui m'a pris le plus de temps : `ma-tab-profil` **n'ouvre pas le Profil** (`MaNav.jsx` l.38 : `kopfMenuOeffnen()` est tenté d'abord et gagne sur grand écran ; au téléphone l'onglet n'existe plus) — il faut `ma-kopf-menu` puis l'avatar de `ma-kopf-gesten`, chemin que mon propre harnais emprunte déjà ailleurs ; et la barre `.seg2` que je visais n'existe plus sur l'écran Team du MA.

## FICHIERS

- `mesures/base-contre-correctif.txt`, `mesures/passe2-base-contre-correctif.txt` — les 4 bancs, grandeur par grandeur, aux deux passes.
- `mesures/bruit-base.txt`, `mesures/bruit-correctif.txt` — les deux termes de bruit, nuls.
- `mesures/ce-que-je-n-ai-pas-atteint.txt` — le geste ②, les trois portes, ce que je ne prétends pas.
- `mesures/pourquoi-la-console-ne-suffisait-pas.txt` — pourquoi le critère console est aveugle ici.
- `vignettes/` — 4 vignettes par arbre, recadrées sur le seul bloc Nachweise, sans aucun nom.
