# P47b — `schale:qcm_p1_schirm` · captures AVANT / APRÈS

M6.nav37 · 17.11.2026 · courses 04:3xZ – 04:4xZ
Arbre : `/home/user/wt/p47b` sur `61db0cc4ac` (branche `m3/t44-41-p47b-1116`).
Build LOCAL, serveur LOCAL. Rien n'a été posé, déployé ni allumé nulle part ;
ni l'app du staging ni celle de la prod n'ont été ouvertes ; aucune clé
`VITE_SUPABASE_*` réelle n'entre dans ce build (bouchons FAKE / 127.0.0.1:9).
Profil : `einsatzleiter` (l'Exploitation, celle que vise la décision F15).

## LES DEUX LIGNES

1. Clé : **`schale:qcm_p1_schirm`** (une seule clé pour les 4 gestes écran du QCM P1).
2. Ce qui change : **la clé n'change PAS l'écran d'arrivée par elle-même.** Elle
   ajoute dans *Mein Konto* la case « Direkt auf den Wochenplan starten »,
   **éteinte par défaut** ; l'arrivée ne devient le Wochenplan que si
   l'utilisateur coche cette case lui-même.

## Les deux cartes

| moitié | fichier | md5 | clés |
|---|---|---|---|
| AVANT | `carte-aus-prod-829.json` | `5cfa759c6af9` | 829 — la carte prod du jour (hf/1116), la clé absente |
| APRÈS | `carte-ein-p47b-830.json` | `01fb2c85b67f` | 830 = les 829 + `schale:qcm_p1_schirm=an` |

Garde du harnais à chaque course : `neuves=1 valeursChangees=0 clesPerdues=0`.
**Une seule clé neuve, aucune valeur existante touchée.**

## Mesure (lue AVANT de regarder une image)

| | AVANT (AUS) | APRÈS (AN) |
|---|---|---|
| écran d'arrivée — vue | `lage` | `lage` |
| écran d'arrivée — éléments | 325 | 325 |
| Mein Konto — la case | **absente** | **présente, NON cochée** |
| Mein Konto — éléments | 132 | 134 |
| arrivée après avoir coché — vue | `lage` (rien à cocher) | **`plan`** |
| arrivée après avoir coché — éléments | 325 | **590** (648 en 400) |

Identique en 1400 clair, 400 téléphone et 1400 sombre.

La troisième ligne porte la preuve : sous AUS, **le même geste est joué** et
l'arrivée reste la Lage, puisqu'il n'y a pas de case ; sous AN, la case cochée
et enregistrée, l'arrivée devient le Wochenplan. Ce n'est donc pas le geste qui
déplace l'écran, c'est la clé qui ouvre le geste.

## Pourquoi l'arrivée AVANT/APRÈS est identique, prouvé et non supposé

Les `texteMd5` de l'écran d'arrivée diffèrent d'une capture à l'autre. Ce n'est
PAS la clé : sur quatre courses, dans les deux ordres (`aus-ein` et `ein-aus`),
les quatre md5 d'arrivée sont **tous différents et aucun ne se répète** pour une
même moitié. L'écran Lage porte une horloge vivante (« Aktualisiert hh:mm »,
`[data-anker="start.stand"]`, `Lage.jsx:417`), et deux moitiés ne tournent pas à
la même seconde. **L'horloge est laissée NETTE sur les images**, justement pour
que cela se vérifie.

À l'inverse, les `texteMd5` de *Mein Konto* se répètent EXACTEMENT d'une course
et d'un ordre à l'autre : AUS `43b68ecb536d`, AN `169bc0ed0350`. Là, l'écart suit
la clé.

## Ce que la source dit, et qui a été vérifié à l'écran

- `src/modules/schale/qcmP1Schirm.js` — la clé, et quatre gestes sous elle :
  PK.1 (liste des remplaçants au Plan), W1K.3 (présence lue même si l'écriture
  est refusée), **F15 (l'arrivée au Plan, en option dans le profil)**, PK.2
  (durée de conservation dans la post).
- `src/modules/schale/startWahl.js` — `startAnsichtMitWahl` ne rend le Plan que
  si la clé est allumée ET que le profil porte `startPlan === true` ET que le
  **menu vivant** (`ansichtenVon`, role_permissions) contient « plan ». Sans
  choix, elle rend exactement `startAnsicht(drole)`.
- `src/legacy/App.jsx:17999` — la case `data-testid="konto-start-plan"`, rendue
  seulement si `qcmP1SchirmAn() && startPlanMoeglich(drole)`.

## Une fausse piste, écartée par la mesure (et non livrée comme défaut)

Un premier essai du geste a donné : case cochée, « Speichern », rechargement —
et la case **revenait non cochée**. J'ai failli le remonter comme un défaut de la
fonction annoncée au propriétaire. Avant de l'écrire, trois contrôles :

1. mon clic coche-t-il réellement ? → `cocheCochee: true` après le clic, et un
   seul `button.btn-prim` à l'écran, qui est bien « Speichern ». Mon geste est bon.
2. l'écriture du profil marche-t-elle dans ce monde ? → un jeton neutre posé dans
   le champ *Name* survit à l'enregistrement et au rechargement. Elle marche.
3. les deux ensemble ? → **nom tenu ET case tenue** (`nomTenu: true`,
   `cocheTenue: true`).

Conclusion : **aucun défaut.** Avec un champ *Name* vide, l'enregistrement ne
prend pas, et c'est cela seul qui faisait « perdre » la coche. Le banc des
captures remplit donc le nom avant de cocher.

## Masques E78

- Écran d'arrivée (Lage) : `[data-anker="start.gruss"]` — le prénom du titre
  « Guten Morgen, … ». 1 nœud. L'horloge reste nette (voir plus haut).
- Mein Konto : `.rf-verwaltung-konto-feld input` (nom, téléphone, anniversaire),
  `.rf-verwaltung-konto-rolle + span` (l'adresse du compte),
  `.rf-verwaltung-konto-foto > :first-child` (l'initiale de l'avatar). 5 nœuds.
- Écran d'arrivée APRÈS la coche (Wochenplan) : **masque à 0 nœud — ce n'est pas
  un échec.** Cet écran n'a pas de titre de salutation. Je l'ai ouvert : il ne
  montre aucun prénom, seulement des compteurs, des noms de chantiers et des
  libellés. Les captures sont à la taille de la fenêtre, pas en page entière.
- Le jeton `ZZ-01` visible dans la trace des pas des mesures n'est **pas un
  prénom** : c'est la valeur neutre posée dans le champ *Name* pour que
  l'enregistrement prenne. Aucun identifiant de personne n'est dans les mesures.

## Fichiers

15 images (1400 clair AVANT+APRÈS, 400 téléphone AVANT+APRÈS, 1400 sombre APRÈS),
3 mesures, les 2 cartes, l'instrument `rendu-38-v6.mjs`.

J'ai ouvert les captures avant d'écrire ce registre.
