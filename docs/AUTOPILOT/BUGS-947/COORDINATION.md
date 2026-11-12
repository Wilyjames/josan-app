# BUGS-947 — le registre de la coordination

Ce que la coordination a tranche, route et mesure pendant la campagne. Les
rapports de lot disent ce que chaque lot a fait ; ce fichier dit ce qui a ete
decide ENTRE eux, et ce qui attend le propriétaire.

---

## 1. Ce qui attend une decision de le propriétaire

Aucune n'est prise. Chacune sort du mandat d'un lot.

| Sujet | Ce qui est etabli | Ce qu'il faut trancher |
|---|---|---|
| **Une cheffe peut creer un compte master** | Le code le permet. La passe 2 de l'audit avait rejete la remarque, l'annexe A.2 la repose, le code n'a pas bouge. | C'est un droit. A trancher avec la migration RLS de L15. |
| **Une porte de retrait pour UNE reponse** (Faelle) | Aujourd'hui seul le fil entier se retire. La correction S130-4 de L10 ajoute une ligne au fil relu ; le Gate Sweep passe donc `faelleRepository.antworten` au ROUGE sur RUCKWEG. Le rouge est vrai. | Ecrire cette porte est une FONCTION, pas la correction d'un defaut. L10 a refuse de l'inventer, et il a eu raison. |
| **La pastille « Doppel » est aveugle au remplacement** | `dayCount` (App.jsx:7762) compte sur `gemeldet` seul ; le nom effectif (`effektiveZelle`, woche.js:762-768) est `abgerechnet \|\| gemeldet`. Un homme decompte deux fois par REMPLACEMENT n'est donc jamais signale, alors qu'un doublon franc l'est. Mesure de L05, verifiee par la coordination. | Toucher a ce compte change ce que l'ecran montre ET un chiffre de paie. L01 a interdiction de le corriger sans reponse. |
| **Prouver une fuite d'etat React** | S187-8 (la `key` manquante) n'est ni prouvable ni refutable ici : les bancs rendent par `renderToStaticMarkup`, qui ne garde aucun etat entre deux rendus. Ni jsdom, ni happy-dom, ni react-test-renderer ne sont installes. | Ajouter un rendu avec reconciliation est une decision d'outillage. Aucun lot ne doit l'introduire au milieu d'une campagne. |

---

## 2. Les contraintes de fusion

- **L01 avant ou avec L06.** La garde de droit de `inventarSpeichern` est devenue
  obligatoire chez L06, et c'est `App.jsx` (L01) qui envoie le role. L06 seul
  refuserait d'enregistrer un article **en production**. Aucun etat intermediaire
  ne se deploie : seul l'arbre final part, apres suite verte.
- **Le patch `L06-S177-4-apres-i18n.patch`** est applique sur l'arbre
  d'integration, pas sur une branche de lot : c'est le seul endroit ou ses deux
  conditions se rejoignent (le code material de L06 et le dictionnaire de la
  coordination). L06 en reste l'auteur.
- **Les registres regeneres ne passent pas.** Un banc qui mesure large reecrit
  des fichiers SUIVIS par git — `src/diagnose/seiten-abdeckung.json`,
  `gate-sweep.json`, `docs/AUTOPILOT/VT10F/WELT-DUMP.json`, le registre de
  mesures k3. Trois lots en portaient un ; chacun a ete juge separement :
  - k3 (temps de machine d'un conteneur de passage) : **ecarte**, les chiffres
    d'une autre machine ne mesurent pas ce code ;
  - `WORTLAUT-ABDECKUNG.md` (L10) : **garde**, ses comptes MONTENT parce que du
    code neuf sert ces clauses ;
  - `gate-sweep.json` et `seiten-abdeckung.json` (L15) : **gardes**, l'outil a
    ete elargi, donc le registre DOIT changer, sinon il mentirait.

## 3. Les deux rouges couples, voulus et mesures

Ils s'eteignent a la fusion. S'ils restent rouges apres, c'est qu'une moitie
manque — pas qu'un lot a regresse.

1. **i18n**, six assertions. Les phrases de L05 vivent dans son code, leurs
   traductions sur `bugs947/coordination`. Mesure de L05 dans les deux sens.
2. **S084-6**, deux echecs. Le banc de L05 redevient vert des que L03 replie les
   segments identiques en amont — et c'est la preuve que son attente etait la
   REGLE et non la forme de la donnee.

## 4. Le fantome du repos — la decision la plus consequente de la campagne

La correction `JOSAN-V2-R06` garde desormais les chevauchements de vacation au
lieu de les jeter, ce qui est **juste** : un chevauchement est la pire atteinte
au repos. Mais une cellule du plan saisie deux fois se lit alors comme deux
vacations qui se chevauchent.

**Mesure de L05 :** la sortie d'un doublon de saisie et celle d'un vrai
chevauchement sont **identiques bit pour bit**. Aucun filtre en aval ne peut
tuer l'un sans aveugler l'autre. Le discriminant n'existe qu'en AMONT, dans
`arbzg.js` — c'est un argument de necessite, pas de territoire, et c'est lui qui
designe a qui le geste appartient. **Route a L03, avec son banc.**

**Et la portee est plus large qu'il n'y parait.** `weekEinsaetze` (woche.js:776)
fabrique un Einsatz par ligne d'equipe, l'horaire etant pris sur le jour : un
homme nomme deux fois dans une equipe produit deux vacations aux memes bornes
**par construction**. Une seule ligne dupliquee sort DEUX infractions au repos
qui n'existent pas. Sans le repliement, l'app signalerait des violations de
temps de repos sur des plans que l'ecran lui-meme reconnait comme valides —
sur une loi qui se plaide.

---

## 5. Ce que la campagne a appris, et qui vaut au-dela d'elle

- **Un numero, une signature, une liste d'arguments, une distance en caracteres :
  tout ancrage qui n'est pas derive du contenu finit par mentir.** 35 des 38
  premiers rouges de fusion etaient de cette famille, pas des regressions.
- **Une correction qui RESSERRE une source fait tomber les decors de banc qui
  vivaient du repli** (L10). Le rouge est alors chez le decor. Methode :
  appliquer en local, sans commettre, la seule ligne qui resserre ; reproduire ;
  lire le decor ; rendre le fichier.
- **Le test qui separe « la regle » de « la forme de la donnee »** (L05) : si le
  banc redevient vert SANS QU'ON Y TOUCHE apres correction en amont, son attente
  etait la regle.
- **Deux instruments faux de la meme facon se valident l'un l'autre.** `arbzgMap`
  est la jumelle d'`arbzgMessung` : un banc qui croise les deux ne verra jamais
  un defaut qu'elles partagent.
- **Factoriser fait disparaitre une porte du Gate Sweep.** Son controle
  CLOSED MONTH ne s'applique que si la porte montre son sujet dans son propre
  corps ; sortir un calcul dans une fonction d'appui le lui cache. La protection
  reste, la surveillance tombe — et « ohne » se lit comme « rien a surveiller »,
  pas comme « j'ai cesse de regarder ».
- **Un test qui recopie la regle au lieu de l'appeler est un TEMOIN, pas une
  garde.** Vert avant comme apres, pour toujours.
- **Dans une alternance de prefixes, le premier qui colle gagne** : `RE-0112`
  devient `R`. Le plus long passe devant.
- **Un nom deja pris ailleurs est un piege muet** : le code compile, et qui
  importe le mauvais recoit autre chose.
- **Une porte passee par REFERENCE est invisible a un audit qui cherche le nom
  suivi d'une parenthese.** Chercher aussi le nom nu.
- **Un plafond qui gene est souvent un plafond qui travaille.** Deux lots ont
  renonce a leur correction plutot que de monter un seuil de banc ; les deux
  avaient raison.

---

## 6. Rectification du §2 : `gate-sweep.json` a DEUX porteurs, pas un

Mon §2 disait que L15 seul portait ce registre et qu'il fallait garder sa
version. **C'etait faux, et l'erreur aurait produit exactement ce que la regle
veut empecher.** Trouve par L05 en verifiant ce fichier avant la fusion de sa
branche ; verifie par la coordination dans les deux blobs.

**L04 le porte aussi, et pas par accident.** Son diff n'est pas un horodatage de
balayage : ce sont des NUMEROS DE LIGNE de `src/lib/backup.js` — 1267→1297,
1570→1607, 1017→1031. Ses corrections ont deplace les portes, et il a regenere
pour dire ou elles sont. Il est le seul des seize a toucher `backup.js`, et il
ne touche pas a l'outil. **Son registre est juste pour son code.**

**Les deux versions sont donc chacune juste sur une dimension et fausse sur
l'autre :**

| version | l'outil | les lignes de `backup.js` |
|---|---|---|
| L15 | elargi | les ANCIENNES (1267 / 1570 / 1017) |
| L04 | l'ancien | les bonnes (1297 / 1607 / 1031) |

Garder l'une ou l'autre donne un registre qui ment. Et le pire cas est
silencieux : les deux diffs vivent dans des hunks differents d'un gros JSON,
donc **git peut les fusionner SANS conflit** et accoucher d'un registre qui ne
correspond a aucun des deux arbres, sans que rien ne rougisse.

**DECISION : `gate-sweep.json` sort des « gardes » et se REGENERE sur l'arbre
d'integration, apres fusion de L04 ET de L15.** C'est la meme regle que pour le
patch de L06 : ce qui a besoin de deux conditions se pose la ou les deux se
rejoignent. Le banc `gate-sweep.test.js` le regenere en tournant ; il suffit de
le jouer en dernier sur l'arbre final et de garder CE resultat.

`seiten-abdeckung.json` n'a qu'un porteur (L15) : la decision du §2 tient.
`WELT-DUMP.json` n'est porte par personne.

**Et la lecon generale, qui vaut pour tout registre produit par un outil :**
quand DEUX lots regenerent le meme artefact, aucune des deux versions n'est
bonne — il faut le reproduire sur l'arbre qui porte les deux changements. Un
artefact derive appartient a l'arbre, pas a la branche.
