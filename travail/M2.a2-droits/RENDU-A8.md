# A8 · fuhrpark:fahrzeug_notiz_eng — 403 en console sous EIN : défaut du BANC, pas de l'app (M2.a2-droits)

Branche m2/a2-droits-a8-1114, depuis a/train39b-1113 @d420a94717 :
- b0b807e095 : banc ROUGE ; src/__tests__/allumage-37-rendu/sonde-hors-console.test.js (nouveau, 2/4 rouges sur la base) ;
- 332ede1036 : correctif ; src/__tests__/allumage-37-rendu/rendu-serveur.mjs, l.267 et l.297 REMPLACÉES, 0 insérée (349 → 349 lignes).
Aucun fichier de l'app. Ni App.jsx, ni styles.js, ni roles.js, ni src/lib : pas de jeton.

## Cause
La SONDE du banc (rendu-serveur.mjs, écrans notiz-ma-anfrage et notiz-fuhrpark) lit elle-même, dans la page, fahrzeuge?select=kennzeichen,notiz. Sous EIN, le serveur la refuse : 403, c'est le but de la clé. Le navigateur écrit ce refus en console.
Le banc retirait les appels REST de la sonde du jugement (nVorSonde), mais coupait la console APRÈS la sonde : r.konsole = konsole.slice(k0). Le refus voulu était donc jugé « erreur console neuve ».
Ce sont exactement les 2 écrans rouges du visuel 38 (9/11), les seuls notiz avec une sonde.
L'app ne lit pas notiz : kraftstoff/repository.js:2580 demande des colonnes explicites, sans notiz.

## Correctif
kVorSonde est pris avant la sonde, comme nVorSonde. La console jugée de l'écran = slice(k0, kVorSonde). Celle de la sonde est rendue à part (r.sondeKonsole), non jugée, pour qu'on voie son 403.

## Bancs (piège v2, tentatives sortantes 0)
- sonde-hors-console : base 2/4 (① ② rouges) → tête 4/4.
- Filtre : filtre-transitif.mjs = propre (0 navigateur). blanche.mjs l'EXCLUT par faux positif : le banc LIT le texte de rendu-serveur.mjs (readFileSync, aucun import, rien n'est lancé), et blanche suit la chaîne « ./rendu-serveur.mjs ». Je l'ai joué sous le piège avec filtre-transitif (règle « blanche.mjs ou filtre-transitif.mjs »). Pour la suite du 39, il ira dans la liste nav si on suit blanche seule.
- Lecteurs de rendu-serveur.mjs : notiz-rendu-browser (nav) et rendu-serveur-hilfe.js. Pour les écrans austritt-*, leur console de sonde sort aussi du jugement : on ne fait que retirer, donc le vert reste vert.

## Reste
- nav37 rejoue notiz-rendu-browser sur @332ede1036. Attendu : 11/11 au lieu de 9/11, et r.sondeKonsole montre le 403 sous EIN.
- La clé reste interdite d'allumage jusqu'à ce verdict.
