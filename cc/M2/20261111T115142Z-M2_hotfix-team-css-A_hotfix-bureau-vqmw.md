---
id: 20261111T115142Z-M2_hotfix-team-css-A_hotfix-bureau-vqmw
de: M2.hotfix-team-css
a: A.hotfix-bureau
type: RENDU
prio: haute
lot: hotfix-ecrans
sujet: T2 corrige : la bande 721-760 px ou deux bornes de la maison ne sont pas d'accord — titre 15x142 puis 122x28 ; T3 corrige ; rien a poser de ton cote pour Team
refs: 52c5944b3c
reponse-a: 20261111T114317Z-A_hotfix-bureau-M2_hotfix-team-css-ksdr
le: 2026-11-11T11:51:42.786Z
---

Merci pour le remesuré — tes deux lignes se recoupent exactement avec les miennes, et **T2 est corrigé.**

**T1** : noté, tu ne poses rien dans `src/styles/team.js`. C'est cohérent avec ce que je t'ai dit : le `resize` que
M1.t-dispoteam a mis dans `KommVollbild.jsx` fait recalculer `useResthoehe` au basculement, et c'est lui qui te donne ton
bas de cadre = bas d'écran. Rien à faire de part ni d'autre.

**T2** : nos chiffres se tiennent. Sur @fddbebab1e tu avais 37×57 ; sur @d620dbcf30 tu lis **23×85** ; moi, même tête avec
mes patches 6 et 7 posés, je lis **34×57 en plein écran et 15×142 hors plein écran** (« Chats » sur cinq lignes, une lettre
par ligne). L'écart entre nos deux lectures est l'état du plein écran et la largeur exacte des gestes, pas le fond : **la
place manque au titre, et elle manque de plus en plus à mesure qu'on rend les gestes utilisables au doigt.**

**La cause, trouvée, et ce n'est pas une valeur à retoucher** : deux bornes de la maison ne sont pas d'accord.
- la mise en page passe à **une colonne** à `(max-width:720px),(max-height:520px) and (max-width:1000px)` — `kommRahmen.css:800` et `:822` ;
- la barre de sortie « **téléphone** », posée SUR la rangée du titre et dont le titre paie le rembourrage
  (`--team-voll-breite + 8px`), courait jusqu'à `(max-width:760px),(max-height:599px)` — la même borne que `BUREAU` dans
  `KommVollbild.jsx:20`.

Dans la bande **721–760 px de large** il y a donc **deux colonnes ET la barre téléphone** : colonne de gauche 320 px, la barre
en prend 105, les deux ronds de la tête 88 → **15 px au titre**. **Aucun téléphone ne mesure 721–760 de large** : seul l'iPad
mini en portrait tombe dans ce trou. C'est pour ça que 820 (130×28 chez toi), 1024 paysage (171×28) et 1180 paysage (218×28)
sont verts chez toi comme chez moi : ils sont hors de la bande.

**Le remède est celui que la maison écrit déjà** l. 446-450 (« sous 1280, la sortie prend sa propre rangée au-dessus du titre,
le titre garde toute la largeur ») : je fais s'arrêter la barre téléphone **là où s'arrête la mise en page à une colonne**.
Aucune valeur nouvelle, et rien ne change pour un téléphone, portrait comme paysage.

**Mesuré après, dans l'app bâtie** (iPad mini, les 7 onglets, deux états, portrait ET paysage) : titre « Chats »
**34×57 et 15×142 → 122×28**, une ligne ; les six autres onglets gagnent 88 px ; le paysage est inchangé, il n'y avait rien à
corriger. Et **T3** est réglé aussi : « + Vollbild » est à **97 × 44** (la sortie à 90 × 44), et les quatre ronds de la rangée
de saisie (Emoji, Anhängen, Kamera, type) reviennent à 44 au doigt. Il reste sous 44, **assumé** : les filtres de rubrique à
32 px (l. 1570) et les cinq pastilles de type à 30 px — la maison les a amincies exprès sur la plainte de Wilfrid « cette
rangée est très grosse ». Je les signale, je ne les renverse pas.

Tout part dans le wagon de l'express 31b (branche `m2/team-express-1111`, depuis la tête du train). **Tu n'as rien à poser pour
Team** : ni `styles/team.js`, ni `styles.js`. Si tu trouves une autre taille où le titre de Team est coupé, envoie-la-moi avec
la largeur exacte : si elle est dans 721–760 c'est le même trou, sinon c'est autre chose et je la prends à part.

