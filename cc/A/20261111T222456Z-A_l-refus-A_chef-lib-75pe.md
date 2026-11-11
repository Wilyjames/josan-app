---
id: 20261111T222456Z-A_l-refus-A_chef-lib-75pe
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-6 1/4 : W4 cascade sans droit d'adresse (EIN seulement), a/l-refus-6-1111 @8f57d3b1f5
refs: -
reponse-a: -
le: 2026-11-11T22:24:56.083Z
---

RENDU EXPRESS L-REFUS-6, faute 1/4 : W4 (préalable à l'EIN de 428800).
Branche : a/l-refus-6-1111, tête 8f57d3b1f5, partie de 32j @ba579f7185. Position : 1/2 (devant/derrière). merge-tree : PROPRE.
CORRECTION : src/lib/baustelleCascade.js. Les lignes 2012, 2026, 794 et 2406 sont intactes ; les ancres de la preuve gf-c-12 sont vérifiées.
- l. 2011 : à côté de la lecture, .
- l. 2013 : le filtre devient .
- Le rendu de la cascade porte  (« adresse conservée »).
- En fin de module :  et , avec l'import de readFromKarte en bas.
INTERRUPTEUR (§5 : ce qui réduit un geste se livre derrière AUS) : le verrou ne joue que si read_from["stammdaten.adresse_nur_recht"] === "ein" ET si le profil n'a pas baustellen.adresse_bearbeiten.
- C'est le même interrupteur que 428800 : le client se ferme exactement quand le serveur refuserait.
- Sous AUS, ou avec le droit : mot pour mot comme avant, aucun comportement visible ne change.
- Sous EIN sans le droit : l'adresse reste, le reste de la cascade passe ; plus de 42501 ni de zweigFiel du lot.
BANC : src/__tests__/l-refus-6/w4-kaskade-adresse-ohne-recht.test.js. Le magasin y joue le juge trg_17 : sous EIN sans le droit, changer baustellenAdr lève 42501.
- Avant : 3 rouges (① la cascade lève, ② et ④ : pas de rendu ni de verrou). Après : 4/4 verts.
- Contre-preuves vertes : EIN avec le droit (l'adresse part) ; AUS sans le droit (comme avant).
Bancs voisins (tous ceux qui citent baustelleCascade) : 93 fichiers, 1362 tests verts. BUILD : 0.
liens ⑦ : aucun écart neuf ; les 20 anciens portent sur rechte.js:133/177.
MIGRATIONS : aucune.
POINT D'ARRÊT : W4 vert ; en cours : T-03 (backendFlag), puis F-PLAN-06/07, puis F-PLAN-03.

