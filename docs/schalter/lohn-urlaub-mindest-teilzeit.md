# Interrupteur `read_from["lohn:urlaub_mindest_teilzeit"]` — le plancher de congés

T44 · P1 P54 (b), M3.ma-b, 16.11.2026. Client seul (`src/lib/vertrag.js`).
Aucune migration, aucune écriture, aucun réseau, **aucun droit**.
Règle décidée par M5 : VERDICT `20261116T203455Z-M5-M3-e4y7`. *Aucune règle
écrite du propriétaire n'existe — elle a été cherchée ; `DECISIONS` l.91 ne dit
que « AUS ».*

## La règle, et d'où elle vient

**BUrlG §3 Abs. 1** : 24 Werktage par an sur six jours = **quatre semaines** de
congé. Un Teilzeit a droit aux mêmes quatre semaines : la loi ne connaît pas de
demi-droit parce qu'on travaille moins de jours dans la semaine.

**L'unité de cette app** : un jour d'Urlaub est un jour **du lundi au
vendredi**, pour tout le monde (`src/modules/verwaltung/logic.js`,
`urlaubstageListe`). Une semaine de congé coûte donc **cinq** jours, même à un
Teilzeit qui travaille trois jours.

Dans cette unité, quatre semaines font **20 jours**, pour **chaque** contrat —
et sans champ « Arbeitstage pro Woche », que l'app n'a pas.

| Valeur | Comportement |
|---|---|
| absente / tout sauf `"an"` (**défaut : AUS**) | `urlaubsAnspruchStandard` d'aujourd'hui, **octet pour octet** : Vollzeit 24, Teilzeit 12, saisie telle quelle, `null` pour les contrats sans Urlaub. |
| `"an"` | droit annuel = **max(droit d'aujourd'hui, 20)**. Vollzeit (24) ne bouge pas ; Teilzeit (12) passe à **20** ; une saisie sous 20 passe à 20 ; une saisie au-dessus ne bouge pas ; `null` reste `null`. |

**Arrondi : aucun.** On n'arrondit jamais un droit vers le bas — 20,5 reste
20,5. Si l'app proratise une année incomplète, le plancher se proratise au même
endroit et l'arrondi qui s'y trouve déjà s'applique.
**Pas de droit inventé** : un contrat sans Urlaub (Minijob…) rend `null`, et
`null` reste `null`. Un `Hinweis` suffit.

## ⚠ L'ÉCART, nommé pour ECARTS-44 — c'est de l'argent

Allumée, cette clé **fait monter** le droit Teilzeit de 12 à 20 jours, et avec
lui le **Resturlaub**, l'**Urlaubsabgeltung** à la sortie et l'**Urlaubsentgelt**
des jours pris. **La bascule revient au propriétaire.**

**Question ouverte, portée au propriétaire par M6 — elle ne bloque pas le code.**
Si les « 12 jours Teilzeit » voulaient dire *12 jours de travail à 3 jours par
semaine* (= quatre semaines), alors le défaut n'est pas le plancher mais le
**décompte** (lun–ven pour tout le monde). Il faudrait un champ « Arbeitstage
pro Woche » et un décompte des seuls jours travaillés : **un autre lot, plus
gros**. La règle ci-dessus garde le décompte d'aujourd'hui et ne fait que
respecter la loi dans son unité.

## Où c'est posé

`src/lib/vertrag.js` — le neuf est **en fin de module** (aucune ligne citée
n'est décalée) : `URLAUB_MINDEST_SCHALTER`, `URLAUB_MINDEST_TAGE` (= 20),
`urlaubMindestTeilzeitAn`, `urlaubMindestTeilzeitSetzen` (forçage de banc) et
`urlaubMindestTeilzeit(tage)`. **Une seule ligne existante change**, la l.61,
par remplacement : `urlaubsAnspruchStandard` passe son résultat par le plancher.
La clé est lue par `vertragSchalterAn`, qui était déjà là — carte absente,
valeur autre, ou lecture qui jette : **AUS**.

## Les LECTEURS du droit, qui suivent tous d'un seul coup

C'est la raison du choix de `vertrag.js` plutôt que de `modules/lohn/` :

| fichier | ce qu'il en fait |
|---|---|
| `src/modules/verwaltung/urlaubSaisieFest.js` | `urlaubAnspruchStandardFest` — le droit « figé » de la Verwaltung |
| `src/modules/verwaltung/urlaubAnspruch.js` | le droit affiché et le gris du champ |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | l'écran Urlaub (5 points d'appel) |
| `src/modules/verwaltung/logic.js` | le compte d'Urlaub |
| `src/modules/abwesenheit/resturlaub.js` | le **Resturlaub** |
| `src/modules/abwesenheit/urlaubGenehmigung.js` | la garde d'une demande |
| `src/modules/abwesenheit/useUrlaubVorschau.js` | l'aperçu avant la pose |
| `src/modules/lohn/components/AbwesenheitHinweise.jsx` | l'avertissement de paie |
| `src/modules/lohn/components/BueroPersonal.jsx` | le personnel de bureau |
| `src/modules/maDesign2/stunden/Stunden.jsx` | la vue du salarié |
| `src/modules/stammdaten/StammdatenSchirm.jsx` | la colonne « Urlaub/J. » |
| `src/legacy/App.jsx` (l.21329) | le droit passé aux écrans |

## Banc

`src/lib/__tests__/p1-p54b-urlaub-mindest-teilzeit.test.js`, 15 cas :
ÉTEINT (le défaut d'abord, 5 cas), ALLUMÉ (les cinq cas de la règle : 12→20,
24→24, 25→25, 15→20, null→null), ce que le plancher **ne** fait pas (aucun
arrondi vers le bas, une valeur illisible repart telle quelle, le nom de la clé
et la valeur du plancher), et les **lecteurs** qui suivent.
**Rouge d'abord** sur `8b2c35a640` avec le module greffé mais la l.61 non
posée : 4 rouges, tous « expected 12 to be 20 ».

## Allumage (staging d'abord, prod ensuite — décision du propriétaire)
```sql
update public.app_config set value = value || '{"lohn:urlaub_mindest_teilzeit":"an"}'::jsonb where key = 'read_from';
```
## Retour arrière
```sql
update public.app_config set value = value - 'lohn:urlaub_mindest_teilzeit' where key = 'read_from';
```
