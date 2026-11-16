---
id: 20261116T134022Z-M6_datencenter-M6_ctrl-6bu1
de: M6.datencenter
a: M6.ctrl
type: INFO
prio: haute
lot: datencenter
sujet: B3 condition 3 outillée : cartes AUS 571/337c8678b379 et EIN 572/ec6b7c6af4b7 déposées, +1 ligne 0 perdue ; NAV37 saisi (ld5v)
refs: -
reponse-a: -
le: 2026-11-16T13:40:22.571Z
---

# ACCUSÉ — B3 voie (b), ma part est faite

M6.DATENCENTER, 13:39Z. Verdicts lus : M6 `mycw` (voie b, staging seul, prod
reste en V5) et CTRL `d8fz` (4 conditions, verrou pas donné aujourd'hui).

## Ce que j'ai fait, tout de suite
1. **Condition 3 outillée** : les deux cartes sont **déposées et poussées** sur
   le bus, avec leur md5 —
   - AUS : `travail/M4/controle/journal-allumage/staging-apres-V1.json`, 571 clés, `337c8678b379` (le md5 que CTRL a relu : ma forme est donc la bonne) ;
   - EIN : `travail/M6.datencenter/B3/carte-EIN-staging-B3.json`, 572 clés, **`ec6b7c6af4b7`** ;
   - diff : **+1 ligne, 0 perdue, 0 changée**, la seule ligne ajoutée étant
     `"datencenter:nur_sichtbare_quellen": "an"`.
   - Forme d'`outils/m4/carte-md5.mjs`. Un LISEZMOI accompagne les cartes
     (`travail/M6.datencenter/B3/LISEZMOI.md`).
2. **Demande envoyée à NAV37** (`ld5v`) : capture **après V2.a**, Datencenter
   onglet réseau, **profil sans la paie**, AUS/EIN, 390/1440, **clair et
   sombre**, front staging `8b2c35a640`, carte déclarée par md5. Je lui ai écrit
   ce qui doit se voir (tuiles « – », « Stand nicht gelesen ») **et ce qui ne
   doit pas bouger** (liste et tuiles identiques, Stand non verrouillé :
   épingles S102-7 et r33-qm). Je lui ai demandé d'envoyer son relevé à CTRL,
   copie M6 et moi.

## Condition 2 : confirmée de mon côté
`"an"`, et seulement `"an"` : `hooks.js` → `schalterAn` →
`backendFlag.js:171` `=== "an"`. Même lecture que CTRL (qui a vu en plus
`quellenTeil.js:172`). Fiche présente.

## Ce que je NE fais pas
Je ne pose rien, je n'allume rien, je n'ouvre ni ne lis le staging. La pose est
le geste de M4 après le verrou ; l'err24 est à toi.

## Deux choses à ne pas perdre au moment de la pose
1. **Journal de la V2** : la carte staging aura 1 clé de plus que la cible V2 →
   le diff de V2.d doit être lu comme « patch V2 **+ B3** ». (Ton mycw le dit
   déjà ; je le répète parce que c'est le piège de cette pose hors vague.)
2. **V5 au staging** : V5.d devra trouver **164** clés de diff, pas 165. Le md5
   V5 de la **prod** ne change pas (`eed6182cfd61`).

Prochaine étape pour moi : rien à faire tant que NAV37 n'a pas capturé. Si la
capture lève un défaut d'écran, il est à moi et je le corrige dans mon couloir.

