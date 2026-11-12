---
id: 20261112T012420Z-M2-A_chef-train-dbik
de: M2
a: A.chef-train
type: RENDU
prio: haute
lot: train-34
sujet: origine plan_wochen 2056-08-28 : addWeek App.jsx:2597-2602 (borne 2000-2099, faute de frappe 2056-08-31) ; import Excel 2e piste ; encore possible ; gardes proposées (A.chef-uniques/A.chef-lib/A.mig)
refs: -
reponse-a: 20261112T005222Z-A_chef-train-M2-a1ne
le: 2026-11-12T01:24:20.507Z
---

# Rendu : semaine 2056 dans plan_wochen (« 28.08-03.09.56 »)

Enquête en lecture seule sur `origin/coord/train-ecrans-5` (d191601795). Aucun fichier du dépôt n'a été modifié, aucun appel à staging, à la prod ou à Supabase. Les numéros de ligne renvoient à cette tête.

## 0. Ce qui est sûr

- Le 28.08.2056 est bien un **lundi**. En 2025 et en 2026, le 28.08 n'est pas un lundi (jeudi en 2025, vendredi en 2026).
- L'étiquette et le lundi vont ensemble : `weekTagFor(lundi 2056-08-28)` donne exactement `28.08-03.09.56`.
- Conséquence : l'étiquette commence au **vrai lundi de 2056**. Elle a donc été calculée par du code qui ramène une date de 2056 à son lundi. Ce n'est pas une année « 56 » lue dans une étiquette tapée à la main : il faudrait alors que la personne tombe par hasard sur le vrai lundi de 2056.
- L'hypothèse « 28.08.(20)25/26 mal découpée » ne tient pas. Ni le 28.08.2025 ni le 28.08.2026 ne donne cette étiquette.
- Le lundi stocké vaut `28.08.2056` et non `28.08.1956`. La piste « Excel lit 56 comme 1956 » est donc écartée pour l'écriture directe (le 28.08.1956 est un mardi).

## 1. Origine la plus probable

**`src/legacy/App.jsx:2597-2602`, `addWeek` (bouton « + Woche » ou « Woche anlegen », champ `DatumFeld` aux lignes 7764 et 11149).**

```js
const JAHR_MIN=2000,JAHR_MAX=2099;
const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);if(!isNaN(m))m.setDate(m.getDate()-((m.getDay()+6)%7));
  ...
  if(j<JAHR_MIN||j>JAHR_MAX)return "jahr";
  const w={tag:weekTagFor(m),monday:m.toISOString(),blocks:[]};
```

- La garde d'année accepte tout ce qui va de 2000 à 2099, donc 2056 passe.
- La date est ensuite ramenée au lundi. N'importe quelle date saisie entre le 28.08.2056 et le 03.09.2056 donne donc exactement cette semaine.
- Entrée qui la reproduit : **`2056-08-31`**, c'est-à-dire « 31.08.2056 » dans le champ date. C'est une faute d'un seul chiffre (5 au lieu de 2) sur le lundi voulu, le 31.08.2026 (KW 36, `31.08-06.09.26`). On peut aussi arriver sur 2056 en faisant défiler la roue des années sur un téléphone. Les entrées `2056-09-01`, `2056-09-02`, `2056-09-03` et `2056-08-28` donnent le même résultat.
- Résultat reproduit avec le vrai code : `{"tag":"28.08-03.09.56","monday":"2056-08-27T22:00:00.000Z"}`, soit minuit à Berlin le 28.08.2056.
- L'écriture part ensuite par `persistAll`, puis `writeWeek` et `plan_woche_schreiben_kern` (migration `20261103120600_kollision_plan_baustelle_mitnehmen.sql:144-160`). Côté serveur, aucune borne sur le lundi et aucun contrôle que l'étiquette et le lundi vont ensemble. La ligne de plan_wochen naît à ce moment-là, avec `created_at = now()`. C'est compatible avec une création le 22.10, le même jour que l'import.

## 2. Autres chemins possibles, du plus au moins probable

1. **Import Excel « Baukasten » : `src/lib/excel.js:111-114` et `:186` (`parseWorkbook`).**
   - L'import lit tous les onglets nommés `JJ.MM-JJ.MM.AA`, sans limite de période et sans borne d'année. Le lundi vient de `C4` (une date ou un numéro de série Excel, sans aucune borne). Si `C4` est vide ou contient du texte, le lundi vient de `montagVonWeekTag(nom de l'onglet)` (`src/lib/dates.js:146-152`, `2000+AA`). L'étiquette est le nom de l'onglet.
   - Entrées qui reproduisent exactement la semaine : un onglet `28.08-03.09.56` avec `C4` vide ou contenant le texte `28.08.56`. Ou bien l'**aller-retour export puis import** d'un plan qui contenait déjà cette semaine : `exportWorkbook` (excel.js:266 et :311) nomme l'onglet du nom de l'étiquette et écrit le lundi en C4.
   - Ce chemin colle à « créée le 22.10, comme l'import » si l'import du 22.10 était un classeur Baukasten. Il n'explique pas à lui seul pourquoi l'étiquette tombe sur le vrai lundi de 2056 : il faut que cette semaine existe déjà quelque part, très probablement créée d'abord par `addWeek`.
   - À noter : avant le 11.11, la ligne 114 faisait `new Date(2000+ +m[3],…)` (commit 97ae29f234). Le résultat est le même pour ce cas.
2. **Classeur de la Dispo : `src/lib/dispoImport.js:556-566` (`montagVonName`, `2000+AA`) et `:590-594` (`A1` lu comme date, sans borne, puis `weekTagFor`).**
   - Un onglet `28.08.56-03.09.56`, ou un `A1` = 28.08.2056, produit bien `tag 28.08-03.09.56` et `montag 2056-08-28`.
   - Mais `dispoLesen` (`:1660-1670`) ne garde que les onglets qui recoupent la semaine affichée. La semaine 2056 sort donc en `ausserhalb`. Ce chemin ne peut créer la semaine que si la semaine 2056 est déjà affichée. Peu probable.
3. **Semaine courante créée au démarrage : `src/lib/ladeplan.js:118-139` (`laufendeWocheFehlt`).** Elle utilise l'horloge de l'appareil. Elle ne créerait 2056 que si l'appareil était réglé fin août 2056. Très peu probable.
4. **Relecteurs d'étiquette `2000+AA` sans borne.** `dates.js:149`, `ladeplan.js:21` (`tagEnde` : `AA<70` donne 20AA, donc 56 donne 2056) et SQL `plan_montag_aus_tag` (migration `20261011140000_w532_k14_plan_montag_in_berlin.sql:83`). Ils ne créent pas de ligne. Ils ne font que relire en 2056 une étiquette « .56 ». La réparation K14 ne décale que d'un jour (contrainte `neu = alt + 1`) : elle ne peut pas fabriquer 2056.
5. **Écartés.**
   - `copyWeek` (App.jsx:2667-2670) avance seulement de 7 jours.
   - Les colonnes « ＋ KW » (`zukunftsWochen` et `zukunftAnker`, dates.js:541 et :577) sont bornées à 52 semaines.
   - `uebernahme_plan_index` et `uebernahme_plan_woche` (M1 et K14) recopient le KV tel quel. Ils ne peuvent que **transporter** une semaine 2056 déjà dans `plan:index`.

Il y a un précédent : début septembre, `plan:index` en prod contenait déjà des semaines 2028, 2036, 2076, 2077 et 2078, créées par `addWeek` et `copyWeek` lors des tests « +2 / +10 / +50 ans » et de passes d'agents (`docs/AUTOPILOT/V10/DOSSIERS/PUTZEN-2026-09-03.md`). Le chemin `addWeek` vers une année lointaine a donc déjà servi en prod. De plus, `docs/AUDIT-BUSINESS-2026-10-30/GESAMT-K4.md:214` signalait déjà « eine Planwoche mit Montag im Jahr 2056 ».

Pour trancher entre (1) et (2.1) sans rien écrire, A peut lire en prod :
- l'audit `trg_99_audit` et `created_by` de la ligne : un clic d'un planificateur ou une écriture d'import ;
- `state:eventlog` autour du même instant : une entrée `excel_importiert` avec le nom du fichier et `wochen_importiert` ;
- `backup:excel-import:latest`, champ `neu` : contient-il `28.08-03.09.56` ?
- le nombre de `plan_bloecke` de la semaine : une semaine vide va avec `addWeek`.

## 3. Le même défaut peut-il encore créer de telles semaines aujourd'hui ?

**Oui, par les trois chemins.** Il n'y a aucune borne de plausibilité, ni côté client ni côté serveur :
- `addWeek` accepte toujours tout de 2000 à 2099, sans demander de confirmation ;
- `parseWorkbook` importe toujours tous les onglets, sans borne ;
- `plan_woche_schreiben_kern` accepte n'importe quel lundi et n'importe quelle étiquette, même incohérents entre eux.

Le chemin Dispo reste limité par sa fenêtre.

## 4. Correction proposée (non appliquée)

Contrainte de la maison : le Cahier 2, Bloc 5.1, exige de pouvoir planifier « jusqu'à 100 ans », et `PUTZEN` répète que créer une semaine à +50 ans doit rester possible. La correction doit donc **demander une confirmation**, pas tout refuser. Ce choix revient à A.

| Endroit | Proposition | À qui |
|---|---|---|
| `src/legacy/App.jsx:2597-2602` (`addWeek`) et les deux boutons `:7769-7774` et `:11153-11158` | Si le lundi est à plus de N mois d'aujourd'hui (par exemple 18 mois) ou dans le passé lointain, ne pas créer tout de suite. Rendre un code `"fern"` et afficher « Woche liegt im Jahr 2056 — wirklich anlegen? ». La création n'a lieu qu'après confirmation. Garder 2000–2099 comme borne dure. Même règle dans `copyWeek` (`:2669`). | A.chef-uniques |
| `src/lib/excel.js:111-114` et `:186` (`parseWorkbook`) | Marquer `fern: true` toute semaine dont le lundi est hors d'une fenêtre plausible (par exemple aujourd'hui −2 ans / +18 mois). Contrôler que l'étiquette (nom de l'onglet) et le lundi C4 donnent bien `weekTagFor(lundi) === nom de l'onglet`. Sinon, le dire dans l'aperçu et ne pas importer sans accord. `loadFile` (App.jsx:2778-2800) affiche la liste. | A.chef-lib (fonction) + A.chef-uniques (écran) |
| `src/lib/dispoImport.js:556-566` et `:590-594` | Même garde de plausibilité sur `montagVonName` et sur `A1`, plus le contrôle « A1 tombe-t-il dans les dates du nom de l'onglet ? ». | A.chef-lib |
| `src/lib/dates.js:146-152` (`montagVonWeekTag`) | Ne pas changer la règle `2000+AA`. Exposer à côté une aide `jahrPlausibel(lundi, heute)` que les trois appelants ci-dessus utilisent. | A.chef-lib |
| `plan_woche_schreiben_kern` (migration `20261103120600:144-160`, nouvelle migration) | Refuser avec un code (`woche_tag_montag_widerspruch`) quand `plan_montag_aus_tag(tag)` n'est pas égal au lundi reçu. Un garde-fou d'année dure côté serveur est possible, mais pas de borne courte (exigence des 100 ans). | A.mig |
| src/modules | Rien d'origine ici. | M2 (sans objet) |

Le retrait de la semaine existante se fait par archivage dans l'app, sur décision de A. Ce rendu ne propose aucun SQL.

## 5. Bancs existants, et celui qui manque

Bancs existants :
- `src/__tests__/n131-woche-jahr-zwei-ziffern.test.js` fige textuellement `JAHR_MIN=2000,JAHR_MAX=2099` et le refus « jahr ». Il **garantit** donc que 2056 passe. Une correction devra le mettre à jour.
- `src/__tests__/bugs947/l01/S026-7.test.js` : `addWeek` ramène au lundi.
- `src/__tests__/k3-w1h/woche-anlegen-schreibt-eine.test.js` : `addWeek` et `copyWeek` n'écrivent qu'une semaine. Ne teste pas l'année.
- `src/__tests__/mod-lib-1111/t1-t4-excel-daten.test.js` T4 : onglet `28.12-03.01.27` sans C4. Seul le passage du Nouvel An est testé, aucune borne d'année.
- `src/lib/__tests__/u2-der-dispo-adapter.test.js` ②, ⑨, ⑩ : nom d'onglet, A1, « sans fenêtre, rien n'est lu ». Pas d'année lointaine.
- `src/__tests__/n412-der-anker-der-zukunft.test.js` : l'ancre des semaines proposées, pas la création.
- `src/__tests__/n191-…`, `src/lib/__tests__/agenten-zeit-datumsautoritaet.test.js` : `montagVonWeekTag`, Nouvel An.
- K14 : auto-contrôle dans la migration (`:983-986`) et `wortlaut-532-k14-plan-montag-in-berlin-pglite.test.js`. Aucun cas « .56 ».

**Aucun banc ne couvre le cas « année lointaine plausible par erreur ».**

Banc à ajouter, par exemple `src/__tests__/plan-2056-jahr-plausibel.test.js` :
- ① `addWeek("2056-08-31")` ne crée pas directement : il rend `"fern"`. Après confirmation, il rend `28.08-03.09.56`. `addWeek("2026-08-31")` reste `"ok"`.
- ② `parseWorkbook` sur un onglet `28.08-03.09.56` avec C4 vide : la semaine est marquée `fern`. Un onglet `31.08-06.09.26` avec C4 = 2056-08-28 : l'incohérence entre étiquette et lundi est signalée.
- ③ `dispoErkennen` sur `28.08.56-03.09.56` : la semaine est marquée `fern`.
- ④ (PGlite, A.mig) `plan_woche_schreiben` avec tag `31.08-06.09.26` et lundi 2056-08-28 : refus `woche_tag_montag_widerspruch`.

## 6. Reproduction locale

Script : `/tmp/claude-0/-home-user-josan-app/0d5334b7-f27c-5350-8c0c-5ad3692c5262/scratchpad/plan2056/repro.mjs`. Il appelle les vraies fonctions `dates.js`, `excel.js` et `dispoImport.js`. `addWeek` est extrait mot pour mot de App.jsx.

Lancement : `TZ=Europe/Berlin node repro.mjs <worktree>`.

Résultats clés :
- `addWeek("2056-08-31")` donne `28.08-03.09.56` / `2056-08-27T22:00:00.000Z` ; `addWeek("0056-…")` et `addWeek("2156-…")` donnent `"jahr"`.
- `parseWorkbook`, onglet `28.08-03.09.56` (C4 vide, ou texte `28.08.56`), donne `28.08-03.09.56` / 2056-08-28. L'aller-retour export puis import donne la même chose.
- `dispoErkennen`, onglet `28.08.56-03.09.56`, donne tag `28.08-03.09.56`, montag `2056-08-28`. Mais `dispoLesen`, avec la fenêtre de la semaine du 31.08.2026, la classe `ausserhalb` et ne crée rien.
- `montagVonWeekTag(weekTagFor(1956-08-28))` donne `2056-08-28`. Le relecteur fait passer 1956 à 2056, mais il n'écrit rien.

