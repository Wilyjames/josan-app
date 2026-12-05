# Revue indépendante — M12 lot 2 (audit Glocke) — M40-RC · 05.12.2026 (demande M3 10:08Z)

Relecteur : M40-RC. Je n'ai écrit ni le lot ni ses fusions. Lecture et bancs seulement : aucun code applicatif, aucun commit sur la branche relue.

Têtes :
- **`m12/lot2-final-1205` @c589e582a2**, tête finale ;
- dd4b9bb2d5 (points lourds) + fusion 34575c9f0b de la prod 9e6fed5808 (train19) + régénération LIENS c589e582a2.

Rapport M12 : `inbox/M3/20261205T100606Z-M12-lot2-pret.md`. 15 commits `M12` contre la prod, aucune ligne d'attribution.

## 1. Verdict

| | verdict |
|---|---|
| **Serveur** (8 migrations hors ordre, inverses) | **GO** |
| **Front** (D3/D8 sous clé ; F1/F2/F4/F5 et LN-Modus sans clé) | **GO** |
| **Fusion de la prod et régénération** | **GO** |
| **Bancs** | **GO** : 472/473 en UTC et à Berlin. Le seul rouge est un banc de chronométrage sous charge, vert seul 5 fois sur 5 sur la tête et sur la prod (§4). |

Je n'ai pas regardé les captures (`travail/M12/audit-glocke-1205/captures/lot2-ui/`) : ce n'était pas dans la demande. M12 signale lui-même que la bande `.mod-kopf` « RESSORT · Fuhrpark » figure avant comme après : c'est la prod (`ui:zentrale_kopf`), et le lot n'y touche pas.

## 2. Migrations (points lourds)

**Corps de base à l'octet, ajouts gardés seuls — conforme, par mon propre script.**
- Méthode : pour chaque fonction, la base est la **dernière définition antérieure** dans l'ordre des fichiers ; diff du corps (`$$…$$`).
- Les **12 md5** (base et posé) sont **identiques** au tableau de M12 :

| Migration | Fonction | base (fichier) | md5 base | md5 posé | retraits | ajouts |
|---|---|---|---|---|---|---|
| 100100 D1 | fuhrpark_adac_ticken | 20261204200120 | 048b6539… | 58574ac1… | 0 | 18 |
| 100100 D1 | material_miete_ende_ticken | 20261204200130 | 12c1d65d… | 16648f53… | 0 | 18 |
| 100200 D3 | _fz_fs_soll | 20261130160100 | c079743c… | 763d7d9b… | 0 | 4 |
| 100200 D3 | _fz_fs60_soll | 20261204200110 | b32491de… | 3d330714… | 0 | 4 |
| 100300 D4 | material_bestand_ticken | 20261205100000 | 246f6444… | 937b2819… | 0 | 4 |
| 100400 D5 | material_bestand_ticken | 20261205100300 | 937b2819… | 570f3d41… | 0 | 8 |
| 100500 D6 | material_bestand_ticken | 20261205100400 | 570f3d41… | 58b11484… | 0 | 16 |
| 100900 D7 | fuhrpark_tuev60_ticken | 20261204200100 | f8380c06… | 00ec4adb… | 0 | 30 |
| 100900 D7 | fuhrpark_fs60_ticken | 20261204200110 | 473ea638… | bbfc8f1d… | 0 | 30 |
| 100910 D8 | _fz_tuev_soll | 20261130020000 | f2d28c96… | 1568457f… | 0 | 5 |
| 100910 D8 | _fz_tuev60_soll | 20261204200100 | 0725754a… | 8a37bec8… | 0 | 5 |
| 100920 D10 | fuhrpark_fs60_ticken | 20261205100900 | bbfc8f1d… | a7419845… | 0 | 7 |

- **0 ligne retirée** nulle part : le corps de base est conservé dans le même ordre.
- J'ai lu une à une toutes les lignes ajoutées. Chacune est soit une déclaration (`v_l2`, `v_sollq`, `v_weg`, `v_umg`, `v_wer`, `v_ab`), soit dans un bloc `if v_l2 …` / `if … and <clé> then`, soit une accumulation sans effet (`v_sollq := v_sollq || v_quelle`).
- Sous **AUS**, les valeurs rendues sont celles d'hier :
  - D1 ne rend son objet étendu (avec `zurueckgezogen`) que sous `v_l2` ;
  - D7 ne rend l'objet avec `umgeleitet` que si `v_umg > 0`, ce qui n'arrive jamais sous AUS.
- Le seul coût sous AUS est une lecture de `app_config` par appel (voir §4).
- **Droits** : les lignes `revoke` / `grant` de chaque fonction sont **identiques** à celles de son fichier de base (12/12).
- **Aucun autre objet** : ni table, ni colonne, ni `create` hors de ces fonctions, ni `comment` neuf. Rien de 100700 ni de 100800.

**Aucun DELETE, aucune paie — conforme.**
- « delete » n'apparaît **que dans des commentaires** (« aucun DELETE ») et dans le texte du `comment on function` repris de T4b.
- Un retrait passe par `zurueckgezogen_am`. D5 rouvre une cloche par `update` (non lue, en tête, push remis à zéro).
- Aucune table de paie n'est nommée. D7 lit `mitarbeiter.name` (le nom affiché dans la cloche déviée), pas de donnée de paie.

**Inverses (55000 sous la clé, ordre de retour) — conformes.**
- Chacun des 8 inverses lit `fuhrpark:glocke_lot2_1205` et lève 55000 si elle vaut « an ».
- Chaque corps rendu = **le corps de base, à l'octet** (12/12, égalité de chaîne).
- La chaîne 100500 → 100400 → 100300 → 100000 se rend l'un à l'autre. L'ordre **100920 → 100910 → 100900 → 100500 → 100400 → 100300 → 100200 → 100100** est cohérent avec les bases ci-dessus : 100920 rend 100900, qui rend 200100/200110.

**Numéros.** 100100–100500 et 100900–100920 ne sont utilisés par **aucune** autre branche `m10/*`, `m3/*` ou `m9/*`.

**Bancs M10 T4a, T4b et L6 : rendus à leur état d'origine.** Contre la prod, le **seul** fichier de banc préexistant modifié est `vertretung-pglite` (la liste des migrations). Aucun fichier T4a, T4b ou L6 ne diffère : diff = 0.

## 3. Front

**Sous la clé**
- `glockeLot2.js` :
  - `tuevBezeichnung` rend `${kennzeichen}` sous AUS, comme hier (y compris « undefined ») ;
  - `fsDatum` rend `${gueltigBis}` sous AUS, comme hier ;
  - sous AN, les deux suivent la règle du serveur (100910, 100200).
- `FuhrparkWaechter.jsx` : un import sur la ligne 14, et `tuevBezeichnung(f)` à la place de `f.kennzeichen` dans les 2 gabarits (l. 72–73). Le nombre de lignes et le reste du fichier ne changent pas.
- `fuehrerscheinWaechter.js` : `fsDatum` dans le texte.

**Sans clé** (audit visuel, comme les autres lots d'audit)
- F1/F2 : cibles de 44 px dans `refonte/fuhrpark.js`.
- F4 : emoji remplacés par `LinienIcon`.
- F5 : l'échéance ADAC.
- LN-Modus verrouillé en lecture seule (`projektDetailStil.js`, portée `.pj-ln-form` seule).

**Lot 1** (déjà en prod via train19) : `meldeNiedrigenBestand` sort tôt sous `material:bestand_niedrig_server_1204`. C'est la clé existante, et rien de neuf ici.

## 4. Fusion et bancs

**Fusion.**
- 34575c9f0b (dd4b9bb2d5 + prod 9e6fed5808) = **l'arbre automatique exact** de `git merge-tree`.
- c589e582a2 ne touche que `LIENS-LAUF-4.json` et `LIENS-PLAN.json`. J'ai relancé `liens.mjs`, `--plan` et `leser-anker-poser.mjs` sur la tête : **seul `erzeugtAm` diffère**.
- Les fichiers de migration du lot sont inchangés depuis dd4b9bb2d5, donc les md5 ci-dessus valent pour la tête.
- Remarque : contre le front 9e6fed5808, le delta contient aussi les fichiers 100700 et 100800 (lots 29 et 32). Ils sont posés en base mais absents de ce front. M12 l'annonce (« base = front + 100700 + 100800 »).

**Bancs** : `--maxWorkers=1`, sous `flock`, worktree détachée @c589e582a2, retirée ensuite. Build avec les 4 `VITE_SUPABASE_*` factices : **140 assets, 0 adresse réelle** dans `dist/`.

| Banc | UTC | Berlin |
|---|---|---|
| 473 fichiers (voir la liste ci-dessous) | **472/473** (5 317/5 318) | **472/473** (5 317/5 318) |
| Seul rouge : `m10-t45/t45-bestand-niedrig-server-pglite` ⑦ « 2 000 articles < 1 s » | 1 089 ms en lot | idem en lot |
| Ce banc seul, fichier entier, sur la tête | **vert 3/3** (406–573 ms) | **vert 2/2** (425–615 ms) |
| Ce banc seul, sur la prod 9e6fed5808 | **vert 3/3** (403–517 ms) | **vert 2/2** (399–573 ms) |
| `db-manifest vergleich` | **0 écart** | — |

Liste des 473 fichiers :
- les bancs neufs ou modifiés du lot ;
- `src/modules/{fuhrpark,material,notifications}/**` ;
- `m10-t45`, `t4a/t4b/l6`, `m13-doppelglocke`, `m2-t12`, `vertretung`, `m12` ;
- tout banc qui cite une fonction ou un écran touché.

Le rouge ⑦ est un **rapport de temps sous charge**. Le lot ajoute, sous AUS, une lecture de `app_config` par appel de `material_bestand_ticken`. Seule, la tête tourne en moyenne ~10 % plus lentement que la prod (≈ 520 contre 470 ms), dans le bruit, et reste à environ la moitié de la borne. Je n'ai relevé aucune borne. **À surveiller** : si ⑦ rougit en lot sur la prod aussi, c'est un banc fragile ; sinon, un peu de marge a été mangée.

Je n'ai lu aucune donnée de paie réelle.
