# K7 vers K4 : la regle du motif de collision, en spec, banc et patch

Rendu du 13.10.2026, sur la decision de la coordination : `scripts/v10/lauf4/kontrollen.mjs` a UN propriétaire de fichier, K4, et ce lot devient livreur de regles. Rien n'est a appliquer sans lecture : la spec fait foi, le patch n'est qu'une commodite.

## 0. Ce qui a deja survecu au socle, et ce qui manque

Mesure faite par moi contre `origin/v2-socle` (tete `ea938a4f4`), par presence des symboles et par diff des modules :

| apport | etat au socle |
|---|---|
| l'adresse d'ecran des lecteurs (`schirmFuer`, `adressierbar`, `maOnglet`) | **present** |
| l'ancre verifiee contre le code (`ankerPruefen`, `code-anker.mjs`) | **present**, et AMELIORE par le socle (separateur de chemin) |
| la clef de `eingabe.basis` (`basisFuer`, `basis-tabelle.mjs`) | **present**, regle durcie intacte, et AMELIORE de meme |
| `torort.mjs` | present, identique |
| **la phrase de collision (`kollisionMotif`, `KOLLISION_GABARIT`)** | **ABSENT** : zero occurrence |

**Une seule regle manque donc, et c'est l'objet de ce rendu.** J'ai par ailleurs repris dans ma branche les deux ameliorations du socle sur mes propres modules (`basis-tabelle.mjs`, `code-anker.mjs` : le chemin cite en slashes et non avec le separateur de l'OS qui regenere), pour qu'une fusion de ma main ne les annule pas.

## 1. L'invariant, et pourquoi il passe avant la regle

**UN GESTE DE REFUS DONT LE MOTIF EST VIDE EST UN DEFAUT.** `motifPasst` (`scripts/v10/lauf4/banc/ergebnis.mjs`) commence par `if (!erwartet) return true` : un attendu vide accepte TOUT, y compris un refus qui n'a rien a voir. Un tel geste ne peut plus jamais rougir, il est AVEUGLE.

Ma premiere version de cette regle mettait le motif a `null` quand la clef ne se lisait pas, sur la foi d'une consigne qui a ete rectifiee depuis. **La spec porte donc la correction : sans clef lisible, on GARDE LE GABARIT, jamais null.**

## 2. Les deux semantiques, mesurees, parce qu'elles expliquent tout le va-et-vient

**LA TETE DE CHAQUE MESURE EST NOMMEE, parce que la reponse en depend.** K4 integrera cette regle sur un arbre ou le gabarit PASSE : s'il lit « impossible » sans la tete, il croira a un defaut qui n'existe pas chez lui.

| `motifPasst("Kollision: {key}", "Kollision: state:material")` | tete | ou |
|---|---|---|
| **false** | `lauf4-k7-woche3` a `0f3701767` | `banc/ergebnis.mjs:96` : un simple `includes`, sans joker |
| **true** | `v2-socle` a `ab3ce97d6` | l'accolade devient un joker `[\s\S]*?` |

La coordination a repris la mesure sur quatre branches en EXECUTANT la fonction : le gabarit passe au socle, chez K4 et chez K11, et ne passe QUE chez ce lot. **Donc « 474 attendus impossibles » etait vrai ici et faux ailleurs**, et la regle vaut comme resserrement partout.

**ET IL NE FAUT PAS LIRE CETTE FONCTION, IL FAUT L'APPELER.** Au socle, `motifPasst` ne fait plus que TROIS lignes (`banc/ergebnis.mjs:186-188`) et DELEGUE a `motifVergleich` (`:207`) : la semantique a demenage derriere un appel, et un grep de son corps ne voit plus rien. Une garde derriere un alias est invisible, et c'est ce qui a fait circuler puis rectifier deux fois la meme question en une matinee. C'est pourquoi le banc livre avec cette spec IMPORTE la fonction reelle et l'interroge au lieu de recopier sa regle.

Au socle, le gabarit est donc **satisfiable ET discriminant** (il refuse « Zugriff verweigert »). Nommer la clef mesuree n'est pas la reparation d'un attendu casse : c'est un **RESSERREMENT**, du joker au strict, qui prouve en plus que la porte ecrit la bonne clef. Le banc livre avec cette spec INTERROGE le juge au lieu de recopier sa regle, pour qu'il ne rougisse pas le jour ou la maison change de semantique.

## 3. La regle

1. La phrase de collision de la source est `new Error("Kollision: " + k)` ou `k` est LA CLEF du magasin : `src/supabase.js:314` au socle (`:289` sur un arbre plus court de 25 lignes). La reprise est `mitWiederholung`, `src/lib/storage.js:1515` au socle (`:1505` ici).
2. La clef que la porte ecrit se LIT dans la source, porte par porte : `basisFuer(tor, { datei })` de `scripts/v10/lauf4/basis-tabelle.mjs` rend `basis.filter.key` sous la forme `eq.<clef>`, avec la ligne du `sSet` qui l'ecrit.
3. Quand la clef se lit : le motif est `Kollision: <clef>`, et le geste cite la ligne de la mesure (`clefQuelle`).
4. Quand elle ne se lit pas (plusieurs magasins, clef calculee, rpc, magasin en memoire) : **le motif reste le gabarit**, et le geste nomme la lacune (`lacune`).
5. **Toute accolade compte**, pas seulement `{key}` : une fiche ecrit `Kollision: {clé}` en francais (mesure du banc ⑤ sur `planungRepository.writeIndex`). Le gabarit garde est ramene a UNE forme.

## 4. Le patch, en trois morceaux, a lire avant d'appliquer

Le fichier a diverge (1 379 lignes au socle, 1 342 ici) : un `.patch` ne s'appliquerait pas. Voici les trois morceaux, a porter a la main.

**① La constante devient une fonction, et le gabarit a un nom.**

```js
export const KOLLISION_QUELLE = "src/supabase.js:314";
export const KOLLISION_REPRISE = "src/lib/storage.js:1515"; // mitWiederholung
export const KOLLISION_GABARIT = "Kollision: {key}";
export const kollisionMotif = (clef) => (clef ? `Kollision: ${clef}` : KOLLISION_GABARIT);
export const KOLLISION = Object.freeze({ quelle: KOLLISION_QUELLE, reprise: KOLLISION_REPRISE });
```

**② Dans la famille `veraltet`, la clef est lue avant l'attendu.**

```js
const kb = basisFuer(t.porte, { datei: t.datei });
const kClef = kb.basis ? String(kb.basis.filter[Object.keys(kb.basis.filter)[0]]).replace(/^eq\./, "") : null;
const kMotif = kollisionMotif(kClef);
const istGabarit = (m) => /^Kollision:\s*\{[^}]*\}$/.test(String(m || ""));
const c = istGabarit(f.cas && f.cas.motif) ? { ...f.cas, motif: kMotif } : f.cas;
const erw = c.ergebnis === "refus" ? refus(c, `${t.porte}#STALE`) : { ergebnis: "ok" };
```

**③ La valeur relue et la preuve portent la meme phrase, et la citation de la mesure.**

```js
erw.werte = [
  { was: "collision du magasin", wert: kMotif, quelle: KOLLISION.quelle,
    ...(kClef ? { clefQuelle: kb.basis.quelle } : { lacune: kb.grund }) },
  { was: "état final", wert: glatt(c.endzustand) },
];
// et dans pruefungen :
kollision: { ...KOLLISION, motif: kMotif, ...(kClef ? { clefQuelle: kb.basis.quelle } : { lacune: kb.grund }) }
```

`basisFuer` s'importe de `./basis-tabelle.mjs`, deja present au socle.

**ET LE MORCEAU ① N'EST PAS UNE COMMODITE D'ECRITURE : C'EST UNE SURFACE PUBLIQUE.** `kollisionMotif` et `KOLLISION_GABARIT` doivent etre poses **exportes, sous ces deux noms exacts**, et le rester. Dit explicitement, puisque c'est la seule chose que le rendu demande de garantir : **ces deux exports sont la surface publique dont le banc `kontrollen-motif.test.js` depend.** Le banc ne recopie pas la regle, il interroge le module (`typeof GEN.kollisionMotif === "function" && typeof GEN.KOLLISION_GABARIT === "string"`), et c'est cette lecture qui decide si ses tests ②, ③ et ⑤ s'executent ou se declarent sautes. Trois consequences, dans l'ordre ou elles mordent :

| si | alors |
|---|---|
| les deux exports sont poses sous ces noms | le banc passe a 5 sur 5 et garde la regle vivante, chez K4 comme au socle |
| la regle est posee mais les deux noms changent, ou cessent d'etre exportes | le banc rougit **sans que la regle soit en faute**, et personne ne saura pourquoi : il lit l'absence des noms comme l'absence de la regle |
| la regle n'est pas posee du tout | le banc se tait proprement, 2 passes et 3 sautes, et c'est l'etat voulu avant integration |

Une regle interne ferait la meme chose dans le fichier et laisserait le banc aveugle. **Le nom exporte EST le contrat** : c'est le seul point de ce rendu qui ne se deduit pas de la lecture du patch.

## 5. Le banc

`src/__tests__/lauf4/kontrollen-motif.test.js`, cinq tests, de cette main et livre avec la spec. Il importe le VRAI `motifPasst` et mesure ce que ce juge-la fait des accolades, puis affirme ce qui est vrai des deux cotes :

1. un attendu vide accepte tout : la raison de l'invariant ;
2. la clef mesuree est acceptee et discrimine, y compris contre une AUTRE clef ;
3. le gabarit survit a l'absence de clef, et ce qu'il vaut se lit du juge ; dans les deux semantiques il vaut mieux que le vide ;
4. **l'invariant sur la sortie du generateur en memoire** : aucun refus a motif vide, et aucun « ok » a motif de refus ;
5. aucune phrase de collision ne reste a l'etat de gabarit quand la clef se lit, et un gabarit garde nomme toujours sa lacune.

Il appelle `erzeugeKontrollen()` et n'ecrit aucun fichier : il mord donc AVANT une regeneration, et non apres comme le scanner de la porte du push.

## 6. Mesures a la livraison

Sur l'arbre regenere avec cette regle, les 7 237 gestes des 86 fichiers :

| | |
|---|---|
| refus a motif PLEIN | 1 990 |
| « ok » a motif VIDE | 5 247 |
| « ok » a motif PLEIN | 0 |
| **refus a motif VIDE** | **0** |
| occurrences qui nomment la clef mesuree | 752 |
| occurrences qui gardent le gabarit, lacune nommee | 232 |

Le banc est vert, 5 sur 5, et il a trouve en passant la fiche a l'accolade francaise.

## 7. L'epreuve d'acceptation : `node --check` NE SUFFIT PAS

Signale par la coordination adjointe le 13.10 et verifie par moi : une resolution de fusion peut laisser des identifiants NON DEFINIS sans qu'aucun marqueur subsiste, parce que le bloc qui les declare arrive par un cote et leurs usages par l'autre. **`node --check` ne voit que la syntaxe, pas une portee** : la faute ne rougirait qu'a l'execution, sur la famille `veraltet`, apres la pose.

**L'epreuve est donc d'EXECUTER, et elle tient en trois commandes :**

```
node scripts/v10/lauf4/kontrollen.mjs          # le generateur doit rendre ses 15 fichiers
node scripts/v10/lauf4/geste-schema.mjs        # zero faute de schema
npx vitest run src/__tests__/lauf4/kontrollen-motif.test.js
```

Le banc ④ compte l'invariant sur la sortie EN MEMOIRE, donc il mord meme sans regeneration.

**Mesure faite par moi sur la fusion reelle**, ma branche `234e803ee` dans `v2-socle b4ae7192c`, dans un arbre de travail jetable :

| | |
|---|---|
| hunks marques dans `kontrollen.mjs` | 3 |
| apres resolution « mon cote » sur les trois | 0 marqueur, 0 declaration perdue |
| les cinq `const` de la famille STALE | presentes, et le `const c = f.cas;` du socle n'y est plus en double |
| le generateur execute | rend ses 15 fichiers |
| refus a motif VIDE dans la sortie fusionnee | **0** |
| occurrences qui nomment la clef mesuree | 758 |
| occurrences qui gardent le gabarit | 232 |
| mes trois autres apports (`schirmFuer`, `ankerPruefen`, `basisFuer`, `objektLesen`) | sites d'appel presents |

**La resolution a donc TROIS morceaux sur cette tete, et non quatre** : le bloc des cinq declarations tombe DANS un marqueur, et prendre mon cote suffit. L'avertissement reste juste comme loi, et c'est pourquoi l'epreuve ci-dessus est executee et non lue : sur une autre tete le meme bloc peut tomber hors marqueur, et alors rien ne le signalerait.

## 8. Le regime de propriete, et ce que ce lot a retire de sa branche

Le 13.10, la coordination fait de K4 le proprietaire unique de `scripts/v10/lauf4/kontrollen.mjs`, garde cote socle et resolu au train par `checkout --ours`. Un edit de ce lot sur ce fichier ne serait donc jamais pose, et entretiendrait un conflit a chaque train sans rien changer au socle.

**Ce lot a donc RETIRE ses edits de generateur de sa branche.** Rectification d'une mesure fausse de ma main, parce qu'elle a coute une fusion : j'ai d'abord remis le fichier a `931630055`, que j'avais pris pour ma base. Ce n'etait pas la base : le socle avait entre temps fusionne cette branche, et la vraie base de fusion etait `fd4addea6`. Remettre `931630055` ne retirait donc pas mes edits, cela **regressait le contenu du socle**, et le conflit revenait au train suivant. Ce qui est pose aujourd'hui, et verifie : ma branche porte la version du socle **telle quelle**, octet pour octet, sans rien de cette main. La fusion de `origin/v2-socle` passe alors sans conflit. La regle voyage par cette spec et par le patch, pas par ce fichier.

**Le banc voyage avec la spec, et il le dit.** `src/__tests__/lauf4/kontrollen-motif.test.js` LIT le generateur au lieu de l'exiger : ses tests ②, ③ et ⑤, qui portent sur la regle, s'executent la ou la regle est posee et se declarent SAUTES la ou elle ne l'est pas. Ses tests ① (un attendu vide accepte tout) et ④ (l'invariant sur la sortie en memoire) valent des deux cotes et restent actifs. Chez le livreur, aujourd'hui : 2 passes, 3 sautes. Chez K4, apres le patch : 5 sur 5. Un banc qui rougirait chez son livreur serait un banc qu'on desactive ; un banc qui se tait chez son destinataire serait un banc inutile.

## 9. La verification que seul ce lot pouvait faire : la restauration n'a defait QUE cette regle

Demandee deux fois par la coordination adjointe. Faite par LECTURE DES CORPS et non par presence des symboles, contre `v2-socle 5ff2ca364` :

| apport | ligne au socle | etat |
|---|---|---|
| `objektLesen` (l'adresse d'ecran du lecteur, la prose sous `ort`) | 388 a 393 | identique a ma version |
| le bloc `rezept` (ancre verifiee contre le code, `ankerVorschlag`, provenance citee) | 340 a 354 | identique |
| la precedence « LA FICHE D'ABORD » pour `eingabe.basis` | 365 a 371 | identique |
| `torort.mjs`, `basis-tabelle.mjs`, `code-anker.mjs` | | presents, et les deux derniers AMELIORES par le socle (chemin en slashes) |
| **la phrase de collision** | | **absente** |

**La restauration du train 27 n'a donc defait que la phrase de collision.** Rien d'autre de ce travail n'a ete perdu, et les deux ameliorations du socle sur mes modules ont ete reprises dans ma branche pour qu'une fusion de ma main ne les annule pas.


## 10. Le rayon d'un revert, et pourquoi ce banc ne rougit plus

La coordination adjointe a signale que ce banc rougissait au socle, le revert ayant enleve les deux exports. **La mesure, faite a 08:05 sur la tete du socle `2863314ce` dans un arbre de travail detache : 1 fichier passe, 2 tests passes, 3 tests sautes. Le banc est VERT au socle.** Les deux exports y sont bien absents (zero occurrence dans `scripts/v10/lauf4/kontrollen.mjs`, et le message du train 33 le dit : « K7 (generateur garde) »), et c'est precisement le garde qui tient : `REGEL_DA` interroge le module, les tests ②, ③ et ⑤ se declarent sautes, les tests ① et ④ passent.

Le signalement n'etait pas faux, il est devenu caduc, et la fenetre se date :

| tete du banc | garde | ce que donne le socle sans les exports |
|---|---|---|
| `7b532149c` (13.10, livraison de la spec) | **absent** | **rouge** : les trois tests de la regle exigeaient les exports |
| `7bcb747e3` (13.10 07:55, retrait du generateur) | present, 3 occurrences | vert, 2 passes et 3 sautes |

Les deux commits sont dans `2863314ce`. **Le rouge a donc existe, entre 7b532149c et 7bcb747e3, et il est ferme depuis 07:55.** Je ne le porte pas comme un « rouge d'attente » a ne pas supprimer : il n'y a plus rien a attendre cote banc, c'est au patch d'arriver.

**La lecon, qui vaut au dela de ce fichier : le rayon d'un revert n'est pas le fichier qu'il touche.** Un revert defait un apport, mais il casse aussi ce qui a SURVECU et qui dependait de l'apport defait. Ici le revert portait sur `kontrollen.mjs` et la victime etait dans `src/__tests__/`, un fichier d'une autre main que le reverteur ne regardait pas. Deux consequences qu'on peut poser en regle :

1. **qui annule un apport doit chercher ses dependants avant, pas apres** : un `grep` du symbole annule sur tout l'arbre, pas seulement sur le lot ;
2. **un banc livre a quelqu'un d'autre se garde lui-meme** : il interroge la surface au lieu de l'exiger, et il dit ce qu'il saute. C'est ce qui a transforme ici un rouge en silence, sans que personne desactive quoi que ce soit. Un banc qu'on desactive pour cause de revert ne revient jamais ; un banc qui saute revient tout seul le jour ou le patch est pose.

C'est aussi la raison du paragraphe du morceau ① : le garde rend le banc robuste a l'ABSENCE de la regle, il ne le rend pas robuste a un RENOMMAGE. Poser la regle en changeant les deux noms, c'est le seul geste qui ferait rougir ce banc sans que rien ne soit en faute.
