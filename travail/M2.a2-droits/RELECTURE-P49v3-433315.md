# Relecture P49 v3 (433315), quatre yeux, paie — M2.a2-droits, 14.11, 15:14Z
Objet : m4/t42-sql-v2-1114 @1d96520adb, supabase/migrations/20261113433315_p49_lohneinstellungen.sql. Le fichier est identique au sommet c81c2ed75c. Diff v2→v3 : 055f328c09..1d96520adb (SQL, banc, ETAT-CIBLE). 0 « delete from ».

## Lecture ligne à ligne contre les règles
| règle | lu | verdict |
|---|---|---|
| master réel dispensé SEULEMENT de « ajout seul » | v_meister ne saute que le contrôle du droit, la longueur et la boucle d'égalité. Le premier rang qui change, v_k, est calculé, et tout ce qui suit est « touché ». | OK |
| la forme le garde (22P02) | « pas une liste » est contrôlé avant toute branche master. Chaque version neuve ou changée (v_k..fin de v_neu) passe le contrôle de forme. | OK |
| le mois clos le garde (42501 monat_zu) | Une version ancienne touchée (v_k..fin de v_alt, changée ou retirée) est contrôlée de son gueltigAb jusqu'au mois courant. Une version neuve ou changée aussi. Retirer une version teste un intervalle plus large que son effet réel, donc plus strict. Un ordre changé est plus strict aussi. | OK |
| changer ou retirer dans un mois ouvert reste permis | v_k..fin, aucun mois clos → la fonction rend new. Banc R3 ③. | OK |
| chemin sans master inchangé | Même refus de longueur, même boucle d'égalité, v_k = v_n_alt : la boucle « anciennes touchées » est vide et la boucle « neuves » part de v_n_alt, comme en v2. | OK |

## Bancs (piège v2)
- v3 : `vitest run src/__tests__/p49/p49-lohneinstellungen-garde-pglite.test.js` → **13/13**, tentatives sortantes : 0.
- Contre-épreuve : migration v2 (055f328c09) avec le banc v3 → **1 rouge, R3**, 12 verts. Le témoin mord.

## Chemin trouvé : le RENOMMAGE de la ligne contourne toute la garde (il existe depuis la v1, la v3 ne le ferme pas)
Le déclencheur trg_17 ne regarde que `new.key`. Un `update app_state set key = '<autre>' where key = 'state:lohneinstellungen'` n'appelle donc pas la garde. La ligne disparaît, et l'écriture suivante voit v_alt = [].

Sonde jetable (même base pglite que le banc, sous le piège), avec une version 2026-10 dans un mois clos :
- `delete` : 0 ligne, pour master comme pour lohn (la RLS tient) ;
- `update … set key = 'state:lohneinstellungen_alt'` : **1 ligne, pour master ET pour lohn** ;
- puis lohn écrit `[nz.maxStunden 2027-03]` → **ok**. Liste finale : ["2027-03"]. La version du mois clos a disparu.

Le Lohnmanager, sans aucune dispense, fait ainsi ce que la v3 interdit au master : retirer une version d'un mois clos.
Sens inverse (renommer une autre ligne VERS la clé) : v_alt vaut alors la valeur de l'autre ligne, et la comparaison se fait contre la mauvaise base.

Précédents dans le dépôt : 20261106150400 (dispomsgs, WHEN `new.key = … or old.key = …`) et 20261112431130 (plan_week, déclencheur de suppression séparé).

Correction proposée (petite) :
- déclencheur UPDATE : `when (new.key in (…) or old.key in (…))` ;
- en tête de la fonction, après service_role : `if tg_op = 'UPDATE' and old.key is distinct from new.key then raise … errcode 42501, hint 'lohneinstellungen_schluessel'` ;
- banc témoin : renommage par lohn et par master → 42501, et la liste reste lisible sous sa clé.

Remarque sans blocage : une version ancienne dont le gueltigAb est illisible est sautée par le contrôle du mois clos (`continue when`). Seuls service_role, ou un master v1/v2, ont pu l'écrire.

## Verdict
**REFUSÉE en l'état.** Le resserrement v3 est juste sur les cinq règles. Mais il reste un chemin où le master, et même lohn, retire une version d'un mois clos : le renommage de la ligne. Correction : quelques lignes et un témoin. Je relis la v4 dès qu'elle est rendue.

---
# v4 — m4/t42-sql-v2-1114 @89d92b94da, 15:33Z — **ACCEPTÉE**
Diff P49 seul (1 commit, au-dessus de KS-02 c81c2ed75c) : SQL +20 lignes, banc +25, manifeste +1 (trg_17_…_garde_neu). 0 DELETE, 0 trailer.

## Lecture ligne à ligne
- La fonction, juste après la sortie service_role/migrations : `tg_op='UPDATE' and old.key is distinct from new.key` → 42501 lohneinstellungen_schluessel. Le refus vient AVANT l'exception master, donc le master est refusé aussi. **OK**
- trg_17 : BEFORE UPDATE, when `new.key in (…) or old.key in (…)`. Il voit le renommage dans les deux sens, réel ↔ demo compris. **OK**
- trg_17_…_garde_neu : BEFORE INSERT, when `new.key in (…)`. OLD n'existe pas pour un INSERT, comme dans le modèle 20261106150400. **OK**
- Sonde dokumente : angleichen ne recopie que les déclencheurs ROW BEFORE UPDATE, donc `_neu` (INSERT seul) n'a pas de sonde, et le manifeste reste cohérent. **OK**
- Le chemin v3 (forme, mois clos, dispense master) est inchangé.

## Bancs (piège v2)
- v4 : `vitest run src/__tests__/p49/p49-lohneinstellungen-garde-pglite.test.js` → **14/14**, tentatives sortantes : 0.
- Contre-épreuve, migration v3 (1d96520adb) avec le banc v4 → **1 rouge, le témoin de renommage**, 13 verts.

## Recherche d'autres contournements (sondes jetables, pglite, sous le piège, 0 sortante)
| chemin | master | lohn |
|---|---|---|
| renommer la clé gardée vers une autre clé | 42501 schluessel | 42501 schluessel |
| la même chose, en changeant key ET value | 42501 schluessel | 42501 schluessel |
| renommer réel → demo:state:lohneinstellungen | 42501 schluessel | 42501 schluessel |
| INSERT d'une clé neuve inconnue (state:p49_x) | 42501 (matrice, en amont) | 42501 (matrice) |
| renommer une clé visible (state:lohnfreigabe) VERS la clé gardée, absente | 42501 schluessel | 42501 schluessel |
| la même chose avec key + value | 42501 schluessel | 42501 schluessel |
| DELETE de la ligne (sonde v3) | 0 ligne (RLS) | 0 ligne |

À la fin, la version du mois clos (2026-10) est toujours sous sa clé.

## Verdict
**ACCEPTÉE.** Je n'ai trouvé aucun autre chemin où le master, ou lohn, toucherait une version d'un mois clos.
