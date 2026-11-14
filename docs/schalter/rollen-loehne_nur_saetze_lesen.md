# Interrupteur `rollen:loehne_nur_saetze_lesen` — pas de vue « Stundenlöhne » (loehne) sans le droit de lire les taux (lohn-04)

12.11.2026 · audit ba-17, FAUTE-lohn-04. Client seul. Aucune migration.
- `src/lib/roles.js` l.570 : `ansichtenLive` (donc `ansichtenVon`, le menu) retire « loehne » quand `loehneOhneRecht(drole)`.
- `src/legacy/App.jsx` l.289 (import) et l.5880 : l'écran « loehne » de la Dispo est enveloppé par `!loehneOhneRecht(drole)`.
- `loehneOhneRecht(d)` = interrupteur ET pas `lohn.saetze_lesen` (table des droits ; sans table : master, chefin, lohn) — la même règle que `darfLohnsaetze` (lohnsaetze.js, QCM R1). Le banc vérifie l'égalité profil par profil.

**Valeur : « ein »** (lue par `rollenSchalterAn`, comme `stammdaten.schreiben_ohne_plan`), pas « an ». **Défaut : AUS.**

## Ce qu'il change
| Profil | AUS (aujourd'hui) | EIN |
|---|---|---|
| porte `lohn.saetze_lesen` (master, chefin, lohn par défaut) | vue « loehne » selon le menu | inchangé |
| QM (menu par défaut avec « loehne », sans droit de lecture) | vue « loehne » au menu, l'écran s'ouvre | plus de vue « loehne » ; l'écran ne se monte pas même par un lien |
| tout autre profil sans `lohn.saetze_lesen` à qui la matrice donne `ansicht.loehne` | idem | idem que QM |

Tout ce qui lit `ansichtenVon` suit (Stammdaten › Stundenlöhne, `profileMitAnsicht`). « lohnauto » n'est pas touché (non jugé).
Faute LATENTE en prod : `app:stammdaten` ne porte aucun `loehne` (lu par M2) ; l'écran s'ouvre vide. À vérifier avant l'allumage : la matrice vivante donne-t-elle `ansicht.loehne` à QM ?

## Allumer
Ordre : code en prod → staging → preuve → prod.
```sql
update public.app_config set value = value || '{"rollen:loehne_nur_saetze_lesen": "ein"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'rollen:loehne_nur_saetze_lesen' where key = 'read_from';
```
L'interrupteur est relu à chaque appel de `ansichtenVon` (hors de la mémoire des menus) : effet à la relecture de `read_from` (5 min).

## Preuve
- Banc : `src/__tests__/m2-audit-lib-1112/lohn-04-qm-loehne-schalter.test.js` (AUS : les menus des 16 profils identiques ; EIN : les attentes du banc rouge d'audit vertes, seule « loehne » bouge, seulement chez qui ne lit pas les taux).
- Le banc rouge `lohn-04-qm-menu-loehne-ohne-leserecht.rouge.test.js` (m1/audit-ba17-1112) joue l'interrupteur absent : il reste rouge tel quel.
- Par profil (local seulement) : QM, menu Lohn › « Stundenlöhne » ; AUS présent, EIN absent. Lohn : présent dans les deux.
