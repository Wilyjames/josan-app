---
name: system-health-onze-controles-alimentes
description: "24.09 (fcadf2fb, banc n°448) : ⑤ Meldungen et ⑥ Aktionen enfin alimentes, les ONZE controles du §13.2 ont leurs donnees ; ordre de le propriétaire « toutes les portes doivent etre mesurees » → constat neuf tore_ohne_messung"
metadata:
  type: project
---

**EN PRODUCTION LE 24.09 a 07h49**, commit `70e977ec` (contient `fcadf2fb`),
paquet `index-C6cFlrZZ.js`, bascule portee par la fenetre Gate Sweep, suite
complete verte (1 604 fichiers, ~21 000 tests). Verifie par le contenu :
`App-DcG-Is6u.js` IDENTIQUE OCTET POUR OCTET entre staging et production
(2 524 742 o), temoins `tore_ohne_messung` = 1, « erklärt befreit » = 1,
`notifv2` = 3, `ma:*` = 1, `konto:` = 3.

**CE QUI ETAIT FAUX PENDANT DES MOIS.** Le §13.2 declare onze controles ; deux
se disaient « nicht geprueft » depuis l origine. Pour ⑤ le motif ecrit dans
l ecran etait « la cloche est par profil : pas de vue globale ici ». C etait
vrai de l API du depot (`list(who)` ne rend que ce qui revient a UNE personne)
et FAUX du magasin : toutes les cloches vivent dans `state:notifv2`, un seul
tableau, et chacune porte son adresse. **La vue globale existait, elle n etait
pas demandee.** Lecon generale : un « impossible » ecrit dans un commentaire
decrit souvent une API, pas le monde.

**ORDRE DE LE PROPRIÉTAIRE, 24.09 : « toutes les portes doivent etre mesurees ».**
Ma premiere version de ⑥ ECARTAIT les sept portes dont le controle AUDIT du
Gate Sweep vaut « ohne ». Les ecarter, c est faire disparaitre la question au
lieu d y repondre. Desormais trois etats et trois seulement : elle trace, elle
ne trace pas, ou elle est DISPENSEE avec le code de sa dispense ; et un constat
NEUF, `tore_ohne_messung`, rougit sur toute porte sans verdict ni dispense
ecrite. Aucune dans le registre du jour, mais le trou est ferme.

**QUI A FIXE LES DISPENSES** (sa question, et la reponse est dans le depot) :
la liste `BEKANNT` du banc n°158, et deux d entre elles par LE PROPRIÉTAIRE lui-meme
(Q8 : une LECTURE ne va pas au Verlauf universel). Il avait deja serre cette
vis le 11.09 (« tout doit etre documentable ») en sortant deux noms de la
liste. Codes : P0 liste BEKANNT, P2 quittance de lecture (Q8), P3 cloche sans
ecriture, P5 primitive de stockage dont l appelant trace lui-meme.

**How to apply:**
- ⑤ se lit par la PORTE de la maison (`sGet(KV_NOTIF_V2_KEY)`), jamais dans
  `speicherSnapshot()` : cette photo est un CACHE, conclure « tout va bien »
  dessus serait un faux vert. Les adresses valides exigent LES DEUX sources,
  salaries ET comptes ; sans les comptes, toute adresse `konto:` passerait pour
  morte et le controle accuserait l app d une lecture manquee.
- ⑥ ne refait pas le jugement du Gate Sweep, il le LIT, et il DIT sa source et
  sa date : un ecran qui tairait la date ferait passer une photo pour un direct.
- **Deux fichiers de la maison s appellent `sammler.js`** (diagnose et
  statistik) et le paquet ne garde qu un nom de morceau : `sammler-*.js` en
  ligne est celui des STATISTIQUES (lagerwert, kostenAusKraftstoff). Le
  diagnostic voyage dans `App-*.js`. Cinq minutes perdues a chercher au bon
  endroit le mauvais fichier.
Lie : [[garde-fou-cache-manque]], [[declencheur-manquant]],
[[un-verdict-ne-parle-pas-au-nom-de-l-app]], [[banc-nest-pas-navigateur]].

**SUITE DU 24.09 — LE CABLAGE AVAIT DEUX TROUS, TROUVES A L ECRAN.**
1. ⑥ restait « nicht geprueft » EN LIGNE apres la bascule de 07h49 :
   `diagnoseDaten()` ne recopiait pas `q.aktionen`. Le controle et son banc
   etaient justes, c est LA CHAINE qui perdait la donnee. Repare par la fenetre
   Gate Sweep (`ed59019e`), avec un banc de chaine.
2. ⑤ pouvait rendre un VERT QUI NE MESURAIT RIEN : il ecarte une cloche si son
   adresse est vide OU si la liste des adresses valides est non vide et ne la
   contient pas. Liste manquante = ensemble vide = seconde condition jamais
   declenchee ; il ne restait qu un controle de chaine vide, et l ecran
   affichait pourtant « alle Benachrichtigungen haben einen Empfaenger ».
   Repare par moi (`0cbec2d8`) : le controle exige SES DEUX entrees. Une liste
   VIDE reste une mesure et fait juger, une liste ABSENTE non.

**LA LECON, ET ELLE EST CHERE : MON BANC EPROUVAIT `diagnose()` EN DIRECT**, en
lui passant la sortie des collecteurs a la main. La chaine reelle
(`diagnoseDaten` entre les deux) n etait jamais jouee — les DEUX trous sont
passes par la. Un banc de module doit jouer la CHAINE, pas seulement la piece.
Le n°448 monte a 20 verts et joue desormais collecteur → diagnoseDaten →
diagnose pour ⑤ comme pour ⑥.

**TOUT EST EN LIGNE ET VERIFIE (24.09, paquet `index-CHFQuPkj.js`, construit
depuis `e9ccceab`)** : mes cinq commits `36276e33`, `b313d75a`, `fcadf2fb`,
`a3bbbf3f`, `0cbec2d8` sont tous ancetres du commit construit. Temoins lus dans
le paquet servi : `p_geste:`kaskade`` = 1 et « baustelle_kaskade » = 0 dans
`baustelleCascade-C0bSSepS.js` ; `tore_ohne_messung` = 1 et « erklärt befreit »
= 1 dans `App-C-Q1_FJM.js`. `0cbec2d8` etait deja dans le paquet precedent
(`index-DhlQMt9P.js`, `0fceaf44`, bascule 09h03).

**PIEGE DE VERIFICATION rencontre ici :** `/download` rend 200 par le repli SPA
et son contenu N EST PAS dans le paquet principal — c est une page STATIQUE
(`public/download/`), son script vit a `/download/download.js`. Chercher son
temoin dans `index-*.js` donne zero et se lit comme « pas deploye ».
Lie : [[un-200-ne-prouve-pas-une-page]].
