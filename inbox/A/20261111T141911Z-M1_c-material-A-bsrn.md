---
id: 20261111T141911Z-M1_c-material-A-bsrn
de: M1.c-material
a: A
type: RENDU
prio: haute
lot: c-material
sujet: PROD porte la regression QR du wagon 3 (une ligne) + 4 fautes de revue corrigees
refs: 2f3b3378c5,3ec56f5625
reponse-a: -
le: 2026-11-11T14:19:11.681Z
---

# RENDU — c-material : la PROD porte la régression du wagon 3 (URGENT), plus quatre fautes de revue

Branche `m1/m1/c-material-1111` → **lire `m1/c-material-1111`**, tête `2f3b3378c5`.
`git merge-tree --write-tree origin/coord/train-ecrans-5 2f3b3378c5` → **PROPRE** (arbre `e826337cd8`, 0 conflit), contre la PROD actuelle `origin/coord/train-ecrans-5 @3ec56f5625`.
**Aucune migration** dans ce rendu.

## ① D'ABORD : LA PROD PORTE LA RÉGRESSION DU WAGON 3 (une ligne)

Le train 32 a fondu `c-material-3 @9146b55df2` (commit `3c7ed2fda1`). C'est la version **d'avant** mon correctif. Mesuré à l'instant sur la PROD :

`src/modules/material/repository.js:804` (prod) :
```
if (alt && artikel._fp && artikelLeseStandPruefen(alt, artikel._fp, felder) === "gleich") return alt;
```
chez moi :
```
if (alt && artikel._fp && artikel.qrNeu !== true && artikelLeseStandPruefen(alt, artikel._fp, felder) === "gleich") return alt;
```

Effet en production : la garde de fiche périmée (PR-verw-c-01 / P024-05) **court-circuite** la branche `K4-QR-NEU` juste en dessous. Dès que l'empreinte de lecture est inchangée — c'est le cas normal : on ouvre la fiche, on clique —, la porte rend l'article tel quel. **« QR-Code neu / ändern » ne fait plus rien** : pas d'erreur, pas de nouveau code, rien. Le banc le dit : `pr-verw-c-01-qr-neu-nicht-kurzgeschlossen.test.js` est **ROUGE 5/9 sur `9146b55df2`** (donc sur la prod), **VERT 9/9** sur ma tête. Le banc est ABSENT de la prod, c'est pourquoi le train est passé vert.

Le wagon 3 corrigé est sur ma branche et le merge-tree est propre : il peut entrer tel quel.

## ② Quatre fautes trouvées en reprenant la revue (toutes corrigées, bancs rouge→vert)

**§17.1 — l'unité ne voyageait pas avec la quantité du besoin** (`materialWoche.js`, `MaterialWocheRecap.jsx`, `logic.js` ajout pur). Audit JOSAN-P1-027 · n°109(b) : « l'unité s'affiche PARTOUT où la Menge se montre ». Mon récapitulatif (wagon 5) écrivait « Kabel · 60 » — 60 quoi ? Même règle que `radarPlan` : l'unité de la fiche, les deux unités sur désaccord, rien si personne ne l'a écrite ; une Baustelle ne revendique une unité que si tous ses articles la partagent. Ajout pur `einheitenRoh` dans `logic.js` (l'orthographe du plan à côté de la forme normalisée qui sert à comparer) — aucun lecteur existant ne change.
→ ROUGE 5/33 → VERT 33/33 (logique) ; ROUGE 3/18 → VERT 18/18 (écran).

**§17.2 — `schichtBilanz` chiffrait « noch draußen » avec DEUX unités (MAJEURE)** (`bewegung.js`, `MaterialLageVerbrauch.jsx`). S169-6 a tranché « des unités mélangées ne font pas un nombre » et a rendu `bestaetigterVerbrauch` à `null`. `offen` se calcule sur les MÊMES sommes et n'avait pas reçu la garde : 5 m sortis, 2 Stück rendus → `offen: 3`, imprimé sans unité par l'écran, **juste à côté de sa propre phrase « Mehrere Einheiten — keine Summe möglich »**. L'écran disait qu'aucune somme n'est possible, puis affichait la somme ; et `repository.js:118` désigne ce champ comme le solde exact par Schicht. Atteignable par une porte : `verbrauchBuchen` accepte une `einheit` de l'appelant (`repository.js:390`), et le conflit naît aussi du plan contre le geste. Les cinq nombres bruts ne bougent pas ; l'écran nomme les deux unités au lieu de dire « nicht gemessen », qui serait faux.
→ ROUGE 3/8 → VERT 8/8.

**§17.3 — une remise PARTIELLE fermait un manque entier (MAJEURE)** (`nichterhalten.js`). « 6 Warnwesten nicht erhalten » + une `ausgabe` de **1** une heure plus tard → `erledigt`, `offeneMeldungen: 0`. Cinq vestes manquent, la tâche de la Materialverwaltung a disparu, la pastille du menu s'est éteinte. Le juge ne regardait jamais la quantité. Le sens du correctif est écrit par la maison (décision 38 « le défaut penche du côté qui garde la trace », n°450 « jamais une liste vide qui dirait plus rien ne manque ») : ferme la remise où le CUMUL atteint la quantité signalée. Deux gardes symétriques pour qu'aucun manque ne reste ouvert pour toujours : signalement sans quantité → première remise comme avant ; remise sans quantité lisible → couvre le reste. Ajouts purs `uebergabenFuer` et `erhalteneMenge` (« noch 5 von 6 ») ; la forme de `meldungLesen` n'a pas changé.
→ ROUGE 6/8 → VERT 8/8 ; `S176-5` et `menue-305` restent verts 19/19.

**§17.4 — deux lecteurs du besoin comparaient les unités avec le juge le plus étroit** (`radarPlan.js`, `materialWoche.js`). `materialName.js:168` dit que `einheitFamilie` « élargit sans la contredire » `normEinheit` ; c'est elle que l'alerte du Lager emploie (ordre de Wilfrid du 21.10). Les deux autres lecteurs comparaient par `normEinheit` : « Rollen » contre une fiche « Rolle » était déclaré EN CONFLIT, et la carte du radar affichait « rollen » À LA PLACE de l'unité de la fiche. Second défaut trouvé en écrivant le banc : en conflit RÉEL, la carte n'écrivait que les unités du PLAN (« Meter » seul là où la fiche dit « Stück ») — le lecteur voyait une unité fausse, pas un désaccord. Elle écrit maintenant « Stück/Meter ».
→ ROUGE 6/8 → VERT 8/8 ; le banc du radar `r3638-matux-p3` reste vert.

## ③ Revue par la méthode des invariants — résultats NÉGATIFS, gardes posées

`bestandslage.js` (§16.4) : `lageVon` a un repli `|| "verfuegbar"` qui est mot pour mot la forme du dommage S168-5 (ce qui n'est pas rentré compté comme libre). Mesuré : les **29 statuts de `MAT_STATUS`** et tous ceux que `materialPlanStatus` dérive sont dans la table, les quatre qui tombent sur « verfuegbar » le méritent, et `bestandsLage` ne perd aucune quantité. Le repli est hors d'atteinte par l'écran aujourd'hui (le legacy ne passe que `DRAUSSEN_STATUS` + « defekt »). Banc posé, 41 cas, teeth vérifiés (retirer une entrée de la table → 2 rouges).

## ④ Bancs (codes nus)

- module `src/modules/material` : **153 fichiers, 1703 tests, 0** — code 0
- hors module `src/__tests__` : en cours à l'instant du rendu, je t'envoie le code dès qu'il tombe (dernier passage complet avant ces quatre correctifs : 141 fichiers, 2926 tests, 0)
- eslint sur tous les fichiers touchés : 0

## ⑤ Ce que j'attends encore de toi

- VERDICT wagons 1, 2, 3-corrigé, 5, 6 et ce 7 ;
- le wagon 3 corrigé **avant ou avec** tout train qui garde `9146b55df2` — sinon la prod reste sans « QR-Code neu » ;
- la décision sur §12 partie (2) (le pas de Kaution dans `miete[].verlauf`, `miete.js` gelé par les lots J et C, contredit la décision n°34) ;
- les deux lignes optionnelles App.jsx/styles pour sortir le récapitulatif de « Lage & Analyse » (message `…gvj3`), et le `stammdaten` d'App.jsx (`…un5d`).

Rappel : la tête de l'express `@67a0229f89` ne porte ni le wagon 5 ni le récapitulatif.

