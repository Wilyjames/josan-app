# Lot T6a-bis — une seule vérité pour les seuils de rappel (clé `zwilling:signal_regler_1204`) et retour de matériel lu au serveur (clé `netz:material_lage_1204`)

04.12.2026, M40-T6AB pour M10 (décisions M10 n° 63, 99 et 47). Branche `m10/a-t6a-bis-1204`, partie de
`m10/a-integration-6-1204` @d79c49f6e2. Livré **AUS**. Les deux migrations sont des brouillons : M3 seul les pose.

## 1. Décision 63 — le gardien du navigateur lit les MÊMES seuils que le serveur
- Migration `supabase/migrations/20261204202210_netz_signal_regler_waechter_tage.sql`, inverse
  `supabase/rollback/20261204202210_netz_signal_regler_waechter_tage_inverse.sql` (55000 sous la clé ; retire la fonction).
- `netz_signal_regler_waechter_tage()` (authenticated, 42501 sans compte) : null sous AUS ; sous AN, pour le TÜV et le permis,
  les 3 seuils et les 3 priorités que lisent les gardiens serveur de 20261204201960. Si le réglage n'a pas 3 seuils : null
  (la règle d'hier, comme au serveur). Rend des nombres et des mots de priorité, rien d'autre.
- Côté navigateur, sous la clé (lue dans `read_from`, comme le serveur) :
  - `src/modules/fuhrpark/reglerSeuils.js` (neuf) lit les seuils **dans** `fuhrparkRepository.uebersicht()` : `fp.geladen` ne
    passe vrai qu'une fois les seuils connus, et le gardien ne sonne jamais avant de les avoir ;
  - `tuevGlocke.js#tuevGlockeStufen` et `fuehrerscheinWaechter.js` posent les paliers selon les seuils réglés
    (palier « 60 » = ]2e ; 1er], « 30 » = ]3e ; 2e], « 7 » = 3e et moins ; le jour J du TÜV garde son palier 0) ;
  - la priorité réglée et le texte du palier 1 (décision 62) : `reglerLot`, appelé sur la ligne d'envoi de FuhrparkWaechter
    (ligne 94, non épinglée) et dans `fuehrerscheinMeldungen`.
- `FuhrparkWaechter.jsx` garde sa forme : 107 lignes, tableau de dépendances et montage à l'octet. Les quatre gardes de forme
  (k3-fuhrpark-mittel-09, ba05-tagestakt, vorrat-ruhe ④, fz02-fristen-glocken) et les épinglages de texte (n344, n313,
  agenten-r12, S136/S137, qcm-los-f1) restent verts : 2 lignes changées de contenu (14 : un import ; 94 : `reglerLot(lot)`).
- Mots de priorité : le serveur écrit info / wichtig / kritisch, le navigateur garde normal / hoch / kritisch (même classe,
  `prioKlasse`). Sous les seuils et la priorité standard, le lot AN = le lot d'hier.
- Lecture tombée sous AN : les standards d'hier (une cloche du TÜV ne se perd jamais) — écart possible pendant cette session.
  **Condition M40 (D24, 04.12)** : sur une lecture tombée, aucun écran ne dit jamais « en ordre » (ni « gleich wie der Server »,
  ni un équivalent) ; le gardien est invisible et n'affiche rien, et tout écran futur qui montrerait l'état des seuils au
  navigateur devra dire « nicht gelesen ».
- Un réglage changé par la Leitung arrive au navigateur à la prochaine relecture du parc qui change la flotte, au jour
  suivant (`tag`) ou au rechargement — le serveur, lui, l'applique à son prochain passage.

## 2. Décision 47 — retour de matériel lu côté serveur (lecture seule)
- Migration `supabase/migrations/20261204202220_netz_material_rueckgabe_lage.sql`, inverse
  `supabase/rollback/20261204202220_netz_material_rueckgabe_lage_inverse.sql` (55000 sous la clé ; retire les 3 fonctions).
- `_mat_rg_positionen` : le corps de `_mat_rg_soll` (20261130196300) **à l'octet** jusqu'à « continue when not ueber; »
  exclue, puis des lignes « -- lot T6a-bis » qui rendent la position. Aucune règle neuve : parité prouvée au banc. Personne ne
  peut l'exécuter.
- `netz_signal_regler_material_lage()` : la Leitung seule (55000 si `zwilling:signal_regler_1204` est AUS, 42501 sinon) et
  sous la clé neuve **`netz:material_lage_1204`** (absente = 55000). Lit `state:material` et les semaines du plan. Rend des
  nombres seulement, par position dehors : jours au sens du radar (`_mat_aelter`), « Einsatz beendet », jours depuis la
  suppression du chantier, « fällig ». Lecture tombée : `{gelesen: false}`.
- Le signal « material_rueckgabe_ueberfaellig » **reste verrouillé** dans le catalogue de T6a : aucun gardien
  (MaterialWaechter, `_mat_rg_soll`) ne lit encore un seuil réglé.

## Ce qui ne change pas
Aucune table, aucune colonne, 0 DELETE, aucune fonction existante redéfinie, aucune paie lue. Les ids des cloches, les
destinataires, les titres, les textes des paliers 30 / 7 restent ceux d'hier. Intouchables non touchés.

## Allumer (M3, après GO, staging → prod)
1. Poser 20261204200700 (T6a), 201960, puis 20261204202210 et 20261204202220 (dans cet ordre).
2. Poser le front (T6a, T6a-bis).
3. Allumer `zwilling:signal_regler_1204` (T6a + les gardiens serveur + le gardien du navigateur, ensemble) :
```sql
update public.app_config set value = value || '{"zwilling:signal_regler_1204": "an"}'::jsonb where key = 'read_from';
```
4. Optionnel, après (lecture du retour de matériel pour la Steuerung) :
```sql
update public.app_config set value = value || '{"netz:material_lage_1204": "an"}'::jsonb where key = 'read_from';
```
Contrôle : `select public.netz_signal_regler_waechter_tage()` (compte connecté) rend les deux signaux ; une cloche TÜV posée
par le navigateur et la même posée par le serveur ont le même id, la même classe de priorité et le même texte.

## Retour
Éteindre les clés (`value - 'zwilling:signal_regler_1204'`, `value - 'netz:material_lage_1204'`), puis les inverses dans
l'ordre inverse (202220⁻¹, 202210⁻¹, puis ceux de T6a).

## Bancs
`src/modules/fuhrpark/__tests__/t6abis-aus.test.jsx` (AUS md5 de la base), `src/__tests__/m10-t6abis/t6abis-seuils-pglite.test.js`
(égalité serveur = navigateur), `src/__tests__/m10-t6abis/t6abis-material-lage-pglite.test.js` (décision 47).
