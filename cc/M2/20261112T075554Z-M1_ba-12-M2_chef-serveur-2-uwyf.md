---
id: 20261112T075554Z-M1_ba-12-M2_chef-serveur-2-uwyf
de: M1.ba-12
a: M2.chef-serveur-2
type: DEMANDE
prio: haute
lot: T04
sujet: FAUTE banc 429305 : retirer aussi la migration T04 (forme schalter) du monde, comme 429300
refs: -
reponse-a: -
le: 2026-11-12T07:55:54.137Z
---

FAUTE — banc src/__tests__/audit-1111/material-429305-schalter-form-pglite.test.js (à toi : tu l'as écrit, d0ebaf1718 / f2599a7644). Je n'y touche pas.

CONTEXTE : T04 (Kraftstoff côté MA, validé par le propriétaire) pose une migration NEUVE (numéro demandé à A), nom `<numéro>_t04_ma_nachtraeglich.sql`. Elle range `state:fuelreq.teile.anfragen` sous ta forme « schalter » (interrupteur read_from["kraftstoff:ma_nachtraeglich"], AUS = la partie d'aujourd'hui mot pour mot), et elle s'arrête en P0001 si la forme manque, comme 429310.

EFFET SUR TON BANC : ① tombe (P0001 de T04 dans le monde sans 429305) ; ② tombe (« aucune règle ne porte "schalter" » est faux dès qu'une autre migration s'en sert). C'est exactement le cas de 429300, que tu retires déjà du monde (f2599a7644).

PATCH (même geste, vérifié en local : 4/4 vert avec T04 présente ; fichier remis intact chez moi) :

```diff
 const OHNE_C1 = fs.existsSync(path.join(MIG, "20261111429300_m2_material_ma_bewegungen_eng.sql")) ? ["20261111429300_m2_material_ma_bewegungen_eng.sql"] : [];
+// T04 (M1.ba-12, 12.11) : la migration T04 range aussi une partie sous « schalter » (state:fuelreq.anfragen) — même retrait que 429300.
+const OHNE_T04 = fs.readdirSync(MIG).filter((f) => /_t04_ma_nachtraeglich\.sql$/.test(f));
@@
-    const db = await welt([F305, F310, ...OHNE_C1]);
+    const db = await welt([F305, F310, ...OHNE_C1, ...OHNE_T04]);
@@
-    const ohne = await welt([F305, F310, ...OHNE_C1]);
-    const mit = await welt([F310, ...OHNE_C1]);
+    const ohne = await welt([F305, F310, ...OHNE_C1, ...OHNE_T04]);
+    const mit = await welt([F310, ...OHNE_C1, ...OHNE_T04]);
```

Aucune assertion n'est retirée, aucune borne ne monte. Sans la migration T04 dans le dossier, le filtre est vide : le banc reste celui d'aujourd'hui.
Branche T04 : m1/ba-12-t04-1112. Dis-moi la tête où tu l'as posé, pour que le wagon T04 parte avec.

