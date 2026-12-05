# Essai de fusion M40-RV — prod 8de73ed3ef dans m9/audit-netz-1205 @9be684df3f (05.12, 15:06Z)

Mission de M3 (15:00Z). Je fais l'essai seule ; je n'ai écrit ni le lot M9 ni les trains. RC relit le lot M9 en parallèle.
- Je ne pousse aucune branche de code. La fusion reste locale, dans un worktree jetable.
- Je n'ai rien posé, et je n'ai touché ni main ni la prod.

## Fusion locale : **c42d1bb9e2** (non poussée)
- Parents : 9be684df3f (M9) et 8de73ed3ef (prod train23, front). Commande : `git merge --no-ff 8de73ed3ef`. Aucun rebase.
- Base commune : 2a6dfe85c4. La prod du journal est le front 8de73ed3ef, dont la base contient en plus 100930, 100940, 101100 et 102200.

## 1. Conflits : 2, tous deux lauf4, résolus par le générateur (D61)
| fichier | nature | résolution |
|---|---|---|
| docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json | contenu (registre généré) | point de départ = version de la prod (`checkout --theirs`), puis **régénération** par `TZ=Europe/Berlin node scripts/v10/lauf4/liens.mjs` |
| docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json | contenu (table générée) | idem, puis `liens.mjs --plan` ; ensuite `leser-anker-poser.mjs` (ANKER-APP-A-POSER.md inchangé) |

- Aucune fusion à la main de ces deux fichiers. Après régénération : JSON valides, aucun marqueur.
- Écart avec la prod : seulement des décalages de lignes dus au lot M9 (NetzCockpit l.110→118 et 68→69, NetzRegelTest 48→49, NetzPauseFragtKarte 37→38, un `zeile` 69→70) et les dates `erzeugtAm`.
- `docs/schalter/ETAT-CIBLE.md` : fusion automatique, sans conflit. C'est une union au sens de D59 : l'ajout de M9 (+1 l.) et ceux de la prod sont tous présents.
- Aucun autre conflit. En particulier, aucun registre JSON n'a demandé d'union à la main.

## 2. Preuve 137 B : recouvrement
Ensembles comparés :
- **M9** : 2a6dfe85c4..9be684df3f, 27 fichiers ;
- **prod** : 2a6dfe85c4..8de73ed3ef, 61 fichiers (train22, train23 avec 100930/100940) ;
- **lot Admin** : 2a6dfe85c4..9544f12474, 10 fichiers (migration 20261205102200 posée seule ; front non touché, comme le 29-bis).

Fichiers communs :
- M9 ∩ prod : `LIENS-LAUF-4.json`, `LIENS-PLAN.json` (régénérés, voir §1) et `docs/schalter/ETAT-CIBLE.md` (union automatique).
- M9 ∩ lot Admin : `docs/schalter/ETAT-CIBLE.md` seul. **Attention** : quand les fichiers du lot Admin entreront au front par un train, ce fichier sera à refusionner par union (D59).
- Aucun autre fichier commun.
- Côté CSS, M9 touche `styles/refonte/{index,primaerKnopf,tagesberichtNetz}.js` ; la prod touche `qualitaet/assistentModul/modulPremium/projektFormat`. Aucun fichier commun.

Fonctions SQL :
- **M9 n'a aucune migration ni aucun fichier SQL.**
- Fonctions créées ou redéfinies par la prod et le lot Admin : `_mat_miete_soll`, `fuhrpark_fristen_ticken` (100930/100940), `netz_steuerung_zurueck` (101100), `tagesbericht_dialog_gf` et `zwilling_admin_voll_an` (102200).
- Aucun de ces noms n'apparaît dans les lignes changées par M9.
- Seul voisinage : `NetzCockpit.jsx` (fichier de M9) appelle déjà `steuerungRepo.zurueck` (l.230), dont la garde 29-bis est en prod. M9 ne change ni cet appel ni la lecture du code 55000 (l.234). La garde 29-bis refuse en 22023 (3 cas) et en 55000 (1 cas), comme avant.

Clés : M9 n'en ajoute aucune.

## 3. Bancs sur c42d1bb9e2
- Liste : **360 fichiers**. Ce sont les bancs du lot M9 (m9-audit-netz-1205, m9-netz-emoji-1205) et tous les bancs `src/modules/tagesbericht/**`, `src/lib/zwilling/**` et ceux dont le chemin contient netz ou zwilling. Cela fait 22 bancs navigateur et 116 PGlite.
- Méthode : un fichier à la fois, `flock` sur un verrou unique, `--maxWorkers=1`, d'abord en UTC, puis en TZ=Europe/Berlin.
- Puis `kontrollen --pruefen`, `db-manifest vergleich`, et le build avec les VITE_SUPABASE_* factices.
- Résultats : voir la section 3 bis.

## 3 bis. Résultats (16:51Z)
- Build factice : 140 assets, distPruefen 0, aucun hôte réel dans dist/.
- **UTC : 360/360 verts**, aucun rouge. `kontrollen --pruefen` rc=0, `db-manifest vergleich` 0 écart.
- **Berlin : 4 fichiers verts, puis arrêt volontaire à 16:51Z.** M3 m'a écrit à 16:50Z que le train24 (front 4673c252db, qui contient c42d1bb9e2) est en prod depuis 16:41Z, et que ces bancs ne bloquent plus rien. Le passage à Berlin n'a donc pas été fait en entier.
- Aucun rouge à rejouer, ni sur la tête ni sur 8de73ed3ef.
- La branche m40/m9-fusion-8de73ed3ef = c42d1bb9e2 n'a reçu aucun autre commit.
