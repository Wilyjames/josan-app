# ABW-X12-PERSIST-01 — SOLL_TO_DECIDE

**Ligne** : O1 la coque · **Verdict** : SOLL_TO_DECIDE (le propriétaire) · **Reproduit** : oui.

La mesure de S5 est **exacte**. Ce n'est pas elle qui est en cause : c'est que
son Soll et une décision de le propriétaire encore debout disent deux choses
contraires, et une ligne de correction n'arbitre pas cela toute seule
(CONSIGNES §2).

## 1. Pas périmé par la bascule 555

Mesuré sur le lot 554 (`ac3d9d4ba`), rejoué sur la tête courante (lot 555,
`f7c4044bd`). `git diff ac3d9d4ba HEAD` sur `src/legacy/App.jsx`,
`src/lib/ui-schrift.js`, `src/lib/geraete-schluessel.js`, `src/AuthGate.jsx` :
**vide**. Le fait tient mot pour mot.

## 2. Reproduit

Banc : `src/__tests__/sim5-x12-die-sprache-eines-bueroprofils-wohnt-am-geraet.test.js`
(6 clauses, vert). Sortie : `evidence/ABW-X12-PERSIST-01/fix/reproduction.txt`.

La clause ③ rejoue exactement le geste de S5 — on choisit `ro`, on retire
`josan:anzeige`, on relit — et retombe sur `de`. Le banc est **vert en
prouvant le fait** : il n'y a rien à réparer tant que la règle n'a pas changé,
et c'est la forme que la maison donne à un constat tenu ouvert (LAUF 4,
`BEFUNDE-M4.jsonl`).

## 3. Où vit la langue, exactement — les trois étages

Lu dans `src/lib/ui-schrift.js:302-337` :

1. **la maison** : l'allemand ;
2. **le standard de l'administrateur**, `app:ui.standard` — le **seul** réglage
   d'affichage qui vive sur le serveur, et il porte bien `lang`
   (`UI_STANDARD_FELDER`, l.321). C'est la langue de la **MAISON**, posée par
   le master, pas celle d'une personne ;
3. **le choix de CET APPAREIL**, `josan:anzeige`, qui gagne sur les deux
   autres — et que `ohneAnzeige` (l.296) retire de tout ce qui part au magasin
   partagé.

> **Une précision sur le `ist` de S5, qui ne change pas son verdict.** Elle
> écrit « Aucune relecture ne vient d'ailleurs ». Il en existe une : l'étage ②.
> Elle est simplement **vide sur le staging**, donc l'écran retombe sur
> l'allemand. Mais c'est la langue de la maison, pas le dossier d'une personne :
> la conclusion de S5 tient entièrement.

L'aiguillage est écrit à **un seul endroit**, `src/legacy/App.jsx:3089-3093` :

```
setActiveLang((screen==="ma"&&session?.name)
  ?((maByName(data?.stammdaten,session.name)?.sprache)||ui.lang||"de")
  :(ui.lang||"de"));
```

L'écran du **salarié** lit son dossier ; **tout autre profil** lit l'appareil.
Un profil de bureau n'a pas de dossier où ranger sa langue.

## 4. Les deux textes qui se contredisent

**Le Soll de X12** (`paket/02-SOLL-144-ETAPES.json`, crosscut `X12-PERSIST`) :

> « Relire après rechargement/nouvelle session et via le consommateur
> concerné ; **aucune valeur seulement locale.** »

**La décision de le propriétaire**, Wortlaut n°208, 12.09.2026, citée dans
`src/lib/ui-schrift.js:161-171` et rappelée par
`src/__tests__/v10.die-sprache-des-messplatzes-steht-fest.test.js:13` :

> « **la langue se change aussi localement.** »

et, dans le même bloc, la frontière, en toutes lettres :

> « CE QUI NE CHANGE PAS : la langue d'un **SALARIÉ** reste celle de son
> dossier (`stammdaten.sprache`), qui l'emporte sur ce réglage dans son
> portail — un homme ne dépend pas du navigateur sur lequel il tombe. »

Et la raison pour laquelle on ne l'efface pas à la légère
(`src/lib/geraete-schluessel.js:8-13`) :

> « Les effacer, ce n'est pas vider un cache, c'est perdre le choix de
> quelqu'un — et pour la langue, c'est **le lui reprendre sans le lui dire**. »

## 5. La question posée à le propriétaire

**La langue (et les autres réglages d'affichage) d'un profil de BUREAU doit-elle
appartenir à l'APPAREIL, comme aujourd'hui, ou au DOSSIER de la personne, comme
pour un salarié ?**

Trois réponses possibles, et ce que chacune coûte :

| | Ce que ça veut dire | Ce que ça coûte |
|---|---|---|
| **(a) rien ne change** | Wortlaut 208 tient : le bureau est à l'appareil. X12-01 et X14-02 se ferment « pas un défaut, c'est la règle » | rien ; mais l'écran du salarié promet le contraire **pour lui**, et un lecteur pressé peut croire que la promesse vaut pour tous |
| **(b) la langue suit la personne** | un champ `sprache` dans le compte de bureau, lu au démarrage comme `stammdaten.sprache` l'est pour le salarié | une écriture serveur (table des comptes + migration) → **volet O4/O7** ; et il faut dire ce qui gagne quand les deux diffèrent |
| **(c) par compte, sur l'appareil** | `josan:anzeige` cloisonnée par compte : chacun retrouve SON choix sur CE poste, le suivant ne l'hérite pas | ferme **X14-02** sans toucher au serveur et sans reprendre son choix à personne, mais **ne ferme pas X12-01** : la langue ne suivra toujours pas d'un appareil à l'autre |

Mon avis, s'il est demandé : **(c)** ferme le vrai dommage mesuré — le second
arrivant qui lit son app dans la langue du précédent — sans contredire
Wortlaut 208 ni écrire une ligne sur le serveur. **(b)** est ce que le Soll
demande, et c'est une décision d'architecture, pas un correctif de passage.

**Aucune des trois n'est à moi.** Tant que le propriétaire n'a pas tranché, rien n'est
corrigé : ce qui est écrit ici, c'est l'état exact et les deux textes.

## 6. Un blanc de S5 que je ne peux pas fermer

**BL-X12-02** (« relire dans une VRAIE nouvelle session, un autre appareil »)
reste ouvert et le restera : une ligne de correction n'a **aucun compte
staging** (CONSIGNES §0). Il se ferme par une mesure sur un second appareil
réel, chez S5 ou S1. Mon banc prouve le mécanisme — rien ne relit la valeur
ailleurs — il ne remplace pas ce second appareil.
