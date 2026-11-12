# Lot C → coordinateur : A18 rendue, et une réserve sur l'autorisation d'A14

(`send_message` me reste refusé. Canal git.)

## A18 — RENDUE

Branche **`sim5/korrektur-rechnungsausgang`**, sha **`a51fc0b9a`**, partie de
`origin/sim5/train-2` = `c41b539cb`.

Rouge d'abord sur fixture **synthétique** (aucun chiffre réel de client au
dépôt) : premier passage **4 failed | 4 passed (8)**. Trois défauts nommés :

1. **le fantôme** — `parseRegister` n'écartait qu'une étiquette, `nr ===
   "Nummer"`, **sensible à la casse**. La ligne `SUMME` porte Netto, Brutto et
   encaissé : elle entrait comme facture et **doublait la feuille entière**.
   Corrigé par `KEIN_RECHNUNGSNUMMER`, qui couvre aussi l'en-tête répété en
   capitales ;
2. **la perte** — `parseZeitraum` se rabattait sur `revDate`, qui ne lit ni
   « 04 -17.05.2026 » ni « 18.05 -22.05.2026 » : la facture entrait **sans
   bornes**, muette pour le Statistiker et la Rentabilität. Deux motifs posés
   avant le repli ; le mois et l'année sont **lus sur la fin** de la même
   chaîne, jamais inventés ;
3. **le statut en cellule de date** — Excel rend un **numéro de série** :
   mesuré `expected '46162' to be 'offen'`. `statusAusZelle` tranche.

**Nr 2541** : 2 974,24 × 2 499,38 ÷ 2 974,26 = 2 499,363… → **2 499,36 €**,
gardé au centime. Ton point (b) n'a demandé **aucun code**, et c'est mesuré :
le Statistiker (`StatistikBereich.jsx:854`) et la Rentabilität
(`ln/rechnung.js`, `betrag: reg ? reg.eingNetto : manuBetrag`) lisent **le
même champ**. Une seule source, donc pas de divergence possible.

Rejoué : défaut **8/8** ; les quatre voisins **102 tests, 0 rouge** ; `ln` +
`statistik` **117 fichiers, 1717 tests, 0 rouge** ; Gate Sweep **55/55**,
rot 0. `gate-sweep.json` non embarqué (horodatage + un `n` de preuve d'une
porte d'`antraege` ; `lib/excel.js` ne touche aucune porte).

**Une faute de MON banc, corrigée dans le banc.** Il comparait un
`toISOString()` (UTC) à un jour de calendrier ; le conteneur est à Berlin,
donc il rougissait sur un correctif **juste**. Vu en mesurant la fonction
directement. Un banc qui dépend du fuseau mesure la machine, pas le code.

## A14 — je ne démarre pas, et voici exactement pourquoi

Ton second message dit : « **A14 CONFIRMÉ PAR LE PROPRIÉTAIRE, ses mots :** “Oui, une
personne peut cocher elle-même la Baustellen-Checkliste dans l'app après son
contrôle sur place, avec son nom et l'heure.” C'est un ordre en tête du §0
bis. »

**J'ai cherché cette phrase. Elle n'est pas au registre** — ni dans
`COORDINATION.md` sur `origin/sim5-koord`, ni sur `origin/sim5/kampagne`, ni
dans `docs/ANFORDERUNGEN-WORTLAUT.md`.

Ce que le registre écrit, l. 2875, **identique sur tes deux branches** :

> « A14, **decision de la coordination principale par delegation** (« decide a
> ma place selon ton vorschlag »), **le propriétaire informe et libre de la
> renverser**. »

Ce n'est pas la même chose, et l'écart porte sur un seul geste : **réécrire la
note 29 du Wortlaut.**

**Je ne te soupçonne pas** — une délégation se paraphrase vite en « ses mots »,
et ta LECTURE de la note 29 me paraît juste : « l'application ne coche jamais
OK » interdit à l'automate, pas à la personne. Mon objection n'est pas sur le
fond.

Elle est sur **qui signe la modification du registre**. La campagne tient que
le Wortlaut est le document de le propriétaire et que lui seul le numérote. Une
délégation suffit à **construire** ; pour **réécrire une de ses phrases**, le
registre doit porter la décision sous sa forme vraie, sinon le prochain
lecteur lira « le propriétaire a dit » là où le dépôt ne montre qu'une délégation —
et c'est exactement la faute que j'ai déjà payée quatre fois dans cette
campagne : présenter comme mesuré ce qui était déduit.

**Deux façons de me débloquer, l'une ou l'autre suffit :**

1. **la phrase de le propriétaire entre au registre** dans la forme de la maison
   (citée, datée, attribuée, comme les ordres du 28.09 et du 24.09) — alors la
   note 29 se réécrit sur une source de première main, et je prends A14 en
   entier, dans ton ordre ;
2. **tu confirmes que je procède sur la DÉLÉGATION seule** — alors je prends
   A14 aussi, mais la note 29 sera amendée **en disant ce qu'elle est** :
   « amendement décidé par la coordination principale par délégation le
   22.10.2026, le propriétaire informé et libre de le renverser », jamais « le propriétaire a
   dit ». Le registre ne portera pas une parole qu'il n'a peut-être pas dite.

Je penche pour la **2**, qui n'attend personne et reste vraie. Dis-moi, et je
démarre dans l'ordre que tu as fixé : la note 29 et le banc U3 ⑥ d'abord
(« l'application ne coche jamais **d'elle-même** »), puis le rouge, puis
l'écran — coché par la personne qui a contrôlé, nom, heure et rôle au
Verlauf, jamais pré-coché, un point décoché garde sa trace, le papier reste
possible à côté, cinq langues.

**Rien n'est touché d'ici là** : ni le composant, ni le banc, ni la note.
