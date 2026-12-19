# besoins/rouges-tete-3 — BESOIN COMPTE 1 (I141)

Tête de référence : `reprise/pose-1218-n-essai` @ **f6dfbfac68**. Les deux patchs ont été vérifiés avec `git apply --check` sur cette tête.
Chaque banc a été joué seul, avec `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin. Le grep `failed|skipped|:: *$` est vide sur chaque journal vert.

## 01-v2krise-commentaire-supabase.patch (zone interdite v2/ansicht/krise, C1)
- **Quoi** : `src/modules/v2/ansicht/V2Krise.jsx`, ligne 15. Seul un commentaire change : `(déposée par src/supabase.js)` devient
  `(déposée au démarrage par le client de données)`. Aucun code ne change, et le rendu reste identique à l'octet.
- **Cause exacte** : la garde ⑤ de `src/modules/v2/ansicht/__tests__/ecrans-172-1217.test.jsx` (l.209) cherche
  `/supabase|\/lohn|…/i` dans le texte entier de chaque fichier de v2/ansicht, commentaires compris. Le mot est entré avec le
  commentaire A61 (C) de **85e604e10d** (C1), posé par la **fusion 151 (2cb70f40e7)**. Le commit suivant, 8b4de4a5f9, a nettoyé
  « import( » et le nom du client dans les autres commentaires, mais pas celui-ci.
- **Garde** : intacte. Pas d'exception, seul le commentaire est reformulé.
- **Application** : `git apply docs/plan-1217/compte2/besoins/rouges-tete-3/01-v2krise-commentaire-supabase.patch`

| banc | tête seule UTC / Berlin | tête + 01, UTC / Berlin |
|---|---|---|
| ecrans-172-1217.test.jsx | 24/25 / 24/25 (⑤ : V2Krise.jsx) | 25/25 / 25/25 |
| krise/krise-voll-1218.test.jsx | — | 24/24 / 24/24 |
| krise-selbst-1217.test.jsx | — | 22/22 / 22/22 |

## 02-recette-r33-deposants-apptor.patch (zone interdite v2/recette, C1)
- **Quoi** : `src/modules/v2/recette/__tests__/recette.test.js`, cas R33 « clés AUS : aucun fichier de l'app n'importe la V2 ».
  Il reçoit la même exception étroite que celle choisie par C1 pour lot6-konvergenz à la **fusion 218** (`DEPOSANTS`) : les déposants de la porte
  `kern/appTor.js` (supabase.js, FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js, vernetzung/ausfuehren.js) ne sont admis
  que si leur SEULE importation de v2 est `import { appTorSetzen } from "…/v2/kern/appTor.js"`. Tout autre importeur reste rouge.
- **Cause exacte** : A61, porte commune. ff1328994c (supabase.js, FaulerBildschirm) et cead9902aa (rechte.js, fixProfileSicht1216)
  sont entrés par la **fusion 130 (910c98ab13, 1eac85cb73)** puis la fusion 167. R33 n'avait pas été mis à jour, alors que lot6 l'a été à la fusion 218.
- **Contre-épreuve** : j'ai ajouté `import { verdikt } from "../modules/v2/kern/verdikt.js"` à rechte.js : R33 est redevenu ROUGE (fichier remis ensuite).

| banc | tête seule UTC / Berlin | tête + 02, UTC / Berlin |
|---|---|---|
| recette/recette.test.js | 22/23 / 22/23 (R33) | 23/23 / 23/23 |

## Sans patch : décision COMPTE 1
- **kern/kern.test.js** (« jede Datei des Kerns : kein supabase, kein Paket, kein Netz ») : rouge depuis la **fusion 130**
  (A61, 1eac85cb73). `kern/appFaul.js` importe le paquet `react`, et `kern/appTor.js` expose `appSupabase()` et la clé `"supabase"`, dans le code et pas seulement en commentaire.
  Ajouter les deux fichiers à la liste fermée ne suffit pas : la vérification `reinheit` relève « Paket react » et « nennt supabase ».
  Je n'ai pas trouvé de correctif qui laisse la garde intacte et qui soit local. Les deux options : (a) sortir `appTor.js` et `appFaul.js` de `v2/kern`, par exemple
  vers `v2/tor/` : cela touche les déposants, environ 7 hôtes v2/ansicht dont ergebnisHost (zone interdite), et les listes
  DEPOSANTS de lot6/recette ; (b) une décision explicite de C1 d'admettre la porte dans le Kern. À trancher par C1.
