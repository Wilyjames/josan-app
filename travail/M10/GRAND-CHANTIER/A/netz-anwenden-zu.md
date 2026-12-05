# Lot 32 — la voie directe `netz_steuerung_anwenden` fermée aux conditions de fin hors catalogue (M40-NZ)
Branche `m10/netz-anwenden-zu-1205` @78d84ac5f7, partie de la prod **afd5b1e51c**. Auteur M40-NZ. Deux commits (f52e80c8a4 le lot ;
78d84ac5f7 le banc rendu juste aussi après la fusion avec l'int6). Rien n'est posé.
Source : réponse 32 de M3 (inbox/M10/20261205T015750Z-M3-reponses-30-32.md), Q32 (A9) ; D63, D64, D69 de M40.

## Le défaut
T8 (20261204201000, int6, clé `zwilling:schritt_steuerung_1204`) ferme la condition de fin d'une étape aux 21 conditions du catalogue ;
la voie directe existante `netz_steuerung_anwenden` (corps en vigueur : 20261201003700) accepte encore un `werte.schritt_ende` libre.
Banc ⓪ : avant le lot, clé AN, une condition libre passe.

## La fermeture (20261205100800, clé de T8, AUS)
- Sous `zwilling:schritt_steuerung_1204` **AN** : toute entrée de `p_werte.schritt_ende` **neuve ou changée** par rapport au
  `schritt_ende` en vigueur doit valoir exactement `{ quelle: <catalogue de ce pas>, wenn: "da" }` ; sinon **22023**, le texte de T8
  (« Endbedingung nicht im Katalog für diesen Schritt — nur die Bedingungen des Katalogs », detail `nicht_im_katalog`), avant toute écriture.
  **Retirer une entrée reste permis ; une entrée ancienne inchangée ne bloque rien** (D69 (1)).
- **Aucune copie du catalogue** (D69 (2)) : lu dans `netz_schritt_steuerung_ende_katalog()` de T8 si elle existe (`to_regprocedure`, appel
  par `EXECUTE` : un appel statique à une fonction absente échouerait à l'analyse) ; absente = catalogue vide = toute condition neuve
  refusée (côté fermé). Ordre de pose : 32 avant l'int6 ; la clé ne s'allume qu'après T8.
- **Périmètre : `netz_steuerung_anwenden` seulement** (D69 (3)). `netz_steuerung_zurueck` et `netz_echt_fortsetzen` remettent un instantané
  déjà vécu (aucune saisie libre neuve) : **hors lot**.
- 22023 (cohérent avec D68) : le client montre le message du serveur tel quel.
- **AUS** : le corps de 20261201003700 **à l'octet** (seuls le bloc « lot 32 » et sa variable `v_kat` s'ajoutent ; banc ③).
- **Aucune fonction neuve** (la clé est lue en ligne : pas de doublon avec les fonctions de T8). Aucune table, aucune donnée, aucun calcul de paie, aucun DELETE.
- Le chemin de T8 (`netz_schritt_steuerung_ende` → `netz_steuerung_anwenden`) ne passe que des entrées du catalogue : vert (voir contrôle anticipé).
- Inverse `supabase/rollback/20261205100800_netz_steuerung_anwenden_zu_inverse.sql` (forme D43) : 55000 sous la clé ; sinon le corps de
  003700 à l'octet, droits réémis ; rejouable. Le corps porte la marque « -- lot 32 (netz-anwenden-zu, 20261205100800) ».
- Numéro 20261205100800 : minute 08 (%15 = 8).

## Banc `src/lib/zwilling/__tests__/netz-anwenden-zu-1205-pglite.test.js` (11 tests)
- ⓪ avant le lot, clé AN : une condition libre passe ;
- ① **sans la fonction de T8** : condition neuve refusée (même celle qui serait au catalogue, et une entrée CHANGÉE), **retrait permis**,
  **entrée inchangée permise** (un autre réglage passe, avec et sans schritt_ende) ;
- ② **avec une fonction catalogue factice de même signature** : l'entrée du catalogue passe ; libre, condition d'un autre pas, pas hors
  catalogue, « weg » : refusées ;
- ③ **AUS** : la condition libre passe comme avant ; corps = 003700 à l'octet + le bloc ;
- ④ seule `netz_steuerung_anwenden` change, droits identiques, aucune copie du catalogue ; ⑤ inverse.
Les décors ① et ② mettent de côté la fonction de T8 si elle existe (renommée le temps du décor) : le banc juge la même chose en prod et après l'int6.
**Rouge avant / vert après** : bloc retiré → **3 rouges** (①, ②, ③ corps) ; avec → **11/11 en UTC et en Berlin**.

## Listes voisines (ajouts)
- `vertretung-pglite` NACH : + 20261205100800 (trié).
- ETAT-CIBLE.json / .md : ligne `zwilling:schritt_steuerung_1204` à AUS (le banc t12 l'exige : la migration lit la clé) ; fiche `docs/schalter/netz-anwenden-zu-1205.md`.
- Manifeste : rien à ajouter (aucune fonction neuve ; 0 écart).

## Contrôle anticipé contre l'int6 @155f393566 (D69 ; local, rien commité dans l'int6)
- `git merge-tree` 78d84ac5f7 × 155f393566 : **3 conflits de listes** — `ETAT-CIBLE.json`, `ETAT-CIBLE.md`, `vertretung-pglite` (NACH).
  Résolution à faire à la fusion : unions ; dans ETAT-CIBLE.json **une seule ligne** pour `zwilling:schritt_steuerung_1204` — celle de T8,
  complétée d'une phrase sur le lot 32 (sinon t12 rougit : deux lignes pour une clé).
- Sur ce monde fusionné (résolu ainsi, à blanc), **11 fichiers, 130/130 en UTC et en Berlin** : netz-schritt-steuerung-1204 (T8, dont
  netz_schritt_steuerung_ende et ① « aucune fonction existante redéfinie »), schritt-steuerung-1204 et -aus, les bancs int6 « aucune
  fonction existante » (t11, verteilung, signal-regler, stufe3-vorschlag), netz-anwenden-zu-1205, t12, vertretung, a16c-ordre-de-pose.
  **Aucun rouge.** (Avant la retouche 78d84ac5f7, seul mon banc rougissait dans ce monde, parce qu'il supposait T8 absente.)

## Bancs (`--maxWorkers=1`, flock), UTC ET Berlin, sur 78d84ac5f7
| banc | UTC | Berlin |
|---|---|---|
| netz-anwenden-zu-1205 (neuf) | 11/11 | 11/11 |
| bancs netz_steuerung (zurueck / anwenden), t12, vertretung, 31 scanners du dossier des migrations — 48 fichiers | 458/458 | 458/458 |
| db-manifest vergleich | 0 écart | 0 écart |
| build (adresses factices) | 140, MAX_ASSETS 140 | — |
| eslint (fichiers du lot) | 0 | — |

## Clés à allumer après la pose
1. **Après la pose de T8 (int6)** et le GO de M3 : `read_from["zwilling:schritt_steuerung_1204"] = "an"` — c'est aussi la clé de T8 :
   l'allumer ouvre T8 ET ferme la voie directe, d'un même geste. Avant T8, la laisser AUS (allumée seule, elle refuserait toute condition de fin neuve).
Aucune donnée manquante.

## Build : contrôle D70
Les builds de ce lot fixaient **les 4** variables de la session (`VITE_SUPABASE_URL_PRODUKTION`, `_KEY_PRODUKTION`, `_URL_STAGING`, `_KEY_STAGING`) à des valeurs factices (`http://127.0.0.1:9`, `sb_publishable_banc_ohne_prod`), et retiraient `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY` (`env -u`). Vérifié après coup, sans afficher les valeurs : **0 fichier de dist/ ne contient un domaine réel ni une clé réelle** ; `distPruefen` rend 0. Rien de dist/ n'est commité. Pas de build à refaire.

## Fusion du lot 29 en prod (0c3bbd76e0)
- **0c3bbd76e0** : merge de m10/netz-zurueck-garde-1205 @4291a90c71 (lot 29, posé en prod à 08:11:58Z, 20261205100700 incluse) sur 78d84ac5f7.
  Trois conflits de listes, union, prod d'abord : ETAT-CIBLE.json (ligne netz:zurueck_garde_1205, puis zwilling:schritt_steuerung_1204 ; une ligne par clé),
  ETAT-CIBLE.md (idem), vertretung NACH (… 100700, 100800). Manifeste : sans conflit (version du lot 29). **Tête du lot 32 : 0c3bbd76e0** (GO R17).
- Bancs sur 0c3bbd76e0 : netz-anwenden-zu-1205, netz-zurueck-garde-1205, t12-etat-cible, vertretung, netz-echt-alles — **93/93 en UTC et en Berlin** ; manifeste **0 écart ×2**.
