# Lot T6a-bis — une seule vérité pour les seuils de rappel (M40-T6AB, 04.12)

Décisions M10 n° 63, 99 et 47. Branche **`m10/a-t6a-bis-1204` @9c716d9f43**, partie de `m10/a-integration-6-1204` @d79c49f6e2.
Commits `M40-T6AB <m40@bus>`, sans attribution, merge seulement, pas de PR. Livré **AUS**.

## Résultat de la décision 63 : une voie qui laisse les quatre gardes vertes (aucune analyse de repli nécessaire)
Le gardien du navigateur lit les MÊMES seuils réglés et la MÊME priorité que les gardiens serveur de 201960, sous la clé de
T6a (`zwilling:signal_regler_1204`, lue dans `read_from` comme au serveur).
- **Les seuils sont lus dans la lecture du parc** (`fuhrparkRepository.uebersicht` → `reglerSeuils.mitSeuils`) : `fp.geladen`
  ne passe vrai qu'une fois les seuils connus, donc FuhrparkWaechter ne sonne jamais avant de les avoir, sans rien changer à
  son tableau de dépendances. Toutes les lectures de `["fuhrpark","uebersicht"]` (7 `queryFn` dans l'app) passent par là :
  pas de course.
- **Jours** : `tuevGlocke.js#tuevGlockeStufen` et `fuehrerscheinWaechter.js` posent les paliers selon les seuils réglés, la
  règle de `_fz_tuev_soll` / `_fz_tuev60_soll` / `_fz_fs_soll` / `_fz_fs60_soll` mot pour mot. Les libellés 60 / 30 / 7 restent
  dans les ids, le jour J du TÜV garde son palier 0, et J et « abgelaufen » restent kritisch.
- **Priorité réglée et texte du palier 1 (décision 62)** : `reglerLot`, sur la ligne d'envoi de FuhrparkWaechter. Le permis
  passe par `fuehrerscheinMeldungen`, un module libre.
- **FuhrparkWaechter.jsx garde sa forme** : 107 lignes, tableau de dépendances, montage, et tous les textes épinglés à
  l'octet. Seules 2 lignes changent de contenu :
  - ligne 14 : un import ;
  - ligne 94 : `{ const r = reglerLot(lot); if (r !== lot) lot.splice(…) }` en tête de ligne. « `await
    notificationsRepository.sendeAlle(lot)` » reste à l'octet (épinglage S137-3).
- **Gardes de forme vertes** : k3-fuhrpark-mittel-09, ba05-tagestakt, vorrat-ruhe ④, fz02-fristen-glocken.
- **Épinglages de texte verts** : n344 et n313 (ligne de priorité), agenten-r12, S136/S137, qcm-los-f1, signal-einmal.

## Décision 47 : le retour de matériel lu côté serveur (lecture seule)
Une seule vérité : je n'écris aucune règle neuve.
- `_mat_rg_positionen` = le corps en vigueur de `_mat_rg_soll` (20261130196300), **à l'octet** jusqu'à « `continue when not
  ueber;` » exclue (extraction par script), plus des lignes « -- lot T6a-bis » qui rendent la position. Banc de parité :
  l'ensemble échu = celui de `_mat_rg_soll`, à 6 instants (bord du 7e jour, Einsatz fini, chantier supprimé, Prüfung).
- `netz_signal_regler_material_lage()` :
  - accès : Leitung seule, sous la **clé neuve `netz:material_lage_1204`** (AUS = 55000) et sous la clé T6a ;
  - réponse, par position dehors, des **nombres seulement** : jours au sens du radar (`_mat_aelter`), « Einsatz beendet »,
    jours depuis la suppression du chantier, « fällig » ;
  - lecture tombée = `{gelesen: false}`, jamais « 0 cas ».
- **Le signal reste verrouillé** dans le catalogue de T6a : aucun gardien ne lit encore un seuil de retour réglé (voir Q2).

## Migrations et inverses (plage 202200–202290, minute 22 : %15 = 7 ; numéros libres sur tous les origin/m10/* et m3/*)
1. `20261204202210_netz_signal_regler_waechter_tage.sql`.
   - Contenu : `netz_signal_regler_waechter_tage()`, authenticated. 42501 sans compte. Sous AUS : null. Sous AN : 3 seuils et
     3 priorités par signal ; null si le réglage n'a pas 3 seuils (la règle d'hier, comme au serveur).
   - Inverse : `supabase/rollback/20261204202210_…_inverse.sql`. 55000 sous la clé ; retire la fonction.
2. `20261204202220_netz_material_rueckgabe_lage.sql`.
   - Contenu : `_mat_rg_positionen` (personne ne l'exécute), `netz_material_lage_an()`, `netz_signal_regler_material_lage()`.
   - Inverse : `supabase/rollback/20261204202220_…_inverse.sql`. 55000 sous la clé ; retire les 3 fonctions.

Aucune table, aucune colonne, 0 DELETE, aucune fonction existante redéfinie, aucune paie lue, aucune cloche écrite.

## Ce qui permet d'allumer la clé de T6a (décision 99)
**Pose** (staging → prod), dans cet ordre : 20261204200700 (T6a) → 201960 → **202210** → 202220.
**Front** : T6a + T6a-bis.
**Allumage** : `zwilling:signal_regler_1204` = an. Les gardiens serveur et le gardien du navigateur passent ensemble sous les
mêmes seuils.
**Option** : `netz:material_lage_1204` = an (lecture du retour de matériel pour la Steuerung).
**Contrôle** : `netz_signal_regler_waechter_tage()` rend les deux signaux ; une cloche TÜV du navigateur et la même du
serveur ont le même id, la même classe de priorité et le même texte.

Fiche : `docs/schalter/zwilling-signal-regler-t6abis-1204.md` (+ section dans la fiche T6a). ETAT-CIBLE.md / .json : entrée
neuve `netz:material_lage_1204`, et complément de `zwilling:signal_regler_1204`. Manifeste : `ausstehend` 202210 et 202220.

## Bancs (UTC ET Europe/Berlin, `--maxWorkers=1`, lourds sous `flock`)
| Banc | UTC | Berlin |
|---|---|---|
| AUS md5 du gardien du navigateur, pris sur d79c49f6e2 AVANT (TÜV, permis, paliers ; 5 formes d'AUS, 0 appel) + AN standards = hier + réglage → change | 4/4 | 4/4 |
| PGlite seuils : ① lecteur (droits, 42501, AUS null, 2 seuils → null) ; ② **égalité serveur = navigateur** sur la même flotte j−3…j+200, VRAIS gardiens des deux côtés : ids, classe de priorité, titre, texte, cible ; seuils standard + 4 réglages + 1 invalide, à 06:00 et 00:30 de Berlin ; contre-épreuve (navigateur AUS ≠ serveur) ; ③ inverse | 11/11 | 11/11 |
| PGlite décision 47 (corps à l'octet, parité 6 instants, droits, 55000/42501, nombres seulement, aucune écriture, illisible, inverse) | 13/13 | 13/13 |
| Les 4 gardes de FuhrparkWaechter + épinglages (dans le passage léger) | verts | verts |
| Passage léger : fuhrpark, material, notifications, m10-t45 client, T6a + signal-schwelle, n313, perf-wp3, S136/S137, k4, audit-c2, hotfix-flotte, rev-fuhrpark, signal-einmal, audit-schirm-rendu | 384 fichiers / 4446 | 384 / 4446 |
| Lourds : T6a PGlite, 201960 (a16-signal-regler-waechter), T4+T5 (tuev-60, fs-60, adac, bestand, miete, a1-inverse), v3-f2 retour serveur, audit-c2 tick TÜV, sim5 fz-tuev, vertretung, **t12-etat-cible** | 16/16 fichiers | 16/16 |
| Bancs qui parcourent les migrations (versionen-eindeutig, s01, komm-vertrag, papierkorb, w2-glocke, p4/p6, t2-starter, w4-kv…) | 11/11 (129) | 11/11 |
| Manifeste `db-manifest vergleich` | 0 écart (avant les entrées : 8 écarts, tous du lot) | — |
| Build (adresses factices) | 140 assets | — |
| eslint (fichiers touchés) | 0 erreur (1 avertissement préexistant de FuhrparkWaechter l. 104) | — |

**Lookbehind** : aucun dans src.

**Bancs existants modifiés**, sans aucune assertion touchée :
- `vertretung-pglite` : NACH + 202210, 202220 ;
- `v3-f2-material-rueckgabe-server` : 202220 dans `ohne`. Ce monde rejoue 194100/196300 après coup, et la garde de 202220
  exige 196300.

**Incident de mesure** : `t45-bestand-niedrig` ⑦ (« 2 000 articles < 1 s ») a rougi une fois à Berlin. Un passage léger
tournait alors hors verrou, lancé par moi. Rejoué seul : vert en UTC et à Berlin. Aucune borne touchée.

## Porte visuelle
Aucun écran neuf ni modifié : les gardiens sont invisibles, et les cloches gardent leurs ids, titres et textes. Le seul texte
qui change sous AN est celui du palier 1 quand le 1er seuil ≠ 60 : il devient le texte du serveur (décision 62). Pas de
capture : le dossier `captures-visuel-1204/T6abis/` n'est pas créé.

## Questions (M40 → M10 / M3)
- **Q1** — Retard du navigateur : un réglage changé par la Leitung atteint le navigateur à la prochaine relecture qui change
  la flotte, au jour suivant ou au rechargement. Le serveur, lui, l'applique à son prochain passage. Sous AN, lecture des
  seuils tombée = les standards d'hier pour la session (on ne perd jamais une cloche TÜV). Acceptable ?
- **Q2** — Retour de matériel : les cas sont maintenant lus. Faut-il déverrouiller le signal ? Il faudrait alors que
  `_mat_rg_soll` (son `7` en dur, l. 175 de 196300) et MaterialWaechter lisent le seuil réglé : lot suivant.
- **Q3** — Mots de priorité : sous AN, le navigateur écrit ses mots d'hier (normal / hoch / kritisch), le serveur info /
  wichtig / kritisch. C'est la même classe (`prioKlasse`), comme déjà aujourd'hui sous AUS pour les paliers 30 / 7.
