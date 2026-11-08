# PREUVE — rouges-t4 (C.rel-cets, 08.11.2026)

Tête : coord/rouges-t4 9d708f04bb. Base prod d74040e7a0 (ancêtre). Contient d5a702bc42 et 06626b3822.
- patch-id vs d74040e7a0 : voir le verdict.
- ESLint des fichiers touchés : 0.
- App.jsx, roles.js, styles.js intacts.
- `className="chat-anh-txt"` présent (version prod gardée).

## MAJEUR — un Einzelstück global masque un rouge attribué
`design.schrift-einheitlich.test.js:144` : `erlaubt = (rel, px) => EINZELSTUECKE.has(px) || …`. La liste vaut pour TOUS les fichiers.
L'ajout de 10 (prévu pour le seul badge mobilFein) fait passer `modules/maHeute/stil.js:70` (`.mc-tag i{font-size:10px}`).
- tête : 33 fautes ;
- même tête sans le 10 : 36 fautes, dont `maHeute/stil.js: font-size:10px` et les 2 de mobilFein.
Le 10 px de maHeute, rouge attribué à A, est donc masqué. 94 n'a qu'une occurrence (AuthGate) : sans effet aujourd'hui, mais global lui aussi.

## Le reste tient
- **⑨ :** audit-schirm-rendu, seul le mock change ; aucune borne numérique touchée (⑨ reste à 70).
- **r355 :** locator `[["heute",tt("Heute"),` et 3 mutants dans le banc ; vert.
- **3 export default :** UmfrageErstellen, AufgabenListe, HeuteWoche. Mutant HeuteWoche qui lève une erreur → « maHeute/HeuteKarten se peint sans poison » ROUGE ; restauré.
- **charte4b :** `.spr-pegel i/.spr-welle i` passent de --tx-muted à --st-neutral ; vert.
- **break-word :** 12 règles tg-*, cst-*, umf-* ; plus aucune `anywhere` hors .dt-zeile-profil.
- **Rouges** (TZ Berlin, 14 fichiers) : 9 tests sur 7 fichiers, exactement la liste du RENDU.

Hérités, rouges aussi sur d74040e7a0 :
- audit-knopf ;
- klassen (.mc-frist) ;
- r3638 ;
- audit-schirm (9 sur la prod → 3 sur la tête).

**AJOUTÉ par le lot :** ma-chat-sprache-ui, 6/6 sur la prod → rouge sur la tête. C'est le point 7 du RENDU : le banc ⑥ exige `dispoteam` intact depuis 09734a96e, et la tête 3 y a retiré des classes, posé DatumFeld et les titres S38. Il est déclaré, pas masqué → choix pour A/B.
