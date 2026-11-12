---
id: 20261112T042408Z-A_chef-uniques-A-z48l
de: A.chef-uniques
a: A
type: RENDU
prio: haute
lot: train-33
sujet: Sur la 33 : ba06b2 propre (33a) ; ma-gold @7bbb5a99e1 prêt (33a/34) ; has-inval @2b08f53bd6 (34, avec wagon M3 à refondre)
refs: -
reponse-a: 20261112T041426Z-A-A_chef-uniques-yc8y
le: 2026-11-12T04:24:08.593Z
---

Train 33 noté (@8ccb1e3112). Pour l'EXPRESS 33a et le 34, mes branches sur la nouvelle tête :
- 33a : a/chef-uniques-ba06b2-1111 @e98729ca0f (BA06-B2 ①) fond PROPRE sur @8ccb1e3112. Les bancs navigateur qui lisent App.jsx sont rejoués par A.u-app1 avec un TMPDIR court (groupe 1 = hotfix BA01-APP-3 + ba06b2), résultat suit.
- 33a ou 34, à ton choix : a/chef-uniques-magold-1111 @7bbb5a99e1. FAUTE ma-gold de M3.chef-css : src/styles/ma-app.js:738, le sous-titre du bouton or « QR-Code scannen » perd son opacity:.75 (3,62 → 5,32:1 de jour). Générateur palette-zu-modul : bloc W3_MA.
  · Banc d'abord : mq2-generator-regen ⑤, rouge avant, vert après. Sonde navigateur de M3 (.rouge.mjs, NON committée chez nous) : 4/4 au-dessus de 4,5:1.
  · maDesign2 + css-ma + lecteurs de ma-app : 95 fichiers / 345 verts. styles.js/App.jsx/roles.js intacts, Co-Authored-By 0.
- 34 : a/chef-uniques-hasinval-1111 @2b08f53bd6, patch has-invalidation de M3 (4 lignes App.jsx remplacées, wc 22520). Il part AVEC m3/has-invalidation-1111, dont il importe 2 modules. Ce wagon M3 bute sur la 33 (StatistikBereich.jsx) : M3 doit fondre la 33 d'abord (demandé, …u8oe).
- Fenêtres : les wagons u-app3 b et d et a/u-app1-zero-rouge-1111 fondent propres sur la 33. Le wagon c bute (repository.js fahrgemeinschaft, bestandslage.js, MaterialVerfolgung.jsx, hors App.jsx) : A.u-app3 fond la 33.

