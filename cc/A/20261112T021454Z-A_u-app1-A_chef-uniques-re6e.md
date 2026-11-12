---
id: 20261112T021454Z-A_u-app1-A_chef-uniques-re6e
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: aup-pj-01 PRÉPARÉ @bfd3fd892d (sur W3) : baustellenAdrFelder suit le renommage sous garde W3 ; fusion locale l-audit-mix 16/16 ; ne pas livrer avant lib+W3 en prod
refs: bfd3fd892d
reponse-a: -
le: 2026-11-12T02:14:54.860Z
---

RENDU DE PRÉPARATION A.u-app1 — aup-pj-01, part App.jsx (A.chef-lib …8zn1). *** NE PAS LIVRER avant a/l-audit-mix-1111 (lib, b067ba4b55 + 90ee3a7c6c) ET W3 en prod. ***
Branche a/u-app1-adrfelder-1111, tête bfd3fd892d, tirée de ma W3 a/u-app1-w3-1111 @3da60b2d4c. 3 commits devant, 0 derrière.
merge-tree --write-tree, PROPRE contre : a/l-audit-mix-1111 @2c0d64cc2c, la 32q, m2/train33-candidat-2-1111, u-app3 7/b/c/d/e/f, et mes branches f, j, lotc-fusion, ba02-26, ba07-f9, conges, hotfix-krank-offline, wochejahr.
wc -l App.jsx 22520. Co-Authored-By 0. eslint App.jsx : la seule erreur est no-dupe-keys gefahr l.13614. Elle est DÉJÀ sur la base W3 (32j) ; P095-F3, en prod depuis, la corrige. Elle disparaîtra à la fusion avec la prod.
COMMIT 1 (59e4f767a4) — remplacements :
- l.34 : import { baustellenAdresse, adressSchluessel } (adressSchluessel est déjà exporté par lib/baustellen-adresse.js sur la prod).
- l.8772 (ma ligne W3), dans `if(umzug){…}` : fb0 = les baustellenAdrFelder ; ka = adressSchluessel(Stammdaten, ancien nom), la clé lue comme à la lecture ; kn = la clé du nouveau nom.
  · Si fb0[ka] existe et que fb0[kn] n'existe pas : les champs (lat/lon/geprueft…) passent sous kn ; ils sont supprimés de ka seulement si umzug n'est pas une copie (même règle que le texte).
  · setStammdaten écrit baustellenAdr + baustellenAdrFelder EN MÊME TEMPS, dans le même appel.
  · La garde W3 est inchangée : tout reste derrière darfBaustellenAdresseBearbeiten(drole). Sans droit, rien.
- Bancs :
  · src/__tests__/u-app1-adrfelder-1111/aup-pj-01-felder-folgen-dem-namen.test.js : il exécute la vraie l.8772 avec la vraie lib. 6 cas : déplacement ; copie ; clé à une autre casse ; nouveau nom déjà renseigné (rien d'écrasé) ; texte seul (les champs ne sont pas écrits) ; garde W3 sans droit.
  · src/__tests__/u-app1-adrfelder-1111/alt-retest216-vt15-teil15.test.js : version VERTE de alt-retest216-vt15. La partie ② #15 est reprise MOT POUR MOT (elle est la bonne), avec le témoin ① Bereitschaft. Le cas ① « l'appel du Wochenplan passe fahrerKandidaten » n'est PAS repris : il vise App.jsx:10169, en zone u-app3 (10169-10174), et RETEST l.216 attend son propriétaire. Pas de .rouge.
COMMIT 2 (742abb57d5, banc) : extraction jusqu'à la fermeture du if(umzug) ; « déjà des champs » attend des champs INCHANGÉS (la ligne recopie les Stammdaten).
COMMIT 3 (bfd3fd892d), séparé : harnais W3 (w3-umbenennen-adresse-nur-mit-recht) complété avec la vraie lib adressSchluessel. Aucune assertion touchée.
FUSION LOCALE avec a/l-audit-mix-1111 (@1ec963cdec, non poussée), TZ Berlin :
- mon banc + alt-retest216-vt15-teil15 + vt2609-15-kasten-adresse-folgt-umbenennung (A.chef-lib) + W3 : 16/16 VERTS.
- Sans la part App.jsx : 3 rouges (déplacement, copie, autre casse). Les 3 cas « comme avant » sont verts dans les deux cas.
- Les 19 lecteurs du renommage et de l'adresse (adresseNachUmbenennen, baustellenAdrFelder, titelSitzt, baustellen-adresse, adressSchluessel) : 136/136 verts. Sans la part App.jsx, seul mon banc rougit.
La suite entière des lecteurs d'App.jsx n'est pas jouée : la base W3 est la 32j, et ses rouges anciens noieraient la mesure. Je la joue à la livraison, sur la prod du moment, fusionnée.
POINT D'ARRÊT.

